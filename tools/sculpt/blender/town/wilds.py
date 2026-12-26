"""
The scenery of the fight locations (roadmap #311), after the sheets in art-3d/wilds/concepts: trees, rocks, mushrooms, built walls, what lies on the
ground. Each stands hundreds of times in a level, drawn twice (its ink line): so the low ones are LIGHTER than the drawn shapes (`terrain.ts`)
whose places, sizes and colours (roles a, b, c) they keep. Loaded after street.py, whose helpers it uses; `TOWN` are the towns' things.
"""
TOWN = dict(THINGS); THINGS.clear()
BARK, STEM, DARK = '#7a5a3a', '#e8e2d0', '#3a2a28'

def both(f, g): return Field(lambda P: np.maximum(f(P), g(P)), np.maximum(f.lo, g.lo), np.minimum(f.hi, g.hi))
def crag(T, c, s, col, lo=28, role='fixed', seed=None, cuts=13, deep=0.78, rot=None, layer='toon', tone=1.0, hi=900):
    """A stone struck into broad flat faces, one light on each."""
    s = np.array([s] * 3 if np.isscalar(s) else s, float); seed = seed if seed is not None else T.next()
    return carved(T, boulder(tuple(c), tuple(s), seed, cuts, rot, deep), col, hi, lo, h=max(0.010, float(s.min()) * 0.07), plane=float(s.min()) * 0.40, layer=layer, role=role, soft=16, soft_lo=14, tone=tone)
def moss(T, c, s, lo=26, over=0.0, y0=0.35, role='c', seed=1, src=None, cuts=13, deep=0.78, tone=1.0, form=None, n=8, out=0.05, axis=None):
    """Moss over a crown: a skin laid on the form underneath (a stone of `crag`, or `form`), hanging down in tongues. `y0`: how low, 0 its middle, 1 its top."""
    s = np.array([s] * 3 if np.isscalar(s) else s, float); c = np.array(c, float); f = form or boulder(tuple(c), tuple(s), src or seed, cuts, None, deep); rn = _rng(seed)
    def skin(D, up):
        """Where rays from the middle leave the form."""
        a, b = np.zeros(len(D)), np.full(len(D), float(s.max()) * 1.5)
        for _ in range(26): m = (a + b) / 2; i = f(c + D * s * m[:, None] / s.max()) < 0; a, b = np.where(i, m, a), np.where(i, b, m)
        P = c + D * s * a[:, None] / s.max(); return P + _uu(D / s) * up[:, None]
    e0 = math.asin(min(0.95, max(-0.5, y0))); low = np.array([e0 + (0.26 if k % 2 else -0.16) + rn.uniform(-0.12, 0.12) for k in range(2 * n)])
    def mk(m, q):
        """m angles, q rings from the edge up; every second of the 2n edge points is a tongue."""
        P, F, W = [], [], []; k = 2 * n * (np.arange(m) / m); i = k.astype(int); t = k - i; e = low[i % (2 * n)] * (1 - t) + low[(i + 1) % (2 * n)] * t; A = 2 * math.pi * np.arange(m) / m + seed
        for j in range(q):
            u = j / q; el = e + (math.pi / 2 - e) * u; D = np.stack([np.cos(el) * np.cos(A), np.sin(el), np.cos(el) * np.sin(A)], axis=1)
            P.append(skin(D, np.full(m, out * ((0.55 if j == 0 else 1.25) if m > 2 * n else 1.55)) * (1 + 0.25 * (1 - u) * np.sin(A * 7 + j * 2) * (m > 2 * n)))); W.append(np.full(m, 0.86 + 0.22 * u) + 0.10 * (1 - u) * np.sin(A * 13 + j * 3) * (m > 2 * n))
        for j in range(q - 1): F += [(j * m + x, (j + 1) * m + x, (j + 1) * m + (x + 1) % m, j * m + (x + 1) % m) for x in range(m)]
        P.append(skin(np.array([[0, 1.0, 0]]), np.array([out * 1.25]))); W.append(np.array([1.1])); z = (q - 1) * m; F += [(z + x, z + m, z + (x + 1) % m) for x in range(m)]
        # A rim turned in to the stone, so the edge has a thickness.
        if m > 2 * n: b = sum(len(p) for p in P); D = np.stack([np.cos(e - 0.05) * np.cos(A), np.sin(e - 0.05), np.cos(e - 0.05) * np.sin(A)], axis=1); P.append(skin(D, np.full(m, -0.02))); W.append(np.full(m, 0.6)); F += [(b + x, x, (x + 1) % m, b + (x + 1) % m) for x in range(m)]
        P = np.concatenate(P); return P, F, np.concatenate(W)
    H = mk(2 * n * 5, 7); L = mk(2 * n, 2 if lo < 30 else 3) if lo > 20 else mk(2 * n, 1)
    return T.add(H, L[:2], '#5f9a4a', 'toon', role, 40, 34, tone)
def _uu(D): return D / np.maximum(np.linalg.norm(D, axis=1), 1e-9)[:, None]

def chisel(T, pts, n, col, role='fixed', layer='toon', seed=None, jag=0.10, cap=True, foot=False, tone=1.0, chips=0.012, turn=0.0, vary=0.10, soft=16):
    """Something with n struck sides through (x, y, z, r) points: a stalagmite, a crystal, a horn, a splinter. A radius near 0 is a point."""
    rn = _rng(seed if seed is not None else T.next()); Q = np.array(pts, float); k = len(Q); D = _u(Q[-1, :3] - Q[0, :3]); sharp = Q[-1, 3] < 0.012
    X = _u(np.cross(D, (0.13, 0.2, 1.0) if abs(D[2]) < 0.9 else (0, 1, 0.1))); Z = np.cross(X, D)
    A = turn + 2 * math.pi * (np.arange(n) + rn.uniform(-0.18, 0.18, n) * min(1, jag * 6)) / n; f = 1 + rn.uniform(-jag, jag, (k, n)) + rn.uniform(-jag, jag, n)[None]
    C = [Q[i, :3] + (np.cos(A)[:, None] * X + np.sin(A)[:, None] * Z) * (f[i] * (0 if sharp and i == k - 1 else Q[i, 3]))[:, None] for i in range(k)]; tn = rn.uniform(1 - vary, 1 + vary, n)
    def out(P, idx, d):
        p = P[list(idx)]; nn = np.cross(p[1] - p[0], p[2] - p[0])
        if d is None: o = p.mean(0); i = int(np.argmin(np.linalg.norm(Q[:, :3] - o, axis=1))); j = min(i, k - 2); e = Q[j + 1, :3] - Q[j, :3]; d = o - Q[j, :3] - e * ((o - Q[j, :3]) @ e / max(1e-12, e @ e))
        return idx if nn @ d >= 0 else idx[::-1]
    def mk(m, q):
        """m cells along a side, q along the length; every side by itself (hard edges)."""
        P, F, W = [], [], []
        for i in range(k - 1):
            tip = sharp and i == k - 2
            for s in range(n):
                a0, a1, b0, b1 = C[i][s], C[i][(s + 1) % n], C[i + 1][s], C[i + 1][(s + 1) % n]; b = len(P)
                if m == 1 and q == 1: P += [a0, a1, b0] if tip else [a0, a1, b1, b0]; F.append(tuple(range(b, len(P)))); W += [1.0] * (len(P) - b); continue
                for v in range(q + 1):
                    for u in range(m + 1): t = v / q * (0.985 if tip else 1); P.append((a0 + (a1 - a0) * u / m) * (1 - t) + (b0 + (b1 - b0) * u / m) * t); W.append(tn[s])
                F += [(b + v * (m + 1) + u, b + v * (m + 1) + u + 1, b + (v + 1) * (m + 1) + u + 1, b + (v + 1) * (m + 1) + u) for v in range(q) for u in range(m)]
        side = len(F)
        for on, r, d in ((cap and not sharp, C[-1], D), (foot, C[0], -D)):
            if on: b = len(P); P += list(r); W += [1.10] * n; F += [(b, b + i, b + i + 1) for i in range(1, n - 1)]
        P = np.array(P); dirs = [None] * side + ([D] * (n - 2) if cap and not sharp else []) + ([-D] * (n - 2) if foot else [])
        return P, [out(P, g, d) for g, d in zip(F, dirs)], np.array(W)
    P, F, W = mk(max(2, int(4 * DENS[0])), max(2, int(6 * DENS[0])))
    # (Every corner moved by where it is, so sides that meet stay together.)
    o = np.stack([noise3(P, 0.13, 3), noise3(P, 0.13, 8), noise3(P, 0.13, 15)], axis=1); P = P + o * chips; L = mk(1, 1)
    return T.add((P, F, W), (L[0], L[1]), col, layer, role, soft, 12, tone)

def trunk_(T, pts, col, lo, role='fixed', roots=4, r=0.10, l=0.30, seed=1, limbs=(), hi=1700):
    """A crooked trunk with ridged bark, its roots gripping the ground."""
    rn = _rng(seed); fs = [chain(pts, 0.03)] + [cone(a, b, ra, rb) for a, b, ra, rb in limbs]; x, y, z = pts[0][:3]
    for i in range(roots):
        a = 2 * math.pi * (i + rn.uniform(-0.2, 0.2)) / roots + 0.5; c, s = math.cos(a), math.sin(a); q = pts[0][3]
        fs.append(cone((x + c * q * 0.3, 0.16, z + s * q * 0.3), (x + c * (q + l * 0.6), 0.015, z + s * (q + l * 0.6)), r, r * 0.38))
    f = U(*fs, k=0.05); g = Field(lambda P: np.maximum(f(P), -P[:, 1] - 0.02), f.lo, f.hi)
    return carved(T, g, col, hi, lo, h=max(0.014, pts[0][3] * 0.10), plane=0.07, layer='toon', role=role, soft=26, soft_lo=26, tone=lambda P, N: 1 + 0.17 * np.sin(np.arctan2(P[:, 2] - z, P[:, 0] - x) * 9 + P[:, 1] * 4) * (np.abs(N[:, 1]) < 0.7))

def dome_(T, c, r, h, col, n=8, role='a', layer='toon', under='#f4e6cc', tone=1.0, lip=0.12, flat=0.0, gills=True):
    """A mushroom's cap: r wide, h high over its rim at c, rolled in below, gills beneath."""
    rows = [(-lip * h, r * 0.80), (0.0, r), (h * 0.45, r * (0.88 + flat)), (h * 0.85, r * (0.48 + flat)), (h, r * 0.10)]
    turned_(T, rows, col, n, lo=[1, 2, 3, 4], cap=True, foot=False, c=c, layer=layer, role=role, skin=None, tone=tone, soft_lo=24, wob=0.02)
    if gills: _under(T, (c[0], c[1] - 0.004, c[2]), r, h * lip, col if layer == 'glow' else under, n, layer, role if layer == 'glow' else 'fixed')
def _under(T, c, r, d, col, n, layer, role):
    def f(m, q):
        a = 2 * math.pi * (np.arange(m) + 0.5) / m; fit = 1 / math.cos(math.pi / m) ** 0.5; P = [np.array([[c[0], c[1] + d, c[2]]])]
        for j in range(1, q + 1): P.append(np.stack([c[0] + r * fit * j / q * np.cos(a), c[1] + d * (1 - j / q) * (1 + 0.4 * (np.arange(m) % 2) * (m > 12)), c[2] + r * fit * j / q * np.sin(a)], axis=1))
        F = [(0, 1 + k, 1 + (k + 1) % m) for k in range(m)]
        for j in range(q - 1): F += [(1 + j * m + k, 1 + (j + 1) * m + k, 1 + (j + 1) * m + (k + 1) % m, 1 + j * m + (k + 1) % m) for k in range(m)]
        P = np.concatenate(P); return P, _facing(P, F, (0, -1, 0))
    T.add(f(48, 4), f(n, 1), col, 'flat' if layer == 'toon' else layer, role, 40, 40, 0.8)
def spots(T, c, r, h, at, col='#fff4e0', role='fixed', layer='flat', lo=6, size=0.16):
    """Pale flat spots on a cap: (angle, how far out 0..1) each."""
    for a, q in at:
        y = h * math.sqrt(max(0.05, 1 - (q * 0.96) ** 2)); x, z = c[0] + math.cos(a) * r * q, c[2] + math.sin(a) * r * q; s = r * size
        nn = _u((math.cos(a) * q * h / r, max(0.2, 1 - q * 0.6), math.sin(a) * q * h / r)); u = _u(np.cross(nn, (0, 0.1, 1))); v = np.cross(nn, u); o = np.array([x, c[1] + y, z]) + nn * 0.012
        def disc(m, k=1.0): t = 2 * math.pi * np.arange(m) / m; return np.concatenate([[o + nn * 0.014], o + (np.cos(t)[:, None] * u + np.sin(t)[:, None] * v) * s])
        H, L = disc(16), disc(lo); T.add((H, _facing(H, [(0, i, i % 16 + 1) for i in range(1, 17)], nn)), (L, _facing(L, [(0, i, i % lo + 1) for i in range(1, lo + 1)], nn)), col, layer, role, 40, 40, 1.05)
def stem_(T, a, b, r0, r1, n=6, role='b', col=STEM, bulge=1.25):
    a, b = np.array(a, float), np.array(b, float); d = b - a
    chisel(T, [(*a, r0 * bulge), (*(a + d * 0.35 + (0.01, 0, 0.01)), r0), (*b, r1)], n, col, role, seed=3, jag=0.03, cap=False, vary=0.05, soft=40)

def blade_(T, a, h, w, lean, dirn, col, role='a', tone=1.0, bend=0.5, layer='flat'):
    """A blade of grass from its root a: three faces, bowed over."""
    d = np.array([math.cos(dirn), 0, math.sin(dirn)]); s = np.array([-d[2], 0, d[0]]); a = np.array(a, float)
    def at(t): return a + d * lean * h * (t + bend * t * t) + np.array([0, h * (t - 0.12 * bend * t * t), 0])
    def mk(m):
        P, F = [], []; ts = np.linspace(0, 1, m + 1)
        for t in ts[:-1]: q = w * (1 - t) ** 0.7; c = at(t); P += [c - s * q, c + s * q, c - d * q * 0.9]
        P.append(at(1.0)); e = len(P) - 1
        for i in range(m - 1): F += [(i * 3 + j, i * 3 + (j + 1) % 3, (i + 1) * 3 + (j + 1) % 3, (i + 1) * 3 + j) for j in range(3)]
        i = m - 1; F += [(i * 3 + j, i * 3 + (j + 1) % 3, e) for j in range(3)]; P = np.array(P)
        f0 = F[0]; nn = np.cross(P[f0[1]] - P[f0[0]], P[f0[-1]] - P[f0[0]]); return P, (F if nn @ d >= 0 else [f[::-1] for f in F])
    H, L = mk(10), mk(2); T.add((*H, 0.80 + 0.35 * np.clip((H[0][:, 1] - a[1]) / h, 0, 1)), (*L, 0.72 + 0.46 * np.clip((L[0][:, 1] - a[1]) / h, 0, 1)), col, layer, role, 60, 60, tone)

# ─── Trees and bushes ────────────────────────────────────────────────

@thing('tree', 412, a='#4fa84a', b='#7fd060', c=BARK)
def _(T):
    trunk_(T, [(0.02, 0, 0, 0.17), (-0.03, 0.35, 0.01, 0.12), (0.03, 0.80, 0.0, 0.10)], BARK, 44, 'c', limbs=[((0.0, 0.55, 0), (0.30, 0.95, 0.10), 0.06, 0.04)])
    for i, (x, y, z, r, n, q) in enumerate(((0, 1.32, -0.08, 0.68, 56, 'a'), (0.38, 1.70, 0.06, 0.50, 42, 'b'), (-0.38, 1.60, -0.10, 0.47, 42, 'b'), (0.08, 1.20, 0.40, 0.40, 36, 'a'), (-0.50, 1.10, 0.10, 0.28, 20, 'a'))):
        clump(T, (x, y, z), r, '#4fa84a' if q == 'a' else '#7fd060', n, role=q, turn=i * 0.9, vary=0.12)
@thing('oak', 582, a='#479a44', b='#6cc257', c='#6a4c32')
def _(T):
    trunk_(T, [(0, 0, 0, 0.25), (0.02, 0.4, 0.02, 0.18), (0.0, 1.0, 0.0, 0.16)], '#6a4c32', 56, 'c', roots=5, r=0.13, l=0.42, limbs=[((0, 0.6, 0), (0.42, 1.1, 0.1), 0.08, 0.06), ((0, 0.65, 0), (-0.40, 1.1, -0.05), 0.08, 0.06)])
    for i, (x, y, z, r, n, q) in enumerate(((0, 1.60, -0.10, 0.74, 56, 'a'), (0.64, 1.40, 0.14, 0.52, 42, 'b'), (-0.62, 1.36, -0.02, 0.54, 42, 'a'), (0.08, 2.04, 0.04, 0.54, 42, 'b'), (-0.16, 1.40, 0.50, 0.44, 36, 'a'), (0.36, 1.66, 0.42, 0.34, 24, 'b'), (0.30, 1.30, -0.52, 0.38, 20, 'a'))):
        clump(T, (x, y, z), r, '#479a44' if q == 'a' else '#6cc257', n, role=q, turn=i * 0.7, vary=0.12)
def pine_(T, tiers, n=7, tip=1):
    for j, (y, r, h) in enumerate(tiers):
        def mk(m, hi, j=j, y=y, r=r, h=h):
            a = 2 * math.pi * (np.arange(m) + 0.37 * j) / m; per = m // n; jag = np.array([1.0 if i % per == 0 else 0.78 if i % per == per // 2 else 0.90 for i in range(m)]); rj = 1 + 0.06 * np.sin(a * 2 + j)
            R = [np.stack([r * jag * rj * np.cos(a), y - 0.09 * (jag > 0.95) + 0.05 * (jag < 0.85), r * jag * rj * np.sin(a)], axis=1)]
            if hi: R += [np.stack([r * q * (1 + (jag - 0.9) * q) * np.cos(a), np.full(m, y + h * (1 - q) ** 1.15), r * q * (1 + (jag - 0.9) * q) * np.sin(a)], axis=1) for q in (0.8, 0.6, 0.4, 0.2)]
            P = np.concatenate(R + [np.array([[0, y + h, 0]]), np.array([[0, y + 0.12, 0]])]); e = len(P) - 2; F = []
            for q in range(len(R) - 1): F += [(q * m + i, (q + 1) * m + i, (q + 1) * m + (i + 1) % m, q * m + (i + 1) % m) for i in range(m)]
            z = (len(R) - 1) * m; F += [(z + i, e, z + (i + 1) % m) for i in range(m)]; F += [((i + 1) % m, e + 1, i) for i in range(m)] if hi or j == 0 else []
            return P, F
        H = mk(n * 6, True); b = j >= len(tiers) - tip
        T.add((*H, 0.80 + 0.42 * np.clip(np.hypot(H[0][:, 0], H[0][:, 2]) / r, 0, 1)), mk(n * 2, False), '#4fa85a' if b else '#2f7a44', 'toon', 'b' if b else 'a', 24, 24, tone=0.94 + 0.05 * j)
@thing('pine', 490, a='#2f7a44', b='#4fa85a', c='#6a4a34')
def _(T):
    trunk_(T, [(0, 0, 0, 0.17), (0.0, 0.6, 0, 0.12)], '#6a4a34', 26, 'c', roots=4, r=0.08, l=0.22)
    pine_(T, ((0.46, 0.80, 0.72), (0.90, 0.66, 0.66), (1.32, 0.50, 0.62), (1.72, 0.34, 0.70)))
@thing('bush', 250, a='#58b04a', b='#8fd864')
def _(T):
    for i, (x, y, z, r, n, q) in enumerate(((0, 0.40, -0.06, 0.46, 56, 'a'), (0.36, 0.40, 0.08, 0.34, 36, 'b'), (-0.36, 0.36, -0.04, 0.33, 36, 'b'), (0.02, 0.26, 0.28, 0.29, 30, 'a'))):
        clump(T, (x, y, z), r, '#58b04a' if q == 'a' else '#8fd864', n, role=q, turn=i * 0.8, sy=0.88, vary=0.12)
@thing('bloomBush', 394, a='#58b04a', b='#fff0f6')
def _(T):
    for i, (x, y, z, r, n, t) in enumerate(((0, 0.40, -0.06, 0.46, 56, 1.0), (0.36, 0.40, 0.08, 0.34, 36, 1.14), (-0.36, 0.36, -0.04, 0.33, 36, 1.10), (0.02, 0.26, 0.28, 0.29, 30, 1.05))): clump(T, (x, y, z), r, '#58b04a', n, role='a', turn=i * 0.8, sy=0.88, tone=t)
    for i, p in enumerate(((0.08, 0.76, 0.16), (0.46, 0.68, 0.24), (-0.36, 0.62, 0.12), (-0.12, 0.62, 0.34), (0.22, 0.40, 0.53), (0.66, 0.46, 0.22), (-0.62, 0.46, 0.16), (0.10, 0.84, -0.16))): blossom(T, p, 0.085, i)
def blossom(T, c, r, i, role='b', col='#fff0f6', up=None, eye='#ffd24a'):
    """Five petals round a yellow eye, looking outward and up."""
    c = np.array(c, float); nn = _u(up if up is not None else (c[0], 0.55, c[2] + 0.25)); u = _u(np.cross(nn, (0.1, 0, 1))); v = np.cross(nn, u)
    def star(m, per):
        P = [c + nn * r * 0.15]; k = 5 * per
        for j in range(k): t = 2 * math.pi * j / k + i; q = r * (1.0 if per == 2 and j % 2 == 0 else 0.62 if per == 2 else 0.62 + 0.38 * abs(math.cos(math.pi * (j / per)))); P.append(c + (math.cos(t) * u + math.sin(t) * v) * q + nn * r * 0.30)
        P = np.array(P); return P, _facing(P, [(0, j + 1, (j + 1) % k + 1) for j in range(k)], nn)
    T.add(star(0, 8), star(0, 2), col, 'flat', role, 60, 60, 1.0); orb(T, c + nn * r * 0.28, r * 0.26, eye, 8, 60)
@thing('deadTree', 218, a='#2a2024')
def _(T):
    trunk_(T, [(0, 0, 0, 0.19), (0.05, 0.5, 0.02, 0.14), (-0.03, 1.05, 0.0, 0.11), (0.05, 1.62, 0.03, 0.045)], '#4a3c34', 104, 'a', roots=4, r=0.09, l=0.30, hi=2400,
           limbs=[((0.0, 1.02, 0), (0.34, 1.32, 0.03), 0.065, 0.05), ((0.34, 1.32, 0.03), (0.58, 1.66, 0.0), 0.05, 0.02), ((0.34, 1.32, 0.03), (0.62, 1.38, 0.10), 0.035, 0.015), ((0.02, 0.85, 0), (-0.28, 1.14, 0.08), 0.055, 0.04), ((-0.28, 1.14, 0.08), (-0.42, 1.44, 0.10), 0.04, 0.015)])

# ─── Rocks ──────────────────────────────────────────────────────────

@thing('boulder', 216, a='#9aa4a8', b='#b8c0c4')
def _(T): crag(T, (0, 0.36, 0), (0.64, 0.56, 0.60), '#9aa4a8', 60, 'a', 3); crag(T, (0.47, 0.18, 0.24), (0.34, 0.30, 0.32), '#b8c0c4', 28, 'b', 9); crag(T, (-0.42, 0.09, 0.40), 0.16, '#b8c0c4', 12, 'b', 5)
@thing('mossBoulder', 384, a='#9aa4a8', b='#b8c0c4', c='#5f9a4a')
def _(T):
    crag(T, (0, 0.36, 0), (0.64, 0.56, 0.60), '#9aa4a8', 56, 'a', 3); moss(T, (0, 0.36, 0), (0.64, 0.56, 0.60), 36, seed=2, src=3, y0=0.36, out=0.055); crag(T, (0.47, 0.18, 0.24), (0.34, 0.30, 0.32), '#b8c0c4', 20, 'b', 9)
    moss(T, (0.47, 0.18, 0.24), (0.34, 0.30, 0.32), 24, seed=5, src=9, y0=0.45, tone=1.14, n=5, out=0.035); clump(T, (-0.44, 0.06, 0.40), 0.15, '#5f9a4a', 16, role='c', tone=1.15, sy=0.7)
@thing('slabs', 324, a='#72645a', b='#8c7c6e')
def _(T):
    crag(T, (0, 0.42, 0), (0.84, 0.27, 0.62), '#72645a', 44, 'a', 11, rot=(18, 23, 7), deep=0.72); crag(T, (-0.38, 0.20, -0.30), (0.38, 0.36, 0.36), '#8c7c6e', 22, 'b', 6); crag(T, (0.52, 0.12, 0.36), 0.23, '#8c7c6e', 16, 'b', 15)
@thing('stones', 432, a='#9aa4a8', b='#b8c0c4')
def _(T):
    for c, s, q, n, k in (((-0.27, 0.25, 0.10), (0.45, 0.38, 0.42), 'a', 28, 2), ((0.31, 0.21, -0.17), (0.40, 0.34, 0.38), 'b', 26, 8), ((0.13, 0.17, 0.44), (0.30, 0.26, 0.28), 'a', 20, 12), ((0.02, 0.60, 0.0), (0.29, 0.22, 0.27), 'b', 22, 19)): crag(T, c, s, '#9aa4a8' if q == 'a' else '#b8c0c4', n, q, k)
@thing('fallenLog', 424, a='#7a5a3a', b='#e0484a', c='#5f9a4a')
def _(T):
    pale = lambda P, N: ['#d9ab6c' if math.hypot(p[1] - 0.24, 0) < 9 and int(np.linalg.norm(p - (0, 0.24, 0)) * 40) % 2 else '#c4935a' for p in P]
    with T.at(0.10, 0, 0, ry=17):
        turned_(T, [(-0.78, 0.235), (-0.74, 0.215), (0.0, 0.205), (0.76, 0.19)], '#7a5a3a', 7, lo=[0, 2, 3], cap=True, foot=True, M=LIE_X, c=(0, 0.23, 0), layer='toon', role='a', capcol='#cf9d60', caprole='fixed', wob=0.05, staves=0)
        moss(T, (-0.10, 0.23, 0), (0.52, 0.23, 0.21), 30, y0=0.42, seed=4, out=0.022, form=cone((-0.8, 0.23, 0), (0.8, 0.23, 0), 0.215, 0.195), n=7); chisel(T, [(0.34, 0.36, 0.12, 0.05), (0.42, 0.58, 0.24, 0.035)], 5, '#7a5a3a', 'a')
    trunk_(T, [(-0.86, 0, 0.50, 0.25), (-0.86, 0.17, 0.50, 0.20)], '#7a5a3a', 30, 'a', roots=4, r=0.09, l=0.20, hi=900); turned_(T, [(0.14, 0.235), (0.36, 0.215), (0.40, 0.205)], '#7a5a3a', 7, lo=[0, 2], cap=True, c=(-0.86, 0, 0.50), layer='toon', role='a', capcol='#d9ab6c', caprole='fixed')
    for x, y, z, r in ((0.52, 0.40, -0.10, 0.115), (0.34, 0.41, -0.02, 0.075)): stem_(T, (x, y, z), (x, y + r * 1.2, z), r * 0.32, r * 0.26, 4, 'fixed'); dome_(T, (x, y + r * 1.15, z), r, r * 0.8, '#e0484a', 6, 'b', gills=False); spots(T, (x, y + r * 1.15, z), r, r * 0.8, ((0.8, 0.5), (2.9, 0.55), (5, 0.3)), lo=4, size=0.2)
@thing('hayPair', 280)
def _(T):
    with T.at(0, 0, 0, ry=90, s=(1.43, 1.43, 1.0)): TOWN['bale']['make'](T)
    with T.at(0.2, 0, 0.98, ry=61, s=(1.19, 1.19, 0.86)): TOWN['bale']['make'](T)
@thing('spire', 318, a='#6a5c54', b='#857468')
def _(T):
    chisel(T, [(0, -0.05, 0, 0.52), (0.03, 0.55, 0.02, 0.33), (-0.03, 1.25, 0, 0.18), (0.02, 2.0, 0.02, 0.005)], 7, '#6a5c54', 'a', seed=4); chisel(T, [(0.46, -0.05, 0.15, 0.31), (0.47, 0.42, 0.14, 0.17), (0.44, 1.1, 0.16, 0.005)], 6, '#857468', 'b', seed=7)
    chisel(T, [(-0.36, -0.05, 0.26, 0.20), (-0.40, 0.55, 0.30, 0.005)], 5, '#857468', 'b', seed=8); crag(T, (-0.32, 0.16, -0.22), (0.40, 0.34, 0.38), '#857468', 20, 'b', 5)
@thing('twinSpire', 430, a='#64564e', b='#7e6e62')
def _(T):
    chisel(T, [(-0.14, -0.05, 0.04, 0.44), (-0.17, 0.75, 0.05, 0.28), (-0.20, 1.6, 0.04, 0.14), (-0.26, 2.5, 0.05, 0.005)], 7, '#64564e', 'a', seed=2); chisel(T, [(0.26, -0.05, -0.08, 0.38), (0.33, 0.65, -0.10, 0.20), (0.42, 1.7, -0.10, 0.005)], 6, '#7e6e62', 'b', seed=3)
    chisel(T, [(-0.36, -0.05, 0.24, 0.24), (-0.44, 0.40, 0.32, 0.13), (-0.56, 0.86, 0.40, 0.005)], 5, '#64564e', 'a', seed=6); crag(T, (0.10, 0.12, 0.38), (0.33, 0.27, 0.30), '#7e6e62', 18, 'b', 4)
@thing('spireStump', 426, a='#6f6058', b='#8a796c')
def _(T):
    chisel(T, [(0, -0.05, 0, 0.54), (0.02, 0.45, 0, 0.40), (0.0, 0.84, 0, 0.32)], 7, '#6f6058', 'a', seed=5, cap=True); chisel(T, [(-0.02, 0.66, 0.01, 0.22), (-0.06, 0.90, 0.0, 0.19), (-0.13, 1.04, -0.02, 0.005)], 6, '#8a796c', 'b', seed=9)
    chisel(T, [(0.44, 0.20, 0.02, 0.24), (0.80, 0.17, 0.24, 0.15), (1.20, 0.10, 0.50, 0.005)], 6, '#8a796c', 'b', seed=7, foot=True); crag(T, (-0.44, 0.10, 0.34), 0.21, '#6f6058', 14, 'a', 7); crag(T, (0.22, 0.07, 0.62), 0.12, '#8a796c', 12, 'b', 3)
def gems(T, stone, glow, sets, lo=34, role='b', s=0.50):
    crag(T, (0, 0.24, 0), (s, 0.42, s * 0.96), stone, lo, 'a', 7)
    for i, (a, b, r) in enumerate(sets):
        a, b = np.array(a, float), np.array(b, float); m = a + (b - a) * 0.74
        chisel(T, [(*a, r * 0.72), (*m, r), (*b, 0.004)], 6 if i == 0 else 5, glow, role, 'glow', seed=i + 3, jag=0.05, chips=0.0, vary=0.16, tone=1.0 + 0.05 * i)
        chisel(T, [(*(a - (b - a) * 0.08), r * 1.5), (*(a + (b - a) * 0.16), r * 1.0)], 5, stone, 'a', seed=i + 9, jag=0.16, tone=0.9) if i < 2 else None
@thing('crystal', 360, a='#565060', b='#5fd8ff')
def _(T): gems(T, '#565060', '#5fd8ff', (((0.02, 0.34, 0), (-0.08, 1.56, 0), 0.19), ((0.16, 0.30, 0.10), (0.52, 1.02, 0.12), 0.14), ((-0.16, 0.30, -0.06), (-0.46, 0.80, -0.16), 0.12), ((0.02, 0.26, 0.28), (0.10, 0.66, 0.44), 0.09)))
@thing('caveGlow', 340, a='#3c3848', b='#7dffd0')
def _(T):
    gems(T, '#3c3848', '#7dffd0', (((0.0, 0.36, 0), (-0.07, 1.16, 0), 0.15), ((0.16, 0.30, 0.08), (0.42, 0.78, 0.10), 0.11), ((-0.05, 0.28, 0.24), (-0.08, 0.60, 0.40), 0.08)))
    turned_(T, [(0.30, 0.05), (0.46, 0.04)], STEM, 5, cap=False, c=(-0.32, 0, -0.10)); dome_(T, (-0.32, 0.45, -0.10), 0.20, 0.17, '#7dffd0', 7, 'b', 'glow', gills=False)
@thing('iceRock', 192)
def _(T):
    crag(T, (0, 0.34, 0), (0.66, 0.56, 0.62), '#b4dcf0', 52, seed=13, tone=lambda P, N: 0.90 + 0.10 * N[:, 1]); chisel(T, [(0.26, 0.10, 0.10, 0.31), (0.36, 0.62, 0.10, 0.22), (0.50, 1.20, 0.10, 0.005)], 6, '#98dcf8', seed=4, vary=0.14); chisel(T, [(-0.44, 0.02, 0.26, 0.20), (-0.60, 0.72, 0.36, 0.005)], 5, '#a8e2fa', seed=6, vary=0.14)
@thing('pebble', 116, a='#857468')
def _(T): crag(T, (0, 0.05, 0), (0.17, 0.12, 0.15), '#857468', 16, 'a', 21, layer='flat', hi=300)
@thing('nub', 100, a='#857468')
def _(T): chisel(T, [(0, -0.02, 0, 0.12), (0.01, 0.36, 0, 0.004)], 5, '#857468', 'a', 'flat', seed=2); chisel(T, [(0.13, -0.02, 0.06, 0.08), (0.17, 0.20, 0.07, 0.004)], 5, '#857468', 'a', 'flat', seed=3, tone=1.1)
@thing('ember', 150, a='#ff8a3a')
def _(T):
    crag(T, (0, 0.07, 0), (0.18, 0.13, 0.17), DARK, 18, seed=17, layer='flat', hi=300)
    for i, (a, b, r) in enumerate((((-0.03, 0.10, 0.02), (0.03, 0.26, 0.02), 0.055), ((0.08, 0.08, 0.06), (0.13, 0.17, 0.08), 0.035))): chisel(T, [(*a, r * 0.8), (*(np.array(a) * 0.4 + np.array(b) * 0.6), r), (*b, 0.003)], 5 - i, '#ff8a3a', 'a', 'glow', seed=i + 2, chips=0, jag=0.08, vary=0.12)

# ─── Mushrooms: the stem, and the caps by themselves (the game lets them glow or not) ──────────

def shroom_(T, x, z, h, r, n=8, ch=0.62, bend=0.0): return (x + bend, h, z), r, r * ch
@thing('mushroom', 80, b=STEM)
def _(T): stem_(T, (0, -0.02, 0), (0.0, 0.46, 0), 0.115, 0.085, 6); turned_(T, [(0.30, 0.095), (0.33, 0.16)], STEM, 6, cap=False, role='b', skin=None)
@thing('mushroomCap', 132, on='air', a='#e0484a')
def _(T): c, r, h = (0, 0.42, 0), 0.46, 0.33; dome_(T, c, r, h, '#e0484a', 9); spots(T, c, r, h, ((0.6, 0.55), (2.2, 0.62), (3.9, 0.5), (5.3, 0.70), (1.4, 0.15)))
@thing('tallShroom', 130, b=STEM)
def _(T):
    chisel(T, [(0, -0.02, 0, 0.09), (0.02, 0.3, 0.01, 0.065), (-0.01, 0.62, 0, 0.055), (0.07, 0.96, 0, 0.045)], 6, STEM, 'b', seed=3, jag=0.03, cap=False, vary=0.05, soft=40); turned_(T, [(0.62, 0.06), (0.65, 0.11)], STEM, 6, cap=False, role='b', skin=None)
    stem_(T, (-0.30, -0.02, 0.16), (-0.30, 0.34, 0.16), 0.045, 0.035, 5)
@thing('tallShroomCap', 180, on='air', a='#b98cff')
def _(T):
    for c, r, h, n in (((0.07, 0.86, 0), 0.27, 0.42, 8), ((-0.30, 0.31, 0.16), 0.15, 0.20, 6)): dome_(T, c, r, h, '#b98cff', n, flat=0.04); spots(T, c, r * 0.94, h, ((0.7, 0.6), (2.6, 0.5), (4.6, 0.66)), size=0.18, lo=5)
CL = (((0, 0.55, 0), 0.38, 0.27, 9, 'a'), ((0.41, 0.36, 0.14), 0.26, 0.19, 7, 'b'), ((-0.34, 0.23, -0.20), 0.19, 0.15, 6, 'a'))
@thing('shroomCluster', 200, c=STEM)
def _(T): stem_(T, (0, -0.02, 0), (0, 0.58, 0), 0.10, 0.075, 6, 'c'); stem_(T, (0.30, -0.02, 0.12), (0.41, 0.38, 0.14), 0.075, 0.055, 5, 'c'); stem_(T, (-0.28, -0.02, -0.18), (-0.34, 0.25, -0.20), 0.06, 0.045, 5, 'c')
@thing('shroomClusterCap', 306, on='air', a='#e0484a', b='#f0a03a')
def _(T):
    for i, (c, r, h, n, q) in enumerate(CL): dome_(T, c, r, h, '#e0484a' if q == 'a' else '#f0a03a', n, q, gills=i < 2); spots(T, c, r, h, ((0.7 + i, 0.55), (2.7 + i, 0.6), (4.6 + i, 0.5)), lo=5)
@thing('plateShroom', 90, c=STEM)
def _(T): stem_(T, (0, -0.02, 0), (0, 0.33, 0), 0.15, 0.13, 7, 'c')
@thing('plateShroomCap', 250, on='air', a='#ff8ad0', b='#fff0fa')
def _(T): c, r, h = (0, 0.30, 0), 0.62, 0.27; dome_(T, c, r, h, '#ff8ad0', 11, flat=0.05, lip=0.25); spots(T, c, r, h, ((0.4, 0.42), (3.5, 0.36), (1.75, 0.45), (5.2, 0.62), (2.6, 0.74)), '#fff0fa', 'b', lo=6, size=0.15)
@thing('shelfShroom', 120, c='#6a5c54')
def _(T): crag(T, (0, 0.46, 0), (0.56, 0.74, 0.55), '#6a5c54', 44, 'c', 16)
@thing('shelfShroomCap', 144, on='air', a='#6ab8ff', b='#b98cff')
def _(T):
    for i, (c, r, q) in enumerate((((0.42, 0.34, 0.20), 0.30, 'a'), ((0.44, 0.62, 0.06), 0.26, 'b'), ((0.32, 0.88, 0.20), 0.20, 'a'))): dome_(T, c, r, 0.10, '#6ab8ff' if q == 'a' else '#b98cff', 7, q, lip=0.5, flat=0.06, gills=i == 0)
def tiny(T, x, z, h, r, role, col, n=6, layer='glow'): stem_(T, (x, -0.01, z), (x + 0.01, h, z), r * 0.30, r * 0.24, 4, 'fixed'); dome_(T, (x + 0.01, h * 0.90, z), r, r * 0.85, col, n, role, layer, gills=False)
@thing('shroom', 130, a='#5fffd0')
def _(T): tiny(T, 0, 0, 0.17, 0.12, 'a', '#5fffd0', 7)
@thing('shroomTrio', 356, a='#ffc24a', b='#5fffd0')
def _(T): tiny(T, 0, 0, 0.21, 0.11, 'a', '#ffc24a', 7); tiny(T, 0.16, 0.07, 0.14, 0.085, 'b', '#5fffd0'); tiny(T, -0.12, 0.12, 0.11, 0.07, 'a', '#ffc24a', 5)

# ─── On the ground ────────────────────────────────────────────────────

@thing('tuft', 90, a='#5fae4a')
def _(T):
    for i, (x, z, h, l, d) in enumerate(((0, 0, 0.36, 0.10, 0.4), (0.06, 0.03, 0.28, 0.36, 0.2), (-0.06, -0.01, 0.27, 0.38, 3.2), (0.01, 0.06, 0.24, 0.42, 1.7), (-0.02, -0.05, 0.25, 0.34, 4.8))): blade_(T, (x, 0, z), h, 0.045, l, d, '#5fae4a', tone=1 + 0.07 * (i % 3 - 1))
@thing('flower', 106, a='#ffd84a')
def _(T):
    blade_(T, (0, 0, 0), 0.29, 0.016, 0.02, 1.0, '#5fae4a', 'fixed'); blade_(T, (0.01, 0, 0.01), 0.17, 0.03, 0.5, 0.6, '#5fae4a', 'fixed'); blade_(T, (-0.01, 0, 0), 0.14, 0.028, 0.6, 3.6, '#54a044', 'fixed'); blossom(T, (0, 0.29, 0.01), 0.125, 0.3, 'a', '#ffd84a', (0.05, 1, 0.35), '#fff2c0')
@thing('fern', 150, a='#4fa84a', b='#7fd060')
def _(T):
    for k in range(6):
        d = k * 1.047 + 0.2; q = 'b' if k % 2 else 'a'; L = 0.60 + 0.06 * (k % 3); dv = np.array([math.cos(d), 0, math.sin(d)]); s = np.array([-dv[2], 0, dv[0]])
        def S(u, v, hi): w = 0.115 * np.sin(math.pi * np.clip(v * 0.94 + 0.05, 0, 1)) ** 0.7 * ((0.72 + 0.28 * np.abs(np.sin(v * 26))) if hi else 1); return dv * (v * L)[:, None] + s * ((u - 0.5) * 2 * w)[:, None] + np.stack([0 * v, 0.06 + 0.42 * np.sin(v * 2.35) - 0.05 * np.abs(u - 0.5) * 2, 0 * v], axis=1)
        cloth(T, lambda u, v: S(u, v, len(u) > 30), '#7fd060' if k % 2 else '#4fa84a', (4, 26), (1, 3), 0.012, role=q, uvtone=lambda u, v: 0.82 + 0.34 * v - 0.16 * (np.abs(u - 0.5) < 0.1), soft_lo=60)
@thing('mossPatch', 180, a='#5f9a4a', b='#7fae5a', c='#b8c0c4')
def _(T): clump(T, (0, 0.0, 0), 0.32, '#5f9a4a', 20, 'flat', 'a', sy=0.26); clump(T, (0.24, 0.0, 0.16), 0.18, '#7fae5a', 16, 'flat', 'b', sy=0.42); crag(T, (-0.16, 0.05, -0.10), (0.11, 0.09, 0.10), '#b8c0c4', 14, 'c', 23, layer='flat', hi=240)
@thing('bones', 116)
def _(T):
    B = '#e8e2cf'; a, b = np.array((-0.17, 0.05, 0.07)), np.array((0.12, 0.05, -0.06)); chisel(T, [(*a, 0.036), (*((a + b) / 2), 0.026), (*b, 0.036)], 4, B, layer='flat', seed=1, jag=0.03, cap=False, vary=0.04)
    for p, s in ((a, -1), (b, 1)):
        for q in (-1, 1): orb(T, p + (s * 0.015, 0, q * 0.036), 0.042, B, 8, 80)
    orb(T, (0.28, 0.10, 0.14), (0.10, 0.095, 0.115), B, 20, 260); box(T, 0.235, 0.0, 0.20, 0.325, 0.065, 0.27, B, skin=None, r=0.012, crook=0.0, tone=0.92, skip='y')
    for s in (-1, 1): orb(T, (0.28 + s * 0.042, 0.105, 0.235), (0.027, 0.032, 0.022), '#2a2228', 8, 60)
@thing('wheat', 24)
def _(T):
    """Four ears, six faces each (a field holds thousands): a stalk to a point, and the ear a spearhead over it, open where the ground is."""
    for i, (x, z, h, l, a) in enumerate(((0.02, 0.03, 0.72, 0.08, 0.4), (0.13, -0.09, 0.60, 0.14, 5.6), (-0.13, -0.05, 0.64, 0.13, 3.0), (0.03, 0.15, 0.54, 0.12, 1.5))):
        c, s = math.cos(a), math.sin(a); e = np.array([x + c * l, h, z + s * l])
        chisel(T, [(x, -0.01, z, 0.036), (*(e + (0, 0.03, 0)), 0.004)], 3, '#b89a3e', layer='flat', seed=i, jag=0.04, chips=0.002, tone=lambda P, N: 0.75 + 0.45 * P[:, 1])
        chisel(T, [(*(e - (0, 0.02, 0)), 0.064), (*(e + (c * 0.08, 0.30, s * 0.08)), 0.004)], 3, '#ecc85c', layer='flat', seed=i + 5, jag=0.05, chips=0.004, cap=False)

# ─── Built stone ────────────────────────────────────────────────────

@thing('column', 420, a='#b8c8b8')
def _(T):
    turned_(T, [(-0.03, 0.45), (0.22, 0.45), (0.29, 0.36)], '#b8c8b8', 8, cap=False, layer='toon', role='a', skin='stone', soft_lo=20); [turned_(T, [(y0, q), (y0 + 0.04, q + 0.02), (y1 - 0.04, q + 0.012), (y1, q - 0.012)], '#b8c8b8', 8, lo=[0, 1, 2], cap=False, layer='toon', role='a', skin='stone', phase=0.12 * i, tone=1.04 + 0.05 * (i % 2), soft_lo=18, wob=0.02) for i, (y0, y1, q) in enumerate(((0.27, 1.02, 0.325), (1.01, 1.78, 0.31), (1.77, 2.52, 0.295)))]
    turned_(T, [(2.48, 0.30), (2.58, 0.43), (2.78, 0.45)], '#b8c8b8', 8, cap=True, layer='toon', role='a', skin='stone', soft_lo=20); moss(T, (0.24, 0.20, 0.30), (0.20, 0.16, 0.16), 14, role='fixed', seed=3, src=4, y0=0.1)
@thing('columnBroken', 388, a='#a8b8a8')
def _(T):
    turned_(T, [(-0.03, 0.45), (0.28, 0.45), (0.35, 0.36)], '#a8b8a8', 8, cap=False, layer='toon', role='a', skin='stone', soft_lo=20); turned_(T, [(0.33, 0.325), (0.37, 0.345), (0.74, 0.335), (0.78, 0.31)], '#a8b8a8', 8, lo=[0, 1, 2], cap=False, layer='toon', role='a', skin='stone', tone=1.04, soft_lo=18)
    chisel(T, [(0, 0.76, 0, 0.34), (0, 1.06, 0, 0.335), (0, 1.12, 0, 0.25)], 8, '#a8b8a8', 'a', seed=6, jag=0.04, turn=0.2)
    for a, h, w in ((2.9, 0.28, 0.15), (3.9, 0.24, 0.14), (0.6, 0.20, 0.15), (1.7, 0.12, 0.13)): c, q = math.cos(a) * 0.20, math.sin(a) * 0.20; chisel(T, [(c, 1.02, q, w), (c * 1.1, 1.08 + h * 0.6, q * 1.1, w * 0.72), (c * 1.25, 1.10 + h, q * 1.25, 0.004)], 4, '#a8b8a8', 'a', seed=int(a * 10), jag=0.06)
    crag(T, (0.50, 0.16, 0.20), (0.26, 0.23, 0.25), '#a8b8a8', 22, 'a', 4); crag(T, (0.30, 0.09, 0.55), 0.14, '#a8b8a8', 12, 'a', 8)
# A built wall's stones stand cell to cell: crooked in height only, or they would run into the next cell's.
FLUSH = (0, 0.022, 0)
def course(T, y0, y1, w, d, cuts, role, col, skip='', crook=0.022, tone=1.0, vary=0.10, seed=1, cz=0.0, slip=0.02):
    """A course of squared stones across x, each the wall's whole depth; `cuts`: their joints, 0..1."""
    rn = _rng(seed); q = [0, *cuts, 1]
    for a, b in zip(q, q[1:]):
        g = 0.012; o = rn.uniform(-slip, slip); stone(T, (-w / 2 + w * (a + b) / 2, (y0 + y1) / 2, cz + o), (w * (b - a) - g, y1 - y0 - g * 0.5, d - max(slip, 0.004) + o), col, crook=crook, r=0.05, role=role, skip='y' + skip, tone=tone * rn.uniform(1 - vary, 1 + vary))
@thing('wallBlock', 220, a='#565060', b='#6e6878')
def _(T):
    course(T, -0.02, 0.86, 1.5, 1.5, (0.56,), 'a', '#565060', seed=3, crook=0.045); course(T, 0.84, 1.60, 1.46, 1.44, (0.36,), 'a', '#565060', seed=5, crook=0.05, tone=1.06)
    stone(T, (0.22, 1.80, -0.10), (0.74, 0.46, 0.72), '#6e6878', ry=12, role='b', crook=0.08, skip='y'); crag(T, (-0.44, 1.64, 0.34), (0.24, 0.17, 0.22), '#6e6878', 14, 'b', 4)
@thing('wallTall', 232, a='#4e4858', b='#726c7c')
def _(T):
    for i, c in enumerate(((0.5,), (0.28,), (0.62,))): course(T, -0.02 + i * 0.77, 0.75 + i * 0.77, 1.5, (1.5, 1.465, 1.482)[i], c, 'a', '#4e4858', seed=i + 2, crook=FLUSH, slip=0)
    course(T, 2.27, 2.49, 1.5, 1.5, (0.45,), 'b', '#726c7c', seed=8, crook=0.0, slip=0); stone(T, (-0.36, 2.67, 0), (0.50, 0.40, 1.0), '#4e4858', role='a', crook=0.03, skip='y'); stone(T, (0.44, 2.63, 0), (0.42, 0.32, 1.0), '#4e4858', role='a', crook=0.05, skip='y', tone=1.06)
@thing('wallLow', 128, a='#4e4858', b='#726c7c')
def _(T): course(T, -0.02, 0.80, 1.5, 1.48, (0.54,), 'a', '#4e4858', seed=4, crook=FLUSH, slip=0); course(T, 0.78, 0.98, 1.5, 1.5, (0.36,), 'b', '#726c7c', seed=6, crook=0.0, slip=0)
def ruin_(T, rows, top, h):
    for i, (y0, y1, x0, x1, cuts) in enumerate(rows):
        with T.at((x0 + x1) / 2, 0, 0): course(T, y0, y1, x1 - x0, 1.3 - 0.03 * i, cuts, 'b', '#b8c8b8', seed=i + 5, crook=0.05, vary=0.14)
    if top: stone(T, top[:3], top[3:], '#6e8e88', ry=6, rz=6, role='a', crook=0.09)
    crag(T, (0.50, 0.14, 0.48), (0.30, 0.24, 0.28), '#b8c8b8', 16, 'b', int(h * 10)); crag(T, (-0.52, 0.08, 0.66), 0.13, '#6e8e88', 12, 'a', 3)
@thing('ruinTall', 204, a='#6e8e88', b='#b8c8b8')
def _(T): ruin_(T, ((-0.02, 0.76, -0.75, 0.75, (0.45,)), (0.75, 1.50, -0.74, 0.70, (0.62,)), (1.49, 2.18, -0.73, 0.40, (0.5,))), (-0.24, 2.34, 0.05, 0.84, 0.36, 0.95), 2.2)
@thing('ruinHalf', 204, a='#6e8e88', b='#b8c8b8')
def _(T): ruin_(T, ((-0.02, 0.72, -0.75, 0.75, (0.55,)), (0.71, 1.38, -0.74, 0.48, (0.5,))), (-0.20, 1.55, 0.05, 0.86, 0.36, 0.95), 1.4)
@thing('ruinLow', 204, a='#6e8e88', b='#b8c8b8')
def _(T): ruin_(T, ((-0.02, 0.60, -0.75, 0.75, (0.42, 0.74)),), (-0.22, 0.76, 0.05, 0.84, 0.34, 0.92), 0.6)
@thing('browStone', 200, a='#8c969a', b='#b4bec2')
def _(T): crag(T, (0, 0.06, 0), (0.47, 0.27, 0.36), '#b4bec2', 26, 'b', 7); crag(T, (0.27, 0.03, 0.13), 0.20, '#8c969a', 14, 'a', 13)
@thing('kerb', 200, a='#8c969a', b='#b4bec2')
def _(T): crag(T, (0, 0.10, 0), (0.32, 0.28, 0.31), '#b4bec2', 24, 'b', 31); crag(T, (0.19, 0.05, 0.13), 0.19, '#8c969a', 14, 'a', 37)
@thing('coping', 250, a='#4e4858', b='#726c7c')
def _(T):
    # (Neighbours along an edge run into each other: each stone turned a little of its own, so no two fronts are in one plane.)
    for x, ry, w, y, t in ((-0.50, -7, 0.50, 0.055, 0.94), (0.0, 1, 0.48, 0.07, 1.05), (0.50, 8, 0.50, 0.045, 0.99)): stone(T, (x, y, 0.02 * (x == 0)), (w, 0.20, 0.42), '#726c7c', ry=ry, role='b', crook=0.014, tone=t, skip='y')
    for x, ry, t in ((-0.37, -6, 1.0), (0.37, 9, 0.9)): stone(T, (x, -0.265, 0.08), (0.74, 0.46, 0.30), '#4e4858', ry=ry, role='a', crook=0.014, tone=t, skip='yY')
@thing('tread', 250, a='#4e4858', b='#726c7c')
def _(T): course(T, -0.27, 0.07, 1.5, 0.74, (0.58,), 'b', '#726c7c', seed=2, crook=0.012); bar(T, (-0.76, 0.065, 0.34), (0.76, 0.065, 0.34), 0.10, 0.11, '#4e4858', role='a', skin='stone', crook=0.006, layer='toon', skip='y')
@thing('caveWall', 398, a='#4a4458', b='#5e586e', c='#3c3848')
def _(T):
    chisel(T, [(0, -0.05, 0, 0.90), (0.06, 0.8, 0.03, 0.70), (-0.04, 1.7, 0, 0.60), (0.03, 2.45, 0.02, 0.46)], 8, '#4a4458', 'a', seed=3, jag=0.13, cap=False); crag(T, (0.08, 2.50, 0.04), (0.60, 0.52, 0.58), '#5e586e', 34, 'b', 11)
    chisel(T, [(-0.62, -0.05, 0.20, 0.50), (-0.66, 0.75, 0.22, 0.34), (-0.60, 1.5, 0.20, 0.12)], 6, '#3c3848', 'c', seed=6, jag=0.13); crag(T, (0.58, 0.24, -0.20), 0.45, '#4a4458', 20, 'a', 14); crag(T, (0.40, 0.16, 0.66), (0.28, 0.24, 0.26), '#5e586e', 16, 'b', 5)
@thing('brazierStone', 310, a='#3a2a34', b='#ff6a2a')
def _(T):
    turned_(T, [(-0.02, 0.30), (0.10, 0.30), (0.16, 0.20)], '#3a2a34', 6, cap=False, layer='toon', role='a', skin='stone', soft_lo=16); turned_(T, [(0.14, 0.20), (0.70, 0.17)], '#3a2a34', 6, cap=False, layer='toon', role='a', skin='stone', tone=1.1, soft_lo=16)
    turned_(T, [(0.60, 0.17), (0.72, 0.32), (0.94, 0.43), (0.98, 0.44), (1.01, 0.36), (0.92, 0.33), (0.98, 0.05)], '#3a2a34', 8, lo=[0, 1, 3, 4, 6], cap=True, layer='toon', role='a', skin='stone', tone=1.15, capcol='#5a2416', caprole='fixed', soft_lo=20)
    for i, (x, z, h, r) in enumerate(((0, 0, 0.74, 0.19), (0.16, 0.06, 0.46, 0.12), (-0.15, 0.08, 0.52, 0.12), (0.02, -0.16, 0.42, 0.11))): chisel(T, [(x, 0.90, z, r * 0.6), (x * 1.1, 0.90 + h * 0.30, z, r), (x * 0.9 + 0.02, 0.90 + h * 0.62, z, r * 0.55), (x * 0.8 - 0.02, 0.90 + h, z, 0.004)], 5 if i == 0 else 4, '#ff6a2a', 'b', 'glow', seed=i, chips=0, jag=0.06, vary=0.05, tone=lambda P, N: 1.25 - 0.45 * (P[:, 1] - 0.9))
    flame(T, (0, 0.92, 0.07), 0.44, 0.10, 5, 4)
