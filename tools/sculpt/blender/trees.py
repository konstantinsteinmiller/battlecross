"""
The treants on their rig: a trunk with a face in it (torso), the crown on the head's bone, root feet, long clawed hands.
Roles: 'wood' bark, 'dark' its deep places, 'hair' leaves, 'gold' the elder's young leaves, 'beard' moss, 'glow'/'eyeGlow' light, 'ribbon' thorns.
"""
def bark(f, n=9, amp=0.009, seed=0.0, c=(0, 0), twist=1.4):
    """Bark: ridges running up a form, parting and closing again."""
    def g(P):
        a = np.arctan2(P[:, 0] - c[0], P[:, 2] - c[1]); y = P[:, 1]
        w = a * n / 2 + twist * y + 0.55 * np.sin(y * 9 + a * 2 + seed) + seed
        return amp * (np.abs(np.sin(w)) ** 0.55 - 0.72)
    return bent(f, g, amp)
def bark_tone(n=9, seed=0.0, c=(0, 0), twist=1.4, lo=0.72):
    def t(p, _n):
        a = math.atan2(p[0] - c[0], p[2] - c[1]); w = a * n / 2 + twist * p[1] + 0.55 * math.sin(p[1] * 9 + a * 2 + seed) + seed
        return lo + (1.06 - lo) * abs(math.sin(w)) ** 0.5
    return t
def leafy(c, r, step=0.062, n=11, deep=0.013, seed=0.0):
    """A ball of leaves: rows of pointed leaves lying over each other from the top down."""
    c = np.array(c, float); r3 = np.array(r if hasattr(r, '__len__') else (r, r, r), float); m = float(r3.mean())
    def row(P):
        q = (P - c) / r3; th = np.arccos(np.clip(q[:, 1] / np.maximum(np.linalg.norm(q, axis=1), 1e-6), -1, 1)); ph = np.arctan2(q[:, 0], q[:, 2]) + seed
        u = ph * n / (2 * np.pi) * 1.0; k = np.floor(th * m / step); return th * m / step - 0.62 * (np.abs(saw(u + 0.5 * (k % 2)) - 0.5) * 2) + 0.31
    f = bent(ball(tuple(c), tuple(r3)), lambda P: deep * (saw(row(P)) - 0.45), deep)
    return f, lambda p, _n: 0.80 + 0.26 * float(1 - saw(row(np.array([p])))[0]) + 0.16 * max(0.0, (p[1] - c[1]) / r3[1])
def twig(a, b, r, forks=(), bend=(0, 0, 0)):
    a, b = np.array(a, float), np.array(b, float); m = (a + b) / 2 + np.array(bend, float)
    return U(chain([(*a, r), (*m, r * 0.72), (*b, r * 0.12)], k=r * 0.4), *[chain([(*(a + (m - a) * 2 * t if t < 0.5 else m + (b - m) * (2 * t - 1)), r * 0.62), (*np.array(q, float), r * 0.10)]) for t, q in forks], k=r * 0.4)
def claw_hand(x, y, z, k=1.0, nail=0.0):
    """An open hand hanging down, its palm to the body: four fingers bent inwards, the thumb before them."""
    F_ = [block((x, y, z), (0.032 * k, 0.044 * k, 0.056 * k), 0.022 * k, taper=(0.92, 0.80))]
    for i, zz in enumerate((0.046, 0.016, -0.015, -0.044)):
        L = (0.92, 1.04, 1.0, 0.84)[i] * k; r = (0.0185, 0.0195, 0.0190, 0.0170)[i] * k
        F_.append(chain([(x + 0.004 * k, y - 0.030 * k, z + zz * k, r * 1.05), (x + 0.018 * k, y - 0.078 * L, z + zz * k * 1.22, r), (x + 0.004 * k, y - 0.122 * L, z + zz * k * 1.30, r * 0.80), (x - 0.022 * k, y - 0.156 * L, z + zz * k * 1.28, r * 0.24)], k=0.006 * k))
    F_.append(chain([(x - 0.004 * k, y + 0.012 * k, z + 0.044 * k, 0.020 * k), (x - 0.018 * k, y - 0.030 * k, z + 0.082 * k, 0.018 * k), (x - 0.034 * k, y - 0.082 * k, z + 0.082 * k, 0.005 * k)], k=0.006 * k))
    return U(*F_, k=0.008 * k)
def w_tleg(p):
    if p[1] > 0.24: return mix(bone('hips'), bone('legR'), smooth01(ramp(p[1], 0.42, 0.33)))
    if p[1] > 0.085: return mix(bone('legR'), bone('shinR'), smooth01(ramp(p[1], 0.21, 0.12)))
    return mix(bone('shinR'), bone('footR'), smooth01(ramp(p[1], 0.075, 0.035)))
def w_tarm(p):
    if p[1] > 0.62: return mix(bone('torso'), bone('armR'), ramp(p[0] + max(0.0, 0.80 - p[1]), 0.19, 0.41))
    if p[1] > 0.45: return mix(bone('armR'), bone('foreR'), smooth01(ramp(p[1], 0.62, 0.50)))
    return mix(bone('foreR'), bone('handR'), smooth01(ramp(p[1], 0.41, 0.35)))
w_crown = lambda p: mix(bone('torso'), bone('head'), smooth01(ramp(p[1], 0.86, 1.02)))

def tree_body(A, seed=0.0, roots=False, waist=1.0, n=10, amp=0.009):
    if roots: prof = [(0.270, 0.165, 0.150, 0.150), (0.340, 0.235, 0.205, 0.200), (0.470, 0.275, 0.245, 0.225), (0.640, 0.262, 0.228, 0.212), (0.800, 0.250, 0.205, 0.200), (0.900, 0.225, 0.185, 0.185), (1.060, 0.200, 0.170, 0.175)]
    else: prof = [(0.280, 0.335, 0.310, 0.300), (0.300, 0.342, 0.318, 0.308), (0.460, 0.300, 0.280, 0.270), (0.660, 0.275, 0.250, 0.245), (0.860, 0.258, 0.232, 0.232), (1.060, 0.235, 0.215, 0.215)]
    f = bark(turned(prof, 2.1, r=0.015), n, amp, seed)
    hw = lambda p: mix(bone('hips'), bone('torso'), smooth01(ramp(p[1], 0.26, 0.42)))
    arm = U(ball((0.315, 0.800, 0.0), (0.105, 0.100, 0.105)), cone((0.345, 0.790, 0), (0.372, 0.570, 0), 0.088, 0.066), cone((0.372, 0.570, 0), (0.362, 0.400, 0.004), 0.072, 0.056), k=0.03)
    arm = bark(arm, 7, 0.0065, seed + 1, (0.36, 0), 3.0)
    leg = U(cone((0.150, 0.400, 0), (0.160, 0.180, 0.004), 0.118, 0.092), cone((0.160, 0.200, 0.0), (0.160, 0.050, 0.010), 0.090, 0.098), k=0.03)
    if roots:
        for a, L in ((20, 0.225), (75, 0.200), (-40, 0.180), (140, 0.175), (-110, 0.120)):
            d = np.array([math.sin(math.radians(a)), 0, math.cos(math.radians(a))]); leg = U(leg, chain([(*(np.array([0.160, 0.120, 0.005]) + d * 0.045), 0.056), (*(np.array([0.160, 0.052, 0.005]) + d * 0.130), 0.044), (*(np.array([0.160, 0.016, 0.005]) + d * L), 0.018)], k=0.02), k=0.02)
    else:
        leg = U(leg, block((0.160, 0.040, 0.055), (0.098, 0.044, 0.120), 0.030, taper=(0.88, 0.86)), *[ball((0.160 + d, 0.028, 0.165), (0.029, 0.027, 0.034)) for d in (-0.062, 0, 0.062)], k=0.016)
    leg = ground(bark(leg, 7, 0.0065, seed + 2, (0.16, 0), 2.0))
    return f, arm, leg, hw
def tree_limbs(A, arm, leg, seed, lo=0.74):
    A('arm', arm, 860, 176, w_tarm, 'wood', 0.0066, mirror=True, smooth=15, plane=0.05, tone=bark_tone(7, seed + 1, (0.36, 0), 3.0, lo))
    A('hand', claw_hand(0.362, 0.350, 0.004, 1.34), 640, 156, 'handR', 'wood', 0.0050, mirror=True, smooth=16)
    A('leg', leg, 900, 184, w_tleg, 'wood', 0.0074, mirror=True, smooth=15, plane=0.055, tone=bark_tone(7, seed + 2, (0.16, 0), 2.0, lo))
def tree_face(A, f, y=0.0, eye='eyeGlow', teeth='up', w=1.0, brow='wood', mouth=True, hw=None, angry=1.0, nose=1.0):
    """Brows, eyes, a nose, a jagged mouth, cut into the trunk or standing out of it. Returns the trunk with the mouth cut."""
    fz = lambda x, yy: touch(f, (x, yy, 1.0), (0, 0, -1), 1.0)[2]
    ex, ey = 0.108 * w, 0.735 + y
    f = cut(f, *[ball((q * ex, ey, fz(ex, ey) + 0.020), (0.066, 0.042, 0.040)) for q in (1, -1)], k=0.010)
    if mouth:
        my = 0.555 + y; mz = fz(0, my)
        zig = lambda P: my + 0.020 - 1.6 * P[:, 0] ** 2 + 0.021 * (np.abs(saw(P[:, 0] / 0.066) - 0.5) * 4 - 1)
        f = cut(f, where(ball((0, my, mz), (0.150 * w, 0.090, 0.066)), lambda P: np.maximum(P[:, 1] - zig(P) - 0.004, zig(P) - 0.052 - P[:, 1])), k=0.004)
        A('mouthIn', ball((0, my - 0.012, mz - 0.050), (0.150 * w, 0.070, 0.030)), 60, 16, 'torso', 'dark', 0.0080, smooth=30)
    z = fz(ex, ey) - 0.006
    A('eye', ball((ex, ey, z), (0.047, 0.029, 0.024), rot=(0, 0, 14 * angry)), 100, 24, 'torso', eye, 0.0048, mirror=True, smooth=40, mat='glow')
    bz = fz(0.09, ey + 0.045)
    A('brow', U(chain([(0.022, ey + 0.012, fz(0.02, ey) + 0.010, 0.026), (0.104 * w, ey + 0.046 * (0.4 + 0.6 * angry), bz + 0.016, 0.031), (0.190 * w, ey + 0.084 * (0.4 + 0.6 * angry), fz(0.185 * w, ey + 0.05) + 0.002, 0.014)], k=0.012)), 150, 36, 'torso', brow, 0.0052, mirror=True, smooth=18)
    A('nose', U(cone((0, ey + 0.010, fz(0, ey) - 0.004), (0, ey - 0.090, fz(0, ey - 0.09) + 0.022 * nose), 0.021, 0.041 * nose), ball((0.030, ey - 0.095, fz(0, ey - 0.09) + 0.010), 0.025), ball((-0.030, ey - 0.095, fz(0, ey - 0.09) + 0.010), 0.025), k=0.012), 170, 40, 'torso', 'wood', 0.0054, smooth=18)
    return f
def crown(A, balls, role=lambda i: 'hair', low_=56, tris=460, under=None):
    for i, (c, r) in enumerate(balls):
        f, t = leafy(c, r, seed=i * 1.3); A(f'leaf{i}', f, tris, low_, w_crown, role(i), 0.0104, smooth=14, tone=t)

def treant_figure(char):
    F = Figure(char); A = maker(F); f, arm, leg, hw = tree_body(A, 0.0)
    f = tree_face(A, f)
    A('trunk', f, 2400, 500, hw, 'wood', 0.0088, smooth=15, plane=0.06, tone=bark_tone(10, 0.0)); tree_limbs(A, arm, leg, 0.0)
    crown(A, [((0, 1.090, 0.0), (0.330, 0.235, 0.300)), ((0.255, 1.225, -0.020), 0.215), ((-0.255, 1.225, -0.020), 0.215), ((0.0, 1.395, 0.040), (0.235, 0.225, 0.225)), ((0.0, 1.260, -0.215), 0.215), ((0.0, 1.215, 0.170), (0.205, 0.180, 0.150))], low_=62)
    s, t = leafy((0.350, 0.850, 0.0), (0.142, 0.135, 0.140), n=8, step=0.050, deep=0.010); A('shoulderLeaf', s, 420, 64, w_tarm, 'hair', 0.0084, mirror=True, smooth=15, tone=t)
    A('sprout', U(*[lock((0.350, 0.970, 0.0), tuple(np.array([0.350, 1.005, 0.0]) + np.array(d) * 0.045), tuple(np.array([0.350, 0.998, 0.0]) + np.array(d) * 0.115), 0.036, 0.008, (0, 1, 0), end=0.08) for d in ((1, 0, 0.3), (-0.5, 0, 0.9), (-0.4, 0, -0.9))]), 90, 24, 'armR', 'hair', 0.0052, mirror=True, smooth=22)
    A('stub', cone((0.420, 0.500, 0.0), (0.470, 0.525, 0.0), 0.022, 0.018), 40, 10, 'foreR', 'wood', 0.0054, mirror=True, smooth=22)
    A('stubLeaf', ball((0.485, 0.540, 0.0), 0.040), 90, 22, 'foreR', 'hair', 0.0066, mirror=True, smooth=22)
    A('vine', U(*[lock((x, 1.00, z), (x * 1.03, 0.94, z + 0.012), (x * 1.02, y, z + 0.004), 0.020, 0.010, (0, 0, 1), end=0.08) for x, y, z in ((0.170, 0.845, 0.205), (-0.150, 0.875, 0.225), (-0.215, 0.825, 0.150), (0.080, 0.905, 0.240))]), 120, 32, 'torso', 'hair', 0.0054, smooth=20)
    return F
def corrupt_figure(char):
    F = Figure(char); A = maker(F); f, arm, leg, hw = tree_body(A, 0.7, True, n=11, amp=0.011)
    f = tree_face(A, f, nose=1.1, y=0.03)
    A('trunk', f, 2300, 470, hw, 'wood', 0.0088, smooth=15, plane=0.06, tone=bark_tone(11, 0.7, lo=0.64)); tree_limbs(A, arm, leg, 0.7, 0.66)
    L = [[((x + dx, y, 1.0 * s), (0, 0, -s)) for dx, y in ((0, y0), (0.022, y0 - 0.055), (-0.004, y0 - 0.115), (0.018, y0 - 0.165))] for x, y0, s in ((0.150, 0.640, 1), (-0.170, 0.600, 1), (0.120, 0.990, 1), (-0.060, 0.930, -1), (0.090, 0.800, -1), (-0.140, 0.660, -1), (0.060, 0.560, -1))]
    A('crack', cracks(f, L, 0.0105, 0.0), 420, 110, hw, 'glow', 0.0056, smooth=26, mat='glow')
    A('legCrack', cracks(leg, [[((0.150 + dx, y, 1.0), (0, 0, -1)) for dx, y in ((0, 0.330), (0.020, 0.270), (0.0, 0.200), (0.016, 0.140))]], 0.0095, 0.0), 80, 20, w_tleg, 'glow', 0.0054, mirror=True, smooth=26, mat='glow')
    A('wart', U(ball((0.375, 0.850, 0.045), 0.058), ball((0.425, 0.790, 0.030), 0.034), ball((0.430, 0.545, 0.035), 0.044), ball((0.425, 0.485, 0.010), 0.026)), 300, 72, w_tarm, 'glow', 0.0064, mirror=True, smooth=30, mat='glow')
    A('twig', U(twig((0.335, 0.880, -0.04), (0.400, 1.050, -0.07), 0.022, ((0.5, (0.455, 0.990, -0.06)),)), twig((0.420, 0.520, -0.02), (0.510, 0.650, -0.04), 0.020, ((0.5, (0.530, 0.580, -0.02)),))), 180, 44, w_tarm, 'wood', 0.0054, mirror=True, smooth=20)
    A('bough', U(*[chain([(q * 0.100, 0.990, z, 0.070), (q * 0.190, 1.090, z * 1.2, 0.050), (q * 0.270, 1.180, z * 1.3, 0.030)], k=0.02) for q in (1, -1) for z in (0.06, -0.08)], chain([(0, 0.98, 0, 0.14), (0, 1.15, 0, 0.12)])), 460, 110, w_crown, 'wood', 0.0084, smooth=16)
    crown(A, [((0.075, 1.400, -0.010), (0.250, 0.195, 0.240)), ((-0.205, 1.330, 0.030), (0.205, 0.165, 0.200)), ((0.300, 1.250, 0.020), (0.190, 0.150, 0.185)), ((-0.335, 1.200, -0.030), (0.150, 0.125, 0.160)), ((0.040, 1.220, 0.190), (0.190, 0.140, 0.150)), ((0.030, 1.270, -0.230), (0.230, 0.170, 0.170))])
    return F
def elder_figure(char):
    F = Figure(char); A = maker(F); f, arm, leg, hw = tree_body(A, 1.9, True, n=11, amp=0.011)
    f = tree_face(A, f, y=0.055, brow='beard', mouth=False, nose=1.05)
    moss = lambda p, n: 'beard' if (math.sin(p[0] * 31 + 2) + math.sin(p[1] * 27) + math.sin(p[2] * 29 + 1)) > 1.55 and n[1] > -0.2 else 'wood'
    A('trunk', f, 2300, 470, hw, moss, 0.0088, smooth=15, plane=0.06, tone=bark_tone(11, 1.9, lo=0.66)); tree_limbs(A, arm, leg, 1.9, 0.68)
    fz = lambda x, y: touch(f, (x, y, 1.0), (0, 0, -1), 1.0)[2]; B = []
    for y0, xs, L in ((0.665, (-0.115, -0.06, 0.06, 0.115), 0.22), (0.630, (-0.150, -0.085, 0.0, 0.085, 0.150), 0.21), (0.560, (-0.105, -0.05, 0.05, 0.105), 0.21), (0.490, (-0.055, 0.0, 0.055), 0.19)):
        for x in xs:
            z = fz(x, y0); B.append((((x, y0, z - 0.008)), (x * 0.98, y0 - L * 0.45, z + 0.052), (x * 0.66, y0 - L, z + 0.030 + 0.02 * (0.15 - abs(x)) / 0.15), 0.054, 0.028, (x * 0.6, 0, 1)))
    A('moss', fur(B, k=0.005), 900, 190, 'torso', 'beard', 0.0072, smooth=16, tone=lambda p, n: 0.78 + 0.32 * max(0.0, n[2]) ** 3)
    A('lip', chain([(-0.055, 0.640, fz(0.055, 0.640) + 0.018, 0.012), (0, 0.650, fz(0, 0.650) + 0.032, 0.015), (0.055, 0.640, fz(0.055, 0.640) + 0.018, 0.012)]), 70, 20, 'torso', 'dark', 0.0050, smooth=24)
    A('shelf', U(*[cut(ball((-0.405, 0.905 - 0.062 * i, 0.010), (0.112 - 0.010 * i, 0.028, 0.096)), block((-0.405, 0.875 - 0.062 * i, 0.010), (0.2, 0.020, 0.2), 0.004)) for i in range(4)]), 380, 92, 'armL', 'gold', 0.0062, smooth=20, tone=lambda p, n: 0.72 if n[1] < -0.5 else 0.98)
    A('twig', U(twig((-0.330, 0.870, -0.04), (-0.440, 1.060, -0.08), 0.022, ((0.5, (-0.480, 0.990, -0.06)),))), 90, 22, 'armL', 'wood', 0.0054, smooth=20)
    A('twigR', U(twig((0.330, 0.870, -0.03), (0.440, 1.060, -0.05), 0.024, ((0.5, (0.490, 0.990, -0.04)),)), twig((0.340, 0.860, 0.04), (0.450, 0.930, 0.07), 0.020)), 130, 32, 'armR', 'wood', 0.0054, smooth=20)
    A('bough', U(*[chain([(q * 0.100, 0.990, z, 0.070), (q * 0.190, 1.090, z * 1.2, 0.050), (q * 0.270, 1.180, z * 1.3, 0.030)], k=0.02) for q in (1, -1) for z in (0.06, -0.08)], chain([(0, 0.98, 0, 0.14), (0, 1.15, 0, 0.12)])), 460, 100, w_crown, 'wood', 0.0084, smooth=16)
    crown(A, [((0.200, 1.330, 0.050), (0.195, 0.145, 0.190)), ((-0.200, 1.340, 0.030), (0.200, 0.150, 0.190)), ((0.330, 1.225, -0.010), (0.165, 0.125, 0.175)), ((-0.330, 1.225, 0.0), (0.170, 0.125, 0.180)), ((0.0, 1.240, 0.190), (0.185, 0.125, 0.140)), ((0.0, 1.290, -0.220), (0.250, 0.165, 0.170)), ((0.0, 1.450, -0.010), (0.195, 0.135, 0.190))], lambda i: 'headTrim' if i == 6 else 'hair', low_=52, tris=420)
    A('antler', twig((0.170, 1.330, -0.050), (0.330, 1.600, -0.060), 0.032, ((0.45, (0.230, 1.620, -0.05)), (0.6, (0.420, 1.480, -0.05)))), 190, 44, 'head', 'wood', 0.0062, mirror=True, smooth=18)
    return F
def thorn_figure(char):
    F = Figure(char); A = maker(F); f, arm, leg, hw = tree_body(A, 3.1, amp=0.010)
    f = tree_face(A, f, w=1.10, nose=1.1)
    A('trunk', f, 2200, 440, hw, 'wood', 0.0088, smooth=15, plane=0.06, tone=bark_tone(10, 3.1, lo=0.70)); tree_limbs(A, arm, leg, 3.1, 0.72)
    # Bramble vines round the trunk, thorns on them.
    V, Th = [], []
    for y0, y1, a0, a1 in ((0.420, 0.520, -2.6, 1.0), (0.520, 0.400, 0.6, 4.0), (0.960, 0.560, 2.2, 4.4), (0.640, 0.930, 2.0, 4.0)):
        q = []
        for i in range(11):
            s = i / 10; a = a0 + (a1 - a0) * s; d = np.array([math.sin(a), 0, math.cos(a)]); y = y0 + (y1 - y0) * s + 0.014 * math.sin(i * 1.9)
            p = np.array(touch(f, (d[0], y, d[2]), tuple(-d), 1.0)); q.append((*(p + d * 0.006), 0.0165))
            if i % 3 == 1: Th.append(spike(p + d * 0.010, p + d * 0.085 + np.array([0, 0.018 * (-1) ** i, 0]), 0.019))
        V.append(chain(q))
    A('vine', U(*V), 760, 190, hw, 'leather', 0.0066, smooth=18); A('thorn', U(*Th), 240, 60, hw, 'ribbon', 0.0052, smooth=22)
    def spiky(c, r, n, L, sd):
        i = np.arange(n) + 0.5; ph = np.arccos(1 - 2 * i / n); th = math.pi * (1 + 5 ** 0.5) * i + sd; c = np.array(c, float)
        return U(*[spike(c + d * r * 0.86, c + d * (r + L), r * 0.22) for d in np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1) if d[0] > -0.35])
    A('burr', boulder((0.375, 0.850, 0.0), 0.120, 31, 30, None, 0.92), 220, 52, w_tarm, 'hair', 0.0080, mirror=True, smooth=10)
    A('burrThorn', spiky((0.375, 0.850, 0.0), 0.120, 10, 0.100, 1.0), 170, 42, w_tarm, 'ribbon', 0.0056, mirror=True, smooth=22)
    A('burrB', boulder((0.455, 0.560, 0.0), 0.058, 33, 24, None, 0.92), 90, 24, 'foreR', 'hair', 0.0066, mirror=True, smooth=10)
    A('strap', hoop((0.366, 0.475, 0.002), (0, 1, 0), 0.066, 0.012, 2.4), 200, 48, 'foreR', 'leather', 0.0058, mirror=True, smooth=22)
    for i, (c, r) in enumerate((((0.0, 1.090, 0.040), (0.260, 0.180, 0.235)), ((0.235, 1.265, 0.0), 0.200), ((-0.235, 1.255, 0.0), 0.205), ((0.0, 1.435, 0.0), 0.200), ((-0.060, 1.215, 0.185), 0.185), ((0.180, 1.165, 0.170), 0.150), ((0.0, 1.270, -0.210), 0.200))): A(f'berry{i}', boulder(c, r, 41 + i, 34, None, 0.93), 340, 58, w_crown, 'hair', 0.0098, smooth=9, tone=lambda p, n, c=c, r=np.max(r): 0.88 + 0.20 * (p[1] - c[1]) / r)
    A('branch', U(twig((0.180, 0.960, 0.110), (0.440, 1.330, 0.100), 0.036, ((0.45, (0.320, 1.330, 0.13)), (0.65, (0.480, 1.200, 0.10)))), twig((-0.170, 0.960, 0.110), (-0.390, 1.240, 0.120), 0.032, ((0.5, (-0.420, 1.110, 0.12)),)), twig((0.10, 1.380, -0.02), (0.210, 1.640, -0.02), 0.024, ((0.5, (0.105, 1.620, 0.0)),)), twig((-0.10, 1.380, -0.02), (-0.200, 1.620, -0.03), 0.022, ((0.5, (-0.105, 1.600, 0.0)),))), 420, 100, w_crown, 'wood', 0.0064, smooth=18)
    return F
for _c, _m in (('treant', treant_figure), ('corruptedTreant', corrupt_figure), ('elderTreant', elder_figure), ('thornfather', thorn_figure)): creature('enemy:' + _c, 'trees.py', _m, 15000 if _c == 'thornfather' else 10000)
