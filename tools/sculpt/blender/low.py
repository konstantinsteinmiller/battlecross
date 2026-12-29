"""
The low-poly sculpts, taken from the high-poly ones (roadmap #300, 2026-12-24): as many triangles as the drawn figure has, about
2,600 for the hero and 1,600 for the goblin, and as much of the 15,000 and 10,000 as those can carry. Nothing is sculpted twice:

- each high-poly piece is thinned on its own, to a budget set by how much of it is seen (the face, the hair and the hands first);
- the light painted on the high-poly surface is read back over every low face and kept in its corners, so folds, planes and
  creases that are no longer shaped are still painted;
- pieces too small to be worth a triangle are left out, and the piece under them closes the gap.

    build_low('hero-m')      thin, paint and export art-3d/sculpt/low/hero-m.glb
"""
from collections import namedtuple
import hashlib as _hashlib, pickle as _pickle, tempfile as _tempfile
import re
from mathutils.bvhtree import BVHTree as _BVH
LOW_DIR = os.path.join(KIT_ROOT, 'art-3d', 'sculpt', 'low')

# Triangles a side for each piece (0: left out); (triangles, crease angle) where a piece is not cut in planes; Tube(sides, heights)
# for a band round a limb or the waist: rings measured on the high surface at those heights (0 its foot, 1 its top), closed; 'inlay' for a border cut
# into the piece it lies on.
Tube = namedtuple('Tube', 'sides at')
# A chain: no thinning gets through rings, so its links are built anew as studs of eight triangles: `at()` gives (middle, along, across, out, half sizes).
Links = namedtuple('Links', 'at')
def _studs(links):
    P, T = [], []
    for m, d, v, o, (a, b, c) in links:
        i = len(P); P += [m + d * a, m + v * b, m - d * a, m - v * b, m + o * c, m - o * c]
        for j in range(4):
            k = (j + 1) % 4; up = np.dot(np.cross(d, v), o) > 0
            T += [(i + j, i + k, i + 4), (i + k, i + j, i + 5)] if up else [(i + k, i + j, i + 4), (i + j, i + k, i + 5)]
    return np.array(P), np.array(T)
LOW = {
    'hero-m': dict(
        head=(380, 75), eye=(14, 80), iris=(12, 80), pupil=0, glint=4, lash=(14, 50), lid=(12, 80), brow=14, mouth=16, hair=440,
        tunic=140, shirt=8, collar=34, sleeve=62, arm=16, belt=Tube(14, (0.04, 0.96)), beltTail=12, buckle=44, hole=0, skirt=150, underskirt=0,
        trousers=100, boot=76, sole=12, cuff=40, gauntlet=Tube(8, (0.03, 0.55, 0.72, 0.97)), wristR=0, fist=150, handL=140, pad=80, rivet=0,
        strap=56, strapBuckle=20, hood=110, drape=84),
    'enemy:goblin': dict(
        ear=30, head=390, eye=(12, 80), pupil=8, glint=0, lid=(10, 80), brow=12, mouth=10, tusk=8, trunk=100, vest=140, toggle=0, arm=42,
        bracer=Tube(8, (0.03, 0.5, 0.97)), wristR=10, fist=120, handL=120, trousers=120, sash=Tube(14, (0.05, 0.95)), knot=10, tail=20,
        pouch=32, tie=0, leg=24, foot=54, linen=Tube(7, (0.05, 0.95)), instep=0),
}
low_budgets(); beast_budgets()                           # the people's (people.py), the beasts' (beasts.py)
HALVED = ('head',)                                       # made even first and thinned alike on both sides
KEEP = {'head': lambda p: 0.35 + 0.65 * smooth01(ramp(p[2], 0.02, 0.09))}   # 0: thin it first, 1: last
SLEEVED = {'look:trainerPyro'}
SIZE = {'arm': 0.90, 'linen': 1.12, 'sash': 1.05, 'belt': 1.01, 'rope': 1.12}   # a band stands clear of what it holds, a limb inside its sleeve
EYES = ('eye', 'iris', 'pupil', 'glint', 'lash', 'lid')

OWN = {m for f in ('people.py', 'rogues.py', 'townsfolk.py') for m in re.findall(r'^def (\w+)', open(os.path.join(KIT_ROOT, 'tools', 'sculpt', 'blender', f), encoding='utf8').read(), re.M)}
CREATURES = set()                                            # everybody made with `creature` (monsters.py)
class Made:
    """A low piece laid out corner by corner: `make()` returns its (corners, triangles); only its paint comes from the high one."""
    def __init__(self, make): self.make = make
_BUILT = {}                                              # a high poly built in this same run (`fine.py --both`): not sculpted twice
def _parted(P):
    out = []
    for q in P.pieces:
        a, b = q['at']
        f = [(tuple(i - a for i in t)) for t in P.faces if a <= t[0] < b]
        out.append(dict(name=q['name'], p=P.p[a:b], faces=f, role=P.role[a:b], shade=P.shade[a:b], col=P.col[a:b]))
    return out
def _high(char):
    """The painted high-poly figure, piece by piece (kept in the temp folder until the sculpt or its paint changes)."""
    h = _hashlib.sha1()
    for f in ('solid.py', 'parts.py', 'fine.py', 'paint.py', 'kit.py'): h.update(open(os.path.join(KIT_ROOT, 'tools', 'sculpt', 'blender', f), 'rb').read())
    # Of the people only this one: its code object, whatever happens to the others.
    done = set()
    def eat(c):
        h.update(c.co_code)
        for n in c.co_names:                             # and what it calls of people.py and rogues.py
            g = globals().get(n)
            if n not in done and getattr(g, '__code__', None) and g.__name__ in OWN: done.add(n); eat(g.__code__)
        for k in c.co_consts: eat(k) if hasattr(k, 'co_code') else h.update(repr(k).encode())
    # A figure made by a maker (`_hairs`) holds its pieces' functions in its closure: they count too, or an edit of one is never built.
    todo, seen = [c.cell_contents for c in FIGURES[char].__closure__ or ()], set()
    while todo:
        o = todo.pop()
        if isinstance(o, (tuple, list)): todo += list(o)
        elif getattr(o, '__code__', None):
            if id(o) not in seen: seen.add(id(o)); eat(o.__code__); todo += [c.cell_contents for c in o.__closure__ or ()]
        else: h.update(repr(o).encode())
    if char.startswith('kit:shield'): h.update(open(os.path.join(KIT_ROOT, 'tools', 'sculpt', 'blender', 'shields.py'), 'rb').read())
    if FIGURES[char].__name__ != '<lambda>': eat(FIGURES[char].__code__)
    else:                                                # (a creature: whatever its file, a change of it counts)
        for f in ('monsters.py', *np.atleast_1d(CREATURE_FILE[char])) if char in CREATURE_FILE else ('beasts.py', 'critters.py'): h.update(open(os.path.join(KIT_ROOT, 'tools', 'sculpt', 'blender', f), 'rb').read())
    path = os.path.join(_tempfile.gettempdir(), 'bc-high-%s-%s.pickle' % (char.replace(':', '-'), h.hexdigest()[:12]))
    if char in _BUILT: _pickle.dump(_BUILT[char], open(path, 'wb')); return _BUILT[char]
    if os.path.exists(path): return _pickle.load(open(path, 'rb'))
    P, counts = sculpt(char)
    occ = [Part('x', 0, P.ref)]; occ[0].merge(P)
    paint(P, occ, crease=0.85, **PAINT.get(char, PAINT['hero-m']))
    out = _parted(P)
    _pickle.dump(out, open(path, 'wb'))
    return out

def _welded(p, faces):
    ix, P, m = {}, [], []
    for q in p:
        k = tuple(round(c, 6) for c in q)
        if k not in ix: ix[k] = len(P); P.append(q)
        m.append(ix[k])
    T = [tuple(m[i] for i in f) for f in faces]
    return np.array(P), np.array([t for t in T if len(set(t)) == 3])

def _thinned(P, T, tris, keep=None, even=False):
    me = bpy.data.meshes.new('low'); me.from_pydata(P.tolist(), [], T.tolist())
    ob = bpy.data.objects.new('low', me); bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new('d', 'DECIMATE'); m.decimate_type = 'COLLAPSE'; m.use_collapse_triangulate = True
    m.use_symmetry = even; m.symmetry_axis = 'X'
    if keep:
        g = ob.vertex_groups.new(name='keep')
        for i, p in enumerate(P): g.add([i], float(max(0.1, 1 - keep(p))), 'REPLACE')
        m.vertex_group = 'keep'; m.vertex_group_factor = 0.5     # (a weight of 0 would lock the corner)
    def run(r):
        m.ratio = r
        dg = bpy.context.evaluated_depsgraph_get()
        o = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
        V3 = np.empty(len(o.vertices) * 3); o.vertices.foreach_get('co', V3)
        F = np.array([tuple(q.vertices) for q in o.polygons]); bpy.data.meshes.remove(o)
        return V3.reshape(-1, 3), F
    r = min(1.0, tris / len(T)); best = run(r)
    for _ in range(8):                                   # (the modifier's ratio is not quite its triangles)
        n = len(best[1])
        if n <= tris and n >= tris - 3: break
        r *= (tris - 1) / n
        if r >= 1: break
        best = run(r)
    bpy.data.objects.remove(ob, do_unlink=True); bpy.data.meshes.remove(me)
    return best

def _half(P, T):
    """The side at x > 0, open along the middle."""
    import bmesh
    b = bmesh.new(); vs = [b.verts.new(p) for p in P]
    for t in T: b.faces.new([vs[i] for i in t])
    bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], dist=1e-5, plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True)
    bmesh.ops.triangulate(b, faces=b.faces[:])
    b.verts.index_update()
    out = np.array([tuple(v.co) for v in b.verts]), np.array([[v.index for v in f.verts] for f in b.faces]); b.free()
    return out

def _whole(P, T):
    """The other half put on: the open edge laid on x = 0 and shared."""
    n = {}
    for t in T:
        for i in range(3): e = tuple(sorted((t[i], t[i - 1]))); n[e] = n.get(e, 0) + 1
    P = P.copy(); rim = sorted({i for e, c in n.items() if c == 1 for i in e}); P[rim, 0] = 0
    ix = np.arange(len(P)) + len(P); ix[rim] = rim
    Q = np.concatenate([P, P * (-1, 1, 1)]); F = np.concatenate([T, ix[T][:, ::-1]])
    used = np.unique(F); back = np.full(len(Q), -1); back[used] = np.arange(len(used))
    return Q[used], back[F]

def _tube(P, T, spec):
    """Rings of `sides` corners round an upright band, on its outer surface, closed at both ends."""
    tree = _BVH.FromPolygons([Vector(p) for p in P], T.tolist())
    lo, hi = P.min(0), P.max(0); c = (lo + hi) / 2; m = spec.sides; V3, F = [], []
    for a in spec.at:
        y = lo[1] + (hi[1] - lo[1]) * a
        o = np.array([c[0], y, c[2]])
        for _ in range(3):                               # the ring's own middle
            R = []
            for k in range(m):
                t = 2 * math.pi * (k + 0.5) / m; d = np.array([math.sin(t), 0, math.cos(t)])
                best = None
                for dy in (0, 0.004, -0.004):
                    h = tree.ray_cast(Vector(o + d * 0.6 + np.array([0, dy, 0])), Vector(-d), 0.6)[0]
                    if h is not None: best = np.array([h[0], y, h[2]]); break
                R.append(best if best is not None else o + d * 0.05)
            o = np.array([np.mean([q[0] for q in R]), y, np.mean([q[2] for q in R])])
        V3 += R
    for a in range(len(spec.at) - 1):
        for k in range(m):
            i, j = a * m + k, a * m + (k + 1) % m
            F += [(i, j, j + m), (i, j + m, i + m)]
    top = (len(spec.at) - 1) * m
    for k in range(1, m - 1): F += [(0, k + 1, k), (top, top + k, top + k + 1)]
    return np.array(V3), np.array(F)

def _frame(P, T, tongue):
    """A square buckle built anew, for thinned it is a torn plate: an outer and an inner square, joined at the front, the back and the walls."""
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); a = np.linalg.norm(n, axis=1); up = n[:, 2] > 0.95 * a
    z = P[T[up]].mean(1)[:, 2]; o = np.argsort(z); w = np.cumsum(a[up][o]); front, back = z[o][np.searchsorted(w, w[-1] / 2)], P[:, 2].min()
    Q = P[:, :2]
    def box(t): e = np.array([(math.cos(t), math.sin(t)), (-math.sin(t), math.cos(t))]); v = Q @ e.T; return e, v.min(0), v.max(0)
    e, lo, hi = min((box(math.radians(d)) for d in range(0, 90, 3)), key=lambda b: np.prod(b[2] - b[1]))
    c, r = (lo + hi) / 2, (hi - lo) / 2; S = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    V = [(*((c + r * s * k) @ e), z) for z in (front, back) for k in (1.0, 0.60) for s in S]; F = []
    for i in range(4):
        j = (i + 1) % 4
        for q in ((i, j, j + 4, i + 4), (i + 8, i + 12, j + 12, j + 8), (i, i + 8, j + 8, j), (i + 4, j + 4, j + 12, i + 12)): F += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    if tongue:
        k = len(V); x0, x1, y, h = c[0] - r[0] * 0.30, c[0] + r[0] * 0.82, c[1], r[1] * 0.13
        V += [(x, y_, z) for z in (front + 0.004, back + 0.002) for x, y_ in ((x0, y - h), (x1, y - h), (x1, y + h), (x0, y + h))]
        for q in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)): F += [(k + q[0], k + q[1], k + q[2]), (k + q[0], k + q[2], k + q[3])]
    return np.array(V), np.array(F)

def _hollow(P, T):
    """A plate with a hole in it: nothing lies behind its middle's upper half."""
    lo, hi = P.min(0), P.max(0); t = _BVH.FromPolygons([Vector(p) for p in P], T.tolist())
    return all(_front(t, (lo[0] + hi[0]) / 2 + u * (hi[0] - lo[0]), (lo[1] + hi[1]) / 2 + v * (hi[1] - lo[1])) is None for u in (-0.06, 0.06) for v in (0.17, -0.17))

def _covered(high, hi):
    """Which of a piece's corners lie inside another piece: their dark is never seen, and must not be mixed into what is."""
    out = np.zeros(len(hi['p']), bool); P = np.array(hi['p'])
    for o in high:
        if o is hi: continue
        Q = np.array(o['p']); lo, up = Q.min(0), Q.max(0)
        ids = np.flatnonzero(((P > lo) & (P < up)).all(axis=1) & ~out)
        if not len(ids): continue
        t = o.setdefault('tree', _BVH.FromPolygons([Vector(p) for p in o['p']], o['faces']))
        for i in ids:
            x = Vector(P[i]); loc, n, _, d = t.find_nearest(x)
            if (x - loc).dot(n) < -0.0015: out[i] = True
    return out

def _front(tree, x, y):
    h = tree.ray_cast(Vector((x, y, 1.0)), Vector((0, 0, -1)), 1.2)[0]
    return h[2] if h is not None else None

def _used(P, T):
    ix, T = np.unique(T, return_inverse=True)
    return P[ix], T.reshape(-1, 3)

# ── Borders let into a piece ──
# The strip is CUT into the thinned cloth, never laid on it: two thin surfaces that are thinned apart cross each other. Every edge gets
# a corner at each place where the border's line crosses it (there may be several: a stole has four), each triangle is split along the
# lines between them, and where the line bends inside a triangle that one is halved first. Nothing leaves the cloth's own surface.
_GRID = np.array([(i, j, 9 - i - j) for i in range(1, 8) for j in range(1, 9 - i)]) / 9.0
_NEAR = 0.0030                                           # a line this near to a corner goes through the corner

def _outer(P, T):
    """The triangles that can be seen: they look away from the piece's middle, and not straight up or down (its closed ends)."""
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-15
    d = (P[T].mean(1) - (P.min(0) + P.max(0)) / 2) * (1, 0, 1); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-15
    return (d * n).sum(1) > 0.12

def _at(P, T, gs):
    """The border's worst g at a grid of places on each triangle: below 0 is inside."""
    X = np.einsum('gk,tkc->tgc', _GRID, P[T]).reshape(-1, 3)
    return np.max([np.asarray(g(X), float) for g in gs], axis=0).reshape(len(T), -1)

def _filled(ring, P):
    """The best triangles for a small flat ring of corners, some of them in line: none without an area."""
    n = len(ring)
    if n == 3: return [tuple(ring)]
    Q = P[ring]; best = {}
    def cost(i, j, k):
        a, b, c = Q[i], Q[j], Q[k]; s = np.linalg.norm(np.cross(b - a, c - a)) / 2
        return (((b - a) ** 2).sum() + ((c - b) ** 2).sum() + ((a - c) ** 2).sum()) / s if s > 2e-8 else 1e7
    def go(i, k):
        if k - i < 2: return 0.0, ()
        if (i, k) not in best: best[i, k] = min(((go(i, j)[0] + go(j, k)[0] + cost(i, j, k), (j,)) for j in range(i + 1, k)), key=lambda x: x[0])
        return best[i, k]
    out, todo = [], [(0, n - 1)]
    go(0, n - 1)
    while todo:
        i, k = todo.pop()
        if k - i < 2: continue
        j = best[i, k][1][0]; out.append((ring[i], ring[j], ring[k])); todo += [(i, j), (j, k)]
    return out

def _pairs(ids):
    """Every way to join an even number of places round a ring without two lines crossing."""
    if not ids: yield []; return
    for q in range(1, len(ids), 2):
        for a in _pairs(ids[1:q]):
            for b in _pairs(ids[q + 1:]): yield [(ids[0], ids[q])] + a + b

def _cut(P, T, g, others=()):
    """(points, triangles, which triangle each was) of a mesh cut along g = 0 wherever that is seen and inside the `others`."""
    on = _outer(P, T)
    if others: on &= (_at(P, T, others) < 0.004).any(1)
    E = np.array(sorted({(min(t[i], t[i - 1]), max(t[i], t[i - 1])) for t in T[on].tolist() for i in range(3)}), int).reshape(-1, 2)
    if not len(E): return P, T, np.arange(len(T))
    N = 96; k = np.linspace(0, 1, N + 1); a, d = P[E[:, 0]], P[E[:, 1]] - P[E[:, 0]]
    G = np.asarray(g((a[:, None] + d[:, None] * k[None, :, None]).reshape(-1, 3)), float).reshape(len(E), -1)
    new, made = [], {}
    for e, (row, L) in enumerate(zip(G, np.linalg.norm(d, axis=1))):
        s = row < 0; at = []
        for i in np.flatnonzero(s[1:] != s[:-1]):
            lo, hi = k[i], k[i + 1]
            for _ in range(14):
                m = (lo + hi) / 2
                if (g((a[e] + d[e] * m)[None])[0] < 0) == s[i]: lo = m
                else: hi = m
            at.append((lo + hi) / 2)
        i = 0
        while i < len(at) - 1:                           # in and out again within a hair: not a strip
            if (at[i + 1] - at[i]) * L < _NEAR: del at[i:i + 2]
            else: i += 1
        at = [m for m in at if m * L > _NEAR and (1 - m) * L > _NEAR]
        if at: made[tuple(int(i) for i in E[e])] = [len(P) + len(new) + i for i in range(len(at))]; new += [a[e] + d[e] * m for m in at]
    if new: P = np.concatenate([P, np.array(new)])
    out, was = [], []
    for ti, t in enumerate(T.tolist()):
        ring, side = [], []                              # the corners round it; the sides of the triangle each lies on
        for i in range(3):
            u, v = t[i], t[(i + 1) % 3]; m = made.get((min(u, v), max(u, v)), [])
            ring += [u] + (m if u < v else m[::-1]); side += [{i, (i + 2) % 3}] + [{i}] * len(m)
        parts = [list(range(len(ring)))]
        if on[ti]:
            R = P[ring]; mid = (R + np.roll(R, -1, 0)) / 2; s = np.asarray(g(mid), float) < 0
            ends = [i for i in range(len(ring)) if s[i] != s[i - 1]]
            best = None
            for way in _pairs(ends) if 0 < len(ends) <= 10 else ():
                way = [w for w in way if not side[w[0]] & side[w[1]]]
                if not way: continue
                X = np.concatenate([R[i] + (R[j] - R[i]) * np.linspace(0.2, 0.8, 4)[:, None] for i, j in way])
                c = np.abs(np.asarray(g(X), float)).mean() + 0.02 * (len(ends) / 2 - len(way))
                if best is None or c < best[0]: best = c, way
            for i, j in best[1] if best else ():
                q = next(q for q in parts if i in q and j in q); parts.remove(q)
                x, y = sorted((q.index(i), q.index(j))); parts += [q[x:y + 1], q[y:] + q[:x + 1]]
        for q in parts:
            f = _filled([ring[i] for i in q], P); out += f; was += [ti] * len(f)
    return P, np.array(out, int), np.array(was)

def _halved(P, T, bad):
    """The bad triangles cut in two across their longest side, and the neighbour behind that side with them."""
    split = {}
    for t in T[bad].tolist():
        i = max(range(3), key=lambda i: np.linalg.norm(P[t[i]] - P[t[(i + 1) % 3]])); e = tuple(sorted((t[i], t[(i + 1) % 3])))
        if e not in split: split[e] = len(P) + len(split)
    P = np.concatenate([P, [(P[a] + P[b]) / 2 for a, b in split]]); out = []
    for t in T.tolist():
        ring = []
        for i in range(3): ring.append(t[i]); m = split.get(tuple(sorted((t[i], t[(i + 1) % 3])))); ring += [m] if m is not None else []
        out += _filled(ring, P)
    return P, np.array(out, int)

def _eased(P, F, of, tris):
    """What the cuts made too fine joined again, cloth and borders as ONE surface with the lines between them kept (`of`: which each triangle is)."""
    import bmesh
    for deg in (1, 3, 5, 7, 9, 11, 13, 15):
        b = bmesh.new(); vs = [b.verts.new(p) for p in P]
        for t, m in zip(F.tolist(), of.tolist()): b.faces.new([vs[i] for i in t]).material_index = m
        b.normal_update()                                # (or no two faces are flat to each other)
        bmesh.ops.dissolve_limit(b, angle_limit=math.radians(deg), use_dissolve_boundaries=False, verts=b.verts[:], edges=b.edges[:], delimit={'MATERIAL'})
        bmesh.ops.triangulate(b, faces=b.faces[:], quad_method='SHORT_EDGE', ngon_method='BEAUTY')
        b.verts.index_update()
        out = np.array([tuple(v.co) for v in b.verts]), np.array([[v.index for v in f.verts] for f in b.faces]), np.array([f.material_index for f in b.faces]); b.free()
        if len(out[1]) <= tris: break
    return out

def _no_lines(P, T, of):
    """Three corners in one line are no triangle: with the neighbour over its longest side it becomes two that are."""
    T, of = T.copy(), of.copy(); P32 = np.array(P, np.float32).astype(float)
    for _ in range(64):
        a = np.linalg.norm(np.cross(P32[T[:, 1]] - P32[T[:, 0]], P32[T[:, 2]] - P32[T[:, 0]]), axis=1); done = True
        for i in np.flatnonzero(a < 6e-9):
            t = T[i]; k = max(range(3), key=lambda j: np.linalg.norm(P32[t[j]] - P32[t[(j + 1) % 3]])); p, q, m = t[k], t[(k + 1) % 3], t[(k + 2) % 3]
            for n in np.flatnonzero((T == p).any(1) & (T == q).any(1)):
                u = T[n].tolist(); j = u.index(q)
                if n == i or u[(j + 1) % 3] != p: continue
                d = u[(j + 2) % 3]
                if d == m: continue
                T[n] = (q, m, d); T[i] = (m, p, d); of[i] = of[n]; done = False; break
            if not done: break
        if done: break
    return T, of

def _let_in(P, T, lets, tris, stray=6e-5, most=48):
    """(points, the cloth's triangles, [each border's]) with every border of `lets` ([g, ...] each, inside is where all are below 0) cut in.
    `stray`: how much of a triangle (m2) may lie on the wrong side of a line before the cloth is made finer there; `most`: by how many;
    `tris`: about how many are left in the end."""
    room = len(T) + most
    while True:
        Q, F, was = P, T, np.arange(len(T))
        for gs in lets:
            for g in gs: Q, F, w = _cut(Q, F, g, [o for o in gs if o is not g]); was = was[w]
        area = np.linalg.norm(np.cross(Q[F[:, 1]] - Q[F[:, 0]], Q[F[:, 2]] - Q[F[:, 0]]), axis=1) / 2; seen = _outer(Q, F)
        wrong = np.zeros(len(T)); strips = []; free = np.ones(len(F), bool)
        for gs in lets:
            v = _at(Q, F, gs); part = (v < 0).mean(1); inside = free & (part > np.where(seen, 0.5, 0.95)); free &= ~inside
            np.add.at(wrong, was, np.where(inside, (v > 0.0015).mean(1), np.where(free, (v < -0.0015).mean(1), 0)) * area * seen); strips.append(F[inside])
        bad = np.flatnonzero(wrong > stray); left = room - len(T)
        if not len(bad) or left < 2:
            of = np.concatenate([np.zeros(int(free.sum()), int)] + [np.full(len(s), i + 1) for i, s in enumerate(strips)])
            Q, F, of = _eased(Q, np.concatenate([F[free], *strips]), of, tris)
            F, of = _no_lines(Q, F, of)
            return Q, F[of == 0], [F[of == i + 1] for i in range(len(lets))], float(wrong.sum())
        P, T = _halved(P, T, bad[np.argsort(-wrong[bad])][:max(1, left // 2)])

_AT = np.array([(0.90, 0.05, 0.05), (0.70, 0.15, 0.15), (0.50, 0.40, 0.10), (0.50, 0.10, 0.40), (0.40, 0.30, 0.30)])

# What is worn under a plate: thinned, its flat sides cross the plate's, so it draws in wherever the plate lies over it.
UNDER = {'shirt': ('plate', 'belly')}
def _sunk_under(V3, over, by=0.018):
    trees = [_BVH.FromPolygons([Vector(p) for p in h['p']], h['faces']) for h in over]
    out = V3.copy()
    for i, p in enumerate(V3):
        d = Vector((p[0], 0, p[2]))
        if d.length < 1e-4: continue
        d.normalize()
        # (Just under its edge, too: the side from there up goes behind it.)
        if any(t.ray_cast(Vector(p) + Vector((0, up, 0)) - d * 0.01, d, 0.06)[2] is not None for t in trees for up in (0, 0.035)): out[i] = p - np.array(d) * by
    return out

# A plate worn on the front (a brooch over a cape's edge, a buckle over a belt) stands on what lies under it, however thinned that is.
PROUD = ('keyhole', 'brooch', 'stone', 'buckle', 'strapBuckle', 'clasp', 'sun', 'sunBoss', 'boss')
def _clear_of(V3, A, out, by=0.0038):
    under = _BVH.FromPolygons([Vector(p) for p in out.p], out.faces); own = _BVH.FromPolygons([Vector(p) for p in V3], A.tolist())
    lo, hi = V3.min(0), V3.max(0); top, need = hi[2] - 0.006, 0.0
    for x in np.linspace(lo[0], hi[0], 15):
        for y in np.linspace(lo[1], hi[1], 15):
            a, b = _front(own, x, y), _front(under, x, y)
            if a is not None and b is not None and a > top: need = max(need, b + by - a)
    return min(need, 0.030)

def low(char, only=None):
    ref = ref_of(char)
    defs = {}
    FIG = FIGURES[char]()
    for q in FIG.pieces: defs.setdefault(q['name'], []).append(q)
    seen, out, counts = {}, Part(char, 0, ref), {}
    out.spans = []                                       # where each piece lies, for the kit (assembly.py)
    high = _high(char)
    head = next((h for h in high if h['name'] == 'head'), high[0])                 # (a closed helmet has no face under it)
    face = [_BVH.FromPolygons([Vector(p) for p in head['p']], head['faces'])]      # the high face, then the low one
    if head['name'] != 'head': face.append(face[0])
    def sunk(x, y):
        a, b = _front(face[0], x, y), _front(face[1], x, y)
        return b - a if a is not None and b is not None else 0.0
    eyes, was = None, 0
    for hi in sorted(high, key=lambda h: h['name'] != 'head'):
        n = hi['name']; k = seen[n] = seen.get(n, -1) + 1
        q = defs[n][k]
        spec = LOW[char].get(n)
        if not spec or spec == 'inlay' or (only and n not in only and n != 'head'): continue
        tube = isinstance(spec, Tube)
        tris, crease = (0, 12.0) if isinstance(spec, Links) else (0, 40.0) if tube or isinstance(spec, Made) else spec if isinstance(spec, tuple) else (spec, 30.0)
        P, T = _welded(hi['p'], hi['faces'])
        if q['mirror']:                                  # thinned once, then mirrored, as it was made
            half = len(hi['p']) // 2
            P, T = _welded(hi['p'][:half], [f for f in hi['faces'] if f[0] < half])
        if isinstance(spec, Made): V3, A = spec.make()
        elif tube: V3, A = _tube(P, T, spec)
        elif isinstance(spec, Links): V3, A = _studs(spec.at())
        elif n in ('buckle', 'strapBuckle') and _hollow(P, T): V3, A = _frame(P, T, n == 'buckle')
        elif n in HALVED: V3, A = _thinned(*_whole(*_half(P, T)), tris, KEEP.get(n), even=True)
        else: V3, A = _thinned(P, T, tris, KEEP.get(n))
        if n == 'head': face.append(_BVH.FromPolygons([Vector(p) for p in V3], A.tolist()))
        if n in SIZE and char not in CREATURES:                # (people's proportions: a creature's arm is as thick as it is)
            mid = (V3.min(0) + V3.max(0)) / 2; mid[1] = 0
            V3 = (V3 - mid) * (SIZE[n], 1, SIZE[n]) + mid
            # An arm inside a long sleeve shows at the wrist alone: above that it is only there to carry the hand.
            if n == 'arm' and char in SLEEVED: V3[:, (0, 2)] = np.where(V3[:, 1:2] > 0.585, mid[[0, 2]] + (V3[:, (0, 2)] - mid[[0, 2]]) * 0.2, V3[:, (0, 2)])
        # What lies on the face goes where the thinner face now is.
        if n in ('mouth', 'brow'): V3 = V3 + np.array([[0, 0, sunk(p[0], p[1]) + 0.0012] for p in V3])
        if n in EYES:
            if eyes is None:
                e = [p for h in high if h['name'] == 'eye' for p in h['p']]
                e = [sunk(p[0], p[1]) for p in e if p[2] > (_front(face[0], p[0], p[1]) or 0) - 1e-4]
                eyes = float(np.clip(np.percentile(e, 85), 0, 0.008)) if e else 0.0; print('   eyes forward %.4f' % eyes)
            V3 = V3 + np.array([0, 0, eyes])
        if n in PROUD and out.faces: V3 = V3 + np.array([0, 0, _clear_of(V3, A, out)])
        if n in UNDER: V3 = _sunk_under(V3, [h for h in high if h['name'] in UNDER[n]])
        if only and n not in only: continue
        # The borders let into it: each is its own surface's light on a strip of this one, cut to a clean line.
        jobs, A = [], no_slivers(V3, A)
        lets = [t for t in FIG.pieces if t['inlay'] and t['inlay'][0] == n and LOW[char].get(t['name']) == 'inlay']
        if lets:
            gs = [t['inlay'][1] if isinstance(t['inlay'][1], (tuple, list)) else (t['inlay'][1],) for t in lets]
            V3, A, strips, off = _let_in(*_welded(V3, A.tolist()), gs, len(A) * 1.5 + 24 * len(gs))
            # (A strip that wanders is what the owner sent back on 2026-12-24: spikes over a robe. Better no part than a broken one.)
            if off > 8e-4: raise RuntimeError('%.0f mm2 of %s lie across a border: give it more triangles or a finer border' % (off * 1e6, n))
            if off > 4e-4: print('   STRAY: %.0f mm2 of %s lie across a border' % (off * 1e6, n))
            for t, strip in zip(lets, strips):
                th = [h for h in high if h['name'] == t['name']]
                if len(strip): jobs.append((*_used(V3, strip), th[min(k, len(th) - 1)]))
        jobs.append((*_used(V3, A), hi))
        for V3, A, hi in jobs:
            part = Part(n, 0, ref)
            wf = q['w'] if callable(q['w']) else (lambda p, w=q['w']: w)
            for p in V3: p = tuple(float(x) for x in p); part.vert(p, wf(p), 'fixed', 1.0, q['col'])
            for t in A: part.face(tuple(int(i) for i in t), q['mat'])
            harden(part, crease)
            if q['mirror']: part.mirror_x()                   # before the paint: a pad shades one shoulder only
            # The paint: the high surface nearest to each corner's share of its faces.
            tree = _BVH.FromPolygons([Vector(p) for p in hi['p']], hi['faces'])
            acc = [[0.0, 0.0, {}] for _ in part.p]
            hidden = _covered(high, hi)
            for f in part.faces:
                C = np.array([part.p[i] for i in f]); nn = np.cross(C[1] - C[0], C[2] - C[0]); nn = Vector(nn / max(np.linalg.norm(nn), 1e-12))
                area = float(np.linalg.norm(np.cross(C[1] - C[0], C[2] - C[0]))) + 1e-9
                for j in range(3):
                    for b in _AT:
                        x = Vector(np.roll(b, j) @ C)
                        hit = None
                        for o in (0.012, 0.03):              # straight in from outside, so no inner wall is read
                            loc, hn, fi, d = tree.ray_cast(x + nn * o, -nn, o + 0.02)
                            if fi is not None and hn.dot(nn) > 0.2: hit = (loc, fi); break
                        if not hit:
                            loc, hn, fi, d = tree.find_nearest(x)
                            if fi is not None and hn.dot(nn) > 0.2: hit = (loc, fi)
                        if not hit: continue
                        t = hi['faces'][hit[1]]
                        w = [1 / (1e-5 + (Vector(hi['p'][i]) - hit[0]).length) for i in t]; s = sum(w)
                        a = acc[f[j]]; g = area * (0.01 if any(hidden[i] for i in t) else 1.0)
                        a[0] += g * sum(hi['shade'][i] * v for i, v in zip(t, w)) / s; a[1] += g
                        r = hi['role'][t[w.index(max(w))]]; a[2][r] = a[2].get(r, 0) + g
            mean = sum(a[0] for a in acc) / max(1e-9, sum(a[1] for a in acc))
            roles = hi['role'][0]
            near = {}                                        # a corner no ray answered takes its twins' light
            for i, a in enumerate(acc):
                if a[1]: near.setdefault(tuple(round(c, 5) for c in part.p[i]), []).append(a)
            for i, a in enumerate(acc):
                t = near.get(tuple(round(c, 5) for c in part.p[i]))
                if not a[1] and t: acc[i] = [sum(b[0] for b in t), sum(b[1] for b in t), t[0][2]]
            for i, (s, g, r) in enumerate(acc):
                part.shade[i] = max(0.2, mean + (s / g - mean) * 1.12) if g else mean
                part.role[i] = max(r, key=r.get) if r else roles
                # A blush is a small patch: at a corner it only grazes it would spread over the whole nose.
                if part.role[i] == 'blush' and r['blush'] < 0.8 * sum(r.values()): part.role[i] = 'skin'
            counts[n] = counts.get(n, 0) + part.tris()
            at = len(out.p), len(out.faces)
            out.merge(part)
            out.spans.append((n, at[0], len(out.p), at[1], len(out.faces)))
        o = _open(out)
        if o > was: print('   OPEN: %d edges in %s' % (o - was, n))
        was = o
    _settle(out)
    return out, counts

def _joined(part):
    ix = {}; m = np.array([ix.setdefault(tuple(round(c, 5) for c in p), len(ix)) for p in part.p])
    return m, np.array([[m[i] for i in f] for f in part.faces])

def _open(part):
    _, T = _joined(part); n = {}
    for t in T:
        for i in range(3): e = (min(t[i], t[i - 1]), max(t[i], t[i - 1])); n[e] = n.get(e, 0) + 1
    return sum(c == 1 for c in n.values())

def _settle(part, gap=0.006, small=90):
    """A small thing sat on cloth that is thinner now: moved in until it lies on it again."""
    m, T = _joined(part); c = shells(T, m.max() + 1); P = np.array(part.p); F = np.array(part.faces)
    for s in range(c.max() + 1):
        if (c == s).sum() > small: continue
        ids = np.unique(F[c == s]); rest = F[c != s]
        a = _BVH.FromPolygons([Vector(p) for p in P], rest.tolist()); b = _BVH.FromPolygons([Vector(p) for p in P], F[c == s].tolist())
        best = (9.0, None)
        for i in ids:
            h, _, _, d = a.find_nearest(Vector(P[i]))
            if d < best[0]: best = (d, np.array(h) - P[i])
        lo, up = P[ids].min(0) - 0.05, P[ids].max(0) + 0.05
        for i in np.unique(rest):
            if (P[i] > lo).all() and (P[i] < up).all():
                h, _, _, d = b.find_nearest(Vector(P[i]))
                if d < best[0]: best = (d, P[i] - np.array(h))
        if gap < best[0] < 0.04:
            P[ids] += best[1] * (1 + 0.003 / best[0]); print('   settled %d triangles by %.4f' % ((c == s).sum(), best[0]))
    part.p[:] = [tuple(float(x) for x in p) for p in P]

def build_low(char, only=None):
    t0 = time.time()
    P, counts = low(char, only)
    if not only:
        w = held(HELD_FINE.get(char), 1, char)
        P.merge(w); counts['held'] = w.tris()
        export_figure(char, P, build_armature(P.ref, coll=collection('sculpt-export-rig')), LOW_DIR)
    print('LOW', char, P.tris(), 'triangles', len(P.p), 'vertices', '%.0f s' % (time.time() - t0))
    print('  ', ' '.join('%s %d' % kv for kv in counts.items()))
    return P
