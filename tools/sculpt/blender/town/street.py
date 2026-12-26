"""What stands in a town's streets (roadmap #310), piece by piece after the sheets in art-3d/town/concepts. Measures are the drawn props' (townProps.ts)."""
OAK, OAK_D, OAK_L, IRON, IRON_L, ROPE = '#8c5c34', '#67432b', '#a97845', '#454049', '#6d6a7a', '#d9c08a'
STONE, STONE_L, WATER, WATER_D = '#a39888', '#b9ad9a', '#58bfe6', '#2a5f86'

# ─── What several of them share ─────────────────────────────────────

def ring_stones(T, y0, y1, R, n, col, thick=0.16, phase=0.0, layer='toon', role='fixed', top=True, crook=0.012, soft_lo=18, vary=0.14, lean=0.0, inner=None, arc=(0, 1)):
    """A course of n stones round Y. High: each its own stone. Low: one face a stone (and its top), each in its own tone."""
    rn = _rng(T.next()); P, F, tn = [], [], []; LP, LF = [], []
    k0, k1 = int(arc[0] * n), int(arc[1] * n)
    ang = [2 * math.pi * (k + phase + rn.uniform(-0.10, 0.10)) / n for k in range(n)]; ang.append(ang[0] + 2 * math.pi)
    off = rn.uniform(-crook, crook, n + 1); off[n] = off[0]; ri = inner if inner is not None else R - thick
    for k in range(k0, k1):
        a, b = ang[k], ang[k + 1]; h = ((R - ri) / 2, (y1 - y0) / 2, 0.5)
        q, f = _box_hi((0.5, 0.5, 0.5), 0.10, [max(2, int(5 * DENS[0])), max(2, int(4 * DENS[0])), max(1, int(2 * DENS[0]))])
        s = rn.uniform(-crook, crook); u = q[:, 0] * 0.965 + 0.5; v = q[:, 1] * 0.97 + 0.5; w = q[:, 2] + 0.5
        aa = a + (b - a) * u; rr = ri + (R + s - ri) * w - lean * v; bulge = 0.012 * np.sin(math.pi * np.clip(u, 0, 1)) * w
        X = np.stack([(rr + bulge) * np.sin(aa), y0 + (y1 - y0) * v, (rr + bulge) * np.cos(aa)], axis=1)
        X += (noise3(X, 0.07, k) * 0.006 * w)[:, None] * np.stack([np.sin(aa), 0 * aa, np.cos(aa)], axis=1)
        m = len(P) and sum(len(p) for p in P); f = _outw(X, f); P.append(X); F += [tuple(i + m for i in t) for t in f]
        tn.append(np.full(len(X), rn.uniform(1 - vary, 1 + vary * 0.7)) * (1 + 0.06 * noise3(X, 0.12, k + 5)))
    m = k1 - k0
    for k in range(k0, k1 + 1):
        a, o = ang[k], R + off[k] * 0.6 + 0.010
        for r, y in ((o, y0), (o - lean, y1), (ri, y1)): LP.append((r * math.sin(a), y, r * math.cos(a)))
    for k in range(m):
        a, b = k * 3, (k + 1) * 3
        LF.append((a, b, b + 1, a + 1))
        if top: LF.append((a + 1, b + 1, b + 2, a + 2))
    LP = np.array(LP)
    if k1 - k0 == n: LF = [tuple(i % (3 * n) for i in f) for f in LF]; LP = LP[:3 * n]
    # One face, one stone: no corner is shared with the next, whose stone has another tone.
    Q, G = [], []
    for f in LF: G.append(tuple(range(len(Q), len(Q) + 4))); Q += [LP[i] for i in f]
    T.add((np.concatenate(P), F, np.concatenate(tn)), (np.array(Q), G), col, layer, role, 34, soft_lo)

def _outw(P, F):
    c = P.mean(0); return F if np.einsum('ij,ij->i', P[_tris(F)[:, 0]] - c, np.cross(P[_tris(F)[:, 1]] - P[_tris(F)[:, 0]], P[_tris(F)[:, 2]] - P[_tris(F)[:, 0]])).sum() >= 0 else [f[::-1] for f in F]

def shingles(T, w, L, rows, per, col, t=0.035, layer='toon', role='fixed', vary=0.16, over=0.03, under=True, butt=True, seed=None, lift=0.0):
    """A slope of shingles: x across from -w/2 to w/2, down along +z for L metres, in the plane y = 0 (turn it with T.at). High: every
    shingle by itself. Low: a face and a front edge each, their lower ends not in one line."""
    rn = _rng(seed if seed is not None else T.next()); P, F, tn, Q, G = [], [], [], [], []; m = 0; step = L / rows
    for r in range(rows):
        cuts = np.linspace(-w / 2, w / 2, per + 1); cuts[1:-1] += (0.5 if r % 2 else 0) * w / per * 0.5 + rn.uniform(-0.10, 0.10, per - 1) * w / per
        for k in range(per):
            x0, x1 = cuts[k], cuts[k + 1]; z0, z1 = r * step - (0.04 if r else 0), (r + 1) * step + rn.uniform(0.2, 1.0) * over
            y0, y1 = lift + t * 0.35, lift + t * rn.uniform(1.25, 1.6); tw = rn.uniform(-0.006, 0.006)
            q, f = _box_hi((0.5, 0.5, 0.5), 0.09, [max(2, int(4 * DENS[0])), 1, max(2, int(5 * DENS[0]))]); u, v, s = q[:, 0] * 0.96 + 0.5, q[:, 1] + 0.5, q[:, 2] + 0.5
            top = y0 + (y1 - y0) * s + tw * (u - 0.5) * 2 + 0.010 * np.sin(math.pi * np.clip(u, 0, 1)) * s
            z = z0 + (z1 - z0) * s - 0.020 * (2 * u - 1) ** 2 * s
            X = np.stack([x0 + (x1 - x0) * u, top - t * (1 - v) * (0.25 + 0.75 * s), z], axis=1)
            X[:, 1] -= 0.004 * (np.abs(noise3(X * (1, 0, 0.2), 0.035, k + r * 9)) < 0.16) * v
            f = _outw(X, f); P.append(X); F += [tuple(i + m for i in g) for g in f]; m += len(X)
            tn.append(np.full(len(X), rn.uniform(1 - vary, 1 + vary * 0.8)) * (0.84 + 0.22 * s))
            b = len(Q); Q += [(x0, y0 + 0.004, z0), (x1, y0 + 0.004, z0), (x1, y1 + 0.004 + tw, z1 - 0.008), (x0, y1 + 0.004 - tw, z1 - 0.008)]; G.append((b, b + 3, b + 2, b + 1))
            if butt: b = len(Q); Q += [(x0, y1 + 0.004 - tw, z1 - 0.008), (x1, y1 + 0.004 + tw, z1 - 0.008), (x1, y1 - t, z1 - 0.012), (x0, y1 - t, z1 - 0.012)]; G.append((b, b + 3, b + 2, b + 1))
    if under: b = len(Q); Q += [(-w / 2, lift, 0), (w / 2, lift, 0), (w / 2, lift, L), (-w / 2, lift, L)]; G.append((b, b + 1, b + 2, b + 3))
    hi = [np.concatenate(P), F, np.concatenate(tn)]
    if under:
        n = len(hi[0]); hi[0] = np.concatenate([hi[0], [(-w / 2, lift, 0), (w / 2, lift, 0), (w / 2, lift, L), (-w / 2, lift, L)]]); hi[1] = F + [(n, n + 1, n + 2, n + 3)]; hi[2] = np.concatenate([hi[2], np.full(4, 0.55)])
    T.add(tuple(hi), (np.array(Q), G), col, layer, role, 34, 20)

def disc_(T, y, r, col, n=8, layer='flat', role='fixed', phase=0.5, c=(0, 0, 0), tone=1.0):
    """A flat round face that looks up (water, coals)."""
    return _disc(T, y, r, col, n, layer, role, phase, c, tone)
def _disc(T, y, r, col, n, layer, role, phase, c, tone):
    def d(m, rings):
        a = 2 * math.pi * (np.arange(m) + phase) / m; P = [np.array([[0, y, 0]])]; F = []
        for j in range(1, rings + 1): P.append(np.stack([r * j / rings * np.cos(a), np.full(m, y), r * j / rings * np.sin(a)], axis=1))
        for k in range(m):
            F.append((0, 1 + (k + 1) % m, 1 + k))
            for j in range(rings - 1): p, q = 1 + j * m, 1 + (j + 1) * m; F += [(p + k, p + (k + 1) % m, q + (k + 1) % m, q + k)]
        P = np.concatenate(P) + np.array(c); return P, _facing(P, F, (0, 1, 0))
    H = d(24, 6); L = d(n, 1)[0][1:]
    T.add(H, (L, _facing(L, [(0, i, i + 1) for i in range(1, n - 1)], (0, 1, 0))), col, layer, role, 40, 40, tone)

def studs_(T, y, R, n, r=0.014, col=IRON_L, phase=0.0):
    """Rivets round a hoop: the high poly's only."""
    for k in range(n):
        a = 2 * math.pi * (k + phase) / n; T.add(_ball_mesh((R * math.cos(a), y, R * math.sin(a)), r), None, col)
def stud(T, *cs, r=0.016, col=IRON_L):
    for c in cs: T.add(_ball_mesh(c, r), None, col)
def _ball_mesh(c, r):
    t = Thing(); orb(t, c, r, '#ffffff', 8); return t.pieces[0]['hi']

def barrel_(T, s=1.0, n=8, water=False, col='#96602f', lid='#8a5830'):
    R = [(0, 0.225), (0.10, 0.262), (0.32, 0.290), (0.54, 0.262), (0.64, 0.235), (0.64, 0.198), (0.600, 0.198)]
    turned_(T, [(y * s, r * s) for y, r in R], col, n, lo=[0, 2, 4, 5, 6], staves=n, phase=0.0, capcol=WATER if water else lid, layer='toon', soft_lo=24)
    for y, r in ((0.135, 0.268), (0.505, 0.268)):
        hoop_(T, y * s, r * s, 0.074 * s, IRON, 0.018 * s, n, phase=0.0, tone=1.1); studs_(T, y * s, (r + 0.020) * s, n, 0.013 * s, phase=0.5)

def crate_(T, s=0.5, col='#a06e3e', edge='#87582f', layer='toon'):
    """A box of s: boards let in between a frame of battens, a brace across each side."""
    h = s / 2; b = s * 0.17; o = s * 0.03
    rn = _rng(T.next())
    for ry in (0, 90, 180, 270):
        with T.at(0, h, 0, ry=ry):
            for i in range(4):
                x = -h + s * (i + 0.5) / 4
                bar(T, (x, -h + 0.01, h - 0.022), (x, h - 0.01, h - 0.022), s / 4 * 0.96, 0.03, col, (0, 0, 1), r=0.010, crook=0.002, layer=layer, tone=rn.uniform(0.74, 1.0), low=False, deep=0.004, dens=0.7)
            # The low one's boards: one sunk face in the paint of the four.
            bar(T, (-h, 0, h - 0.020), (h, 0, h - 0.020), s, 0.03, col, (0, 0, 1), r=0.004, crook=0.0, layer=layer, tone=0.80, skip='xXyzZ', skin=None, dens=0.3)
            for y in (-1, 1): bar(T, (-h - o, y * (h - b / 2), h - 0.002), (h + o, y * (h - b / 2), h - 0.002), b, 0.045, edge, (0, 0, 1), r=0.010, crook=0.004, layer=layer, skip='xXyz' if y > 0 else 'xXyZ', deep=0.004, tone=1.05)
            if ry in (0, 90): bar(T, (-h + b * 0.4, -h + b * 0.9, h - 0.008), (h - b * 0.4, h - b * 0.9, h - 0.008), b * 0.85, 0.030, edge, (0, 0, 1), r=0.008, crook=0.002, layer=layer, skip='xXyzZ', deep=0.004, tone=1.0)
            stud(T, *[(x * (h - b * 0.4), y * (h - b / 2), h + 0.020) for x in (-1, 1) for y in (-1, 1)], r=0.013)
    for i in range(4):
        x = -h + s * (i + 0.5) / 4
        bar(T, (x, s - 0.018, -h), (x, s - 0.018, h), s / 4 * 0.96, 0.03, col, (0, 1, 0), r=0.010, crook=0.002, layer=layer, tone=rn.uniform(0.92, 1.12), skip='xXyzZ', deep=0.004, dens=0.7)
    for z in (-1, 1):
        bar(T, (-h - o, s + 0.004, z * (h - b / 2 + o)), (h + o, s + 0.004, z * (h - b / 2 + o)), b, 0.044, edge, (0, 1, 0), r=0.010, crook=0.004, layer=layer, skip='yxX' + ('Z' if z < 0 else 'z'), deep=0.004, tone=1.1)
        bar(T, (z * (h - b / 2 + o), s + 0.000, -h), (z * (h - b / 2 + o), s + 0.000, h), b, 0.040, edge, (0, 1, 0), r=0.010, crook=0.004, layer=layer, skip='yxXzZ', deep=0.004, tone=1.0)

def apple(T, c, r=0.062, col='#d8342c', lo=12): orb(T, c, r, col, lo, tone=1.05, sy=0.92)

# ─── The things ───────────────────────────────────────────────────

@thing('barrel', 96)
def _(T): barrel_(T)

@thing('crate', 88)
def _(T): crate_(T, 0.5)

@thing('well', 130, a=STONE)
def _(T):
    for i, (y0, y1, R, ph) in enumerate(((0.0, 0.20, 0.775, 0.0), (0.19, 0.38, 0.745, 0.5), (0.37, 0.56, 0.725, 0.1))):
        ring_stones(T, y0, y1, R, 8, STONE, 0.2, ph, role='a', top=i < 2, inner=R - 0.09, lean=0.012, vary=0.34)
    ring_stones(T, 0.55, 0.71, 0.80, 8, STONE_L, role='a', phase=0.6, inner=0.55, vary=0.26, lean=0.02)
    disc_(T, 0.60, 0.60, '#3f93bd', 8)
@thing('wellRoof', 120, a='#c9503c')
def _(T):
    for s in (-1, 1):
        bar(T, (s * 0.70, 0.50, 0), (s * 0.63, 1.92, 0), 0.15, 0.15, OAK_D, (0, 0, 1), r=0.022, skip='xX', layer='toon', deep=0.007, tone=1.1)
        for z in (-1, 1): bar(T, (s * 0.65, 1.56, z * 0.04), (s * 0.65, 1.86, z * 0.32), 0.07, 0.06, OAK_D, (s, 0, 0), low=False)
    turned_(T, [(-0.62, 0.075), (0.70, 0.075)], OAK, 5, M=LIE_X, c=(0, 1.36, 0), cap=False, layer='flat')
    hoop_(T, 0, 0.080, 0.20, ROPE, 0.022, 5, M=LIE_X, c=(0.0, 1.36, 0))
    bent_rod(T, [(0.72, 1.36, 0), (0.86, 1.36, 0), (0.86, 1.16, 0.10), (0.98, 1.16, 0.10)], 0.026, IRON, 3, caps=False)
    bent_rod(T, [(0.02, 1.30, 0.06), (0.0, 1.00, 0.05)], 0.018, ROPE, 3, caps=False)
    with T.at(0, 0.80, 0.05): turned_(T, [(0, 0.110), (0.20, 0.150)], OAK, 6, staves=6, phase=0.0, capcol='#4b3020', soft_lo=30)
    for q in (0, 180):
        with T.at(0, 2.36, 0, ry=q):
            with T.at(0, 0, 0, rx=38): shingles(T, 1.98, 0.80, 3, 4, '#c9503c', role='a', butt=False, over=0.07, vary=0.24)
    for s in (-1, 1): bar(T, (0, 2.385, 0), (s * 1.06, 2.455, 0), 0.15, 0.10, OAK, r=0.02, crook=0.004, skip='yx', layer='toon', tone=1.08)

@thing('fountain', 170)
def _(T):
    S = '#b8ae9b'
    ring_stones(T, 0.0, 0.16, 1.98, 8, S, 0.3, 0.5, inner=1.80, vary=0.10, crook=0.02, lean=0.03)
    ring_stones(T, 0.14, 0.46, 1.86, 8, S, 0.3, 0.5, top=False, vary=0.10, crook=0.01)
    ring_stones(T, 0.44, 0.62, 1.95, 8, S, 0.3, 0.5, inner=1.60, vary=0.13, crook=0.015, lean=0.03)
    disc_(T, 0.49, 1.68, '#4db4de', 8, phase=0.0)
    R = [(0.45, 0.42), (0.60, 0.40), (0.70, 0.30), (1.42, 0.22), (1.48, 0.32), (1.60, 0.36)]
    turned_(T, R, S, 6, lo=[1, 3, 5], cap=False, skin='stone', layer='toon', phase=0.0)
    turned_(T, [(1.58, 0.34), (1.82, 0.78), (1.98, 0.80), (1.98, 0.66), (1.90, 0.64)], S, 8, lo=[0, 1, 2, 3], capcol='#6fcdee', skin='stone', layer='toon', phase=0.0, tone=1.04)
    turned_(T, [(1.90, 0.17), (2.26, 0.12), (2.30, 0.17), (2.40, 0.16)], S, 4, lo=[0, 1, 3], cap=True, skin='stone', layer='toon')
    orb(T, (0, 2.52, 0), 0.15, S, 16, layer='toon', tone=1.1)
@thing('fall', 8, on='air')
def _(T):
    """One stream from the bowl's rim (the bowl's middle is the origin, it falls along +z)."""
    def S(u, v):
        t = 1 - v; w = 0.075 * (1 + 0.45 * t) * (1 + 0.10 * np.sin(v * 9)); z = 0.70 + 0.30 * np.sqrt(np.clip(t * 1.1, 0, 1)) ; y = 1.985 - 1.46 * np.clip(t - 0.06, 0, 1) ** 1.5
        return np.stack([(u - 0.5) * 2 * w, y, z + 0.02 * np.cos((u - 0.5) * 3)], axis=1)
    cloth(T, S, '#a9e6fa', (8, 24), (1, 4), 0.02, both=False, uvtone=lambda u, v: 1.05 + 0.16 * (np.sin(u * 14 + v * 3) > 0.35) - 0.10 * (v < 0.2))

@thing('bench', 60)
def _(T):
    for i, z in enumerate((-0.10, 0.105)): bar(T, (-0.67, 0.262 + 0.004 * i, z), (0.67, 0.258, z), 0.20, 0.062, OAK_L, r=0.016, layer='toon', deep=0.006, tone=0.95 + 0.1 * i, skip='yz' if i else 'yZ'.replace('Z', ''))
    for s in (-1, 1):
        bar(T, (s * 0.50, 0.0, 0.13), (s * 0.50, 0.24, 0.10), 0.12, 0.09, OAK_D, (0, 0, 1), skip='xXy', deep=0.006)
        bar(T, (s * 0.50, 0.0, -0.17), (s * 0.50, 0.76, -0.235), 0.11, 0.08, OAK_D, (0, 0, 1), skip='x', deep=0.006, layer='toon')
    bar(T, (-0.70, 0.60, -0.165), (0.70, 0.605, -0.165), 0.21, 0.055, OAK_L, (0, 0.1, 1), r=0.018, layer='toon', deep=0.006, crook=0.02)

@thing('lamp', 108)
def _(T):
    turned_(T, [(0, 0.165), (0.07, 0.165), (0.10, 0.115), (0.26, 0.075)], '#6d6670', 6, lo=[0, 1, 2, 3], cap=False, skin='stone', layer='toon')
    turned_(T, [(0.24, 0.052), (2.16, 0.040)], IRON, 4, cap=True, skin=None, layer='toon', phase=0.5)
    turned_(T, [(1.50, 0.050), (1.515, 0.075), (1.60, 0.068), (1.62, 0.050)], IRON_L, 4, lo=[1, 2], cap=False, skin=None, phase=0.5)
    bent_rod(T, [(0, 2.05, 0, 0.026), (0.17, 2.20, 0, 0.024), (0.33, 2.16, 0, 0.018)], 0.024, IRON, 4, caps=False)
@thing('lantern', 60, on='air', a='#ffd27a')
def _(T):
    """A lantern hung at its top (0, 0, 0): on the street's lamp and by the doors."""
    turned_(T, [(-0.31, 0.085), (-0.10, 0.105)], '#ffd27a', 4, cap=False, layer='glow', role='a', skin=None, phase=0.5)
    turned_(T, [(-0.36, 0.110), (-0.345, 0.125), (-0.30, 0.118)], IRON, 4, lo=[0, 2], cap=True, skin=None, phase=0.5)
    turned_(T, [(-0.115, 0.150), (-0.085, 0.150), (-0.01, 0.040)], IRON, 4, lo=[0, 1, 2], cap=True, foot=False, skin=None, layer='toon', phase=0.5)
    for k in range(4):
        a = math.pi / 2 * k + math.pi / 4; c, s = math.cos(a), math.sin(a)
        bar(T, (c * 0.115, -0.33, s * 0.115), (c * 0.128, -0.10, s * 0.128), 0.026, 0.026, IRON, (c, 0, s), skin=None, r=0.006, crook=0, skip='xXy')

@thing('trough', 101)
def _(T):
    for i in range(2):
        y = 0.145 + i * 0.235; z = 0.300 + i * 0.030; l = 0.60 + i * 0.035
        for q in (1, -1): bar(T, (-l * q, y, z * q), (l * q, y + 0.01 * i, z * q), 0.245, 0.075, OAK, (0, 0.12 * -1, q), layer='toon', deep=0.007, skip='zxXY'.replace('Y', '') if i == 0 else 'z', r=0.02, crook=0.016, tone=(0.86, 1.08)[i] * (1 if q > 0 else 0.95))
    for s in (-1, 1): bar(T, (s * 0.565, 0.26, -0.29), (s * 0.565, 0.26, 0.29), 0.44, 0.075, OAK_D, (s, 0.1, 0), layer='toon', deep=0.007, skip='xXz' if s > 0 else 'xXZ', r=0.02, tone=1.1)
    box(T, -0.54, 0.33, -0.29, 0.54, 0.41, 0.29, '#4aa9d6', skin=None, r=0.004, crook=0, skip='xXyzZ')
    for x in (-0.40, 0.40):
        for q in (1, -1): bar(T, (x, 0.0, 0.352 * q), (x, 0.545, 0.392 * q), 0.085, 0.028, IRON, (0, 0, q), skin=None, r=0.008, crook=0.0, skip='x' if q > 0 else 'xzZ', tone=1.1, low=q > 0)
        stud(T, *[(x, y, 0.372 + y * 0.072) for y in (0.10, 0.28, 0.46)])
    with T.at(0.86, 0, 0.12): turned_(T, [(0, 0.120), (0.27, 0.160)], OAK_L, 7, staves=7, phase=0.0, capcol='#4aa9d6', layer='toon'); hoop_(T, 0.17, 0.146, 0.045, IRON, 0.012, 7, phase=0.0)

@thing('grindstone', 130)
def _(T):
    for s in (-1, 1):
        for z in (-1, 1): bar(T, (s * 0.26, 0, z * 0.36), (s * 0.19, 0.50, z * 0.27), 0.10, 0.09, OAK_D, (s, 0, 0), skip='xX', layer='toon', deep=0.005, tone=1.05)
        bar(T, (s * 0.19, 0.50, -0.42), (s * 0.19, 0.50, 0.42), 0.10, 0.10, OAK, layer='toon', crook=0.008, skip='y', tone=1.05)
        box(T, s * 0.19 - 0.05, 0.54, -0.07, s * 0.19 + 0.05, 0.64, 0.07, OAK_D, low=False)
    for z in (-1, 1): bar(T, (-0.26, 0.20, z * 0.32), (0.26, 0.20, z * 0.32), 0.06, 0.05, OAK_D, low=False)
    turned_(T, [(-0.075, 0.27), (-0.055, 0.31), (0.055, 0.31), (0.075, 0.27)], '#b5ada0', 9, lo=[0, 3], cap=True, foot=True, M=LIE_X, c=(0, 0.60, 0), skin='stone', layer='toon', wob=0.02)
    bent_rod(T, [(-0.26, 0.60, 0), (0.34, 0.60, 0), (0.34, 0.44, 0.10), (0.44, 0.44, 0.10)], 0.028, IRON, 3, caps=False)

# ─── Small shapes ────────────────────────────────────────────────────

def plank_top(T, y, r, t, n, planks, col, c=(0, 0), layer='toon', seed=None, crook=0.0):
    """A round (n-cornered) top of boards, y its upper face: high the boards with their gaps, low one face a board and the rim."""
    rn = _rng(seed or T.next()); fit = 1 / math.cos(math.pi / n) ** 0.5
    ang = 2 * math.pi * (np.arange(n) + 0.5) / n; X, Z = r * fit * np.cos(ang), r * fit * np.sin(ang)
    def ext(x):                                                # how far the corners' outline reaches in z at x
        zs = [Z[i] + (Z[(i + 1) % n] - Z[i]) * (x - X[i]) / (X[(i + 1) % n] - X[i]) for i in range(n) if abs(X[(i + 1) % n] - X[i]) > 1e-6 and min(X[i], X[(i + 1) % n]) - 1e-6 <= x <= max(X[i], X[(i + 1) % n]) + 1e-6]
        return (max(zs) if zs else 0.0)
    xs = sorted(set(np.round(X, 5))); cuts = [xs[0], xs[-1]]; inner = [q for q in xs[1:-1]]
    if planks == 4 and 0.0 not in np.round(inner, 3): inner.append(0.0)
    if planks == 2: inner = [0.0]
    cuts = sorted(set(cuts + inner)); P, F, tn, LP, LF = [], [], [], [], []
    for i in range(len(cuts) - 1):
        a, b = cuts[i], cuts[i + 1]; m = len(P); nu, nv = 5, 14; q = rn.uniform(0.82, 1.12)
        for u in np.linspace(0, 1, nu + 1):
            for v in np.linspace(-1, 1, nv + 1):
                x = a + (b - a) * u; e = max(ext(x), 1e-3) * (0.99 + 0.02 * math.sin(i * 9)); g = max(0, abs(2 * u - 1) - 0.8) / 0.2
                w = 0.35 + 0.65 * (abs(math.sin((x * 60 + 0.5 * math.sin(v * e * 14 + i)))) > 0.25)
                P.append((x, y - 0.010 * g - 0.008 * max(0, abs(v) - 0.93) / 0.07, v * e)); tn.append(q * (1 - 0.45 * g) * (0.90 + 0.10 * w))
        for u in range(nu):
            for v in range(nv): k = m + u * (nv + 1) + v; F.append((k, k + 1, k + nv + 2, k + nv + 1))
        m = len(LP); LP += [(a, y, -ext(a)), (a, y, ext(a)), (b, y, ext(b)), (b, y, -ext(b))]; LF.append((m, m + 1, m + 2, m + 3))
    o = np.array([c[0], 0, c[1]]); P, LP = np.array(P), np.array(LP)
    T.add((P + o, _facing(P, F, (0, 1, 0)), np.array(tn)), (LP + o, _facing(LP, LF, (0, 1, 0))), col, layer, 'fixed', 40, 20)
    turned_(T, [(y - t, r * 0.97), (y - 0.006, r)], col, n, cap=False, c=(c[0], 0, c[1]), layer=layer, tone=0.92, soft_lo=20)

def slab(T, poly, z, t, col, layer='flat', role='fixed', back=True, tone=1.0, r=0.008, seed=1, skin='wood', edges=True, hi=500):
    """A flat piece cut to an outline (x, y), its front face at z, t thick: a sign, an arrow, a blade."""
    A = np.array(poly, float)
    if np.sum(A[:, 0] * np.roll(A[:, 1], -1) - np.roll(A[:, 0], -1) * A[:, 1]) < 0: A = A[::-1]
    n = len(A); c = A.mean(0); fr = [(0, i, i + 1) for i in range(1, n - 1)]
    def three(q): return np.concatenate([np.c_[q, np.full(n, z)], np.c_[q, np.full(n, z - t)]])
    L = three(A); F = _ears(A)
    G = list(F) + ([tuple(n + i for i in f[::-1]) for f in F] if back else []) + ([(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)] if edges else [])
    # High: the same, its rim eased and its faces cut fine enough to carry the grain.
    k = max(2, int(3 * DENS[0])); B = np.concatenate([A + (np.roll(A, -1, 0) - A) * (j / k) for j in range(k)], axis=1).reshape(-1, 2); m = len(B)
    ins = c + (B - c) * 0.94; rings = [c + (B - c) * q for q in (0.94, 0.7, 0.45, 0.2)]
    P = [np.c_[B, np.full(m, z - t / 2)], np.c_[c + (B - c) * 0.99, np.full(m, z - t * 0.12)]] + [np.c_[q, np.full(m, z)] for q in rings]; H = []
    for j in range(len(P) - 1): H += [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for i in range(m)]
    last = (len(P) - 1) * m; H += [(last, last + i, last + i + 1) for i in range(1, m - 1)]; P = np.concatenate(P); u = len(P)
    P = np.concatenate([P, P * (1, 1, -1) + (0, 0, 2 * z - t)]); H = H + [tuple(u + i for i in f[::-1]) for f in H]
    tn = 1 + (0.16 * (np.abs(noise3(P * (0.25, 1, 1), 0.04, seed)) - 0.35) if skin == 'wood' else 0 * P[:, 0])
    return T.add((P, H, tn), (L, G), col, layer, role, 34, 28, tone)
def _ears(A):
    idx, out = list(range(len(A))), []
    cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    while len(idx) > 3:
        for k in range(len(idx)):
            i, j, l = idx[k - 1], idx[k], idx[(k + 1) % len(idx)]
            if cr(A[i], A[j], A[l]) <= 1e-12: continue
            if any(cr(A[i], A[j], A[q]) >= 0 and cr(A[j], A[l], A[q]) >= 0 and cr(A[l], A[i], A[q]) >= 0 for q in idx if q not in (i, j, l)): continue
            out.append((i, j, l)); idx.pop(k); break
        else: idx.pop()
    return out + [tuple(idx)]

def flame(T, c, h, r, seed=1, n=4):
    """A tongue of fire: yellow at its foot, red at its tip, leaning a little. It glows."""
    rn = _rng(seed); a = rn.uniform(0, 6.28); lean = np.array([math.cos(a), 0, math.sin(a)]) * h * 0.14
    rows = [(0.0, 0.55), (0.28, 1.0), (0.62, 0.55), (1.0, 0.03)]
    def mk(m, ys):
        P, F = [], []
        for y in ys:
            q = np.interp(y, [k for k, _ in rows], [w for _, w in rows]) * r; t = 2 * math.pi * (np.arange(m) + 0.5) / m + y * 1.2
            P.append(np.array(c) + np.stack([q * np.cos(t), np.full(m, y * h), q * np.sin(t)], axis=1) + lean * math.sin(y * 4) )
        for j in range(len(ys) - 1): F += [(j * m + i, (j + 1) * m + i, (j + 1) * m + (i + 1) % m, j * m + (i + 1) % m) for i in range(m)]
        return np.concatenate(P), F
    y0 = c[1]
    def col(P, N):
        t = np.clip((P[:, 1] - y0) / h, 0, 1); stops = [(0, (255, 226, 96)), (0.35, (255, 178, 44)), (0.75, (255, 112, 32)), (1, (226, 60, 28))]
        C = np.stack([np.interp(t, [a for a, _ in stops], [b[i] for _, b in stops]) for i in range(3)], axis=1); return ['#%02x%02x%02x' % tuple(int(x) for x in q) for q in C]
    H = mk(12, np.linspace(0, 1, 12)); L = mk(n, [0, 0.28, 0.62, 1.0]); L = (L[0], [f for f in L[1]])
    T.add(H, L, col, 'glow', 'fixed', 60, 60)

def blade(T, a, b, w, t, col='#c3cddd', tip=0.18):
    """A sword's blade from a up to its tip b: four faces that meet in a ridge."""
    a, b = np.array(a, float), np.array(b, float); Y = _u(b - a); L = np.linalg.norm(b - a); X = np.array([1.0, 0, 0]) if abs(Y[2]) > 0.99 else _u(np.cross(Y, (0, 0, 1.0))); Z = np.cross(X, Y)
    def pt(x, y, z): return a + X * x + Y * y + Z * z
    k = L * (1 - tip); LP = np.array([pt(-w / 2, 0, 0), pt(0, 0, t / 2), pt(w / 2, 0, 0), pt(0, 0, -t / 2), pt(-w * 0.42, k, 0), pt(0, k, t / 2), pt(w * 0.42, k, 0), pt(0, k, -t / 2), b])
    F = [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(4 + i, 4 + (i + 1) % 4, 8) for i in range(4)]
    F = _outward(LP - LP.mean(0), F)
    # (Two halves in two tones: the light runs along the ridge.)
    T.add((LP, F, np.array([0.92, 1.2, 0.92, 1.2, 0.95, 1.22, 0.95, 1.22, 1.25])), (LP, F), col, 'flat', 'fixed', 10, 10)

def fold(u, n, d): return d * np.sin(u * math.pi * 2 * n)

# ─── Stall, board, sign, table ─────────────────────────────────────────

STALL_W = 2.4
@thing('stall', 200, a='#3f7fd6')
def _(T):
    """2.4 m wide; the game stretches it to the plot. Role a: its cloth."""
    w = STALL_W
    for i in range(4): x = -w / 2 + w * (i + 0.5) / 4; bar(T, (x, 0.0, 0.30), (x, 0.80, 0.30), w / 4 * 0.985, 0.05, OAK_D, (0, 0, 1), layer='flat', r=0.012, crook=0.004, skip='xXyzZ', tone=(0.92, 1.12, 0.86, 1.04)[i])
    for s in (-1, 1): bar(T, (s * (w / 2 - 0.02), 0.40, 0.30), (s * (w / 2 - 0.02), 0.40, -0.34), 0.80, 0.05, OAK_D, (s, 0, 0), r=0.01, crook=0.003, skip='xXyzZ', layer='flat', tone=0.9)
    for i, z in enumerate((-0.19, 0.20)): bar(T, (-w / 2 - 0.10, 0.845, z), (w / 2 + 0.10, 0.850 + 0.004 * i, z), 0.374, 0.075, OAK_L, layer='toon', r=0.02, crook=0.010, skip='yz' if i else 'yZ', tone=0.94 + 0.12 * i)
    for s in (-1, 1):
        bar(T, (s * w / 2, 0.86, 0.32), (s * w / 2, 1.86, 0.33), 0.11, 0.11, OAK, (0, 0, 1), layer='toon', skip='xX', deep=0.006)
        bar(T, (s * w / 2, 0.0, -0.36), (s * w / 2, 2.22, -0.36), 0.11, 0.11, OAK, (0, 0, 1), layer='toon', skip='x', deep=0.006)
        bar(T, (s * (w / 2), 0.0, 0.31), (s * (w / 2), 0.82, 0.31), 0.13, 0.12, OAK, (0, 0, 1), layer='toon', skip='xXy', deep=0.006, tone=1.05)
    bar(T, (-w / 2 - 0.14, 1.84, 0.36), (w / 2 + 0.14, 1.84, 0.36), 0.08, 0.08, OAK_D, low=False)
    # The cloth on its front, nailed at the top, uneven below.
    def C(u, v): return np.stack([(u - 0.5) * (w - 0.34), 0.14 + 0.62 * v + (1 - v) * 0.035 * np.sin(u * 9) - v * 0.02 * np.sin(u * math.pi * 3) ** 2, 0.345 + (1 - v * 0.6) * 0.016 * np.sin(u * 15) + 0.02], axis=1)
    cloth(T, C, '#3f7fd6', (30, 12), (4, 1), 0.012, role='a', both=False, uvtone=lambda u, v: 0.86 + 0.20 * np.sin(u * 15 + 1.2) * (1 - v * 0.5), tone=0.92)
    # The awning: a hollow slope of stripes, each ending in a tongue.
    n = 9; W2 = w + 0.44
    for i in range(n):
        def A(u, v, i=i):
            x = -W2 / 2 + W2 * (i + u) / n; sag = 0.05 * np.sin(math.pi * np.clip(v, 0, 1)) + 0.012 * np.sin(x * 5 + 1)
            t = np.clip((v - 0.16) / 0.84, 0, 1); z = 0.60 - 1.12 * t; y = 1.86 + 0.40 * t - sag; d = np.clip((0.16 - v) / 0.16, 0, 1)
            return np.stack([x, y - d * (0.10 + 0.12 * np.sin(math.pi * np.clip(u, 0, 1))), z + 0.025 * d], axis=1)
        cr = i % 2 == 0
        def G(nu, nv, A=A):
            vs = np.concatenate([np.linspace(0, 0.16, 4), np.linspace(0.16, 1, nv)[1:]]); u, v = np.meshgrid(np.linspace(0, 1, nu + 1), vs); P = A(u.ravel(), v.ravel()); m = nu + 1
            return P, [(j * m + k, j * m + k + 1, (j + 1) * m + k + 1, (j + 1) * m + k) for j in range(len(vs) - 1) for k in range(nu)], 0.90 + 0.16 * np.sin(u.ravel() * math.pi) + 0.05 * v.ravel()
        q = lambda u, v, A=A: tuple(A(np.array([u]), np.array([v]))[0])
        L = np.array([q(0, 0.16), q(1, 0.16), q(1, 0.55), q(0, 0.55), q(1, 1), q(0, 1), q(0.5, 0.0)]); LF = [(0, 1, 2, 3), (3, 2, 4, 5), (0, 6, 1)]
        T.add(G(6, 12), (L, LF), '#f0e4c6' if cr else '#3f7fd6', 'toon', 'fixed' if cr else 'a', 50, 24)
    P = np.array([(-W2 / 2, 1.80, 0.585), (W2 / 2, 1.80, 0.585), (W2 / 2, 2.19, -0.50), (-W2 / 2, 2.19, -0.50)]); T.add((P, [(3, 2, 1, 0)], np.full(4, 0.5)), (P, [(3, 2, 1, 0)]), '#8a7a66', 'flat')

@thing('stallGoods', 150)
def _(T):
    rn = _rng(5)
    for x, col, k in ((-0.80, '#d8342c', 0), (0.80, '#f09a2c', 1)):
        with T.at(x, 0.888, 0.02, ry=(-6, 5, -4)[k], rx=8):
            for z in (-1, 1): bar(T, (-0.17, 0.055, z * 0.135), (0.17, 0.055, z * 0.135), 0.13, 0.022, OAK, (0, 0, z), crook=0.002, r=0.006, skip='xXyY' if z < 0 else 'xXy', deep=0.002)
            for z in (-1, 1): bar(T, (z * 0.17, 0.055, -0.13), (z * 0.17, 0.055, 0.13), 0.13, 0.022, OAK_D, (z, 0, 0), crook=0.002, r=0.006, skip='xXyzZ', deep=0.002)
            for i in range(10): orb(T, (-0.115 + 0.077 * (i % 4) + (i // 4) * 0.02, 0.095 + 0.015 * (i % 2), -0.085 + 0.085 * (i // 4)), 0.050, col, 8, 60, tone=rn.uniform(0.85, 1.12)) if i in (0, 2, 3, 5, 8) else T.add(_ball_mesh((-0.115 + 0.077 * (i % 4) + (i // 4) * 0.02, 0.09, -0.085 + 0.085 * (i // 4)), 0.050), None, col)
    turned_(T, [(0.885, 0.05), (1.00, 0.06), (1.03, 0.022), (1.09, 0.026)], '#9a5fd8', 5, c=(0.10, 0, 0.0), skin=None, lo=[0, 1, 3], tone=1.1)
    turned_(T, [(0.885, 0.045), (0.96, 0.058), (0.99, 0.022), (1.05, 0.024)], '#3fa9c8', 5, c=(0.30, 0, 0.10), skin=None, lo=[0, 1, 3], tone=1.1)
    for x, z in ((-0.34, 0.16), (-0.24, 0.05), (-0.30, -0.08)): orb(T, (x, 0.95, z), 0.062, '#7fbf3a', 8)

@thing('board', 88)
def _(T):
    for s in (-1, 1):
        bar(T, (s * 0.64, 0, 0), (s * 0.62, 1.84, 0), 0.14, 0.13, OAK_D, (0, 0, 1), layer='toon', skip='xX', deep=0.007, tone=1.1)
        bar(T, (s * 0.645, 0, 0.0), (s * 0.64, 0.22, 0.0), 0.21, 0.20, OAK, (0, 0, 1), layer='toon', skip='xz' if s > 0 else 'xZ', taper=0.88)
    for i in range(3): bar(T, (-0.58, 0.96 + 0.29 * i, 0), (0.58, 0.955 + 0.29 * i, 0), 0.285, 0.06, OAK_L, (0, 0, 1), skip='xXZz', layer='flat', tone=(0.82, 1.0, 0.90)[i], crook=0.004)
    for i in range(5):
        x, y = -0.38 + (i % 3) * 0.38 + (0.17 if i > 2 else 0), 1.00 + (i // 3) * 0.37 + 0.02 * math.sin(i * 7); a = (4, -5, 3, -3, 6)[i]
        def S(u, v, i=i): return np.stack([(u - 0.5) * 0.25, (v - 0.5) * 0.29, 0.010 + 0.035 * np.clip(1 - v * 2.2, 0, 1) ** 2 * (u if i % 2 else 1 - u)], axis=1)
        with T.at(x, y, 0.036, rz=a): cloth(T, S, ('#f2e6c4', '#eadcb0', '#f4ead2', '#dfe4b8', '#f2e0c0')[i], (8, 10), (1, 1), 0.004, both=False, uvtone=lambda u, v: 1.06 - 0.32 * ((np.abs(((v * 6) % 1) - 0.5) < 0.17) & (u > 0.16) & (u < 0.8) & (v > 0.15) & (v < 0.75)))
        stud(T, (x, y + 0.115, 0.055), r=0.018, col='#c9483a')
    for q in (-1, 1):
        with T.at(0, 2.19, -0.01, ry=90 * q):
            with T.at(0, 0, 0, rx=27): shingles(T, 0.56, 0.96, 3, 2, '#86552c', butt=False, vary=0.22, over=0.05)
    for z in (0.22,): slab(T, [(-0.80, 1.80), (0.80, 1.80), (0, 2.17)], z, 0.03, OAK_D, back=False, edges=False)

@thing('signpost', 42)
def _(T):
    turned_(T, [(0, 0.105), (0.30, 0.085), (2.0, 0.075), (2.05, 0.055)], OAK_D, 5, lo=[0, 3], cap=True, layer='toon', tone=1.1)
    for y, ry, k in ((1.74, 17, 1.0), (1.42, -29, 0.95), (1.60, 172, 0.85)):
        with T.at(0, y, 0, ry=ry):
            slab(T, [(-0.10, -0.10), (0.58 * k, -0.115), (0.80 * k, 0.0), (0.58 * k, 0.12), (-0.10, 0.095)], 0.10, 0.045, OAK_L if ry != -29 else OAK, 'toon', back=ry == 172, edges=False if ry == 172 else True, seed=int(y * 10)) if ry != 172 else None
            stud(T, (0.0, 0, 0.108), r=0.022)

@thing('table', 130)
def _(T):
    plank_top(T, 0.52, 0.49, 0.075, 8, 4, OAK_L)
    turned_(T, [(0.05, 0.13), (0.45, 0.10)], OAK_D, 6, cap=False)
    turned_(T, [(0, 0.31), (0.055, 0.30), (0.10, 0.17)], OAK_D, 6, cap=False, layer='flat', tone=1.05)
    for s in (-1, 1):
        plank_top(T, 0.20, 0.19, 0.055, 6, 2, OAK_L, (s * 0.68, 0))
        for k in range(3):
            a = 2.09 * k + 0.5; bar(T, (s * 0.68 + math.cos(a) * 0.15, 0, math.sin(a) * 0.15), (s * 0.68 + math.cos(a) * 0.10, 0.16, math.sin(a) * 0.10), 0.05, 0.05, OAK_D, (math.cos(a), 0, math.sin(a)), skip='xX', crook=0.002)
@thing('tableThings', 80)
def _(T):
    for x, z, ry in ((-0.20, 0.10, 200), (0.18, -0.13, 40)):
        with T.at(x, 0.52, z, ry=ry):
            turned_(T, [(0, 0.078), (0.15, 0.068)], '#96602f', 5, staves=5, phase=0.0, cap=False)
            turned_(T, [(0.145, 0.074), (0.175, 0.070), (0.19, 0.035)], '#fff4d8', 5, lo=[0, 2], skin=None, tone=1.1)
            for y in (0.03, 0.115): hoop_(T, y, 0.073, 0.018, IRON_L, 0.006, 5) if y > 0.1 else None
            bent_rod(T, [(0.065, 0.12, 0), (0.125, 0.10, 0), (0.125, 0.05, 0), (0.07, 0.03, 0)], 0.013, IRON_L, 3, caps=False)
    orb(T, (0.06, 0.555, 0.24), (0.105, 0.060, 0.080), '#d29245', 16, tone=1.05)

# ─── Cart, hay, wood, washing ─────────────────────────────────────────

HAY, HAY_L = '#dba93c', '#efc65c'
@thing('wheel', 60)
def _(T):
    """A cart's wheel standing in the plane z = 0, its face to +z, 0.42 in radius."""
    turned_(T, [(-0.045, 0.40), (-0.035, 0.425), (0.035, 0.425), (0.045, 0.40), (0.045, 0.310), (-0.03, 0.305)], '#87582f', 9, lo=[1, 2, 4], cap=False, M=LIE_Z, layer='toon', staves=9, phase=0.0)
    for k in range(3):
        a = math.pi / 3 * k + 0.2; c, s = math.cos(a), math.sin(a)
        bar(T, (-c * 0.33, -s * 0.33, 0.009 * k), (c * 0.33, s * 0.33, 0.009 * k), 0.065, 0.04, OAK_L, (0, 0, 1), skip='xXyzZ', crook=0.0, deep=0.003)
    turned_(T, [(-0.05, 0.085), (0.075, 0.075), (0.09, 0.05)], IRON, 5, lo=[0, 1], M=LIE_Z, skin=None, tone=1.15)
@thing('cart', 100)
def _(T):
    for i, z in enumerate((-0.35, 0.0, 0.35)): bar(T, (-0.80, 0.56, z), (0.80, 0.56, z), 0.345, 0.09, OAK_L, layer='flat', skip='yzZ' if i == 1 else 'yz', tone=(0.9, 1.05, 0.95)[i])
    for s in (-1, 1):
        for i in range(2): bar(T, (-0.80, 0.69 + 0.17 * i, s * (0.55 + 0.025 * i)), (0.82, 0.685 + 0.17 * i, s * (0.55 + 0.03 * i)), 0.165, 0.055, OAK, (0, -0.12, s), layer='toon', skip='xX', tone=(0.86, 1.08)[i], crook=0.012, low=i == 1)
        for x in (-0.55, 0.55): bar(T, (x, 0.50, s * 0.60), (x, 0.94, s * 0.64), 0.07, 0.05, OAK_D, (0, 0, s), low=False)
        bar(T, (-0.76, 0.55, s * 0.40), (-0.86, 2.02, s * 0.34), 0.085, 0.085, OAK_D, (0, 0, 1), skip='x', layer='toon', taper=0.8, seg=2, bend=0.03 * s, tone=1.1)
    bar(T, (0.80, 0.77, -0.54), (0.80, 0.77, 0.54), 0.32, 0.055, OAK, (1, -0.1, 0), layer='toon', skip='xX', crook=0.01)
    bar(T, (-0.10, 0.42, -0.62), (-0.10, 0.42, 0.62), 0.08, 0.08, IRON, skin=None, low=False)
@thing('cartHay', 40)
def _(T):
    f = U(ball((0, 0.80, 0), (0.76, 0.36, 0.50)), ball((-0.30, 0.94, 0.08), (0.36, 0.26, 0.36)), ball((0.34, 0.92, -0.08), (0.34, 0.22, 0.34)), *[cone((x, 1.02, z), (x * 1.18, 1.02 + 0.13, z * 1.3), 0.06, 0.004) for x, z in ((-0.5, 0.1), (-0.15, 0.2), (0.2, -0.15), (0.5, 0.12), (0.05, 0.0))], k=0.05)
    carved(T, f, HAY, 2600, 40, h=0.022, plane=0.10, tone=lambda P, N: 1 + 0.16 * np.sin(noise3(P * (1, 0.4, 1), 0.10, 4) * 9))
@thing('cartTools', 70)
def _(T):
    box(T, -0.25, 0, 0.42, 0.05, 0.36, 0.72, OAK_D, layer='flat', skip='y')
    bar(T, (-0.60, 0.03, 1.20), (-0.25, 0.03, 1.35), 0.05, 0.05, OAK_L, skip='y'); box(T, -0.29, 0, 1.31, -0.19, 0.075, 1.42, IRON_L, skin=None, skip='y')
    bar(T, (0.0, 0.025, 1.5), (0.3, 0.025, 1.45), 0.04, 0.04, IRON_L, skin=None, skip='y'); box(T, 0.36, 0, 1.35, 0.9, 0.05, 1.55, OAK_L, skip='y')
    turned_(T, [(0, 0.12), (0.2, 0.14)], '#7d8290', 6, c=(-0.85, 0, 1.15), capcol='#4a4a54', skin=None)

@thing('bale', 104)
def _(T):
    """A round bale lying along z, its middle at 0.42."""
    def tn(P, N): return 1 + 0.10 * np.sin(np.arctan2(P[:, 1] - 0.42, P[:, 0]) * 26 + noise3(P, 0.12, 2) * 5) * (np.abs(N[:, 2]) < 0.5) - 0.34 * (np.abs(N[:, 2]) > 0.6) * (np.abs(((np.hypot(P[:, 0], P[:, 1] - 0.42) + np.arctan2(P[:, 1] - 0.42, P[:, 0]) * 0.012) * 13) % 1 - 0.5) < 0.20)
    turned_(T, [(-0.42, 0.20), (-0.42, 0.37), (-0.37, 0.42), (0.37, 0.42), (0.42, 0.37), (0.43, 0.20)], HAY, 9, lo=[0, 1, 3, 4, 5], cap=True, foot=True, M=LIE_Z, c=(0, 0.42, 0), skin=None, layer='toon', wob=0.02, tone=tn, capcol=HAY_L, N=48)
    for z in (-0.20, 0.20): hoop_(T, z, 0.418, 0.05, '#8d5f30', 0.018, 9, M=LIE_Z, c=(0, 0.42, 0)) if z > 0 else turned_(T, [(z - 0.025, 0.414), (z - 0.02, 0.436), (z + 0.02, 0.436), (z + 0.025, 0.414)], '#8d5f30', 9, lo=[0, 2], cap=False, M=LIE_Z, c=(0, 0.42, 0), skin=None)

def log_(T, x, y, r, seed, l=0.46, n=6):
    rn = _rng(seed)
    turned_(T, [(-l + rn.uniform(-0.03, 0.02), r), (l + rn.uniform(-0.02, 0.05), r * 0.98)], '#7d5230', n, cap=True, foot=True, M=LIE_Z, c=(x, y, 0), capcol=lambda P, N: ['#d9ab6c' if math.hypot(p[0] - x, p[1] - y) < r * 0.84 else '#8e5f36' for p in P], phase=rn.uniform(0, 1), wob=0.03, tone=rn.uniform(0.85, 1.12))
@thing('logs', 126)
def _(T):
    for row in range(2):
        for i in range(4 - row): log_(T, -0.45 + i * 0.3 + row * 0.15, 0.14 + row * 0.25, 0.145 if (i + row) % 2 else 0.135, i + row * 7 + 1)
@thing('woodshed', 124)
def _(T):
    for i in range(2): log_(T, -0.15 + i * 0.3, 0.64, 0.14, 31 + i)
    for s in (-1, 1):
        for z, y in ((0.445, 1.05), (-0.445, 1.21)): bar(T, (s * 0.69, 0, z), (s * 0.68, y, z), 0.10, 0.10, OAK_D, (0, 0, 1), skip='xX', layer='toon', deep=0.006, tone=1.08)
    for i in range(4):
        x = -0.60 + i * 0.40; l = 0.018 * (i % 2); o = 0.05 * (i % 2)
        bar(T, (x, 1.265 + l + o * 0.18, -0.60 - o), (x, 1.045 + l - o * 0.18, 0.62 + o), 0.39, 0.06, ('#8a5a30', '#a06c3a')[i % 2], layer='toon', deep=0.007, skip='x', crook=0.010, r=0.016)

@thing('linePost', 20)
def _(T): bar(T, (0, 0, 0), (0, 1.78, 0), 0.105, 0.105, OAK_D, (0, 0, 1), layer='toon', skip='x', deep=0.007, tone=1.1)
def hung(T, S, n=(16, 16), lo=(2, 2)): cloth(T, S, '#7fb0e8', n, lo, 0.05, role='a', uvtone=lambda u, v: 1.0 + 0.16 * np.sin(u * 9 + v * 2) * (1 - v * 0.6), soft_lo=20)
@thing('sheet', 16, on='air', a='#f4f0e8')
def _(T):
    """Washing, its upper edge at y = 0, 1 m wide and long (the game scales it)."""
    hung(T, lambda u, v: np.stack([(u - 0.5) * (1 - 0.05 * np.sin(v * 3)), -(1 - v) * (1 + 0.05 * np.sin(u * 5)) - 0.03 * np.sin(u * math.pi) * v, 0.05 * np.sin(u * 8 + 0.6) * (1 - v)], axis=1))
@thing('shirt', 22, on='air', a='#e0705c')
def _(T):
    p = [(-0.5, -0.12), (-0.34, 0.0), (0.34, 0.0), (0.5, -0.12), (0.62, -0.42), (0.42, -0.48), (0.30, -0.30), (0.32, -1.0), (-0.32, -0.96), (-0.30, -0.30), (-0.42, -0.48), (-0.62, -0.42)]
    slab(T, p, 0.02, 0.04, '#e0705c', role='a', skin=None, edges=False)
@thing('laundryBasket', 90)
def _(T):
    turned_(T, [(0, 0.25), (0.29, 0.315), (0.32, 0.335), (0.32, 0.28)], '#b98a50', 8, lo=[0, 1, 3], cap=False, staves=8, phase=0.0, layer='flat')
    disc_(T, 0.27, 0.30, '#6a4a2c', 6)
    for x, z, c, k in ((-0.11, 0.02, '#f4f0e8', 20), (0.12, 0.05, '#6fa4e0', -30), (0.0, -0.13, '#e8786a', 5)): puff(T, (x, 0.335, z), (0.27, 0.15, 0.22), c, flat_=0.5, e=0.8, ry=k)

# ─── Green things ────────────────────────────────────────────────────

SOIL = '#5f4028'
@thing('soil', 14)
def _(T):
    """A strip of earth 0.32 wide, 1 m long (z -0.5..0.5), 0.10 high."""
    bar(T, (0, 0.045, -0.5), (0, 0.045, 0.5), 0.32, 0.11, SOIL, r=0.03, crook=0.004, skip='y', skin='stone', deep=0.012, tone=1.05)
    for i in range(12): T.add(_ball_mesh((0.12 * math.sin(i * 5.1), 0.10, -0.46 + i * 0.084), 0.020 + 0.008 * (i % 3)), None, SOIL)
@thing('cabbage', 18)
def _(T):
    n = 5
    for k in range(n):
        a = 2 * math.pi * k / n; X, Z = np.array([math.cos(a), 0, math.sin(a)]), np.array([-math.sin(a), 0, math.cos(a)])
        def S(u, v): w = 0.115 * np.sin(math.pi * np.clip(0.18 + v * 0.74, 0, 1)) * (1 + 0.10 * np.sin(v * 22)); r = 0.02 + 0.175 * v; return X * r[:, None] + Z * ((u - 0.5) * 2 * w)[:, None] + np.array([0, 1, 0]) * (0.012 + 0.115 * np.sin(v * 1.9) + 0.03 * np.abs(u - 0.5) * 2)[:, None]
        P = S(np.array([0.5, 0.0, 0.5, 1.0]), np.array([0.0, 0.62, 1.0, 0.62])); g = [np.linspace(0, 1, 9)] * 2; u, v = np.meshgrid(*g); u, v = u.ravel(), v.ravel(); H = S(u, v)
        F = _facing(H, [(j * 9 + i, j * 9 + i + 1, (j + 1) * 9 + i + 1, (j + 1) * 9 + i) for j in range(8) for i in range(8)], (0, 1, 0))
        T.add((H, F, 1.12 - 0.30 * (np.abs(u - 0.5) < 0.07) * -1 - 0.10 * np.sin(v * 16) ** 2), (P, _facing(P, [(0, 1, 2), (0, 2, 3)], (0, 1, 0))), '#4f9a3c', 'flat', 'fixed', 60, 60, tone=(0.9, 1.08)[k % 2])
    orb(T, (0, 0.105, 0), 0.085, '#a4d468', 8, 160, tone=1.1)
@thing('pumpkin', 24)
def _(T):
    def P_(m, rings):
        P = [(0, 0.215, 0)]; F = []
        for j in range(1, rings):
            t = math.pi * j / rings; r = 0.165 * math.sin(t) ** 0.8
            for i in range(m): a = 2 * math.pi * i / m; q = r * (1 - 0.10 * abs(math.cos(a * 5 / 2)) ** 6 * (m > 8)); P.append((q * math.cos(a), 0.11 + 0.11 * math.cos(t) - 0.03 * (j == 1) * (m > 8), q * math.sin(a)))
        P.append((0, 0, 0)); e = len(P) - 1; F += [(0, 1 + (i + 1) % m, 1 + i) for i in range(m)]
        for j in range(rings - 2):
            for i in range(m): a, b = 1 + j * m, 1 + (j + 1) * m; F.append((a + i, a + (i + 1) % m, b + (i + 1) % m, b + i))
        if m > 8: F += [(1 + (rings - 2) * m + i, 1 + (rings - 2) * m + (i + 1) % m, e) for i in range(m)]
        P = np.array(P); return P, _outward(P - (0, 0.11, 0), F)
    H = P_(30, 10); T.add((*H, 1 - 0.30 * np.abs(np.cos(np.arctan2(H[0][:, 2], H[0][:, 0]) * 2.5)) ** 10), P_(6, 3), '#e8842a', 'flat', 'fixed', 40, 25)
    bent_rod(T, [(0, 0.19, 0, 0.026), (0.02, 0.27, 0.01, 0.016)], 0.02, '#5f7a34', 3)
@thing('carrots', 18)
def _(T):
    for k in range(2):
        z = -0.075 + k * 0.15; x = 0.03 * math.sin(k * 4)
        turned_(T, [(-0.01, 0.034), (0.045, 0.040), (0.06, 0.01)], '#ee8628', 3, lo=[0, 1], c=(x, 0, z), skin=None, tone=1.1, cap=False)
        for j in range(3):
            a = 2.09 * j + k; d = np.array([math.cos(a), 0, math.sin(a)]); q = np.array([-d[2], 0, d[0]]) * 0.05; b = np.array([x, 0.04, z]); m = b + d * 0.05 + (0, 0.11, 0); t = b + d * 0.12 + (0, 0.18, 0)
            P = np.array([b, m - q, t, m + q]); F = _facing(P, [(0, 1, 2), (0, 2, 3)], (0, 1, 0)); T.add((P, F, np.array([0.7, 1.0, 1.25, 1.0])), (P, F), '#5cab3e', 'flat', 'fixed', 60, 60)

def blossom(T, c, r, col, n=(0, 1, 0), seed=1, heart='#ffd84a'):
    """A flower: five petals in one shallow star, looking along n."""
    c, n = np.array(c, float), _u(n); u = _u(np.cross(n, (0.3, 0.1, 1))); v = np.cross(n, u); a = 2 * math.pi * np.arange(10) / 10 + seed
    P = [c] + [c + (u * math.cos(q) + v * math.sin(q)) * r * (1.0 if i % 2 == 0 else 0.62) + n * r * (0.40 if i % 2 == 0 else 0.22) for i, q in enumerate(a)]
    P = np.array(P); F = _facing(P, [(0, 1 + i, 1 + (i + 1) % 10) for i in range(10)], n); L = P[[0, 1, 3, 5, 7, 9]]; G = _facing(L, [(0, 1 + i, 1 + (i + 1) % 5) for i in range(5)], n)
    T.add((P, F, np.array([0.78] + [1.18, 0.9] * 5)), (L, G), col, 'flat', 'fixed', 80, 80)
    T.add(_ball_mesh(c + n * r * 0.12, r * 0.30), None, heart)
FLOWERS = ['#ef5a7c', '#ffcf3e', '#f8f4ec', '#a873ea', '#f47a38']
@thing('planter', 110, a=STONE)
def _(T):
    ring_stones(T, 0, 0.24, 0.585, 8, STONE, 0.16, 0.0, role='a', inner=0.50, vary=0.34, lean=-0.01)
    ring_stones(T, 0.23, 0.46, 0.60, 8, STONE, 0.16, 0.5, role='a', inner=0.50, vary=0.34, lean=-0.01)
    ring_stones(T, 0.45, 0.58, 0.655, 8, STONE_L, 0.2, 0.25, role='a', vary=0.24, lean=0.02, inner=0.46)
    disc_(T, 0.53, 0.50, SOIL, 6)
@thing('flowers', 130)
def _(T):
    rn = _rng(8); clump(T, (0, 0.60, 0), 0.52, '#478f3a', 42, sy=0.66)
    for i in range(17):
        a = i * 2.39996; q = math.sqrt((i + 0.5) / 17) * 0.43; d = np.array([math.cos(a) * q, 0, math.sin(a) * q]); y = 0.66 + 0.30 * math.sqrt(max(0, 1 - (q / 0.50) ** 2)); blossom(T, d + (0, y, 0), 0.098, FLOWERS[i % 5], d * 1.6 + (0, 0.7, 0), i)
@thing('bush', 56, a='#58b04a')
def _(T):
    clump(T, (-0.06, 0.36, -0.04), 0.42, '#58b04a', 30, role='a', sy=0.86)
    clump(T, (0.27, 0.30, 0.14), 0.27, '#58b04a', 20, role='a', turn=1.0, tone=1.10)
    clump(T, (-0.27, 0.24, 0.22), 0.23, '#58b04a', 16, role='a', turn=0.4, tone=0.98)

@thing('tree', 260, a='#5fae4a', b='#86cc5c')
def _(T):
    f = U(chain([(0.02, 0, 0, 0.21), (-0.03, 0.35, 0.01, 0.145), (0.05, 0.85, 0.02, 0.125), (0.0, 1.35, 0.0, 0.11)], 0.03), cone((0.03, 0.80, 0.02), (0.36, 1.45, 0.06), 0.085, 0.05), cone((0.02, 0.95, 0.0), (-0.32, 1.45, -0.08), 0.075, 0.045), *[cone((0.10 * math.cos(a), 0.16, 0.10 * math.sin(a)), (0.31 * math.cos(a), 0.0, 0.31 * math.sin(a)), 0.09, 0.035) for a in (0.4, 1.9, 3.3, 5.0)], k=0.05)
    carved(T, f, '#7a5434', 2600, 56, h=0.022, plane=0.10, layer='toon', tone=lambda P, N: 1 + 0.16 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 7 + P[:, 1] * 3))
    for i, (x, y, z, r, n, q) in enumerate(((0.0, 2.18, -0.05, 0.60, 36, 'b'), (0.52, 1.66, 0.12, 0.46, 30, 'a'), (-0.54, 1.68, 0.06, 0.47, 30, 'a'), (0.05, 1.68, 0.48, 0.45, 30, 'b'), (0.02, 1.62, -0.50, 0.46, 24, 'a'), (0.42, 2.06, 0.30, 0.34, 20, 'a'), (-0.44, 2.10, -0.20, 0.36, 20, 'b'))):
        clump(T, (x, y, z), r, '#5fae4a' if q == 'a' else '#86cc5c', n, role=q, turn=i * 0.8)
@thing('apples', 40, on='air')
def _(T):
    for x, y, z in ((0.55, 1.40, 0.50), (-0.52, 1.36, 0.46), (0.10, 1.62, 0.95), (-0.70, 1.86, 0.38), (0.72, 1.86, 0.36)): apple(T, (x, y, z), 0.085, '#e03a2e', 8)
@thing('pine', 200, a='#3f7a4a')
def _(T):
    turned_(T, [(0, 0.20), (0.12, 0.14), (0.75, 0.12)], '#6e4a2c', 5, cap=False, layer='toon')
    for j, (y, r, h) in enumerate(((0.55, 0.88, 0.85), (1.10, 0.70, 0.75), (1.62, 0.50, 0.70), (2.08, 0.31, 0.68))):
        n = 7
        def mk(m, hi, j=j, y=y, r=r, h=h):
            a = 2 * math.pi * (np.arange(m) + 0.37 * j) / m; per = m // n; jag = np.array([1.0 if i % per == 0 else 0.80 if i % per == per // 2 else 0.90 for i in range(m)]); rj = 1 + 0.06 * np.sin(np.arange(m) // per * 2.3 + j)
            R = [np.stack([r * jag * rj * np.cos(a), y - 0.09 * (jag > 0.95) + 0.05 * (jag < 0.85), r * jag * rj * np.sin(a)], axis=1)]
            if hi: R += [np.stack([r * q * (1 + (jag - 0.9) * q) * np.cos(a), np.full(m, y + h * (1 - q) ** 1.15), r * q * (1 + (jag - 0.9) * q) * np.sin(a)], axis=1) for q in (0.8, 0.6, 0.4, 0.2)]
            P = np.concatenate(R + [np.array([[0, y + h, 0]]), np.array([[0, y + 0.12, 0]])]); e = len(P) - 2; F = []
            for q in range(len(R) - 1): F += [(q * m + i, (q + 1) * m + i, (q + 1) * m + (i + 1) % m, q * m + (i + 1) % m) for i in range(m)]
            z = (len(R) - 1) * m; F += [(z + i, e, z + (i + 1) % m) for i in range(m)]; F += [((i + 1) % m, e + 1, i) for i in range(m)] if hi or j == 0 else []
            return P, F
        H = mk(n * 6, True); T.add((*H, 0.80 + 0.42 * np.clip(np.hypot(H[0][:, 0], H[0][:, 2]) / r, 0, 1)), mk(n * 2, False), '#3f7a4a', 'toon', 'a', 24, 24, tone=0.92 + 0.06 * j)

# ─── Yard and smithy ───────────────────────────────────────────────────

STEEL, STEEL_D = '#aab4c6', '#6c7488'
@thing('rack', 130)
def _(T):
    for s in (-1, 1):
        bar(T, (s * 0.72, 0, 0), (s * 0.70, 1.26, 0), 0.115, 0.115, OAK_D, (0, 0, 1), layer='toon', skip='x', deep=0.006, tone=1.1); bar(T, (s * 0.72, 0.04, -0.22), (s * 0.72, 0.04, 0.24), 0.145, 0.09, OAK_D, layer='flat', skip='y')
    for y in (1.04, 0.34): bar(T, (-0.74, y, 0.055), (0.74, y + 0.01, 0.055), 0.10, 0.08, OAK, (0, 0, 1), layer='flat', skip='xXz', tone=1.05)
    for x in (-0.50, 0.25): blade(T, (x, 1.14, 0.135), (x, 0.13, 0.135), 0.085, 0.028); bar(T, (x - 0.13, 1.16, 0.135), (x + 0.13, 1.16, 0.135), 0.045, 0.04, '#c99a3a', (0, 0, 1), skin=None, skip='', low=True); turned_(T, [(1.18, 0.022), (1.36, 0.022)], '#7a3a2c', 3, c=(x, 0, 0.135), cap=False, skin=None); T.add(_ball_mesh((x, 1.39, 0.135), 0.034), None, '#c99a3a')
    for x in (-0.25, 0.50): turned_(T, [(0.05, 0.020), (1.52, 0.020)], OAK_L, 3, c=(x, 0, 0.13), cap=False); blade(T, (x, 1.50, 0.13), (x, 1.80, 0.13), 0.12, 0.03, tip=0.72)
    turned_(T, [(0.08, 0.022), (1.30, 0.022)], OAK_L, 3, c=(0, 0, 0.13), cap=False); slab(T, [(0.0, 1.06), (0.10, 1.02), (0.21, 0.96), (0.235, 1.12), (0.21, 1.28), (0.10, 1.21), (0.0, 1.18)], 0.15, 0.035, STEEL, skin=None, edges=False)

@thing('anvil', 74)
def _(T):
    turned_(T, [(0, 0.38), (0.07, 0.330), (0.45, 0.30)], '#74502f', 8, lo=[0, 2], layer='toon', staves=8, phase=0.0, capcol=lambda P, N: ['#c79a60' if math.hypot(p[0], p[2]) < 0.255 else '#85592f' for p in P], wob=0.02)
    A = '#5c5b6b'; M = dict(skin=None, layer='toon', crook=0.004, r=0.014)
    bar(T, (0, 0.44, 0), (0, 0.55, 0), 0.31, 0.44, A, (0, 0, 1), skip='x', taper=0.78, **M)
    bar(T, (0, 0.54, 0), (0, 0.66, 0), 0.17, 0.24, A, (0, 0, 1), skip='xX', tone=0.85, **M)
    bar(T, (0, 0.715, -0.32), (0, 0.715, 0.24), 0.32, 0.15, A, (0, 1, 0), skip='', tone=lambda P, N: 1 + 0.40 * (N[:, 1] > 0.7), **M)
    bar(T, (0, 0.735, 0.22), (0, 0.765, 0.54), 0.24, 0.12, A, (0, 1, 0), skip='xX', taper=0.12, tone=lambda P, N: 1 + 0.25 * (N[:, 1] > 0.6), **M)
@thing('hammer', 22)
def _(T):
    """On the anvil: its handle toward the back."""
    bar(T, (-0.10, 0.835, 0.12), (0.26, 0.830, -0.26), 0.045, 0.045, OAK_L, skip='yx'); bar(T, (-0.17, 0.842, 0.05), (-0.03, 0.842, 0.19), 0.095, 0.095, '#7c7f90', skin=None, r=0.014, crook=0.0, skip='y')

@thing('dummyBase', 21)
def _(T): turned_(T, [(0, 0.38), (0.10, 0.33)], '#8d7a5e', 7, skin='stone', capcol='#a18c6c')
@thing('dummy', 210, a=HAY)
def _(T):
    """The straw man, role a his straw (it is 0.8 as large in the game). A burnt one: darker."""
    turned_(T, [(0, 0.065), (0.90, 0.060)], '#7a5030', 5, cap=False, layer='toon')
    straw = lambda P, N: 1 + 0.14 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 19 + noise3(P, 0.2, 3) * 3)
    turned_(T, [(0.70, 0.33), (0.80, 0.285), (0.94, 0.265), (1.02, 0.29), (1.30, 0.315), (1.42, 0.20)], HAY, 8, lo=[0, 2, 4, 5], cap=True, layer='toon', role='a', skin=None, tone=straw, N=56, wob=0.03)
    hoop_(T, 0.945, 0.268, 0.075, '#8a4a2a', 0.018, 8)
    turned_(T, [(1.38, 0.10), (1.44, 0.175), (1.60, 0.215), (1.76, 0.165), (1.84, 0.05)], '#e6cf98', 7, lo=[0, 2, 3, 4], cap=True, layer='toon', skin=None, wob=0.03)
    hoop_(T, 1.425, 0.115, 0.05, '#8a4a2a', 0.014, 6)
    bar(T, (-0.52, 1.20, 0), (0.52, 1.20, 0), 0.085, 0.085, '#7a5030', skip='xX', layer='flat')
    for s in (-1, 1):
        with T.at(s * 0.50, 1.20, 0, rz=-90 * s): turned_(T, [(-0.10, 0.055), (0.0, 0.075), (0.14, 0.13)], HAY, 6, lo=[0, 2], cap=True, layer='toon', role='a', skin=None, tone=straw)
    for s in (-1, 1):
        for q in (-1, 1): bar(T, (s * 0.075 - 0.035, 1.635 - 0.035 * q, 0.212 + 0.004 * q), (s * 0.075 + 0.035, 1.635 + 0.035 * q, 0.212 + 0.004 * q), 0.018, 0.014, '#3a2a28', (0, 0, 1), skin=None, crook=0, skip='xXyzZ')
    for r, c, z in ((0.145, '#c9483a', 0.305), (0.095, '#f2e6c8', 0.320), (0.045, '#c9483a', 0.335)):
        turned_(T, [(z - 0.02, r), (z, r * 0.98)], c, 7, lo=[0, 1], cap=True, M=LIE_Z, c=(0, 1.17, 0), skin=None) if r != 0.095 else _tdisc(T, z, r, c)
def _tdisc(T, z, r, col, y=1.17, n=7):
    a = 2 * math.pi * (np.arange(n) + 0.5) / n; P = np.stack([r * np.cos(a), y + r * np.sin(a), np.full(n, z)], axis=1); F = _facing(P, [(0, i, i + 1) for i in range(1, n - 1)], (0, 0, 1)); T.add((P, F), (P, F), col)

@thing('runeStone', 70)
def _(T):
    f = cut(U(boulder((0, 0.72, 0), (0.35, 0.98, 0.29), 4, 16, deep=0.72), k=0.0), block((0, -0.5, 0), (1, 0.5, 1)))
    f = f
    carved(T, f, '#8d857c', 2600, 48, h=0.022, plane=0.16, layer='toon', soft=18, soft_lo=18)
    for p in ([(-0.02, 0.58), (0.02, 0.58), (0.02, 1.14), (-0.02, 1.14)], [(0.02, 1.10), (0.13, 0.98), (0.13, 0.92), (0.02, 1.03)], [(-0.02, 0.94), (-0.13, 0.82), (-0.13, 0.76), (-0.02, 0.87)]):
        P = np.array([(x, y, 0.275) for x, y in p]); F = _facing(P, [(0, 1, 2, 3)], (0, 0, 1)); T.add((P, F), (P, F), '#ffb04a', 'glow')

def leg(T, a, b, w, col, skin=None, n=4): bent_rod(T, [a, b], w, col, n, caps=False, skin=skin)
@thing('ore', 160)
def _(T):
    for i, z in enumerate((-0.125, 0.125)): bar(T, (-0.62, 0.64, z), (0.62, 0.645, z), 0.245, 0.075, OAK_L, layer='toon', skip='yz' if i else 'yZ', tone=0.94 + 0.1 * i)
    for s in (-1, 1):
        for z in (-1, 1): bar(T, (s * 0.52, 0, z * 0.19), (s * 0.50, 0.61, z * 0.15), 0.10, 0.09, OAK_D, (0, 0, 1), skip='xX', deep=0.005)
    cols = ('#a45cf0', '#4fcbe8', '#d0a040', '#6fcf4a', '#8a8fa0')
    for i, c in enumerate(cols):
        x = -0.48 + 0.24 * i; rn = _rng(i + 3)
        if i in (0, 1, 3):
            for k in range(2 if i != 1 else 3):
                a = 2.1 * k + i; d = np.array([math.cos(a) * 0.05, 0.0, math.sin(a) * 0.05]); h = (0.24, 0.15, 0.12)[k]; b = np.array([x, 0.675, 0]) + d * (0.4 if k == 0 else 1.2)
                turned_(T, [(0, 0.045), (h * 0.65, 0.055 - 0.010 * k), (h, 0.004)], c, 5, c=tuple(b), cap=False, skin=None, layer='flat', tone=1.12, soft_lo=20)
        else: pebble(T, (x, 0.735, 0), (0.095, 0.075, 0.09), c, i + 2, lo=16, hi=200, layer='flat', tone=1.05)
@thing('pick', 30)
def _(T):
    """A pickaxe, its handle's foot at the origin, 0.86 tall, its head along x."""
    turned_(T, [(0, 0.026), (0.86, 0.022)], OAK_L, 4, cap=True); bent_rod(T, [(-0.24, 0.70, 0, 0.012), (0.0, 0.79, 0, 0.040), (0.24, 0.72, 0, 0.012)], 0.03, '#7c8296', 4)

@thing('armourStand', 210, a='#c0c8d4')
def _(T):
    """Role a: its metal. About 1.7 m tall."""
    turned_(T, [(0, 0.29), (0.07, 0.27)], OAK_D, 6, layer='flat'); turned_(T, [(0.06, 0.045), (0.80, 0.040)], OAK, 4, cap=False)
    turned_(T, [(0.62, 0.235), (0.78, 0.185), (0.84, 0.18), (1.08, 0.265), (1.26, 0.235), (1.33, 0.11)], '#c0c8d4', 8, lo=[0, 2, 3, 4, 5], cap=True, layer='toon', role='a', skin=None, sx=1.12, soft_lo=24, tone=lambda P, N: 1 + 0.14 * (np.abs(P[:, 0]) < 0.03) - 0.25 * (np.abs((P[:, 1] * 9) % 1 - 0.5) < 0.09) * (P[:, 1] < 0.86))
    hoop_(T, 0.835, 0.182, 0.06, '#7a4a28', 0.016, 8, sx=1.12)
    for s in (-1, 1): carved(T, U(cut(ball((s * 0.30, 1.25, 0), (0.155, 0.13, 0.17)), block((s * 0.30, 1.05, 0), (0.3, 0.12, 0.3))), cut(ball((s * 0.325, 1.16, 0), (0.13, 0.12, 0.145)), block((s * 0.3, 0.96, 0), (0.3, 0.12, 0.3)))), '#c0c8d4', 500, 22, h=0.013, layer='toon', role='a', soft=40)
    turned_(T, [(1.34, 0.135), (1.46, 0.155), (1.60, 0.14), (1.70, 0.05)], '#c0c8d4', 7, lo=[0, 1, 2, 3], cap=True, layer='toon', role='a', skin=None, tone=1.05)
    for p, c, z in (([(-0.10, 1.47), (0.10, 1.47), (0.10, 1.51), (-0.10, 1.51)], '#1e1a24', 0.165), ([(-0.018, 1.36), (0.018, 1.36), (0.018, 1.47), (-0.018, 1.47)], '#1e1a24', 0.158)):
        P = np.array([(x, y, z) for x, y in p]); F = _facing(P, [(0, 1, 2, 3)], (0, 0, 1)); T.add((P, F), (P, F), c)
    bent_rod(T, [(0, 1.66, 0.09, 0.016), (0, 1.82, -0.02, 0.05), (0, 1.66, -0.20, 0.03)], 0.03, '#c9483a', 4)
@thing('shieldLean', 40, a='#3f6fd6')
def _(T):
    """A heater shield leaning back, its foot at the origin."""
    p = [(0, 0), (0.17, 0.20), (0.21, 0.52), (0.0, 0.57), (-0.21, 0.52), (-0.17, 0.20)]
    with T.at(0, 0, 0, rx=-14):
        slab(T, p, 0.03, 0.05, STEEL, 'flat', skin=None); slab(T, [(x * 0.80, 0.06 + y * 0.82) for x, y in p], 0.052, 0.02, '#3f6fd6', 'flat', 'a', skin=None, back=False, edges=False)

# ─── Fire and ruin ────────────────────────────────────────────────────

@thing('brazier', 100, reach=0.25)
def _(T):
    for i in range(3): a = 2.09 * i + 0.3; c, s = math.cos(a), math.sin(a); bent_rod(T, [(c * 0.36, 0, s * 0.36), (c * 0.15, 0.40, s * 0.15), (c * 0.25, 0.74, s * 0.25)], 0.032, IRON, 3, caps=False)
    turned_(T, [(0.56, 0.12), (0.68, 0.27), (0.86, 0.37), (0.93, 0.385), (0.93, 0.33), (0.86, 0.31)], '#57535f', 7, lo=[0, 1, 3, 4], cap=True, layer='toon', skin=None, capcol='#5a2416')
    rn = _rng(4)
    for i in range(5): a = i * 1.26; T.add(_ball_mesh((math.cos(a) * 0.17, 0.88, math.sin(a) * 0.17), 0.085), None, '#3a2824')
@thing('fire', 60, on='air')
def _(T):
    """Flames 0.6 high from the origin, 0.5 wide."""
    flame(T, (0, 0, 0), 0.64, 0.17, 3, 4)
    for i, (h, r) in enumerate(((0.44, 0.12), (0.36, 0.11))): a = i * 2.4 + 0.9; flame(T, (math.cos(a) * 0.15, 0, math.sin(a) * 0.15), h, r, i + 5, 3)
@thing('campfire', 330)
def _(T):
    for i in range(8): a = i * math.pi / 4; rn = _rng(i); pebble(T, (math.sin(a) * 0.56, 0.07, math.cos(a) * 0.56), (0.17 * rn.uniform(0.85, 1.1), 0.125 * rn.uniform(0.9, 1.2), 0.15), ('#8a837c', '#77716e', '#989084')[i % 3], i + 3, lo=20, hi=260)
    for i in range(4): a = i * 1.57 + 0.4; c, s = math.cos(a), math.sin(a); turned_(T, [(0, 0.055), (0.46, 0.045)], '#6a4226', 5, cap=True, foot=False, M=np.array(rotm((0, 0, 0))) @ _aim((-c * 0.8, 0.42, -s * 0.8)), c=(c * 0.40, 0.06, s * 0.40), capcol='#2c201c')
    disc_(T, 0.055, 0.40, '#2c2422', 8)
def _aim(d):
    """A turn that takes +y to d."""
    y = _u(d); x = _u(np.cross(y, (0.1, 0.2, 1))); z = np.cross(x, y); return np.stack([x, y, z], axis=1)
@thing('rubble', 236)
def _(T):
    for i, (x, z, r) in enumerate(((-0.26, 0.02, 0.32), (0.18, -0.20, 0.34), (0.32, 0.16, 0.20), (-0.08, 0.26, 0.15), (-0.34, -0.32, 0.22), (0.02, 0.02, 0.22))): pebble(T, (x, r * 0.32 + (0.16 if i == 5 else 0), z), (r, r * 0.78, r * 0.88), ('#6f6963', '#5b5651', '#7c746b')[i % 3], i + 21, lo=26, hi=420)
    bar(T, (-0.60, 0.10, 0.20), (0.48, 0.40, -0.12), 0.13, 0.12, '#2c2422', layer='toon', skip='', tone=1.05)
@thing('spill', 246)
def _(T):
    with T.at(0, 0, 0, ry=-52):
        with T.at(-0.30, 0.285, 0, rz=-83): crate_open(T)
    for i in range(9): a = 0.2 + i * 0.5; q = 0.44 + (i % 3) * 0.16; apple(T, (math.cos(a) * q + 0.30, 0.066, math.sin(a) * q * 0.6 + 0.06), 0.070, '#d8342c' if i % 3 else '#7dc84a', 16)
def crate_open(T, s=0.52):
    h = s / 2
    for i, (c, n) in enumerate((((0, 0.05, 0), (0, 1, 0)), ((h - 0.05, h, 0), (-1, 0, 0)), ((-h + 0.05, h, 0), (1, 0, 0)), ((0, h, h - 0.05), (0, 0, -1)), ((0, h, -h + 0.05), (0, 0, 1)))):
        c, n = np.array(c), np.array(n, float); u = np.array([n[1] + n[2], n[0], 0.0]) if n[2] == 0 else np.array([1.0, 0, 0]); v = np.cross(n, u); P = np.array([c + (u * a + v * b) * (h - 0.04) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); F = _facing(P, [(0, 1, 2, 3)], n); T.add((P, F, np.full(4, 0.62)), (P, F), OAK)
    box(T, -h, 0, -h, h, 0.035, h, OAK, skip='Y', layer='toon')
    for ry in (0, 90, 180, 270):
        with T.at(0, 0, 0, ry=ry):
            for i in range(2): bar(T, (-h, 0.13 + 0.25 * i, h - 0.02), (h, 0.13 + 0.25 * i, h - 0.02), 0.235, 0.035, '#a06e3e', (0, 0, 1), skip='xX' + ('z' if i else ''), layer='toon', crook=0.004, tone=0.9 + 0.15 * i)

# ─── Gates ──────────────────────────────────────────────────────────

GATE = 4.5
@thing('gatePost', 40)
def _(T):
    for y0, y1, r in ((0, 0.18, 0.33), (0.17, 0.34, 0.27)): stone(T, (0, (y0 + y1) / 2, 0), (r * 2, y1 - y0, r * 2), STONE, skip='y', crook=0.05, r=0.03)
    bar(T, (0, 0.32, 0), (0, 3.14, 0), 0.30, 0.30, OAK, (0, 0, 1), layer='toon', skip='xX', deep=0.010, r=0.035, taper=0.92)
    for y in (0.62, 2.70): turned_(T, [(y - 0.05, 0.207), (y - 0.045, 0.220), (y + 0.045, 0.215), (y + 0.05, 0.200)], IRON, 4, lo=[1, 2], cap=False, skin=None) if y < 1 else None
@thing('gateBrace', 12)
def _(T): bar(T, (0, 2.10, 0), (0.82, 3.08, 0), 0.15, 0.13, OAK_D, (0, 0, 1), skip='xX', layer='toon', tone=1.1, bend=0.0)
@thing('gateBeam', 120, a='#c9503c')
def _(T):
    """The beam and its little roof for a gate 4.5 m wide (stretched to the road)."""
    w = GATE / 2
    bar(T, (-w - 0.50, 3.23, 0), (w + 0.50, 3.23, 0), 0.34, 0.34, OAK, (0, 0, 1), layer='toon', skip='Z', deep=0.010, r=0.03, seg=2, bend=0.0, crook=0.02)
    for q in (0, 180):
        with T.at(0, 3.78, 0, ry=q):
            with T.at(0, 0, 0, rx=42): shingles(T, GATE + 1.3, 0.60, 2, 9, '#c9503c', role='a', butt=False, over=0.06, vary=0.22, t=0.045)
    for s in (-1, 1): bar(T, (0, 3.80, 0), (s * (w + 0.70), 3.86, 0), 0.16, 0.11, OAK_D, skip='yx', layer='toon', tone=1.15)
@thing('gateBoard', 60, on='air')
def _(T):
    """The town's board, hung under the beam (its mark comes on top)."""
    for i in range(3): bar(T, (-0.78, 2.31 + 0.19 * i, 0), (0.78, 2.31 + 0.19 * i, 0), 0.186, 0.07, '#dfc48c', (0, 0, 1), layer='toon', skip='zZ' if i == 1 else ('Z' if i == 0 else 'z') + ('' if i else ''), crook=0.008, tone=(0.92, 1.05, 0.98)[i])
    for s in (-1, 1): bent_rod(T, [(s * 0.55, 2.58, 0), (s * 0.55, 3.08, 0)], 0.022, IRON, 3, caps=False)
@thing('markSun', 40, on='wall')
def _(T):
    _disc_z(T, 0.17, '#ffd24a', 0.035)
    for i in range(8): a = i * math.pi / 4; P = np.array([(math.cos(a - 0.22) * 0.185, math.sin(a - 0.22) * 0.185, 0.02), (math.cos(a + 0.22) * 0.185, math.sin(a + 0.22) * 0.185, 0.02), (math.cos(a) * 0.29, math.sin(a) * 0.29, 0.02)]); T.add((P, [(0, 1, 2)], np.array([0.9, 1.0, 1.15])), (P, [(0, 1, 2)]), '#f5a42a')
def _disc_z(T, r, col, z, n=10, c=(0, 0)):
    a = 2 * math.pi * np.arange(n) / n; P = np.concatenate([[(c[0], c[1], z + r * 0.10)], np.stack([c[0] + r * np.cos(a), c[1] + r * np.sin(a), np.full(n, z)], axis=1)]); F = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]; T.add((P, F, np.array([1.15] + [0.95 + 0.12 * math.sin(q) for q in a])), (P, F), col, 'flat', 'fixed', 40, 40)
@thing('markLeaf', 40, on='wall')
def _(T):
    R = [(0, 0.27), (0.075, 0.19), (0.17, 0.17), (0.12, 0.08), (0.205, 0.0), (0.12, -0.05), (0.12, -0.15), (0.0, -0.17)]; p = R + [(-x, y) for x, y in R[-2:0:-1]]
    for q, c in ((1, '#58a83f'), (-1, '#7cc95a')): h = [(x * q, y) for x, y in R]; P = np.array([(x, y, 0.02 + (0.03 if x == 0 else 0)) for x, y in h]); F = _facing(P, _ears(np.array(h) if q < 0 else np.array(h)[:, :]) if q < 0 else [f[::-1] for f in _ears(np.array(h)[::-1])] and _ears_any(h), (0, 0, 1)); T.add((P, F), (P, F), c, 'flat', 'fixed', 60, 60)
    bar(T, (0, -0.16, 0.03), (0, -0.27, 0.03), 0.035, 0.03, OAK_D, (0, 0, 1), skin=None, skip='xXy')
def _ears_any(h):
    A = np.array(h, float); s = np.sum(A[:, 0] * np.roll(A[:, 1], -1) - np.roll(A[:, 0], -1) * A[:, 1])
    if s >= 0: return _ears(A)
    n = len(A); return [tuple(n - 1 - i for i in f) for f in _ears(A[::-1])]
@thing('markAnvil', 40, on='wall')
def _(T):
    p = [(-0.12, -0.21), (0.12, -0.21), (0.10, -0.15), (0.055, -0.11), (0.055, -0.03), (0.17, 0.0), (0.17, 0.10), (-0.10, 0.10), (-0.24, 0.07), (-0.10, 0.0), (-0.055, -0.03), (-0.055, -0.11), (-0.10, -0.15)]
    slab(T, p, 0.045, 0.04, '#4f4e5e', skin=None, back=False)
@thing('gatePillar', 70)
def _(T):
    S = '#96929e'
    for i in range(5): w = 0.76 if i % 2 == 0 else 0.70; stone(T, (0, 0.32 + i * 0.642, 0), (w, 0.652, w), S, skip='yY' if i % 2 else 'y', crook=0.022, r=0.04, ry=(1.5, -2, 1, -1, 2, -1.5)[i], tone=(0.95, 1.08, 0.88, 1.04, 0.92, 1.06)[i])
    stone(T, (0, 3.30, 0), (0.88, 0.20, 0.88), '#a8a4b0', skip='', crook=0.02, r=0.04)
@thing('gateLintel', 50)
def _(T):
    w = GATE / 2
    for i, (a, b) in enumerate(((-w - 0.2, -w / 3), (-w / 3, w / 3), (w / 3, w + 0.2))): stone(T, ((a + b) / 2, 3.60, 0), (b - a - 0.01, 0.42, 0.50 + 0.03 * (i == 1)), '#8d8996', skip='xX' if i == 1 else 'X' if i == 0 else 'x', crook=0.012, r=0.03, tone=(0.94, 1.08, 0.98)[i])
@thing('fireBowl', 40)
def _(T):
    """A bowl for the fires on the pillars (0.5 wide)."""
    turned_(T, [(0, 0.13), (0.05, 0.12), (0.10, 0.19), (0.20, 0.25), (0.20, 0.20), (0.16, 0.19)], IRON, 6, lo=[0, 3, 4], cap=True, layer='toon', skin=None, capcol='#5a2416', tone=1.1)
@thing('garland', 60, on='air')
def _(T):
    """Flowers on a sagging line, 4.5 m wide, in front of the beam."""
    w = GATE / 2; bent_rod(T, [(-w + 0.1, 3.02, 0.22), (-w / 2, 2.84, 0.22), (0, 2.79, 0.22), (w / 2, 2.84, 0.22), (w - 0.1, 3.02, 0.22)], 0.025, '#4f8f3c', 3, caps=False)
    for i in range(9): x = -w + 0.15 + (i / 8) * (2 * w - 0.3); blossom(T, (x, 3.02 - math.sin(i / 8 * math.pi) * 0.23, 0.25), 0.115, FLOWERS[i % 3], (0, 0.45, 1), i)
