"""
Vertex painting for the sculpted models (roadmap #300, `art-style.md`), run INSIDE Blender by fine.py and low.py.

There are no textures, so a figure's painted light is its vertices' `shade`. A builder says how dark a piece is on purpose (a
groove, a sole); then:

    harden(part)              edges sharper than a crease angle get split vertices: planes read as planes, and each side of the
                              edge can be painted for itself
    paint(part, occluders)    every vertex's shade is multiplied by the light a miniature painter would lay on it:
        the gradient    each closed piece runs from light at its top to dark at its bottom
        the sky         planes that face up are lighter than planes that face down
        the crease      the shadow the rest of the figure throws on it at close range (rays against `occluders`, traced once
                        here, never in the game), so a chest is dark under the belt and a neck under the jaw
        the edge        a sharp convex edge facing up catches light, a concave one is dark

Occluders are the figure's own pieces, the painted one included.
"""
import math
from mathutils import Vector
from mathutils.bvhtree import BVHTree

CREASE_DEG = 24.0
REACH = 0.2

def _key(p): return (round(p[0], 5), round(p[1], 5), round(p[2], 5))

def _normal(part, f):
    pts = [Vector(part.p[i]) for i in f]
    n = (pts[1] - pts[0]).cross(pts[2] - pts[0])
    if len(pts) == 4: n += (pts[2] - pts[0]).cross(pts[3] - pts[0])
    return n.normalized() if n.length > 1e-12 else Vector((0, 1, 0))

def harden(part, deg=CREASE_DEG):
    """Split the vertices along every edge whose faces meet at more than `deg`. Seam vertices are left whole."""
    fn = [_normal(part, f) for f in part.faces]
    lim = math.cos(math.radians(deg))
    edge = {}
    for fi, f in enumerate(part.faces):
        for i in range(len(f)):
            e = tuple(sorted((f[i], f[(i + 1) % len(f)])))
            edge.setdefault(e, []).append(fi)
    at = {}
    for fi, f in enumerate(part.faces):
        for v in f: at.setdefault(v, []).append(fi)
    faces = [list(f) for f in part.faces]
    for v, fs in at.items():
        if v in part.pinned: continue
        # Smoothing groups round this vertex: faces joined by a soft edge that ends here.
        group = {fi: fi for fi in fs}
        def root(a):
            while group[a] != a: a = group[a]
            return a
        for e in {tuple(sorted((v, w))) for fi in fs for w in part.faces[fi] if w != v}:
            ef = edge.get(e, ())
            if len(ef) != 2: continue
            if fn[ef[0]].dot(fn[ef[1]]) >= lim: group[root(ef[0])] = root(ef[1])
        roots = []
        for fi in fs:
            r = root(fi)
            if r not in roots: roots.append(r)
        for r in roots[1:]:
            nv = part.vert(part.p[v], part.w[v], part.role[v], part.shade[v], part.col[v])
            for fi in fs:
                if root(fi) == r: faces[fi] = [nv if x == v else x for x in faces[fi]]
    part.faces = [tuple(f) for f in faces]

def _pieces(part):
    """Which closed piece each vertex belongs to (connected by position)."""
    up = {}
    def root(a):
        while up[a] != a:
            up[a] = up[up[a]]; a = up[a]
        return a
    ks = [_key(p) for p in part.p]
    for k in ks: up.setdefault(k, k)
    for f in part.faces:
        for i in f[1:]: up[root(ks[i])] = root(ks[f[0]])
    return [root(k) for k in ks]

def bvh_of(parts):
    vs, fs = [], []
    for p in parts:
        b = len(vs)
        vs += [Vector(q) for q in p.p]
        fs += [tuple(b + i for i in f) for f in p.faces]
    return BVHTree.FromPolygons(vs, fs, all_triangles=False, epsilon=0.0)

_DIRS = []
for i in range(40):
    z = 1 - (i + 0.5) / 40
    a = i * 2.399963
    r = math.sqrt(1 - z * z)
    _DIRS.append((r * math.cos(a), r * math.sin(a), z))

def paint(part, occluders, grad=(0.56, 1.12), sky=0.30, crease=0.80, edge=0.22, skin_top=1.04, facet=0.018, soft=None):
    """`soft(p, role)`: where a surface is painted as one soft form (a face): no plane-by-plane value, no light on its edges."""
    n = len(part.p)
    nor = [Vector() for _ in range(n)]
    for f in part.faces:
        pts = [Vector(part.p[i]) for i in f]
        c = (pts[1] - pts[0]).cross(pts[2] - pts[0])
        if len(pts) == 4: c += (pts[2] - pts[0]).cross(pts[3] - pts[0])
        for i in f: nor[i] += c
    nor = [v.normalized() if v.length > 1e-12 else Vector((0, 1, 0)) for v in nor]
    piece = _pieces(part)
    lo, hi = {}, {}
    for i, k in enumerate(piece):
        y = part.p[i][1]
        lo[k] = min(lo.get(k, y), y); hi[k] = max(hi.get(k, y), y)
    # How convex the surface is at each point: its neighbours lie behind its tangent plane.
    ks = [_key(p) for p in part.p]
    nb, mean = {}, {}
    for f in part.faces:
        for i in range(len(f)):
            a, b = ks[f[i]], ks[f[(i + 1) % len(f)]]
            nb.setdefault(a, set()).add(b); nb.setdefault(b, set()).add(a)
    for i in range(n): mean[ks[i]] = mean.get(ks[i], Vector()) + nor[i]
    tree = bvh_of(occluders)
    for i in range(n):
        if part.role[i] == 'glow': continue
        p, N, k = Vector(part.p[i]), nor[i], piece[i]
        h = hi[k] - lo[k]
        # A thin piece (a brow, a strap) is painted whole: its gradient is only as strong as it is tall.
        t = (p.y - lo[k]) / h if h > 1e-6 else 0.5
        t = max(0.0, min(1.0, t)) ** 0.8
        s = min(1.0, h / 0.16)
        g = 1 + ((grad[0] + (grad[1] - grad[0]) * t) - 1) * (0.45 + 0.55 * s)
        g *= 1 + sky * (0.85 * N.y + 0.25 * N.z)
        # The crease: short rays over the hemisphere.
        tu = N.orthogonal().normalized(); tv = N.cross(tu)
        occ = 0.0
        o = p + N * 0.006
        for x, y, z in _DIRS:
            d = tu * x + tv * y + N * z
            hit = tree.ray_cast(o, d, REACH)
            if hit[0] is not None: occ += (1 - hit[3] / REACH)
        occ /= len(_DIRS)
        g *= max(0.4, 1 - crease * min(1.0, occ * 1.7))
        m = mean[ks[i]]
        smooth = soft is not None and soft(part.p[i], part.role[i])
        if m.length > 1e-9 and not smooth:
            m = m.normalized()
            c = sum(((p - Vector(q)).normalized().dot(m) for q in nb.get(ks[i], ())), 0.0) / max(1, len(nb.get(ks[i], ())))
            if c > 0.12: g *= 1 + edge * min(1.0, (c - 0.12) * 2.2) * max(0.0, 0.35 + 0.65 * N.y)
            elif c < -0.05: g *= 1 + edge * 1.6 * max(-1.0, c * 2.0)
        # Planes are not all mixed on the same stroke: each hardened facet is a touch off its neighbours.
        q = (round(N.x * 5) * 73 + round(N.y * 5) * 179 + round(N.z * 5) * 283) % 11
        if not smooth: g *= 1 - 5 * facet + facet * q
        part.shade[i] = max(0.16, min(1.55, part.shade[i] * g))
        # Skin is pale already: painted lighter than its own colour it clips to yellow under the sun. A fist is never a black hole.
        if part.role[i] in ('skin', 'fore', 'upper', 'hand'): part.shade[i] = min(skin_top, part.shade[i])
        if part.role[i] == 'hand': part.shade[i] = max(0.62, part.shade[i])
