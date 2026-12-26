"""
What stands in the towns' rooms (roadmap #310), to the measures of `interiors.ts`: front to +z, standing on y = 0. A part a builder needs in
several sizes is made at the size written beside it and stretched. Role a is the wood (or the cloth, the glass) the room asks for.
"""
W_, W_D, BRASS, LINEN, CLAY = '#a8743f', '#6a4428', '#d8b04a', '#f2ead8', '#c2683e'
A = dict(role='a')

# ─── What several of them share ─────────────────────────────────────

def puff(T, c, s, col, role='fixed', layer='flat', tone=1.0, flat_=0.55, e=0.45, ry=0.0):
    """A stuffed thing (a pillow, a cushion, a sack on its side): full in the middle, pinched at its corners. s: full sizes, c: its middle."""
    w, h, d = (q / 2 for q in s)
    def f(u, v): a = np.sign(np.cos(u)) * np.abs(np.cos(u)) ** e; b = np.sign(np.sin(u)) * np.abs(np.sin(u)) ** e; k = np.abs(np.cos(v)) ** 0.55; p = 1 + 0.05 * np.abs(np.sin(2 * u)) ** 6; return np.stack([w * a * k * p, h * np.sin(v), d * b * k * p], axis=1)
    U_, V_ = np.meshgrid(2 * math.pi * np.arange(24) / 24, np.linspace(-1.35, 1.50, 11)); P = f(U_.ravel(), V_.ravel()); F = [(j * 24 + i, (j + 1) * 24 + i, (j + 1) * 24 + (i + 1) % 24, j * 24 + (i + 1) % 24) for j in range(10) for i in range(24)] + [tuple(10 * 24 + i for i in range(24))[::-1]]
    L = np.array([(sx * w, -h * 0.1, sz * d) for sx, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1))] + [(sx * w * flat_, h, sz * d * flat_) for sx, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1))] + [(sx * w * 0.86, -h, sz * d * 0.86) for sx, sz in ((1, 1), (-1, 1), (-1, -1), (1, -1))])
    G = [(4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)] + [(8 + i, 8 + (i + 1) % 4, (i + 1) % 4, i) for i in range(4)]
    with T.at(*c, ry=ry): T.add((P, _outward(P, F)), (L, _outward(L, G)), col, layer, role, 60, 50, tone)

def panel(T, x0, y0, x1, y1, z, d, col, role='a', tone=1.0, inset=0.03):
    """A raised panel on a door or a drawer: its face d out, its edges sloping."""
    c = ((x0 + x1) / 2, (y0 + y1) / 2, z + d / 2 - 0.004); p, f = _box_hi(((x1 - x0) / 2, (y1 - y0) / 2, d / 2 + 0.004), min(0.012, d * 0.8), [5, 6, 1]); p = p + c
    L = np.array([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), (x0 + inset, y0 + inset, z + d), (x1 - inset, y0 + inset, z + d), (x1 - inset, y1 - inset, z + d), (x0 + inset, y1 - inset, z + d)])
    G = [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    T.add((p, f, 1 + 0.10 * np.sin(p[:, 1] * 2 + 14 * noise3(p * (1, 0.25, 1), 0.05, 4))), (L, G, np.array([0.80] * 4 + [1.0, 1.0, 1.10, 1.10]) * tone), col, 'flat', role, 30, 14)

def boards(T, x0, x1, z0, z1, y, t, cuts, tones, col, role='a', layer='toon'):
    """A top of boards (their upper side at y, t thick). High: board by board. Low: one box, its upper side a face to each board."""
    zs = [z0 + (z1 - z0) * q for q in (0, *cuts, 1)]
    for i in range(len(zs) - 1):
        a, b = zs[i], zs[i + 1]; e = 0.006 * ((i * 2) % 3 - 1); bar(T, (x0 - e, y - t / 2, (a + b) / 2), (x1 + e, y - t / 2, (a + b) / 2), (b - a) * 0.985, t, col, role=role, layer=layer, crook=0.002, r=0.014, tone=tones[i]); T.pieces[-1]['lo'] = None
        P = np.array([(x0, y, a), (x1, y, a), (x1, y, b), (x0, y, b)]); H, F, tn, _ = T.pieces[-1]['hi']
        T.add((P, [(3, 2, 1, 0)], np.full(4, tones[i])), (P, [(3, 2, 1, 0)], np.array([0.94, 1.0, 1.06, 1.0]) * tones[i] * 1.05), col, layer, role); T.pieces[-1]['hi'] = tuple(np.array(q) if k != 1 else q for k, q in enumerate((T.pieces[-1]['hi'][0] - (T.m[-1][:3, 1] * 0.012), *T.pieces[-1]['hi'][1:3]))) + (False,)
    P = np.array([(x, h, z) for h in (y, y - t) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]); F = _outward(P - P.mean(0), [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)]); F = [f if np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]]) @ (P[list(f)].mean(0) - P.mean(0)) >= 0 else f[::-1] for f in F]
    T.add((P * 1.0, F), (P, F, np.array([0.98] * 4 + [0.74] * 4)), col, layer, role, 30, 20)
def knob(T, x, y, z, r=0.028): orb(T, (x, y, z), r, BRASS, 8)
def leg4(T, x, z, h, r=0.034, col=W_, role='a', tone=0.86, n=4): turned_(T, [(0, r * 0.75), (h * 0.35, r * 1.25), (h * 0.55, r * 0.85), (h, r * 1.05)], col, n, lo=[0, 1, 3], cap=False, c=(x, 0, z), role=role, tone=tone)
def fbar(T, a, b, w, t, col, up=(0, 0, 1), **k): return bar(T, a, b, w, t, col, up, **k)

# ─── Seats, tables, beds ──────────────────────────────────────────────

@thing('chair', 104, a=W_)
def _(T):
    bar(T, (0, 0.45, -0.20), (0, 0.452, 0.21), 0.42, 0.06, W_, role='a', layer='toon', skip='', crook=0.006, r=0.02, tone=1.10)
    for x, z in ((-0.16, 0.16), (0.16, 0.16)): leg4(T, x, z, 0.43)
    for s in (-1, 1):
        bar(T, (s * 0.158, 0, -0.14), (s * 0.158, 0.43, -0.16), 0.055, 0.055, W_, (0, 0, 1), skip='xX', tone=0.82, crook=0.004, **A)
        bar(T, (s * 0.17, 0.47, -0.17), (s * 0.180, 1.03, -0.215), 0.055, 0.05, W_, (0, 0, 1), role='a', layer='toon', skip='x', crook=0.006, tone=1.02)
    for y, h, z in ((0.70, 0.085, -0.190), (0.90, 0.115, -0.206)): bar(T, (-0.155, y, z), (0.155, y + 0.004, z), h, 0.032, W_, (0, 0, 1), role='a', skip='xX', crook=0.004, tone=1.14)
@thing('tableTop', 40, a=W_)
def _(T):
    """A table's boards, x and z -0.5..0.5, their top at y = 0, 0.07 thick (y in metres), and the frame under them."""
    with T.at(0, 0, 0, s=(1 / 1.2, 1, 1 / 0.7)):
        boards(T, -0.60, 0.60, -0.35, 0.35, 0.0, 0.07, (0.335, 0.69), (1.00, 1.16, 1.07), W_)
        for s in (-1, 1): bar(T, (-0.53, -0.115, s * 0.245), (0.53, -0.115, s * 0.245), 0.10, 0.03, W_, (0, 0, s), skip='xXyzZ', crook=0.002, tone=0.74, **A)
@thing('tableLeg', 24, a=W_)
def _(T):
    """A turned leg, 1 high."""
    turned_(T, [(0, 0.036), (0.10, 0.030), (0.45, 0.062), (0.62, 0.040), (0.85, 0.046), (1.0, 0.046)], W_, 4, lo=[0, 2, 3, 5], cap=False, role='a', tone=0.92, phase=0.5)
@thing('roundTable', 96, a=W_)
def _(T):
    """1.2 across, 0.74 high."""
    plank_top(T, 0.705, 0.60, 0.07, 10, 4, W_); T.pieces[-1]['role'] = 'a'
    turned_(T, [(0.03, 0.12), (0.16, 0.075), (0.34, 0.105), (0.50, 0.07), (0.68, 0.11)], W_, 6, lo=[0, 1, 2, 4], cap=False, role='a', tone=0.90)
    for q in range(4):
        with T.at(0, 0, 0, ry=45 + 90 * q): bar(T, (0.05, 0.10, 0), (0.34, 0.035, 0), 0.075, 0.07, W_, role='a', skip='xy', tone=0.96, crook=0.003)
@thing('bedFrame', 170, a='#8a5a34')
def _(T):
    """1.15 by 1.95, its head to -z."""
    w, l = 1.15, 1.95; W = '#8a5a34'
    for s in (-1, 1): bar(T, (s * (w / 2 - 0.02), 0.25, -l / 2), (s * (w / 2 - 0.02), 0.25, l / 2), 0.20, 0.06, W, (s, 0, 0), role='a', layer='toon', skip='xXy', crook=0.004, tone=1.04)
    for z, h, t in ((-l / 2 - 0.04, 0.92, 0.075), (l / 2 + 0.035, 0.58, 0.065)):
        for s in (-1, 1):
            bar(T, (s * (w / 2 - 0.02), 0, z), (s * (w / 2 - 0.02), h + 0.06, z), 0.095, 0.095, W, (0, 0, 1), role='a', layer='toon', skip='x', crook=0.003, tone=0.92); orb(T, (s * (w / 2 - 0.02), h + 0.105, z), 0.062, W, 12, role='a', tone=1.2)
        n = 5
        for i in range(n): x = -w / 2 + 0.09 + (w - 0.18) * (i + 0.5) / n; k = 0.07 * (1 - ((i - 2) / 2) ** 2); bar(T, (x, 0.14, z), (x, h - 0.09 + k, z), (w - 0.18) / n * 0.97, t * 0.6, W, (0, 0, 1), role='a', skip='xXzZ', crook=0.002, tone=(0.96, 1.08, 1.0, 1.12, 0.94)[i])
        for a, b in ((-1, 0), (0, 1)): bar(T, (a * (w / 2 - 0.05), h - 0.05 + 0.08 * (a == 0), z), (b * (w / 2 - 0.05), h - 0.05 + 0.08 * (b == 0), z), 0.09, t * (1.05 if a else 1.29), W, (0, 0, 1), role='a', layer='toon', skip='xXy', crook=0.0, tone=1.18)
    puff(T, (0, 0.405, 0), (w - 0.09, 0.15, l - 0.03), LINEN, flat_=0.93, e=0.16, tone=1.0)
@thing('pillow', 18)
def _(T):
    """0.5 by 0.36, lying on y = 0."""
    puff(T, (0, 0.068, 0), (0.50, 0.145, 0.36), '#fffaf0', flat_=0.52)
@thing('sheetFold', 10, a='#fffaf0')
def _(T):
    """The sheet turned down over a quilt: x -0.5..0.5, 0.1 deep."""
    bar(T, (-0.5, 0.022, 0), (0.5, 0.022, 0), 0.12, 0.045, '#fffaf0', role='a', skip='y', skin=None, r=0.02, crook=0.004)
@thing('patch', 4, on='air', a='#c9483a')
def _(T):
    """One patch of a quilt (or a field of a cloth): x, y 0..1, its middle 1 up."""
    u, v = np.meshgrid(np.linspace(0, 1, 9), np.linspace(0, 1, 9)); u, v = u.ravel(), v.ravel(); k = np.clip(np.sin(math.pi * u) * np.sin(math.pi * v), 0, 1) ** 0.5
    P = np.stack([u, v, k], axis=1); F = [(j * 9 + i, j * 9 + i + 1, (j + 1) * 9 + i + 1, (j + 1) * 9 + i) for j in range(8) for i in range(8)]
    L = np.array([(0, 0, 0), (1, 0, 0), (1, 1, 0), (0, 1, 0), (0.5, 0.5, 1)], float)
    T.add((P, F, 0.80 + 0.30 * k), (L, [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], np.array([0.80, 0.80, 0.84, 0.84, 1.13])), '#c9483a', 'flat', 'a', 80, 80)
@thing('pleat', 8, on='air', a='#c9483a')
def _(T):
    """One fold of hanging cloth: x 0..1, y 0 (its hem)..1, z 0..1 out."""
    def S(u, v): return np.stack([u, v, (0.5 - 0.5 * np.cos(2 * math.pi * u)) * (1 - 0.45 * v ** 3)], axis=1)
    u, v = np.meshgrid(np.linspace(0, 1, 11), np.linspace(0, 1, 13)); u, v = u.ravel(), v.ravel(); F = [(j * 11 + i, j * 11 + i + 1, (j + 1) * 11 + i + 1, (j + 1) * 11 + i) for j in range(12) for i in range(10)]
    def tn(u, v): return (0.74 + 0.40 * (0.5 - 0.5 * np.cos(2 * math.pi * u))) * (0.86 + 0.16 * v)
    lu, lv = np.meshgrid([0, 0.5, 1], [0, 0.62, 1]); lu, lv = lu.ravel(), lv.ravel()
    T.add((S(u, v), F, tn(u, v)), (S(lu, lv), [(j * 3 + i, j * 3 + i + 1, (j + 1) * 3 + i + 1, (j + 1) * 3 + i) for j in range(2) for i in range(2)], tn(lu, lv)), '#c9483a', 'flat', 'a', 80, 80)
@thing('cot', 110, a='#5aa86a')
def _(T):
    """0.8 by 1.75; role a: the folded blanket."""
    w, l = 0.8, 1.75
    for s in (-1, 1): bar(T, (s * (w / 2 - 0.035), 0.28, -l / 2), (s * (w / 2 - 0.035), 0.28, l / 2), 0.09, 0.07, W_, (s, 0, 0), layer='toon', crook=0.004, tone=1.08)
    for s in (-1, 1): bar(T, (-w / 2 + 0.06, 0.28, s * (l / 2 - 0.05)), (w / 2 - 0.06, 0.28, s * (l / 2 - 0.05)), 0.08, 0.07, W_, (0, 0, s), skip='xXy', crook=0.002)
    for x in (-1, 1):
        for z in (-1, 1): bar(T, (x * (w / 2 - 0.06), 0, z * (l / 2 - 0.09)), (x * (w / 2 - 0.06), 0.26, z * (l / 2 - 0.09)), 0.065, 0.065, W_D, (0, 0, 1), skip='xX', crook=0.003, tone=1.2)
    puff(T, (0, 0.355, 0), (w - 0.10, 0.11, l - 0.06), LINEN, flat_=0.92, e=0.18); puff(T, (0, 0.445, -l / 2 + 0.22), (w - 0.24, 0.11, 0.30), '#fffaf0', flat_=0.55)
    for i in range(2): puff(T, (0.01 * i, 0.445 + 0.075 * i, l / 2 - 0.31), (w - 0.16 - 0.03 * i, 0.085, 0.38 - 0.02 * i), '#5aa86a', role='a', flat_=0.86, e=0.25, tone=(0.92, 1.08)[i])
@thing('bench1', 60, a='#8a5a34', b='#3f6fd6')
def _(T):
    """1.2 long, a cushion on it (b)."""
    W = '#8a5a34'; bar(T, (-0.6, 0.415, 0), (0.6, 0.415, 0), 0.40, 0.07, W, role='a', layer='toon', crook=0.004, tone=1.10)
    for s in (-1, 1): bar(T, (s * 0.49, 0, 0), (s * 0.48, 0.385, 0), 0.32, 0.08, W, (s, 0, 0), role='a', skip='xX', crook=0.004, tone=0.86)
    bar(T, (-0.47, 0.16, 0), (0.47, 0.16, 0), 0.07, 0.05, W, (0, 0, 1), role='a', skip='xX', crook=0.002, tone=0.78); puff(T, (0, 0.495, 0), (1.08, 0.095, 0.34), '#3f6fd6', role='b', flat_=0.86, e=0.22)
@thing('throne', 150, a='#6a3a2a', b='#ffb04a')
def _(T):
    """Roles: a its wood, b the class's colour on its back. 1 wide, 1.95 high."""
    W = '#6a3a2a'; K = dict(role='a', layer='toon')
    box(T, -0.50, 0, -0.35, 0.50, 0.46, 0.30, W, skip='yz', crook=0.004, tone=0.92, **K); bar(T, (-0.52, 0.47, -0.02), (0.52, 0.47, -0.02), 0.68, 0.06, W, role='a', skip='y', crook=0.003, tone=1.22)
    slab(T, [(-0.46, 0.50), (0.46, 0.50), (0.47, 1.62), (0.26, 1.82), (0, 1.93), (-0.26, 1.82), (-0.47, 1.62)], -0.17, 0.16, W, 'toon', 'a', tone=1.0)
    slab(T, [(-0.32, 0.72), (0.32, 0.72), (0.32, 1.52), (0.0, 1.72), (-0.32, 1.52)], -0.135, 0.03, '#ffb04a', role='b', skin=None, back=False, tone=0.92)
    for s in (-1, 1):
        bar(T, (s * 0.455, 0.46, -0.25), (s * 0.460, 1.84, -0.26), 0.11, 0.19, W, (0, 0, 1), role='a', skip='xy', crook=0.003, tone=1.10); orb(T, (s * 0.46, 1.90, -0.25), 0.085, BRASS, 16, tone=1.1)
        bar(T, (s * 0.445, 0.78, -0.18), (s * 0.445, 0.77, 0.33), 0.13, 0.09, W, role='a', skip='x', layer='toon', crook=0.004, tone=1.18); bar(T, (s * 0.445, 0.50, 0.24), (s * 0.445, 0.75, 0.25), 0.09, 0.09, W, (0, 0, 1), role='a', skip='xX', tone=0.94)
    puff(T, (0, 0.555, 0.07), (0.74, 0.115, 0.42), '#a82a3a', flat_=0.80, e=0.25)

# ─── Cupboards ────────────────────────────────────────────────────────

@thing('wardrobe', 120, a='#8a5a34')
def _(T):
    """1.05 wide, 1.94 high, 0.6 deep."""
    W = '#8a5a34'; w = 0.525
    box(T, -w, 0.08, -0.28, w, 1.84, 0.28, W, grain='y', role='a', layer='toon', skip='xXy', crook=0.003, tone=0.90)
    bar(T, (-w - 0.05, 1.885, 0.005), (w + 0.05, 1.885, 0.005), 0.65, 0.10, W, role='a', layer='toon', skip='z', crook=0.003, tone=1.18)
    for s in (-1, 1): box(T, s * 0.47 - 0.05, 0, 0.17, s * 0.47 + 0.05, 0.09, 0.27, W, grain='y', role='a', skip='xXy', tone=0.74)
    for s in (-1, 1):
        a, b = (-w + 0.05, -0.015) if s < 0 else (0.015, w - 0.05)
        panel(T, a, 0.14, b, 1.78, 0.28, 0.026, W, tone=1.04, inset=0.014); panel(T, a + 0.06, 0.26, b - 0.06, 0.92, 0.306, 0.020, W, tone=1.16); panel(T, a + 0.06, 1.02, b - 0.06, 1.66, 0.306, 0.020, W, tone=1.20); knob(T, s * 0.055, 0.97, 0.335, 0.032)
@thing('drawers', 110, a=W_)
def _(T):
    """0.9 wide, 0.9 high."""
    w = 0.45; box(T, -w, 0.06, -0.23, w, 0.84, 0.23, W_, grain='y', role='a', layer='toon', skip='xXy', crook=0.003, tone=0.90); bar(T, (-w - 0.03, 0.87, 0.005), (w + 0.03, 0.87, 0.005), 0.51, 0.065, W_, role='a', layer='toon', skip='yz', crook=0.003, tone=1.20)
    for s in (-1, 1): box(T, s * 0.38 - 0.045, 0, 0.10, s * 0.38 + 0.045, 0.07, 0.21, W_, grain='y', role='a', skip='xXy', tone=0.70)
    for i in range(3):
        y = 0.115 + i * 0.238; panel(T, -w + 0.045, y, w - 0.045, y + 0.208, 0.23, 0.028, W_, tone=(1.02, 1.12, 1.06)[i], inset=0.022)
        for s in (-1, 1): knob(T, s * 0.20, y + 0.105, 0.275, 0.028)
@thing('dresser', 170, a=W_)
def _(T):
    """1.15 wide, 1.97 high: a cupboard, open boards over it (their tops at 0.8, 1.18, 1.52; from z -0.23 to 0)."""
    w = 0.575; K = dict(role='a')
    box(T, -w, 0.04, -0.25, w, 0.755, 0.25, W_, grain='y', layer='toon', skip='xXy', crook=0.003, tone=0.92, **K); bar(T, (-w - 0.02, 0.775, 0.005), (w + 0.02, 0.775, 0.005), 0.53, 0.05, W_, layer='toon', skip='yz', crook=0.0, tone=1.20, **K)
    for s in (-1, 1): a, b = (-w + 0.05, -0.012) if s < 0 else (0.012, w - 0.05); panel(T, a, 0.10, b, 0.73, 0.25, 0.022, W_, tone=1.02, inset=0.012); panel(T, a + 0.055, 0.17, b - 0.055, 0.66, 0.272, 0.018, W_, tone=1.16); knob(T, s * 0.055, 0.46, 0.292, 0.027)
    for s in (-1, 1): box(T, s * (w - 0.028) - 0.028, 0.80, -0.25, s * (w - 0.028) + 0.028, 1.90, 0.0, W_, grain='y', layer='toon', skip='xXy', crook=0.003, tone=1.0, **K)
    for i in range(3): x0, x1 = -w + 0.055 + i * (2 * w - 0.11) / 3, -w + 0.055 + (i + 1) * (2 * w - 0.11) / 3; box(T, x0, 0.80, -0.25, x1 - 0.004, 1.90, -0.23, W_, grain='y', skip='xXyzZ', crook=0.0, tone=(0.70, 0.78, 0.66)[i], r=0.004, **K)
    bar(T, (-w - 0.04, 1.935, -0.125), (w + 0.04, 1.935, -0.125), 0.33, 0.07, W_, layer='toon', skip='z', crook=0.003, tone=1.20, **K)
    for y in (1.165, 1.505): bar(T, (-w + 0.05, y, -0.115), (w - 0.05, y, -0.115), 0.23, 0.03, W_, skip='xXz', crook=0.0, tone=1.14, **K)
@thing('trunk', 80, a='#8a5a34')
def _(T):
    """A family's box for linen, 0.9 wide."""
    W = '#8a5a34'; box(T, -0.45, 0, -0.22, 0.45, 0.28, 0.22, W, role='a', layer='toon', skip='yYz', tone=0.94, crook=0.004); box(T, -0.47, 0.28, -0.23, 0.47, 0.41, 0.235, W, role='a', layer='toon', skip='yz', tone=1.14, crook=0.006, bevel=0.04)
    for x in (-0.31, 0.31): box(T, x - 0.03, 0, 0.215, x + 0.03, 0.28, 0.24, IRON_L, grain='y', skin=None, skip='xXy')
    panel(T, -0.055, 0.19, 0.055, 0.33, 0.235, 0.02, BRASS, role='fixed')
@thing('desk', 120, a='#8a5a34')
def _(T):
    """1.1 wide, 0.78 high, drawers on the right."""
    W = '#8a5a34'
    boards(T, -0.55, 0.55, -0.30, 0.30, 0.78, 0.06, (0.48,), (1.05, 1.18), W)
    box(T, 0.11, 0, -0.27, 0.51, 0.72, 0.26, W, grain='y', role='a', layer='toon', skip='xXy', crook=0.003, tone=0.92)
    for i in range(3): y = 0.05 + i * 0.222; panel(T, 0.145, y, 0.475, y + 0.195, 0.26, 0.026, W, tone=(1.02, 1.12, 1.06)[i], inset=0.02); knob(T, 0.31, y + 0.10, 0.302, 0.026)
    for z in (-0.22, 0.22): leg4(T, -0.47, z, 0.72, 0.036, W)
    bar(T, (-0.50, 0.665, 0.25), (0.11, 0.665, 0.25), 0.09, 0.03, W, (0, 0, 1), role='a', skip='xXyzZ', crook=0.0, tone=0.80)
@thing('shelfBoard', 34, a='#8a5a34')
def _(T):
    """1.8 long, 0.28 deep, its top at y = 0, on two brackets."""
    W = '#8a5a34'; bar(T, (-0.9, -0.025, 0.14), (0.9, -0.025, 0.14), 0.28, 0.05, W, role='a', layer='toon', skip='z', crook=0.004, tone=1.14)
    for x in (-0.68, 0.68): bar(T, (x, -0.21, 0.02), (x, -0.05, 0.20), 0.05, 0.05, W, (0, 1, -1), role='a', skip='xX', crook=0.002, tone=0.80); bar(T, (x, -0.22, 0.02), (x, -0.05, 0.02), 0.05, 0.04, W, (0, 0, 1), role='a', skip='Xy', crook=0.0, tone=0.88)

# ─── What stands on shelves and tables ───────────────────────────────────────

@thing('book', 14, on='air', a='#c9483a')
def _(T):
    """Unit: x 0..1 thick, y 0..1 high, z 0..1 deep, its rounded back to +z."""
    with T.at(0, 0, 0, s=(1 / 0.075, 1 / 0.24, 1 / 0.21)):
        P, F = _box_hi((0.0375, 0.12, 0.105), 0.010, [2, 7, 3]); P = P + (0.0375, 0.12, 0.105); g = np.abs((P[:, 1] / 0.24 * 5) % 1 - 0.5) < 0.12; P[:, 2] += 0.008 * np.sin(math.pi * np.clip(P[:, 0] / 0.075, 0, 1)) * (P[:, 2] > 0.18)
        L = np.array([(0, 0, 0.196), (0.0375, 0, 0.215), (0.075, 0, 0.196), (0, 0.24, 0.196), (0.0375, 0.24, 0.215), (0.075, 0.24, 0.196), (0, 0, 0), (0.075, 0, 0), (0, 0.24, 0), (0.075, 0.24, 0)])
        T.add((P, F, 1 - 0.20 * g * (P[:, 2] > 0.19)), (L, [(0, 1, 4, 3), (1, 2, 5, 4), (2, 7, 9, 5), (6, 0, 3, 8)]), '#c9483a', 'flat', 'a', 40, 60)
        Q = np.array([(0, 0.24, 0), (0.075, 0.24, 0), (0.075, 0.24, 0.196), (0.0375, 0.24, 0.215), (0, 0.24, 0.196)]); Q2 = np.array([(0, 0.241, 0), (0.075, 0.241, 0), (0.075, 0.241, 0.196), (0, 0.241, 0.196)]); T.add((Q2, _facing(Q2, [(0, 1, 2, 3)], (0, 1, 0))), (Q, _facing(Q, [(0, 1, 2, 3, 4)], (0, 1, 0))), '#efe6d6')
        G = np.array([(-0.0006, 0.185, 0.207), (0.0375, 0.185, 0.226), (0.0756, 0.185, 0.207), (-0.0006, 0.203, 0.207), (0.0375, 0.203, 0.226), (0.0756, 0.203, 0.207)]); T.add((G, [(0, 1, 4, 3), (1, 2, 5, 4)]), (G, [(0, 1, 4, 3), (1, 2, 5, 4)]), '#e2bd58')
@thing('plateUp', 30, on='wall')
def _(T):
    """A plate on its edge, 0.2 across, its middle at the origin, its face to +z."""
    turned_(T, [(0, 0.035), (0.004, 0.060), (0.022, 0.100)], '#f6f2ea', 8, lo=[1, 2], cap=False, M=LIE_Z, skin=None); 
    a = 2 * math.pi * (np.arange(8) + 0.5) / 8; P = np.stack([0.063 * np.cos(a), 0.063 * np.sin(a), np.full(8, 0.004)], axis=1)
    for q in T.pieces: q['hi'] = (q['hi'][0], _facing(q['hi'][0], [tuple(f) for f in q['hi'][1].tolist()], (0, 0, 1)), q['hi'][2], q['hi'][3]); q['lo'] = (q['lo'][0], _facing(q['lo'][0], [tuple(f) for f in q['lo'][1]], (0, 0, 1)), *q['lo'][2:])
    for q in T.pieces: q['hi'] = (q['hi'][0], np.array(q['hi'][1]), *q['hi'][2:])
    T.add((P, [tuple(range(8))]), (P, [tuple(range(8))]), '#6f9fd0', tone=1.1)
@thing('dish', 26, on='air')
def _(T):
    """A plate laid for supper, 0.2 across, something on it."""
    turned_(T, [(0, 0.055), (0.016, 0.105), (0.014, 0.075)], '#f6f2ea', 7, lo=[0, 1], cap=True, skin=None, tone=1.0); clump(T, (0.01, 0.030, 0.0), 0.052, '#d8a04a', 16, layer='flat', sy=0.55)
    T.pieces[-1]['lo'] = T.pieces[-1]['lo']
@thing('bowl', 30, on='air')
def _(T): turned_(T, [(0, 0.045), (0.062, 0.085), (0.060, 0.070), (0.035, 0.06)], '#c98a5a', 6, lo=[0, 1, 3], cap=True, capcol='#7a4a2a', skin=None)
@thing('jar', 34, on='air', a='#c9b48a')
def _(T):
    """0.1 across, 0.17 high with its lid."""
    turned_(T, [(0, 0.044), (0.03, 0.052), (0.115, 0.050), (0.140, 0.038)], '#c9b48a', 6, lo=[0, 2, 3], cap=False, role='a', skin=None); turned_(T, [(0.138, 0.050), (0.165, 0.046)], '#9a6236', 6, lo=[0, 1], cap=True, skin=None)
@thing('potion', 30, on='air', a='#7dff8a')
def _(T):
    """The same size: a flask of something bright (its glass is drawn glowing)."""
    turned_(T, [(0, 0.040), (0.045, 0.054), (0.10, 0.022)], '#7dff8a', 6, lo=[0, 1, 2], cap=False, role='a', skin=None, layer='glow'); turned_(T, [(0.098, 0.022), (0.135, 0.021)], '#e8f0f4', 4, cap=False, skin=None); turned_(T, [(0.130, 0.026), (0.165, 0.022)], '#8a6a44', 4, lo=[0, 1], cap=True, skin=None)
@thing('bottle', 34, on='air', a='#4aa86a')
def _(T): turned_(T, [(0, 0.043), (0.115, 0.045), (0.150, 0.018), (0.19, 0.017)], '#4aa86a', 6, lo=[0, 1, 2, 3], cap=False, role='a', skin=None, tone=lambda P, N: 1 + 0.35 * (N[:, 2] > 0.6) * (N[:, 0] < 0)); turned_(T, [(0.18, 0.020), (0.212, 0.018)], '#c9a070', 4, lo=[0, 1], cap=True, skin=None)
@thing('crystal', 20, on='air', a='#b06aff')
def _(T):
    """A sample: two crystals, 0.2 high."""
    for x, h, r, q in ((0.0, 0.20, 0.045, 0.0), (0.045, 0.12, 0.032, 0.5)): turned_(T, [(0, r * 0.8), (h * 0.66, r), (h, 0.004)], '#b06aff', 4, cap=False, c=(x, 0, 0.0), role='a', skin=None, phase=q, soft=10, soft_lo=10)
@thing('sample', 16, on='air', a='#8a8f9a')
def _(T): clump(T, (0, 0.048, 0), 0.062, '#8a8f9a', 16, layer='flat', role='a', sy=0.8, vary=0.2)
@thing('candle', 34, on='air')
def _(T):
    """In its brass dish, 0.14 high without the flame."""
    turned_(T, [(0, 0.05), (0.020, 0.064), (0.012, 0.03)], BRASS, 6, lo=[0, 1], cap=True, skin=None); turned_(T, [(0.012, 0.025), (0.125, 0.021), (0.14, 0.012)], '#f6efe0', 4, lo=[0, 1], cap=True, skin=None, tone=1.05)
@thing('candleFlame', 12, on='air')
def _(T): orb(T, (0, 0.042, 0), (0.026, 0.05, 0.026), '#ffd27a', 12, layer='glow')
@thing('openBook', 24, on='air', a='#c9483a')
def _(T):
    """0.4 wide, open on a table."""
    bar(T, (-0.205, 0.012, 0), (0.205, 0.012, 0), 0.29, 0.022, '#c9483a', role='a', skin=None, skip='y', crook=0.0)
    for s in (-1, 1): P = np.array([(0.004 * s, 0.040, -0.125), (0.004 * s, 0.040, 0.125), (0.09 * s, 0.062, 0.125), (0.09 * s, 0.062, -0.125), (0.19 * s, 0.036, 0.125), (0.19 * s, 0.036, -0.125)]); F = _facing(P, [(0, 1, 2, 3), (3, 2, 4, 5)], (0, 1, 0)); T.add((P, F), (P, F), '#f8f0dc', soft=60, soft_lo=60, tone=1.04)
    for i in range(3): P = np.array([(0.04, 0, 0), (0.15 - 0.03 * (i == 2), 0, 0), (0.15 - 0.03 * (i == 2), 0, 0.012), (0.04, 0, 0.012)]) + (0, 0.070, -0.07 + 0.055 * i); F = _facing(P, [(0, 1, 2, 3)], (0, 1, 0)); T.add((P, F), None, '#6a5a5a')
@thing('bookPile', 40, on='air')
def _(T):
    for i, (c, w) in enumerate((('#5aa84a', 0.21), ('#d8b04a', 0.19), ('#7a3fa0', 0.17))):
        with T.at(0, 0.03 + 0.06 * i, 0, ry=(6, -9, 14)[i]): bar(T, (-w / 2, 0, 0), (w / 2, 0, 0), 0.25, 0.058, c, skin=None, skip='y', crook=0.0, r=0.008)
@thing('deskThings', 60, on='air')
def _(T):
    """On a desk's top (y = 0): papers, an ink pot, a quill."""
    for (x, z, ry, y) in ((-0.23, 0.0, 6, 0.010), (-0.19, 0.03, -8, 0.026)):
        with T.at(x, y, z, ry=ry): bar(T, (-0.17, 0, 0), (0.17, 0, 0), 0.27, 0.014, '#fffaf0', skin=None, skip='y', crook=0.0, tone=0.92 if y < 0.02 else 1.05, r=0.003)
    for i in range(3): P = np.array([(-0.31, 0, 0), (-0.10 - 0.05 * (i % 2), 0, 0), (-0.10 - 0.05 * (i % 2), 0, 0.013), (-0.31, 0, 0.013)]) + (0, 0.046, -0.04 + i * 0.05); F = _facing(P, [(0, 1, 2, 3)], (0, 1, 0)); T.add((P, F), (P, F), '#5a5a6a')
    turned_(T, [(0, 0.045), (0.05, 0.040), (0.066, 0.026)], '#2f3350', 5, lo=[0, 1], cap=True, capcol='#14141e', skin=None, c=(0.18, 0, -0.12))
    for q in (1, -1): P = np.array([(0.18, 0.05, -0.12), (0.245, 0.17, -0.15), (0.33, 0.26, -0.20), (0.27, 0.12, -0.17)]); F = [(0, 1, 2, 3)[::q]]; T.add((P, F), (P, F), '#fffaf0', tone=1.05)
@thing('mortar', 40, on='air')
def _(T): turned_(T, [(0, 0.060), (0.03, 0.055), (0.10, 0.10), (0.095, 0.08), (0.05, 0.06)], '#a8a4a0', 7, lo=[0, 2, 4], cap=True, capcol='#5a6a4a', skin='stone'); bent_rod(T, [(0.0, 0.06, 0.0, 0.026), (0.075, 0.20, 0.05, 0.018)], 0.02, '#d8d2c8', 4)
@thing('hourglass', 60, on='air')
def _(T):
    for y in (0.0, 0.20): turned_(T, [(y, 0.072), (y + 0.022, 0.072)], W_D, 6, cap=True, foot=y > 0, tone=1.2)
    turned_(T, [(0.02, 0.055), (0.105, 0.012), (0.115, 0.012), (0.20, 0.055)], '#cfe6ee', 5, lo=[0, 1, 3], cap=False, skin=None); 
    turned_(T, [(0.022, 0.060), (0.060, 0.034)], '#e8c060', 5, lo=[0, 1], cap=False, skin=None)
@thing('mug', 36, on='air')
def _(T): turned_(T, [(0, 0.070), (0.135, 0.062)], '#a06a3a', 5, staves=5, phase=0.0, cap=False); turned_(T, [(0.13, 0.066), (0.155, 0.062), (0.17, 0.03)], '#fff4d8', 5, lo=[0, 2], skin=None, tone=1.1); bent_rod(T, [(0.058, 0.108, 0), (0.108, 0.09, 0), (0.108, 0.045, 0), (0.062, 0.028, 0)], 0.012, IRON_L, 3, caps=False)
@thing('loaf', 16, on='air')
def _(T): puff(T, (0, 0.055, 0), (0.24, 0.12, 0.15), '#d29245', flat_=0.62, e=0.7)
@thing('jug', 40, on='air', a='#c9d8e8')
def _(T): turned_(T, [(0, 0.055), (0.075, 0.078), (0.150, 0.045), (0.20, 0.060)], '#c9d8e8', 6, lo=[0, 1, 2, 3], cap=True, capcol='#6fa8c8', caprole='fixed', role='a', skin=None); bent_rod(T, [(0.055, 0.17, 0), (0.115, 0.14, 0), (0.075, 0.06, 0)], 0.012, '#c9d8e8', 3, role='a', caps=False)
@thing('helm', 50, on='air', a='#a8b0bc')
def _(T): turned_(T, [(0, 0.118), (0.07, 0.128), (0.15, 0.095), (0.19, 0.02)], '#a8b0bc', 7, lo=[0, 1, 2, 3], cap=False, role='a', skin=None); hoop_(T, 0.045, 0.126, 0.045, BRASS, 0.008, 7); bar(T, (0, 0.0, 0.132), (0, 0.12, 0.130), 0.03, 0.02, BRASS, (0, 0, 1), skin=None, skip='xy')
@thing('dagger', 24, on='air')
def _(T):
    """Lying along z, 0.3 long, its point to +z."""
    blade(T, (0, 0.012, -0.05), (0, 0.012, 0.16), 0.045, 0.014); bar(T, (-0.05, 0.012, -0.055), (0.05, 0.012, -0.055), 0.022, 0.022, BRASS, skin=None, skip='y'); bent_rod(T, [(0, 0.014, -0.06), (0, 0.014, -0.15)], 0.014, '#5a3a24', 3)

# ─── Plants, rugs ─────────────────────────────────────────────────────

@thing('pot', 56, a=CLAY)
def _(T): turned_(T, [(0, 0.115), (0.20, 0.160), (0.205, 0.182), (0.255, 0.180), (0.225, 0.150)], CLAY, 7, lo=[0, 1, 2, 3, 4], cap=True, capcol='#4a3424', caprole='fixed', role='a', skin=None)
@thing('leavesPot', 56, on='air', a='#4f9a44')
def _(T):
    clump(T, (0, 0.36, 0), 0.165, '#4f9a44', 24, role='a', layer='flat', sy=0.8); clump(T, (0.07, 0.48, 0.03), 0.105, '#4f9a44', 16, role='a', layer='flat', tone=1.22)
    for a, c in ((0.4, '#ff8aa8'), (2.4, '#ffd04a'), (4.4, '#ff8aa8')): blossom(T, (math.sin(a) * 0.145, 0.44, math.cos(a) * 0.145), 0.045, c, (math.sin(a), 0.6, math.cos(a)))
@thing('fern', 56, on='air', a='#4f9a44')
def _(T):
    for i in range(7):
        a = 2 * math.pi * i / 7 + 0.3; c, s = math.sin(a), math.cos(a); h = 0.62 + 0.07 * math.sin(i * 3); r = 0.27 + 0.03 * math.sin(i * 5)
        for q in (1, -1):
            P = np.array([(c * 0.02, 0.24, s * 0.02), (c * r * 0.5 + s * 0.055, h * 0.88, s * r * 0.5 - c * 0.055), (c * r * 0.5 - s * 0.055, h * 0.88, s * r * 0.5 + c * 0.055), (c * r * 0.52, h * 0.93, s * r * 0.52), (c * r * 1.12, h * 0.80, s * r * 1.12)]); F = [(0, 1, 3), (0, 3, 2), (1, 4, 3), (3, 4, 2)]; F = F if q > 0 else [f[::-1] for f in F]; T.add((P, F), (P, F), '#4f9a44', 'flat', 'a', 60, 20, (0.92, 1.12, 1.0)[i % 3] * (1 if q > 0 else 0.85))
@thing('rug', 70, a='#a8543a', b='#d8a050')
def _(T):
    """x and z -0.5..0.5 (made at 1.8 by 2.4), y in metres: a border (a), a field (b) 1 cm over it, a fringe."""
    def ply(w, l, y, col, role, tone, wob, t):
        n = 6; pts = [(-w + 2 * w * i / n, l) for i in range(n)] + [(w, l - 2 * l * i / n) for i in range(n)] + [(w - 2 * w * i / n, -l) for i in range(n)] + [(-w, -l + 2 * l * i / n) for i in range(n)]
        q = np.array(pts) + wob * np.stack([np.sin(np.arange(4 * n) * 2.1), np.cos(np.arange(4 * n) * 1.7)], axis=1); m = len(q); P = np.concatenate([[(x, y, z) for x, z in q], [(x * 1.004, y - t, z * 1.003) for x, z in q], [(0, y, 0)]]); F = _facing(P, [(2 * m, i, (i + 1) % m) for i in range(m)], (0, 1, 0)); S = [(i, m + i, m + (i + 1) % m, (i + 1) % m) for i in range(m)]; S = _outward(P - (0, 0, 0), S)
        lo4 = np.array([(-w, y, l), (w, y, l), (w, y, -l), (-w, y, -l), (-w, y - t, l), (w, y - t, l), (w, y - t, -l), (-w, y - t, -l)], float); G = [(0, 1, 2, 3), (4, 5, 1, 0), (5, 6, 2, 1), (6, 7, 3, 2), (7, 4, 0, 3)]
        T.add((P, F + S), (lo4, G), col, 'flat', role, 30, 20, tone)
    with T.at(0, 0, 0, s=(1 / 1.8, 1, 1 / 2.4)):
        ply(0.90, 1.20, 0.018, '#a8543a', 'a', 1.0, 0.006, 0.018); ply(0.78, 1.08, 0.028, '#d8a050', 'b', 1.04, 0.005, 0.010)
        for s in (-1, 1):
            for i in range(10): x = -0.90 + 1.8 * (i + 0.5) / 10; P = np.array([(x - 0.06, 0.012, s * 1.20), (x + 0.06, 0.012, s * 1.20), (x + 0.012, 0.010, s * 1.275), (x - 0.012, 0.010, s * 1.275)]); F = _facing(P, [(0, 1, 2, 3)], (0, 1, 0)); T.add((P, F), (P, F), LINEN, tone=1 - 0.08 * (i % 2))
@thing('rugMark', 10, on='air', a='#5a7aa0', b='#a8543a')
def _(T):
    """A diamond woven into it, -0.5..0.5, 1 cm over the field and another in it."""
    for r, y, c, ro in ((0.5, 0.038, '#5a7aa0', 'a'), (0.24, 0.048, '#a8543a', 'b')): P = np.array([(0, y, r), (r, y, 0), (0, y, -r), (-r, y, 0), (0, y, 0)]); F = _facing(P, [(4, 0, 1), (4, 1, 2), (4, 2, 3), (4, 3, 0)], (0, 1, 0)); T.add((P, F, np.array([0.92, 0.92, 0.92, 0.92, 1.1])), (P, F[:4] if r > 0.3 else [f for f in _facing(P, [(0, 1, 2, 3)], (0, 1, 0))]), c, 'flat', ro)
@thing('rugRound', 100, a='#a8543a', b='#d8a050')
def _(T):
    """Braided, radius 1 (y in metres)."""
    n = 14; a = 2 * math.pi * np.arange(n) / n
    for r0, r1, y, c, ro, t in ((0.70, 1.0, 0.046, '#a8543a', 'a', 1.0), (0.42, 0.72, 0.054, '#d8a050', 'b', 1.0), (0.0, 0.44, 0.062, '#a8543a', 'a', 1.12)):
        def d(m, k):
            b = 2 * math.pi * np.arange(m) / m; R = [r1, r1 * 0.985] + [r0 + (r1 - r0) * q for q in np.linspace(0.96, 0, k)]; Y = [y - 0.046 if r1 == 1.0 else y - 0.010, y] + [y] * k
            P = np.concatenate([np.stack([r * np.cos(b), np.full(m, h), r * np.sin(b)], axis=1) for r, h in zip(R, Y)]); F = [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for j in range(len(R) - 1) for i in range(m)]; return P, F
        H = d(56, 6); rr = np.hypot(H[0][:, 0], H[0][:, 2]); an = np.arctan2(H[0][:, 2], H[0][:, 0]); L = [d(n, 1)[0], None]; m = n
        P = np.concatenate([np.stack([r * np.cos(a), np.full(n, h), r * np.sin(a)], axis=1) for r, h in ((r1, y - (0.046 if r1 == 1.0 else 0.010)), (r1 * 0.985, y), (max(r0, 1e-3), y))]); F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(2 if r0 > 0 else 1) for i in range(n)]
        if r0 == 0: F += [tuple(range(n, 2 * n))]
        fix = lambda P, F: [f if (np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]]) @ (P[list(f)].mean(0) * (1, 0, 1) * 0.3 + (0, 1, 0))) >= 0 else f[::-1] for f in F]
        T.add((H[0], fix(H[0], H[1]), 1 + 0.16 * np.sin(an * 28 + rr * 40)), (P, fix(P, F)), c, 'flat', ro, 40, 30, t)

# ─── Fire places ──────────────────────────────────────────────────────

@thing('hearth', 200, a='#9a8e88')
def _(T):
    """A cooking hearth: cheeks and lintel of field stones (role a), the soot-black back, logs. 1.48 wide, 1.3 high, its back at z = -0.42."""
    S = '#9a8e88'; K = dict(role='a', layer='toon')
    for s in (-1, 1):
        for i, (y0, y1) in enumerate(((0, 0.36), (0.36, 0.70), (0.70, 1.05))): o = 0.012 * ((i + (s > 0)) % 2); stone(T, (s * 0.54, (y0 + y1) / 2, -0.15 + o / 2), (0.33 + o, y1 - y0 + 0.004, 0.54 + o), S, skip='yYz', crook=0.02, r=0.035, tone=((0.88, 1.08, 0.96), (1.04, 0.90, 1.12))[s > 0][i], **K)
    for i, (a, b) in enumerate(((-0.75, -0.26), (-0.26, 0.25), (0.25, 0.75))): stone(T, ((a + b) / 2, 1.175 + 0.012 * (i == 1), -0.13), (b - a, 0.25, 0.59 + 0.03 * (i == 1)), S, skip='z' + ('' if i == 0 else 'x') + ('' if i == 2 else 'X'), crook=0.02, r=0.035, tone=(1.0, 1.16, 0.92)[i], **K)
    P = np.array([(-0.38, 0.05, -0.39), (0.38, 0.05, -0.39), (0.38, 1.05, -0.39), (-0.38, 1.05, -0.39)]); T.add((P, [(0, 1, 2, 3)], np.array([1.6, 1.6, 0.7, 0.7])), (P, [(0, 1, 2, 3)], np.array([1.6, 1.6, 0.7, 0.7])), '#2e2226')
    stone(T, (0, 0.03, -0.12), (0.76, 0.06, 0.52), '#4a4044', skip='xXyz', crook=0.01, layer='flat')
    for a, b, r in (((-0.24, 0.115, -0.14), (0.23, 0.105, -0.04), 0.052), ((-0.21, 0.12, 0.03), (0.19, 0.15, -0.16), 0.046), ((-0.08, 0.19, -0.19), (0.12, 0.19, 0.0), 0.040)): bent_rod(T, [a, b], r, '#5a3a24', 5, skin='wood')
@thing('breast', 14, a='#9a8e88')
def _(T):
    """The chimney breast over it: 1.2 wide, 0.36 deep (its back at z = -0.42), 1 high."""
    for i, (y0, y1) in enumerate(((0, 0.36), (0.36, 0.70), (0.70, 1.0))):
        for s, (a, b) in enumerate(((-0.6, 0.12 - 0.2 * (i % 2)), (0.12 - 0.2 * (i % 2), 0.6))):
            P = np.array([(a, y0, -0.06), (b, y0, -0.06), (b, y1, -0.06), (a, y1, -0.06)]); p, f = _box_hi(((b - a) / 2 - 0.008, (y1 - y0) / 2 - 0.008, 0.03), 0.02, [5, 4, 1]); p = p + ((a + b) / 2, (y0 + y1) / 2, -0.085)
            T.add((p, f, 1 + 0.10 * noise3(p, 0.1, i + s)), None, '#9a8e88', 'toon', 'a', tone=(0.92, 1.08, 1.0)[(i + s) % 3])
    P = np.array([(-0.6, 0, -0.42), (-0.6, 0, -0.06), (0.6, 0, -0.06), (0.6, 0, -0.42), (-0.6, 0.5, -0.42), (-0.6, 0.5, -0.06), (0.6, 0.5, -0.06), (0.6, 0.5, -0.42), (-0.6, 1, -0.42), (-0.6, 1, -0.06), (0.6, 1, -0.06), (0.6, 1, -0.42)], float)
    F = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10)]; T.add((P, F), (P, F, np.array([0.80, 0.86, 0.86, 0.80, 0.95, 1.05, 1.05, 0.95, 0.9, 1.0, 1.0, 0.9])), '#9a8e88', 'toon', 'a')
@thing('mantel', 34, a='#8a5a34')
def _(T):
    """1.6 long, its foot at y = 0, from z = -0.06 to 0.24."""
    bar(T, (-0.8, 0.036, 0.09), (0.8, 0.036, 0.09), 0.30, 0.072, '#8a5a34', role='a', layer='toon', skip='z', crook=0.006, tone=1.14)
@thing('ashes', 16)
def _(T): clump(T, (0, 0.05, -0.08), 0.17, '#6a6466', 16, layer='flat', sy=0.35)
@thing('cookPot', 100, on='air')
def _(T):
    """On its crane in the hearth: from the left cheek, over the fire. Its soup is `potSoup`."""
    bent_rod(T, [(-0.40, 0.87, -0.15), (0.0, 0.88, -0.15), (0.05, 0.86, -0.15)], 0.02, IRON, 4); bent_rod(T, [(0, 0.87, -0.15), (0, 0.70, -0.15)], 0.011, IRON_L, 3, caps=False)
    turned_(T, [(0.36, 0.09), (0.42, 0.155), (0.53, 0.168), (0.585, 0.150), (0.605, 0.172), (0.60, 0.145)], '#39343e', 8, lo=[0, 1, 2, 4], cap=True, capcol='#c9a070', skin=None, c=(0, 0, -0.15), layer='toon'); bent_rod(T, [(-0.165, 0.59, -0.15), (-0.09, 0.69, -0.15), (0.09, 0.69, -0.15), (0.165, 0.59, -0.15)], 0.011, IRON_L, 3, caps=False)
@thing('kettle', 60, on='air')
def _(T):
    """0.2 across, on y = 0, its spout to +x."""
    turned_(T, [(0, 0.075), (0.05, 0.112), (0.13, 0.095), (0.165, 0.045)], '#6a6a76', 7, lo=[0, 1, 2, 3], cap=True, skin=None); orb(T, (0, 0.185, 0), 0.022, '#3a3a44', 8); bent_rod(T, [(0.09, 0.07, 0, 0.026), (0.19, 0.155, 0, 0.014)], 0.02, '#6a6a76', 3, caps=False); bent_rod(T, [(-0.08, 0.14, 0), (-0.05, 0.245, 0), (0.05, 0.245, 0), (0.08, 0.14, 0)], 0.010, '#3a3a44', 3, caps=False)
@thing('stove', 160)
def _(T):
    """An iron stove, 0.7 wide, 0.82 high; its pipe is `pipe`."""
    I = '#3c3c48'
    for x in (-0.27, 0.27):
        for z in (-0.2, 0.2): bent_rod(T, [(x * 1.12, 0, z * 1.12, 0.038), (x, 0.17, z, 0.028)], 0.03, IRON, 4, caps=False)
    box(T, -0.33, 0.14, -0.27, 0.33, 0.77, 0.27, I, layer='toon', skin=None, skip='yYz', crook=0.004, r=0.04, tone=0.96); bar(T, (-0.37, 0.79, 0), (0.37, 0.79, 0), 0.62, 0.065, I, layer='toon', skin=None, crook=0.003, tone=1.25)
    panel(T, -0.20, 0.28, 0.20, 0.62, 0.27, 0.035, '#555564', role='fixed', inset=0.03); 
    for i in range(3): panel(T, -0.13, 0.345 + 0.075 * i, 0.13, 0.39 + 0.075 * i, 0.305, 0.008, '#241c20', role='fixed', inset=0.006)
    bent_rod(T, [(0.17, 0.40, 0.31), (0.17, 0.50, 0.33)], 0.014, BRASS, 3); panel(T, -0.26, 0.17, 0.26, 0.25, 0.27, 0.02, '#4a4a56', role='fixed', inset=0.015)
@thing('stoveGlow', 6, on='air')
def _(T):
    for i in range(3): P = np.array([(-0.115, 0, 0), (0.115, 0, 0), (0.115, 0.026, 0), (-0.115, 0.026, 0)]) + (0, 0.354 + 0.075 * i, 0.327); T.add((P, [(0, 1, 2, 3)]), (P, [(0, 1, 2, 3)]), '#ff8a2a', 'glow')
@thing('pipe', 24)
def _(T):
    """1 high, round the origin."""
    turned_(T, [(0, 0.105), (0.03, 0.08), (0.5, 0.08), (1.0, 0.08)], '#3c3c48', 7, lo=[0, 3], cap=False, skin=None, tone=1.1)

# ─── Household ────────────────────────────────────────────────────────

@thing('washstand', 130)
def _(T):
    bar(T, (-0.31, 0.73, 0), (0.31, 0.73, 0), 0.45, 0.06, W_, layer='toon', crook=0.004, tone=1.14)
    for x in (-0.24, 0.24):
        for z in (-0.16, 0.16): leg4(T, x, z, 0.70, 0.030, W_, 'fixed')
    bar(T, (-0.25, 0.20, 0), (0.25, 0.20, 0), 0.33, 0.035, W_, skip='xX', crook=0.002, tone=0.94)
    turned_(T, [(0.76, 0.12), (0.83, 0.195), (0.865, 0.225), (0.86, 0.19), (0.82, 0.17)], '#eceae4', 8, lo=[0, 2, 4], cap=True, capcol='#7fb8dc', skin=None, layer='toon')
@thing('sack', 60)
def _(T):
    """Tied at the neck, 0.5 high."""
    turned_(T, [(0, 0.15), (0.08, 0.205), (0.24, 0.195), (0.37, 0.08), (0.41, 0.052), (0.49, 0.085)], '#c9b48a', 7, lo=[0, 1, 2, 4, 5], cap=True, capcol='#a8946a', skin=None, wob=0.06, layer='toon', tone=lambda P, N: 1 + 0.10 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 9) * (P[:, 1] > 0.24)); hoop_(T, 0.41, 0.056, 0.03, '#8a6a44', 0.010, 6)
@thing('cradle', 120)
def _(T):
    W = W_
    for z in (-0.18, 0.18): [bar(T, a, b, 0.05, 0.045, W_, (0, 1, 0), skip='', tone=0.88, crook=0.002) for a, b in (((-0.41, 0.10, z), (-0.17, 0.028, z)), ((-0.18, 0.028, z), (0.18, 0.028, z)), ((0.17, 0.028, z), (0.41, 0.10, z)))]
    for s in (-1, 1): bar(T, (-0.37, 0.26, s * 0.175), (0.37, 0.26, s * 0.175), 0.29, 0.04, W, (0, 0.12, s), layer='toon', skip='y', crook=0.004, tone=1.06)
    for s, h in ((-1, 0.60), (1, 0.45)):
        with T.at(s * 0.375, 0, 0, ry=90): slab(T, [(-0.19, 0.09), (0.19, 0.09), (0.215, h - 0.09), (0.10, h), (-0.10, h), (-0.215, h - 0.09)], 0.022, 0.045, W, 'toon', tone=1.14)
    puff(T, (-0.22, 0.43, 0), (0.24, 0.09, 0.26), '#fffaf0')
@thing('toyHorse', 110, a='#e8c060')
def _(T):
    for z in (-0.07, 0.07):
        for a, b in (((-0.26, 0.055, z), (-0.10, 0.015, z)), ((-0.11, 0.015, z), (0.11, 0.015, z)), ((0.10, 0.015, z), (0.26, 0.055, z))): bar(T, a, b, 0.046 if a[1] == b[1] else 0.03, 0.03, W_, skip='y', crook=0.0, tone=0.86)
    for x in (-0.12, 0.12):
        for z in (-1, 1): bar(T, (x * 1.1, 0.03, z * 0.07), (x, 0.23, z * 0.045), 0.035, 0.035, '#e8c060', (0, 0, 1), skip='xX', crook=0.0, tone=0.9, **A)
    puff(T, (0, 0.265, 0), (0.36, 0.15, 0.14), '#e8c060', role='a', flat_=0.7, e=0.6); bar(T, (0.11, 0.28, 0), (0.22, 0.45, 0), 0.075, 0.10, '#e8c060', role='a', skip='xX', taper=0.75, tone=1.05, skin=None); bar(T, (0.17, 0.455, 0), (0.335, 0.405, 0), 0.092, 0.095, '#e8c060', role='a', skip='', taper=0.68, tone=1.12, skin=None)
    for q in (-1, 1): P = np.array([(0.225, 0.452, q * 0.047), (0.243, 0.466, q * 0.047), (0.255, 0.448, q * 0.047), (0.238, 0.434, q * 0.047)]); F = _facing(P, [(0, 1, 2, 3)], (0, 0, q)); T.add((P, F), (P, F), '#3a2a20')
    bar(T, (0.075, 0.33, 0), (0.175, 0.50, 0), 0.03, 0.06, '#7a3a2a', skip='', crook=0.0, skin=None); bent_rod(T, [(-0.17, 0.30, 0, 0.018), (-0.25, 0.24, 0, 0.024), (-0.26, 0.15, 0, 0.006)], 0.02, '#7a3a2a', 3); bar(T, (-0.05, 0.345, 0), (0.06, 0.345, 0), 0.15, 0.03, '#c9483a', skip='y', skin=None)
@thing('cat', 90, on='air', a='#f0a050')
def _(T):
    """Asleep, curled up: 0.3 across."""
    G = '#f0a050'; orb(T, (-0.005, 0.066, -0.005), (0.145, 0.074, 0.108), G, 30, role='a', tone=lambda P, N: 1 - 0.22 * (np.sin(P[:, 0] * 95) > 0.45) * (P[:, 1] > 0.05)); orb(T, (-0.075, 0.070, 0.030), (0.080, 0.070, 0.075), G, 16, role='a', tone=1.04); orb(T, (0.105, 0.085, 0.055), (0.066, 0.056, 0.060), G, 16, role='a', tone=1.10)
    for s in (-1, 1): P = np.array([(0.105 + s * 0.050 - 0.022, 0.118, 0.055), (0.105 + s * 0.050 + 0.022, 0.118, 0.055), (0.105 + s * 0.052, 0.178, 0.050), (0.105 + s * 0.048, 0.118, 0.030)]); F = _outward(P - P.mean(0), [(0, 1, 2), (1, 3, 2), (3, 0, 2)]); F = [f if np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]]) @ (P[list(f)].mean(0) - P.mean(0)) >= 0 else f[::-1] for f in F]; T.add((P, F), (P, F), G, 'flat', 'a', tone=0.95)
    bent_rod(T, [(-0.13, 0.035, 0.06, 0.030), (-0.04, 0.030, 0.135, 0.028), (0.07, 0.028, 0.140, 0.018)], 0.026, G, 4, role='a', tone=0.88)
@thing('boots', 70)
def _(T):
    a = 2 * math.pi * np.arange(9) / 9; r = 0.30 * (1 + 0.14 * np.sin(np.arange(9) * 2.3)); P = np.stack([r * np.cos(a), np.full(9, 0.012), 0.05 + r * 0.85 * np.sin(a)], axis=1); T.add((P, _facing(P, [tuple(range(9))], (0, 1, 0))), (P, _facing(P, [tuple(range(9))], (0, 1, 0))), '#5a4430')
    for x, ry, rz in ((-0.09, 6, 0), (0.10, -15, 6)):
        with T.at(x, 0.012, 0, ry=ry, rz=rz): turned_(T, [(0.02, 0.050), (0.18, 0.056), (0.285, 0.070)], '#7a5434', 5, lo=[0, 2], cap=True, capcol='#2e2018', skin=None, c=(0, 0, -0.01)); hoop_(T, 0.265, 0.066, 0.035, '#5a3a24', 0.008, 5, c=(0, 0, -0.01)); puff(T, (0, 0.045, 0.055), (0.125, 0.10, 0.23), '#7a5434', flat_=0.62, e=0.6, tone=0.92)
@thing('dogBed', 130, a='#a86a3a')
def _(T):
    n = 9; a = 2 * math.pi * np.arange(n) / n
    def tor(m, k, w):
        P = []; 
        for i in range(m):
            t = 2 * math.pi * i / m; q = 1 + w * math.sin(t * 9)
            for j in range(k): s = 2 * math.pi * j / k + 0.6; P.append(((0.315 + 0.105 * q * math.cos(s)) * math.cos(t), 0.075 + 0.080 * q * math.sin(s), (0.255 + 0.105 * q * math.cos(s)) * math.sin(t)))
        F = [(i * k + j, i * k + (j + 1) % k, ((i + 1) % m) * k + (j + 1) % k, ((i + 1) % m) * k + j) for i in range(m) for j in range(k)]; return np.array(P), F
    H = tor(54, 12, 0.07); L = tor(n, 5, 0.0); o = lambda M: (M[0], _outward(M[0], M[1])); T.add(o(H), o(L), '#a86a3a', 'toon', 'a', 60, 45)
    disc_(T, 0.075, 0.27, '#a86a3a', 8, role='a', tone=1.25); bar(T, (0.38, 0.03, 0.37), (0.50, 0.03, 0.41), 0.035, 0.035, '#f4ead2', skin=None, skip='xX')
    for x, z in ((0.37, 0.365), (0.51, 0.415)): orb(T, (x, 0.034, z), 0.038, '#f4ead2', 8)
@thing('lute', 90)
def _(T):
    """0.92 high, standing upright, its strings to +z."""
    carved(T, cut(U(ball((0, 0.20, 0.03), (0.175, 0.205, 0.16)), ball((0, 0.34, 0.05), (0.07, 0.11, 0.07)), k=0.05), block((0, 0.3, 0.30), (0.4, 0.6, 0.21))), '#b4702e', 420, 34, h=0.012, plane=0.05); 
    a = 2 * math.pi * np.arange(9) / 9; P = np.stack([0.165 * np.cos(a), 0.205 + 0.20 * np.sin(a) * np.where(np.sin(a) > 0, 1.05, 0.95), np.full(9, 0.108)], axis=1); T.add((P, [tuple(range(9))]), (P, [tuple(range(9))]), '#dcaa5e'); _disc_z(T, 0.042, '#4a2e1c', 0.120, 6, (0, 0.26))
    bar(T, (0, 0.36, 0.105), (0, 0.80, 0.085), 0.045, 0.035, '#5a3a24', (0, 0, 1), skip='xX', crook=0.0); bar(T, (0, 0.785, 0.09), (0, 0.90, 0.02), 0.06, 0.03, '#4a2e1c', (0, 0, 1), skip='x', crook=0.0); bar(T, (-0.05, 0.12, 0.118), (0.05, 0.12, 0.118), 0.02, 0.016, '#4a2e1c', (0, 0, 1), skip='y', skin=None)
@thing('hat', 60)
def _(T): turned_(T, [(0, 0.24), (0.022, 0.235), (0.024, 0.15), (0.115, 0.135), (0.11, 0.115), (0.09, 0.10)], '#5a4a6a', 8, lo=[0, 1, 3, 5], cap=True, capcol='#2a2234', skin=None, wob=0.03); hoop_(T, 0.05, 0.150, 0.035, '#c9483a', 0.006, 8)
@thing('scorch', 24, on='air')
def _(T):
    """Soot on a floor, radius 1: black in its middle, brown and ragged at its rim (flat, a hand's breadth of nothing over the boards)."""
    n = 9
    def mk(m):
        a = 2 * math.pi * np.arange(m) / m; w = 1 + 0.17 * np.sin(a * 4 + 0.6) + 0.10 * np.sin(a * 7); P = [(0, 0, 0)] + [(0.52 * r * math.cos(q + 0.2), 0, 0.52 * r * math.sin(q + 0.2)) for q, r in zip(a, w[::-1])] + [(r * math.cos(q), 0, r * math.sin(q)) for q, r in zip(a, w)]
        F = [(0, 1 + i, 1 + (i + 1) % m) for i in range(m)] + [(1 + i, 1 + m + i, 1 + m + (i + 1) % m, 1 + (i + 1) % m) for i in range(m)]; P = np.array(P); return P, _facing(P, F, (0, 1, 0))
    col = lambda P, N: [('#2b2022', '#3d2c28', '#7d5838')[0 if r < 0.1 else 1 if r < 0.72 else 2] for r in np.hypot(P[:, 0], P[:, 2])]
    T.add(mk(36), mk(n), col, 'flat', 'fixed')
@thing('coins', 24, on='air')
def _(T):
    """A few gold coins in a hat or a cash box (they shine)."""
    for x, y, z in ((0.03, 0.0, 0.02), (-0.04, 0.004, -0.03), (0.0, 0.008, -0.055), (0.045, 0.012, -0.03)): _disc(T, y, 0.027, '#ffd24a', 6, 'glow', 'fixed', 0.0, (x, 0, z), 1.0)
@thing('pack', 80, a='#7a6a3a')
def _(T):
    C = '#7a6a3a'; puff(T, (0, 0.215, 0), (0.38, 0.43, 0.25), C, role='a', layer='toon', flat_=0.74, e=0.5, tone=1.25); puff(T, (0, 0.20, 0.135), (0.27, 0.20, 0.10), C, role='a', flat_=0.7, e=0.4, tone=1.05)
    for x in (-0.09, 0.09): bar(T, (x, 0.42, 0.03), (x, 0.24, 0.198), 0.03, 0.012, '#5a3a24', (0, 0.6, 1), skin=None, skip='xXy')
    turned_(T, [(-0.22, 0.05), (-0.21, 0.065), (0.21, 0.065), (0.22, 0.05)], '#c9483a', 6, lo=[1, 2], cap=True, foot=True, M=LIE_X, c=(0, 0.475, -0.02), skin=None, soft_lo=20)
@thing('fireBucket', 60, a='#c9483a')
def _(T): turned_(T, [(0, 0.125), (0.28, 0.165)], '#c9483a', 8, staves=8, phase=0.0, cap=False, role='a'); disc_(T, 0.255, 0.155, '#6fa4dc', 6); hoop_(T, 0.265, 0.165, 0.035, IRON_L, 0.010, 8); bent_rod(T, [(-0.165, 0.27, 0), (-0.09, 0.40, 0), (0.09, 0.40, 0), (0.165, 0.27, 0)], 0.012, IRON, 3, caps=False)
@thing('herb', 22, on='air', a='#6a9a4a')
def _(T):
    """A bunch hung by its stalks: from y = 0 (the string) down 0.36."""
    bent_rod(T, [(0, 0, 0), (0, -0.12, 0)], 0.008, '#c9b48a', 3, caps=False); turned_(T, [(-0.13, 0.028), (-0.10, 0.030)], '#a86a3a', 4, cap=False, skin=None)
    turned_(T, [(-0.37, 0.035), (-0.30, 0.095), (-0.12, 0.020)], '#6a9a4a', 5, lo=[0, 1, 2], cap=False, role='a', skin=None, soft=10, soft_lo=10, tone=lambda P, N: 1 + 0.2 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 7))
@thing('cauldron', 170)
def _(T):
    for i in range(3): a = 2 * math.pi * i / 3; bent_rod(T, [(math.sin(a) * 0.32, 0, math.cos(a) * 0.32, 0.034), (math.sin(a) * 0.24, 0.22, math.cos(a) * 0.24, 0.026)], 0.03, IRON, 4, caps=False)
    turned_(T, [(0.13, 0.12), (0.20, 0.26), (0.38, 0.365), (0.52, 0.350), (0.62, 0.300), (0.64, 0.345), (0.69, 0.345), (0.68, 0.29), (0.64, 0.28)], '#3a3640', 10, lo=[0, 1, 2, 4, 6, 8], cap=True, capcol='#241e28', foot=False, skin=None, layer='toon')
    for s in (-1, 1): bent_rod(T, [(s * 0.34, 0.60, 0.05), (s * 0.44, 0.57, 0.0), (s * 0.34, 0.60, -0.05)], 0.018, IRON_L, 3, caps=False)
@thing('brew', 60, on='air', a='#ff2a4a')
def _(T):
    _disc(T, 0.665, 0.29, '#ff2a4a', 9, 'glow', 'a', 0.0, (0, 0, 0), 1.0)
    for x, z, s in ((0.09, 0.06, 1), (-0.11, -0.02, 0.75), (0.0, -0.14, 0.6)): orb(T, (x, 0.675 + s * 0.02, z), 0.062 * s, '#ff2a4a', 12, role='a', layer='glow', tone=1.35)

# ─── On the walls ─────────────────────────────────────────────────────

def frame(T, w, h, t, z, col, role='fixed', tone=1.0):
    for s in (-1, 1): bar(T, (-w, (h - t / 2) if s > 0 else t / 2, z / 2), (w, (h - t / 2) if s > 0 else t / 2, z / 2), t, z, col, (0, 0, 1), role=role, skip='y', crook=0.002, tone=tone * (1.08 if s > 0 else 0.94)); bar(T, (s * (w - t / 2), t * 0.8, z / 2 - 0.004), (s * (w - t / 2), h - t * 0.8, z / 2 - 0.004), t, z - 0.008, col, (0, 0, 1), role=role, skip='xXy', crook=0.002, tone=tone)
def face_z(T, pts, z, col, role='fixed', tone=1.0, tones=None): P = np.array([(x, y, z) for x, y in pts], float); F = _facing(P, [tuple(range(len(P)))], (0, 0, 1)); T.add((P, F, tones), (P, F, tones) if tones is not None else (P, F), col, 'flat', role, tone=tone)
@thing('framedMap', 70, on='wall')
def _(T):
    """1 by 0.7, its foot at y = 0."""
    w, h = 0.5, 0.7; frame(T, w, h, 0.07, 0.055, '#8a5a34', tone=1.1); face_z(T, [(-w + 0.05, 0.05), (w - 0.05, 0.05), (w - 0.05, h - 0.05), (-w + 0.05, h - 0.05)], 0.02, '#e8d8a8', tones=np.array([0.88, 1.02, 1.08, 0.94]))
    face_z(T, [(-0.40, 0.12), (-0.10, 0.10), (0.02, 0.22), (-0.08, 0.36), (-0.20, 0.52), (-0.38, 0.55)], 0.031, '#b9c98a'); face_z(T, [(0.14, 0.12), (0.38, 0.16), (0.40, 0.48), (0.20, 0.56), (0.12, 0.38)], 0.031, '#c9b878'); 
    for a, b in (((-0.02, 0.16), (0.06, 0.40)), ((0.06, 0.40), (0.02, 0.60))): bar(T, (*a, 0.034 + 0.008 * (a[0] > 0)), (*b, 0.034 + 0.008 * (a[0] > 0)), 0.035, 0.006, '#6f9cc4', (0, 0, 1), skin=None, skip='xXy')
    for a, b in (((0.22, 0.28), (0.32, 0.38)), ((0.32, 0.28), (0.22, 0.38))): bar(T, (*a, 0.040 + 0.008 * (a[0] > 0.3)), (*b, 0.040 + 0.008 * (a[0] > 0.3)), 0.024, 0.006, '#c9483a', (0, 0, 1), skin=None, skip='xXyzZ')
@thing('antlers', 100, on='wall')
def _(T):
    slab(T, [(-0.13, 0.16), (-0.13, -0.05), (0, -0.21), (0.13, -0.05), (0.13, 0.16)], 0.05, 0.05, '#8a5a34', back=False, tone=1.1); orb(T, (0, 0.0, 0.09), (0.07, 0.08, 0.06), '#8a6a4a', 12)
    for s in (-1, 1):
        bent_rod(T, [(s * 0.03, 0.05, 0.10, 0.026), (s * 0.20, 0.13, 0.14, 0.022), (s * 0.31, 0.27, 0.13, 0.018), (s * 0.33, 0.42, 0.10, 0.004)], 0.02, '#e8dcc0', 4, caps=False)
        for a, b in (((s * 0.19, 0.12, 0.14), (s * 0.18, 0.33, 0.14)), ((s * 0.29, 0.24, 0.13), (s * 0.44, 0.32, 0.12))): bent_rod(T, [(*a, 0.018), (*b, 0.003)], 0.015, '#e8dcc0', 3, caps=False)
@thing('wallShield', 80, on='wall', a='#3f6fd6')
def _(T):
    """Radius 0.3."""
    turned_(T, [(0.0, 0.30), (0.028, 0.305), (0.040, 0.285), (0.040, 0.262)], '#c0c8d4', 10, lo=[0, 1, 3], cap=False, M=LIE_Z, skin=None); turned_(T, [(0.030, 0.262), (0.062, 0.12), (0.066, 0.085)], '#3f6fd6', 10, lo=[0, 2], cap=False, M=LIE_Z, role='a', skin='wood')
    turned_(T, [(0.060, 0.090), (0.085, 0.080), (0.115, 0.03)], '#dbe2ec', 6, lo=[0, 1, 2], cap=True, M=LIE_Z, skin=None)
    for q in range(4): c, s = math.cos(math.pi / 2 * q), math.sin(math.pi / 2 * q); bar(T, (c * 0.08, s * 0.08, 0.070), (c * 0.275, s * 0.275, 0.042), 0.045, 0.02, BRASS, (0, 0, 1), skin=None, skip='xXyzZ')
@thing('tapestryArt', 40, on='wall', a='#f4ead2', b='#c9483a')
def _(T):
    """The picture woven into a tapestry, x -0.5..0.5, y 0..1: a tree in a field."""
    face_z(T, [(-0.5, 0), (0.5, 0), (0.5, 1), (-0.5, 1)], 0, '#f4ead2', role='a', tones=np.array([0.86, 0.90, 1.08, 1.04])); face_z(T, [(-0.06, 0.12), (0.06, 0.12), (0.05, 0.45), (-0.05, 0.45)], 0.010, '#7a4e2e')
    face_z(T, [(0, 0.90), (-0.28, 0.72), (-0.34, 0.50), (-0.12, 0.36), (0.12, 0.36), (0.34, 0.50), (0.28, 0.72)], 0.018, '#c9483a', role='b')
@thing('drawing1', 20, on='wall', a='#ff6a5a')
def _(T):
    """A child's drawing, 0.24 by 0.18: a house, a sun."""
    face_z(T, [(-0.12, -0.09), (0.12, -0.085), (0.118, 0.09), (-0.122, 0.086)], 0.004, '#fffaf0', tones=np.array([0.90, 0.96, 1.06, 1.0])); face_z(T, [(0, -0.055), (0.08, -0.055), (0.08, 0.005), (0, 0.005)], 0.014, '#ff6a5a', role='a'); face_z(T, [(-0.015, 0.005), (0.095, 0.008), (0.04, 0.052)], 0.014, '#7a4a3a'); a = 2 * math.pi * np.arange(6) / 6; face_z(T, list(zip(-0.065 + 0.027 * np.cos(a), 0.045 + 0.027 * np.sin(a))), 0.014, '#ffd04a'); face_z(T, [(-0.10, -0.075), (0.10, -0.072), (0.10, -0.060), (-0.10, -0.063)], 0.013, '#5ab84a'); face_z(T, [(-0.075, -0.05), (-0.055, -0.05), (-0.055, -0.005), (-0.075, -0.005)], 0.014, '#4a8ad8')
@thing('noticeBoard', 40, on='wall')
def _(T):
    """0.9 by 0.62, its foot at y = 0; the notes are `note`."""
    frame(T, 0.45, 0.62, 0.065, 0.055, '#8a5a34', tone=1.12)
    for i in range(3): bar(T, (-0.40, 0.05 + 0.175 * (i + 0.5), 0.012), (0.40, 0.05 + 0.175 * (i + 0.5), 0.012), 0.172, 0.016, '#b08a5a', (0, 0, 1), skip='xXyzZ', crook=0.0, tone=(0.92, 1.06, 0.98)[i])
@thing('note', 14, on='wall', a='#f4ead2')
def _(T):
    """A pinned note, x -0.5..0.5 (made 0.2 wide), 0.2 high, its foot curling."""
    with T.at(0, 0, 0, s=(5, 1, 1)):
        P = np.array([(-0.1, -0.10, 0.020), (0.1, -0.095, 0.026), (0.1, -0.05, 0.006), (-0.1, -0.05, 0.004), (0.1, 0.10, 0.004), (-0.1, 0.10, 0.004)]); T.add((P, [(0, 1, 2, 3), (3, 2, 4, 5)]), (P, [(0, 1, 2, 3), (3, 2, 4, 5)], np.array([1.05, 1.1, 0.92, 0.92, 1.05, 1.02])), '#f4ead2', 'flat', 'a', 80, 80)
        for i, x in ((0, 0.07), (1, 0.05), (2, -0.01)): face_z(T, [(-0.07, 0.04 - i * 0.032), (x, 0.04 - i * 0.032), (x, 0.050 - i * 0.032), (-0.07, 0.050 - i * 0.032)], 0.012, '#6a5a5a')
        face_z(T, [(-0.013, 0.082), (0, 0.069), (0.013, 0.082), (0, 0.095)], 0.018, '#c9483a')
@thing('dartBoard', 130, on='wall')
def _(T):
    turned_(T, [(0, 0.265), (0.05, 0.260), (0.058, 0.235), (0.045, 0.215)], '#3a2a20', 12, lo=[0, 1, 3], cap=False, M=LIE_Z, tone=1.2)
    a = 2 * math.pi * (np.arange(13) + 0.5) / 12
    for r0, r1, z, cs in ((0.115, 0.216, 0.044, ('#f0e4c4', '#2f2a2c')), (0.0, 0.125, 0.054, ('#c9483a', '#2a8a4a'))):
        for i in range(12): P = np.array([(r * math.cos(q), r * math.sin(q), z) for r, q in ((max(r0, 1e-4), a[i]), (r1, a[i]), (r1, a[i + 1]), (max(r0, 1e-4), a[i + 1]))]); P = P if r0 else P[:3]; F = [tuple(range(len(P)))]; T.add((P, F), (P, F), cs[i % 2])
    _disc_z(T, 0.03, '#ffd04a', 0.064, 6)
    for x, y in ((0.05, 0.03), (-0.08, -0.06), (0.11, -0.10)): bent_rod(T, [(x, y, 0.06, 0.004), (x + 0.012, y + 0.018, 0.15, 0.010), (x + 0.02, y + 0.03, 0.21, 0.006)], 0.01, '#5a5a64', 3, caps=False); P = np.array([(x + 0.02, y + 0.03, 0.18), (x + 0.02, y + 0.065, 0.225), (x + 0.02, y - 0.005, 0.225)]); T.add((P, [(0, 1, 2), (2, 1, 0)]), (P, [(0, 1, 2), (2, 1, 0)]), '#ffd04a')
@thing('clockFace', 70, on='wall')
def _(T):
    """Radius 0.18; its hands are drawn to the hour it tells."""
    turned_(T, [(0, 0.180), (0.035, 0.184), (0.056, 0.170), (0.046, 0.150)], '#8a5a34', 10, lo=[0, 1, 3], cap=False, M=LIE_Z, tone=1.15); _disc_z(T, 0.155, '#f8f0da', 0.046, 10)
    for i in range(12): a = 2 * math.pi * i / 12; r = 0.128; q = 0.010 if i % 3 else 0.018; c, s = math.cos(a), math.sin(a); face_z(T, [(c * (r - q) - s * 0.006, s * (r - q) + c * 0.006), (c * (r - q) + s * 0.006, s * (r - q) - c * 0.006), (c * (r + q * 0.7) + s * 0.006, s * (r + q * 0.7) - c * 0.006), (c * (r + q * 0.7) - s * 0.006, s * (r + q * 0.7) + c * 0.006)], 0.057, '#3a3034')
@thing('tallClock', 120)
def _(T):
    """2 m high, 0.5 wide; its face sits at y 1.6 on z = 0.2."""
    W = '#6b4329'; box(T, -0.235, 0.10, -0.2, 0.235, 1.90, 0.2, W, grain='y', layer='toon', skip='xXy', crook=0.003, tone=1.0); bar(T, (-0.28, 0.055, 0.005), (0.28, 0.055, 0.005), 0.43, 0.11, W, layer='toon', skip='yz', tone=0.86); bar(T, (-0.28, 1.93, 0.005), (0.28, 1.93, 0.005), 0.43, 0.07, W, layer='toon', skip='z', tone=1.25)
    panel(T, -0.17, 0.42, 0.17, 1.32, 0.2, 0.030, W, role='fixed', tone=1.22, inset=0.02); face_z(T, [(-0.105, 0.50), (0.105, 0.50), (0.105, 1.24), (-0.105, 1.24)], 0.242, '#2a1c16'); bar(T, (0, 0.72, 0.252), (0, 1.22, 0.252), 0.018, 0.008, BRASS, (0, 0, 1), skin=None, skip='xXyzZ'); _disc_z(T, 0.065, '#e8c25a', 0.262, 8, (0, 0.68))
    for s in (-1, 1): panel(T, s * 0.10 - 0.07, 0.18, s * 0.10 + 0.07, 0.35, 0.2, 0.018, W, role='fixed', tone=1.14, inset=0.014)
@thing('keys', 70, on='wall')
def _(T):
    """A board of keys, 0.5 wide, its foot at y = 0."""
    bar(T, (-0.25, 0.07, 0.018), (0.25, 0.072, 0.018), 0.14, 0.036, '#8a5a34', (0, 0, 1), skip='y', tone=1.1)
    for i in range(4):
        x = -0.18 + i * 0.12; orb(T, (x, 0.075, 0.046), 0.016, IRON_L, 8); face_z(T, [(x - 0.024, 0.035), (x, 0.010), (x + 0.024, 0.035), (x, 0.062)], 0.056, BRASS); face_z(T, [(x - 0.008, -0.075), (x + 0.008, -0.075), (x + 0.008, 0.016), (x - 0.008, 0.016)], 0.048, BRASS, tone=0.94); face_z(T, [(x, -0.075), (x + 0.028, -0.075), (x + 0.028, -0.050), (x, -0.050)], 0.040, BRASS, tone=0.9)
@thing('bladeRack', 150, on='wall', a='#8a5a34')
def _(T):
    """1.4 wide: two rails and five blades."""
    for y in (0.04, 0.74): bar(T, (-0.7, y, 0.035), (0.7, y, 0.035), 0.085, 0.07, '#8a5a34', (0, 0, 1), role='a', skip='y', crook=0.004, tone=1.08)
    for i in range(5): x = -0.56 + i * 0.28; blade(T, (x, 0.12, 0.100), (x, 0.96, 0.100), 0.062, 0.020); bar(T, (x - 0.085, 0.115, 0.100), (x + 0.085, 0.115, 0.100), 0.035, 0.032, BRASS, (0, 0, 1), skin=None, skip='y'); bent_rod(T, [(x, 0.10, 0.10), (x, -0.03, 0.10)], 0.017, '#5a3a24', 4)

# ─── The keeper's bar, a counter, kegs, spears ───────────────────────────────────

@thing('counter', 90, a='#8a5a34', b='#6a4428')
def _(T):
    """x -0.5..0.5 (made 1.4 long), y 0..1 (0.98 m), z -0.5..0.5 (0.45), its front to +z. Roles: a the top, b its front."""
    with T.at(0, 0, 0, s=(1 / 1.4, 1 / 0.98, 1 / 0.45)):
        box(T, -0.655, 0, -0.18, 0.655, 0.91, 0.165, '#6a4428', role='b', layer='toon', skip='yY', crook=0.003, tone=0.96)
        boards(T, -0.70, 0.70, -0.225, 0.225, 0.98, 0.07, (0.5,), (1.10, 1.22), '#8a5a34')
        for i in range(3): x = -0.43 + 0.43 * i; panel(T, x - 0.175, 0.17, x + 0.175, 0.80, 0.165, 0.028, '#6a4428', role='b', tone=(1.14, 1.24, 1.10)[i], inset=0.035)
        bar(T, (-0.66, 0.05, 0.185), (0.66, 0.05, 0.185), 0.10, 0.03, '#6a4428', (0, 0, 1), role='b', skip='y', crook=0.0, tone=0.80)
@thing('keg', 110)
def _(T):
    """Lying on the bar, its tap to +z: 0.36 across, 0.34 long, on a rest."""
    turned_(T, [(-0.17, 0.145), (0.0, 0.178), (0.17, 0.145)], '#96602f', 8, staves=8, phase=0.0, lo=[0, 1, 2], cap=True, foot=True, capcol='#a8743f', M=LIE_Z, c=(0, 0.215, 0), layer='toon')
    for z in (-0.10, 0.10): hoop_(T, z, 0.163, 0.035, IRON_L, 0.010, 8, M=LIE_Z, c=(0, 0.215, 0), phase=0.0)
    for z in (-0.09, 0.09): bar(T, (-0.15, 0.03, z), (0.15, 0.03, z), 0.05, 0.06, OAK_D, skip='y', tone=1.1)
    bent_rod(T, [(0, 0.145, 0.16), (0, 0.145, 0.245), (0, 0.105, 0.255)], 0.018, BRASS, 4); bar(T, (-0.03, 0.175, 0.215), (0.03, 0.175, 0.215), 0.018, 0.018, BRASS, skin=None)
@thing('cashBox', 50, on='air')
def _(T): box(T, -0.13, 0, -0.115, 0.13, 0.11, 0.115, '#6a4428', skip='yY', layer='flat', crook=0.0, tone=1.1); face_y(T, [(-0.115, -0.10), (0.115, -0.10), (0.115, 0.10), (-0.115, 0.10)], 0.085, '#2a1a12'); bar(T, (-0.13, 0.17, -0.135), (0.13, 0.17, -0.135), 0.03, 0.16, '#6a4428', (0, 1, 0), tone=1.2, crook=0.0) ; panel(T, -0.025, 0.045, 0.025, 0.09, 0.115, 0.012, BRASS, role='fixed', inset=0.008)
def face_y(T, pts, y, col, role='fixed', tone=1.0): P = np.array([(x, y, z) for x, z in pts], float); F = _facing(P, [tuple(range(len(P)))], (0, 1, 0)); T.add((P, F), (P, F), col, 'flat', role, tone=tone)
@thing('spear', 34)
def _(T):
    """Standing, 1.35 long from y = 0."""
    bent_rod(T, [(0, 0, 0), (0, 1.12, 0)], 0.020, OAK, 4, caps=False, skin='wood'); blade(T, (0, 1.10, 0), (0, 1.35, 0), 0.085, 0.026, tip=0.7); turned_(T, [(1.06, 0.032), (1.12, 0.026)], BRASS, 4, cap=False, skin=None)

# ─── What the schools have ────────────────────────────────────────────

@thing('lectern', 80, a='#8a5a34')
def _(T):
    W = '#8a5a34'
    for q in (0, 90): 
        with T.at(0, 0, 0, ry=q): bar(T, (-0.24, 0.04 + 0.012 * (q > 0), 0), (0.24, 0.04 + 0.012 * (q > 0), 0), 0.12, 0.08, W, role='a', skip='y', tone=0.9)
    turned_(T, [(0.06, 0.095), (0.18, 0.060), (0.44, 0.085), (0.70, 0.055), (0.84, 0.11)], W, 6, lo=[0, 1, 2, 3, 4], cap=False, role='a', layer='toon')
    with T.at(0, 0.875, 0, rx=14): bar(T, (-0.31, 0, 0), (0.31, 0, 0), 0.44, 0.05, W, role='a', layer='toon', tone=1.18); bar(T, (-0.29, 0.035, 0.205), (0.29, 0.035, 0.205), 0.03, 0.03, W, role='a', skip='y', tone=1.0)
@thing('practicePost', 100)
def _(T): turned_(T, [(0, 0.15), (0.5, 0.115), (1.22, 0.105)], '#6a4630', 6, cap=False, layer='toon', wob=0.05, tone=lambda P, N: np.clip(1.15 - 0.7 * np.clip(P[:, 1] - 0.45, 0, 1), 0.4, 1.2)); bar(T, (-0.33, 1.04, 0), (0.33, 1.06, 0), 0.13, 0.13, '#3a2a24', layer='toon', crook=0.012); turned_(T, [(1.18, 0.10), (1.24, 0.145), (1.42, 0.135), (1.52, 0.05)], '#3e332e', 6, lo=[0, 1, 2, 3], cap=True, layer='toon', skin=None); bent_rod(T, [(-0.09, 0.98, 0.10), (0.10, 1.12, 0.10)], 0.018, ROPE, 3); bent_rod(T, [(0.09, 0.98, 0.115), (-0.10, 1.12, 0.115)], 0.018, ROPE, 3)
@thing('candelabra', 130)
def _(T):
    """Three-armed, 1.2 high; the candles go on at x -0.12, 0, 0.12, y 1.2."""
    turned_(T, [(0, 0.14), (0.05, 0.12), (0.08, 0.035), (0.55, 0.028), (0.60, 0.05), (0.65, 0.026), (1.19, 0.026)], BRASS, 6, lo=[0, 1, 2, 4, 6], cap=False, skin=None)
    for s in (-1, 1): bent_rod(T, [(0, 0.98, 0), (s * 0.09, 1.02, 0), (s * 0.12, 1.12, 0), (s * 0.12, 1.20, 0)], 0.016, BRASS, 4, caps=False)
@thing('gear', 60, on='air', a='#c9a24a')
def _(T):
    """Radius 1 (0.2 m), 0.05 thick (z 0..0.05), its teeth and spokes to +z."""
    n = 6; p = []
    for i in range(n):
        for r, o in ((1.0, 0.10), (1.0, 0.36), (0.80, 0.50), (0.80, 0.96)): a = 2 * math.pi * (i + o) / n; p.append((r * math.cos(a), r * math.sin(a)))
    P = np.array([(x, y, 0.05) for x, y in p] + [(x, y, 0.0) for x, y in p]); m = len(p); F = [tuple(range(m))] + [(m + i, m + (i + 1) % m, (i + 1) % m, i) for i in range(m)]
    c = np.array([(0, 0, 0.05)]); PP = np.concatenate([P, c]); G = [(2 * m, i, (i + 1) % m) for i in range(m)] + F[1:]; q = [(0.98 * math.cos(2 * math.pi * (i + o) / n), 0.98 * math.sin(2 * math.pi * (i + o) / n)) if o < 0.4 else (0.74 * math.cos(2 * math.pi * (i + o) / n), 0.74 * math.sin(2 * math.pi * (i + o) / n)) for i in range(n) for o in (0.23, 0.73)]
    LP = np.array([(x, y, 0.05) for x, y in q] + [(x, y, 0.0) for x, y in q] + [(0, 0, 0.05)]); k = len(q); LF = [(2 * k, i, (i + 1) % k) for i in range(k)] + [(k + i, k + (i + 1) % k, (i + 1) % k, i) for i in range(k)]
    T.add((PP, G), (LP, LF), '#c9a24a', 'flat', 'a', 20, 20); _disc_z(T, 0.56, '#6e4e22', 0.060, 8)
    for i in range(2): a = math.pi / 2 * i + 0.4; bar(T, (-0.56 * math.cos(a), -0.56 * math.sin(a), 0.066 + 0.004 * i), (0.56 * math.cos(a), 0.56 * math.sin(a), 0.066 + 0.004 * i), 0.18, 0.012, '#c9a24a', (0, 0, 1), role='a', skin=None, skip='xXyzZ', r=0.004)
    _disc_z(T, 0.20, '#e8c25a', 0.084, 6)
@thing('contraption', 170)
def _(T):
    M = '#74747f'; box(T, -0.5, 0, -0.35, 0.5, 0.11, 0.35, '#565662', layer='toon', skin=None, skip='y', crook=0.003)
    for x, z in ((-0.42, -0.28), (0.42, -0.28), (-0.42, 0.28)): bar(T, (x, 0.10, z), (x, 1.32, z), 0.06, 0.06, M, (0, 0, 1), layer='toon', skin=None, skip='xX', crook=0.0); orb(T, (x, 1.35, z), 0.045, BRASS, 8)
    bar(T, (-0.42, 1.30, -0.28), (0.42, 1.30, -0.28), 0.042, 0.042, M, skin=None, skip='xX', crook=0.0); bar(T, (-0.42, 1.286, -0.28), (-0.42, 1.286, 0.28), 0.042, 0.042, M, skin=None, skip='xX', crook=0.0)
    bent_rod(T, [(-0.42, 0.40, 0.31), (-0.04, 0.40, 0.33), (0.03, 0.48, 0.28), (0.05, 0.90, 0.02)], 0.034, '#b4703a', 4, caps=False)
    for x in (-0.16,): turned_(T, [(-0.02, 0.046), (0.02, 0.046)], BRASS, 5, cap=False, M=LIE_X, c=(x, 0.40, 0.32), skin=None)
    turned_(T, [(0.86, 0.10), (0.92, 0.075)], BRASS, 6, cap=True, c=(0.05, 0, 0), skin=None)
@thing('core', 24, on='air', a='#4ff0c8')
def _(T): orb(T, (0, 0, 0), 0.14, '#4ff0c8', 24, role='a', layer='glow', tone=1.1)
@thing('spanner', 40)
def _(T): bar(T, (0.35, 0.022, 0.5), (0.58, 0.022, 0.62), 0.045, 0.03, '#8a8f9a', skin=None, skip='y'); [bar(T, (0.57, 0.022, 0.615), (0.60 + 0.05 * (q > 0), 0.022, 0.685 - 0.05 * (q > 0)), 0.035, 0.032, '#a4aab6', skin=None, skip='xy') for q in (0, 1)]
@thing('geode', 90)
def _(T):
    carved(T, cut(boulder((0, 0.20, 0), (0.28, 0.24, 0.27), 5, 14, deep=0.85), block((0, 0.50, 0.0), (0.5, 0.25, 0.5))), '#6a645e', 420, 44, h=0.018, plane=0.08, layer='toon')
    _disc(T, 0.262, 0.205, '#4a3a5e', 8, 'flat', 'fixed', 0.0, (0, 0, 0), 1.0)
@thing('geodeGems', 60, on='air', a='#b06aff')
def _(T):
    for i in range(6): a = i * 2.4; r = 0.045 + 0.022 * i; h = 0.16 - 0.012 * i; turned_(T, [(0.27, 0.036), (0.27 + h * 0.6, 0.040), (0.27 + h, 0.003)], '#b06aff', 4, lo=[0, 1, 2] if i < 2 else [1, 2], cap=False, c=(math.cos(a) * r, 0, math.sin(a) * r), role='a', skin=None, layer='glow', tone=(1.0, 1.3, 0.86)[i % 3], phase=i * 0.3)
@thing('target', 80, on='wall')
def _(T):
    """A round of straw, 0.8 across."""
    turned_(T, [(0, 0.39), (0.055, 0.405), (0.075, 0.36)], '#d0a868', 12, lo=[0, 1, 2], cap=True, M=LIE_Z, tone=lambda P, N: 1 + 0.10 * np.sin(np.hypot(P[:, 0], P[:, 1]) * 90))
    for r, z, c in ((0.27, 0.090, '#c9483a'), (0.18, 0.108, '#f4ead2'), (0.09, 0.126, '#c9483a')): _disc_z(T, r, c, z, 10 if r > 0.1 else 8)
@thing('knife', 20, on='air')
def _(T):
    """Stuck in a target: its point at the origin, its grip out along z."""
    blade(T, (0.025, 0.025, 0.17), (0, 0, 0), 0.035, 0.012); bent_rod(T, [(0.025, 0.025, 0.16), (0.04, 0.04, 0.27)], 0.016, '#3a2a28', 4)
@thing('baluster', 24, a='#8a5a34')
def _(T): turned_(T, [(0, 0.020), (0.12, 0.020), (0.38, 0.034), (0.60, 0.018), (1.0, 0.020)], '#8a5a34', 4, lo=[0, 2, 3, 4], cap=False, role='a')
@thing('newel', 40, a='#5f3b22', b='#b98350')
def _(T):
    """A stair's post: 0.1 square, 1 high, with its cap over it (metres from y = 1)."""
    bar(T, (0, 0, 0), (0, 1, 0), 0.10, 0.10, '#5f3b22', (0, 0, 1), role='a', layer='toon', skip='xX', crook=0.0)
@thing('newelCap', 34, on='air', b='#b98350')
def _(T): bar(T, (-0.07, 0.025, 0), (0.07, 0.025, 0), 0.14, 0.05, '#b98350', role='b', layer='toon', skin=None, skip='', crook=0.0); orb(T, (0, 0.085, 0), 0.052, '#b98350', 12, role='b', tone=1.1)
@thing('flaskTop', 20, on='air')
def _(T):
    """A flask's neck and cork, 0.065 high (over the glass the game draws glowing)."""
    turned_(T, [(0, 0.024), (0.045, 0.021)], '#e8f0f4', 4, cap=False, skin=None); turned_(T, [(0.036, 0.027), (0.065, 0.023)], '#8a6a44', 4, lo=[0, 1], cap=True, skin=None)
@thing('cookPan', 40, on='air')
def _(T): turned_(T, [(0, 0.085), (0.05, 0.108), (0.115, 0.098), (0.125, 0.112), (0.118, 0.09)], '#3a3640', 7, lo=[0, 1, 3, 4], cap=True, capcol='#c9a070', skin=None); bent_rod(T, [(0.10, 0.10, 0), (0.155, 0.105, 0)], 0.016, IRON_L, 3); bent_rod(T, [(-0.10, 0.10, 0), (-0.155, 0.105, 0)], 0.016, IRON_L, 3)
@thing('apple1', 14, on='air', a='#d84a3a')
def _(T): orb(T, (0, 0.05, 0), 0.055, '#d84a3a', 12, role='a', sy=0.92)
