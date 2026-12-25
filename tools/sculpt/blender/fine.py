"""
The high-poly sculpts (roadmap #300, 2026-12-24): the hero at 15,000 triangles and the goblin at 10,000, modelled on their
painted sheets (`art-3d/sculpt/concepts/`) form by form with solid.py, on the drawn rig's own bones. Heights come from the
sheets: the hero's figure is 650 px tall there, the goblin's 600, both about 1.18 m here (the game scales a sculpt to the drawn
figure's height). +X is the figure's own right.

    build_fine('hero-m')      sculpt, paint and export art-3d/sculpt/fine/hero-m.glb
"""
import json as _json
FINE_DIR = os.path.join(KIT_ROOT, 'art-3d', 'sculpt', 'fine')
with open(os.path.join(KIT_ROOT, 'src', 'game', 'gfx', 'sculpt', 'fine.json'), encoding='utf8') as _f: _FINE = _json.load(_f)
FINE_PIVOTS, PALETTE = _FINE['pivots'], _FINE['palette']

class Figure:
    def __init__(self, char):
        self.char, self.pieces = char, []
    def add(self, name, f, tris, w, role, h=0.0045, col=None, mirror=False, smooth=22.0, tone=None, mat='toon', plane=0.0, inlay=None):
        """One closed piece: its form, triangles (a side), bones (a dict, or a function of the point) and colour role (or a
        function of point and normal). `tone(p, n)`: a painted shade on top of the traced light. `inlay` = (piece, g): a border,
        which the low version cuts into that piece's own surface where g(P) < 0 (low.py)."""
        self.pieces.append(dict(name=name, f=f, tris=tris, w=w, role=role, h=h, col=col, mirror=mirror, smooth=smooth, tone=tone, mat=mat, plane=plane, inlay=inlay))

RUST_F, LINEN_F, IVORY_F = (0.40, 0.085, 0.024), (0.30, 0.235, 0.155), (0.72, 0.60, 0.40)
BROWN_EYE = (0.040, 0.014, 0.006)

# ─── The hero ───────────────────────────────────────────────────────────────

def hero():
    F = Figure('hero-m')
    ref = ref_of('hero-m')
    human_head(F)

    # ── Hair: one mass, forty pointed locks grown out of it ──
    H = Hair()
    fall, sweep, front, L = H.fall, H.sweep, H.front, H.L
    for az, y1 in ((205, 0.905), (228, 0.888), (250, 0.900), (272, 0.882), (294, 0.898), (316, 0.890), (337, 0.908)): fall(az, 0.990, az + 3, y1, -0.012, 0.012, 0.006, 0.035)
    for az, y1 in ((196, 0.958), (222, 0.936), (250, 0.950), (276, 0.930), (303, 0.944), (328, 0.940), (348, 0.965)): fall(az, 1.060, az - 4, y1, -0.010, 0.020, 0.020, 0.043)
    for az, y1 in ((186, 1.030), (214, 1.004), (243, 1.020), (270, 0.998), (299, 1.014), (329, 1.004), (355, 1.034)): fall(az, 1.105, az + 6, y1, -0.008, 0.024, 0.034, 0.046)
    for az, y1 in ((8, 0.945), (172, 0.945)): fall(az, 1.055, az + (5 if az < 90 else -5), y1, -0.010, 0.006, -0.001, 0.024, 0.013)          # before the ears
    W = (0.064, 1.108)
    for a, b, c, zc, w, t in (
        ((0.070, 1.100), (0.094, 1.060), (0.093, 1.000), 0.070, 0.027, 0.018),      # beside the parting, down to the temple
        (W, (0.046, 1.072), (-0.004, 1.007), 0.124, 0.031, 0.019),                   # the three of the fringe
        ((0.044, 1.118), (-0.004, 1.088), (-0.056, 1.015), 0.116, 0.034, 0.019),
        ((0.030, 1.124), (-0.050, 1.092), (-0.098, 1.008), 0.084, 0.036, 0.019),
        ((0.010, 1.128), (-0.100, 1.092), (-0.156, 1.018), 0.036, 0.040, 0.022),    # thrown out over his left temple
        ((0.030, 1.128), (-0.085, 1.136), (-0.158, 1.090), 0.030, 0.036, 0.022),
        ((0.050, 1.122), (-0.020, 1.160), (-0.086, 1.176), 0.020, 0.034, 0.022),    # the crest
        ((0.066, 1.112), (0.064, 1.140), (0.040, 1.182), 0.030, 0.024, 0.016),      # the cowlick
        ((0.074, 1.104), (0.102, 1.118), (0.142, 1.106), 0.030, 0.023, 0.016),
        ((0.078, 1.098), (0.128, 1.078), (0.156, 1.022), 0.026, 0.033, 0.021)):     # thrown out over his right temple
        A = front(*a, -0.004)
        inside = (b[0] / 0.118) ** 2 + ((b[1] - 1.036) / 0.112) ** 2 < 0.92
        B = front(*b, 0.017) if inside else (b[0], b[1], (A[2] + zc) / 2)
        L.append(lock(A, B, (c[0], c[1], zc), w, t, (b[0] * 3.0, (b[1] - 1.05) * 2.0, 0.55), end=0.03))
    # The crown behind the whorl, combed back and round.
    for az0, az1, el1, out, w in ((160, 184, 34, 0.034, 0.044), (200, 212, 28, 0.036, 0.046), (240, 244, 24, 0.038, 0.048), (280, 276, 28, 0.036, 0.048), (320, 308, 24, 0.038, 0.048), (350, 342, 28, 0.034, 0.044), (20, 6, 34, 0.030, 0.040)):
        sweep(az0, 74, az1, el1 - 4, 0.022, out, w, 0.021)
    sweep(250, 70, 205, 58, 0.020, 0.060, 0.034, 0.019)
    hair = cut(H.form(), *[ball((q * 0.128, 0.950, -0.024), (0.036, 0.040, 0.030)) for q in (1, -1)], k=0.004)       # the ears stay free
    F.add('hair', hair, 2120, w_hair, 'hair', h=0.0036, smooth=16)

    # ── The tunic ──
    T = [(0.425, 0.158, 0.126, 0.118), (0.475, 0.156, 0.124, 0.118), (0.54, 0.162, 0.130, 0.122), (0.62, 0.180, 0.144, 0.130), (0.70, 0.190, 0.142, 0.132), (0.75, 0.184, 0.118, 0.122), (0.79, 0.152, 0.092, 0.102), (0.830, 0.096, 0.074, 0.080)]
    body = turned(T, 2.5)
    body = U(body, ball((0.075, 0.690, 0.095), (0.070, 0.050, 0.050)), ball((-0.075, 0.690, 0.095), (0.070, 0.050, 0.050)), k=0.03)
    trunk_solid = body
    for pts in ([(0.150, 0.50, 0.3), (0.105, 0.565, 0.3), (0.075, 0.60, 0.3)], [(-0.150, 0.51, 0.3), (-0.110, 0.555, 0.3), (-0.060, 0.575, 0.3)], [(-0.02, 0.495, 0.3), (-0.045, 0.545, 0.3)], [(0.045, 0.50, 0.3), (0.030, 0.555, 0.3)],
                [(-0.165, 0.63, 0.3), (-0.120, 0.655, 0.3), (-0.070, 0.650, 0.3)]):
        body = crease(body, pts, 0.034, 0.0055)
    for pts in ([(0.13, 0.52, -0.3), (0.08, 0.60, -0.3)], [(-0.12, 0.52, -0.3), (-0.07, 0.59, -0.3)]): body = crease(body, pts, 0.036, 0.0055, d=(0, 0, 1))
    vopen = poly2([(-0.030, 0.84), (0.030, 0.84), (0.018, 0.775), (0, 0.745), (-0.018, 0.775)])
    body = cut(body, Field(lambda P: np.maximum(vopen(P[:, :2]), 0.03 - P[:, 2]), (-0.04, 0.74, 0.03), (0.04, 0.84, 0.2)))
    F.add('tunic', body, 640, w_trunk, 'top', h=0.0045, smooth=11, plane=0.055)
    F.add('shirt', where(grown(trunk_solid, -0.014), lambda P: np.maximum(np.maximum(0.72 - P[:, 1], np.abs(P[:, 0]) - 0.045), -P[:, 2])), 60, w_trunk, 'skin', h=0.005, tone=lambda p, n: 0.62)
    collar = shell(trunk_solid, -0.006, 0.008)
    band = poly2([(-0.078, 0.835), (-0.066, 0.790), (-0.036, 0.782), (-0.020, 0.732), (0, 0.712), (0.020, 0.732), (0.036, 0.782), (0.066, 0.790), (0.078, 0.835)])
    F.add('collar', where(collar, lambda P: np.maximum(np.maximum(band(P[:, :2]), -vopen(P[:, :2]) - 0.0), -P[:, 2])), 130, w_trunk, 'trim', h=0.003, smooth=20, tone=lambda p, n: 0.92)
    sl = U(cone((0.150, 0.748, 0.0), (0.216, 0.730, 0.0), 0.064, 0.068), cone((0.216, 0.730, 0.0), (0.250, 0.640, 0.0), 0.068, 0.080), k=0.03)
    axis = np.array([0.30, -0.954, 0.0])
    along = lambda P: (P - np.array([0.222, 0.742, 0.0])) @ axis
    sl = crease(sl, [(0.28, 0.76, 0.3), (0.235, 0.715, 0.3), (0.200, 0.705, 0.3)], 0.028, 0.005)
    sl = crease(sl, [(0.290, 0.700, 0.3), (0.235, 0.685, 0.3)], 0.024, 0.004)
    sl = crease(sl, [(0.290, 0.720, -0.3), (0.225, 0.700, -0.3)], 0.028, 0.005, d=(0, 0, 1))
    sl = where(bent(sl, lambda P: np.where(np.abs(along(P) - 0.062) < 0.0035, -0.004, np.where(along(P) > 0.062, 0.004, 0.0))), lambda P: along(P) - 0.090, k=0.004)
    sl = cut(sl, cone((0.230, 0.692, 0.0), (0.256, 0.622, 0.0), 0.053, 0.068), k=0.004)
    F.add('sleeve', sl, 310, w_shoulder, 'top', h=0.004, mirror=True, smooth=11, tone=lambda p, n: 1.0 if (np.array(p) - np.array([0.222, 0.742, 0])) @ axis < 0.066 else 1.10, plane=0)
    armf = U(cone((0.222, 0.725, 0), (0.234, 0.665, 0.002), 0.040, 0.050), ball((0.240, 0.655, 0.010), (0.049, 0.044, 0.050)), cone((0.234, 0.670, 0.002), (0.226, 0.600, 0), 0.050, 0.043), cone((0.226, 0.60, 0), (0.225, 0.53, 0.002), 0.046, 0.042), k=0.02)
    F.add('arm', armf, 110, w_arm, 'fore', h=0.005, mirror=True, smooth=11, plane=0.036)

    # ── Belt, buckle ──
    B = [(0.436, 0.181, 0.150, 0.140), (0.470, 0.177, 0.146, 0.138), (0.506, 0.178, 0.147, 0.140)]
    beltf = bent(turned(B, 2.5, r=0.006), lambda P: np.where(np.abs(P[:, 1] - 0.471) > 0.026, 0.0045, 0.0), 0.01)
    F.add('belt', beltf, 300, w_waist, 'belt', h=0.004, smooth=20)
    tabp = [(0.02, 0.445), (0.02, 0.497), (-0.118, 0.497), (-0.146, 0.471), (-0.118, 0.445)]
    tb = turned(B, 2.5, r=0.006)
    F.add('beltTail', where(shell(tb, -0.002, 0.012), lambda P: np.maximum(poly2(tabp)(P[:, :2]), -P[:, 2]), k=0.003), 70, w_waist, 'belt', h=0.0035, tone=lambda p, n: 1.12)
    bz = 0.160
    fr = plate([(-0.066, -0.054), (0.066, -0.054), (0.066, 0.054), (-0.066, 0.054)], (0, 0.471, bz), (1, 0, 0), (0, 1, 0), 0.0115, 0.006, dish=lambda uv: -uv[:, 0] ** 2 * 2.2)
    hole = plate([(-0.042, -0.031), (0.042, -0.031), (0.042, 0.031), (-0.042, 0.031)], (0, 0.471, bz), (1, 0, 0), (0, 1, 0), 0.05, 0.004)
    F.add('buckle', U(cut(fr, hole, k=0.003), chain([(0.056, 0.471, bz + 0.004, 0.0085), (-0.012, 0.471, bz + 0.008, 0.0070)]), k=0.003), 250, w_waist, 'gold', h=0.003, smooth=24)
    for x in (0.105, -0.092): F.add('hole', ball((x, 0.471, touch(tb, (x, 0.471, 0.4), (0, 0, -1))[2] + (0.012 if x < 0 else 0.001)), (0.007, 0.008, 0.004)), 20, w_waist, 'dark', h=0.002)

    # ── The skirt: two panels, the front one wrapped over with a slit at his right ──
    K = [(0.255, 0.224, 0.196, 0.186), (0.30, 0.214, 0.185, 0.176), (0.36, 0.196, 0.166, 0.158), (0.42, 0.178, 0.146, 0.140), (0.47, 0.166, 0.134, 0.128)]
    fold = lambda a, y: 0.0085 * np.clip((0.46 - y) / 0.14, 0, 1) * np.sin(a * 7 + 0.8 * np.sin(a * 2)) + 0.004 * np.clip((0.46 - y) / 0.14, 0, 1) * np.sin(a * 13)
    cone_ = turned(K, 2.5, mod=fold)
    hemy = lambda P: 0.300 + 0.030 * P[:, 0] / 0.2 + 0.006 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 5)
    slit = poly2([(0.088, 0.445), (0.052, 0.20), (0.118, 0.20)])
    def skirt_g(P):
        g = np.maximum(hemy(P) - P[:, 1], P[:, 1] - 0.462)
        return np.maximum(g, np.where(P[:, 2] > 0, -slit(P[:, :2]), -1.0))
    band_ = lambda P: np.where((np.abs(P[:, 1] - hemy(P) - 0.028) < 0.0035) | ((P[:, 2] > 0) & (np.abs(slit(P[:, :2]) - 0.020) < 0.0032) & (P[:, 1] < 0.43)), -0.0045, 0.0)
    sk = where(shell(bent(cone_, band_, 0.0), -0.013, 0.0), skirt_g, k=0.003)
    F.add('skirt', sk, 840, w_hem, 'top', h=0.0042, smooth=11, plane=0)
    F.add('underskirt', where(shell(cone_, -0.026, -0.017), lambda P: np.maximum(np.maximum(hemy(P) + 0.022 - P[:, 1], P[:, 1] - 0.455), np.maximum(-P[:, 2], np.abs(P[:, 0] - 0.085) - 0.055))), 60, w_hem, 'top', h=0.0045, tone=lambda p, n: 0.55)

    trousers(F)
    boots(F)
    boot_cuffs(F)
    gauntlets(F)
    hands(F, 'leather')

    # ── The shoulder guard and the strap ──
    ax_ = np.array([0.50, 0.866, 0.0]); c0 = np.array([0.205, 0.735, 0.0])
    up = lambda P: (P - c0) @ ax_
    dome = ball((0.203, 0.735, 0), (0.128, 0.118, 0.130), rot=(0, 0, -30))
    dome = both_of(dome, block((0.235, 0.785, 0), (0.126, 0.104, 0.112), 0.035, rot=(0, 0, -30)), k=0.02)
    pd = where(shell(bent(dome, lambda P: np.where(up(P) < 0.036, 0.007, np.where(np.abs(up(P) - 0.0395) < 0.0035, -0.004, 0.0)), 0.0), -0.016, 0.0), lambda P: np.maximum(0.008 - up(P), 0.142 - P[:, 0]), k=0.004)
    fl = Field(lambda P: np.maximum(np.abs((P[:, 0] - 0.150) * 0.94 + (P[:, 1] - 0.80) * 0.34) - 0.011, np.abs(np.hypot((P[:, 1] - 0.742) * 0.86, P[:, 2]) - 0.100) - 0.022), (0.09, 0.742, -0.13), (0.20, 0.90, 0.13))
    fl = where(fl, lambda P: 0.752 - P[:, 1], k=0.004)
    pw = lambda p: mix(bone('torso'), bone('armR'), 0.55)
    F.add('pad', U(pd, fl, k=0.004), 560, pw, 'leather', h=0.0042, smooth=11, plane=lambda C: np.where(up(C) < 0.05, 0, 0.045) + 0.001 + 0.013 * (up(C) < 0.05))
    for z in (0.066, 0.0, -0.066):
        q = touch(pd, (0.42, 0.785, z), (-1, -0.12, 0)); F.add('rivet', ball(q, (0.007, 0.007, 0.007)), 20, pw, 'gold', h=0.002, tone=lambda p, n: 0.8)
    p0, nn = np.array([0.118, 0.728]), np.array([0.290, 0.185]); nn = nn / np.linalg.norm(nn); nn = np.array([-nn[1], nn[0]])
    def strap_g(P):
        return np.maximum(np.abs((P[:, :2] - p0) @ nn) - 0.0215, np.maximum(0.49 - P[:, 1], P[:, 1] - 0.80))
    edge_ = lambda P: np.where(np.abs(np.abs((P[:, :2] - p0) @ nn) - 0.0150) < 0.0022, -0.003, 0.0)
    F.add('strap', where(shell(bent(trunk_solid, edge_, 0.0), -0.004, 0.012), strap_g, k=0.003), 320, w_trunk, 'leather', h=0.0038, smooth=20)
    q = touch(trunk_solid, (0.118, 0.728, 0.4), (0, 0, -1))
    sb = plate([(-0.030, -0.026), (0.030, -0.026), (0.030, 0.026), (-0.030, 0.026)], (q[0], q[1], q[2] + 0.014), (0.73, 0.68, -0.35), (-0.68, 0.73, 0), 0.0065, 0.004)
    sb = cut(sb, plate([(-0.017, -0.013), (0.017, -0.013), (0.017, 0.013), (-0.017, 0.013)], (q[0], q[1], q[2] + 0.014), (0.73, 0.68, -0.35), (-0.68, 0.73, 0), 0.03, 0.002))
    F.add('strapBuckle', sb, 76, bone('torso'), 'gold', h=0.0028, tone=lambda p, n: 0.62)

    cape(F)
    return F

# ─── The goblin ─────────────────────────────────────────────────────────────

def goblin_head(F):
    """Every goblin's head, ears, eyes and tusks."""
    # ── The head, thrust forward, read off his sheet: a boxy skull as wide at the jaw as at the brow, two thick brow slabs over
    # deep sockets, a great wedge of a nose with flared nostrils, a wide underbite, a square chin ──
    hd = turned([(0.850, 0.074, 0.104, 0.060), (0.872, 0.099, 0.112, 0.075), (0.893, 0.122, 0.114, 0.090), (0.930, 0.127, 0.114, 0.100), (0.975, 0.130, 0.116, 0.115), (1.020, 0.133, 0.118, 0.125),
                 (1.063, 0.134, 0.122, 0.130), (1.100, 0.120, 0.112, 0.124), (1.135, 0.092, 0.084, 0.100)], 2.9, cz=0.022, r=0.016)
    hd = U(hd, ball((0, 1.055, 0.000), (0.122, 0.108, 0.130)), k=0.030)
    hd = where(hd, lambda P: (0.846 + 0.42 * np.maximum(0.080 - P[:, 2], 0) - P[:, 1]) * 0.92, k=0.014)
    hd = U(hd, block((0, 0.847, 0.110), (0.050, 0.027, 0.033), 0.018, taper=(1.30, 1.0)), k=0.026)
    for s in (1, -1):
        hd = U(hd, cone((s * 0.072, 0.968, 0.118), (s * 0.122, 0.990, 0.070), 0.022, 0.018), k=0.024)                   # cheekbone
        hd = cut(hd, ball((s * 0.072, 1.013, 0.160), (0.040, 0.0215, 0.040)), k=0.012)
        hd = groove(hd, [(s * 0.052, 0.966, 0.4), (s * 0.080, 0.935, 0.4), (s * 0.098, 0.895, 0.4)], 0.0075, k=0.012)
        hd = cut(hd, ball((s * 0.122, 0.930, 0.135), (0.020, 0.034, 0.030)), k=0.026)
        brow = plate([(0.014, 1.012), (0.020, 1.058), (0.044, 1.080), (0.090, 1.084), (0.128, 1.060), (0.124, 1.040), (0.080, 1.032), (0.044, 1.018)], (0, 0, 0.143), (1, 0, 0), (0, 1, 0), 0.030, 0.008, dish=lambda uv: -3.2 * uv[:, 0] ** 2)
        hd = U(hd, brow if s > 0 else mirrored(brow), k=0.012)
    nose = chain([(0, 1.036, 0.142, 0.0230), (0, 1.000, 0.170, 0.0300), (0, 0.964, 0.194, 0.0290), (0, 0.934, 0.212, 0.0150)], k=0.016)
    nose = U(nose, cone((0, 0.992, 0.130), (0, 0.962, 0.150), 0.034, 0.034), k=0.012)
    for s in (1, -1): nose = U(nose, chain([(s * 0.022, 0.985, 0.166, 0.013), (s * 0.037, 0.966, 0.156, 0.0175), (s * 0.041, 0.960, 0.134, 0.0145)], k=0.010), k=0.012)
    hd = U(hd, nose, k=0.010)
    hd = groove(hd, [(-0.084, 0.906, 0.4), (-0.045, 0.904, 0.4), (0, 0.906, 0.4), (0.045, 0.904, 0.4), (0.084, 0.906, 0.4)], 0.0060, k=0.005)
    hd = ridge(hd, [(-0.080, 0.892, 0.4), (0, 0.889, 0.4), (0.080, 0.892, 0.4)], 0.0085, k=0.008)
    hd = U(hd, cone((0, 0.935, -0.010), (0, 0.800, -0.030), 0.078, 0.086), k=0.022)
    # Long sideways ears, hollow in front, bitten twice in the lower edge.
    rim = [(-0.01, 0.052), (-0.01, -0.050), (0.028, -0.076), (0.062, -0.070), (0.096, -0.044), (0.124, -0.012), (0.114, 0.006), (0.146, 0.010), (0.176, 0.030), (0.170, 0.040), (0.200, 0.050), (0.268, 0.094), (0.175, 0.082), (0.080, 0.068)]
    ear = plate(rim, (0.112, 1.030, -0.004), (0.955, 0.0, -0.295), (0.0, 1.0, 0.0), lambda uv: 0.019 - 0.052 * np.clip(uv[:, 0], 0, 0.27), 0.005, dish=lambda uv: -0.28 * uv[:, 0] ** 2)
    rin = poly2(rim)
    hollow = Field(lambda P: np.maximum(rin(np.stack([(P - np.array([0.112, 1.030, -0.004])) @ np.array([0.9554, 0, -0.2951]), P[:, 1] - 1.030], axis=1)) + 0.017,
                                        -((P - np.array([0.112, 1.030, -0.004])) @ np.array([0.2951, 0, 0.9554]) + 0.28 * ((P - np.array([0.112, 1.030, -0.004])) @ np.array([0.9554, 0, -0.2951])) ** 2) + 0.001), ear.lo, ear.hi)
    ear = cut(ear, hollow, k=0.006)
    ear = U(ear, cone((0.122, 1.030, 0.010), (0.140, 0.985, 0.004), 0.013, 0.010), k=0.014)
    F.add('ear', ear, 220, bone('head'), lambda p, n: 'blush' if n[2] > 0.25 and rin(np.array([[(p[0] - 0.112) * 0.9554 - (p[2] + 0.004) * 0.2951, p[1] - 1.030]]))[0] < -0.016 else 'skin', h=0.0038, mirror=True, smooth=14,
          tone=lambda p, n: 0.72 if n[2] > 0.25 and p[0] < 0.21 and rin(np.array([[(p[0] - 0.112) * 0.9554 - (p[2] + 0.004) * 0.2951, p[1] - 1.030]]))[0] < -0.016 else 1.0)
    def g_role(p, n):
        if p[2] > 0.186 and p[1] < 0.990: return 'blush'
        if abs(p[1] - 0.891) < 0.006 and abs(p[0]) < 0.078 and p[2] > 0.12 and n[2] > 0.2: return 'blush'
        return 'skin'
    def g_tone(p, n):
        s = 1.0
        for y, w_ in ((1.098, 0.046), (1.114, 0.036)):                                                               # a frown's lines, painted on
            if p[2] > 0.06 and abs(p[0]) < w_: s *= 1 - 0.16 * math.exp(-((p[1] - y - 1.6 * p[0] ** 2) / 0.005) ** 2)
        if abs(p[1] - 1.014) < 0.024 and 0.030 < abs(p[0]) < 0.116 and p[2] > 0.08 and n[2] < 0.93: s *= 0.62
        if abs(p[1] - 0.906) < 0.006 and abs(p[0]) < 0.085 and p[2] > 0.09: s *= 0.55
        return s
    F.add('head', hd, 1770, w_head, g_role, h=0.0040, tone=g_tone, smooth=11, plane=lambda C: np.where((C[:, 2] > 0.080) & (C[:, 1] < 1.096), 0.029, 0.060))
    F.add('eye', ball((0.0725, 1.0135, 0.1190), (0.0270, 0.0160, 0.0170), rot=(0, 20, 8)), 80, bone('head'), 'fixed', h=0.002, col=(0.80, 0.36, 0.02), mirror=True, smooth=80, tone=lambda p, n: 1.0 if p[1] < 1.021 else 0.6)
    F.add('pupil', ball((0.0700, 1.0140, 0.1345), (0.0080, 0.0115, 0.0060), rot=(0, 20, 0)), 50, bone('head'), 'fixed', h=0.0014, col=(0.012, 0.006, 0.003), mirror=True, smooth=80)
    F.add('glint', ball((0.0745, 1.0190, 0.1390), (0.0034, 0.0034, 0.0020)), 16, bone('head'), 'fixed', h=0.0008, col=(0.9, 0.9, 0.8), mirror=True, smooth=80, mat='glow')
    F.add('lid', ball((0.0725, 1.0125, 0.1220), (0.0300, 0.0190, 0.0190), rot=(0, 20, 0)), 50, bone('lids'), 'skin', h=0.0024, mirror=True, smooth=60, tone=lambda p, n: 0.6)
    F.add('brow', chain([(0.020, 1.0190, 0.1690, 0.0080), (0.062, 1.0330, 0.1580, 0.0100), (0.118, 1.0460, 0.1270, 0.0070)], k=0.006), 70, bone('browR'), 'skin', h=0.0032, mirror=True, smooth=24, tone=lambda p, n: 1.0)
    F.add('mouth', ball((0, 0.9060, 0.1330), (0.074, 0.0190, 0.0130)), 70, bone('mouth'), 'mouth', h=0.003, smooth=60)
    for x, y0, y1, r in ((0.066, 0.897, 0.938, 0.0125), (0.042, 0.898, 0.919, 0.0075)):
        z = touch(hd, (x, 0.891, 0.4), (0, 0, -1))[2]
        F.add('tusk', chain([(x, y0, z - 0.011, r), (x * 1.04, (y0 + y1) / 2, z + 0.001, r * 0.86), (x * 1.02, y1, z - 0.002, r * 0.22)], k=0.004), 30, bone('head'), 'fixed', h=0.0022, col=IVORY_F, mirror=True, smooth=24, tone=lambda p, n, y0=y0, y1=y1: 0.62 + 0.45 * ramp(p[1], y0, y1))
    return hd

def goblin():
    F = Figure('enemy:goblin')
    ref = ref_of('enemy:goblin')
    goblin_head(F)
    # ── The trunk: a barrel of a belly, a heavy chest ──
    T = [(0.425, 0.152, 0.128, 0.116), (0.470, 0.164, 0.158, 0.122), (0.530, 0.169, 0.182, 0.126), (0.590, 0.167, 0.170, 0.128), (0.650, 0.178, 0.138, 0.134), (0.710, 0.194, 0.130, 0.138), (0.770, 0.190, 0.112, 0.134), (0.820, 0.172, 0.092, 0.122), (0.860, 0.134, 0.076, 0.104), (0.885, 0.092, 0.060, 0.084)]
    solid0 = turned(T, 2.35)
    tr = solid0
    for s in (1, -1):
        tr = U(tr, ball((s * 0.074, 0.698, 0.092), (0.076, 0.052, 0.054)), k=0.020)
        tr = crease(tr, [(s * 0.140, 0.662, 0.4), (s * 0.085, 0.640, 0.4), (s * 0.015, 0.650, 0.4)], 0.030, 0.0085)
        tr = crease(tr, [(s * 0.022, 0.782, 0.4), (s * 0.090, 0.770, 0.4)], 0.024, 0.005)
        tr = U(tr, ball((s * 0.080, 0.690, -0.098), (0.070, 0.060, 0.045)), k=0.03)
    tr = crease(tr, [(0, 0.755, 0.4), (0, 0.665, 0.4)], 0.028, 0.008)
    tr = groove(tr, [(0, 0.760, -0.4), (0, 0.500, -0.4)], 0.0080, d=(0, 0, 1), k=0.014)
    tr = groove(tr, [(-0.10, 0.478, 0.4), (0, 0.470, 0.4), (0.10, 0.478, 0.4)], 0.007, k=0.014)
    q = touch(tr, (0, 0.545, 0.4), (0, 0, -1)); tr = cut(tr, ball(q, (0.011, 0.007, 0.012)), k=0.008)
    F.add('trunk', tr, 460, w_trunk, 'skin', h=0.0048, smooth=11, plane=0.052)

    # ── The vest ──
    base = U(solid0, ball((0.080, 0.690, -0.098), (0.070, 0.060, 0.045)), ball((-0.080, 0.690, -0.098), (0.070, 0.060, 0.045)), ball((0.072, 0.698, 0.088), (0.074, 0.046, 0.050)), ball((-0.072, 0.698, 0.088), (0.074, 0.046, 0.050)), k=0.03)
    tear = [(-3.2, 0.018), (-2.7, 0.0), (-2.45, 0.022), (-2.0, 0.004), (-1.75, 0.030), (-1.55, 0.002), (-1.1, 0.012), (-0.75, -0.002), (-0.45, 0.026), (-0.1, 0.0), (0.35, 0.010), (0.62, 0.034), (0.85, 0.0), (1.15, 0.008), (2.0, 0.006), (2.3, 0.032), (2.5, 0.0), (2.9, 0.012), (3.2, 0.018)]
    ta, tv = np.array([t[0] for t in tear]), np.array([t[1] for t in tear])
    openw = lambda y: np.interp(y, [0.50, 0.60, 0.70, 0.80, 0.88], [0.118, 0.104, 0.090, 0.082, 0.088])
    side_cut = poly2([(0.098, 0.640), (0.076, 0.632), (0.098, 0.624)])
    def vest_g(P):
        a = np.arctan2(P[:, 2], P[:, 0])
        g = np.maximum((0.515 + 1.35 * np.interp(a, ta, tv) - P[:, 1]) * 0.8, P[:, 1] - 0.878)
        g = np.maximum(g, np.where(P[:, 2] > 0, (openw(P[:, 1]) - np.abs(P[:, 0])) * 0.9, -1))
        for s in (1, -1): g = np.maximum(g, 0.088 - np.sqrt((P[:, 0] * s - 0.236) ** 2 + ((P[:, 1] - 0.745) * 0.80) ** 2 + (P[:, 2] * 0.92) ** 2))
        return g
    rimv = lambda P: np.where((P[:, 2] > 0) & (np.abs(np.abs(P[:, 0]) - openw(P[:, 1]) - 0.014) < 0.0032), -0.005, np.where(np.abs(P[:, 1] - 0.857) < 0.0035, -0.005, 0.0)) + 0.0035 * np.sin(P[:, 0] * 43 + P[:, 1] * 21) * np.sin(P[:, 1] * 37)
    F.add('vest', where(shell(bent(base, rimv, 0.0), 0.004, 0.023), vest_g, k=0.004), 720, w_trunk, 'top', h=0.0045, smooth=11, plane=0.050)
    for y in (0.655, 0.600):
        x = -float(openw(y)); z = touch(base, (x - 0.01, y, 0.4), (0, 0, -1))[2] + 0.026
        F.add('toggle', chain([(x - 0.012, y, z, 0.0062), (x + 0.018, y - 0.003, z + 0.004, 0.0052)]), 24, bone('torso'), 'leather', h=0.0025, tone=lambda p, n: 1.25)

    # ── Arms: a cannonball of a shoulder, biceps, an elbow ball in the mouth of a bracer of wound straps ──
    arm = U(ball((0.226, 0.755, 0.0), (0.074, 0.078, 0.078)), ball((0.244, 0.678, 0.018), (0.046, 0.052, 0.048)), ball((0.238, 0.672, -0.026), (0.043, 0.054, 0.040)), cone((0.234, 0.70, 0), (0.227, 0.60, 0), 0.052, 0.046), ball((0.226, 0.610, 0.001), (0.054, 0.054, 0.054)), ball((0.150, 0.765, 0), (0.060, 0.050, 0.062)), k=0.022)
    arm = crease(arm, [(0.36, 0.695, 0.040), (0.36, 0.688, 0.0), (0.36, 0.695, -0.040)], 0.024, 0.006, d=(-1, 0, 0))
    F.add('arm', arm, 330, w_upper, 'upper', h=0.0046, mirror=True, smooth=11, plane=0.040)
    wrap = lambda P: P[:, 1] + 0.16 * (P[:, 0] - 0.227) + 0.05 * P[:, 2]
    def strapf(P):
        v = (wrap(P) - 0.494) / 0.0335
        k_ = v - np.floor(v)
        return np.where(k_ < 0.12, -0.0055, 0.0045 * (1 - k_))
    br = turned([(0.490, 0.066, 0.068, 0.066), (0.530, 0.070, 0.072, 0.070), (0.580, 0.077, 0.079, 0.077), (0.632, 0.083, 0.085, 0.083)], 2.5, cx=0.227, cz=0.002, r=0.004)
    br = cut(bent(br, strapf, 0.01), cone((0.227, 0.612, 0.002), (0.228, 0.70, 0.002), 0.058, 0.072), k=0.004)
    F.add('bracer', br, 280, w_fore, 'leather', h=0.0042, mirror=True, smooth=18)
    F.add('wristR', cone((0.225, 0.505, 0.004), (0.225, 0.445, 0.012), 0.050, 0.044), 50, bone('handR'), 'hand', h=0.005)
    F.add('fist', placed(fist_solid(), ref.bone_m('gripR'), 1.20), 540, bone('gripR'), 'hand', h=0.0040, smooth=12, plane=0.015)
    F.add('handL', placed(open_hand(), Matrix.Translation(Vector((-0.225, 0.500, 0.004))) @ Matrix.Rotation(math.pi, 4, 'Y') @ Matrix.Scale(-1, 4, Vector((0, 0, 1))), 1.24), 540, bone('handL'), 'hand', h=0.0040, smooth=12, plane=0.015)

    # ── Trousers, sash, knot, pouch ──
    seat = turned([(0.325, 0.140, 0.124, 0.136), (0.360, 0.170, 0.144, 0.158), (0.420, 0.172, 0.150, 0.148), (0.480, 0.172, 0.160, 0.134), (0.500, 0.172, 0.164, 0.134)], 2.4, r=0.012)
    sr = turned([(0.225, 0.092, 0.110, 0.108), (0.27, 0.091, 0.110, 0.108), (0.32, 0.086, 0.110, 0.114), (0.39, 0.070, 0.100, 0.112)], 2.4, cx=0.110, r=0.01, mod=lambda a, y: 0.005 * np.sin(a * 5 + 1) * np.clip((0.36 - y) / 0.1, 0, 1))
    inner = turned([(0.18, 0.076, 0.092, 0.090), (0.262, 0.074, 0.088, 0.086)], 2.4, cx=0.110, r=0.01)
    tr_ = U(seat, U(sr, mirrored(sr)), k=0.030)
    for q in (1, -1):
        for pts in ([(q * 0.03, 0.350, 0.4), (q * 0.09, 0.335, 0.4), (q * 0.16, 0.350, 0.4)], [(q * 0.035, 0.310, 0.4), (q * 0.09, 0.300, 0.4)]): tr_ = crease(tr_, pts, 0.030, 0.006)
        for pts in ([(q * 0.02, 0.330, -0.4), (q * 0.09, 0.318, -0.4), (q * 0.16, 0.335, -0.4)],): tr_ = crease(tr_, pts, 0.032, 0.007, d=(0, 0, 1))
    tr_ = crease(tr_, [(0, 0.44, -0.4), (0, 0.35, -0.4)], 0.028, 0.006, d=(0, 0, 1))
    def hem_g(P):
        a = np.arctan2(P[:, 2], np.abs(P[:, 0]) - 0.110)
        low = (0.238 + 0.030 * (tri(a * 9 / (2 * math.pi)) ** 1.6 - 0.35) - P[:, 1]) * 0.7
        b = np.arctan2(P[:, 2], P[:, 0])
        return np.maximum(low, (P[:, 1] - 0.488 - 0.010 * np.sin(b * 6 + 1) * np.sin(b * 2.5)) * 0.8)
    tr_ = where(cut(tr_, inner, mirrored(inner), turned([(0.468, 0.158, 0.146, 0.120), (0.52, 0.160, 0.152, 0.122)], 2.4), k=0.004), hem_g, k=0.002)
    def tw(p):
        if p[1] > 0.44: return w_waist(p)
        k = 0.92 * ramp(p[1], 0.40, 0.28)
        t = smooth01((p[0] + 0.06) / 0.12)
        return {b: v for b, v in (('hips', 1 - k), ('legR', k * t), ('legL', k * (1 - t))) if v > 1e-3}
    F.add('trousers', tr_, 800, tw, 'bottom', h=0.0048, smooth=11, plane=0.046)
    sb = turned([(0.418, 0.178, 0.158, 0.148), (0.445, 0.184, 0.168, 0.150), (0.478, 0.180, 0.170, 0.146)], 2.4, r=0.010)
    sash_l = lambda P: P[:, 1] + 0.010 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 2 + 0.6)
    sb = bent(sb, lambda P: np.where(np.abs(sash_l(P) - 0.440) < 0.0035, -0.007, np.where(np.abs(sash_l(P) - 0.461) < 0.0030, -0.005, 0.0)), 0.004)
    F.add('sash', sb, 330, w_waist, 'fixed', h=0.0044, col=RUST_F, smooth=18)
    kx = -0.092
    kz = touch(sb, (kx, 0.45, 0.4), (0, 0, -1))[2]
    knot = U(ball((kx, 0.450, kz + 0.008), (0.022, 0.025, 0.018)), cone((kx + 0.006, 0.470, kz + 0.004), (kx + 0.030, 0.476, kz), 0.012, 0.016), cone((kx - 0.006, 0.470, kz + 0.002), (kx - 0.028, 0.474, kz - 0.006), 0.012, 0.015), k=0.005)
    F.add('knot', knot, 90, w_waist, 'fixed', h=0.0032, col=RUST_F)
    for dx, ln, sw, wd in ((0.010, 0.150, 0.016, 0.019), (-0.016, 0.115, -0.026, 0.017)):
        tail = [(-wd * 0.55, 0.0), (wd * 0.55, 0.0), (wd, -ln * 0.86), (wd * 0.25, -ln * 0.80), (-wd * 0.1, -ln), (-wd * 1.05, -ln * 0.90)]
        F.add('tail', plate(tail, (kx + dx, 0.442, kz + 0.014 - (0.007 if dx < 0 else 0)), (1, 0, 0.12), (sw / ln * -1.0, 1, -0.06), 0.0048, 0.002, dish=lambda uv: 0.006 * np.sin(uv[:, 1] * 60) + 0.25 * np.abs(uv[:, 0])), 60,
              lambda p: mix(bone('hips'), bone('legL'), 0.35 * ramp(p[1], 0.42, 0.30)), 'fixed', h=0.0032, col=RUST_F, tone=lambda p, n: 0.92)
    px, pz = -0.190, 0.062
    pouch = U(ball((px, 0.375, pz), (0.047, 0.050, 0.043)), ball((px + 0.004, 0.350, pz), (0.052, 0.036, 0.046)), cone((px, 0.41, pz), (px, 0.440, pz), 0.030, 0.016), k=0.02)
    pouch = U(pouch, turned([(0.440, 0.017, 0.017, 0.017), (0.455, 0.026, 0.026, 0.026), (0.475, 0.036, 0.034, 0.034)], 2.0, cx=px, cz=pz, r=0.003, mod=lambda a, y: 0.005 * np.sin(a * 6) * np.clip((y - 0.44) / 0.03, 0, 1)), k=0.004)
    for x_ in (-0.022, 0.0, 0.022): pouch = groove(pouch, [(px + x_ * 0.5, 0.428, 0.4), (px + x_ * 1.4, 0.375, 0.4)], 0.0045, k=0.008)
    F.add('pouch', pouch, 230, bone('hips'), 'leather', h=0.0036, smooth=18, plane=0.028)
    F.add('tie', turned([(0.436, 0.022, 0.022, 0.022), (0.447, 0.022, 0.022, 0.022)], 2.0, cx=px, cz=pz, r=0.004), 30, bone('hips'), 'leather', h=0.003, tone=lambda p, n: 1.4)

    # ── Legs, linen, feet ──
    leg = U(cone((0.100, 0.33, 0), (0.104, 0.225, 0.006), 0.070, 0.057), ball((0.105, 0.212, 0.022), (0.050, 0.040, 0.044)), ball((0.108, 0.165, -0.014), (0.054, 0.056, 0.052)), cone((0.105, 0.20, 0), (0.104, 0.080, -0.002), 0.050, 0.040), k=0.018)
    F.add('leg', leg, 190, lambda p: mix(w_leg(p), bone('footR'), ramp(p[1], 0.115, 0.06)), 'legs', h=0.005, mirror=True, smooth=11, plane=0.038)
    RF = Matrix.Translation(Vector((0.112, 0, 0))) @ Matrix.Rotation(math.radians(16), 4, 'Y')
    ft = U(block((0, 0.040, -0.030), (0.041, 0.040, 0.044), 0.026), cone((0, 0.085, -0.004), (0.004, 0.042, 0.070), 0.046, 0.036), block((0.006, 0.030, 0.074), (0.064, 0.028, 0.048), 0.022, taper=(0.74, 0.8)), k=0.022)
    toes = [(-0.046, 0.124, 0.0225), (-0.008, 0.134, 0.0185), (0.026, 0.128, 0.0172), (0.056, 0.114, 0.0155)]
    ft = U(ft, *[chain([(x * 0.92, 0.028, 0.094, r), (x, r * 1.02, z, r * 1.02)]) for x, z, r in toes], k=0.0075)
    ft = where(ft, lambda P: 0.002 - P[:, 1], k=0.004)
    F.add('foot', placed(ft, RF), 420, bone('footR'), 'boot', h=0.0042, mirror=True, smooth=11, plane=0.024)
    lw = lambda P: P[:, 1] + 0.10 * P[:, 2] - 0.12 * (P[:, 0] - 0.104)
    ln_ = turned([(0.082, 0.050, 0.054, 0.052), (0.115, 0.053, 0.056, 0.056), (0.158, 0.064, 0.064, 0.070)], 2.3, cx=0.104, r=0.004)
    ln_ = bent(ln_, lambda P: np.where(np.mod(lw(P) - 0.080, 0.0265) < 0.0036, -0.006, 0.004 * np.mod(lw(P) - 0.080, 0.0265) / 0.0265 + 0.002), 0.008)
    F.add('linen', ln_, 190, lambda p: mix(bone('shinR'), bone('footR'), 0.45 * ramp(p[1], 0.14, 0.085)), 'fixed', h=0.0042, col=LINEN_F, mirror=True, smooth=18)
    ib = where(shell(ft, 0.001, 0.0085), lambda P: np.maximum(np.abs(P[:, 2] * 0.90 + P[:, 1] * 0.42 - 0.052) - 0.0155, 0.004 - P[:, 1]), k=0.002)
    F.add('instep', placed(ib, RF), 80, bone('footR'), 'fixed', h=0.0036, col=LINEN_F, mirror=True, smooth=18, tone=lambda p, n: 0.92)
    return F

FIGURES = {'hero-m': hero, 'enemy:goblin': goblin}
HELD_FINE = {'hero-m': 'sword', 'enemy:goblin': 'dagger'}

# ─── From forms to a painted part ───────────────────────────────────────────

def _cells(p, s):
    """A blocky patch value in -1..1: a brush's uneven mix, in cells about s wide."""
    q = tuple(int(math.floor(c / s)) for c in p)
    h = (q[0] * 73856093 ^ q[1] * 19349663 ^ q[2] * 83492791) & 0xffff
    return h / 32767.5 - 1

DRAFT_H = 1.0                                           # `--draft`: how much bigger the cells are
def sculpt(char, only=None):
    """Every piece of a figure as one hardened Part, unpainted; and its painted tones."""
    ref = ref_of(char)
    F = FIGURES[char]()
    out = Part(char, 0, ref)
    counts = {}
    out.pieces = []                                     # where each piece's vertices lie, for low.py
    todo = [q for q in F.pieces if not only or q['name'] in only]
    # The fields are plain numpy: worked out side by side (Blender's own steps stay on this thread).
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(8) as pool: fine = list(pool.map(lambda q: dense(q['f'], q['h'] * DRAFT_H), todo))
    for q, dn in zip(todo, fine):
        P, T = meshed(q['f'], q['h'] * DRAFT_H, q['tris'], q['plane'], dn)
        part = Part(q['name'], 0, ref)
        wf = q['w'] if callable(q['w']) else (lambda p, w=q['w']: w)
        N = np.zeros_like(P)
        A = np.array(T); c = np.cross(P[A[:, 1]] - P[A[:, 0]], P[A[:, 2]] - P[A[:, 0]])
        for i in range(3): np.add.at(N, A[:, i], c)
        N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]
        for p, n in zip(P, N):
            p = tuple(float(x) for x in p)
            r = q['role'](p, n) if callable(q['role']) else q['role']
            part.vert(p, wf(p), r, q['tone'](p, n) if q['tone'] else 1.0, q['col'])
        for t in T: part.face(t, q['mat'])
        harden(part, q['smooth'])
        if q['mirror']: part.mirror_x()
        counts[q['name']] = counts.get(q['name'], 0) + part.tris()
        out.pieces.append(dict(name=q['name'], at=(len(out.p), len(out.p) + len(part.p))))
        out.merge(part)
    return out, counts

def _lin(c): return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def hexlin(h): return tuple(_lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))

PAINT = {
    # His face and neck are one soft form; everything he wears is planes.
    'hero-m': dict(grad=(0.80, 1.10), sky=0.34, edge=0.34, skin_top=1.12, facet=0.022, soft=lambda p, role: role in ('skin', 'blush') and p[1] > 0.78),
    # His sheet is cut in planes from head to foot, each in its own light.
    'enemy:goblin': dict(grad=(0.76, 1.12), sky=0.46, edge=0.36, skin_top=1.60, facet=0.022),
}

def build_fine(char, only=None):
    t0 = time.time()
    P, counts = sculpt(char, only)
    occ = [Part('x', 0, P.ref)]; occ[0].merge(P)
    paint(P, occ, crease=0.85, **PAINT.get(char, PAINT['hero-m']))
    if not only and DRAFT_H == 1.0: _BUILT[char] = _parted(P)
    if not only:
        w = held(HELD_FINE.get(char), 0, char)
        P.merge(w); counts['held'] = w.tris()
    arm = build_armature(P.ref, coll=collection('sculpt-export-rig'))
    if not only and DRAFT_H == 1.0: export_figure(char, P, arm, FINE_DIR)
    print('FINE', char, P.tris(), 'triangles', len(P.p), 'vertices', '%.0f s' % (time.time() - t0))
    print('  ', ' '.join('%s %d' % kv for kv in counts.items()))
    return P

def grade_preview(ref, char):
    ref.role_rgb = {**ref.role_rgb, **{k: hexlin(v) for k, v in PALETTE.get(char, {}).items()}}

def posed(P, spread=26.0):
    """A copy for looking at: arms out as on the sheets, eyes open, mouth shut."""
    Q = Part(P.name, 0, P.ref); Q.merge(P)
    piv = FINE_PIVOTS.get(P.name, FINE_PIVOTS['hero-m'])
    for i in range(len(Q.p)):
        p = np.array(Q.p[i]); w = Q.w[i]
        for b in ('lids', 'mouth'):
            if w.get(b, 0) > 0.99:
                c = np.array(piv[b]) + np.array([0, 0.84, 0]); k = np.array(P.ref.bones[b]['restScale'])
                p = c + (p - c) * k
        for s in 'RL':
            a = sum(w.get(b + s, 0) for b in ('arm', 'fore', 'hand', 'grip')) + (w.get('weapon', 0) if s == 'R' else 0)
            if a > 0:
                sg = 1 if s == 'R' else -1
                b_ = P.ref.bones.get('arm' + s); c = np.array(b_['p'] if b_ and P.name in CREATURE_FILE else [0.225 * sg, 0.745, 0]); t = math.radians(spread * sg)
                R = np.array([[math.cos(t), -math.sin(t), 0], [math.sin(t), math.cos(t), 0], [0, 0, 1]])
                p = p * (1 - a) + (c + R @ (p - c)) * a
        Q.p[i] = tuple(p)
    return Q
