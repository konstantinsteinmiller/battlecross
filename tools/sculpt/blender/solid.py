"""
Solid sculpting for the high-poly figures (roadmap #300): forms are distance fields (numpy) that melt into each other, get
carved and wrapped, are turned into a dense mesh (OpenVDB) and cut down to a triangle budget (Blender's collapse decimation).
What is left of a smooth form after that cut is what the sheets show: a figure of bold flat planes.

    f = U(ball(...), cone(...), k=.02)      a melted union (k: how far it melts, metres)
    f = cut(f, ball(...), k=.01)            carved
    f = groove(f, [(x, y, z), ...], r)      a furrow drawn on its surface
    s = shell(f, a, b)                      the layer from a to b outside a form (cloth over a body)
    m = meshed(f, h=.004, tris=1500)        voxel size, triangles

Loaded after kit.py by run.py. Rig space, metres.
"""
import numpy as np

FAR = 0.06
MARGIN = 0.045

class Field:
    def __init__(self, fn, lo, hi):
        self.fn, self.lo, self.hi = fn, np.array(lo, dtype=np.float64), np.array(hi, dtype=np.float64)
    def __call__(self, P): return self.fn(P)

def _near(f, P, m=MARGIN): return np.all((P > f.lo - m) & (P < f.hi + m), axis=1)
def smin(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * 0.25
def smax(a, b, k): return -smin(-a, -b, k)

def U(*fs, k=0.0):
    fs = [f for f in fs if f is not None]
    def fn(P):
        d = np.full(len(P), FAR)
        for f in fs:
            m = _near(f, P)
            if m.any(): d[m] = smin(d[m], f(P[m]), k)
        return d
    return Field(fn, np.min([f.lo for f in fs], axis=0) - k * 0.25, np.max([f.hi for f in fs], axis=0) + k * 0.25)

def cut(a, *bs, k=0.0):
    def fn(P):
        d = a(P)
        for b in bs:
            m = _near(b, P)
            if m.any(): d[m] = smax(d[m], -b(P[m]), k)
        return d
    return Field(fn, a.lo, a.hi)

def both_of(a, b, k=0.0):
    """Where both are."""
    return Field(lambda P: smax(a(P), b(P), k), np.maximum(a.lo, b.lo), np.minimum(a.hi, b.hi))

def where(a, g, k=0.0):
    """`a` kept where g(P) < 0 (g: any function of the points that grows about a metre a metre)."""
    return Field(lambda P: smax(a(P), g(P), k), a.lo, a.hi)

def grown(a, d): return Field(lambda P: a(P) - d, a.lo - d, a.hi + d)
def shell(a, i, o): return Field(lambda P: np.maximum(a(P) - o, i - a(P)), a.lo - o, a.hi + o)
def tight(a, lo, hi): return Field(a.fn, np.maximum(a.lo, lo), np.minimum(a.hi, hi))
def bent(a, g, pad=0.03):
    """A form whose surface is moved out by g(P) (folds, ridges)."""
    return Field(lambda P: a(P) - g(P), a.lo - pad, a.hi + pad)

def rotm(deg): return np.array(Euler([math.radians(a) for a in deg]).to_matrix())

def ball(c, r, rot=None):
    c, r = np.array(c, float), np.array([r] * 3 if np.isscalar(r) else r, float)
    R = rotm(rot) if rot else np.eye(3)
    def fn(P):
        q = (P - c) @ R
        k0 = np.linalg.norm(q / r, axis=1)
        k1 = np.linalg.norm(q / (r * r), axis=1)
        return np.where(k0 < 1e-6, -r.min(), k0 * (k0 - 1) / np.maximum(k1, 1e-9))
    e = np.sqrt(((R * r) ** 2).sum(axis=1))
    return Field(fn, c - e, c + e)

def cone(a, b, ra, rb):
    """A round limb from a to b, its radius going from ra to rb."""
    a, b = np.array(a, float), np.array(b, float)
    ab = b - a
    L = max(1e-9, ab @ ab)
    def fn(P):
        t = np.clip((P - a) @ ab / L, 0, 1)
        return np.linalg.norm(P - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
    r = max(ra, rb)
    return Field(fn, np.minimum(a, b) - r, np.maximum(a, b) + r)

def chain(pts, k=0.0):
    """Round limbs through (x, y, z, r) points."""
    return U(*[cone(p[:3], q[:3], p[3], q[3]) for p, q in zip(pts, pts[1:])], k=k)

def block(c, s, r=0.01, rot=None, taper=(1, 1)):
    """A rounded box of half sizes s, its top scaled by taper (x, z)."""
    c, s = np.array(c, float), np.array(s, float)
    R = rotm(rot) if rot else np.eye(3)
    def fn(P):
        q = (P - c) @ R
        t = np.clip((q[:, 1] / s[1] + 1) / 2, 0, 1)
        q = q.copy()
        q[:, 0] /= 1 + (taper[0] - 1) * t; q[:, 2] /= 1 + (taper[1] - 1) * t
        d = np.abs(q) - (s - r)
        return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(axis=1), 0) - r
    e = np.abs(R) @ (s * np.array([max(1, taper[0]), 1, max(1, taper[1])]))
    return Field(fn, c - e, c + e)

def poly2(poly):
    """Signed distance to a polygon, as a function of (u, v) columns."""
    V2 = np.array(poly, float)
    def fn(uv):
        d = np.full(len(uv), 1e9)
        s = np.ones(len(uv))
        n = len(V2)
        for i in range(n):
            a, b = V2[i], V2[i - 1]
            e, w = b - a, uv - a
            t = np.clip(w @ e / max(1e-12, e @ e), 0, 1)
            q = w - t[:, None] * e
            d = np.minimum(d, (q * q).sum(axis=1))
            c1, c2 = uv[:, 1] >= a[1], uv[:, 1] < b[1]
            c3 = e[0] * w[:, 1] > e[1] * w[:, 0]
            s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        return s * np.sqrt(d)
    return fn

def plate(poly, o, u, v, t, r=0.004, dish=None):
    """A flat shape cut from a plate: the polygon in the plane (u, v) at o, half thickness t (or t(uv)). `dish(uv)` moves it off
    the plane."""
    o, u, v = np.array(o, float), np.array(u, float), np.array(v, float)
    u /= np.linalg.norm(u); v = v - u * (u @ v); v /= np.linalg.norm(v)
    n = np.cross(u, v)
    g = poly2(poly)
    tf = t if callable(t) else (lambda uv: t)
    def fn(P):
        q = P - o
        uv = np.stack([q @ u, q @ v], axis=1)
        w = q @ n - (dish(uv) if dish else 0)
        dx, dy = g(uv) + r, np.abs(w) - tf(uv) + r
        return np.minimum(np.maximum(dx, dy), 0) + np.sqrt(np.maximum(dx, 0) ** 2 + np.maximum(dy, 0) ** 2) - r
    pts = np.array([o + u * a + v * b for a, b in poly])
    m = 0.05
    return Field(fn, pts.min(axis=0) - m, pts.max(axis=0) + m)

def smooth_table(rows):
    """Rows (y, a, b, ...) as smooth functions of y (Catmull-Rom, sampled)."""
    R = np.array(sorted(rows), float)
    ys = np.linspace(R[0, 0], R[-1, 0], 160)
    out = [ys]
    m = np.gradient(R[:, 1:], R[:, 0], axis=0)
    i = np.clip(np.searchsorted(R[:, 0], ys, side='right') - 1, 0, len(R) - 2)
    h = (R[i + 1, 0] - R[i, 0])
    t = ((ys - R[i, 0]) / h)[:, None]; h = h[:, None]
    A, B, ma, mb = R[i, 1:], R[i + 1, 1:], m[i] * h, m[i + 1] * h
    val = (2 * t ** 3 - 3 * t ** 2 + 1) * A + (t ** 3 - 2 * t ** 2 + t) * ma + (-2 * t ** 3 + 3 * t ** 2) * B + (t ** 3 - t ** 2) * mb
    return lambda y: [np.interp(y, ys, val[:, c]) for c in range(val.shape[1])]

def turned(rows, p=2.4, cx=0.0, cz=0.0, r=0.01, mod=None):
    """A body with a boxy oval section: rows (y, half width, depth in front, depth behind). `mod(ang, y)` adds to its radius
    (folds, ridges). ang: 0 at +X, pi/2 in front."""
    tab = smooth_table(rows)
    y0, y1 = min(q[0] for q in rows), max(q[0] for q in rows)
    def fn(P):
        x, y, z = P[:, 0] - cx, P[:, 1], P[:, 2] - cz
        rx, rf, rb = tab(y)
        rz = np.where(z >= 0, rf, rb)
        rho = np.hypot(x, z)
        k = (np.abs(x / rx) ** p + np.abs(z / rz) ** p) ** (1 / p)
        d = np.where(rho > 1e-5, rho * (1 - 1 / np.maximum(k, 1e-6)), -np.minimum(rx, rz))
        d = np.maximum(d, -np.minimum(rx, rz))
        if mod: d = d - mod(np.arctan2(z, x), y)
        d *= 0.92
        return smax(d, np.maximum(y0 - y, y - y1), r)
    w = max(q[1] for q in rows) + 0.015
    return Field(fn, (cx - w, y0, cz - max(q[3] for q in rows) - 0.015), (cx + w, y1, cz + max(q[2] for q in rows) + 0.015))

def lock(a, b, c, w, t, n, end=0.12):
    """A pointed lock of hair: a ridge along the curve a-b-c (b its bend), w half as wide, t half as thick, n its flat side."""
    a, b, c, n = (np.array(q, float) for q in (a, b, c, n))
    T = np.linspace(0, 1, 9)
    C = [(1 - s) ** 2 * a + 2 * s * (1 - s) * b + s * s * c for s in T]
    W = [w * (0.55 + 1.35 * s if s < 0.33 else 1.0 * (1 - ((s - 0.33) / 0.67) ** 1.5 * (1 - end))) for s in T]
    def fn(P):
        d = np.full(len(P), 1e9)
        for i in range(8):
            p, q = C[i], C[i + 1]
            D = q - p; L = np.linalg.norm(D); D /= L
            S = np.cross(D, n); S /= np.linalg.norm(S); N = np.cross(S, D)
            v = P - p
            s = np.clip(v @ D, 0, L)
            f = s / L
            ww = W[i] + (W[i + 1] - W[i]) * f
            tt = ww * t / w
            e = v - s[:, None] * D
            u1, u2, u3 = np.abs(e @ S) / ww, np.abs(e @ N) / tt, np.abs(e @ D) / tt
            m = (u1 ** 1.35 + u2 ** 1.35 + u3 ** 1.35) ** (1 / 1.35)
            d = np.minimum(d, (m - 1) * tt * 0.8)
        return d
    A = np.array(C)
    return Field(fn, A.min(axis=0) - w, A.max(axis=0) + w)

def tri(x): return 2 * np.abs(x - np.floor(x + 0.5))

def touch(f, p, d, far=0.4, quiet=False):
    """The point where a ray from p along d first meets a form."""
    p, d = np.array(p, float), np.array(d, float)
    d /= np.linalg.norm(d)
    s = np.arange(0, far, 0.0015)
    v = f(p + s[:, None] * d)
    i = int(np.argmax(v < 0))
    if v[i] >= 0:
        if not quiet: print('   MISS: no surface from', tuple(round(float(x), 3) for x in p), 'along', tuple(round(float(x), 2) for x in d))                # what is placed by it floats
        return tuple(p)
    return tuple(p + s[i] * d)

def groove(f, pts, r=0.006, d=(0, 0, -1), k=0.006, sink=0.0):
    """A furrow drawn on a form: the points are dropped onto it along d."""
    q = [touch(f, p, d, quiet=True) for p in pts]
    q = [tuple(np.array(a) + np.array(d, float) * sink) for a in q]
    return cut(f, chain([(*a, r) for a in q]) if len(q) > 1 else ball(q[0], r), k=k)
def crease(f, pts, w=0.030, depth=0.005, d=(0, 0, -1), k=0.010):
    """A soft fold pressed into a form: w wide, `depth` deep (a groove is a cut, this is cloth)."""
    r = (w * w / 4 + depth * depth) / (2 * depth)
    return groove(f, pts, r, d, k, sink=-(r - depth))
def ridge(f, pts, r=0.006, d=(0, 0, -1), k=0.012):
    q = [touch(f, p, d, quiet=True) for p in pts]
    return U(f, chain([(*a, r) for a in q]), k=k)

# ─── Meshing ────────────────────────────────────────────────────────────────

def dense(f, h):
    import openvdb
    lo = f.lo - 3 * h
    # Coarse blocks of 4 first; only those the surface can pass through are looked at closely.
    B = 4
    nb = np.ceil(((f.hi + 3 * h - lo) / h + 1) / B).astype(int)
    c = np.stack(np.meshgrid(*[lo[i] + (np.arange(nb[i]) * B + 1.5) * h for i in range(3)], indexing='ij'), axis=-1).reshape(-1, 3)
    dc = f(c)
    d = np.repeat(np.repeat(np.repeat(dc.reshape(nb), B, 0), B, 1), B, 2).astype(np.float32)
    hot = np.flatnonzero(np.abs(dc) < 2.6 * h * 2.2)
    o = np.stack(np.meshgrid(*[np.arange(B)] * 3, indexing='ij'), axis=-1).reshape(-1, 3)
    I = (np.stack(np.unravel_index(hot, nb), axis=1)[:, None] * B + o[None]).reshape(-1, 3)
    d[I[:, 0], I[:, 1], I[:, 2]] = f(lo + I * h)
    g = openvdb.FloatGrid(float(FAR))
    g.copyFromArray(np.clip(d, -4 * h, 4 * h))
    pts, quads = g.convertToQuads(0.0)
    P = lo + pts.astype(float) * h
    # Onto the form itself, so carved edges stay sharp.
    for _ in range(2):
        e = h * 0.25
        v = f(P)
        gr = np.stack([f(P + np.eye(3)[i] * e) - f(P - np.eye(3)[i] * e) for i in range(3)], axis=1) / (2 * e)
        l2 = np.maximum((gr * gr).sum(axis=1), 0.2)
        P -= np.clip(v / l2, -h, h)[:, None] * gr
    return P, quads

def _reduce(P, F, tris):
    me = bpy.data.meshes.new('solid')
    me.from_pydata(P.tolist(), [], [tuple(int(i) for i in f) for f in F])
    ob = bpy.data.objects.new('solid', me)
    bpy.context.scene.collection.objects.link(ob)
    ob.modifiers.new('t', 'TRIANGULATE')
    m = ob.modifiers.new('d', 'DECIMATE')
    m.decimate_type = 'COLLAPSE'; m.use_collapse_triangulate = True
    m.ratio = min(1.0, tris / sum(len(f) - 2 for f in F))
    dg = bpy.context.evaluated_depsgraph_get()
    out = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    V3 = np.empty(len(out.vertices) * 3); out.vertices.foreach_get('co', V3); V3 = V3.reshape(-1, 3)
    T = np.array([tuple(p.vertices) for p in out.polygons])
    bpy.data.objects.remove(ob, do_unlink=True); bpy.data.meshes.remove(out); bpy.data.meshes.remove(me)
    return V3, T

def _face_frames(P, T):
    c = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    a = np.linalg.norm(c, axis=1)
    return c / np.maximum(a, 1e-12)[:, None], a / 2, P[T].mean(axis=1)

def planed(P, T, size, give=0.16, rounds=7):
    """The surface as a carver leaves it: gathered into flat planes about `size` wide (each face joins the neighbour plane it
    fits best), every point then moved onto the planes it belongs to, so two planes meet in a straight edge."""
    import heapq
    N, A, C = _face_frames(P, T)
    Z = size(C) if callable(size) else np.full(len(T), float(size))
    edge = {}
    for i, t in enumerate(T):
        for k in range(3): edge.setdefault((min(t[k], t[k - 1]), max(t[k], t[k - 1])), []).append(i)
    nb = [[] for _ in T]
    for fs in edge.values():
        if len(fs) == 2: nb[fs[0]].append(fs[1]); nb[fs[1]].append(fs[0])
    k = max(6, int((A / Z ** 2).sum()))
    if k * 2 > len(T): return P
    # Seeds spread over the area, the same every time.
    seeds = list(np.searchsorted(np.cumsum(A / Z ** 2), (np.arange(k) + 0.5) * (A / Z ** 2).sum() / k))
    seeds = sorted(set(min(int(q), len(T) - 1) for q in seeds))
    for it in range(rounds):
        lab = np.full(len(T), -1)
        sn, sc = (N[seeds], C[seeds]) if it == 0 else (pn, pc)
        heap = [(-1.0, int(f), j) for j, f in enumerate(seeds)]
        heapq.heapify(heap)
        while heap:
            _, f, j = heapq.heappop(heap)
            if lab[f] >= 0: continue
            lab[f] = j
            for g in nb[f]:
                if lab[g] < 0:
                    e = 1 - N[g] @ sn[j]
                    heapq.heappush(heap, (e + 0.10 * (np.linalg.norm(C[g] - sc[j]) / Z[g]) ** 2, g, j))
        lab[lab < 0] = 0
        pn = np.zeros((len(seeds), 3)); pc = np.zeros((len(seeds), 3)); pa = np.zeros(len(seeds))
        np.add.at(pn, lab, N * A[:, None]); np.add.at(pc, lab, C * A[:, None]); np.add.at(pa, lab, A)
        pn /= np.maximum(np.linalg.norm(pn, axis=1), 1e-12)[:, None]; pc /= np.maximum(pa, 1e-12)[:, None]
        cost = (1 - (N * pn[lab]).sum(axis=1)) + 0.10 * (np.linalg.norm(C - pc[lab], axis=1) / Z) ** 2
        best = {}
        for f in range(len(T)):
            j = lab[f]
            if j not in best or cost[f] < cost[best[j]]: best[j] = f
        seeds = [best.get(j, seeds[j]) for j in range(len(seeds))]
    own = [set() for _ in P]
    for f, t in enumerate(T):
        for v in t: own[v].add(int(lab[f]))
    Q = P.copy()
    for _ in range(12):
        for v, js in enumerate(own):
            if not js: continue
            J = list(js)
            off = ((Q[v] - pc[J]) * pn[J]).sum(axis=1)
            Q[v] = Q[v] - (off[:, None] * pn[J]).sum(axis=0) / len(J)
    D = Q - P
    near = np.zeros(len(P)); np.maximum.at(near, T.ravel(), np.repeat(Z, 3)); give = near * give
    l = np.linalg.norm(D, axis=1)
    return P + D * np.minimum(1, give / np.maximum(l, 1e-9))[:, None]

def no_slivers(P, T):
    """Triangles without an area carry no picture and no normal: each is closed up along its shortest side."""
    T = T.copy()
    for _ in range(200):
        a = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1)
        bad = np.flatnonzero(a < 6e-9)
        if not len(bad): break
        t = T[bad[0]]
        k = min(range(3), key=lambda i: np.linalg.norm(P[t[i]] - P[t[i - 1]]))
        T[T == t[k]] = t[k - 1]
        T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 2] != T[:, 0])]
    c = shells(T, len(P)); n = np.bincount(c, minlength=1)
    return T[n[c] >= 4]                                  # what is left of a crumb: two triangles back to back

def shells(T, n):
    """Which closed shell each triangle is of (triangles joined over their corners)."""
    up = np.arange(n)
    while True:
        m = up[T].min(1); new = up.copy()
        for k in range(3): np.minimum.at(new, T[:, k], m)
        new = new[new]
        if (new == up).all(): break
        up = new
    return np.unique(up[T[:, 0]], return_inverse=True)[1].reshape(-1)

def meshed(f, h, tris, plane=0.0, fine=None):
    """(points, triangles) of a form at a triangle budget, turned outward. `plane`: how wide its flat planes are (0: smooth)."""
    P, F = fine or dense(f, h)
    if plane:
        P, F = _reduce(P, F, max(tris * 3, 1800))
        P = planed(P, F, plane, give=0.17)
    V3, A = _reduce(P, F, tris)
    A = no_slivers(V3, A)
    vol = np.einsum('ij,ij->i', V3[A[:, 0]], np.cross(V3[A[:, 1]], V3[A[:, 2]])).sum()
    F = [tuple(int(i) for i in (t if vol >= 0 else t[::-1])) for t in A]
    return V3, F
