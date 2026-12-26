"""
What the towns' houses, fences and walls are made of (roadmap #310). A house keeps the size and the plan the game gives it (houses.ts):
it is put together from these parts, stretched to fit. Parts called "unit" fill 0..1 on each axis (x along, y up or across, z out of the
wall) and are laid by townDraw's `unit`; the others are in metres at the size written beside them.
"""
WALLP = '#f4e7c6'
TIMBER, BASE, ROOF, SHUT = '#7a4e2e', '#a89a84', '#c9503c', '#5e9c6a'

def in_unit(T, size, make):
    """Sculpt at a real size, keep it as a unit part."""
    with T.at(0, 0, 0, s=tuple(1 / q for q in size)): make()

# ─── Timber, stone ───────────────────────────────────────────────────

def _timber(T, ends):
    """A beam on a wall: its edges hewn off, never quite straight."""
    def make():
        bar(T, (0, 0, 0.035), (1.6, 0, 0.035), 0.13, 0.07, TIMBER, (0, 0, 1), role='a', r=0.016, crook=0.0, deep=0.006, low=False)
        P = np.array([(0, -0.065, 0), (1.6, -0.065, 0), (1.6, 0.065, 0), (0, 0.065, 0), (0, -0.047, 0.07), (1.6, -0.052, 0.07), (1.6, 0.046, 0.07), (0, 0.053, 0.07)])
        F = [(4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6)] + ([(1, 2, 6, 5), (3, 0, 4, 7)] if ends else [])
        k = Thing(); bar(k, (0, 0, 0.035), (1.6, 0, 0.035), 0.13, 0.07, TIMBER, (0, 0, 1), r=0.016, crook=0.0, deep=0.006); h = k.pieces[0]['hi']
        T.pieces.pop(); T.add(h, (P, F), TIMBER, 'flat', 'a', 40, 20)
    in_unit(T, (1.6, 0.13, 0.07), make)
@thing('timber', 8, on='air', a=TIMBER)
def _(T): _timber(T, False)
@thing('timberEnds', 10, on='air', a=TIMBER)
def _(T): _timber(T, True)

def _block(T, size, seed, role='a', col='#a7a6ae', top=True, bevel=0.14):
    """One dressed stone standing out of a wall: a crooked face, its edges struck off all round. Unit."""
    rn = _rng(seed); w, h, d = size
    def make():
        P, F = _box_hi((w / 2, h / 2, d / 2 + 0.01), min(0.03, d * 0.6), [8, 5, 1]); P = P + (w / 2, h / 2, d / 2 - 0.01)
        n = noise3(P, 0.08, seed); P[:, 2] += np.where(P[:, 2] > d * 0.5, -0.010 * np.maximum(n, 0), 0)
        b = bevel * min(w, h); q = [(x + (b if i in (0, 3) else -b) * rn.uniform(0.6, 1.3), y + (b if i < 2 else -b) * rn.uniform(0.6, 1.3), d) for i, (x, y) in enumerate(((0, 0), (w, 0), (w, h), (0, h)))]
        L = np.array([(0, 0, 0), (w, 0, 0), (w, h, 0), (0, h, 0)] + q); G = [(4, 5, 6, 7), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        q[0], q[1] = (q[0][0], 0.01, d), (q[1][0], 0.01, d); L[4:6] = q[:2]
        T.add((P, F, 1 + 0.10 * noise3(P, 0.16, seed + 1)), (L, G), col, 'flat', role, 40, 14)
    in_unit(T, size, make)
@thing('block1', 10, on='wall', a='#a7a6ae')
def _(T): _block(T, (0.80, 0.40, 0.045), 3)
@thing('block2', 10, on='wall', a='#a7a6ae')
def _(T): _block(T, (0.80, 0.40, 0.045), 8)

@thing('plinth', 14, a=BASE)
def _(T):
    """The stones at a house's foot, 1.5 m of them. Unit."""
    def make():
        rn = _rng(6); x = 0.0; P, F, tn, L, G, lt = [], [], [], [], [], []; m = 0
        for i, w in enumerate((0.55, 0.42, 0.53)):
            p, f = _box_hi((w / 2 - 0.008, 0.195, 0.06), 0.03, [6, 4, 1]); p = p + (x + w / 2, 0.195 + 0.0, 0.01); p[:, 2] += 0.006 * noise3(p, 0.09, i); t = (0.88, 1.10, 0.98)[i]
            P.append(p); F += [tuple(m + j for j in q) for q in f]; m += len(p); tn.append(np.full(len(p), t) * (1 + 0.08 * noise3(p, 0.15, i)))
            h = 0.40 - 0.02 * (i % 2); z = 0.070 - 0.008 * (i == 1); b = len(L); g = 0.018
            L += [(x, 0, z), (x + w, 0, z), (x + w - g, h - 0.03, z), (x + g, h - 0.03, z), (x + g, h - 0.03, z), (x + w - g, h - 0.03, z), (x + w - g, h, 0.0), (x + g, h, 0.0)]; G += [(b, b + 1, b + 2, b + 3), (b + 4, b + 5, b + 6, b + 7)]; lt += [0.70 * t, 0.70 * t, 1.0 * t, 1.0 * t] + [1.22 * t] * 4; x += w
        T.add((np.concatenate(P), F, np.concatenate(tn)), (np.array(L, float), G, np.array(lt)), BASE, 'flat', 'a', 40, 20)
    in_unit(T, (1.5, 0.40, 0.07), make)
@thing('step', 12, a=BASE)
def _(T):
    """A slab to step on, unit, its middle at the origin (x and z -0.5..0.5)."""
    def make(): stone(T, (0, 0.08, 0), (1.2, 0.16, 0.31), BASE, skip='y', crook=0.03, r=0.02, layer='toon', role='a')
    with T.at(0, 0, 0, s=(1 / 1.2, 1 / 0.16, 1 / 0.31)): make()

# ─── Openings ──────────────────────────────────────────────────────

@thing('window', 56, on='wall', a=TIMBER)
def _(T):
    """Around an opening 0.6 wide and 0.66 high (its sill's middle at the origin): frame, cross, sill. Role a: the wood."""
    w, h = 0.60, 0.66; K = dict(role='a', deep=0.004, r=0.012)
    bar(T, (-w / 2 - 0.13, h + 0.045, 0.05), (w / 2 + 0.13, h + 0.050, 0.05), 0.11, 0.115, TIMBER, (0, 0, 1), skip='yZ', crook=0.008, tone=1.08, **K)
    for s in (-1, 1): bar(T, (s * (w / 2 + 0.04), -0.05, 0.045), (s * (w / 2 + 0.035), h, 0.045), 0.085, 0.09, TIMBER, (0, 0, 1), skip='xXy', crook=0.006, **K)
    bar(T, (0, 0, 0.03), (0, h, 0.03), 0.045, 0.04, TIMBER, (0, 0, 1), skip='xXyzZ', crook=0, **K)
    bar(T, (-w / 2, h * 0.56, 0.035), (w / 2, h * 0.56, 0.035), 0.045, 0.045, TIMBER, (0, 0, 1), skip='xXyzZ', crook=0, **K)
    bar(T, (-w / 2 - 0.14, -0.08, 0.085), (w / 2 + 0.14, -0.075, 0.085), 0.075, 0.18, TIMBER, (0, 0, 1), skip='yZ', crook=0.006, tone=1.18, **K)
@thing('shutter', 18, on='wall', a=SHUT)
def _(T):
    """One shutter, hung at x = 0 and open to the right, 0.31 wide and 0.66 high."""
    w, h = 0.31, 0.66; K = dict(role='a', deep=0.004)
    for i in range(3): bar(T, (w * (i + 0.5) / 3 + 0.01, 0.005 * (i % 2), 0.045), (w * (i + 0.5) / 3 + 0.01, h - 0.012 * (i % 2), 0.045), w / 3 * 0.97, 0.05, SHUT, (0, 0, 1), skip='xXyzZ', r=0.010, crook=0.002, tone=(0.90, 1.08, 0.98)[i], **K)
    bar(T, (w / 2 + 0.01, 0, 0.040), (w / 2 + 0.01, h, 0.040), w, 0.050, SHUT, (0, 0, 1), role='a', skin=None, skip='xyY', dens=0.3, crook=0, tone=0.72)
    for y in (0.15, 0.80): bar(T, (0.03, h * y, 0.080), (w - 0.01, h * y, 0.080), 0.075, 0.026, SHUT, (0, 0, 1), skip='xXyzZ', r=0.008, crook=0.002, tone=1.16, **K)
@thing('flowerBox', 64, on='wall')
def _(T):
    """Under a window 0.6 wide: its upper edge at y = 0."""
    w = 0.72
    for i in range(2): bar(T, (-w / 2, -0.17 + 0.085 * i, 0.27), (w / 2, -0.168 + 0.085 * i, 0.27 + 0.01 * i), 0.09, 0.03, OAK, (0, 0, 1), skip='xXyzZ', crook=0.003, tone=(0.86, 1.06)[i], r=0.008)
    for s in (-1, 1): bar(T, (s * w / 2, -0.13, 0.06), (s * w / 2, -0.13, 0.28), 0.18, 0.03, OAK_D, (s, 0, 0), skip='xXyzZ', crook=0.002)
    for s in (-0.17, 0.17): clump(T, (s, 0.0, 0.17), 0.18, '#4b9440', 16, layer='flat', sy=0.42, turn=s * 9); T.pieces[-1]['lo'] = None
    # Low: one ragged cushion of leaves that looks over the box's edge.
    xs = np.linspace(-0.35, 0.35, 6); P = np.array([q for i, x in enumerate(xs) for q in ((x, -0.075 if i % 2 else -0.015, 0.292), (x * 0.96, 0.050 + 0.030 * (i % 2), 0.195), (x * 0.98, -0.01, 0.07))]); F = _facing(P, [(3 * i + k, 3 * i + 3 + k, 3 * i + 4 + k, 3 * i + 1 + k) for i in range(5) for k in range(2)], (0, 1, 0.4)); T.pieces[-1]['lo'] = (P, F, np.array([(0.78, 1.22, 0.9)[k % 3] * (0.92, 1.08)[(k // 3) % 2] for k in range(len(P))]), True)
    for i in range(5): blossom(T, (-0.28 + 0.14 * i, 0.075 + 0.035 * (i % 2), 0.20 + 0.05 * math.sin(i * 4)), 0.075, FLOWERS[(i * 2) % 5], (0.3 * math.sin(i * 3), 0.6, 0.8), i)
@thing('windowBoards', 24, on='wall')
def _(T):
    """Planks nailed over an opening 0.6 by 0.66."""
    for a, b, c, z in (((-0.38, 0.12), (0.38, 0.50), '#8a7258', 0.115), ((-0.38, 0.60), (0.38, 0.20), '#735d45', 0.150)): bar(T, (*a, z), (*b, z), 0.14, 0.03, c, (0, 0, 1), skip='y', r=0.008, crook=0.012); stud(T, (a[0] + 0.05, a[1] + 0.02, z + 0.02), (b[0] - 0.05, b[1], z + 0.02), r=0.012)

def _door(T, w, h, n, double):
    K = dict(role='a', deep=0.005)
    for i in range(n):
        x = -w / 2 + w * (i + 0.5) / n; bar(T, (x, 0.01, 0.025), (x, h, 0.025), w / n * 0.965, 0.05, '#8a5a34', (0, 0, 1), skip='xXyzZ', r=0.010, crook=0.003, tone=(0.86, 1.08, 0.94, 1.12, 0.90)[i % 5], **K)
    bar(T, (0, 0, 0.012), (0, h, 0.012), w, 0.02, '#3a261a', (0, 0, 1), skip='xXyzZ', skin=None, dens=0.3, crook=0, tone=0.7)
    for y in (0.36, h - 0.36):
        for s in ((-1, 1) if double else (-1,)):
            x0, x1 = (s * w / 2 * 0.97, s * 0.07) if double else (-w / 2 + 0.02, w / 2 - 0.13)
            P = [(x0, y - 0.045), (x0, y + 0.045), (x1, y + 0.012), (x1, y - 0.012)]; slab(T, P, 0.075, 0.02, IRON, skin=None, back=False, edges=False, tone=1.15); stud(T, *[(x0 + (x1 - x0) * q, y, 0.078) for q in (0.08, 0.35, 0.62)], r=0.014)
    for x in ((-0.09, 0.09) if double else (w / 2 - 0.13,)): orb(T, (x, h * 0.50, 0.085), 0.046, '#d8b04a', 8)
    if double: bar(T, (0, 0, 0.062), (0, h, 0.062), 0.05, 0.03, OAK_D, (0, 0, 1), skip='xXyzZ', skin=None, crook=0)
@thing('door', 48, on='wall', a='#8a5a34')
def _(T): _door(T, 0.92, 1.72, 4, False)
@thing('doorDouble', 60, on='wall', a='#8a5a34')
def _(T): _door(T, 1.15, 1.90, 4, True)
@thing('doorFrame', 30, on='wall', a=TIMBER)
def _(T):
    """Around an opening 1 wide and 1.75 high. Role a: its wood or stone."""
    w, h = 1.0, 1.75; K = dict(role='a', deep=0.006, r=0.02)
    for s in (-1, 1): bar(T, (s * (w / 2 + 0.065), 0, 0.05), (s * (w / 2 + 0.055), h + 0.02, 0.05), 0.13, 0.10, TIMBER, (0, 0, 1), skip='xXy', crook=0.010, tone=(1.0, 1.06)[s > 0], **K)
    bar(T, (-w / 2 - 0.22, h + 0.075, 0.07), (0, h + 0.10, 0.07), 0.16, 0.14, TIMBER, (0, 0, 1), skip='yXZ', crook=0.006, tone=1.14, **K)
    bar(T, (0, h + 0.10, 0.07), (w / 2 + 0.22, h + 0.075, 0.07), 0.16, 0.14, TIMBER, (0, 0, 1), skip='yxZ', crook=0.006, tone=1.08, **K)
@thing('doorBoards', 36, on='wall')
def _(T):
    for i in range(3): s = 1 if i % 2 else -1; bar(T, (-0.52, 0.43 + i * 0.44 + 0.09 * s, 0.07 + 0.035 * i), (0.52, 0.43 + i * 0.44 - 0.09 * s, 0.07 + 0.035 * i), 0.15, 0.03, ('#735d45', '#8a7258')[i % 2], (0, 0, 1), skip='y', crook=0.012, r=0.008)

# ─── Roofs ──────────────────────────────────────────────────────────

def _tiles(T, cuts, ends, t=1.0, point=0.0):
    """A patch of one row of shingles. Unit: x across, y up the slope (0: the row's foot), z out of it (1: one step)."""
    P, F, tn, Q, G, qt = [], [], [], [], [], []; m = 0
    for k in range(len(cuts) - 1):
        a, b, e = cuts[k], cuts[k + 1], ends[k]; tw = (0.10, -0.08, 0.05, -0.10)[k % 4]; s = (0.84, 1.10, 0.96, 1.16)[k % 4]
        q, f = _box_hi((0.5, 0.5, 0.5), 0.10, [6, 6, 1]); u, v, w = q[:, 0] * 0.965 + 0.5, q[:, 1] + 0.5, q[:, 2] + 0.5
        lift = 0.16 + (0.84 + tw * (2 * u - 1)) * (1 - v); y = -e + (1.04 + e) * v - point * (1 - np.abs(2 * u - 1)) * (1 - v) + 0.02 * (2 * u - 1) ** 2 * (1 - v)
        X = np.stack([a + (b - a) * u, y, lift - 0.62 * (1 - w) * (1 - 0.6 * v) + 0.10 * np.sin(math.pi * np.clip(u, 0, 1)) * (1 - v) * w], axis=1); f = _outw(X, f)
        P.append(X); F += [tuple(m + i for i in g) for g in f]; m += len(X); tn.append(s * (0.80 + 0.26 * (1 - v)) * (1 - 0.10 * (np.abs(noise3(np.stack([u * 0.5, v * 0.08, u * 0], axis=1), 0.05, k)) < 0.2)))
        z0, z1 = 1.0 - tw, 1.0 + tw; i = len(Q); Q += [(a, -e, z0), (b, -e * 0.96, z1), (b, 1.04, 0.16), (a, 1.04, 0.16)]; G.append((i, i + 1, i + 2, i + 3)); qt += [1.10 * s, 1.04 * s, 0.82 * s, 0.86 * s]
        i = len(Q); Q += [(a, -e, z0), (b, -e * 0.96, z1), (b, -e * 0.9 + 0.02, 0.0), (a, -e * 0.9 + 0.02, 0.0)]; G.append((i, i + 3, i + 2, i + 1)); qt += [0.55 * s] * 4
    T.add((np.concatenate(P), F, np.concatenate(tn)), (np.array(Q), G, np.array(qt)), ROOF, 'flat', 'a', 34, 15)
@thing('tiles1', 12, on='air', a=ROOF)
def _(T): _tiles(T, [0, 0.36, 0.66, 1.0], [0.10, 0.24, 0.05])
@thing('tiles2', 12, on='air', a=ROOF)
def _(T): _tiles(T, [0, 0.30, 0.68, 1.0], [0.20, 0.06, 0.26])
@thing('ridge', 16, on='air', a='#8e3a2c')
def _(T):
    """The cap along a roof's ridge: x 0..1 (stretched), its foot at y = 0, 0.26 wide and 0.15 high."""
    P, F, tn = [], [], []; n = 7
    for i in range(n):
        p, f = _box_hi((0.5 / n * 0.97, 0.07, 0.13), 0.02, [2, 1, 4]); p = p + ((i + 0.5) / n, 0.07 + 0.012 * (i % 2), 0); p[:, 1] -= np.abs(p[:, 2]) * 0.55; m = sum(len(q) for q in P); P.append(p); F += [tuple(m + j for j in q) for q in f]; tn.append(np.full(len(p), (0.90, 1.10, 1.0)[i % 3]))
    L = []; G = []
    for i, x in enumerate((0, 0.34, 0.68, 1.0)): y = (0.02, 0.0, 0.012, 0.03)[i]; L += [(x, -0.06 + y, 0.135), (x, 0.145 + y, 0.045), (x, 0.145 + y, -0.045), (x, -0.06 + y, -0.135)]
    for i in range(3): b = 4 * i; G += [(b + j, b + 4 + j, b + 5 + j, b + 1 + j) for j in range(3)]
    G += [(0, 1, 2, 3), (15, 14, 13, 12)]; L = np.array(L); G = _outward(L - L.mean(0), G)
    T.add((np.concatenate(P), F, np.concatenate(tn)), (L, G), '#8e3a2c', 'flat', 'a', 34, 20)

@thing('thatch', 350, a='#dcb04c')
def _(T):
    """A thatch in the game's unit: x and z -1..1 at the eaves, y -0.15..1, its ridge along x. Straw in four coats, each hanging over the next."""
    # Height, bulge beyond the ball (under a hem it steps in, at the hem it stands out), light.
    lev = [(-0.15, 0.90, 0.62), (-0.12, 1.02, 1.10), (0.11, 0.955, 0.70), (0.14, 1.035, 1.12), (0.37, 0.95, 0.72), (0.40, 1.04, 1.14), (0.63, 0.95, 0.74), (0.66, 1.05, 1.16), (0.88, 1.0, 1.0), (0.985, 0.9, 0.90)]
    def ring(n, y, r, hi, j):
        a = 2 * math.pi * (np.arange(n) + (0.5 if not hi else 0.0)) / n; c, s = np.cos(a), np.sin(a); e = 0.55; t = max(0.0, y)
        x = np.sign(c) * np.abs(c) ** e; z = np.sign(s) * np.abs(s) ** e; k = 16 / n; q = np.arange(n) * k
        jag = 0.024 * np.sin(q * 5.1 + j) + 0.018 * np.sin(q * 2.3 + 2 * j)
        kx = (1 - 0.32 * t ** 1.5) * (1 + 0.45 * t ** 4); kz = 1 - 0.62 * t ** 1.3
        # (`r` beyond the ball's own: how the coats bulge and step in.)
        b = math.sqrt(max(0.02, 1 - max(0, y) ** 2)); rr = b * r + jag * 0.8
        return np.stack([x * rr * kx, y + jag * (0.9 if j in (0, 1, 3, 5, 7) else 0.2), z * rr * kz], axis=1)
    def mk(n, hi):
        L = []
        if hi:
            for (y0, r0, _a), (y1, r1, _b) in zip(lev[:-1], lev[1:]):
                m = max(1, int((y1 - y0) / 0.05)); L += [(y0 + (y1 - y0) * i / m, r0 + (r1 - r0) * i / m) for i in range(m)]
            L.append(lev[-1][:2])
        else: L = [q[:2] for q in lev]
        P = [ring(n, y, r, hi, min(range(len(lev)), key=lambda i: abs(lev[i][0] - y))) for y, r in L]; F = [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(P) - 1) for i in range(n)]
        V_ = np.concatenate(P + [np.array([[0, 1.0, 0]])]); e = len(V_) - 1; z = (len(P) - 1) * n; F += [(z + i, e, z + (i + 1) % n) for i in range(n)]; return (V_, F) if hi else (V_, F, np.array([q[2] * (1 + 0.05 * math.sin(i * 2.6 + q[0] * 9)) for q in lev for i in range(n)] + [0.95]))
    H = mk(96, True); N = _vnormals(H[0], _tris(H[1])); a = np.arctan2(H[0][:, 2], H[0][:, 0]); g = noise3(np.stack([a * 1.6, H[0][:, 1] * 0.12, 0 * a], axis=1), 0.035, 3); P = H[0] + N * (0.012 * g)[:, None]
    y = H[0][:, 1]; coat = np.select([y < 0.115, y < 0.375, y < 0.635], [(y + 0.15) / 0.265, (y - 0.115) / 0.26, (y - 0.375) / 0.26], (y - 0.635) / 0.365)
    T.add((P, H[1], (1.16 - 0.36 * np.clip(coat, 0, 1)) * (1 + 0.14 * g)), mk(16, False), '#dcb04c', 'toon', 'a', 50, 26)
@thing('thatchRidge', 30, on='air', a='#c08a36')
def _(T):
    """The roll along a thatch's ridge, x -0.5..0.5, tied with withies."""
    turned_(T, [(-0.5, 0.10), (-0.46, 0.135), (0.0, 0.12), (0.46, 0.135), (0.5, 0.10)], '#c08a36', 6, lo=[0, 2, 4], M=LIE_X, cap=True, foot=True, role='a', skin=None, tone=lambda P, N: 1 + 0.18 * np.sin(P[:, 0] * 60) * (np.abs(N[:, 0]) < 0.5))
@thing('chimney', 16, on='air', a='#a8786a')
def _(T):
    """A chimney's brickwork, 0.5 square and 0.5 high (piled up to the height it needs). Role a: its stone."""
    for j in range(2):
        for ry in (0, 90, 180, 270):
            with T.at(0, 0, 0, ry=ry):
                q = 0.5 if (j + ry // 90) % 2 else 0.30; e = 0.012 * (j % 2)
                P = np.array([(-0.25 - e, 0.25 * j, 0.25 + e), (0.25 + e, 0.25 * j, 0.25 + e), (0.25 + e, 0.25 * j + 0.25, 0.25 + e), (-0.25 - e, 0.25 * j + 0.25, 0.25 + e)])
                p, f = _box_hi((0.25, 0.122, 0.03), 0.02, [4, 3, 1]); h = p + (0, 0.25 * j + 0.125, 0.222 + e); T.add((h, f, np.full(len(h), 1.0)), (P, [(0, 1, 2, 3)]), '#a8786a', 'toon', 'a', 34, 20, tone=(0.86, 1.10, 0.98, 1.04, 1.12, 0.90, 1.06, 0.94)[j * 4 + ry // 90])
@thing('chimneyTop', 40, on='air', a='#a8786a')
def _(T):
    """Its cap and pot, standing on y = 0."""
    stone(T, (0, 0.07, 0), (0.70, 0.14, 0.70), '#a8786a', skip='y', crook=0.03, r=0.025, role='a', tone=0.92)
    turned_(T, [(0.13, 0.16), (0.36, 0.125), (0.38, 0.155), (0.44, 0.15)], '#b0603e', 6, lo=[0, 1, 2, 3], cap=True, capcol='#2a2024', skin=None, layer='toon')

# ─── Signs, banners, light ─────────────────────────────────────────────

@thing('signArm', 34, on='wall')
def _(T):
    """The bracket over a hanging board: its arm at y = 0, out from the wall."""
    bar(T, (0, 0, 0), (0, 0.01, 0.72), 0.075, 0.075, OAK_D, (0, 1, 0), skip='x', crook=0.004)
    bent_rod(T, [(0, -0.36, 0.02), (0, -0.20, 0.20), (0, -0.04, 0.40)], 0.022, IRON, 3, caps=False)
    for x in (-0.20, 0.20): bent_rod(T, [(x * 0.2, -0.02, 0.29), (x, -0.13, 0.29)], 0.014, IRON, 3, caps=False)
@thing('signBoard', 40, on='air', a=TIMBER)
def _(T):
    """The board, its painted face at z = 0.02, 0.62 by 0.52. Role a: its rim."""
    w, h = 0.31, 0.26; p = [(-w, -h * 0.80), (-w * 0.80, -h), (w * 0.80, -h), (w, -h * 0.80), (w * 0.97, h), (-w * 0.97, h)]
    slab(T, p, 0.0, 0.05, TIMBER, 'flat', 'a', tone=1.15)
    slab(T, [(x * 0.84, y * 0.82) for x, y in p], 0.02, 0.02, '#f0dfb4', back=False, edges=False, tone=1.0)
@thing('wallArm', 12, on='wall')
def _(T): bent_rod(T, [(0, 0.0, 0), (0, 0.07, 0.16), (0, 0.045, 0.27)], 0.024, IRON, 3, caps=False)
@thing('banner', 40, on='wall', a='#3f5fd6', b='#ffd84a')
def _(T):
    """A school's banner, 0.68 wide and 1.1 long, its pole at y = 0.03. Role a: the cloth, b: its stripe and fringe."""
    bent_rod(T, [(-0.46, 0.03, 0.09), (0.46, 0.03, 0.09)], 0.032, OAK_D, 4)
    for s in (-1, 1): orb(T, (s * 0.48, 0.03, 0.09), 0.05, '#d8b04a', 8)
    def S(u, v): d = 0.20 * (1 - np.abs(2 * u - 1)); L = 1.1; y = -(1 - v) * (L - d * (1 - v)); return np.stack([(u - 0.5) * 0.68 * (1 + 0.03 * (1 - v)), y, 0.085 + 0.028 * np.sin(u * 10 + 0.6) * (1 - v) + 0.012], axis=1)
    cloth(T, S, '#3f5fd6', (24, 24), (2, 2), 0.012, role='a', both=False, uvtone=lambda u, v: 1.0 + 0.15 * np.sin(u * 10 + 2) * (1 - 0.6 * v))
    for v0, v1, dz in ((0.86, 0.93, 0.020),): cloth(T, lambda u, v: S(u, v0 + (v1 - v0) * v) + (0, 0, dz), '#ffd84a', (24, 2), (2, 1), 0.01, role='b', both=False)
    for s in (0, 1): cloth(T, lambda u, v, s=s: S(s * 0.5 + 0.5 * u, 0.09 * v) + (0, 0, 0.018), '#ffd84a', (12, 2), (1, 1), 0.01, role='b', both=False, tone=0.94)
@thing('awningStripe', 6, on='air', a='#3f7fd6')
def _(T):
    """One stripe of an awning: x 0..1 across, from the wall (y 0, z 0.02) down to its hem (y -0.38, z 0.85) and a tongue."""
    def S(u, v): t = 1 - v; k = np.clip(t / 0.86, 0, 1); d = np.clip((t - 0.86) / 0.14, 0, 1); return np.stack([u, -0.38 * k - 0.055 * np.sin(math.pi * k) - d * (0.06 + 0.11 * np.sin(math.pi * np.clip(u, 0, 1))), 0.02 + 0.83 * k + 0.02 * d], axis=1)
    u, v = np.meshgrid(np.linspace(0, 1, 7), np.linspace(0, 1, 22)); P = S(u.ravel(), v.ravel()); F = [(j * 7 + i, j * 7 + i + 1, (j + 1) * 7 + i + 1, (j + 1) * 7 + i) for j in range(21) for i in range(6)]
    L = np.array([(0, -0.38, 0.85), (1, -0.38, 0.85), (1, -0.235, 0.42), (0, -0.235, 0.42), (1, 0, 0.02), (0, 0, 0.02), (0.5, -0.55, 0.87)]); T.add((P, F, 0.90 + 0.14 * np.sin(u.ravel() * math.pi) + 0.06 * v.ravel()), (L, [(0, 1, 2, 3), (3, 2, 4, 5), (0, 6, 1), (1, 6, 0)]), '#3f7fd6', 'flat', 'a', 60, 25)
@thing('strut', 8, on='air')
def _(T):
    """An awning's iron strut in the plane x = 0: from the wall (y -0.48) to the hem."""
    bent_rod(T, [(0, -0.60, 0.02), (0, -0.50, 0.45), (0, -0.395, 0.80)], 0.024, IRON, 3, caps=False)

@thing('rose', 90, on='wall')
def _(T):
    """A chapel's round window, 0.5 in radius: stone tracery round panes (the panes are rosePane)."""
    S = '#cfc5b2'; n = 10
    turned_(T, [(0.0, 0.565), (0.07, 0.55), (0.10, 0.50), (0.10, 0.445), (0.03, 0.435)], S, n, lo=[1, 2, 4], cap=False, M=LIE_Z, skin='stone', phase=0.0, layer='flat')
    for k in range(5): a = math.pi / 5 * k; c, s = math.cos(a), math.sin(a); bar(T, (-c * 0.45, -s * 0.45, 0.040 + 0.008 * k), (c * 0.45, s * 0.45, 0.040 + 0.008 * k), 0.05, 0.035, S, (0, 0, 1), skin='stone', skip='xXyzZ', crook=0.0)
    _disc_z(T, 0.10, S, 0.099, 6)
@thing('rosePane', 10, on='air')
def _(T):
    n = 10; cs = ('#ffd27a', '#ff9a6a', '#8ad0f0', '#ffd27a', '#e88ab0')
    for i in range(n): a, b = (2 * math.pi * (i + q) / n for q in (0, 1)); P = np.array([(0, 0, 0.044), (0.45 * math.cos(a), 0.45 * math.sin(a), 0.044), (0.45 * math.cos(b), 0.45 * math.sin(b), 0.044)]); T.add((P, [(0, 1, 2)]), (P, [(0, 1, 2)]), cs[i % 5], 'glow')
@thing('belfry', 100, on='air', a='#f2ead8', b=ROOF)
def _(T):
    """A bell cote, its middle over the origin, its foot 0.4 below. Roles: a its walls, b its roof."""
    for x in (-0.31, 0.31): box(T, x - 0.085, -0.40, -0.37, x + 0.085, 0.74, 0.37, '#f2ead8', grain='y', role='a', layer='toon', skin='stone', skip='xX', crook=0.008)
    box(T, -0.23, -0.40, -0.35, 0.23, 0.16, 0.35, '#f2ead8', role='a', layer='toon', skin='stone', skip='xXy', crook=0.0); box(T, -0.23, 0.60, -0.35, 0.23, 0.74, 0.35, '#f2ead8', role='a', layer='toon', skin='stone', skip='xXyY', crook=0.0)
    turned_(T, [(0.22, 0.165), (0.27, 0.135), (0.40, 0.10), (0.48, 0.05)], '#e0ac40', 7, lo=[0, 2, 3], cap=False, skin=None, tone=1.1)
    for q in range(4):
        with T.at(0, 1.52, 0, ry=90 * q):
            def S(u, v): w = 0.56 * (1 - v) + 0.02 * v; k = 0.10 * np.sin(math.pi * v); return np.stack([(u - 0.5) * 2 * w, -0.86 * (1 - v) - k * 0.5, 0.56 * (1 - v) + 0.02 - k * 0.6], axis=1)
            cloth(T, S, ROOF, (14, 20), (1, 2), 0.02, 'toon', 'b', both=False, uvtone=lambda u, v: 0.84 + 0.30 * ((v * 5) % 1 < 0.6) + 0.08 * np.sin(u * 30 + np.floor(v * 5) * 2), soft_lo=12)
    P = np.array([(-0.55, 0.66, 0.55), (0.55, 0.66, 0.55), (0.55, 0.66, -0.55), (-0.55, 0.66, -0.55)]); T.add((P, [(3, 2, 1, 0)]), (P, [(3, 2, 1, 0)]), OAK_D)
    orb(T, (0, 1.58, 0), 0.075, '#ffd04a', 16, tone=1.1)
@thing('dormer', 44, on='air', a=WALLP, b=ROOF)
def _(T):
    """A dormer's house, its front at z = 0, its foot at y = 0, 0.95 wide (the window comes on top). Roles: a wall, b roof."""
    w, h = 0.475, 0.90
    p = [(-w, 0), (w, 0), (w, h), (0, h + 0.47), (-w, h)]; slab(T, p, 0.0, 0.03, WALLP, 'toon', 'a', skin=None, back=False, edges=False)
    for s in (-1, 1): P = np.array([(s * w, 0, 0), (s * w, 0, -0.9), (s * w, h, -0.9), (s * w, h, 0)]); F = _facing(P, [(0, 1, 2, 3)], (s, 0, 0)); T.add((P, F), (P, F), WALLP, 'toon', 'a', tone=0.92)
    for s in (0, 180):
        with T.at(0, h + 0.55, -0.42, ry=90 + s):
            with T.at(0, 0, 0, rx=45.5): shingles(T, 1.16, 0.80, 2, 2, ROOF, role='b', butt=True, under=False, vary=0.16, over=0.05, t=0.045)
    for s in (-1, 1): bar(T, (0, h + 0.545, 0.14), (s * (w + 0.13), h - 0.05, 0.14), 0.10, 0.06, TIMBER, (0, 0, 1), skip='xXy' , crook=0.004)
    bar(T, (0, h + 0.56, 0.19), (0, h + 0.57, -1.0), 0.13, 0.08, OAK_D, skip='yX', crook=0.004)

# ─── What a sign shows (on the board's face, z = 0 up; about 0.36 across) ───────

def flat(T, p, c, z=0.03, t=0.03, tone=1.0, role='fixed', edges=True): slab(T, p, z, t, c, skin=None, back=False, edges=edges, tone=tone, role=role)
def dome(T, x, y, r, c, z=0.02, n=8, k=0.45, tone=1.0, role='fixed'):
    """A low dome of flat faces: a ball pressed onto the board."""
    a = 2 * math.pi * (np.arange(n) + 0.5) / n
    def mk(m, rings): b = 2 * math.pi * (np.arange(m) + 0.5) / m; P = [np.stack([x + r * math.cos(t) * np.cos(b), y + r * math.cos(t) * np.sin(b), np.full(m, z + r * k * math.sin(t))], axis=1) for t in rings] + [np.array([[x, y, z + r * k]])]; e = len(rings) * m; return np.concatenate(P), [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for j in range(len(rings) - 1) for i in range(m)] + [((len(rings) - 1) * m + i, (len(rings) - 1) * m + (i + 1) % m, e) for i in range(m)]
    T.add(mk(20, np.linspace(0, 1.3, 6)), mk(n, [0.0, 0.75]), c, 'flat', role, 50, 40, tone)
def ring_z(T, r0, r1, c, z, n=8, role='fixed'):
    a = 2 * math.pi * np.arange(n) / n; P = np.concatenate([np.stack([r * np.cos(a), r * np.sin(a), np.full(n, q)], axis=1) for r, q in ((r1, z - 0.02), (r1 * 0.97, z), (r0, z))]); F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2) for i in range(n)]; T.add((P, F), (P, F), c, 'flat', role, 40, 20)
def sword_z(T, a, b, w, z, col='#ccd5e4', guard='#d8b04a'):
    a, b = np.array(a, float), np.array(b, float); d = _u(b - a); q = np.array([-d[1], d[0]]); L = np.linalg.norm(b - a); g = a + d * L * 0.24
    for s, tn in ((1, 1.10), (-1, 0.84)): P = np.array([(*g, z + 0.02), (*(g + q * w * s), z), (*(b - d * w * 1.8 + q * w * s), z), (*b, z), (*(b - d * w * 1.8), z + 0.02)]); F = _facing(P, [(0, 1, 2, 4), (4, 2, 3)], (0, 0, 1)); T.add((P, F), (P, F), col, 'flat', 'fixed', 10, 10, tn)
    for c, x0, x1, ww in ((guard, -0.06, 0.06, 0.018),): P = np.array([(*(g + q * x0 - d * ww), z + 0.028), (*(g + q * x1 - d * ww), z + 0.028), (*(g + q * x1 + d * ww), z + 0.028), (*(g + q * x0 + d * ww), z + 0.028)]); F = _facing(P, [(0, 1, 2, 3)], (0, 0, 1)); T.add((P, F), (P, F), c)
    P = np.array([(*(a - q * 0.014), z + 0.01), (*(a + q * 0.014), z + 0.01), (*(g + q * 0.014), z + 0.01), (*(g - q * 0.014), z + 0.01)]); F = _facing(P, [(0, 1, 2, 3)], (0, 0, 1)); T.add((P, F), (P, F), '#6a3a2c')
SHIELD = [(-0.15, 0.15), (0, 0.18), (0.15, 0.15), (0.14, -0.02), (0, -0.19), (-0.14, -0.02)]
def shield_(T, face, rim): flat(T, SHIELD, rim); flat(T, [(x * 0.80, y * 0.80) for x, y in SHIELD], face, 0.045, edges=False)
DROP = [(0, 0.19), (0.055, 0.07), (0.115, -0.03), (0.105, -0.11), (0.05, -0.165), (-0.05, -0.165), (-0.105, -0.11), (-0.115, -0.03), (-0.055, 0.07)]
EMBLEMS = {
    'smith': lambda T: flat(T, [(-0.13, -0.17), (0.13, -0.17), (0.11, -0.115), (0.06, -0.09), (0.06, -0.02), (0.16, 0.01), (0.16, 0.09), (-0.09, 0.09), (-0.22, 0.065), (-0.09, 0.0), (-0.06, -0.02), (-0.06, -0.09), (-0.11, -0.115)], '#4f4e5e', 0.04, 0.04),
    'armor': lambda T: (dome(T, 0, 0.03, 0.145, '#b6c0d2', n=8), flat(T, [(-0.145, -0.02), (0.145, -0.02), (0.12, -0.16), (0.05, -0.10), (-0.05, -0.10), (-0.12, -0.16)], '#98a2b6', 0.05), flat(T, [(-0.10, 0.0), (0.10, 0.0), (0.10, 0.035), (-0.10, 0.035)], '#22202c', 0.085, 0.01), flat(T, [(-0.015, 0.13), (0.015, 0.13), (0.03, 0.21), (-0.05, 0.20)], '#c9483a', 0.05)),
    'weapons': lambda T: (sword_z(T, (-0.19, -0.19), (0.18, 0.18), 0.030, 0.02), sword_z(T, (0.19, -0.19), (-0.18, 0.18), 0.030, 0.055)),
    'trinkets': lambda T: (ring_z(T, 0.075, 0.12, '#e8b63e', 0.045, 8), flat(T, [(-0.05, 0.09), (0.05, 0.09), (0.085, 0.14), (0.0, 0.205), (-0.085, 0.14)], '#4fc8f0', 0.06, tone=1.1)),
    'healer': lambda T: (dome(T, 0, -0.05, 0.13, '#5fd070', n=8, k=0.5), flat(T, [(-0.035, 0.05), (0.035, 0.05), (0.030, 0.13), (-0.030, 0.13)], '#dfe9ee', 0.05), flat(T, [(-0.05, 0.13), (0.05, 0.13), (0.045, 0.18), (-0.045, 0.18)], '#a06a3a', 0.06), flat(T, [(-0.065, -0.07), (0.065, -0.07), (0.065, -0.03), (-0.065, -0.03)], '#ffffff', 0.095, 0.01, edges=False), flat(T, [(-0.02, -0.115), (0.02, -0.115), (0.02, 0.015), (-0.02, 0.015)], '#ffffff', 0.100, 0.01, edges=False)),
    'tavern': lambda T: (flat(T, [(-0.12, -0.17), (0.07, -0.17), (0.08, 0.07), (-0.13, 0.07)], '#c8842e', 0.05, 0.05), *[flat(T, [(-0.125, y), (0.075, y), (0.075, y + 0.03), (-0.125, y + 0.03)], '#6d6a7a', 0.062, 0.01, edges=False) for y in (-0.14, 0.0)], dome(T, -0.07, 0.10, 0.07, '#fff6e2', 0.02, 6, 0.7), dome(T, 0.03, 0.105, 0.075, '#fff6e2', 0.02, 6, 0.7), flat(T, [(0.08, 0.03), (0.16, 0.02), (0.17, -0.11), (0.08, -0.13), (0.08, -0.09), (0.125, -0.08), (0.12, -0.01), (0.08, 0.0)], '#8a5a2a', 0.04)),
    'guard': lambda T: (shield_(T, '#3f63d8', '#d8dfec'), flat(T, [(-0.022, -0.13), (0.022, -0.13), (0.022, 0.13), (-0.022, 0.13)], '#ffd24a', 0.058, 0.01, edges=False), flat(T, [(-0.105, 0.03), (0.105, 0.03), (0.105, 0.07), (-0.105, 0.07)], '#ffd24a', 0.067, 0.01, edges=False)),
    'black': lambda T: (dome(T, 0, -0.05, 0.135, '#8a6238', n=8, k=0.5), flat(T, [(-0.04, 0.06), (0.04, 0.06), (0.09, 0.16), (0.02, 0.13), (-0.05, 0.17), (-0.08, 0.13)], '#6a4a2c', 0.05), flat(T, [(-0.055, 0.045), (0.055, 0.045), (0.05, 0.08), (-0.05, 0.08)], '#d9b45a', 0.065), _disc_z(T, 0.05, '#ffd24a', 0.095, 6, (0.0, -0.05))),
}
A_ = dict(role='a')
CLASS_MARKS = {
    'aegis': lambda T: (shield_(T, '#3f63d8', '#d8dfec'), flat(T, [(-0.024, -0.12), (0.024, -0.12), (0.024, 0.12), (-0.024, 0.12)], '#ffd84a', 0.058, 0.01, edges=False, **A_), flat(T, [(-0.10, 0.03), (0.10, 0.03), (0.10, 0.075), (-0.10, 0.075)], '#ffd84a', 0.067, 0.01, edges=False, **A_)),
    'pyro': lambda T: (flat(T, [(0.01, 0.21), (0.05, 0.09), (0.09, 0.12), (0.125, -0.03), (0.08, -0.14), (-0.07, -0.14), (-0.125, -0.02), (-0.07, 0.06), (-0.05, 0.02)], '#ff7a3a', 0.04, **A_), flat(T, [(0.0, 0.08), (0.05, -0.02), (0.04, -0.10), (-0.04, -0.10), (-0.06, -0.03)], '#ffe07a', 0.055, edges=False)),
    'shadow': lambda T: (sword_z(T, (0, 0.21 - 0.42), (0, 0.21), 0.034, 0.03, '#dfe4f0', '#9c7bff'),),
    'sovereign': lambda T: (flat(T, [(-0.15, -0.10), (0.15, -0.10), (0.18, 0.12), (0.08, 0.02), (0.0, 0.17), (-0.08, 0.02), (-0.18, 0.12)], '#ffb04a', 0.045, 0.04, **A_), dome(T, 0, -0.045, 0.035, '#ff4a6a', 0.045, 6), dome(T, 0.09, -0.045, 0.025, '#5fd8ff', 0.045, 6), dome(T, -0.09, -0.045, 0.025, '#5fd8ff', 0.045, 6)),
    'blood': lambda T: (flat(T, DROP, '#ff4a6a', 0.045, 0.04, **A_), flat(T, [(-0.06, -0.02), (-0.03, 0.0), (-0.04, -0.09), (-0.07, -0.08)], '#ffd0d8', 0.058, 0.01, edges=False)),
    'aether': lambda T: (ring_z(T, 0.06, 0.125, '#4ff0c8', 0.05, 8, 'a'), *[flat(T, [(math.cos(a - 0.19) * 0.115, math.sin(a - 0.19) * 0.115), (math.cos(a - 0.14) * 0.18, math.sin(a - 0.14) * 0.18), (math.cos(a + 0.14) * 0.18, math.sin(a + 0.14) * 0.18), (math.cos(a + 0.19) * 0.115, math.sin(a + 0.19) * 0.115)], '#4ff0c8', 0.035, edges=False, **A_) for a in np.arange(8) * math.pi / 4]),
    'geo': lambda T: (flat(T, [(-0.19, -0.14), (0.02, -0.14), (-0.04, 0.10), (-0.10, 0.06)], '#c79a5a', 0.03, tone=0.8, **A_), flat(T, [(-0.10, -0.14), (0.18, -0.14), (0.10, 0.05), (0.04, 0.18), (-0.03, 0.05)], '#c79a5a', 0.05, **A_), flat(T, [(0.10, 0.05), (0.04, 0.18), (-0.03, 0.05), (0.02, 0.075), (0.05, 0.03)], '#f8f4ec', 0.063, 0.01, edges=False)),
    'chrono': lambda T: (flat(T, [(-0.12, 0.15), (0.12, 0.15), (0.0, 0.0)], '#5fd8ff', 0.04, **A_), flat(T, [(-0.12, -0.15), (0.12, -0.15), (0.0, 0.0)], '#5fd8ff', 0.04, tone=0.85, **A_), *[flat(T, [(-0.15, y), (0.15, y), (0.15, y + 0.035), (-0.15, y + 0.035)], '#d8b04a', 0.055) for y in (0.15, -0.185)]),
    'gem': lambda T: (*[(lambda P: T.add((P, _facing(P, [(0, 1, 2)], (0, 0, 1))), (P, _facing(P, [(0, 1, 2)], (0, 0, 1))), '#7f9cff', 'flat', 'a', 5, 5, q))(np.array([(0, 0, 0.075), a, b])) for a, b, q in (((0, 0.19, 0.01), (0.14, 0.02, 0.01), 1.15), ((0.14, 0.02, 0.01), (0, -0.19, 0.01), 0.82), ((0, -0.19, 0.01), (-0.14, 0.02, 0.01), 0.92), ((-0.14, 0.02, 0.01), (0, 0.19, 0.01), 1.28))],),
}
for _k, _f in EMBLEMS.items(): thing('em-' + _k, 40, on='wall')(lambda T, f=_f: f(T))
for _k, _f in CLASS_MARKS.items(): thing('cl-' + _k, 40, on='wall', a='#ffb04a')(lambda T, f=_f: f(T))

# ─── The forge's mouth ─────────────────────────────────────────────────

@thing('forge', 190)
def _(T):
    """The hearth against the forge's back wall (z = 0, out along +z), its floor at y = 0: stones, coals, a hood, bellows, tools, coal."""
    S = '#7d747a'
    for i, (y, w, d) in enumerate(((0.12, 0.96, 0.78), (0.36, 0.90, 0.74), (0.60, 0.98, 0.80))): stone(T, (0, y, d / 2), (w, 0.245, d), S, skip='yz' + ('Y' if i < 2 else ''), crook=0.02, r=0.03, tone=(0.9, 1.08, 1.0)[i])
    rn = _rng(3)
    P = np.array([(-0.36, 0.735, 0.68), (0.36, 0.735, 0.68), (0.36, 0.735, 0.10), (-0.36, 0.735, 0.10)]); T.add((P, [(0, 1, 2, 3)]), (P, [(0, 1, 2, 3)]), '#ff7a22', 'glow')
    for i in range(6): T.add(_ball_mesh((-0.26 + 0.105 * i, 0.75, 0.28 + 0.2 * (i % 2)), 0.075), None, '#2c2024') if i % 2 else orb(T, (-0.26 + 0.105 * i, 0.75, 0.28 + 0.16 * (i % 4)), 0.085, '#ffc23e', 8, layer='glow')
    for a, b, y0, y1 in ((0.50, 0.30, 0.88, 1.22), (0.30, 0.20, 1.22, 1.52)):
        Q = np.array([(-a, y0, a * 1.4), (a, y0, a * 1.4), (b, y1, b * 1.4), (-b, y1, b * 1.4), (-a, y0, 0), (a, y0, 0), (b, y1, 0), (-b, y1, 0)]); F = [(0, 1, 2, 3), (1, 5, 6, 2), (4, 0, 3, 7)]; T.add((Q, F), (Q, F), '#57505a', 'toon', tone=0.9 if y0 < 1 else 1.0)
    # Bellows, and tongs and hammers on a rail over them.
    with T.at(0.78, 0.30, 0.38, ry=10):
        turned_(T, [(0.0, 0.25), (0.035, 0.25), (0.07, 0.20), (0.16, 0.22), (0.19, 0.25), (0.225, 0.25)], '#7a4a30', 7, lo=[0, 2, 4, 5], cap=True, capcol=OAK_L, skin=None)
        bent_rod(T, [(-0.05, 0.22, 0.10), (0.02, 0.30, 0.40)], 0.022, OAK_D, 3)
    bar(T, (0.46, 1.20, 0.06), (1.10, 1.20, 0.06), 0.07, 0.06, OAK_D, (0, 0, 1), skip='yxX')
    for i in range(3): x = 0.56 + 0.22 * i; bar(T, (x, 1.18, 0.11), (x, 0.74, 0.12), 0.035, 0.03, (OAK_L, IRON_L, OAK_L)[i], (0, 0, 1), skip='xXy'); bar(T, (x - 0.07, 0.74, 0.12), (x + 0.07, 0.74, 0.12), 0.08, 0.06, IRON_L, (0, 0, 1), skin=None, skip='y')
@thing('coalSack', 34)
def _(T):
    turned_(T, [(0, 0.19), (0.12, 0.24), (0.28, 0.20), (0.35, 0.215)], '#8a7452', 6, lo=[0, 1, 2, 3], cap=False, skin=None, layer='flat', wob=0.04); clump(T, (0, 0.31, 0), 0.19, '#322c32', 16, layer='flat', sy=0.5)

# ─── Fences and walls (one step of the grid: x 0..1 along, stretched) ─────────────

CELL_M = 1.5
@thing('fencePost', 12, a='#f2ead8')
def _(T): turned_(T, [(0, 0.090), (0.80, 0.082), (0.94, 0.006)], '#f2ead8', 4, cap=False, role='a', layer='toon', phase=0.5)
@thing('pickets', 60, a='#f2ead8')
def _(T):
    """Rails and five pickets between two posts."""
    def make():
        for y in (0.25, 0.55): bar(T, (0, y, 0), (CELL_M, y + 0.01, 0), 0.075, 0.05, '#f2ead8', (0, 0, 1), role='a', skip='xXZ', crook=0.004, tone=0.86)
        for i in range(5):
            x = CELL_M * (i + 1) / 6; h = (0.70, 0.76, 0.72, 0.78, 0.70)[i]; w = 0.062; l = 0.012 * math.sin(i * 5)
            slab(T, [(x - w, 0.05), (x + w, 0.05), (x + w + l, h - 0.09), (x + l, h), (x - w + l, h - 0.09)], 0.05, 0.03, '#f2ead8', role='a', back=False, edges=False, seed=i, tone=(1.0, 0.92, 1.06, 0.96, 1.04)[i])
            P = np.array([(x - w, 0.05, -0.04), (x + w, 0.05, -0.04), (x + w + l, h - 0.09, -0.04), (x + l, h, -0.04), (x - w + l, h - 0.09, -0.04)]); F = _facing(P, [(0, 1, 2), (0, 2, 4), (4, 2, 3)], (0, 0, -1)); T.add((P, F), (P, F), '#f2ead8', 'flat', 'a', tone=0.94)
    with T.at(0, 0, 0, s=(1 / CELL_M, 1, 1)): make()
@thing('yardRails', 24, a='#8a5a34')
def _(T):
    with T.at(0, 0, 0, s=(1 / CELL_M, 1, 1)):
        for i, y in enumerate((0.42, 0.84)): bar(T, (0, y + 0.03 * (-1) ** i, 0.02 * (i * 2 - 1)), (CELL_M, y - 0.03 * (-1) ** i, 0.02 * (i * 2 - 1)), 0.115, 0.075, '#8a5a34', (0, 0, 1), role='a', skip='xX', crook=0.006, bend=0.0, tone=(0.92, 1.08)[i])
@thing('yardPost', 14, a='#6a4428')
def _(T): turned_(T, [(0, 0.105), (1.02, 0.092), (1.10, 0.055)], '#6a4428', 5, cap=True, role='a', layer='toon', tone=1.1)
@thing('dryWall', 40, a='#8a8890')
def _(T):
    """A low wall of field stones, both its sides seen."""
    with T.at(0, 0, 0, s=(1 / CELL_M, 1, 1)):
        for j, (cuts, y0, y1, d) in enumerate((((0, 0.62, 1.05, 1.5), 0.0, 0.27, 0.40), ((0, 0.84, 1.5), 0.25, 0.50, 0.36))):
            for i in range(len(cuts) - 1): w = cuts[i + 1] - cuts[i]; stone(T, ((cuts[i] + cuts[i + 1]) / 2, (y0 + y1) / 2 + 0.012 * (i % 2), 0), (w, y1 - y0, d + 0.03 * (i % 2)), '#8a8890', skip='y' + ('' if i == 0 else 'x') + ('' if i == len(cuts) - 2 else 'X') + ('Y' if j == 0 else ''), crook=0.035, r=0.04, role='a', tone=(0.90, 1.10, 0.98, 1.06, 0.88, 1.12)[j * 3 + i])
@thing('hedge', 40, a='#4f9a44')
def _(T):
    """A clipped hedge, tufts along its top."""
    n = 4
    def mk(nx, hi):
        x = np.linspace(0, 1, nx + 1); sec = [(0.0, 0.235), (0.42, 0.25), (0.64, 0.17), (0.64, -0.17), (0.42, -0.25), (0.0, -0.235)]; P = []
        for xx in x: w = 0.035 * math.sin(xx * 2 * math.pi * 2 + 1.0) * (0 < xx < 1) ; P += [(xx, y + (w + 0.02) * (y > 0.5) , z * (1 + w * 1.2)) for y, z in sec]
        m = len(sec); F = [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(nx) for j in range(m - 1)] + [tuple(range(m)), tuple(nx * m + j for j in range(m))]; P = np.array(P); F = _outward(P - (0.5, 0.3, 0), F); e = [f if np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]])[0] * (P[f[0]][0] - 0.5) > 0 else f[::-1] for f in F[-2:]]; return P, F[:-2] + e
    H = mk(40, True); P = H[0]; H2 = _reduce_none(P, H[1]); nn = noise3(H2[0] * (CELL_M, 1, 1), 0.07, 2); N = _vnormals(H2[0], _tris(H2[1])); L = mk(2, False)
    lt = np.array([(0.70, 0.98, 1.10, 1.02, 0.80, 0.62)[k % 6] * (0.90, 1.12, 0.96)[(k // 6) % 3] for k in range(len(L[0]))])
    T.add((H2[0] + N * (0.03 * nn)[:, None] * (1, 1, 1), H2[1], (1 + 0.24 * nn) * (0.82 + 0.42 * np.clip(H2[0][:, 1] / 0.64, 0, 1))), (*L, lt), '#4f9a44', 'toon', 'a', 30, 14)
    # Clumps of leaves, each a leaf-shaped facet a shade lighter or darker than the hedge (the high one has its own).
    for x, y, z, w, h, up, t in ((0.13, 0.672, 0.06, 0.13, 0.12, 1, 1.30), (0.36, 0.690, -0.06, 0.12, 0.11, 1, 0.90), (0.62, 0.676, 0.07, 0.14, 0.11, 1, 1.34), (0.86, 0.672, -0.05, 0.11, 0.12, 1, 0.94), (0.24, 0.27, 0.262, 0.12, 0.13, 0, 1.16), (0.72, 0.24, 0.262, 0.14, 0.14, 0, 0.80)):
        e = lambda a, b: (x + a * w, y - 0.004 * abs(b), z + b * h) if up else (x + a * w, y + b * h, z - 0.012 * b)
        P = np.array([e(-1, -0.15), e(-0.1, 1), e(1, 0.2), e(0.15, -1)]); F = _facing(P, [(0, 1, 2, 3)], (0, 1, 0) if up else (0, 0, 1)); T.add((P, F, np.full(4, t)), (P, F, np.array([0.94, 1.05, 1.0, 0.92]) * t), '#4f9a44', 'flat', 'a')
def _reduce_none(P, F):
    """Every face cut in four (twice), to carry leaves."""
    for _ in range(2):
        P = [tuple(p) for p in P]; at = {}; out = []
        def mid(a, b):
            k = (min(a, b), max(a, b))
            if k not in at: at[k] = len(P); P.append(tuple((np.array(P[a]) + np.array(P[b])) / 2))
            return at[k]
        for a, b, c in _tris(F): ab, bc, ca = mid(a, b), mid(b, c), mid(c, a); out += [(a, ab, ca), (ab, b, bc), (ca, bc, c), (ab, bc, ca)]
        F = [tuple(int(i) for i in t) for t in out]
    return np.array(P), F
@thing('wallCourse', 18, a='#9a948a')
def _(T):
    """One course of a town's wall, unit: x 0..1 along, y 0..1 high, z -0.5..0.5 thick; its face to +z, no top."""
    with T.at(0, 0, 0, s=(1 / CELL_M, 1 / 0.55, 1 / 0.8)):
        for s in (1,):
            cuts = (0, 0.58, 1.0, 1.5)
            for i in range(3):
                a, b = cuts[i], cuts[i + 1]; g = 0.0; z = 0.4 * s; o = (0.0, 0.022, 0.010)[i] * s
                p, f = _box_hi(((b - a) / 2 - 0.008, 0.268, 0.05), 0.04, [6, 5, 1]); h = p + ((a + b) / 2, 0.275, z + o - 0.05 * s + 0.0); P = np.array([(a, 0, z + o * 0.6), (b, 0, z + o * 0.6), (b - 0.01, 0.55, z + o), (a + 0.01, 0.55, z + o)]); F = _facing(P, [(0, 1, 2, 3)], (0, 0, s))
                T.add((h, f, 1 + 0.10 * noise3(h, 0.14, i + 4)), (P, F), '#9a948a', 'toon', 'a', 34, 10, tone=(0.86, 1.12, 0.97)[(i + (s < 0)) % 3])
@thing('wallCap', 14, a='#9a948a')
def _(T):
    """The flags along the top of a wall, unit (y 0: its top's foot, 0.1 high, z -0.5..0.5 of its thickness and a little over)."""
    with T.at(0, 0, 0, s=(1 / CELL_M, 1, 1 / 0.8)):
        for i, (a, b) in enumerate(((0.009, 1.491),)): stone(T, ((a + b) / 2, 0.045 + 0.008 * i, 0), (b - a, 0.10, 0.885), '#9a948a', skip='xXy', crook=0.003, r=0.025, role='a', tone=(1.02, 1.16)[i])
@thing('merlon', 10, a='#9a948a')
def _(T): stone(T, (0, 0.18, 0), (0.48, 0.40, 0.48), '#9a948a', skip='y', crook=0.05, r=0.045, role='a', tone=1.06)
@thing('pier', 36, a='#9a948a')
def _(T):
    """A pier, unit: its middle at the origin (x and z -0.5..0.5), 0..1 high, with its cap."""
    with T.at(0, 0, 0, s=(1 / 0.96, 1 / 2.0, 1 / 0.96)):
        for i, (y, h) in enumerate(((0.46, 0.92), (1.38, 0.92))): stone(T, (0, y, 0), (0.95 - 0.02 * (i % 2), h + 0.02, 0.95 - 0.02 * (i % 2)), '#9a948a', skip='yY', crook=0.012, r=0.05, role='a', tone=(0.90, 1.08, 0.98)[i])
        stone(T, (0, 1.92, 0), (1.07, 0.20, 1.07), '#9a948a', skip='y', crook=0.02, r=0.04, role='a', tone=1.12)

@thing('beamU', 12, on='air', a=TIMBER)
def _(T):
    """A free beam, unit: x 0..1, y and z -0.5..0.5; its long edges hewn unevenly."""
    with T.at(0, 0, 0, s=(1 / 1.6, 1 / 0.12, 1 / 0.12)): bar(T, (0, 0, 0), (1.6, 0, 0), 0.12, 0.12, TIMBER, role='a', r=0.014, crook=(0.0, 0.008, 0.008), deep=0.006)
@thing('rock1', 26, a='#6a645e')
def _(T):
    """A stone of radius 0.3, half in the ground."""
    pebble(T, (0, 0.10, 0), (0.30, 0.22, 0.26), '#6a645e', 5, lo=26, hi=600); T.pieces[-1]['role'] = 'a'
