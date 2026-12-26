"""
The set pieces of the fight locations (roadmap #311), after the sheets in art-3d/wilds/concepts: the goblins' camp, the temple, the mine, the citadel,
what the Breaking burnt, the caravan's road and the river. Measures, places and colours are the drawn ones' (`setPieces.ts`); how they are put
together stands in `wildDraw.ts`. Loaded after wilds.py. Wagons and ore carts stay drawn.
"""
POLE, POLE_D, BLUE, GOLD, RED, STRAW = '#6a4a2c', '#5a3e26', '#3f5a86', '#c9a86a', '#a8241e', '#dcb850'
SQ = math.pi / 4 + 0.1293       # `chisel`'s turn that sets a four-sided upright one square

def town(T, id):
    """A thing of the towns as it is (its colours its own)."""
    n = len(T.pieces); TOWN[id]['make'](T)
    for q in T.pieces[n:]: q['role'] = 'fixed'
def pole(T, a, b, r, col=POLE, r1=None, n=5, layer='toon', mid=None, tone=1.0): bent_rod(T, [(*a, r)] + ([mid] if mid else []) + [(*b, r1 or r * 0.85)], r, col, n, layer, skin='wood', tone=tone)
def splinter(T, a, b, r, col=POLE, n=4, layer='flat', role='fixed', seed=1): a, b = np.array(a, float), np.array(b, float); chisel(T, [(*a, r), (*(a * 0.45 + b * 0.55), r * 0.72), (*b, 0.004)], n, col, role, layer, seed=seed, jag=0.12, chips=0.004)
def lie(z=1): return dict(M=LIE_Z if z else LIE_X)
def hang(T, w, y0, y1, z, col, c=0.0, tail=0.0, n=2, role='fixed', wave=0.02, lo=(3, 4), thick=0.02, ragged=0.0, layer='toon', tail2=None, seed=1, tone=1.0):
    """A hanging cloth from y1 down to y0, its lower edge cut: `tail` lifts it in the middle (a swallow tail; below 0: a point), `ragged` in tongues."""
    def S(u, v):
        k = np.abs(u - 0.5) * 2; e = tail * (1 - k) + ragged * (np.abs(((u * 3.0 + 0.1) % 1) - 0.5) * 2)
        y = y0 + e * (1 - v) ** 1.5 + (y1 - y0) * v; return np.stack([c + (u - 0.5) * w * (0.94 + 0.06 * v), y, z + wave * np.sin(u * 6.28 * n + v * 2 + seed) * (1.1 - v)], axis=1)
    cloth(T, S, col, (24, 24), lo, thick, layer, role, uvtone=lambda u, v: (0.90 + 0.16 * np.sin(u * 6.28 * n + v * 2 + seed + 0.8)) * (0.84 + 0.2 * v), soft_lo=50, tone=tone)
def patch(T, pts, z, col, t=0.03, role='fixed', layer='flat', tone=1.0): slab(T, pts, z, t, col, layer, role, back=False, skin=None, tone=tone)

# ─── The goblins' camp ───────────────────────────────────────────────

@thing('strawBed', 790, a='#7a5a3a')
def _(T):
    for s in (-1, 1):
        pole(T, (s * 0.54, 0.21, -1.27), (s * 0.54, 0.20, 1.27), 0.075, POLE, n=5)
        for z in (-1, 1): turned_(T, [(-0.02, 0.12), (0.30, 0.10)], POLE_D, 6, cap=True, c=(s * 0.54, 0, z * 1.05), layer='toon', capcol='#b88a58')
    for z in (-1, 1): pole(T, (-0.60, 0.25, z * 1.18), (0.60, 0.24, z * 1.18), 0.055, POLE, n=4)
    box(T, -0.50, 0.14, -1.10, 0.50, 0.44, 1.12, STRAW, grain='z', layer='toon', crook=0.045, r=0.07, skip='y', seg=2, bevel=0.0, deep=0.012); rn = _rng(5)
    for i in range(12): s = -1 if i % 2 else 1; z = -1.0 + i * 0.18; blade_(T, (s * 0.40, 0.36, z), 0.12, 0.05, 1.7, (0 if s > 0 else math.pi) + rn.uniform(-0.6, 0.6), '#ecca68', 'fixed', bend=0.1)
    def S(u, v): x = (u - 0.5) * 2; d = np.clip(np.abs(x) - 0.80, 0, 1) * 5; return np.stack([0.02 + x * (0.62 - 0.03 * d), 0.50 - 0.20 * d ** 1.4 + 0.025 * np.sin(u * 9 + v * 5) - 0.12 * (v < 0.02) - 0.07 * (v > 0.98), 1.02 - v * (1.12 + 0.10 * np.sin(u * 14))], axis=1)
    cloth(T, S, '#7a5a3a', (26, 22), (6, 3), 0.05, 'toon', 'a', uvtone=lambda u, v: 0.86 + 0.24 * np.abs(np.sin(u * 40 + 3 * np.sin(v * 30))), both=False)
    with T.at(0, 0.52, -0.82, ry=5): carved(T, U(ball((0, 0, 0), (0.33, 0.115, 0.20)), cone((-0.3, 0.03, 0), (-0.40, 0.05, 0.02), 0.06, 0.045), k=0.04), '#c4ae84', 700, 34, h=0.018, plane=0.05, layer='toon')
    for i in range(3): splinter(T, (-0.34 + i * 0.3, 0.02, 1.30), (-0.10 + i * 0.26, 0.035, 1.42 + 0.06 * (i % 2)), 0.018, '#ecca68', 3)
@thing('club', 294)
def _(T):
    chisel(T, [(-0.46, 0.09, 0.02, 0.060), (-0.10, 0.10, 0, 0.075), (0.24, 0.13, 0, 0.135), (0.45, 0.14, 0, 0.150), (0.56, 0.14, 0, 0.09)], 7, '#8a5a32', seed=4, jag=0.09, foot=True)
    turned_(T, [(-0.36, 0.076), (-0.14, 0.086)], '#3e2a1e', 6, cap=False, M=LIE_X, c=(0, 0.095, 0.01), layer='flat', skin=None, staves=0)
    hoop_(T, 0.20, 0.135, 0.05, IRON_L, 0.014, 7, M=LIE_X, c=(0, 0.13, 0))
    for a, x in ((0.4, 0.33), (1.5, 0.42), (2.6, 0.34), (1.0, 0.50)): d = np.array([0.10, math.sin(a), math.cos(a)]); c = np.array([x, 0.135, 0]); splinter(T, c + d * 0.12, c + d * 0.27, 0.036, '#d8d0c0', 4, seed=int(a * 10))
@thing('campRing', 560)
def _(T): town(T, 'campfire')
@thing('spit', 330)
def _(T):
    for s in (-1, 1): pole(T, (s * 0.80, -0.02, 0.02), (s * 0.77, 1.02, 0), 0.040, POLE, n=4); pole(T, (s * 0.77, 0.92, 0), (s * 0.92, 1.18, 0.01), 0.030, POLE, n=4, layer='flat'); pole(T, (s * 0.77, 0.92, 0), (s * 0.68, 1.16, -0.01), 0.028, POLE, n=4, layer='flat')
    pole(T, (-0.98, 1.02, 0), (0.98, 1.02, 0), 0.026, '#9a7a50', n=4)
    f = U(ball((-0.02, 1.0, 0), (0.23, 0.145, 0.15)), ball((0.17, 1.01, 0), (0.13, 0.12, 0.12)), chain([(0.20, 0.96, 0.08, 0.07), (0.34, 0.90, 0.10, 0.045), (0.40, 0.95, 0.10, 0.030)]), chain([(0.20, 0.96, -0.08, 0.07), (0.34, 0.90, -0.10, 0.045), (0.40, 0.95, -0.10, 0.030)]), ball((-0.20, 1.03, 0), (0.09, 0.09, 0.13)), k=0.04)
    carved(T, f, '#a8522a', 1200, 64, h=0.014, plane=0.03, layer='toon', tone=lambda P, N: 1 + 0.18 * noise3(P, 0.06, 4) + 0.15 * N[:, 1]); 
    for z in (-1, 1): orb(T, (0.42, 0.955, z * 0.10), 0.028, '#f0e6d0', 8, 60)
@thing('campFlames', 180, on='air')
def _(T):
    flame(T, (0, 0, 0), 0.92, 0.22, 3, 5)
    for i, (h, r) in enumerate(((0.60, 0.14), (0.52, 0.13), (0.42, 0.11))): a = i * 2.1 + 0.9; flame(T, (math.cos(a) * 0.19, 0, math.sin(a) * 0.19), h, r, i + 5, 4)
def skull(T, c, s, col='#ece4d0', dark='#2a1c18', z=1.0):
    with T.at(*c, s=(s, s, s * z)):
        carved(T, U(ball((0, 0.10, 0), (0.50, 0.46, 0.30)), block((0, -0.36, 0.04), (0.26, 0.18, 0.18), 0.06), k=0.10), col, 700, 40, h=0.05, plane=0.10, layer='flat', soft=30, soft_lo=34)
        for q in (-1, 1): patch(T, [(q * 0.09, 0.02), (q * 0.33, 0.06), (q * 0.32, 0.24), (q * 0.13, 0.20)], 0.36, dark, 0.10)
        patch(T, [(-0.05, -0.16), (0.05, -0.16), (0, -0.02)], 0.35, dark, 0.10)
        for q in (-0.10, 0.10): patch(T, [(q - 0.02, -0.52), (q + 0.02, -0.52), (q + 0.02, -0.36), (q - 0.02, -0.36)], 0.26, dark, 0.06)
@thing('hideBanner', 640, a='#9a3a1e')
def _(T):
    pole(T, (0, 0, 0), (0.05, 3.06, 0), 0.065, POLE_D, n=5, mid=(-0.05, 1.5, 0, 0.058)); pole(T, (-0.60, 2.70, 0.075), (0.64, 2.79, 0.075), 0.042, POLE_D, n=5); hoop_(T, 2.75, 0.06, 0.13, ROPE, 0.022, 5, c=(0.03, 0, 0.03))
    hang(T, 1.02, 1.08, 2.74, 0.115, '#9a3a1e', 0.02, ragged=0.34, n=1.5, role='a', lo=(6, 3), wave=0.022)
    skull(T, (0.02, 2.13, 0.165), 0.42, z=0.35)
    for s in (-1, 1): bent_rod(T, [(0.05 + s * 0.02, 3.00, 0, 0.055), (0.05 + s * 0.22, 3.08, 0, 0.048), (0.05 + s * 0.34, 3.30, 0, 0.008)], 0.05, '#e8dcc0', 5, 'toon')
    for s in (-1, 1): splinter(T, (s * 0.46, 2.70, 0.09), (s * 0.50, 2.38, 0.17), 0.030, '#e8dcc0', 3)
@thing('cairn', 560)
def _(T):
    for i in range(6): a = i * 1.047 + 0.3; crag(T, (math.cos(a) * 0.50, 0.13, math.sin(a) * 0.50), (0.31, 0.25, 0.28), ('#7a7068', '#6a625c', '#857a70')[i % 3], 20, seed=60 + i)
    for i in range(3): a = i * 2.1; crag(T, (math.cos(a) * 0.20, 0.32, math.sin(a) * 0.20), (0.23, 0.19, 0.21), ('#8a7f74', '#6f665f', '#7a7068')[i], 18, seed=70 + i)
def cone_wall(T, ry, h, R=1.64, H=2.27, out=0.03): return T.at(0, 0, 0, ry=ry), T.at(0, h, R * (1 - h / H) + out, rx=-math.degrees(math.atan(R / H)))
@thing('hideTent', 528, a='#8a6440')
def _(T):
    def S(u, v): a = -(u * 2 * math.pi) + math.pi / 2; r = (1.66 * (1 - v) + 0.11 * v) * (1 - 0.055 * (1 - np.abs(np.cos(a * 4 + math.pi / 2))) * (1 - v * 0.6)); return np.stack([r * np.cos(a), 2.10 * v - 0.02 + 0 * a, r * np.sin(a)], axis=1)
    def mk(nu, nv):
        u, v = np.meshgrid(np.arange(nu) / nu, np.linspace(0, 1, nv + 1)); P = S(u.ravel(), v.ravel()); F = [(j * nu + i, j * nu + (i + 1) % nu, (j + 1) * nu + (i + 1) % nu, (j + 1) * nu + i) for j in range(nv) for i in range(nu)]; return P, _outward(P - (0, 0.8, 0), F)
    H, L = mk(64, 20), mk(8, 2); ph = np.arctan2(H[0][:, 2], H[0][:, 0])
    T.add((*H, 0.92 + 0.12 * noise3(H[0], 0.25, 3) - 0.22 * (np.abs(np.cos(ph * 4 + math.pi / 2)) > 0.985)), L, '#8a6440', 'toon', 'a', 40, 24)
    for i in range(4): a = i * 1.57 + 0.5; pole(T, (math.cos(a) * 0.09, 1.92, math.sin(a) * 0.09), (-math.cos(a) * 0.20, 2.60 + 0.07 * (i % 2), -math.sin(a) * 0.20), 0.042, POLE_D, n=4)
    hoop_(T, 2.02, 0.17, 0.12, ROPE, 0.02, 7)
    for ry, h, w, c in ((42, 0.95, 0.30, '#b08654'), (-44, 0.72, 0.27, '#5e4630'), (128, 1.0, 0.28, '#a07a4a'), (-130, 0.8, 0.30, '#6a5034')):
        A, B = cone_wall(T, ry, h)
        with A, B: patch(T, [(-w, -w * 0.8), (w * 0.8, -w), (w, w * 0.7), (-w * 0.7, w * 0.9)], 0.02, c, 0.05); [stud(T, (x * w * 0.8, y * w * 0.7, 0.03), r=0.022, col='#2e2018') for x in (-1, 0, 1) for y in (-1, 1)]
    A, B = cone_wall(T, 0, 0.0)
    with A, B: patch(T, [(-0.42, 0.02), (0.42, 0.02), (0.05, 1.36), (-0.05, 1.36)], 0.03, '#2a1e16', 0.06)
    with A, B: patch(T, [(0.40, 0.03), (0.84, 0.16), (0.52, 0.80), (0.08, 1.34)], 0.085, '#a88256', 0.05, layer='toon'); patch(T, [(-0.40, 0.03), (-0.60, 0.05), (-0.13, 1.36), (-0.05, 1.36)], 0.075, '#5a3e26', 0.05)
@thing('mill', 1594)
def _(T):
    stone(T, (0, 0.09, 0), (4.3, 0.22, 4.3), '#9a8e7a', skip='y', crook=0.004, r=0.06); rn = _rng(9)
    for i, (x, z, w, d) in enumerate(((-1.6, 1.62, 0.90, 0.80), (0.98, 1.72, 1.15, 0.66), (1.78, 0.62, 0.55, 1.05), (1.80, -0.75, 0.55, 1.10), (-1.80, 0.20, 0.55, 1.30))): stone(T, (x, 0.205, z), (w, 0.09, d), ('#aa9e88', '#8f8470', '#a39780')[i % 3], ry=rn.uniform(-4, 4), skip='y', crook=0.05, r=0.03, layer='flat')
    ring_stones(T, 0.18, 0.62, 1.78, 10, '#a89c88', 0.3, 0.2, vary=0.16); turned_(T, [(0.55, 1.62), (1.6, 1.47), (3.0, 1.32), (4.40, 1.20)], '#e6e0d0', 10, lo=[0, 3], cap=False, layer='toon', skin='stone', soft_lo=30)
    hoop_(T, 2.35, 1.385, 0.16, '#6a4a2c', 0.035, 10); turned_(T, [(4.30, 1.32), (4.52, 1.34)], '#8a5428', 10, cap=False, layer='toon')
    turned_(T, [(4.40, 1.62), (4.62, 1.55), (5.25, 0.98), (5.85, 0.36), (6.12, 0.06)], '#c4823e', 10, lo=[0, 1, 2, 4], staves=20, cap=False, foot=True, layer='toon', soft_lo=22, capcol='#5e3a1e')
    for i, (x, y, z) in enumerate(((0.9, 1.4, 1.18), (0.35, 3.5, 1.24))): stone(T, (x, y, z), (0.40, 0.20, 0.10), '#c4b8a0', ry=math.degrees(math.atan2(x, z)), layer='flat', crook=0.05)
    with T.at(0, 0.60, 1.60, rx=-6):
        patch(T, [(-0.42, -0.38), (0.42, -0.38), (0.42, 0.62), (0.22, 0.88), (-0.22, 0.88), (-0.42, 0.62)], 0.06, '#6a4a2c', 0.16, layer='toon'); [box(T, -0.32 + i * 0.215, -0.36, 0.05, -0.115 + i * 0.215, 0.68 + 0.09 * (i == 1), 0.10, ('#8a5a34', '#7a4e2c', '#94623a')[i], grain='y', skip='xXyz') for i in range(3)]; orb(T, (0.20, 0.16, 0.13), 0.04, IRON_L, 8)
    for x, y, z, ry in ((0.50, 2.75, 1.29, 20), (-0.55, 3.62, 1.17, -25)):
        with T.at(x, y, z, ry=ry, rx=-5): patch(T, [(-0.24, -0.28), (0.24, -0.28), (0.24, 0.28), (-0.24, 0.28)], 0.05, '#7a5634', 0.10, layer='toon'); patch(T, [(-0.16, -0.20), (0.16, -0.20), (0.16, 0.20), (-0.16, 0.20)], 0.07, '#ffd27a', 0.02); box(T, -0.02, -0.2, 0.07, 0.02, 0.2, 0.10, '#6a4a2c', grain='y', skip='yYz')
    turned_(T, [(1.0, 0.20), (1.86, 0.20), (2.02, 0.10)], '#6a4a2c', 7, M=LIE_Z, c=(0, 4.55, 0), layer='toon', capcol='#8a6238')
    for q in range(4):
        with T.at(0, 4.55, 1.78, rz=-math.degrees(q * math.pi / 2 + 0.35)):
            bar(T, (0, 0.12, 0), (0, 3.2, 0), 0.13, 0.10, '#7a5530', (0, 0, 1), taper=0.7, layer='toon', skip='x')
            def S(u, v): return np.stack([0.07 + u * 0.74, 0.62 + v * 2.48, -0.07 + 0.05 * np.sin(u * 3.1) * np.sin(v * 3.1)], axis=1)
            cloth(T, S, '#f2ead6', (10, 24), (1, 2), 0.02, 'toon', uvtone=lambda u, v: 0.90 + 0.12 * np.abs(np.sin(v * 12.6))); [box(T, 0.0, y, -0.030, 0.84, y + 0.05, 0.015, '#8a6a44', skip='xz') for y in (0.75, 1.42, 2.10, 2.80)]
@thing('scarecrow', 980)
def _(T):
    pole(T, (0, 0, 0), (0, 1.72, 0), 0.055, POLE, n=5); pole(T, (-0.68, 1.47, 0), (0.68, 1.42, 0), 0.042, POLE, n=4)
    def S(u, v): a = -u * 2 * math.pi + math.pi / 2; r = np.interp(v, [0, 0.25, 0.8, 1], [0.31, 0.24, 0.23, 0.10]) * (1 + 0.10 * np.sin(a * 4) * (1 - v)); return np.stack([r * 1.12 * np.cos(a), 0.98 + 0.68 * v - 0.07 * (np.sin(a * 5) > 0) * (v < 0.02), r * 0.72 * np.sin(a)], axis=1)
    cloth(T, S, '#4a6a8a', (36, 14), (8, 3), 0.02, 'toon', both=False, uvtone=lambda u, v: 0.90 + 0.12 * np.sin(u * 50) * (1 - v), soft_lo=40)
    for s in (-1, 1):
        chisel(T, [(s * 0.10, 1.52, 0, 0.125), (s * 0.38, 1.47, 0, 0.105), (s * 0.58, 1.43 + 0.01 * s, 0, 0.13)], 6, '#54769a' if s > 0 else '#456484', seed=4 + s, jag=0.05)
        for i in range(4): a = i * 1.57 + 0.4; splinter(T, (s * 0.56, 1.44, 0), (s * (0.84 + 0.03 * (i % 2)), 1.42 + 0.10 * math.cos(a), 0.10 * math.sin(a)), 0.030, '#f0d068', 3)
    patch(T, [(-0.18, 1.12), (0.0, 1.10), (0.01, 1.28), (-0.16, 1.27)], 0.20, '#b8763a', 0.05); patch(T, [(0.06, 1.34), (0.17, 1.32), (0.18, 1.43), (0.07, 1.44)], 0.19, '#c8a04a', 0.05)
    turned_(T, [(1.60, 0.09), (1.68, 0.18), (1.84, 0.215), (1.98, 0.17), (2.02, 0.05)], '#dcc690', 7, lo=[0, 1, 2, 3], cap=True, layer='toon', skin=None, soft_lo=40); hoop_(T, 1.645, 0.12, 0.05, '#a8242a', 0.03, 6)
    for x in (-1, 1): patch(T, [(x * 0.03, 1.84), (x * 0.09, 1.80), (x * 0.14, 1.86), (x * 0.08, 1.90)], 0.225, '#2a1c18', 0.05)
    patch(T, [(-0.10, 1.755), (0.0, 1.725), (0.10, 1.755), (0.0, 1.745)], 0.222, '#2a1c18', 0.05)
    with T.at(0.01, 1.97, 0, rz=-7): turned_(T, [(0.0, 0.36), (0.035, 0.34), (0.05, 0.19), (0.22, 0.14), (0.36, 0.03)], '#7a5e36', 8, lo=[0, 2, 3, 4], cap=True, foot=True, layer='toon', soft_lo=34); hoop_(T, 0.08, 0.185, 0.05, '#a8242a', 0.012, 8)
    for i in range(5): a = i * 1.257 + 0.4; clump(T, (math.cos(a) * 0.40, 0.03, math.sin(a) * 0.40), 0.40, ('#d8b450', '#c8a040')[i % 2], 20, sy=0.42, vary=0.14); splinter(T, (math.cos(a) * 0.62, 0.08, math.sin(a) * 0.62), (math.cos(a + 0.3) * 0.88, 0.16, math.sin(a + 0.3) * 0.88), 0.022, '#f0d068', 3)

# ─── The temple ─────────────────────────────────────────────────────

MARBLE, MARBLE2 = '#d6dccc', '#b8c4b4'
def shaft(T, y0, y1, r=0.44, r1=None, col=MARBLE): turned_(T, [(y0, r), (y1, r1 or r)], col, 10, staves=10, cap=False, layer='toon', skin='stone', phase=0.0, soft_lo=20)
def plinth_(T): stone(T, (0, 0.10, 0), (1.18, 0.22, 1.18), MARBLE2, skip='y', crook=0.012, r=0.03); turned_(T, [(0.20, 0.54), (0.26, 0.55), (0.33, 0.46)], MARBLE, 10, lo=[0, 2], cap=False, layer='toon', skin='stone', soft_lo=20)
@thing('templeColumn', 1100)
def _(T):
    plinth_(T); shaft(T, 0.31, 3.36, 0.44, 0.40); hoop_(T, 3.28, 0.41, 0.07, '#d8b45a', 0.02, 10)
    turned_(T, [(3.34, 0.42), (3.46, 0.50), (3.58, 0.58)], MARBLE2, 10, lo=[0, 2], cap=False, layer='toon', skin='stone', soft_lo=20); stone(T, (0, 3.68, 0), (1.22, 0.24, 1.22), MARBLE, crook=0.012, r=0.03)
    moss(T, (0.46, 0.16, 0.42), (0.24, 0.12, 0.22), 24, y0=-0.1, out=0.02, seed=3, role='fixed', form=ball((0.46, 0.14, 0.42), (0.22, 0.11, 0.20)), n=5)
@thing('templePlinth', 260)
def _(T): plinth_(T); moss(T, (-0.44, 0.16, 0.44), (0.24, 0.12, 0.22), 24, y0=-0.1, out=0.02, seed=4, role='fixed', form=ball((-0.44, 0.14, 0.44), (0.24, 0.11, 0.20)), n=5)
@thing('templeShaft', 420, on='air')
def _(T): shaft(T, 0.0, 1.02)
@thing('templeBreak', 90, on='air')
def _(T): chisel(T, [(0, -0.02, 0, 0.45), (-0.03, 0.10, 0.02, 0.40), (-0.12, 0.30, 0.05, 0.16)], 9, MARBLE, seed=8, jag=0.13)
@thing('templeDrum', 100)
def _(T): turned_(T, [(-0.31, 0.225), (0.31, 0.22)], MARBLE, 8, staves=8, cap=True, foot=True, M=LIE_Z, c=(0, 0.21, 0), layer='toon', skin='stone', capcol='#e6eadc', soft_lo=24)
@thing('templeRubble', 304)
def _(T):
    with T.at(0, 0.41, 0, ry=38): turned_(T, [(-0.31, 0.43), (0.31, 0.42)], MARBLE, 10, staves=10, cap=True, foot=True, M=LIE_Z, layer='toon', skin='stone', capcol='#e6eadc', soft_lo=24)
    stone(T, (0.44, 0.20, -0.40), (0.60, 0.42, 0.50), MARBLE2, ry=28, skip='y', crook=0.05); stone(T, (-0.46, 0.14, 0.43), (0.43, 0.30, 0.38), MARBLE, ry=-17, rz=7, crook=0.06)
    crag(T, (-0.48, 0.12, -0.46), (0.31, 0.24, 0.28), MARBLE2, 18, seed=41); crag(T, (0.52, 0.10, 0.48), (0.28, 0.22, 0.26), MARBLE, 16, seed=43); crag(T, (0.06, 0.05, 0.66), 0.12, MARBLE2, 12, seed=44)

# ─── The wood, the lava, the ice ─────────────────────────────────────────

@thing('lavaRock', 192)
def _(T):
    c, s = (0, 0.18, 0), (0.70, 0.62, 0.66); crag(T, c, s, '#2e2428', 46, seed=6); f = boulder(c, s, 6, 13, None, 0.78)
    def on(d):
        d = _u(np.array(d, float)); a, b = 0.0, 1.2
        for _ in range(24): m = (a + b) / 2; a, b = (m, b) if f(np.array([np.array(c) + d * m]))[0] < 0 else (a, m)
        return np.array(c) + d * (a + 0.006)
    for i, ds in enumerate((((0.1, 0.9, 0.35), (0.22, 0.55, 0.8), (0.12, 0.20, 1.0), (0.30, -0.12, 1.0)), ((0.22, 0.55, 0.8), (0.62, 0.42, 0.62), (0.9, 0.12, 0.4)), ((-0.55, 0.5, 0.6), (-0.62, 0.1, 0.75), (-0.4, -0.15, 0.9)))): bent_rod(T, [(*on(d), 0.030 if 0 < k < len(ds) - 1 else 0.012) for k, d in enumerate(ds)], 0.03, '#ff9a3a' if i else '#ffb84a', 4, 'glow')
@thing('log', 552)
def _(T):
    turned_(T, [(-2.0, 0.39), (-1.9, 0.355), (0.2, 0.345), (1.92, 0.36), (2.0, 0.375)], '#6a4e34', 9, lo=[0, 1, 3, 4], cap=True, foot=True, M=LIE_Z, c=(0, 0.35, 0), layer='toon', capcol='#d2b07c', wob=0.05, soft_lo=30)
    f = cone((0, 0.35, -2.5), (0, 0.35, 2.5), 0.35, 0.35); moss(T, (0.03, 0.35, -0.75), (0.35, 0.35, 0.80), 30, y0=0.45, seed=4, out=0.028, form=f, role='fixed'); moss(T, (-0.05, 0.35, 0.95), (0.35, 0.35, 0.48), 30, y0=0.5, seed=7, out=0.028, form=f, role='fixed', n=6, tone=0.9)
    chisel(T, [(0.20, 0.50, 0.30, 0.13), (0.42, 0.72, 0.38, 0.09), (0.60, 0.98, 0.42, 0.055)], 6, '#6a4e34', seed=5, jag=0.07)
    for z, r in ((1.36, 0.12), (1.58, 0.085)): stem_(T, (-0.26, 0.52, z), (-0.32, 0.66 + r * 0.3, z), r * 0.34, r * 0.28, 4, 'fixed'); dome_(T, (-0.32, 0.64 + r * 0.3, z), r, r * 0.8, '#e08a3a', 6, 'fixed', gills=False, layer='flat')
@thing('oldTree', 1366)
def _(T):
    trunk_(T, [(0, 0, 0, 0.86), (0.05, 1.2, 0.02, 0.66), (-0.04, 2.6, 0, 0.58), (0, 3.7, 0, 0.56)], '#5e4a36', 130, roots=6, r=0.40, l=1.05, seed=3, hi=3200, limbs=[((0, 2.7, 0), (1.15, 4.1, 0.35), 0.30, 0.20), ((0, 2.8, 0), (-1.1, 4.1, -0.1), 0.28, 0.20)])
    for i, (x, y, z, r, c, n) in enumerate(((0, 4.65, -0.10, 1.65, '#2f7a40', 56), (1.25, 4.75, 0.45, 1.20, '#3f8f48', 42), (-1.25, 4.65, 0.10, 1.18, '#3a8444', 42), (0.15, 5.75, -0.40, 1.05, '#58ac58', 42), (-0.35, 4.55, 1.05, 0.95, '#3a8a46', 36), (0.60, 5.15, 0.95, 0.75, '#4fa052', 36), (0.5, 4.5, -1.3, 0.9, '#2f7a40', 30))): clump(T, (x, y, z), r, c, n, turn=i * 0.8, vary=0.13)
    f = cone((0, 0.6, 0), (0, 3.4, 0), 0.72, 0.58)
    for a, y in ((1.3, 0.9), (2.4, 0.7)): c = np.array([math.cos(a) * 0.62, y, math.sin(a) * 0.62]); clump(T, c, 0.30, '#6f9a4a', 20, 'flat', sy=1.5)
    for x, z, y in ((-0.95, 1.30, 3.85), (0.05, 1.62, 3.95), (1.10, 1.25, 3.95), (1.75, 0.6, 4.0)): splinter(T, (x, y, z), (x + 0.04, y - 0.95, z + 0.02), 0.09, '#7aa05a', 4)
@thing('floe', 90)
def _(T):
    with T.at(0, 0, 0, s=(1, 1, 0.76)):
        chisel(T, [(0, -0.06, 0, 0.67), (0, 0.055, 0, 0.64)], 7, '#9fd4ee', seed=3, jag=0.08, cap=False); chisel(T, [(0, 0.05, 0, 0.655), (0, 0.10, 0, 0.60)], 7, '#eef8ff', seed=3, jag=0.08, tone=0.96)
        crag(T, (0.24, 0.10, -0.18), (0.16, 0.10, 0.15), '#f4fbff', 12, seed=5)

# ─── The mine ───────────────────────────────────────────────────────

@thing('timber', 300)
def _(T):
    for s in (-1, 1):
        bar(T, (s * 2.2, -0.02, 0), (s * 2.2, 2.68, 0), 0.28, 0.28, '#7a5634', (0, 0, 1), layer='toon', skip='x', crook=0.012, r=0.03, deep=0.010); bar(T, (s * 2.12, 1.95, 0), (s * 1.42, 2.72, 0), 0.17, 0.16, '#6a4a2c', (0, 0, 1), layer='toon', skip='xX')
        for y in (0.35, 2.30): box(T, s * 2.2 - 0.165, y - 0.05, -0.165, s * 2.2 + 0.165, y + 0.05, 0.165, IRON_L, skin=None, skip='yY', crook=0.002)
        stone(T, (s * 2.2, 0.05, 0), (0.46, 0.20, 0.46), '#7a7068', skip='y', crook=0.05)
    bar(T, (-2.48, 2.83, 0), (2.48, 2.82, 0), 0.31, 0.31, '#8a6238', layer='toon', crook=0.012, r=0.03, deep=0.010, tone=1.05)
@thing('mineLantern', 60, on='air', reach=0.2)
def _(T):
    bent_rod(T, [(0, 0.03, 0), (0, -0.17, 0)], 0.014, '#2a2a2a', 3, caps=False)
    with T.at(0, -0.16, 0, s=0.95): town(T, 'lantern')
@thing('rail', 80)
def _(T):
    for z, c in ((-0.36, '#6a5038'), (0.38, '#5e4632')): bar(T, (-0.54, 0.035, z), (0.54, 0.035, z + 0.02), 0.24, 0.10, c, crook=0.012, skip='y', layer='toon')
    for s in (-1, 1): bar(T, (s * 0.36, 0.115, -0.755), (s * 0.36, 0.115, 0.755), 0.075, 0.075, '#9a9ca6', skin=None, crook=0.0, skip='yxX', layer='toon', tone=1.05); [box(T, s * 0.36 - 0.075, 0.08, z - 0.05, s * 0.36 + 0.075, 0.105, z + 0.05, IRON_L, skin=None, skip='y') for z in (-0.36, 0.38)]
def sack_(T, h=0.62, r=0.30, col='#b89a6a', role='fixed', mouth=True, lo=(0, 1, 2, 3, 5), n=8, seed=3):
    turned_(T, [(-0.02, r * 0.80), (h * 0.20, r), (h * 0.55, r * 0.93), (h * 0.80, r * 0.52), (h * 0.86, r * 0.30), (h, r * 0.48)], col, n, lo=list(lo), cap=mouth, layer='toon', role=role, skin=None, wob=0.05, seed=seed, tone=lambda P, N: 0.94 + 0.10 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 7) * (P[:, 1] > h * 0.45), soft_lo=44); hoop_(T, h * 0.86, r * 0.31, 0.045, '#8a6a3e', 0.024, 6)
def crate2_(T, s, col='#a06e3e', edge='#87582f'):
    h = s / 2; b = s * 0.16; o = s * 0.025; w = s / 4
    def planks(P, N): q = np.where(np.abs(N[:, 1]) > 0.7, P[:, 0], np.where(np.abs(N[:, 2]) > 0.7, P[:, 0], P[:, 2])); f = np.abs((q / w) % 1 - 0.5) * 2; return np.where(f > 0.90, 0.62, 0.90 + 0.12 * np.sin(np.floor(q / w) * 5.1 + 1))
    with T.at(0, h, 0):
        bar(T, (-h, 0, 0), (h, 0, 0), s, s * 0.985, col, layer='toon', skip='y', crook=0.0, r=0.01, dens=1.6, tone=planks)
        for ry in (0, 90, 180, 270):
            with T.at(0, 0, 0, ry=ry):
                bar(T, (-h - o, -h + b / 2, h + o * 0.4), (h + o, -h + b / 2, h + o * 0.4), b, o * 2.2, edge, (0, 0, 1), r=0.006, crook=0.003, layer='toon', skip='xXyZ', tone=1.05); u = h - b / 2 - (0.024 if ry % 180 else 0.014); bar(T, (-h - o, u, h + o * 0.4), (h + o, u, h + o * 0.4), b, o * 2.2, edge, (0, 0, 1), r=0.006, crook=0.003, layer='toon', skip='xXy', tone=1.08)
                bar(T, (-h + b, -h + b, h + o * 0.2), (h - b, h - b, h + o * 0.2), b * 0.9, o * 1.8, edge, (0, 0, 1), r=0.006, crook=0.002, layer='flat', skip='xXyzZ')
                y = h + o * 0.4 + (0.016 if ry % 180 else 0); bar(T, (-h - o * 0.5, y, h - b / 2 + o), (h + o * 0.5, y, h - b / 2 + o), b, o * 2, edge, (0, 1, 0), r=0.006, crook=0.002, layer='toon', skip='yxXz', tone=1.14 + 0.01 * (ry % 180 > 0))
@thing('crateStack', 620)
def _(T):
    with T.at(-0.12, 0, -0.10, ry=11): crate2_(T, 0.80, '#96683c', '#75502c')
    with T.at(-0.07, 0.825, -0.06, ry=-19): crate2_(T, 0.56, '#ac7c48', '#8a5c32')
    with T.at(0.50, 0, 0.42): barrel_(T, 1.16)
    with T.at(-0.48, 0, 0.50, ry=20): sack_(T, 0.62, 0.30)
    stone(T, (0.52, 0.22, -0.50), (0.50, 0.46, 0.50), '#8a6238', ry=29, crook=0.012, r=0.02, skip='y')
@thing('coal', 144)
def _(T):
    for i, (x, z, r) in enumerate(((0, 0, 0.10), (0.17, 0.07, 0.075), (-0.13, 0.12, 0.085), (0.02, -0.18, 0.065), (-0.20, -0.08, 0.05))): crag(T, (x, r * 0.55, z), (r, r * 0.85, r * 0.95), ('#4a4854', '#34323a')[i % 2], 14, seed=50 + i, layer='flat', hi=300)

# ─── The citadel ─────────────────────────────────────────────────────

@thing('pylon', 268, a='#4e4858', b='#726c7c', c='#b872ff')
def _(T):
    stone(T, (0, 0.10, 0), (1.10, 0.24, 1.10), '#726c7c', role='b', skip='y', crook=0.012); chisel(T, [(0, 0.20, 0, 0.66), (0, 0.36, 0, 0.60)], 4, '#726c7c', 'b', turn=SQ, jag=0.0, seed=2)
    chisel(T, [(0, 0.34, 0, 0.53), (0, 1.85, 0, 0.40), (0, 3.30, 0, 0.27)], 4, '#4e4858', 'a', turn=SQ, jag=0.012, seed=3, vary=0.06); chisel(T, [(0, 3.28, 0, 0.34), (0, 3.46, 0, 0.34), (0, 3.58, 0, 0.20)], 4, '#726c7c', 'b', turn=SQ, jag=0.0, seed=4)
    for i in range(4): a = i * 1.571 + 0.785; splinter(T, (math.cos(a) * 0.20, 3.50, math.sin(a) * 0.20), (math.cos(a) * 0.26, 3.86, math.sin(a) * 0.26), 0.07, '#4e4858', 4, 'toon', 'a', seed=i)
    chisel(T, [(0, 3.56, 0, 0.07), (0, 3.90, 0, 0.17), (0, 4.42, 0, 0.004)], 5, '#b872ff', 'c', 'glow', chips=0, jag=0.03, vary=0.16, seed=6)
    k = math.degrees(math.atan((0.53 - 0.27) * 0.7071 / 2.96))
    for ry in (0, 90, 180, 270):
        with T.at(0, 0, 0, ry=ry):
            with T.at(0, 0.34, 0.53 * 0.7071 + 0.006, rx=-k):
                R = lambda pts: slab(T, pts, 0.015, 0.03, '#b872ff', 'glow', 'c', back=False, skin=None, edges=False)
                R([(0, 0.44), (0.085, 0.60), (0, 0.76), (-0.085, 0.60)]); R([(-0.018, 0.84), (0.018, 0.84), (0.018, 1.62), (-0.018, 1.62)]); R([(0.018, 1.16), (0.11, 1.34), (0.11, 1.40), (0.018, 1.24)]); R([(-0.018, 1.36), (-0.10, 1.54), (-0.10, 1.60), (-0.018, 1.44)]) if ry in (0, 90) else None; R([(0, 1.72), (0.06, 1.84), (0, 1.96), (-0.06, 1.84)])
@thing('gateTower', 592, a='#4e4858', b='#726c7c')
def _(T):
    ring_stones(T, -0.02, 0.52, 1.50, 12, '#726c7c', 0.3, 0.1, role='b', vary=0.12); turned_(T, [(0.45, 1.40), (4.3, 1.33)], '#4e4858', 12, cap=False, layer='toon', role='a', skin='stone', soft_lo=30); rn = _rng(4)
    for i in range(13): a = i * 2.399; y = 0.80 + (i * 0.618 % 1) * 3.2; r = 1.385 - 0.018 * y; stone(T, (math.sin(a) * r, y, math.cos(a) * r), (rn.uniform(0.40, 0.62), 0.26, 0.12), '#726c7c' if i % 3 == 0 else '#4e4858', ry=math.degrees(a), role='b' if i % 3 == 0 else 'a', layer='flat', crook=0.03, tone=rn.uniform(0.9, 1.25), skip='z')
    hoop_(T, 2.13, 1.375, 0.22, '#726c7c', 0.06, 12, layer='toon', role='b'); ring_stones(T, 4.24, 4.68, 1.56, 12, '#726c7c', 0.30, 0.0, role='b', vary=0.10); disc_(T, 4.60, 1.30, '#3a3644', 12)
    for q in range(8): a = q * math.pi / 4 + 0.39; stone(T, (math.sin(a) * 1.36, 4.86, math.cos(a) * 1.36), (0.54, 0.50, 0.40), '#4e4858', ry=math.degrees(a), role='a', skip='y', crook=0.03)
    stone(T, (0, 3.0, 1.36), (0.44, 0.92, 0.16), '#726c7c', role='b', crook=0.02, skip='z'); slab(T, [(-0.065, 2.68), (0.065, 2.68), (0.065, 3.22), (0, 3.34), (-0.065, 3.22)], 1.465, 0.04, '#ffb04a', 'glow', back=False, skin=None, edges=False)
@thing('warBanner', 488, a='#7a1420')
def _(T):
    stone(T, (0, 0.10, 0), (1.42, 0.24, 1.42), '#362a32', skip='y', crook=0.012); stone(T, (0, 0.30, 0), (0.72, 0.22, 0.72), '#46363e', skip='y', crook=0.02)
    pole(T, (0, 0.35, 0), (0, 3.58, 0), 0.062, '#2a2028', n=6); pole(T, (-0.60, 3.30, 0.075), (0.60, 3.30, 0.075), 0.045, '#2a2028', n=5); [orb(T, (s * 0.62, 3.30, 0.075), 0.075, '#c89a3a', 10) for s in (-1, 1)]
    hang(T, 0.92, 1.24, 3.31, 0.115, '#7a1420', 0.0, tail=-0.42, n=1.5, role='a', lo=(4, 3), wave=0.022); hang(T, 0.96, 3.17, 3.30, 0.150, '#c89a3a', wave=0.0, lo=(1, 1), layer='flat')
    chisel(T, [(0, 3.54, 0, 0.05), (0, 3.68, 0, 0.085), (0, 4.0, 0, 0.004)], 4, '#6a5c68', jag=0.02, seed=2)
    G = lambda pts: slab(T, pts, 0.175, 0.03, '#ffb04a', 'glow', back=False, skin=None, edges=False)
    G([(-0.25, 2.36), (0, 2.18), (0.25, 2.36), (0, 2.52)]); G([(-0.04, 2.60), (0.04, 2.60), (0, 2.94)]); [G([(s * 0.14, 2.54), (s * 0.22, 2.50), (s * 0.30, 2.80)]) for s in (-1, 1)]; patch(T, [(-0.05, 2.35), (0, 2.23), (0.05, 2.35), (0, 2.47)], 0.186, '#3a0a10', 0.02)
@thing('shard', 356, on='air', a='#565060', b='#6e6878')
def _(T):
    crag(T, (0, 1.60, 0), (0.72, 0.36, 0.68), '#565060', 44, 'a', 7); chisel(T, [(0.04, 1.52, 0, 0.52), (-0.02, 1.02, 0.02, 0.30), (0.05, 0.32, 0, 0.005)], 7, '#6e6878', 'b', seed=5); chisel(T, [(-0.34, 1.46, 0.10, 0.22), (-0.38, 0.92, 0.12, 0.005)], 5, '#6e6878', 'b', seed=8)
    for i, (a, b, r, c) in enumerate((((0.12, 1.80, 0.08), (0.24, 2.42, 0.12), 0.115, '#e06aff'), ((-0.20, 1.80, -0.08), (-0.40, 2.18, -0.12), 0.085, '#f0a8ff'), ((0.02, 1.78, 0.32), (0.04, 2.04, 0.44), 0.065, '#f0a8ff'))): a, b = np.array(a), np.array(b); chisel(T, [(*a, r * 0.7), (*(a * 0.3 + b * 0.7), r), (*b, 0.004)], 5, c, layer='glow', seed=i + 2, jag=0.05, chips=0, vary=0.16)

# ─── What the Breaking burnt ──────────────────────────────────────────

@thing('burntWall', 330, a='#4a3e3c')
def _(T):
    for i, (y0, y1, x0, x1, q) in enumerate(((-0.02, 0.34, -0.66, 0.06, (0.55,)), (0.33, 0.66, -0.655, 0.05, (0.38,)), (0.65, 0.95, -0.65, -0.12, (0.6,)))):
        with T.at((x0 + x1) / 2, 0, 0): course(T, y0, y1, x1 - x0, 0.44, q, 'a', '#4a3e3c', seed=i + 3, crook=0.05, vary=0.16)
    with T.at(0.36, 0, 0.01): course(T, -0.02, 0.33, 0.58, 0.41, (0.5,), 'a', '#4a3e3c', seed=9, crook=0.06, tone=0.82); 
    stone(T, (0.26, 0.44, 0.01), (0.32, 0.26, 0.38), '#4a3e3c', role='a', skip='y', crook=0.08, tone=0.86)
@thing('burntHeap', 420)
def _(T):
    chisel(T, [(0.42, 0.02, 0.40, 0.085), (-0.10, 0.52, 0.38, 0.075), (-0.52, 0.98, 0.34, 0.035)], 5, '#3a2c26', seed=3, jag=0.08, foot=True); stone(T, (0.44, 0.15, -0.54), (0.44, 0.32, 0.36), '#5e4e46', ry=30, skip='y', crook=0.06)
    crag(T, (-0.46, 0.05, -0.48), (0.24, 0.12, 0.22), '#2e2422', 16, seed=51); crag(T, (0.57, 0.09, 0.57), (0.23, 0.15, 0.21), '#44362f', 14, seed=57); splinter(T, (0.12, 0.03, 0.58), (-0.24, 0.10, 0.66), 0.045, '#2a201c')
    flame(T, (-0.46, 0.13, -0.48), 0.46, 0.13, 4, 4); [orb(T, p, r, '#ff9a3a', 8, 60, layer='glow') for p, r in (((-0.05, 0.03, 0.54), 0.055), ((0.10, 0.02, 0.46), 0.035), ((-0.30, 0.10, -0.32), 0.04))]
def wheel_(T, R, w=0.05, col=POLE_D, gone=(), n=10, spokes=6, tire=True):
    """A cartwheel round the origin in the x-y plane."""
    turned_(T, [(-w, R - 0.10), (-w, R), (w, R), (w, R - 0.10), (-w, R - 0.10)], col, n, cap=False, M=LIE_Z, layer='toon', soft_lo=20, phase=0.0)
    if tire: hoop_(T, 0, R, w * 1.2, IRON_L, 0.012, n, M=LIE_Z, phase=0.0)
    for i in range(spokes):
        a = 2 * math.pi * (i + 0.5) / spokes; c, s = math.cos(a), math.sin(a)
        if i in gone: splinter(T, (c * 0.07, s * 0.07, 0), (c * R * 0.55, s * R * 0.55, 0.01), 0.035, '#8a6238', 4, seed=i)
        else: bar(T, (c * 0.06, s * 0.06, 0), (c * (R - 0.08), s * (R - 0.08), 0), 0.055, 0.045, '#8a6238', (0, 0, 1), skip='xX', crook=0.004)
    turned_(T, [(-w * 1.9, 0.075), (-w, 0.11), (w, 0.11), (w * 1.9, 0.075)], '#4a3422', 6, cap=True, foot=True, M=LIE_Z, layer='toon', capcol=IRON_L, soft_lo=30)
@thing('wheelFallen', 410)
def _(T):
    with T.at(0, 0.19, 0, rx=63, rz=20): wheel_(T, 0.47, gone=(1,))
    splinter(T, (0.50, -0.04, 0.30), (0.58, 0.46, 0.36), 0.045, '#8a6238', seed=3); splinter(T, (-0.52, 0.02, 0.36), (-0.26, 0.05, 0.56), 0.035, '#7a5634', seed=4)
@thing('wheelHeap', 632)
def _(T):
    with T.at(0, 0, 0, ry=30): bar(T, (-0.52, 0.05, 0.05), (0.52, 0.06, 0.05), 0.34, 0.10, '#7a5634', layer='toon', skip='y', crook=0.02)
    with T.at(-0.12, 0.50, -0.05, rx=-22, ry=17): wheel_(T, 0.51, gone=(0, 2))
    with T.at(0.28, 0.27, 0.32, rx=76, ry=-22): wheel_(T, 0.44, col='#4e361f', gone=(3,), tire=False)
    chisel(T, [(-0.46, 0.26, -0.32, 0.065), (0.20, 0.16, -0.30, 0.065), (0.66, 0.08, -0.28, 0.03)], 5, '#6a4a2c', seed=6, foot=True); splinter(T, (0.55, -0.02, -0.12), (0.66, 0.46, -0.08), 0.045, '#8a6238')
@thing('spikes', 360)
def _(T):
    with T.at(-0.05, 0, 0.05, ry=40): chisel(T, [(-0.42, 0.04, 0, 0.10), (0.20, 0.05, 0, 0.09), (0.46, 0.05, 0.03, 0.02)], 4, '#7a5634', seed=2, jag=0.10, foot=True)
    for i, (x, z, h, dx, dz) in enumerate(((0.35, 0.30, 0.60, 0.16, 0.16), (-0.30, -0.25, 0.50, -0.14, -0.10), (0.10, -0.40, 0.42, -0.04, 0.14), (-0.40, 0.28, 0.36, -0.14, 0.04), (0.02, 0.02, 0.34, 0.05, -0.03))): splinter(T, (x, -0.03, z), (x + dx, h, z + dz), 0.055, ('#8a6238', '#7a5634')[i % 2], 4, 'toon', seed=i + 3)

# ─── The caravan's road ────────────────────────────────────────────────

@thing('sackUp', 420, a='#c9a86e')
def _(T): sack_(T, 0.70, 0.272, '#c9a86e', 'a'); clump(T, (0.32, 0.0, 0.14), 0.15, '#e6c870', 16, 'flat', sy=0.34)
@thing('sackSpilt', 420, a='#c9a86e')
def _(T):
    turned_(T, [(-0.42, 0.14), (-0.30, 0.235), (-0.05, 0.250), (0.16, 0.18), (0.25, 0.085), (0.36, 0.125)], '#c9a86e', 8, lo=[0, 1, 2, 3, 4, 5], cap=True, foot=True, M=LIE_Z, c=(0, 0.19, 0), layer='toon', role='a', skin=None, wob=0.05, capcol='#e6c870', caprole='fixed', soft_lo=44); hoop_(T, 0.25, 0.09, 0.045, '#8a6a3e', 0.024, 6, M=LIE_Z, c=(0, 0.19, 0))
    clump(T, (0.04, -0.01, 0.62), 0.31, '#e6c870', 24, 'flat', sy=0.30); clump(T, (-0.20, 0.0, 0.88), 0.14, '#d8b85e', 16, 'flat', sy=0.40)
@thing('tallGrass', 330)
def _(T):
    G = ('#4f9a3e', '#5fae4a', '#3f8a38', '#6cbc50')
    for q in range(13): a = q * 2.399; r = 0.05 + 0.26 * math.sqrt(q / 13); h = 0.92 + 0.09 * ((q * 4) % 7); blade_(T, (math.cos(a) * r, -0.01, math.sin(a) * r), h, 0.075, 0.04 + 0.045 * (q % 4), a + 0.3 * (q % 3 - 1), G[q % 4], 'fixed', bend=0.7, tone=1 + 0.05 * (q % 3 - 1), layer='toon' if q % 2 else 'flat')
SOIL, SOIL_D = '#7a5a3a', '#4a3420'
def clods(T, n, r, seed):
    for q in range(n): a = q * 2.399 + seed; d = r * (0.86 + 0.08 * (q * 3 % 5)); s = 0.07 + 0.02 * (q % 4); crag(T, (math.cos(a) * d, s * 0.35, math.sin(a) * d), (s, s * 0.8, s), ('#86643f', '#6a4c30', '#7a5a3a')[q % 3], 10, seed=90 + q, layer='flat', hi=220)
def cracks(T, n, r0, l, seed):
    for q in range(n): a = 2 * math.pi * q / n + seed; c, s = math.cos(a), math.sin(a); k = l * (0.75 + 0.12 * (q * 2 % 4)); b = 0.10 * (1 if q % 2 else -1); chisel(T, [(c * r0, 0.004, s * r0, 0.055), (c * (r0 + k * 0.5) - s * b, 0.006, s * (r0 + k * 0.5) + c * b, 0.040), (c * (r0 + k), 0.0, s * (r0 + k), 0.004)], 3, '#3e2c1c', layer='flat', seed=q, jag=0.1, chips=0.006, cap=False)
@thing('digMound', 526, a=SOIL)
def _(T):
    crag(T, (0, 0.04, 0), (0.64, 0.36, 0.53), SOIL, 48, 'a', 15, cuts=26, deep=0.84); crag(T, (0.05, 0.27, -0.03), (0.34, 0.18, 0.29), '#6a4c30', 24, seed=17, cuts=18, deep=0.80)
    crag(T, (-0.34, 0.14, 0.28), (0.17, 0.13, 0.15), SOIL, 14, 'a', 18); crag(T, (0.38, 0.13, 0.24), (0.15, 0.12, 0.14), '#6a4c30', 14, seed=19); clods(T, 7, 0.78, 0.4); cracks(T, 5, 0.52, 0.55, 0.3)
@thing('digBurst', 1354, a=SOIL)
def _(T):
    turned_(T, [(-0.03, 1.06), (0.16, 0.97), (0.33, 0.78), (0.30, 0.62), (0.05, 0.50)], SOIL, 14, cap=False, layer='toon', role='a', skin='stone', wob=0.07, soft_lo=16); disc_(T, 0.07, 0.60, '#1e140c', 12)
    for q in range(9): a = q * 0.70; crag(T, (math.cos(a) * 0.76, 0.27 + 0.05 * (q % 2), math.sin(a) * 0.76), (0.19, 0.14, 0.16), ('#5a4028', '#86643f', '#6e5034')[q % 3], 14, seed=70 + q, hi=300)
    clods(T, 11, 1.32, 0.9); cracks(T, 7, 0.98, 0.95, 0.3)
    for i, a in enumerate((0.5, 2.7, 4.4)): bent_rod(T, [(math.cos(a) * 0.95, 0.12, math.sin(a) * 0.95, 0.03), (math.cos(a) * 0.70, 0.42, math.sin(a) * 0.70, 0.024), (math.cos(a + 0.2) * 0.50, 0.36, math.sin(a + 0.2) * 0.50, 0.006)], 0.03, '#a8845a', 3)
def arrow_(T, x, y, d, col, w=0.92, h=0.27, tilt=0.0, z=0.045, seed=1):
    with T.at(x, y, 0, rz=tilt): slab(T, [(d * -w * 0.46, -h / 2), (d * w * 0.36, -h / 2 - 0.01), (d * w * 0.58, 0.01), (d * w * 0.36, h / 2 + 0.01), (d * -w * 0.48, h / 2 - 0.01), (d * -w * 0.42, 0.02)], z, 0.055, col, 'toon', seed=seed); stud(T, (0, 0.05, z + 0.005), (0, -0.05, z + 0.005), r=0.022)
W1, W2 = '#a07a52', '#7a5a3c'
@thing('roadSign', 760)
def _(T):
    pole(T, (0, -0.02, -0.06), (-0.05, 2.32, -0.05), 0.092, W2, n=6, mid=(0.02, 1.2, -0.06, 0.085)); turned_(T, [(2.28, 0.105), (2.44, 0.02)], W2, 6, c=(-0.05, 0, -0.05), layer='toon')
    arrow_(T, 0.42, 2.0, 1, W1, tilt=3); F = lambda p, c, z=0.056: patch(T, p, z, c, 0.02)
    F([(0.22, 1.90), (0.58, 1.92), (0.40, 2.12)], '#f0e6cc'); F([(0.36, 1.912), (0.44, 1.916), (0.40, 2.02)], '#4a3a2a', 0.068)
    arrow_(T, -0.42, 1.62, -1, '#b08a5e', tilt=-2, seed=4); F([(-0.44, 1.52), (-0.25, 1.51), (-0.25, 1.64), (-0.44, 1.65)], '#f0e6cc'); F([(-0.49, 1.635), (-0.20, 1.625), (-0.345, 1.74)], '#c8502e', 0.066)
    with T.at(0.31, 1.02, 0, rz=-54.4): slab(T, [(-0.31, -0.15), (0.20, -0.17), (0.27, -0.06), (0.22, 0.02), (0.31, 0.09), (0.24, 0.17), (-0.31, 0.16)], 0.050, 0.05, W1, 'toon', seed=7)
    orb(T, (0.07, 1.27, 0.065), 0.035, IRON_L, 8)
@thing('warnPost', 420, a='#9a7650')
def _(T):
    pole(T, (0, -0.02, -0.05), (0, 2.02, -0.04), 0.075, W2, n=6, mid=(0.03, 1.0, -0.05, 0.07)); splinter(T, (0, 1.96, -0.04), (0.03, 2.18, -0.04), 0.07, W2, 5, 'toon')
    with T.at(0, 1.60, 0, rz=3): slab(T, [(-0.30, -0.29), (0.02, -0.33), (0.29, -0.28), (0.31, 0.02), (0.27, 0.32), (-0.05, 0.29), (-0.29, 0.33)], 0.070, 0.06, '#9a7650', 'toon', 'a'); stud(T, *[(x, y, 0.075) for x in (-0.22, 0.22) for y in (-0.24, 0.24)], r=0.024)
    hoop_(T, 1.10, 0.075, 0.09, RED, 0.03, 6, c=(0.02, 0, -0.05)); hang(T, 0.17, 0.62, 1.10, 0.055, RED, 0.09, ragged=0.10, n=1, lo=(2, 2), wave=0.02)
@thing('pennant', 330)
def _(T):
    pole(T, (0, -0.02, 0), (0, 3.08, 0), 0.050, POLE_D, n=5); chisel(T, [(0, 3.04, 0, 0.035), (0, 3.12, 0, 0.06), (0, 3.28, 0, 0.004)], 4, '#e0b84a', seed=2, jag=0.02); pole(T, (-0.32, 2.95, 0.05), (0.36, 2.95, 0.05), 0.034, POLE_D, n=4)
    hang(T, 0.54, 1.84, 2.95, 0.085, BLUE, 0.02, tail=0.26, n=1, lo=(4, 3), wave=0.014); hang(T, 0.58, 2.86, 2.95, 0.108, GOLD, 0.02, wave=0, lo=(1, 1), layer='flat', thick=0.03)
@thing('guardCloak', 520)
def _(T):
    w = lambda t, k: np.interp(t, [0, 1 / k, 1 - 1 / k, 1], [0, 0.065, 0.935, 1])
    def S(u, v): x, z = (w(u, 8) - 0.5) * 2, (0.5 - w(v, 6)) * 2; d = np.clip(1 - np.maximum(np.abs(x), np.abs(z)) ** 3, 0, 1); return np.stack([x * 0.56 + 0.05 * np.sin(z * 4), -0.012 + d ** 0.5 * (0.105 + 0.035 * np.sin(x * 5 + z * 3) + 0.02 * np.cos(z * 7 - x * 2)), z * 0.39 + 0.05 * np.sin(x * 5)], axis=1)
    def col(P, N): return [GOLD if q else BLUE for q in ((np.abs(P[:, 0] - 0.0) > 0.478) | (np.abs(P[:, 2]) > 0.335))]
    cloth(T, S, col, (40, 30), (8, 6), 0.02, 'toon', both=False, uvtone=lambda u, v: 0.94 + 0.16 * np.sin(u * 10 + v * 6), soft_lo=50); orb(T, (0.36, 0.10, 0.10), (0.06, 0.035, 0.06), '#f0cc5a', 10)
@thing('brokenShield', 360)
def _(T):
    rn = _rng(3)
    def piece(a0, a1, R, cut, c, col, lift):
        A = np.linspace(a0, a1, 7); P = [(math.cos(t) * R, math.sin(t) * R) for t in A] + cut
        with T.at(*c, rx=-90 + lift): slab(T, P, 0.03, 0.05, col, 'toon', seed=5); bent_rod(T, [(math.cos(t) * R * 0.97, math.sin(t) * R * 0.97, 0.03) for t in A], 0.026, GOLD, 4)
    piece(0.95, 5.05, 0.34, [(0.02, -0.18), (0.09, -0.05), (-0.01, 0.06), (0.08, 0.17)], (-0.08, 0.03, 0), BLUE, 3); piece(-1.05, 0.80, 0.33, [(0.13, 0.12), (0.05, 0.02), (0.14, -0.10), (0.08, -0.20)], (0.22, 0.07, 0.10), '#34507a', -9)
    orb(T, (-0.13, 0.075, 0.0), (0.11, 0.065, 0.11), '#9aa0aa', 20); [splinter(T, (0.06 + q * 0.08, 0.02, -0.34 + q * 0.06), (0.14 + q * 0.05, 0.03, -0.14 + q * 0.05), 0.022, '#c8a878', 3) for q in range(3)]
@thing('trophyHelm', 330, on='wall')
def _(T):
    bent_rod(T, [(0, 0, -0.04), (0, 0.01, 0.08)], 0.022, IRON_L, 4); bent_rod(T, [(0.0, 0.02, 0.055), (0.07, -0.06, 0.07), (0, -0.15, 0.08), (-0.07, -0.06, 0.07), (0.0, 0.02, 0.055)], 0.013, '#c8b07a', 3, caps=False)
    with T.at(0, -0.33, 0.17, rx=26, rz=5):
        turned_(T, [(0.0, 0.215), (0.07, 0.205), (0.15, 0.165), (0.21, 0.085), (0.23, 0.02)], '#a8aeb8', 9, lo=[0, 1, 2, 4], cap=True, foot=True, layer='toon', skin=None, capcol='#2a2830', soft_lo=44)
        hoop_(T, 0.01, 0.212, 0.05, '#848a94', 0.018, 9); hoop_(T, 0.075, 0.202, 0.05, BLUE, 0.014, 9); bar(T, (0, 0.05, 0.215), (0, -0.14, 0.235), 0.055, 0.03, '#848a94', (0, 0, 1), skin=None, layer='toon', skip='x'); chisel(T, [(0, 0.21, 0, 0.03), (0, 0.29, 0, 0.004)], 4, '#c8b07a', layer='flat', seed=1)
@thing('trophyPennant', 260, on='wall')
def _(T):
    with T.at(0, 1.25, 0, rz=3.4):
        def S(u, v): k = np.abs(u - 0.5) * 2; return np.stack([(0.5 - u) * 0.48, 0.60 - 0.22 * (1 - k) * (1 - v) ** 1.5 - 0.95 * v, 0.055 + 0.010 * np.sin(u * 6.3 + v * 3)], axis=1)
        cloth(T, S, BLUE, (24, 24), (4, 3), 0.02, 'toon', uvtone=lambda u, v: 0.92 + 0.14 * np.sin(u * 6.3 + v * 3)); box(T, -0.26, -0.375, 0.045, 0.26, -0.30, 0.085, GOLD, skin=None)
        for x in (-0.17, 0.19): orb(T, (x, 0.33, 0.075), 0.030, IRON_L, 8)
@thing('campTent', 738)
def _(T):
    W, H, C = 1.05, 1.35, '#cdb78c'
    for s in (-1, 1):
        def S(u, v): k = u if s > 0 else 1 - u; x = W * 1.02 * (1 - v) + 0.035; return np.stack([s * (x - 0.055 * np.sin(v * 3.14) * (1 - 0.3 * np.cos(k * 12.6))), -0.01 + (H - 0.06) * v, (0.5 - k) * 2.34 * (1 - 0.02 * np.sin(v * 3.14))], axis=1)
        cloth(T, S, C, (24, 16), (3, 2), 0.045, 'toon', uvtone=lambda u, v: 0.93 + 0.10 * np.sin(u * 25) * (1 - v)); 
        with T.at(0, 0, 0): bar(T, (s * (W + 0.06), 0.03, -1.17), (s * (W + 0.06), 0.03, 1.17), 0.10, 0.07, '#8a7a58', layer='flat', skin=None, skip='y')
        patch(T, [(s * 0.10, 1.16), (s * 0.94, 0.02), (s * 0.66, 0.02), (s * 0.42, 0.36)], 1.215, '#e2d0a8', 0.05, layer='toon'); hoop_(T, 0.36, 0.07, 0.05, ROPE, 0.02, 5, c=(s * 0.53, 0, 1.23))
        pole(T, (0, H - 0.01, s * 1.30), (0, 0.10, s * 1.92), 0.014, ROPE, 0.014, 3, 'flat'); splinter(T, (0, 0.24, s * 1.88), (0, -0.10, s * 1.98), 0.045, POLE_D, 4, 'toon'); pole(T, (0, -0.02, s * 1.24), (0, H, s * 1.24), 0.040, POLE_D, 0.036, 5)
    patch(T, [(-0.96, 0.0), (0.96, 0.0), (0.0, 1.24)], -1.06, '#a8956e', 0.04); patch(T, [(-0.90, 0.0), (0.90, 0.0), (0.0, 1.18)], 0.98, '#33261c', 0.04)
    pole(T, (0, H + 0.01, -1.40), (0, H + 0.01, 1.40), 0.058, POLE, 0.055, 5)
    box(T, 0.10, -0.02, 1.02, 0.76, 0.10, 1.78, '#6a5c4c', skin=None, grain='z', layer='toon', r=0.04, skip='y'); box(T, 0.12, 0.09, 1.16, 0.74, 0.17, 1.74, '#8a4232', skin=None, grain='z', layer='toon', r=0.03, skip='y'); turned_(T, [(-0.29, 0.085), (0.29, 0.085)], '#e2d6b8', 6, M=LIE_X, c=(0.43, 0.18, 1.06), cap=True, foot=True, layer='toon', skin=None)

# ─── The river ──────────────────────────────────────────────────────

@thing('rowBoat', 676, on='air')
def _(T):
    with T.at(0, 0, 0, s=(0.56, 1, 1.16)):
        stripes = lambda P, N: ['#9a6636' if int((p[1] + 0.4) * 14) % 2 else '#835428' for p in P]
        turned_(T, [(-0.22, 0.30), (-0.10, 0.72), (0.04, 0.92), (0.19, 1.0)], stripes, 12, lo=[0, 1, 3], cap=False, foot=False, layer='toon', skin='wood', phase=0.0, soft_lo=30); disc_(T, 0.115, 0.95, '#a8764a', 12, phase=0.0)
        turned_(T, [(0.15, 1.035), (0.225, 1.05), (0.235, 1.0), (0.225, 0.915), (0.10, 0.90)], '#6a4522', 12, lo=[0, 1, 3, 4], cap=False, layer='toon', skin='wood', phase=0.0, soft_lo=20)
    for z in (-0.46, 0.32): h = 0.56 * math.sqrt(1 - (z / 1.16) ** 2) * 0.93; bar(T, (-h, 0.205, z), (h, 0.205, z), 0.19, 0.05, '#7e5230', skip='xX')
    with T.at(0.10, 0.12, -0.08, ry=23): crate2_(T, 0.29, '#ac7c48', '#8a5c32')
    with T.at(-0.02, 0.12, 0.70): sack_(T, 0.34, 0.165, '#c8ac7a')
    pole(T, (-0.30, 0.255, -0.62), (-0.34, 0.265, 0.42), 0.020, '#b88a58', n=4, layer='flat'); slab_oar(T)
def slab_oar(T):
    with T.at(-0.295, 0.262, -0.60, rx=-90): slab(T, [(-0.022, 0.0), (0.022, 0.0), (0.060, 0.12), (0.055, 0.30), (-0.055, 0.30), (-0.060, 0.12)], 0.012, 0.024, '#c89a64')
@thing('boatWreck', 500, on='air')
def _(T):
    for k, (x, z, a, l) in enumerate(((-0.6, -0.5, 0.3, 1.2), (0.45, -0.7, -0.5, 1.0), (0.9, 0.35, 1.1, 1.3), (-0.2, 0.75, -0.2, 0.9), (-1.0, 0.4, 0.8, 0.8))):
        with T.at(x, 0.01, z, ry=math.degrees(a), rx=3 * (k - 2)): slab_lie(T, l, ('#7e5230', '#9a6636')[k % 2], k)
    with T.at(0.2, -0.05, 0.05, ry=34): bent_rod(T, [(0.44 * math.cos(t), 0.44 * math.sin(t), 0, 0.045 - 0.02 * (t > 2.3)) for t in (0.0, 0.6, 1.2, 1.8, 2.5)], 0.045, '#6a4522', 5, 'toon', skin='wood')
    with T.at(-0.35, 0.08, -1.10, ry=46):
        with T.at(-0.24, 0, 0, rz=-90):
            barrel_(T, 0.76)
            with T.at(0, 0, 0, rx=180): disc_(T, 0.0, 0.176, '#7e5230', 8, phase=0.0)
def slab_lie(T, l, col, k):
    with T.at(0, 0, 0, rx=-90): j = 0.07 * (1 if k % 2 else -1); slab(T, [(-0.09, -l / 2), (0.02, -l / 2 + 0.06 + j * 0.5), (0.09, -l / 2 - 0.02), (0.09, l / 2 - 0.05), (0.01, l / 2 + 0.05), (-0.09, l / 2 - 0.02 + j)], 0.03, 0.06, col, 'toon', seed=k)
@thing('wreckSupplies', 620)
def _(T):
    with T.at(-0.27, 0.0, -0.13, ry=17): crate_open(T, 0.46)
    with T.at(-0.50, 0.21, 0.27, ry=17, rx=-38): [box(T, -0.25, -0.20 + i * 0.137, -0.02, 0.25, -0.075 + i * 0.137, 0.02, ('#b08450', '#a07444', '#bc8e58')[i], skip='') for i in range(3)]
    with T.at(0.36, 0, -0.23): sack_(T, 0.50, 0.23, '#c8ac7a')
    turned_(T, [(0.0, 0.06), (0.05, 0.125), (0.14, 0.138), (0.21, 0.09), (0.25, 0.045), (0.33, 0.045), (0.345, 0.058)], '#e0303a', 8, lo=[0, 1, 2, 4, 6], cap=False, c=(0.30, 0, 0.30), layer='toon', skin=None, soft_lo=40); turned_(T, [(0.33, 0.040), (0.40, 0.046)], '#a8764a', 6, c=(0.30, 0, 0.30)); hoop_(T, 0.265, 0.045, 0.03, GOLD, 0.014, 6, c=(0.30, 0, 0.30))
    for i, (x, z) in enumerate(((-0.05, 0.42), (0.10, 0.55), (-0.20, 0.60), (0.02, 0.70))): turned_(T, [(0.0, 0.10), (0.026 + 0.004 * i, 0.098)], '#e8b83a', 8, c=(x, 0, z), skin=None, capcol='#ffdc5a')
    crag(T, (0.02, 0.01, -0.42), 0.09, '#8a8078', 10, seed=4, layer='flat')
