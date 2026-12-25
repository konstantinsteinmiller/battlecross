"""
The dogs: the stray that follows the hero (its own rig), and three that are the wolf's sculpt (beasts.py) with what makes them monsters:
the hellhound's fire and chain, the howler's ice, the void stalker's crystals. The frost hellhound is the hellhound in other colours.
"""
def dog_figure(char):
    F = Figure(char); A = maker(F); H = bone('head')
    w_dog = lambda p: mix(bone('body'), H, smooth01(ramp(p[2] + 0.55 * (p[1] - 0.72), 0.30, 0.40)))
    trunk = U(ball((0, 0.590, 0.165), (0.150, 0.188, 0.200)), cone((0, 0.600, 0.08), (0, 0.618, -0.24), 0.140, 0.128), ball((0, 0.605, -0.265), (0.140, 0.158, 0.155)), k=0.07)
    trunk = U(trunk, cone((0, 0.670, 0.225), (0, 0.815, 0.370), 0.132, 0.104), k=0.06)
    for q in (1, -1): trunk = U(trunk, ball((q * 0.092, 0.560, 0.190), (0.068, 0.135, 0.095)), ball((q * 0.092, 0.560, -0.250), (0.070, 0.140, 0.105)), k=0.035)
    A('trunk', trunk, 2300, 560, w_dog, lambda p, n: 'trim' if p[2] > 0.10 and abs(p[0]) < 0.062 + 0.02 * math.sin(p[1] * 50) and n[2] > 0.15 and p[1] < 0.80 else 'top', 0.0066, smooth=15, plane=0.070, tone=lambda p, n: 0.84 + 0.20 * ramp(p[1], 0.42, 0.66))
    bib = [((x, y, touch(trunk, (x, y, 0.9), (0, 0, -1), 0.9)[2] - 0.012), (x * 1.05, y - 0.045, touch(trunk, (x, y - 0.045, 0.9), (0, 0, -1), 0.9)[2] + 0.016), (x * 0.8, y - 0.100, touch(trunk, (x * 0.8, y - 0.100, 0.9), (0, 0, -1), 0.9)[2] + 0.010), 0.036, 0.018, (x * 3, 0, 1)) for y, xs in ((0.690, (-0.05, 0, 0.05)), (0.630, (-0.064, -0.02, 0.024, 0.066)), (0.565, (-0.03, 0.03))) for x in xs]
    A('bib', fur(bib, k=0.006), 330, 80, w_dog, 'trim', 0.0058, smooth=16)
    A('collar', hoop((0, 0.742, 0.292), (0, 0.66, 0.75), (0.128, 0.126), 0.0135, flat=1.7), 260, 84, 'body', 'ribbon', 0.0052, smooth=24)
    A('tag', ball((0, 0.655, 0.402), (0.021, 0.023, 0.010)), 50, 16, 'body', 'gold', 0.0036, smooth=30)
    # ── The head: a round skull, a blunt friendly muzzle, a white blaze between the eyes ──
    skull = U(ball((0, 0.872, 0.450), (0.126, 0.116, 0.126)), ball((0, 0.838, 0.500), (0.112, 0.080, 0.095)), k=0.03)
    muz = U(cone((0, 0.838, 0.550), (0, 0.824, 0.655), 0.076, 0.060), block((0, 0.800, 0.625), (0.059, 0.032, 0.062), 0.024, taper=(0.9, 1)), k=0.025)
    skull = U(skull, muz, k=0.035)
    for q in (1, -1): skull = U(skull, ball((q * 0.052, 0.925, 0.530), (0.036, 0.016, 0.026)), k=0.018)
    line = lambda P: P[:, 1] - 0.790 - 0.10 * np.abs(P[:, 0]) - 0.35 * np.maximum(0.630 - P[:, 2], 0)
    skull = cut(skull, where(ball((0, 0.76, 0.68), (0.1, 0.1, 0.10)), lambda P: np.abs(line(P)) - 0.0050), k=0.003)
    white = lambda p, n: 'trim' if (p[2] > 0.560 and p[1] < 0.862) or (abs(p[0]) < 0.018 + 0.10 * max(0.0, p[2] - 0.52) and p[2] > 0.46) else 'top'
    A('head', skull, 1500, (400, 40), H, white, 0.0050, smooth=15, plane=0.042)
    A('nose', U(ball((0, 0.858, 0.705), (0.034, 0.024, 0.024)), ball((0, 0.840, 0.703), (0.014, 0.018, 0.016)), k=0.01), 130, 28, H, 'leather', 0.0038, smooth=24)
    A('tongue', ball((0, 0.7885, 0.660), (0.021, 0.0075, 0.038)), 40, 12, H, 'fixed', 0.0036, col=TONGUE_F, smooth=30)
    small_eye(F, skull, 0.058, 0.888, (0.34, 0.12, 0.93), 0.0205, 'iris', glint=0.34); LOW[char].update(rim=14, eye=20, glint=4)
    for q in (1,):
        e = plate([(-0.046, 0.012), (0.034, 0.024), (0.060, -0.050), (0.056, -0.165), (0.012, -0.232), (-0.040, -0.180), (-0.050, -0.070)], (0.137, 0.925, 0.440), (-0.12, 0.0, 0.99), (0.16, 0.985, 0.02), 0.0150, 0.008, dish=lambda uv: 0.028 * np.clip(-uv[:, 1] / 0.2, 0, 1) ** 2 - 0.02 * np.clip(uv[:, 1] + 0.02, 0, 1))
        A('ear', U(e, ball((0.106, 0.932, 0.440), (0.038, 0.020, 0.046)), k=0.02), 240, 56, H, 'bottom', 0.0050, mirror=True, smooth=18, plane=0.040)
    # ── Legs, white in their socks ──
    sock = lambda p, n: 'trim' if p[1] < 0.115 + 0.012 * math.sin(p[2] * 90) else 'top'
    pf, cf = paw(0.128, 0.250, 0.84)
    fl = U(cone((0.098, 0.560, 0.200), (0.122, 0.330, 0.200), 0.070, 0.050), cone((0.122, 0.330, 0.200), (0.128, 0.060, 0.222), 0.050, 0.042), k=0.03)
    A('legF', U(fl, pf, k=0.016), 520, 118, w_limb('legFR', 0.56, 0.44), sock, 0.0052, mirror=True, smooth=14, plane=0.045)
    pb, cb = paw(0.130, -0.232, 0.84)
    bl = U(ball((0.104, 0.500, -0.255), (0.070, 0.135, 0.104), rot=(-10, 0, 0)), cone((0.118, 0.400, -0.225), (0.128, 0.250, -0.270), 0.058, 0.042), cone((0.128, 0.250, -0.270), (0.130, 0.060, -0.248), 0.041, 0.040), k=0.03)
    A('legB', U(bl, pb, k=0.016), 560, 128, w_limb('legBR', 0.56, 0.44), sock, 0.0052, mirror=True, smooth=14, plane=0.045)
    # ── The tail, up and curling, its end white ──
    line_ = [(0, 0.690, -0.350, 0.042), (0, 0.752, -0.455, 0.050), (0, 0.840, -0.550, 0.052), (0, 0.930, -0.610, 0.040), (0, 1.000, -0.640, 0.012)]
    T = [((0, y, z), (0, y + 0.02, z - 0.060), (0, y - 0.01, z - 0.110), 0.040, 0.022, (0, 0.6, -1)) for y, z in ((0.770, -0.480), (0.850, -0.560))]
    A('tail', U(chain(line_, k=0.03), fur(T, k=0.006), k=0.008), 420, 88, lambda p: mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.34, 0.41))), lambda p, n: 'trim' if p[1] > 0.885 else 'top', 0.0056, smooth=15, plane=0.04)
    return F
creature('minion:strayDog', 'hounds.py', dog_figure)

def from_wolf(char, drop=(), roles={}):
    """The wolf's sculpt under another name, some pieces gone, some in another role; and the maker for what is added."""
    F = wolf_figure(char); F.pieces = [q for q in F.pieces if q['name'] not in drop]
    for q in F.pieces: q['role'] = roles.get(q['name'], q['role'])
    A = maker(F); LOW[char].update({k: v for k, v in LOW['enemy:wolf'].items() if k not in drop})
    LOW[char]['mane'] = 400
    trunk = next(q['f'] for q in F.pieces if q['name'] == 'trunk')
    return F, A, trunk
NECK_AT, NECK_D = np.array([0, 0.560, 0.180]), unit_((0, 0.185, 0.230))
def flames(pts, k=0.006):
    """Tongues of fire: (foot, tip, width), each with a smaller one at its side."""
    R = []
    for a, b, w in pts:
        a, b = np.array(a, float), np.array(b, float); m = a + (b - a) * 0.45 + np.array([0, 0.25, 0.0]) * np.linalg.norm(b - a)
        R.append(lock(a, m, b, w, w * 0.62, (1, 0.1, 0), end=0.05))
        s = 1 if len(R) % 2 else -1; R.append(lock(a + (s * w * 0.6, 0, 0), m * 0.55 + a * 0.45 + (s * w * 1.5, 0, 0), a + (b - a) * 0.62 + (s * w * 1.5, 0, 0), w * 0.6, w * 0.4, (1, 0.1, 0), end=0.05))
    return U(*R, k=k)
def hellhound_figure(char):
    F, A, trunk = from_wolf(char, drop=('tail', 'tailTip', 'crown'))
    F.pieces = [q for q in F.pieces if q['name'] not in ('tail', 'tailTip', 'crown')]
    H = bone('head')
    fire = lambda y0, y1: (lambda p, n: 'eyeGlow' if p[1] > y0 + (y1 - y0) * 0.62 else 'glow')
    top = lambda z: touch(trunk, (0, 1.4, z), (0, -1, 0), 1.4)[1]
    A('fireHead', flames([((0, 0.856, 0.480), (0, 0.985, 0.350), 0.032), ((0, 0.858, 0.405), (0, 0.990, 0.270), 0.036)]), 200, 44, H, fire(0.86, 0.99), 0.0056, smooth=22, mat='glow')
    A('fireMane', flames([((0, 0.862, 0.330), (0, 1.000, 0.190), 0.046), ((0, 0.830, 0.235), (0, 0.965, 0.085), 0.050), ((0, 0.785, 0.130), (0, 0.905, -0.010), 0.046)]), 330, 72, w_beast, fire(0.83, 0.98), 0.0066, smooth=22, mat='glow')
    A('fireBack', flames([((0, top(z) - 0.015, z), (0, top(z) + 0.095, z - 0.110), 0.036) for z in (0.02, -0.10, -0.22, -0.33)]), 330, 70, 'body', fire(0.70, 0.80), 0.0064, smooth=22, mat='glow')
    A('tail', U(chain([(0, 0.625, -0.400, 0.050), (0, 0.680, -0.490, 0.046), (0, 0.720, -0.560, 0.036)], k=0.03)), 160, 40, lambda p: mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.38, 0.45))), 'top', 0.0062, smooth=16)
    A('fireTail', flames([((0, 0.700, -0.520), (0, 0.905, -0.720), 0.052), ((0, 0.700, -0.550), (0, 0.760, -0.800), 0.046), ((0.02, 0.715, -0.540), (0.055, 0.850, -0.660), 0.036), ((-0.02, 0.715, -0.540), (-0.055, 0.830, -0.680), 0.036)]), 340, 80, 'tail', lambda p, n: 'eyeGlow' if p[2] < -0.655 else 'glow', 0.0064, smooth=22, mat='glow')
    side = lambda y, z: ((0.6, y, z), (-1, 0, 0))
    A('crack', cracks(trunk, [[side(0.660, -0.060), side(0.610, -0.100), side(0.560, -0.075), side(0.500, -0.120)], [side(0.610, -0.100), side(0.590, -0.170), side(0.520, -0.200)], [side(0.640, -0.300), side(0.580, -0.270), side(0.530, -0.310)]], 0.0070), 150, 40, 'body', 'glow', 0.0036, mirror=True, smooth=30, mat='glow')
    # ── The iron: a spiked collar and a broken chain ──
    c = NECK_AT + NECK_D * 0.215; up = np.array([0, NECK_D[2], -NECK_D[1]])
    A('iron', hoop(c, NECK_D, (0.196, 0.190), 0.0165, flat=1.7), 300, 84, w_beast, 'dark', 0.0066, smooth=24)
    A('stud', U(*[spike(c + (np.array([math.cos(a), 0, 0]) * 0.196 + up * math.sin(a) * 0.190), c + (np.array([math.cos(a), 0, 0]) * 0.262 + up * math.sin(a) * 0.256), 0.020) for a in np.radians(np.arange(-60, 300, 40))]), 260, 72, w_beast, 'metal', 0.0048, smooth=26)
    lo = c - up * 0.200
    A('chain', U(*[hoop(lo + np.array([0, -0.026 - 0.040 * i, 0.012]), (1, 0, 0.2) if i % 2 else (0.2, 0, 1), (0.016, 0.026), 0.0066) for i in range(4)]), 260, 64, 'body', 'metal', 0.0036, smooth=26)
    return F
creature('enemy:hellhound', ('hounds.py', 'beasts.py'), hellhound_figure)

def howler_figure(char):
    F, A, trunk = from_wolf(char); up = np.array([0, NECK_D[2], -NECK_D[1]])
    S = []
    for s, R, n, ln in ((0.20, 0.158, 9, 0.165), (0.10, 0.172, 8, 0.150)):
        for i in range(n):
            a = math.pi * 2 * (i + 0.5 * (n % 2)) / n + math.pi / 2
            if math.sin(a) < -0.45: continue
            o = np.array([math.cos(a), 0, 0]) + up * math.sin(a); b = NECK_AT + NECK_D * s + o * R
            S.append(spike(b - o * 0.02, b + unit_(o - NECK_D * 0.55) * ln, 0.030))
    A('iceNeck', U(*S), 520, 118, w_beast, 'metal', 0.0066, smooth=20)
    A('iceBack', row_of(trunk, [(0, 1.4, z) for z in (0.03, -0.07, -0.17, -0.27)], (0, -1, 0), (0.150, 0.175, 0.150, 0.110), (0.030, 0.034, 0.030, 0.026), (0, 0, -0.45), 0.02), 240, 48, 'body', 'metal', 0.0060, smooth=20)
    A('iceSide', U(*[row_of(trunk, [(q * 0.075, 1.4, z) for z in (-0.02, -0.12, -0.22)], (0, -1, 0), 0.085, 0.022, (q * 0.6, 0, -0.45), 0.02) for q in (1, -1)]), 240, 48, 'body', 'metal', 0.0054, smooth=20)
    return F
creature('enemy:frostHowler', ('hounds.py', 'beasts.py'), howler_figure, 15000, grad=(0.84, 1.08))

def stalker_figure(char):
    F, A, trunk = from_wolf(char, drop=('tail', 'tailTip', 'crown'))
    A('shardBack', row_of(trunk, [(0, 1.4, z) for z in (0.13, 0.03, -0.07, -0.17, -0.27)], (0, -1, 0), (0.200, 0.215, 0.195, 0.165, 0.120), (0.034, 0.036, 0.034, 0.030, 0.026), (0, 0, -0.55), 0.045), 300, 60, 'body', lambda p, n: 'glow' if n[0] > 0 else 'eyeGlow', 0.0062, smooth=18, mat='glow')
    A('shardNeck', U(*[spike((0, 0.850, 0.340), (0, 1.020, 0.220), 0.034), spike((0, 0.872, 0.440), (0, 1.000, 0.355), 0.027)]), 120, 24, w_beast, lambda p, n: 'glow' if n[0] > 0 else 'eyeGlow', 0.0058, smooth=18, mat='glow')
    A('tail', chain([(0, 0.620, -0.400, 0.046), (0, 0.690, -0.540, 0.036), (0, 0.765, -0.680, 0.024)], k=0.02), 220, 56, lambda p: mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.38, 0.45))), 'top', 0.0054, smooth=16)
    A('shardTail', shard((0, 0.755, -0.655), (0, 0.860, -0.880), 0.046), 80, 20, 'tail', lambda p, n: 'glow' if n[1] > 0 else 'eyeGlow', 0.0054, smooth=18, mat='glow')
    return F
creature('enemy:voidStalker', ('hounds.py', 'beasts.py'), stalker_figure)
