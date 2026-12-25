"""
The people of the first level (roadmap #300): the teachers and everybody else on two legs there, each after its painted sheet
(`art-3d/sculpt/concepts/`), dressed in the shared parts (parts.py). Loaded after fine.py; `FIGURES` names them all.
"""

def body_rows(w=1.0, d=1.0, waist=1.0, belly=0.0):
    """A trunk as (height, half width, front, back) rows: `w`, `d` how broad and deep, `waist` how much is left of it there."""
    R = [(0.425, 0.158, 0.126, 0.118), (0.475, 0.156, 0.124, 0.118), (0.54, 0.162, 0.130, 0.122), (0.62, 0.180, 0.144, 0.130), (0.70, 0.190, 0.142, 0.132), (0.75, 0.184, 0.118, 0.122), (0.79, 0.152, 0.092, 0.102), (0.830, 0.096, 0.074, 0.080)]
    k = lambda y: 1 + (waist - 1) * max(0.0, 1 - abs(y - 0.50) / 0.16)
    b = lambda y: belly * max(0.0, 1 - abs(y - 0.53) / 0.13)
    return [(y, x * w * k(y), a * d * k(y) + b(y), c * d * k(y)) for y, x, a, c in R]

# ─── The fire mage ──────────────────────────────────────────────────────────

def pyro():
    F = Figure('look:trainerPyro')
    human_head(F, jaw=0.98, nose=0.82, brow=BROW_FEM, lip=LIP_FEM, fem=True, ears=False)
    # ── Hair: a fringe parted over his left eye, a long lock down each cheek to the collar ──
    H = Hair(); L = H.L
    for a, b, c, zc, w, t in (
        ((0.028, 1.118), (-0.030, 1.090), (-0.080, 1.010), 0.096, 0.036, 0.018), ((0.040, 1.112), (0.004, 1.080), (-0.034, 1.026), 0.122, 0.028, 0.016),
        ((0.034, 1.112), (0.066, 1.080), (0.088, 1.004), 0.090, 0.034, 0.018),
        ((0.070, 1.080), (0.108, 0.980), (0.092, 0.838), 0.074, 0.030, 0.020), ((-0.074, 1.080), (-0.110, 0.980), (-0.094, 0.830), 0.074, 0.032, 0.020),
        ((0.090, 1.040), (0.124, 0.960), (0.112, 0.872), 0.040, 0.026, 0.020), ((-0.090, 1.040), (-0.124, 0.960), (-0.112, 0.868), 0.040, 0.026, 0.020)):
        A = H.front(*a, -0.006)
        B = H.front(*b, 0.014) if abs(b[0]) < 0.09 else (b[0], b[1], (A[2] + zc) / 2 + 0.012)
        L.append(lock(A, B, (c[0], c[1], zc), w, t, (b[0] * 3.0, (b[1] - 1.05) * 1.5, 0.7), end=0.05))
    F.add('hair', H.form(), 900, bone('head'), 'hair', h=0.0036, smooth=16)
    hood(F, 'cape', 'trim')
    # ── The robe's top, a gold strip down its front, a shoulder cape edged in gold ──
    solid0 = turned(body_rows(0.90, 0.90, 0.92), 2.4)
    for q in (1, -1): solid0 = U(solid0, ball((q * 0.062, 0.672, 0.086), (0.066, 0.054, 0.052)), k=0.030)
    top = solid0
    for q in (1, -1):
        top = crease(top, [(q * 0.140, 0.520, 0.3), (q * 0.090, 0.575, 0.3), (q * 0.060, 0.600, 0.3)], 0.030, 0.0055)
        top = crease(top, [(q * 0.150, 0.600, 0.3), (q * 0.095, 0.612, 0.3)], 0.026, 0.005)
        top = crease(top, [(q * 0.12, 0.52, -0.3), (q * 0.06, 0.60, -0.3)], 0.034, 0.0055, d=(0, 0, 1))
    F.add('tunic', top, 620, w_trunk, 'top', h=0.0045, smooth=11, plane=0.050)
    F.add('placket', where(shell(solid0, -0.005, 0.009), lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - 0.0165, -P[:, 2]), np.maximum(0.49 - P[:, 1], P[:, 1] - 0.720)), k=0.003), 90, w_trunk, 'trim', h=0.0034, smooth=20, inlay=('tunic', (lambda P: np.abs(P[:, 0]) - 0.0165, lambda P: np.maximum(-P[:, 2], P[:, 1] - 0.760))))
    mt = U(turned([(0.690, 0.272, 0.156, 0.158), (0.745, 0.250, 0.142, 0.148), (0.790, 0.192, 0.116, 0.128), (0.840, 0.108, 0.088, 0.098), (0.885, 0.080, 0.074, 0.084)], 2.2, r=0.004), k=0)
    mhem = lambda P: np.maximum((0.742 - 0.050 * np.clip(1 - np.abs(P[:, 0]) / 0.22, 0, 1) - P[:, 1]) * 0.96, P[:, 1] - 0.880)
    F.add('mantle', where(shell(mt, -0.013, 0.0), mhem, k=0.003), 420, lambda p: mix(w_trunk(p), {'torso': 0.6, 'armR' if p[0] > 0 else 'armL': 0.4}, ramp(abs(p[0]), 0.14, 0.21)), 'top', h=0.0042, smooth=11, plane=0.050, tone=lambda p, n: 0.92)
    trimmed(F, 'mantleTrim', mt, lambda P: np.where(P[:, 1] > 0.82, -1.0, mhem(P)), 0.021, 260, on='mantle', w= lambda p: mix(w_trunk(p), {'torso': 0.6, 'armR' if p[0] > 0 else 'armL': 0.4}, ramp(abs(p[0]), 0.14, 0.21)))
    z = touch(mt, (0, 0.722, 0.4), (0, 0, -1))[2]
    F.add('brooch', plate([(0, 0.036), (0.032, 0), (0, -0.036), (-0.032, 0)], (0, 0.720, z + 0.006), (1, 0, 0), (0, 1, 0.12), 0.0085, 0.004), 60, bone('torso'), 'gold', h=0.003, smooth=24)
    F.add('stone', plate([(0, 0.019), (0.017, 0), (0, -0.019), (-0.017, 0)], (0, 0.720, z + 0.013), (1, 0, 0), (0, 1, 0.12), 0.0080, 0.004), 40, bone('torso'), 'glow', h=0.0024, mat='glow')
    long_sleeve(F, [(0.220, 0.712, 0.054), (0.234, 0.620, 0.060), (0.246, 0.488, 0.086)], 'top', 'trim')
    hands(F, 'hand', 0.86, 640)
    # ── Belt, a flame for a buckle, a rust sash hanging from it before and behind ──
    B = [(0.436, 0.160, 0.130, 0.124), (0.470, 0.155, 0.126, 0.121), (0.506, 0.153, 0.126, 0.121)]
    def flame(z):
        P1 = [(0, -0.062), (0.040, -0.046), (0.056, -0.008), (0.046, 0.030), (0.030, 0.012), (0.026, 0.044), (0.004, 0.076), (-0.004, 0.046), (-0.026, 0.056), (-0.034, 0.026), (-0.052, 0.024), (-0.054, -0.014), (-0.038, -0.048)]
        P2 = [(0.002, -0.036), (0.026, -0.020), (0.026, 0.004), (0.008, 0.034), (0.004, 0.008), (-0.012, 0.014), (-0.026, -0.004), (-0.020, -0.026)]
        F.add('buckle', plate(P1, (0, 0.470, z + 0.010), (1, 0, 0), (0, 1, 0), 0.0105, 0.004), 200, w_waist, 'gold', h=0.003, smooth=24)
        F.add('stone', plate(P2, (0, 0.470, z + 0.019), (1, 0, 0), (0, 1, 0), 0.0090, 0.004), 80, w_waist, 'glow', h=0.0024, mat='glow')
    belt(F, B, flame, 260)
    # ── The skirts: an outer one open in front over a darker inner one, both edged in gold ──
    K = [(0.075, 0.262, 0.222, 0.236), (0.16, 0.240, 0.200, 0.214), (0.26, 0.208, 0.172, 0.182), (0.36, 0.176, 0.146, 0.150), (0.44, 0.152, 0.126, 0.122), (0.480, 0.148, 0.122, 0.118)]
    grow = lambda y: np.clip((0.44 - y) / 0.30, 0, 1)
    fold = lambda a, y: grow(y) * (0.0120 * np.sin(a * 9 + 0.7 * np.sin(a * 2)) + 0.005 * np.sin(a * 17 + 1))
    skirt = turned(K, 2.3, mod=fold)
    hem = lambda P: 0.098 + 0.008 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 4 + 0.5) - P[:, 1]
    gap = poly2([(-0.018, 0.470), (0.030, 0.470), (0.092, 0.02), (-0.098, 0.02)])
    sg = lambda P: np.maximum(np.maximum(hem(P), P[:, 1] - 0.465), np.where(P[:, 2] > 0, -gap(P[:, :2]), -1.0))
    def w_robe(p):
        k = 0.22 * smooth01((0.40 - p[1]) / 0.30); s = smooth01((p[0] + 0.12) / 0.24)
        return {b: v for b, v in (('hips', 1 - k), ('legR', k * s), ('legL', k * (1 - s))) if v > 1e-3}
    F.add('skirt', where(shell(skirt, -0.015, 0.0), sg, k=0.003), 1350, w_robe, 'top', h=0.0046, smooth=11, plane=0.056, tone=lambda p, n: 0.62 + 0.42 * ramp(p[1], 0.12, 0.40))
    F.add('skirtTrim', where(shell(skirt, -0.0215, 0.0065), lambda P: np.maximum(np.maximum(sg(P), P[:, 1] - 0.440), -np.maximum(hem(P), np.where(P[:, 2] > 0, -gap(P[:, :2]), -1.0)) - 0.027), k=0.002), 640, w_robe, 'trim', h=0.0038, smooth=20, inlay=('skirt', lambda P: -np.maximum(hem(P), np.where(P[:, 2] > 0, -gap(P[:, :2]), -1.0)) - 0.027))
    under = lambda P: np.maximum(np.maximum(hem(P) - 0.004, P[:, 1] - 0.455), 0.0 - P[:, 2])
    F.add('underskirt', where(shell(skirt, -0.036, -0.024), lambda P: np.maximum(under(P), gap(P[:, :2]) - 0.030), k=0.002), 260, w_robe, 'bottom', h=0.0044, smooth=11, plane=0.05)
    F.add('underTrim', where(shell(skirt, -0.040, -0.019), lambda P: np.maximum(np.maximum(under(P), -hem(P) - 0.030), gap(P[:, :2]) - 0.026), k=0.002), 90, w_robe, 'trim', h=0.0038, smooth=20, inlay=('underskirt', lambda P: -hem(P) - 0.030))
    for q, x, y1, sw, t in ((1, -0.066, 0.262, -0.020, 1.0), (-1, 0.050, 0.290, 0.012, 0.92)):
        zz = [touch(grown(skirt, 0.010), (x + sw * i, y, q * 0.4), (0, 0, -q))[2] for i, y in ((0, 0.455), (1, y1))]
        F.add('sash', plate([(-0.024, 0), (0.024, 0), (0.034, -(0.470 - y1)), (0.006, -(0.470 - y1) + 0.020), (-0.030, -(0.470 - y1) - 0.012)], (x, 0.470, zz[0] + q * 0.006), (1, 0, 0), (sw, 0.455 - y1, zz[0] - zz[1]), 0.0075, 0.003, dish=lambda uv: 0.004 * np.sin(uv[:, 0] * 130)), 90, lambda p: mix(bone('hips'), w_robe(p), 0.8), 'fixed', h=0.0036, col=RUST_F, tone=lambda p, n, t=t: t)
    boots(F, 'boot', 420)
    return F

# ─── The knight ─────────────────────────────────────────────────────────────

def aegis():
    F = Figure('look:trainerAegis')
    human_head(F, jaw=1.10, nose=1.12, brow=BROW_BUSHY, ears=False, tris=1500)
    # ── The helmet: a round skull, cheek guards, a gold band and a nasal, a crest from brow to nape ──
    hl = U(ball((0, 1.018, -0.014), (0.126, 0.132, 0.146)), cone((0, 1.02, -0.020), (0, 0.905, -0.022), 0.128, 0.131), k=0.02)
    hl = bent(hl, lambda P: 0.055 * np.clip(0.925 - P[:, 1], 0, 0.06) * np.where(P[:, 2] < 0.03, 1, 0) * 4, 0.02)
    face_ = poly2([(-0.060, 1.000), (0.060, 1.000), (0.086, 0.986), (0.074, 0.930), (0.080, 0.840), (-0.080, 0.840), (-0.074, 0.930), (-0.086, 0.986)])
    lowr = lambda P: np.where(P[:, 2] > 0.02, 0.868 + 0.10 * np.clip(0.09 - np.abs(P[:, 0]), 0, 1), 0.884) - P[:, 1]
    hg = lambda P: np.maximum(np.where(P[:, 2] > 0.02, -face_(P[:, :2]), -1.0), lowr(P))
    F.add('helm', where(shell(hl, -0.016, 0.0), hg, k=0.003), 1350, w_head, 'metal', h=0.0042, smooth=11, plane=0.048)
    F.add('helmBand', where(shell(hl, -0.006, 0.0095), lambda P: np.maximum(np.abs(P[:, 1] - 1.026 + 0.10 * np.maximum(0.06 - P[:, 2], 0)) - 0.0125, 0.000 - P[:, 2]), k=0.002), 220, bone('head'), 'trim', h=0.0036, smooth=22)
    F.add('nasal', plate([(-0.017, 1.052), (0.017, 1.052), (0.012, 1.000), (0.0085, 0.950), (-0.0085, 0.950), (-0.012, 1.000)], (0, 0, 0.1190), (1, 0, 0), (0, 1, 0.022), 0.0090, 0.004), 90, bone('head'), 'metal', h=0.003, smooth=20, tone=lambda p, n: 1.12)
    F.add('earDisc', ball((0.134, 0.968, -0.012), (0.014, 0.028, 0.028)), 60, bone('head'), 'metal', h=0.0034, mirror=True, smooth=22, plane=0.02)
    arc = [(0.126, 1.075), (0.142, 1.110), (0.100, 1.166), (0.030, 1.202), (-0.050, 1.204), (-0.120, 1.168), (-0.172, 1.098), (-0.196, 1.012), (-0.158, 1.012), (-0.120, 1.076), (-0.060, 1.122), (0.030, 1.128), (0.090, 1.096)]
    F.add('crest', plate(arc, (0, 0, 0), (0, 0, 1), (0, 1, 0), 0.0175, 0.005), 260, lambda p: mix(bone('head'), bone('hairB'), 0.3 * ramp(p[1], 1.15, 1.22)), 'trim', h=0.0038, smooth=20)
    # ── The breastplate, a belly plate under a gold chevron, a high gold collar ──
    solid0 = turned(body_rows(1.06, 1.06), 2.5)
    chest = U(solid0, ball((0.078, 0.690, 0.095), (0.080, 0.062, 0.056)), ball((-0.078, 0.690, 0.095), (0.080, 0.062, 0.056)), k=0.040)
    chev = lambda P: P[:, 1] - 0.628 + 0.42 * np.abs(P[:, 0])
    F.add('shirt', solid0, 220, w_trunk, 'bottom', h=0.0055, smooth=11, plane=0.05)
    pl = shell(chest, -0.006, 0.013)
    neck = lambda P: P[:, 1] - 0.800 + 0.2 * np.abs(P[:, 0])
    arms = lambda P: 0.075 - np.sqrt((np.abs(P[:, 0]) - 0.232) ** 2 + (P[:, 1] - 0.745) ** 2)
    F.add('plate', where(pl, lambda P: np.maximum(np.maximum(neck(P), arms(P)), -chev(P)), k=0.003), 820, w_trunk, 'metal', h=0.0046, smooth=11, plane=0.066, tone=lambda p, n: 1.08)
    F.add('belly', where(shell(solid0, -0.004, 0.009), lambda P: np.maximum(chev(P) - 0.02, 0.482 - P[:, 1]), k=0.003), 320, w_trunk, 'metal', h=0.0046, smooth=11, plane=0.055, tone=lambda p, n: 0.86)
    trimmed(F, 'plateTrim', grown(chest, 0.013), lambda P: -chev(P), 0.026, 240, w_trunk, on='plate')
    gor = turned([(0.768, 0.146, 0.112, 0.112), (0.800, 0.118, 0.100, 0.106), (0.850, 0.094, 0.090, 0.092)], 2.3, r=0.004)
    F.add('gorget', cut(gor, turned([(0.79, 0.086, 0.080, 0.082), (0.87, 0.084, 0.080, 0.082)], 2.3, r=0.002), k=0.003), 200, lambda p: mix(bone('torso'), bone('neck'), 0.3), 'trim', h=0.004, smooth=16, plane=0.045)
    # ── Arms ──
    armf = U(cone((0.160, 0.745, 0), (0.228, 0.715, 0), 0.058, 0.060), cone((0.228, 0.715, 0), (0.232, 0.630, 0.002), 0.060, 0.055), cone((0.232, 0.64, 0.002), (0.226, 0.53, 0.002), 0.052, 0.040), k=0.02)
    armf = crease(armf, [(0.30, 0.650, 0.3), (0.235, 0.640, 0.3), (0.17, 0.652, 0.3)], 0.024, 0.005)
    F.add('sleeve', armf, 240, w_arm, 'bottom', h=0.005, mirror=True, smooth=11, plane=0.036)
    pauldron(F, 1.12, 'metal', 'trim', tris=620, lames=1)
    bracers(F, 'metal', 'trim', 320)
    hands(F, 'leather', 1.0, 700, left='fist')
    # ── Belt with a sun, the plates that hang from it ──
    B = [(0.436, 0.188, 0.156, 0.146), (0.470, 0.184, 0.152, 0.143), (0.506, 0.184, 0.152, 0.144)]
    def sun(z):
        F.add('buckle', plate(star(8, 0.066, 0.044), (0, 0.470, z + 0.008), (1, 0, 0), (0, 1, 0), 0.0100, 0.003), 200, w_waist, 'gold', h=0.0032, smooth=24)
        F.add('boss', ball((0, 0.470, z + 0.016), (0.033, 0.033, 0.018)), 80, w_waist, 'gold', h=0.003, smooth=20, plane=0.018, tone=lambda p, n: 1.15)
    belt(F, B, sun, 280)
    K = [(0.285, 0.226, 0.196, 0.186), (0.36, 0.206, 0.176, 0.168), (0.42, 0.189, 0.157, 0.149), (0.47, 0.170, 0.140, 0.132)]
    ts = bent(turned(K, 2.5), lambda P: 0.0075 * (1 - np.mod((P[:, 1] - 0.306) / 0.047, 1.0)) - 0.002, 0.01)
    side = poly2([(-0.050, 0.47), (0.050, 0.47), (0.076, 0.28), (-0.076, 0.28)])
    F.add('tasset', where(shell(ts, -0.014, 0.0), lambda P: np.maximum(np.maximum(0.312 + 0.10 * np.maximum(np.abs(P[:, 0]) - 0.15, 0) - P[:, 1], P[:, 1] - 0.460), -side(P[:, :2])), k=0.003), 700, w_hem, 'metal', h=0.0042, smooth=14, tone=lambda p, n: 0.95)
    # ── Legs: padded trousers, knee cops, greaves, gold at the calf and the ankle ──
    trousers(F, 'bottom', 280)
    def leg(p): return mix(bone('legR'), bone('shinR'), ramp(p[1], 0.29, 0.22))
    knee = [(0.040 * math.cos(math.pi / 8 + math.pi / 4 * i), 0.040 * math.sin(math.pi / 8 + math.pi / 4 * i)) for i in range(8)]
    F.add('kneeRim', plate(scaled(knee, 1.32), (0.122, 0.262, 0.094), (1, 0, -0.22), (0, 1, 0), 0.0110, 0.004), 90, leg, 'trim', h=0.0034, mirror=True, smooth=22)
    F.add('knee', U(plate(knee, (0.124, 0.262, 0.104), (1, 0, -0.22), (0, 1, 0), 0.0110, 0.004), k=0), 70, leg, 'metal', h=0.0034, mirror=True, smooth=22, tone=lambda p, n: 1.1)
    boots(F, 'metal', 560)
    cf = turned([(0.176, 0.086, 0.088, 0.088), (0.222, 0.090, 0.092, 0.092)], 2.6, r=0.005)
    F.add('cuff', placed(cut(cf, turned([(0.15, 0.070, 0.072, 0.072), (0.25, 0.068, 0.070, 0.070)], 2.6, r=0.002), k=0.002), BOOT), 200, bone('shinR'), 'trim', h=0.004, mirror=True, smooth=20)
    an = turned([(0.086, 0.074, 0.080, 0.080), (0.118, 0.069, 0.072, 0.074)], 2.6, r=0.004)
    F.add('ankle', placed(grown(an, 0.0018), BOOT), 140, w_boot, 'trim', h=0.004, mirror=True, smooth=20)
    cape(F, 'cape', 760, 430)
    q0 = F.pieces[-2]; q0['f'] = where(q0['f'], lambda P: P[:, 2] - 0.030, k=0.006)         # its folds lie behind the collar
    F.add('clasp', plate(scaled(knee, 0.62), (0.1096, 0.7729, 0.091), (1, 0, -0.35), (0, 1, -0.45), 0.0180, 0.004), 60, bone('torso'), 'gold', h=0.003, mirror=True, smooth=22)
    return F

# ─── The beast caller ───────────────────────────────────────────────────────

BONE_F, FUR_F = (0.80, 0.70, 0.52), (0.50, 0.40, 0.28)

def tatters(P, y=0.0): return 0.016 * np.abs(np.mod(P[:, 0] * 17 + 0.3, 2) - 1) + 0.010 * np.abs(np.mod(P[:, 0] * 41, 2) - 1)

def beastcaller():
    F = Figure('look:sbMasterBeastcaller')
    _, skull, _ = human_head(F, jaw=1.06, nose=1.15, brow=BROW_BUSHY, brow_out=0.0095, ears=False, tris=1500)
    beard(F, skull, 0.725, 0.078, 700)
    # ── A wolf's pelt for a hood: its ears up, its fur in tufts, grey hair falling out from under it ──
    T = []
    for y, n, r, dr in ((1.105, 7, 0.104, 0.080), (1.045, 9, 0.138, 0.085), (0.975, 9, 0.150, 0.085), (0.900, 9, 0.146, 0.095)):
        for i in range(n):
            a = math.pi * (1.02 + 0.96 * (i + 0.5 * (n % 2 == 0)) / (n - 1)); d = np.array([math.cos(a), 0, math.sin(a)])
            A = np.array([0, y, -0.040]) + d * np.array([r, 0, r * 1.06])
            T.append((A - d * 0.020, A + d * 0.010 + np.array([0, -dr * 0.4, 0]), A + d * 0.018 + np.array([0, -dr, 0]), 0.034, 0.018, d + np.array([0, 0.4, 0])))
    ears = []
    for q in (1, -1):
        e = plate([(-0.046, 0), (0.046, 0), (0.012, 0.118), (0.0, 0.124)], (q * 0.096, 1.084, 0.020), (0.92, -0.20 * q, 0.25 * q), (0.24 * q, 0.97, 0), 0.020, 0.006)
        ears.append(cut(e, plate([(-0.026, 0.012), (0.026, 0.012), (0.006, 0.086)], (q * 0.096, 1.084, 0.042), (0.92, -0.20 * q, 0.25 * q), (0.24 * q, 0.97, 0), 0.014, 0.004), k=0.003))
    hood(F, 'headCol', None, w=0.146, half=0.126, tris=1900, tip=0, low=0.835, lean=0.070, add=[fur(T)])
    F.add('wolfEar', ears[0], 90, bone('head'), 'headCol', h=0.004, mirror=True, smooth=16)
    H = Hair()
    for a, b, c, zc, w in (((0.010, 1.120), (0.060, 1.100), (0.104, 1.010), 0.080, 0.030), ((-0.010, 1.120), (-0.060, 1.100), (-0.104, 1.010), 0.080, 0.030),
                           ((0.050, 1.120), (0.104, 1.040), (0.124, 0.930), 0.054, 0.030), ((-0.050, 1.120), (-0.104, 1.040), (-0.124, 0.930), 0.054, 0.030)):
        A = H.front(*a, -0.004); B = H.front(*b, 0.018) if abs(b[0]) < 0.09 else (b[0], b[1], (A[2] + zc) / 2 + 0.014)
        H.L.append(lock(A, B, (*c, zc), w, 0.018, (b[0] * 3, 0.2, 0.7), end=0.05))
    F.add('hair', U(where(H.whole, lambda P: np.maximum(1.075 - P[:, 1], P[:, 2] - 0.090)), *H.L, k=0.003), 420, bone('head'), 'hair', h=0.0038, smooth=16)
    F.tuck()
    # ── The jerkin, its hem and slit bordered, a strap across it ──
    solid0 = turned(body_rows(1.02, 1.02, 1.02, 0.012), 2.5)
    b = solid0
    for q in (1, -1):
        b = crease(b, [(q * 0.150, 0.52, 0.3), (q * 0.100, 0.575, 0.3), (q * 0.060, 0.600, 0.3)], 0.034, 0.0055)
        b = crease(b, [(q * 0.12, 0.52, -0.3), (q * 0.07, 0.60, -0.3)], 0.036, 0.0055, d=(0, 0, 1))
    F.add('tunic', b, 620, w_trunk, 'top', h=0.0045, smooth=11, plane=0.054)
    F.add('placket', where(shell(solid0, -0.005, 0.008), lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - 0.024, -P[:, 2]), np.maximum(0.49 - P[:, 1], P[:, 1] - 0.760)), k=0.003), 80, w_trunk, 'trim', h=0.0036, smooth=20, inlay=('tunic', (lambda P: np.abs(P[:, 0]) - 0.024, lambda P: np.maximum(-P[:, 2], P[:, 1] - 0.760))))
    diag = lambda P: (P[:, 0] * 0.60 + (P[:, 1] - 0.610) * -0.80)
    F.add('strap', where(shell(solid0, -0.003, 0.015), lambda P: np.maximum(np.abs(diag(P)) - 0.021, 0.485 - P[:, 1]), k=0.003), 300, w_trunk, 'belt', h=0.004, smooth=20, inlay=('tunic', (lambda P: diag(P) - 0.021, lambda P: -diag(P) - 0.021)))
    short_sleeve(F, 'top', 'trim', 300)
    F.add('arm', U(cone((0.222, 0.725, 0), (0.234, 0.655, 0.002), 0.046, 0.050), cone((0.234, 0.670, 0.002), (0.228, 0.56, 0.002), 0.050, 0.042), k=0.02), 110, w_arm, 'skin', h=0.005, mirror=True, smooth=11, plane=0.036)
    # ── Gloves with a bordered plate, fur at the elbow and at the boot's top ──
    gauntlets(F, 'leather', 330)
    F.add('furCuff', U(where(turned([(0.586, 0.058, 0.060, 0.058), (0.622, 0.060, 0.062, 0.060)], 2.2, cx=0.230, cz=0.002, r=0.006), lambda P: 0.047 - np.hypot(P[:, 0] - 0.230, P[:, 2]), k=0.004), fur_ring(0.622, (0.052, 0.053), 10, 0.050, 0.014, 0.021, 0.012, cx=0.230, cz=0.002), k=0.003), 260, w_fore, 'fixed', h=0.0036, mirror=True, smooth=16, col=FUR_F)
    hands(F, 'leather', 1.0, 700)
    B = [(0.436, 0.184, 0.158, 0.142), (0.470, 0.181, 0.156, 0.141), (0.506, 0.182, 0.156, 0.142)]
    def ring(z):
        O = [(-0.058, -0.046), (-0.040, -0.062), (0.044, -0.060), (0.060, -0.040), (0.056, 0.044), (0.040, 0.060), (-0.044, 0.062), (-0.060, 0.042)]
        F.add('buckle', U(cut(plate(O, (0, 0.471, z + 0.010), (1, 0, 0), (0, 1, 0), 0.0115, 0.006), plate(scaled(O, 0.62), (0, 0.471, z), (1, 0, 0), (0, 1, 0), 0.05, 0.004), k=0.003), chain([(0.050, 0.471, z + 0.018, 0.0090), (-0.016, 0.471, z + 0.022, 0.0070)]), k=0.003), 250, w_waist, 'fixed', h=0.0032, smooth=20, col=BONE_F)
    belt(F, B, ring, 280)
    K = [(0.255, 0.228, 0.200, 0.190), (0.30, 0.218, 0.190, 0.180), (0.36, 0.200, 0.172, 0.162), (0.42, 0.182, 0.152, 0.142), (0.47, 0.170, 0.142, 0.132)]
    fold = lambda a, y: 0.0080 * np.clip((0.46 - y) / 0.14, 0, 1) * np.sin(a * 7 + 0.8 * np.sin(a * 2))
    sk = turned(K, 2.5, mod=fold)
    nick = poly2([(0.112, 0.285), (0.150, 0.285), (0.128, 0.322)])
    hem = lambda P: 0.288 - P[:, 1] - np.where(P[:, 2] > 0, np.minimum(nick(P[:, :2]), 0), 0)
    gap = poly2([(0, 0.452), (0.040, 0.22), (-0.040, 0.22)])
    e = lambda P: np.maximum(hem(P), np.where(P[:, 2] > 0, -gap(P[:, :2]), -1.0))
    F.add('skirt', where(shell(sk, -0.013, 0.0), lambda P: np.maximum(e(P), P[:, 1] - 0.462), k=0.003), 760, w_hem, 'top', h=0.0044, smooth=11, plane=0.05)
    F.add('skirtTrim', where(shell(sk, -0.017, 0.006), lambda P: np.maximum(np.maximum(e(P), P[:, 1] - 0.436), -e(P) - 0.026), k=0.002), 400, w_hem, 'trim', h=0.0038, smooth=20, inlay=('skirt', lambda P: -e(P) - 0.026))
    trousers(F, 'bottom', 280)
    boots(F, 'boot', 500)
    F.add('furBoot', placed(U(turned([(0.196, 0.080, 0.082, 0.082), (0.240, 0.084, 0.086, 0.086)], 2.4, r=0.008), fur_ring(0.238, (0.074, 0.076), 11, 0.074, 0.022, 0.028, 0.015), k=0.003), BOOT), 300, bone('shinR'), 'fixed', h=0.004, mirror=True, smooth=16, col=FUR_F)
    # ── Cape, torn at its hem; over it a collar of fur, held by two discs; a string of teeth ──
    cape(F, 'cape', 760, 0)
    q = F.pieces[-1]; q['f'] = where(q['f'], lambda P: 0.150 + 1.6 * tatters(P) - P[:, 1], k=0.002)
    w_col = lambda p: mix(bone('torso'), bone('armR' if p[0] > 0 else 'armL'), 0.5 * ramp(abs(p[0]), 0.13, 0.22))
    R = []
    for row_, n, y, rx, rz, out, drop, w in ((0, 18, 0.838, 0.096, 0.086, 0.110, 0.040, 0.038), (1, 22, 0.822, 0.160, 0.112, 0.112, 0.078, 0.042)):
        for i in range(n):
            a = 2 * math.pi * (i + 0.5 * row_) / n
            if abs((a - math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) < 0.50: continue            # open under the beard
            d = np.array([math.cos(a), 0, math.sin(a)]); s = 1.0 if i % 2 else 0.80
            A = np.array([d[0] * rx, y, d[2] * rz - 0.012])
            R.append((A - d * 0.02, A + d * out * 0.55 + np.array([0, -drop * 0.10, 0]), A + d * out * s + np.array([0, -drop * s, 0]), w, 0.018, np.array([d[0] * 0.35, 1, d[2] * 0.35])))
    ringf = turned([(0.760, 0.210, 0.132, 0.144), (0.806, 0.190, 0.120, 0.132), (0.852, 0.100, 0.088, 0.100)], 2.2)
    F.add('furCollar', U(where(shell(ringf, -0.014, 0.004), lambda P: np.maximum(0.786 - P[:, 1], np.where(P[:, 2] > 0, 0.055 - np.abs(P[:, 0]), -1))), fur(R), k=0.004), 900, w_col, 'fixed', h=0.0044, smooth=14, col=FUR_F, tone=lambda p, n: 0.92 + 0.16 * ramp(p[1], 0.74, 0.81))
    m = [lock((x, 0.800, -0.128), (x * 1.15, 0.735, -0.176), (x * 0.85, 0.640 + 0.9 * abs(x), -0.172), 0.036, 0.020, (x, 0.3, -1), end=0.05) for x in (-0.120, -0.080, -0.040, 0.0, 0.040, 0.080, 0.120)]
    F.add('mane', U(*m, k=0.005), 340, bone('torso'), 'headCol', h=0.0044, smooth=14)
    for q in (1, -1): F.add('clasp' + ('R' if q > 0 else 'L'), plate([(0.028 * math.cos(math.pi / 4 * i + 0.39), 0.028 * math.sin(math.pi / 4 * i + 0.39)) for i in range(8)], (q * 0.092, 0.776, touch(solid0, (q * 0.092, 0.770, 0.4), (0, 0, -1))[2] + 0.034), (1, 0, -0.35 * q), (0, 1, -0.45), 0.0120, 0.005), 60, bone('torso'), 'metal', h=0.003, smooth=22)
    cord = [(-0.092, 0.756), (-0.052, 0.716), (0, 0.698), (0.052, 0.716), (0.092, 0.756)]
    zc = lambda x, y: touch(solid0, (x, y, 0.4), (0, 0, -1))[2]
    F.add('cord', chain([(x, y, zc(x, y) + 0.014, 0.0060) for x, y in cord], k=0.004), 70, w_trunk, 'belt', h=0.003, smooth=30)
    for x, y, l in ((-0.066, 0.722, 0.044), (-0.036, 0.704, 0.038), (0, 0.694, 0.056), (0.036, 0.704, 0.038), (0.066, 0.722, 0.044)):
        F.add('tooth', lock((x, y, zc(x, y) + 0.018), (x * 1.04 + 0.004, y - l * 0.5, zc(x, y - l * 0.5) + 0.024), (x * 0.94, y - l, zc(x, y - l) + 0.018), 0.0125, 0.010, (0, 0, 1), end=0.08), 40, w_trunk, 'fixed', h=0.0026, col=BONE_F, smooth=24)
    return F

# ─── The iron monk ──────────────────────────────────────────────────────────

def ironmonk():
    F = Figure('look:sbMasterIronmonk')
    _, skull, _ = human_head(F, jaw=1.06, nose=1.12, brow=BROW_BUSHY, brow_out=0.0090, tris=2400)
    beard(F, skull, 0.738, 0.072, 700)
    # ── The gi: sleeveless, wrapped over to his left, bordered dark, its shoulders frayed ──
    solid0 = turned(body_rows(1.04, 1.03, 1.0), 2.5)
    b = solid0
    for q in (1, -1):
        b = crease(b, [(q * 0.160, 0.53, 0.3), (q * 0.105, 0.580, 0.3), (q * 0.060, 0.590, 0.3)], 0.034, 0.006)
        b = crease(b, [(q * 0.170, 0.62, 0.3), (q * 0.115, 0.640, 0.3)], 0.030, 0.005)
        b = crease(b, [(q * 0.14, 0.53, -0.3), (q * 0.07, 0.61, -0.3)], 0.036, 0.006, d=(0, 0, 1))
    arms = lambda P: 0.066 - np.hypot(np.abs(P[:, 0]) - 0.236, P[:, 1] - 0.722)
    vee = poly2([(-0.052, 0.86), (0.052, 0.86), (0.010, 0.735)])
    skin = where(grown(solid0, -0.010), lambda P: np.maximum(0.66 - P[:, 1], np.abs(P[:, 0]) - 0.075))
    F.add('chest', skin, 90, lambda p: mix(w_trunk(p), bone('neck'), 0), 'skin', h=0.005, smooth=14, plane=0.04)
    F.add('tunic', where(shell(b, -0.030, 0.004), lambda P: np.maximum(np.maximum(arms(P), np.where(P[:, 2] > 0, -vee(P[:, :2]), P[:, 1] - 0.815)), 0.44 - P[:, 1]), k=0.003), 860, w_trunk, 'top', h=0.0046, smooth=11, plane=0.054)
    wing = both_of(turned([(0.720, 0.215, 0.118, 0.118), (0.770, 0.214, 0.106, 0.110), (0.802, 0.150, 0.088, 0.096)], 2.6, r=0.004), turned([(0.60, 0.4, 0.3, 0.3), (0.9, 0.4, 0.3, 0.3)], 2.5))
    F.add('wing', where(shell(wing, -0.012, 0.0), lambda P: np.maximum(np.maximum(0.758 + 0.012 * np.abs(np.mod(P[:, 2] * 26, 2) - 1) - P[:, 1], 0.095 - P[:, 0]), P[:, 1] - 0.800), k=0.003), 130, lambda p: mix(bone('torso'), bone('armR'), 0.35 * ramp(p[0], 0.13, 0.21)), 'top', h=0.004, mirror=True, smooth=14)
    for nm, pts, w, dz in (('lapelL', [(-0.066, 0.828), (-0.036, 0.770), (0.018, 0.704), (0.052, 0.700), (0.020, 0.752), (-0.022, 0.812)], 0, 0.013), ('lapelR', [(0.026, 0.826), (0.070, 0.828), (0.044, 0.760), (-0.012, 0.660), (-0.098, 0.490), (-0.150, 0.490), (-0.056, 0.660), (0.004, 0.752)], 0, 0.019)):
        pl = poly2(pts)
        F.add(nm, where(shell(solid0, -0.002, dz), lambda P, pl=pl: np.maximum(pl(P[:, :2]), -P[:, 2]), k=0.003), 110 if nm == 'lapelL' else 160, w_trunk, 'trim', h=0.0036, smooth=20)
    F.add('nape', where(shell(turned([(0.782, 0.112, 0.094, 0.106), (0.850, 0.086, 0.080, 0.090)], 2.3, r=0.004), -0.013, 0.002), lambda P: np.maximum(P[:, 2] - 0.045, 0.792 - P[:, 1]), k=0.003), 120, bone('torso'), 'trim', h=0.004, smooth=16)
    # ── Beads ──
    n = 17
    bead = []
    for i in range(n):
        a = 2 * math.pi * (i + 0.5) / n + math.pi / 2; c, s = math.cos(a), math.sin(a)
        front_ = max(0.0, s)
        bead.append((c * (0.128 + 0.012 * front_), 0.838 - 0.085 * front_ ** 1.5, 0.004 + s * (0.108 + 0.062 * front_)))
    for i, c in enumerate(bead): F.add('bead', ball(c, 0.0275, rot=(20 * i, 33 * i, 0)), 44, bone('torso'), 'wood', h=0.005, smooth=1, plane=0.020, tone=lambda p, n, i=i: 0.95 + 0.10 * (i % 2))
    bare_arms(F, 420, 1.05)
    hands(F, 'skin', 1.0, 760, left='fist')
    wraps(F, 'wrapArm', turned([(0.486, 0.041, 0.044, 0.042), (0.540, 0.047, 0.050, 0.048), (0.610, 0.060, 0.062, 0.060)], 2.4, cx=0.231, cz=0.002, r=0.004), 0.492, 0.600, w_fore, 420)
    # ── The sash, knotted at his left hip, and the jacket's skirt ──
    B = [(0.440, 0.186, 0.154, 0.144), (0.472, 0.183, 0.152, 0.143), (0.506, 0.184, 0.153, 0.144)]
    s0 = turned(B, 2.5, r=0.006)
    s1 = groove(groove(s0, [(-0.2, 0.468, 0.4), (0.2, 0.482, 0.4)], 0.006, (0, 0, -1), 0.004, sink=0.002), [(-0.2, 0.482, -0.4), (0.2, 0.464, -0.4)], 0.006, (0, 0, 1), 0.004, sink=0.002)
    F.add('sash', s1, 320, w_waist, 'trim', h=0.004, smooth=16)
    zk = touch(s0, (-0.062, 0.472, 0.4), (0, 0, -1))[2]
    F.add('knot', block((-0.062, 0.474, zk + 0.010), (0.026, 0.034, 0.020), 0.009, rot=(0, 0, 14)), 90, w_waist, 'trim', h=0.0036, smooth=14)
    F.add('loop', lock((-0.062, 0.482, zk + 0.012), (-0.094, 0.512, zk + 0.016), (-0.128, 0.492, zk - 0.006), 0.019, 0.011, (0, 0, 1), end=0.5), 60, w_waist, 'trim', h=0.0036, smooth=18)
    K = [(0.285, 0.240, 0.202, 0.192), (0.33, 0.226, 0.188, 0.178), (0.38, 0.206, 0.171, 0.161), (0.43, 0.184, 0.152, 0.142), (0.47, 0.172, 0.142, 0.132)]
    fold = lambda a, y: 0.0070 * np.clip((0.46 - y) / 0.14, 0, 1) * np.sin(a * 6 + 0.8 * np.sin(a * 2))
    sk = turned(K, 2.6, mod=fold)
    lap = lambda P: 0.300 + np.where(P[:, 2] > 0, 0.018 * np.clip((P[:, 0] + 0.02) / 0.01, 0, 1) + 0.02 * np.abs(P[:, 0]), 0) - P[:, 1]
    F.add('skirt', where(shell(sk, -0.013, 0.0), lambda P: np.maximum(np.maximum(lap(P), P[:, 1] - 0.462), np.where(P[:, 2] > 0, 0.0028 - np.abs(P[:, 0] + 0.02 + 0.1 * (P[:, 1] - 0.45)), -1)), k=0.003), 760, w_hem, 'top', h=0.0044, smooth=11, plane=0.05)
    F.add('skirtTrim', where(shell(sk, -0.015, 0.007), lambda P: np.maximum(np.maximum(lap(P), P[:, 1] - 0.450), np.maximum(np.abs(P[:, 0] + 0.044 + 0.1 * (P[:, 1] - 0.45)) - 0.0165, -P[:, 2])), k=0.002), 90, w_hem, 'trim', h=0.0036, smooth=20, inlay=('skirt', (lambda P: np.abs(P[:, 0] + 0.044 + 0.1 * (P[:, 1] - 0.45)) - 0.0165, lambda P: -P[:, 2])))
    for x, x1, y1, z1 in ((-0.050, -0.040, 0.250, 0.214), (-0.076, -0.112, 0.300, 0.206)):
        F.add('sashEnd', plate([(-0.019, 0), (0.019, 0), (0.030, -(0.462 - y1)), (0.002, -(0.462 - y1) + 0.016), (-0.026, -(0.462 - y1) - 0.006)], (x, 0.462, zk + 0.006), (1, 0, 0), (x - x1, 0.462 - y1, zk - z1), 0.0085, 0.003, dish=lambda uv: 0.004 * np.sin(uv[:, 0] * 110)), 90, lambda p: mix(bone('hips'), w_hem(p), 0.8), 'trim', h=0.0038, smooth=18)
    # ── Loose trousers gathered under the knee, bound shins, bare feet in sandals ──
    lg = U(cone((0.070, 0.46, 0), (0.106, 0.33, 0.004), 0.082, 0.088), ball((0.112, 0.290, 0.004), (0.090, 0.078, 0.094)), k=0.03)
    for pts in ([(0.22, 0.30, 0.3), (0.14, 0.275, 0.3), (0.06, 0.285, 0.3)], [(0.21, 0.36, 0.3), (0.13, 0.330, 0.3)], [(0.03, 0.33, 0.3), (0.09, 0.300, 0.3)]): lg = crease(lg, pts, 0.034, 0.0075)
    lg = crease(lg, [(0.22, 0.31, -0.3), (0.12, 0.285, -0.3), (0.05, 0.30, -0.3)], 0.034, 0.0075, d=(0, 0, 1))
    F.add('trousers', where(lg, lambda P: 0.004 - P[:, 0]), 330, w_leg, 'bottom', h=0.0046, mirror=True, smooth=11, plane=0.045)
    sh = turned([(0.070, 0.046, 0.050, 0.052), (0.120, 0.050, 0.052, 0.054), (0.180, 0.062, 0.064, 0.066), (0.235, 0.064, 0.066, 0.066)], 2.3, r=0.004)
    wraps(F, 'wrapLeg', sh, 0.086, 0.224, w_boot, 520, step=0.030, m=BOOT)
    ft = U(cone((0, 0.110, -0.012), (0, 0.062, -0.010), 0.046, 0.050), cone((0, 0.052, -0.030), (0, 0.040, 0.050), 0.042, 0.036), ball((0, 0.036, 0.074), (0.054, 0.024, 0.040)), k=0.025)
    for i, (x, z, r) in enumerate(((-0.036, 0.112, 0.0185), (-0.010, 0.118, 0.0145), (0.012, 0.114, 0.0135), (0.031, 0.106, 0.0125), (0.048, 0.094, 0.0115))): ft = U(ft, cone((x * 0.92, 0.034, z - 0.034), (x, 0.031, z), r * 0.95, r), k=0.004)
    F.add('foot', placed(where(ft, lambda P: 0.021 - P[:, 1]), BOOT), 420, w_boot, 'skin', h=0.0036, mirror=True, smooth=11)
    sole_ = [(-0.050, -0.080), (0.046, -0.080), (0.058, 0.030), (0.066, 0.090), (0.046, 0.126), (-0.012, 0.142), (-0.054, 0.132), (-0.062, 0.060)]
    F.add('sole', placed(plate(sole_, (0, 0.0105, 0), (1, 0, 0), (0, 0, 1), 0.0105, 0.004), BOOT), 80, bone('footR'), 'boot', h=0.004, mirror=True, smooth=20)
    th = [chain([(-0.022, 0.044, 0.108, 0.0075), (-0.012, 0.066, 0.074, 0.0095), (q * 0.046, 0.054, 0.034, 0.0100), (q * 0.054, 0.022, 0.012, 0.0095)], k=0.004) for q in (1, -1)]
    F.add('thong', placed(U(*th, k=0.003), BOOT), 150, bone('footR'), 'boot', h=0.003, mirror=True, smooth=20, tone=lambda p, n: 0.86)
    return F

# ─── The shadow ─────────────────────────────────────────────────────────────

STEEL_F = (0.42, 0.50, 0.60)
LIP_SMILE = [(-0.0350, 0.0060), (-0.0180, -0.0050), (0, -0.0070), (0.0200, -0.0040), (0.0420, 0.0110), (0.0210, -0.0120), (0, -0.0160), (-0.0190, -0.0130)]

def nettle():
    F = Figure('look:sfShadow')
    human_head(F, jaw=0.98, nose=0.84, brow=BROW_FEM, brow_out=0.0070, lip=LIP_SMILE, fem=True, ears=False)
    # ── Red hair under a black hood: a fringe thrown to the left, long locks before the ears ──
    H = Hair(); L = H.L
    for a, b, c, zc, w, t in (
        ((0.030, 1.112), (-0.030, 1.090), (-0.084, 1.012), 0.094, 0.036, 0.019), ((0.044, 1.108), (0.002, 1.076), (-0.040, 1.018), 0.122, 0.030, 0.017),
        ((0.052, 1.106), (0.034, 1.070), (0.010, 1.024), 0.124, 0.024, 0.015), ((0.040, 1.112), (0.072, 1.080), (0.094, 1.000), 0.088, 0.034, 0.018),
        ((0.070, 1.080), (0.110, 0.980), (0.094, 0.852), 0.072, 0.032, 0.021), ((-0.074, 1.080), (-0.110, 0.980), (-0.096, 0.842), 0.072, 0.034, 0.021),
        ((0.090, 1.040), (0.122, 0.960), (0.114, 0.880), 0.038, 0.026, 0.020), ((-0.090, 1.040), (-0.122, 0.960), (-0.114, 0.876), 0.038, 0.026, 0.020)):
        A = H.front(*a, -0.006)
        B = H.front(*b, 0.015) if abs(b[0]) < 0.09 else (b[0], b[1], (A[2] + zc) / 2 + 0.012)
        L.append(lock(A, B, (c[0], c[1], zc), w, t, (b[0] * 3.0, (b[1] - 1.05) * 1.5, 0.7), end=0.05))
    F.add('hair', H.form(), 900, bone('head'), 'hair', h=0.0036, smooth=16)
    hood(F, 'headCol', None, tris=1500, tip=0.45, low=0.835, lean=0.120)
    # ── A leather jerkin over a shirt, its strip pale, a baldric with throwing knives ──
    solid0 = jerkin(F, body_rows(0.94, 0.94, 0.93), seams=(0.072,))
    F.add('placket', where(shell(solid0, -0.005, 0.007), lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - 0.015, -P[:, 2]), np.maximum(0.49 - P[:, 1], P[:, 1] - 0.760)), k=0.003), 70, w_trunk, 'trim', h=0.0036, smooth=20, inlay=('tunic', (lambda P: np.abs(P[:, 0]) - 0.015, lambda P: np.maximum(-P[:, 2], P[:, 1] - 0.760))))
    baldric(F, solid0, 0.66, 0.75, 0.640, 0.022)
    zc = lambda x, y: touch(solid0, (x, y, 0.4), (0, 0, -1))[2]
    sx, sy = 0.075, 0.640 - 0.075 * 0.66 / 0.75
    for n, (x, y) in enumerate(((0.074, 0.576), (0.026, 0.618))):
        z = zc(x, y) + 0.024
        F.add('loopK', block((x, y, z - 0.003), (0.015, 0.027, 0.0100), 0.004, rot=(0, 0, -41)), 40, w_trunk, 'belt', h=0.003, smooth=18, tone=lambda p, n: 1.2)
        up = np.array([-0.40, 0.917]) if False else np.array([0.36, 0.933])
        F.add('knife', U(lock((x - up[0] * 0.022, y - up[1] * 0.022, z + 0.002), (x - up[0] * 0.05, y - up[1] * 0.05, z + 0.004), (x - up[0] * 0.088, y - up[1] * 0.088, z - 0.002), 0.0135, 0.0065, (0, 0, 1), end=0.06),
                         chain([(x + up[0] * 0.018, y + up[1] * 0.018, z + 0.005, 0.0085), (x + up[0] * 0.050, y + up[1] * 0.050, z + 0.006, 0.0075)]), ball((x + up[0] * 0.058, y + up[1] * 0.058, z + 0.004), 0.0125), k=0.002), 90, w_trunk, 'metal', h=0.0026, smooth=22)
    bx, by = -0.060, 0.640 + 0.060 * 0.66 / 0.75
    O = [(-0.030, -0.026), (0.030, -0.026), (0.030, 0.026), (-0.030, 0.026)]
    F.add('strapBuckle', cut(plate(O, (bx, by, zc(bx, by) + 0.018), (0.75, -0.66, 0.0), (0.66, 0.75, 0), 0.0085, 0.004), plate(scaled(O, 0.60), (bx, by, zc(bx, by)), (0.75, -0.66, 0), (0.66, 0.75, 0), 0.06, 0.003), k=0.002), 90, w_trunk, 'metal', h=0.0028, smooth=22)
    # ── Arms: a dark sleeve over a pale one, leather pads, bracers and fingerless gloves ──
    short_sleeve(F, 'bottom', None, 260, 0.87)
    F.add('arm', U(cone((0.222, 0.725, 0), (0.234, 0.655, 0.002), 0.044, 0.050), cone((0.234, 0.670, 0.002), (0.228, 0.56, 0.002), 0.050, 0.040), k=0.02), 130, w_arm, 'top', h=0.005, mirror=True, smooth=11, plane=0.036, tone=lambda p, n: 1.25)
    pauldron(F, 0.96, 'leather', 'leather', tris=520, lames=1)
    gauntlets(F, 'leather', 330)
    hands(F, 'dark', 0.94, 680, left='fist')
    # ── Belt with a steel buckle, two pouches at his right, a sheathed knife at the left ──
    B = [(0.436, 0.166, 0.138, 0.130), (0.470, 0.162, 0.134, 0.127), (0.506, 0.162, 0.134, 0.127)]
    bf = belt(F, B, frame_buckle(F, 0.054, 0.048), 280)
    pouch(F, 0.138, form=bf, turn=38, y=0.448); pouch(F, 0.092, form=bf, turn=14, y=0.446, w=0.032)
    sx = -0.150
    F.add('sheath', plate([(-0.021, 0.0), (0.021, 0.0), (0.018, -0.130), (0.0, -0.165), (-0.018, -0.130)], (sx, 0.470, 0.086), (0.55, 0, 0.83), (0.18, 0.97, -0.16), 0.0125, 0.005), 100, w_waist, 'leather', h=0.0034, smooth=18)
    F.add('hilt', U(chain([(sx + 0.004, 0.478, 0.084, 0.0100), (sx + 0.018, 0.545, 0.072, 0.0090)]), block((sx + 0.004, 0.482, 0.084), (0.013, 0.008, 0.028), 0.004, rot=(0, -30, 0)), ball((sx + 0.020, 0.552, 0.071), 0.0155), k=0.002), 110, w_waist, 'metal', h=0.003, smooth=20)
    split_skirt(F, 0.93, 0.300)
    trousers(F, 'bottom', 280)
    knee_pads(F)
    boots(F, 'boot', 460)
    boot_cuffs(F, 'shin', 280)
    # ── Cape: rolled round the neck, closed with a gold stud, its hem torn ──
    cape(F, 'cape', 760, 560, 'cowl')
    q = F.pieces[-1]; q['f'] = where(q['f'], lambda P: 0.150 + 1.5 * tatters(P) - P[:, 1], k=0.002)
    F.add('brooch', plate([(0.024 * math.cos(math.pi / 3 * i), 0.024 * math.sin(math.pi / 3 * i)) for i in range(6)], (0, 0.772, touch(solid0, (0, 0.772, 0.4), (0, 0, -1))[2] + 0.012), (1, 0, 0), (0, 1, -0.30), 0.0110, 0.005), 50, bone('torso'), 'gold', h=0.003, smooth=22)
    return F

FIGURES.update({'look:trainerPyro': pyro, 'look:trainerAegis': aegis, 'look:sbMasterBeastcaller': beastcaller, 'look:sbMasterIronmonk': ironmonk, 'look:sfShadow': nettle})
HELD_FINE.update({'look:trainerPyro': 'staff', 'look:trainerAegis': ('sword', 'shield'), 'look:sbMasterBeastcaller': 'staff', 'look:sfShadow': ('knife', 'knife')})

# ─── Their low-poly versions: what each piece may cost (low.py) ─────────────

def low_budgets():
    head = dict(eye=(14, 80), iris=(12, 80), pupil=0, glint=4, lash=(14, 50), lid=(12, 80), brow=14, mouth=16)
    feet = dict(boot=66, sole=12)
    fists = dict(wristR=0, wristL=0, fist=130, fistL=130, handL=120)
    LOW['look:trainerPyro'] = {**head, **feet, **fists, **dict(head=(330, 75), hair=170, hood=210, hoodTrim='inlay', tunic=100, placket='inlay', mantle=84, mantleTrim='inlay',
        brooch=12, stone=6, sleeve=60, sleeveTrim='inlay', arm=14, buckle=34, belt=Tube(14, (0.04, 0.96)), skirt=180, skirtTrim='inlay', underskirt=22, underTrim='inlay', sash=14)}
    LOW['look:trainerAegis'] = {**head, **feet, **fists, **dict(head=(260, 75), helm=184, helmBand=30, nasal=12, earDisc=10, crest=40, shirt=0, plate=140, belly=56, plateTrim='inlay',
        gorget=26, sleeve=36, pad=66, padRim='inlay', padNeck='inlay', lame=16, bracer=Tube(8, (0.03, 0.97)), bracerRim=Tube(8, (0.05, 0.95)), belt=Tube(14, (0.04, 0.96)), buckle=44, boss=14,
        tasset=60, trousers=54, kneeRim=16, knee=12, cuff=Tube(8, (0.05, 0.95)), ankle=0, hood=70, drape=54, clasp=8)}
    LOW['look:sbMasterBeastcaller'] = {**head, **feet, **fists, **dict(head=(240, 75), beard=140, moustache=30, hood=260, wolfEar=12, hair=70, tunic=80, placket='inlay', strap='inlay', sleeve=30, sleeveTrim='inlay',
        arm=16, gauntlet=Tube(8, (0.03, 0.55, 0.72, 0.97)), furCuff=30, buckle=36, belt=Tube(14, (0.04, 0.96)), skirt=70, skirtTrim='inlay', trousers=40, furBoot=40, drape=76, furCollar=150, mane=40,
        claspR=10, claspL=10, cord=20, tooth=6)}
    LOW['look:sbMasterIronmonk'] = {**head, **fists, **dict(head=(320, 75), beard=140, moustache=26, chest=0, tunic=106, wing=20, lapelL=12, lapelR=18, nape=12, bead=8, arm=48, wrapArm=Tube(8, (0.03, 0.97)),
        sash=Tube(14, (0.04, 0.96)), knot=12, loop=8, skirt=80, skirtTrim='inlay', sashEnd=12, trousers=48, wrapLeg=Tube(8, (0.03, 0.97)), foot=44, sole=12, thong=12)}
    LOW['look:sfShadow'] = {**head, **feet, **fists, **dict(head=(280, 75), hair=160, hood=164, cowl=72, tunic=84, placket='inlay', strap='inlay', loopK=0, knife=14, strapBuckle=14, sleeve=30, arm=26,
        pad=52, padRim='inlay', padNeck='inlay', lame=16, gauntlet=Tube(8, (0.03, 0.72, 0.97)), belt=Tube(14, (0.04, 0.96)), buckle=30, pouch=14, flap=8, sheath=16, hilt=18, skirt=64, skirtTrim='inlay',
        trousers=50, kneeStrap=0, kneeRim=0, knee=20, cuff=26, brooch=8, drape=84)}
