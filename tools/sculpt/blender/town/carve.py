"""
Carving things for the towns (roadmap #310): planks, turned wood, stone, cloth and leaves, each made TWICE from the same numbers:

    high    a dense mesh with its grain, staves, chips and folds in the surface
    low     the few corners the game draws (about as many triangles as the drawn prop had)

Both go through the same warp (a plank's bend, a stone's crooked corners), so the low one lies on the high one. Then `baked` paints
the high one's light (the shadow of what stands near, the light from above, worn edges) and the low one's corners take it over.
No thinning tears a plank: only forms without a frame of their own (`carved`: leaves, sacks, an anvil) are thinned from the high.

Space: the prop's own, as the game's builders use it: +Y up, +Z its front, metres. Loaded after run.py by ../town.py.
"""
import numpy as np

DENS = [1.0]                                            # how fine the high poly is (`build_thing` turns it down where a thing passes the 20,000)
def _rng(seed): return np.random.default_rng(int(seed) & 0x7fffffff)
def _u(v): v = np.array(v, float); return v / max(1e-12, np.linalg.norm(v))
def _tris(F): return np.array([(f[0], f[k], f[k + 1]) for f in F for k in range(1, len(f) - 1)], int).reshape(-1, 3)

def noise3(P, s, seed=0):
    """Soft value noise, about -1..1, features about s metres wide."""
    P = np.asarray(P, float) / s + 37.0 + seed * 7.31
    i = np.floor(P).astype(int); f = P - i; f = f * f * (3 - 2 * f)
    def h(a, b, c):
        n = np.sin((a * 127.1 + b * 311.7 + c * 74.7 + seed * 17.0)) * 43758.5453
        return (n - np.floor(n)) * 2 - 1
    x, y, z = i.T; u, v, w = f.T
    L = lambda a, b, t: a + (b - a) * t
    return L(L(L(h(x, y, z), h(x + 1, y, z), u), L(h(x, y + 1, z), h(x + 1, y + 1, z), u), v),
             L(L(h(x, y, z + 1), h(x + 1, y, z + 1), u), L(h(x, y + 1, z + 1), h(x + 1, y + 1, z + 1), u), v), w)

class Thing:
    """One prop: its pieces, and how it is lit. `on`: 'ground' (it stands), 'wall' (it hangs on a wall at z = 0), 'air'."""
    def __init__(self, on='ground', reach=0.45):
        self.pieces, self.on, self.reach = [], on, reach
        self.m = [np.eye(4)]
        self.seed = 1
    def add(self, hi, lo, col, layer='flat', role='fixed', soft=34, soft_lo=34, tone=1.0, name=''):
        """hi, lo: (points, faces, tones or None; a low one with tones keeps them as its light, else it takes the high one's). `col`: a hex, or f(points, normals) -> hex list. `layer`: 'toon' (with the ink
        outline), 'flat' (without), 'glow'. `role`: 'fixed', or 'a' / 'b' / 'c': the game gives the colour, `col` is only the sheet's."""
        M = self.m[-1]
        def put(m):
            P = np.asarray(m[0], float); T = _tris(m[1])
            if np.linalg.det(M[:3, :3]) < 0: T = T[:, ::-1]
            return P @ M[:3, :3].T + M[:3, 3], T, (m[2] if len(m) > 2 and m[2] is not None else np.ones(len(P))), len(m) > 2 and m[2] is not None
        self.pieces.append(dict(hi=put(hi), lo=put(lo) if lo is not None else None, col=col, layer=layer, role=role, soft=soft, soft_lo=soft_lo, tone=tone, name=name))
        return self
    # ── Placing ──
    def at(self, x=0, y=0, z=0, ry=0, rx=0, rz=0, s=1.0):
        """`with T.at(...)`: everything added inside is moved (turned about its own origin first; degrees)."""
        S = np.array([s] * 3 if np.isscalar(s) else s, float)
        M = np.eye(4); M[:3, :3] = rotm((rx, ry, rz)) @ np.diag(S); M[:3, 3] = (x, y, z)
        return _At(self, M)
    def next(self): self.seed += 1; return self.seed

class _At:
    def __init__(self, t, M): self.t, self.M = t, M
    def __enter__(self): self.t.m.append(self.t.m[-1] @ self.M); return self.t
    def __exit__(self, *a): self.t.m.pop()

# ─── Boxes: planks, posts, stones ────────────────────────────────────────

def _box_hi(h, r, n):
    """A rounded box of half sizes h, corner radius r, n cells a side; the points before any warp."""
    h = np.array(h, float); r = min(r, *(h * 0.98)); P, F = [], []
    ax = [(0, 1, 2), (1, 2, 0), (2, 0, 1)]
    def steps(H, k):                                      # denser at the rounded edges
        a = np.linspace(-(H - r), H - r, k + 1)
        return np.concatenate([[-H, -H + r * 0.35], a, [H - r * 0.35, H]])
    for a, b, c in ax:
        for s in (1, -1):
            U, V_ = steps(h[a], n[a]), steps(h[b], n[b]); base = len(P)
            for v in V_:
                for u in U:
                    p = np.zeros(3); p[a], p[b], p[c] = u, v, s * h[c]; P.append(p)
            w = len(U)
            for j in range(len(V_) - 1):
                for i in range(w - 1):
                    q = (base + j * w + i, base + j * w + i + 1, base + (j + 1) * w + i + 1, base + (j + 1) * w + i)
                    F.append(q if s > 0 else q[::-1])
    P = np.array(P)
    q = np.clip(P, -(h - r), h - r); d = P - q; l = np.linalg.norm(d, axis=1)
    out = d / np.maximum(l, 1e-9)[:, None]
    P = q + out * r
    P, F = _merge(P, F)
    return P, F

def _merge(P, F):
    k, ix = np.unique(np.round(P, 6), axis=0, return_inverse=True); ix = ix.reshape(-1)
    out = [tuple(int(ix[i]) for i in f) for f in F]
    return k, [f for f in out if len(set(f)) == len(f)] + [tuple(dict.fromkeys(f)) for f in out if len(set(f)) == 3 and len(f) == 4]

def _box_lo(h, seg=1, bevel=0.0, skip=''):
    """Eight corners (more along x with `seg`); `bevel`: the long edges cut off; `skip`: faces nobody sees (x X y Y z Z)."""
    hx, hy, hz = h
    if bevel: sec = [(hy, hz - bevel), (hy, -hz + bevel), (hy - bevel, -hz), (-hy, -hz), (-hy, hz), (hy - bevel, hz)]; side = ['Y', 'Y/', 'z', 'y', 'Z', 'Y/']
    else: sec = [(hy, hz), (hy, -hz), (-hy, -hz), (-hy, hz)]; side = ['Y', 'z', 'y', 'Z']
    n = len(sec); P, F = [], []
    for i in range(seg + 1): P += [(-hx + 2 * hx * i / seg, y, z) for y, z in sec]
    for i in range(seg):
        for k in range(n):
            if side[k] in skip: continue
            a, b = i * n + k, i * n + (k + 1) % n
            F.append((a, b, b + n, a + n))
    if 'x' not in skip: F += [(0, n - 1 - k + 1, n - 1 - k) for k in range(1, n - 1)] if n > 4 else [(0, 3, 2, 1)]
    e = seg * n
    if 'X' not in skip: F += [(e, e + k, e + k + 1) for k in range(1, n - 1)] if n > 4 else [(e, e + 1, e + 2, e + 3)]
    return np.array(P, float), F

def _outward(P, F):
    T = _tris(F); v = np.einsum('ij,ij->i', P[T[:, 0]], np.cross(P[T[:, 1]], P[T[:, 2]])).sum()
    return F if v >= 0 else [f[::-1] for f in F]

def crooked(h, amt, seed):
    """A warp: each corner of the box pushed a little its own way."""
    r = _rng(seed); D = r.uniform(-1, 1, (2, 2, 2, 3)) * np.array(amt if not np.isscalar(amt) else [amt] * 3)
    h = np.maximum(np.array(h, float), 1e-6)
    def f(P):
        t = np.clip((P / h + 1) / 2, -0.2, 1.2); o = np.zeros_like(P)
        for i in (0, 1):
            for j in (0, 1):
                for k in (0, 1):
                    w = (t[:, 0] if i else 1 - t[:, 0]) * (t[:, 1] if j else 1 - t[:, 1]) * (t[:, 2] if k else 1 - t[:, 2])
                    o += w[:, None] * D[i, j, k]
        return P + o
    return f

def _grain(P, N, h, seed, deep):
    """Wood: furrows along x on the broad faces, a worn end; (how far in, tone)."""
    r = _rng(seed); d = np.zeros(len(P)); t = np.ones(len(P))
    for ax in (1, 2):                                     # the faces that look along y and z
        o = 3 - ax; on = np.abs(N[:, ax]) > 0.8
        m = max(1, int(h[o] * 2 / 0.075))
        for k in range(m):
            u0 = -h[o] + 2 * h[o] * (k + r.uniform(0.3, 0.7)) / m
            ph, amp = r.uniform(0, 6.28), min(0.012, h[o] * 0.16)
            u = P[:, o] - u0 - amp * np.sin(P[:, 0] * r.uniform(3, 6) + ph)
            g = np.exp(-(u / 0.0065) ** 2) * (0.55 + 0.45 * np.sin(P[:, 0] * r.uniform(4, 9) + ph * 2))
            d += on * g * deep; t -= on * g * 0.20
    ends = np.abs(N[:, 0]) > 0.8
    t = np.where(ends, 1.12 - 0.14 * (np.sin(np.hypot(P[:, 1] * 1.0, P[:, 2]) * 130) > 0.2), t)
    return d, t * (1 + 0.07 * noise3(P * (0.35, 1, 1), 0.10, seed))

def _pitted(P, N, h, seed, deep):
    """Stone: a rough skin, a dent or two."""
    n = noise3(P, 0.09, seed) * 0.6 + noise3(P, 0.035, seed + 3) * 0.4
    return np.maximum(n, 0) * deep, 1 - 0.13 * np.maximum(n, 0) + 0.05 * noise3(P, 0.2, seed + 9)

def bar(T, a, b, w, t, col, up=(0, 1, 0), r=0.018, crook=0.010, bend=0.0, taper=1.0, seg=1, bevel=0.0, skip='', layer='flat', role='fixed', skin='wood', deep=0.005, seed=None, tone=1.0, soft_lo=34, dens=1.0, twist=0.0, low=True):
    """A plank or a post from a to b, w wide, t thick (`up`: the way its thickness looks), its far end `taper` times as big, bent by
    `bend` metres in the middle (toward `up`). `skin`: wood, stone, or None (metal, painted boards). `low=False`: detail of the high poly only (a stud, a peg)."""
    seed = seed if seed is not None else T.next()
    a, b = np.array(a, float), np.array(b, float); X = _u(b - a); L = np.linalg.norm(b - a)
    Y = np.array(up, float); Y = Y - X * (X @ Y)
    if np.linalg.norm(Y) < 1e-6: Y = np.array([0, 0, 1.0]) - X * X[2]
    Y = _u(Y); Z = np.cross(X, Y); R = np.stack([X, Y, Z], axis=1); c = (a + b) / 2
    h = (L / 2, t / 2, w / 2)
    cw = crooked(h, crook if not np.isscalar(crook) else (crook, min(crook, t * 0.16), min(crook, w * 0.16)), seed)
    def warp(P):
        s = (P[:, 0] / h[0] + 1) / 2; k = 1 + (taper - 1) * s
        Q = P.copy(); Q[:, 1] *= k; Q[:, 2] *= k
        Q = cw(Q)
        if bend or seg > 1: Q[:, 1] += bend * (1 - (2 * np.clip(s, 0, 1) - 1) ** 2)
        if twist:
            q = math.radians(twist) * (s - 0.5); y, z = Q[:, 1].copy(), Q[:, 2].copy()
            Q[:, 1], Q[:, 2] = y * np.cos(q) - z * np.sin(q), y * np.sin(q) + z * np.cos(q)
        return c + Q @ R.T
    dens *= DENS[0]
    n = [min(14, int(L * 9 * dens)), min(7, int(t * 26 * dens)), min(9, int(w * 30 * dens))]
    q = 1 if DENS[0] < 0.55 else 2; n = [max(q, int(n[0] * min(1, DENS[0]))), max(1, n[1]), max(q, int(n[2] * min(1, DENS[0])))]
    P, F = _box_hi(h, min(r, t * 0.45, w * 0.45), n)
    tn = np.ones(len(P))
    if skin:
        N = _vnormals(P, _tris(F)); d, tn = (_grain if skin == 'wood' else _pitted)(P, N, h, seed, min(deep if skin == 'wood' else max(deep, 0.012), t * 0.12))
        P = P - N * d[:, None]
    lo = _box_lo(h, max(seg, 2 if abs(bend) > 0.02 else 1), bevel, skip)
    lo = (warp(lo[0]), _closed_like(lo, h)[1])
    T.add((warp(P), F, tn), lo if low else None, col, layer, role, 40, soft_lo, tone)
    return T

def _closed_like(lo, h):
    """The faces turned outward by the box they came from (with faces left out, a volume says nothing)."""
    P, F = lo; out = []
    for f in F:
        p = P[list(f)]; n = np.cross(p[1] - p[0], p[2] - p[0]); m = p.mean(0) / np.maximum(h, 1e-9)
        a = int(np.argmax(np.abs(n))); out.append(f if n[a] * m[a] >= 0 else f[::-1])
    return P, out

def box(T, x0, y0, z0, x1, y1, z1, col, grain='x', **k):
    """A box by its corners, its grain along x, y or z."""
    c = np.array([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]); s = (x1 - x0, y1 - y0, z1 - z0)
    if grain == 'x': return bar(T, (x0, c[1], c[2]), (x1, c[1], c[2]), s[2], s[1], col, (0, 1, 0), **k)
    if grain == 'y': return bar(T, (c[0], y0, c[2]), (c[0], y1, c[2]), s[0], s[2], col, (0, 0, 1), **k)
    return bar(T, (c[0], c[1], z0), (c[0], c[1], z1), s[0], s[1], col, (0, 1, 0), **k)

def stone(T, c, s, col, ry=0.0, seed=None, crook=0.10, r=0.045, layer='toon', rx=0.0, rz=0.0, skip='', bevel=0.0, **k):
    """A squared stone, its corners never quite where they should be. s: full sizes."""
    seed = seed if seed is not None else T.next(); m = min(s)
    with T.at(*c, ry=ry, rx=rx, rz=rz):
        bar(T, (-s[0] / 2, 0, 0), (s[0] / 2, 0, 0), s[2], s[1], col, r=min(r, m * 0.3), crook=tuple((crook if np.isscalar(crook) else crook[i]) * q for i, q in enumerate(s)), skin='stone', layer=layer, seed=seed, skip=skip, bevel=bevel, **k)
    return T

# ─── Turned: barrels, posts, wheels, pots ──────────────────────────────────

def turned_(T, rows, col, n=8, lo=None, staves=0, cap=True, foot=False, M=None, c=(0, 0, 0), layer='flat', role='fixed', skin='wood', capcol=None, seed=None, soft=40, soft_lo=30, tone=1.0, ends=True, wob=0.0, phase=0.5, N=None, sx=1.0, caprole=None):
    """Turned round Y through c: rows (height, radius). The low one has n sides and the rows of `lo` (indices; default all).
    `staves`: that many boards round it. `cap` / `foot`: closed above / below. `M`: turned over first (3 x 3)."""
    seed = seed if seed is not None else T.next(); rn = _rng(seed)
    R = np.array(rows, float); M = np.eye(3) if M is None else M; c = np.array(c, float)
    N = N or max(n * 2, int((max(24, staves * 8) if staves else 28) * min(1, DENS[0])))
    # High: every row, eased a little at the corners.
    ys, rs = [], []
    for i in range(len(R) - 1):
        k = max(2, int(np.linalg.norm(R[i + 1] - R[i]) / (0.05 / DENS[0]))) + 1
        t = np.linspace(0, 1, k); t = 0.06 + 0.88 * t
        ys += list(R[i, 0] + (R[i + 1, 0] - R[i, 0]) * t); rs += list(R[i, 1] + (R[i + 1, 1] - R[i, 1]) * t)
    ys = [R[0, 0]] + ys + [R[-1, 0]]; rs = [R[0, 1] * 0.985] + rs + [R[-1, 1] * 0.985]
    A = 2 * math.pi * (np.arange(N) + phase) / N
    ph = rn.uniform(0, 6.28)
    def rad(a, y): return 1 + wob * (np.sin(a * 2 + ph) * 0.6 + np.sin(a * 3 + ph * 2) * 0.4)
    P, tn, F = [], [], []
    sh = rn.uniform(0.80, 1.14, max(1, staves))
    for y, r in zip(ys, rs):
        q = np.ones(N); dr = np.zeros(N)
        if staves:
            u = A * staves / (2 * math.pi); f = np.abs(u - np.floor(u) - 0.5) * 2       # 1 on a joint
            g = np.clip((f - 0.70) / 0.30, 0, 1) ** 1.5
            dr -= 0.010 * g; q = sh[np.floor(u + 1e-6).astype(int) % staves] * (1 - 0.42 * g)
        rr = (r + dr) * rad(A, y)
        P.append(np.stack([rr * np.cos(A) * sx, np.full(N, y), rr * np.sin(A)], axis=1)); tn.append(q)
    m = len(ys)
    for i in range(m - 1):
        for k in range(N): F.append((i * N + k, (i + 1) * N + k, (i + 1) * N + (k + 1) % N, i * N + (k + 1) % N))
    P, tn = np.concatenate(P), np.concatenate(tn)
    if skin == 'wood' and not staves: tn = tn * (1 + 0.10 * noise3(P * (1, 0.25, 1), 0.05, seed))
    if skin == 'stone': tn = tn * (1 + 0.10 * noise3(P, 0.12, seed)); q = noise3(P, 0.10, seed + 5); P[:, [0, 2]] *= (1 + 0.012 * q)[:, None]
    lr = [R[i] for i in (lo if lo is not None else range(len(R)))]
    a2 = 2 * math.pi * (np.arange(n) + phase) / n; fit = 1 / math.cos(math.pi / n) ** 0.5   # as wide as the round one, on the average
    LP = [np.stack([r * fit * rad(a2, y) * np.cos(a2) * sx, np.full(n, y), r * fit * rad(a2, y) * np.sin(a2)], axis=1) for y, r in lr]
    LF = [(i * n + k, (i + 1) * n + k, (i + 1) * n + (k + 1) % n, i * n + (k + 1) % n) for i in range(len(lr) - 1) for k in range(n)]
    side = (P @ M.T + c, F, tn), (np.concatenate(LP) @ M.T + c, LF)
    T.add(*side, col, layer, role, soft, soft_lo, tone)
    for on, i_, up in ((cap, -1, 1), (foot, 0, -1)):
        if not on: continue
        y, r = R[i_]
        if r < 1e-3: continue
        q = np.linspace(0.02, 1, 7); D, G, tt = [], [], []
        for f in q: D.append(np.stack([r * f * rad(A, y) * np.cos(A) * sx, np.full(N, y), r * f * rad(A, y) * np.sin(A)], axis=1)); tt.append(np.full(N, 1.0 - 0.13 * (int(f * 7) % 2) if skin == 'wood' and not staves else 1.0))
        for i in range(6):
            for k in range(N):
                f = (i * N + k, i * N + (k + 1) % N, (i + 1) * N + (k + 1) % N, (i + 1) * N + k); G.append(f if up > 0 else f[::-1])
        G = [f if up < 0 else f for f in G]
        lo_ = np.stack([r * fit * rad(a2, y) * np.cos(a2) * sx, np.full(n, y), r * fit * rad(a2, y) * np.sin(a2)], axis=1)
        LF_ = [((0, k + 1, k) if up > 0 else (0, k, k + 1)) for k in range(1, n - 1)]
        hi_ = np.concatenate(D); G = _facing(hi_, G, (0, up, 0)); LF_ = _facing(lo_, LF_, (0, up, 0))
        if np.linalg.det(M) < 0: pass
        T.add((hi_ @ M.T + c, G, np.concatenate(tt)), (lo_ @ M.T + c, LF_), capcol or col, layer, caprole or role, 40, 30, tone)
    return T

def _facing(P, F, d):
    d = np.array(d, float); out = []
    for f in F:
        p = P[list(f)]; out.append(f if np.cross(p[1] - p[0], p[2] - p[0]) @ d >= 0 else f[::-1])
    return out

LIE_Z = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)     # what stood on Y lies along Z
LIE_X = np.array([[0, 1, 0], [-1, 0, 0], [0, 0, 1]], float)     # ... along X

def hoop_(T, y, R, h, col, t=0.014, n=8, M=None, c=(0, 0, 0), layer='flat', role='fixed', phase=0.5, tone=1.0, sx=1.0, flare=0.0, r_in=None, lo=None):
    """An iron band round something, h high, standing t proud (its low one: one face that leans in to the wood above it)."""
    r0 = R if r_in is None else r_in
    rows = [(y - h / 2, r0 - 0.004), (y - h / 2 + 0.002, R + t), (y + h / 2 - 0.002, R + t + flare), (y + h / 2, r0 - 0.004 + flare)]
    return turned_(T, rows, col, n, lo=lo or [1, 3], cap=False, M=M, c=c, layer=layer, role=role, skin=None, phase=phase, soft=30, soft_lo=30, tone=tone, sx=sx)

# ─── Cloth ─────────────────────────────────────────────────────────

def cloth(T, S, col, hi=(28, 28), lo=(4, 2), thick=0.02, layer='flat', role='fixed', tone=None, soft_lo=45, both=True, seed=None, uvtone=None):
    """A sheet: S(u, v) -> points for u, v in 0..1 (u to the right, v upward, seen from its front). `both`: seen from behind too."""
    def grid(nu, nv):
        u, v = np.meshgrid(np.linspace(0, 1, nu + 1), np.linspace(0, 1, nv + 1)); u, v = u.ravel(), v.ravel()
        P = S(u, v); F = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
        return P, F, u, v
    def two(nu, nv, rim):
        P, F, u, v = grid(nu, nv); N = _vnormals(P, _tris(F)); m = len(P)
        if not both: return P, F, u, v
        Q = np.concatenate([P + N * thick / 2, P - N * thick / 2]); G = F + [tuple(m + i for i in f[::-1]) for f in F]
        if rim:
            w = nu + 1; ring = [i for i in range(w)] + [j * w + nu for j in range(1, nv + 1)] + [nv * w + i for i in range(nu - 1, -1, -1)] + [j * w for j in range(nv - 1, 0, -1)]
            G += [(ring[k], m + ring[k], m + ring[(k + 1) % len(ring)], ring[(k + 1) % len(ring)]) for k in range(len(ring))]
        return Q, G, np.concatenate([u, u]), np.concatenate([v, v])
    hi = tuple(max(6, int(q * min(1, DENS[0]))) for q in hi)
    P, F, u, v = two(*hi, True); L, G, _, _ = two(*lo, False)
    tn = uvtone(u, v) if uvtone else np.ones(len(P))
    T.add((P, F, tn), (L, G), col, layer, role, 60, soft_lo, tone if tone is not None else 1.0)
    return T

# ─── Carved forms (distance fields), thinned from the high ───────────────

def carved(T, f, col, hi=600, lo=40, h=0.012, plane=0.0, layer='flat', role='fixed', soft=26, soft_lo=30, tone=1.0, keep=None):
    P, F = meshed(f, h, int(hi * min(1, DENS[0])), plane)
    A = np.array(F)
    L = _thinned(P, A, lo, keep) if lo else None
    if L is not None: L = (L[0], [tuple(int(i) for i in t) for t in no_slivers(L[0], L[1])])
    T.add((P, F), L, col, layer, role, soft, soft_lo, tone)
    return T

def leaves(T, c, r, col, seed=1, hi=700, lo=44, tufts=26, layer='toon', role='fixed', sy=0.85, tone=1.0, size=0.34):
    """A mass of leaves: a ball grown over with blunt tufts, not a smooth one."""
    rn = _rng(seed); c = np.array(c, float); fs = [ball(c, (r * 0.80, r * 0.80 * sy, r * 0.80))]
    for i in range(tufts):
        z = 1 - 2 * (i + 0.5) / tufts; a = i * 2.39996 + rn.uniform(-0.3, 0.3); q = math.sqrt(1 - z * z)
        d = np.array([q * math.cos(a), z * sy, q * math.sin(a)]); p = c + d * r * rn.uniform(0.62, 0.80)
        fs.append(ball(p, r * size * rn.uniform(0.75, 1.15)))
    return carved(T, U(*fs, k=r * 0.07), col, hi, lo, h=max(0.012, r * 0.045), plane=r * 0.22, layer=layer, role=role, soft=22, soft_lo=24, tone=tone)

def pebble(T, c, s, col, seed=None, lo=20, hi=260, layer='toon', tone=1.0, deep=0.80):
    seed = seed if seed is not None else T.next()
    return carved(T, boulder(tuple(c), tuple(np.array([s] * 3 if np.isscalar(s) else s, float)), seed, 12, deep=deep), col, hi, lo, h=max(0.008, float(np.min(s)) * 0.08), plane=float(np.min(s)) * 0.5, layer=layer, soft=20, soft_lo=20, tone=tone)

def clump(T, c, r, col, lo=30, layer='toon', role='fixed', tone=1.0, sy=0.9, turn=0.0, vary=0.10):
    """A clump of leaves as the sheets have it: a ball of broad flat faces, each in its own green."""
    k = {16: (4, 3), 20: (5, 3), 24: (6, 3), 30: (5, 4), 36: (6, 4), 42: (7, 4), 56: (7, 5)}[lo]; rn = _rng(T.next()); c = np.array(c, float)
    def uv(w, h, wob):
        P = [(0, 1, 0)]; F = []
        for j in range(1, h):
            t = math.pi * j / h; P += [(math.sin(t) * math.cos(2 * math.pi * (i + 0.5 * j) / w + turn), math.cos(t), math.sin(t) * math.sin(2 * math.pi * (i + 0.5 * j) / w + turn)) for i in range(w)]
        P.append((0, -1, 0)); e = len(P) - 1; F += [(0, 1 + (i + 1) % w, 1 + i) for i in range(w)]
        for j in range(h - 2):
            a, b = 1 + j * w, 1 + (j + 1) * w
            for i in range(w): F += [(a + i, a + (i + 1) % w, b + i), (a + (i + 1) % w, b + (i + 1) % w, b + i)]
        a = 1 + (h - 2) * w; F += [(a + i, a + (i + 1) % w, e) for i in range(w)]
        P = np.array(P) * (r, r * sy, r); P *= 1 + wob * noise3(P + c, r * 0.8, 5)[:, None]; return P, _outward(P, F)
    def split(P, F, tn):
        Q = np.concatenate([P[list(f)] for f in F]); return Q + c, [(3 * i, 3 * i + 1, 3 * i + 2) for i in range(len(F))], np.repeat(tn, 3)
    H = uv(16, 12, 0.10); Hn = np.array([np.cross(H[0][f[1]] - H[0][f[0]], H[0][f[2]] - H[0][f[0]])[1] for f in H[1]]); L = uv(*k, 0.08)
    h = split(*H, rn.uniform(1 - vary, 1 + vary, len(H[1])))
    return T.add(h, split(*L, np.ones(len(L[1])))[:2], col, layer, role, 5, 5, tone)

def orb(T, c, r, col, lo=16, hi=160, layer='flat', role='fixed', tone=1.0, sy=1.0):
    """A small round thing (fruit, a knob): a stretched octahedron at 8, a rounder one from 16."""
    r = np.array([r, r * sy, r] if np.isscalar(r) else r, float); c = np.array(c, float)
    def uv(w, h):
        P = [c + r * (0, 1, 0)]; F = []
        for j in range(1, h):
            t = math.pi * j / h
            P += [c + r * (math.sin(t) * math.cos(2 * math.pi * (i + 0.5 * j) / w), math.cos(t), math.sin(t) * math.sin(2 * math.pi * (i + 0.5 * j) / w)) for i in range(w)]
        P.append(c - r * (0, 1, 0)); e = len(P) - 1
        F += [(0, 1 + (i + 1) % w, 1 + i) for i in range(w)]
        for j in range(h - 2):
            a, b = 1 + j * w, 1 + (j + 1) * w
            for i in range(w): F += [(a + i, a + (i + 1) % w, b + i), (a + (i + 1) % w, b + (i + 1) % w, b + i)]
        a = 1 + (h - 2) * w; F += [(a + i, a + (i + 1) % w, e) for i in range(w)]
        P = np.array(P); return P, _outward(P - c, F)
    k = {8: (4, 2), 10: (5, 2), 12: (6, 2), 16: (4, 3), 20: (5, 3), 24: (6, 3), 30: (5, 4), 36: (6, 4)}[lo]
    return T.add(uv(12, 8), uv(*k), col, layer, role, 60, 60, tone)

def bent_rod(T, pts, r, col, n=5, layer='flat', role='fixed', tone=1.0, seg=None, caps=True, skin=None):
    """A round rod through (x, y, z[, r]) points (a rope, an iron hook, a branch); the low one has n sides at those points."""
    Q = np.array([tuple(p) + ((r,) if len(p) == 3 else ()) for p in pts], float)
    def tube(C, m):
        k = len(C); D = np.gradient(C[:, :3], axis=0); D /= np.maximum(np.linalg.norm(D, axis=1), 1e-9)[:, None]
        u = _u(np.cross(D[0], (0.31, 0.2, 0.93) if abs(D[0][1]) > 0.8 else (0, 1, 0))); P = []
        for i in range(k):
            u = _u(u - D[i] * (u @ D[i])); v = np.cross(D[i], u); a = 2 * math.pi * np.arange(m) / m
            P.append(C[i, :3] + C[i, 3] * (np.cos(a)[:, None] * u + np.sin(a)[:, None] * v))
        F = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(k - 1) for j in range(m)]
        if caps: F += [(0, j + 1, j) for j in range(1, m - 1)] + [((k - 1) * m, (k - 1) * m + j, (k - 1) * m + j + 1) for j in range(1, m - 1)]
        return np.concatenate(P), F
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(Q[:, :3], axis=0), axis=1))]); t = np.linspace(0, s[-1], max(len(Q), int(s[-1] / 0.04) + 2))
    D = np.stack([np.interp(t, s, Q[:, i]) for i in range(4)], axis=1)
    H = tube(D, 12); L = tube(Q, n)
    tn = 1 + 0.09 * noise3(H[0], 0.05, 3) if skin == 'wood' else None
    return T.add((*H, tn), L, col, layer, role, 50, 50, tone)

# ─── The paint ───────────────────────────────────────────────────────

def _vnormals(P, T):
    c = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); N = np.zeros_like(P)
    for i in range(3): np.add.at(N, T[:, i], c)
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]

_COS = []
for _i in range(26):
    _z = math.sqrt(1 - (_i + 0.5) / 26); _a = _i * 2.399963; _r = math.sqrt(1 - _z * _z); _COS.append((_r * math.cos(_a), _r * math.sin(_a), _z))

def baked(T, id):
    """(high Part, low Part) with every corner's colour role, shade and own colour."""
    lit = [q for q in T.pieces if q['layer'] != 'glow'] or T.pieces
    allP = np.concatenate([q['hi'][0] for q in lit]); off = 0; allF = []
    for q in lit:
        allF.append(q['hi'][1] + off); off += len(q['hi'][0])
    tree = _BVH.FromPolygons([Vector(p) for p in allP], np.concatenate(allF).tolist(), all_triangles=True)
    y0, y1 = allP[:, 1].min(), max(allP[:, 1].max(), allP[:, 1].min() + 0.2)
    hi, lo = Part(id, 0, _TOWN_REF), Part(id, 1, _TOWN_REF)
    for q in T.pieces:
        P, F, tn, _g = q['hi']; N = _vnormals(P, F); glow = q['layer'] == 'glow'
        sh = np.ones(len(P))
        if not glow:
            occ = np.zeros(len(P)); R = T.reach
            ref = np.where(np.abs(N[:, [1]]) > 0.9, (1.0, 0, 0), (0, 1.0, 0)); A = np.cross(N, ref); A /= np.linalg.norm(A, axis=1)[:, None]; B = np.cross(N, A)
            O = P + N * 0.008
            for x, y, z in _COS:
                D = A * x + B * y + N * z
                for i in range(len(P)):
                    h = tree.ray_cast(O[i], D[i], R)[3]
                    d = h if h is not None else R
                    if T.on == 'ground' and D[i, 1] < -1e-6: d = min(d, max(0.0, O[i, 1] / -D[i, 1]) + 0.12)
                    elif T.on == 'wall' and D[i, 2] < -1e-6: d = min(d, max(0.0, O[i, 2] / -D[i, 2]) + 0.10)
                    if d < R: occ[i] += 1 - d / R
            occ /= len(_COS)
            sh = np.clip(1.10 - 1.25 * occ, 0.36, 1.10) * (1 + 0.20 * N[:, 1] + 0.05 * N[:, 2]) * (0.90 + 0.16 * (P[:, 1] - y0) / (y1 - y0))
            # Worn edges: where the surface turns away on all sides.
            nb = np.zeros_like(P); c = np.zeros(len(P)); s = np.zeros(len(P))
            for i in range(3):
                for j in (1, 2):
                    a, b = F[:, i], F[:, (i + j) % 3]; e = P[b] - P[a]; l = np.maximum(np.linalg.norm(e, axis=1), 1e-9)
                    np.add.at(s, a, np.einsum('ij,ij->i', -e, N[a]) / l); np.add.at(c, a, 1)
            conv = np.clip(s / np.maximum(c, 1) - 0.10, 0, 0.35) / 0.35
            sh *= 1 + 0.26 * conv * (0.45 + 0.55 * np.maximum(N[:, 1], 0))
        sh = np.clip(sh * tn * (q['tone'](P, N) if callable(q['tone']) else q['tone']), 0.22, 1.6)
        col = q['col']
        C = np.array([hexlin(x) for x in col(P, N)]) if callable(col) else np.tile(np.array(hexlin(col)), (len(P), 1))
        ph = Part(id, 0, _TOWN_REF)
        for i in range(len(P)): ph.vert(tuple(P[i]), {'root': 1}, q['role'], float(sh[i]), tuple(C[i]))
        for t in F: ph.face(tuple(int(i) for i in t), q['layer'])
        harden(ph, q['soft']); hi.merge(ph)
        if q['lo'] is None: continue
        LP, LF, ltn, given = q['lo']
        own = _BVH.FromPolygons([Vector(p) for p in P], F.tolist(), all_triangles=True)
        # What lies inside another piece is dark and never seen: it is not mixed into what is.
        dark = sh < 0.42 if not glow else np.zeros(len(P), bool)
        pl = Part(id, 1, _TOWN_REF)
        for p, w in zip(LP, ltn): pl.vert(tuple(p), {'root': 1}, q['role'], float(w))
        for t in LF: pl.face(tuple(int(i) for i in t), q['layer'])
        harden(pl, q['soft_lo'])
        n = len(pl.p); S, W_, K = np.zeros(n), np.zeros(n), np.zeros((n, 3)); LQ = np.array(pl.p)
        for t in pl.faces:
            a = LQ[list(t)]; fn = np.cross(a[1] - a[0], a[2] - a[0]); area = np.linalg.norm(fn)
            if area < 1e-12: continue
            fn /= area
            for k in range(3):
                for e, wt in ((0.05, 1.0), (0.14, 1.2), (0.26, 0.8)):
                    x = a[k] * (1 - 2 * e) + a[(k + 1) % 3] * e + a[(k + 2) % 3] * e
                    loc, nn, fi, _d = own.ray_cast(Vector(x + fn * 0.05), Vector(-fn), 0.14)
                    if loc is None or np.dot(nn, fn) < 0.2: loc, nn, fi, _d = own.find_nearest(Vector(x))
                    v = F[fi]; d_ = 1 / np.maximum(np.linalg.norm(P[v] - np.array(loc), axis=1), 1e-5); d_ /= d_.sum()
                    ww = wt * math.sqrt(area) * (0.04 if dark[v].any() else 1.0)
                    S[t[k]] += ww * float(sh[v] @ d_); K[t[k]] += ww * (C[v] * d_[:, None]).sum(0); W_[t[k]] += ww
        W_ = np.maximum(W_, 1e-12)
        # A corner takes the mean of a whole patch: what stood out in the high one (a dark joint, a lit edge) is drawn a little stronger.
        S = S / W_; m = float(np.average(S, weights=np.minimum(W_, 1e3))) if n else 1.0
        if not glow: S = np.clip(m + (S - m) * 1.45, 0.28, 1.34)
        for i in range(n):
            if not given: pl.shade[i] = float(S[i])
            pl.col[i] = tuple(K[i] / W_[i])
        pl.compact(); lo.merge(pl)
    return hi, lo

class _Ref:
    id = 'town'; roles = ['fixed', 'a', 'b', 'c']; role_rgb = {}; look = {}
_TOWN_REF = _Ref()

THINGS = {}
def thing(id, budget, on='ground', reach=0.45, **roles):
    """`@thing('barrel', 170)`: a builder f(T). `budget`: the drawn prop's triangles (its outlined ones counted once). `a='#..'`: a role's
    colour on the sheet."""
    def reg(f): THINGS[id] = dict(make=f, budget=budget, on=on, reach=reach, roles=roles); return f
    return reg

def build_thing(id):
    q = THINGS[id]; DENS[0] = 1.0
    _TOWN_REF.role_rgb = {k: hexlin(v) for k, v in q['roles'].items()}
    for _ in range(8):
        T = Thing(q['on'], q['reach']); T.seed = sum(ord(c) * (i + 1) for i, c in enumerate(id)) % 9973
        q['make'](T); n = sum(len(p['hi'][1]) for p in T.pieces)
        if n <= 19800: break
        DENS[0] *= max(0.6, min(0.92, math.sqrt(19000 / n)))
    return baked(T, id)

def export_thing(id, part, level, of='town'):
    folder = os.path.join(KIT_ROOT, 'art-3d', of, level); os.makedirs(folder, exist_ok=True)
    for o in list(bpy.data.objects):
        if o.name.startswith('lod0'): bpy.data.objects.remove(o, do_unlink=True)
    ob = to_object(part, 'lod0'); ob.vertex_groups.clear()
    bpy.context.view_layer.update()
    for o in list(bpy.context.view_layer.objects):
        if o: o.select_set(False)
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    bpy.ops.export_scene.gltf(filepath=os.path.join(folder, id + '.glb'), export_format='GLB', use_selection=True, export_yup=True, export_apply=False, export_skins=False,
        export_animations=False, export_attributes=True, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_normals=True, export_texcoords=False,
        export_materials='EXPORT', export_morph=False, export_extras=False, export_image_format='NONE')
    bpy.data.objects.remove(ob, do_unlink=True)
