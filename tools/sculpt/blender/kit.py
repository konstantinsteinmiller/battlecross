"""
The sculpts' modelling library, run INSIDE Blender (roadmap #300).

    exec(open(r'<repo>/tools/sculpt/blender/kit.py').read())      # through the Blender MCP's execute_blender_code

Everything is built in RIG SPACE (the game's: +Y up, +Z the figure's front, the rig's "R" bones at +X, metres at the rig's
own scale) and turned into Blender's space (+Z up, -Y front) only when a mesh is made, so the glTF export (+Y up) hands the
game back exactly the coordinates it sculpted against.

A Part (one piece, or a whole figure) is a list of vertices, each with:
    p      position, rig space
    w      bone weights {bone name: weight}, summing to 1 (the game's bone names, `tools/sculpt/export-ref.mjs`)
    role   a colour role (`src/game/gfx/sculpt/roles.ts`): the figure's sheet or look decides its colour
    shade  how much darker or lighter than the role's colour (1 = the colour itself)
    col    for role 'fixed' only: the colour itself (linear RGB)
and faces, each with a material: 'toon' (the cel shader with the ink outline), 'flat' (cel, no outline: eyes, mouths, small
details) or 'glow' (unlit, no outline).
"""
import bpy, bmesh, json, math, os
from mathutils import Vector, Matrix, Quaternion, Euler

KIT_ROOT = globals().get('KIT_ROOT') or r'C:\Users\konst\Documents\__p\battlecross'
REF_DIR = os.path.join(KIT_ROOT, 'art-3d', 'sculpt', 'ref')

# ─── Reference ──────────────────────────────────────────────────────────────

class Ref:
    def __init__(self, char_id):
        with open(os.path.join(REF_DIR, char_id.replace(':', '-') + '.json'), encoding='utf8') as f:
            d = json.load(f)
        self.id = char_id
        self.data = d
        self.bones = {b['name']: b for b in d['bones']}
        self.roles = list(d['roles'])
        self.role_rgb = d['roleRgb']
        for r in ('wing', 'tailSkin', 'armor', 'shFace', 'shRim', 'shMark', 'shGem'):   # (roles younger than most exports, in the game's order)
            if r not in self.roles: self.roles.append(r)
            self.role_rgb.setdefault(r, [0.30, 0.035, 0.05])
        self.look = d['look'] or {}

    def bone_p(self, name):
        return tuple(self.bones[name]['p'])

    def bone_m(self, name):
        b = self.bones[name]
        q = b['q']
        m = Quaternion((q[3], q[0], q[1], q[2])).to_matrix().to_4x4()
        m.translation = Vector(b['p'])
        return m

# ─── Small vector helpers (rig space tuples) ────────────────────────────────

def V(p): return Vector(p)
def lerp(a, b, t): return a + (b - a) * t
def smooth01(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)

def blend(wa, wb, t):
    """Weights `wa` eased into `wb` by t (0..1)."""
    out = {}
    for k, v in wa.items(): out[k] = out.get(k, 0) + v * (1 - t)
    for k, v in wb.items(): out[k] = out.get(k, 0) + v * t
    return {k: v for k, v in out.items() if v > 1e-4}

def W(**kw): return dict(kw)

def ring(c, rx, rz, n, y_axis=None, phase=0.0, prof=None, tilt=None):
    """A ring of n points round centre c. Horizontal by default (k at angle a: x = rx cos a, z = rz sin a); `prof(a)` scales
    the radius by angle; `tilt` (an Euler in rig space) turns the ring's plane about its centre."""
    out = []
    rot = Euler(tilt).to_matrix() if tilt else None
    for k in range(n):
        a = phase + 2 * math.pi * k / n
        f = prof(a) if prof else 1.0
        d = Vector((rx * math.cos(a) * f, 0.0, rz * math.sin(a) * f))
        if rot: d = rot @ d
        out.append(tuple(V(c) + d))
    return out

def best_match(fixed, pts):
    """`pts` re-ordered (turned round and, if better, reversed) so vertex k lies nearest fixed vertex k (no twist between two
    rings of the same count)."""
    n, nf = len(pts), len(fixed)
    best, bs = pts, 1e9
    for seq in (list(pts), list(reversed(pts))):
        for o in range(n):
            cand = seq[o:] + seq[:o]
            # Rings of different counts are compared at the same fraction round.
            s = sum((V(fixed[min(nf - 1, round(k * nf / n)) % nf]) - V(b)).length for k, b in enumerate(cand))
            if s < bs: bs, best = s, cand
    return best

# ─── The part ───────────────────────────────────────────────────────────────

class Part:
    def __init__(self, name, lod, ref):
        self.name, self.lod, self.ref = name, lod, ref
        self.p, self.w, self.role, self.shade, self.col = [], [], [], [], []
        self.faces, self.mats = [], []
        self.pinned = set()

    def rid(self, role):
        return self.ref.roles.index(role)

    def vert(self, p, w, role='fixed', shade=1.0, col=None):
        s = sum(w.values())
        self.p.append(tuple(p))
        self.w.append({k: v / s for k, v in w.items()})
        self.role.append(role)
        self.shade.append(shade)
        self.col.append(col or (1.0, 1.0, 1.0))
        return len(self.p) - 1

    def face(self, idx, mat='toon', ref=None, out=None):
        """A face; turned so its normal points away from `ref` (a point inside the surface), or along `out`."""
        if ref is not None or out is not None:
            pts = [V(self.p[i]) for i in idx]
            n = (pts[1] - pts[0]).cross(pts[2] - pts[0])
            if len(pts) == 4: n += (pts[2] - pts[0]).cross(pts[3] - pts[0])
            c = sum(pts, Vector()) / len(pts)
            d = V(out) if out is not None else c - V(ref)
            if n.dot(d) < 0: idx = list(reversed(idx))
        self.faces.append(tuple(idx))
        self.mats.append(mat)

    # ── Rings and bridges ──

    def add_ring(self, pts, w, role, shade=1.0, col=None, pin=False):
        wf = w if callable(w) else (lambda p, w=w: w)
        rf = role if callable(role) else (lambda p, role=role: role)
        sf = shade if callable(shade) else (lambda p, shade=shade: shade)
        ids = [self.vert(p, wf(p), rf(p), sf(p), col) for p in pts]
        if pin: self.pinned.update(ids)
        return ids

    def bridge(self, ra, rb, mat='toon', ref=None, closed=True):
        """Join two rings (any counts) with quads, or a zipper of triangles where the counts differ. `ref`: a point inside
        (or a callable giving one for a face's centre) that the faces turn away from."""
        na, nb = len(ra), len(rb)
        refat = (lambda c: ref(c)) if callable(ref) else (lambda c: ref)
        def emit(idx):
            c = sum((V(self.p[i]) for i in idx), Vector()) / len(idx)
            self.face(idx, mat, ref=refat(tuple(c)))
        if na == nb:
            m = na if closed else na - 1
            for k in range(m):
                emit([ra[k], ra[(k + 1) % na], rb[(k + 1) % nb], rb[k]])
            return
        # Zipper: walk both rings by their fraction round.
        i = j = 0
        while i < na or j < nb:
            ta = (i + 1) / na
            tb = (j + 1) / nb
            if (ta <= tb and i < na) or j >= nb:
                emit([ra[i % na], ra[(i + 1) % na], rb[j % nb]]); i += 1
            else:
                emit([ra[i % na], rb[(j + 1) % nb], rb[j % nb]]); j += 1

    def fan(self, rg, apex, w, role, shade=1.0, mat='toon', ref=None, col=None):
        """Close a ring with a fan to an apex vertex; the faces turn away from `ref` (a point inside)."""
        a = self.vert(apex, w, role, shade, col)
        n = len(rg)
        for k in range(n):
            self.face([rg[k], rg[(k + 1) % n], a], mat, ref=ref)
        return a

    def loft(self, rows, mat='toon', start=None, end=None, closed=True):
        """Rows: list of dicts {pts, w, role, shade, axis (a point on the axis at this row), pin}. Joined in order; `start` /
        `end`: None (open), ('pole', point, w, role, shade) to close with a fan. Returns the ring id lists."""
        rings = []
        for r in rows:
            rings.append(self.add_ring(r['pts'], r['w'], r['role'], r.get('shade', 1.0), r.get('col'), r.get('pin', False)))
        axes = [V(r['axis']) for r in rows]
        def axis_near(c):
            c = V(c)
            best, bd = axes[0], 1e9
            for i in range(len(axes) - 1):
                a, b = axes[i], axes[i + 1]
                ab = b - a
                t = 0 if ab.length < 1e-9 else max(0, min(1, (c - a).dot(ab) / ab.length_squared))
                q = a + ab * t
                d = (c - q).length
                if d < bd: bd, best = d, q
            return tuple(best)
        for i in range(len(rings) - 1):
            self.bridge(rings[i], rings[i + 1], mat, ref=axis_near, closed=closed)
        for which, cap in (('start', start), ('end', end)):
            if not cap: continue
            rg = rings[0] if which == 'start' else rings[-1]
            _, apex, w, role, shade = cap
            # A point inside: the neighbouring row's axis (the cap is the body's end, so it bulges away from it).
            inner = tuple(axes[1] if which == 'start' else axes[-2])
            self.fan(rg, apex, w, role, shade, mat, ref=inner)
        return rings

    def ellipsoid(self, c, r, ws, hs, w, role, shade=1.0, mat='toon', rot=None, col=None, grad=None, top_cut=None):
        """A closed ellipsoid shell. `grad(t)` (t 0 bottom .. 1 top) gives the shade; `rot` an Euler (rig space)."""
        R = (rot.to_3x3() if isinstance(rot, Matrix) else Euler(rot).to_matrix()) if rot is not None else Matrix.Identity(3)
        C = V(c)
        def at(th, ph):
            d = Vector((r[0] * math.sin(th) * math.cos(ph), r[1] * math.cos(th), r[2] * math.sin(th) * math.sin(ph)))
            return tuple(C + R @ d)
        sh = (lambda t: grad(t)) if grad else (lambda t: shade)
        bot = self.vert(at(math.pi, 0), w, role, sh(0.0), col)
        rings = []
        for i in range(1, hs):
            th = math.pi - math.pi * i / hs
            rings.append([self.vert(at(th, 2 * math.pi * k / ws), w, role, sh(i / hs), col) for k in range(ws)])
        top = self.vert(at(0, 0), w, role, sh(1.0), col)
        for i in range(len(rings) - 1):
            for k in range(ws):
                q = [rings[i][k], rings[i][(k + 1) % ws], rings[i + 1][(k + 1) % ws], rings[i + 1][k]]
                self.face(q, mat, ref=c)
        for k in range(ws):
            self.face([rings[0][k], rings[0][(k + 1) % ws], bot], mat, ref=c)
            self.face([rings[-1][k], rings[-1][(k + 1) % ws], top], mat, ref=c)
        return bot

    def lens(self, c, r, ws, hs, w, role, shade=1.0, mat='flat', rot=None, col=None, back=0.25, grad=None):
        """The front half of an ellipsoid facing +Z (rig space before `rot`), its back pressed nearly flat so the shell is
        closed: an eye, a lid, a mouth, a cheek that sits ON a surface."""
        R = Euler(rot).to_matrix() if rot else Matrix.Identity(3)
        C = V(c)
        def at(th, ph):
            d = Vector((r[0] * math.sin(th) * math.cos(ph), r[1] * math.cos(th), r[2] * math.sin(th) * math.sin(ph)))
            if d.z < 0: d.z *= back
            return tuple(C + R @ d)
        sh = (lambda t: grad(t)) if grad else (lambda t: shade)
        bot = self.vert(at(math.pi, 0), w, role, sh(0.0), col)
        rings = []
        for i in range(1, hs):
            th = math.pi - math.pi * i / hs
            rings.append([self.vert(at(th, 2 * math.pi * k / ws), w, role, sh(i / hs), col) for k in range(ws)])
        top = self.vert(at(0, 0), w, role, sh(1.0), col)
        inside = tuple(C + R @ Vector((0, 0, -r[2] * back * 0.5)))
        for i in range(len(rings) - 1):
            for k in range(ws):
                self.face([rings[i][k], rings[i][(k + 1) % ws], rings[i + 1][(k + 1) % ws], rings[i + 1][k]], mat, ref=inside)
        for k in range(ws):
            self.face([rings[0][k], rings[0][(k + 1) % ws], bot], mat, ref=inside)
            self.face([rings[-1][k], rings[-1][(k + 1) % ws], top], mat, ref=inside)

    def mesh_shell(self, pts, faces, w, role, shade=1.0, mat='toon', ref=None, col=None):
        """Any small closed shell given as points and faces (rig space), all on one bone set."""
        base = len(self.p)
        for p in pts:
            s = shade(p) if callable(shade) else shade
            self.vert(p, w, role, s, col)
        c = ref or tuple(sum((V(p) for p in pts), Vector()) / len(pts))
        for f in faces:
            self.face([base + i for i in f], mat, ref=c)

    # ── Sculpting ──

    def ringshell(self, c, R, section, n, w, role, shade=1.0, mat='toon', zs=1.0, tilt=None, col=None, prof=None, arc=None):
        """A closed shell swept round a vertical axis through `c` (a belt, a cuff, a collar, a torus): `section` is a closed
        loop of (dr, dy[, shade]) about the core circle of radius R; `zs` squashes it front to back, `tilt` (Euler) turns the
        whole, `prof(a)` scales R by angle, `w` may be a function of the point. With `arc` (a0, a1) it is an open sweep whose
        ends are capped."""
        T = Euler(tilt).to_matrix() if tilt else Matrix.Identity(3)
        C = V(c)
        cols = []
        cores = []
        m = len(section)
        steps = n if not arc else n + 1
        for k in range(steps):
            a = (2 * math.pi * k / n) if not arc else arc[0] + (arc[1] - arc[0]) * k / n
            f = prof(a) if prof else 1.0
            ca, sa = math.cos(a), math.sin(a)
            col_ids = []
            for s in section:
                dr, dy = s[0], s[1]
                sh = s[2] if len(s) > 2 else (shade(dy) if callable(shade) else shade)
                rr = R * f + dr
                p = C + T @ Vector((rr * ca, dy, rr * sa * zs))
                wv = w(tuple(p)) if callable(w) else w
                col_ids.append(self.vert(tuple(p), wv, role, sh, col))
            cols.append(col_ids)
            cores.append(C + T @ Vector((R * f * ca, 0, R * f * sa * zs)))
        last = len(cols) if not arc else len(cols) - 1
        for k in range(last):
            k2 = (k + 1) % len(cols)
            core = (cores[k] + cores[k2]) / 2
            for j in range(m):
                q = [cols[k][j], cols[k][(j + 1) % m], cols[k2][(j + 1) % m], cols[k2][j]]
                self.face(q, mat, ref=tuple(core))
        if arc:
            for end, k in ((0, 0), (1, len(cols) - 1)):
                # Cap an end: a fan to the section's middle.
                mid = sum((V(self.p[i]) for i in cols[k]), Vector()) / m
                tangent = (cores[1] - cores[0]) if end == 0 else (cores[-1] - cores[-2])
                inside = tuple(mid + (tangent.normalized() * (1 if end == 0 else -1)) * 0.01)
                a_id = self.vert(tuple(mid), self.w[cols[k][0]], role, self.shade[cols[k][0]], col)
                for j in range(m):
                    self.face([cols[k][j], cols[k][(j + 1) % m], a_id], mat, ref=inside)
        return cols

    def band(self, c, r_out, r_in, h, n, w, role, shade=1.0, mat='toon', zs=1.0, tilt=None, col=None, section=6):
        """A closed band round a vertical axis (a belt, a cuff): its outer face a little rounded (`section` 4: a plain one,
        for a rope or a wrap)."""
        R = (r_out + r_in) / 2
        o, i, hh = r_out - R, r_in - R, h / 2
        sec = [(i, -hh), (o * 0.85, -hh), (o, -hh * 0.4), (o, hh * 0.4), (o * 0.85, hh), (i, hh)] if section == 6 else [(i, -hh), (o, -hh * 0.6), (o, hh * 0.6), (i, hh)]
        return self.ringshell(c, R, sec, n, w, role, shade, mat, zs, tilt, col)

    def neighbours(self):
        nb = [set() for _ in self.p]
        for f in self.faces:
            for i in range(len(f)):
                a, b = f[i], f[(i + 1) % len(f)]
                nb[a].add(b); nb[b].add(a)
        return nb

    def relax(self, ids, iters=2, k=0.5):
        """Laplacian smoothing of the given vertices (never a pinned one)."""
        nb = self.neighbours()
        ids = [i for i in ids if i not in self.pinned]
        for _ in range(iters):
            new = {}
            for i in ids:
                if not nb[i]: continue
                avg = sum((V(self.p[j]) for j in nb[i]), Vector()) / len(nb[i])
                new[i] = tuple(lerp(V(self.p[i]), avg, k))
            for i, p in new.items(): self.p[i] = p

    def bump(self, ids, centre, radius, vec):
        """Push vertices near `centre` along `vec`, falling off over `radius` (a sculpt brush's stroke, as a function)."""
        C, D = V(centre), V(vec)
        for i in ids:
            if i in self.pinned: continue
            d = (V(self.p[i]) - C).length
            if d < radius:
                f = smooth01(1 - d / radius)
                self.p[i] = tuple(V(self.p[i]) + D * f)

    def mirror_x(self, rename=True):
        """Append a mirrored copy (x → -x, the bones' L and R swapped)."""
        n = len(self.p)
        swap = lambda b: (b[:-1] + ('L' if b[-1] == 'R' else 'R')) if rename and b[-1] in 'LR' and b not in ('root',) else b
        for i in range(n):
            x, y, z = self.p[i]
            self.vert((-x, y, z), {swap(k): v for k, v in self.w[i].items()}, self.role[i], self.shade[i], self.col[i])
        for f, m in list(zip(self.faces, self.mats)):
            self.faces.append(tuple(n + i for i in reversed(f)))
            self.mats.append(m)
        self.pinned |= {n + i for i in list(self.pinned) if i < n}

    def tris(self):
        return sum(len(f) - 2 for f in self.faces)

    def compact(self):
        """Drop vertices no face uses (a hole cut in a loft leaves its middle behind)."""
        used = sorted({i for f in self.faces for i in f})
        remap = {o: n for n, o in enumerate(used)}
        for attr in ('p', 'w', 'role', 'shade', 'col'):
            src = getattr(self, attr)
            setattr(self, attr, [src[i] for i in used])
        self.faces = [tuple(remap[i] for i in f) for f in self.faces]
        self.pinned = {remap[i] for i in self.pinned if i in remap}

    def transform(self, m, ids=None):
        """Apply a 4x4 matrix (rig space) to vertices (all by default)."""
        for i in (ids if ids is not None else range(len(self.p))):
            self.p[i] = tuple(m @ V(self.p[i]))

    def merge(self, other):
        n = len(self.p)
        self.p += other.p; self.w += other.w; self.role += other.role; self.shade += other.shade; self.col += other.col
        self.faces += [tuple(n + i for i in f) for f in other.faces]
        self.mats += other.mats
        self.pinned |= {n + i for i in other.pinned}

# ─── Blender side: armature, ghost, meshes, export ──────────────────────────

def R2B(p): return Vector((p[0], -p[2], p[1]))

def collection(name, parent=None):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(c)
    return c

def clear_collection(name):
    c = bpy.data.collections.get(name)
    if not c: return
    for o in list(c.objects): bpy.data.objects.remove(o, do_unlink=True)

def build_armature(ref, name='Rig', coll=None, offset=(0, 0, 0)):
    old = bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old, do_unlink=True)
    arm = bpy.data.armatures.new(name)
    ob = bpy.data.objects.new(name, arm)
    (coll or bpy.context.scene.collection).objects.link(ob)
    ob.location = Vector(offset)
    bpy.context.view_layer.objects.active = ob
    for o in bpy.context.selected_objects: o.select_set(False)
    ob.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = {}
    for b in ref.data['bones']:
        e = arm.edit_bones.new(b['name'])
        h = R2B(b['p'])
        e.head = h
        e.tail = h + Vector((0, 0, 0.04))
        eb[b['name']] = e
    for b in ref.data['bones']:
        if b['parent']: eb[b['name']].parent = eb[b['parent']]
    bpy.ops.object.mode_set(mode='OBJECT')
    ob.show_in_front = True
    ob.data.display_type = 'STICK'
    return ob

def material(name):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    attr = nt.nodes.new('ShaderNodeVertexColor')
    attr.layer_name = 'Col'
    nt.links.new(attr.outputs[0], bsdf.inputs['Base Color'])
    if name == 'glow':
        for key in ('Emission Color', 'Emission'):
            if key in bsdf.inputs:
                nt.links.new(attr.outputs[0], bsdf.inputs[key]); break
        if 'Emission Strength' in bsdf.inputs: bsdf.inputs['Emission Strength'].default_value = 1.0
    bsdf.inputs['Roughness'].default_value = 0.8
    return m

MATS = ('toon', 'flat', 'glow')

def preview_rgb(part, i):
    role = part.role[i]
    if role == 'fixed': c = part.col[i]
    else: c = part.ref.role_rgb.get(role, (1, 0, 1))
    s = part.shade[i]
    # As the game tones it (`paintTone`, assemble.ts): darks keep their hue, lights lean warm.
    if s < 1:
        g = 1 + (1 - s) * 0.32
        return (c[0] ** g * s, c[1] ** g * s, c[2] ** g * (s + (1 - s) * 0.08))
    k = s - 1
    return (min(1.0, c[0] * s + k * 0.04), min(1.0, c[1] * (1 + k * 0.92) + k * 0.03), min(1.0, c[2] * (1 + k * 0.92)))

def to_object(part, name, arm=None, coll=None, offset=(0, 0, 0)):
    old = bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old, do_unlink=True)
    me = bpy.data.meshes.new(name)
    me.from_pydata([R2B(p) for p in part.p], [], [tuple(f) for f in part.faces])
    me.update()
    for m in MATS: me.materials.append(material(m))
    for poly, m in zip(me.polygons, part.mats): poly.material_index = MATS.index(m)
    for poly in me.polygons: poly.use_smooth = True
    col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i in range(len(part.p)):
        r, g, b = preview_rgb(part, i)
        col.data[i].color = (r, g, b, 1.0)
    me.color_attributes.active_color = col
    ra = me.attributes.new('_role', 'FLOAT', 'POINT')
    sa = me.attributes.new('_shade', 'FLOAT', 'POINT')
    for i in range(len(part.p)):
        ra.data[i].value = float(part.ref.roles.index(part.role[i]))
        sa.data[i].value = float(part.shade[i])
    ob = bpy.data.objects.new(name, me)
    (coll or bpy.context.scene.collection).objects.link(ob)
    ob.location = Vector(offset)
    groups = {}
    for i, w in enumerate(part.w):
        for b, v in w.items():
            g = groups.get(b) or ob.vertex_groups.new(name=b)
            groups[b] = g
            g.add([i], v, 'REPLACE')
    if arm:
        ob.parent = arm
        ob.location = (0, 0, 0)
        mod = ob.modifiers.new('Armature', 'ARMATURE')
        mod.object = arm
    return ob

def ghost(ref, name='ghost', coll=None, offset=(-0.9, 0, 0)):
    """The drawn rig's mesh as it is in the game (its vertex colours), to sculpt against."""
    old = bpy.data.objects.get(name)
    if old: bpy.data.objects.remove(old, do_unlink=True)
    verts, faces, cols = [], [], []
    for p in ref.data['parts']:
        base = len(verts)
        pos, c = p['pos'], p['col']
        for i in range(0, len(pos), 3):
            verts.append(R2B(pos[i:i + 3])); cols.append(c[i:i + 3])
        idx = p['idx']
        for t in range(0, len(idx), 3): faces.append((base + idx[t], base + idx[t + 1], base + idx[t + 2]))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    me.materials.append(material('toon'))
    col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    for i, c in enumerate(cols): col.data[i].color = (c[0], c[1], c[2], 1)
    for poly in me.polygons: poly.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    (coll or bpy.context.scene.collection).objects.link(ob)
    ob.location = Vector(offset)
    return ob

def export_figure(char, P, arm, folder):
    """Write <folder>/<character>.glb: the armature and the figure's mesh, 'lod0'."""
    os.makedirs(folder, exist_ok=True)
    coll = collection('sculpt-export')
    clear_collection('sculpt-export')
    # The loader finds the mesh by this exact name: nothing else may hold it (Blender would add ".001").
    for o in list(bpy.data.objects):
        if o.name.startswith('lod0'): bpy.data.objects.remove(o, do_unlink=True)
    ob = to_object(P, 'lod0', arm=arm, coll=coll)
    assert ob.name == 'lod0', ob.name
    bpy.context.view_layer.update()
    for o in bpy.context.view_layer.objects:
        if o: o.select_set(False)
    arm.select_set(True)
    ob.select_set(True)
    bpy.context.view_layer.objects.active = arm
    path = os.path.join(folder, char.replace(':', '-') + '.glb')
    bpy.ops.export_scene.gltf(
        filepath=path, export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_skins=True,
        export_animations=False, export_attributes=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False,
        export_normals=True, export_texcoords=False, export_materials='EXPORT', export_morph=False, export_extras=False,
        export_image_format='NONE')
    clear_collection('sculpt-export')
    return path
