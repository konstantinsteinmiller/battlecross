"""The spiders on theirs (body, head, three pairs of legs): the cave spider, and the brood mother with her crest, her barbs and her eggs."""
def spider_figure(char):
    F = Figure(char); A = maker(F); H = 'head'; mother = char.endswith('broodMother'); K = 1.12 if mother else 1.0
    ab = boulder((0, 0.445 + (0.030 if mother else 0), -0.360), (0.285 * K, 0.265 * K, 0.300 * (1.06 if mother else 1.0)), 7, 40, None, 0.93)
    ab = U(ab, cone((0, 0.400, -0.06), (0, 0.410, -0.16), 0.100, 0.120), k=0.05)
    A('abdomen', ab, 1500, 330, 'body', (lambda p, n: 'ribbon' if n[1] > 0.55 and abs(p[0]) < 0.12 - 0.10 * abs((p[2] + 0.36) / 0.3) + 0.02 * math.sin(p[2] * 60) else 'top') if mother else (lambda p, n: 'trim' if n[1] > 0.72 and abs(p[0]) < 0.085 and abs(p[2] + 0.36) < 0.20 else 'top'), 0.0084, smooth=14, plane=0.075, tone=lambda p, n: 0.84 + 0.20 * ramp(p[1], 0.22, 0.58))
    th = U(ball((0, 0.370, 0.040), (0.165, 0.125, 0.180)), ball((0, 0.385, 0.130), (0.130, 0.105, 0.110)), k=0.04)
    A('thorax', groove(th, [(0, 1.0, 0.18), (0, 1.0, -0.06)], 0.006, (0, -1, 0)), 640, 130, 'body', 'top', 0.0072, smooth=15, plane=0.055)
    hd = U(ball((0, 0.385, 0.285), (0.128, 0.110, 0.125)), ball((0, 0.350, 0.345), (0.095, 0.070, 0.075)), k=0.03)
    for q in (1, -1): hd = U(hd, ball((q * 0.055, 0.455, 0.340), (0.050, 0.020, 0.040), rot=(16, 0, -16 * q)), k=0.014)
    A('head', hd, 640, (130, 40), H, 'top', 0.0060, smooth=15, plane=0.042)
    E = [(0.034, 0.418, 0.0265), (0.080, 0.436, 0.0165), (0.034, 0.466, 0.0135), (0.088, 0.396, 0.0135)]
    A('eye', U(*[ball((x, y, touch(hd, (x, y, 1), (0, 0, -1), 1)[2] - r * 0.15), r) for x, y, r in E]), 200, 60, H, 'eyeGlow', 0.0046, mirror=True, smooth=40, mat='flat')
    A('glint', U(*[ball((x + r * 0.25, y + r * 0.45, touch(hd, (x, y, 1), (0, 0, -1), 1)[2] + r * 0.66), r * 0.26) for x, y, r in E[:2]]), 24, 8, H, 'fixed', 0.0022, col=(1, 1, 1), mirror=True, smooth=60, mat='flat')
    A('jaw', chain([(0.040, 0.330, 0.375, 0.034), (0.046, 0.280, 0.405, 0.030), (0.040, 0.245, 0.405, 0.022)], k=0.012), 150, 34, H, 'bottom', 0.0050, mirror=True, smooth=18)
    A('fang', lock((0.040, 0.258, 0.408), (0.040, 0.215, 0.420), (0.026, 0.150, 0.402), 0.0175, 0.0160, (0, 0, 1), end=0.05), 48, 12, H, 'metal', 0.0038, mirror=True, smooth=26)
    A('palp', chain([(0.088, 0.330, 0.345, 0.022), (0.125, 0.290, 0.400, 0.020), (0.118, 0.225, 0.430, 0.016), (0.095, 0.180, 0.432, 0.007)], k=0.008), 150, 34, H, 'bottom', 0.0048, mirror=True, smooth=18)
    # ── Legs of three links with a knob at every joint, their last one a spear ──
    out = 1.07 if mother else 1.0
    for i, (z0, kx, kz, fx, fz) in enumerate(((0.100, 0.380, 0.190, 0.590 * out, 0.330), (-0.050, 0.410, -0.055, 0.650 * out, -0.055), (-0.200, 0.380, -0.290, 0.590 * out, -0.430))):
        w = f'legR{i}'; a, k_, m, f = np.array([0.120, 0.375, z0]), np.array([kx, 0.600, kz]), np.array([(kx + fx) / 2 + 0.045, 0.330, (kz + fz) / 2]), np.array([fx, 0.002, fz])
        L = U(cone(a, k_, 0.044, 0.036), ball(k_, 0.043), cone(k_, m, 0.038, 0.030), ball(m, 0.034), cone(m, f + (0, 0.004, 0), 0.030, 0.006), k=0.010)
        A(f'leg{i}', L, 440, 104, w, lambda p, n, k_=k_, m=m: 'bottom' if p[1] < 0.115 or np.linalg.norm(np.array(p) - k_) < 0.047 or np.linalg.norm(np.array(p) - m) < 0.038 else 'top', 0.0058, mirror=True, smooth=16, plane=0.04)
        if mother:
            d = unit_(m - k_); o = unit_(np.cross(d, np.cross((0, 1, 0), d)))
            A(f'barb{i}', U(spike(k_ + (0, 0.030, 0), k_ + (0.030, 0.095, 0), 0.020), *[spike(k_ + (m - k_) * s + o * 0.024, k_ + (m - k_) * (s + 0.10) + o * 0.070, 0.014) for s in (0.35, 0.70)]), 110, 30, w, 'bottom', 0.0044, mirror=True, smooth=22)
            A(f'wrap{i}', hoop(a + (k_ - a) * 0.55, k_ - a, 0.040, 0.0125, 1.8), 130, 36, w, 'leather', 0.0048, mirror=True, smooth=22)
    if mother:
        A('crest', row_of(ab, [(0, 1.6, z) for z in (-0.16, -0.27, -0.38, -0.49, -0.58)], (0, -1, 0), (0.070, 0.105, 0.125, 0.105, 0.070), (0.030, 0.036, 0.040, 0.036, 0.030), (0, 0, -0.45), 0.014), 260, 60, 'body', 'ribbon', 0.0062, smooth=20)
        g = np.random.RandomState(8); A('egg', U(*[ball((0.33 * 0.72 * math.cos(a) * 0.8, 0.214 + 0.014 * (i % 2), -0.40 + 0.215 * math.sin(a)), (0.056, 0.050, 0.056)) for i, a in enumerate(np.arange(9) * 2 * math.pi / 9)]), 420, 104, 'body', 'gold', 0.0072, smooth=24)
        A('spinneret', spike((0, 0.330, -0.640), (0, 0.265, -0.715), 0.038), 50, 12, 'body', 'bottom', 0.0052, smooth=20)
    else: A('spinneret', U(*[spike((x, 0.360, -0.630), (x * 1.4, 0.330, -0.700), 0.020) for x in (-0.022, 0.022)]), 60, 16, 'body', 'bottom', 0.0046, smooth=20)
    return F
def mother_figure(char):
    """The brood mother (second pass, 2026-12-29, after her sheet): an abdomen of armour plates round a glowing hollow, a plated thorax, a browed
    head, and legs of angular links with a leather joint, a cap and barbs."""
    F = Figure(char); A = maker(F); H = 'head'
    # ── Abdomen: stone-like plates, seams between them, a hollow on top that glows and runs down the seams ──
    C = np.array((0, 0.475, -0.360)); D = np.array((0.319, 0.297, 0.318)); top = np.array((0, 0.800, -0.375))
    base = U(boulder(C, D * 1.02, 17, 64, None, 0.925), cone((0, 0.405, -0.06), (0, 0.420, -0.17), 0.100, 0.140), k=0.03)
    gap = plates_gap(base, 34, 0.0085, 4)
    bowl = ball(top + (0, 0.012, 0), (0.126, 0.066, 0.170))
    def seam(P): P = np.atleast_2d(np.asarray(P, float)); return np.maximum(gap(P), P[:, 2] + 0.115)
    ab = cut(bent(base, lambda P: -0.0085 * np.clip(0.5 - seam(P) / 0.010, 0, 1)), bowl, k=0.016)
    def near(p): q = (np.array(p) - top) / (0.165, 0.30, 0.215); return float(np.linalg.norm(q))
    def ab_role(p, n):
        d = near(p)
        if d < 0.86: return 'ribbon'
        return 'ribbon' if d < 1.42 and gap(p)[0] < 0.004 else 'top'
    def ab_tone(p, n):
        d = near(p)
        if d < 0.86: return 1.55 - 0.75 * d
        if d < 1.42 and gap(p)[0] < 0.004: return 1.25 - 0.45 * (d - 0.86)
        return (0.74 + 0.36 * ramp(p[1], 0.20, 0.62)) * (0.72 if gap(p)[0] < 0.0015 else 1.0)
    A('abdomen', ab, 3400, 470, 'body', ab_role, 0.0072, smooth=13, plane=0.050, tone=ab_tone)
    # The horns stand on the hollow's rim, leaning in over it; smaller ones down her back and flanks.
    ring = []
    for a, tall, r in ((90, 0.150, 0.043), (32, 0.105, 0.034), (148, 0.105, 0.034), (-32, 0.110, 0.035), (212, 0.110, 0.035), (-90, 0.150, 0.043)):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); foot = np.array(touch(ab, (0.146 * c, 1.0, -0.375 + 0.192 * s), (0, -1, 0), 0.8))
        ring.append(spike(foot - (0, 0.018, 0), foot + (0.030 * c, tall * 0.92, 0.036 * s - 0.022), r, bend=(0.010 * c, 0, 0.012 * s)))
    A('crest', U(*ring), 420, 84, 'body', lambda p, n: 'ribbon', 0.0058, smooth=18, tone=lambda p, n: 0.62 + 0.62 * ramp(p[1], 0.86, 0.70))
    small = []
    for x, y, z in ((0.215, 0.80, -0.20), (0.245, 0.80, -0.48), (0.135, 0.80, -0.60)):
        d = unit_(np.array((x, y, z)) - C); q = np.array(touch(ab, C + d * 0.6, -d, 0.6)); small.append(spike(q - d * 0.014, q + d * 0.066 + (0, 0.012, -0.012), 0.024))
    A('horn', U(*small), 130, 30, 'body', 'bottom', 0.0052, mirror=True, smooth=20)
    A('spinneret', U(spike((0, 0.300, -0.635), (0, 0.225, -0.725), 0.046), spike((0.040, 0.300, -0.620), (0.055, 0.238, -0.672), 0.024), spike((-0.040, 0.300, -0.620), (-0.055, 0.238, -0.672), 0.024)), 130, 24, 'body', 'bottom', 0.0052, smooth=20)
    # ── Her eggs, wrapped in web, under it ──
    g = np.random.RandomState(8); eggs = []
    for i, a in enumerate(np.arange(8) * 2 * math.pi / 8 + 0.2): eggs.append(((0.185 * math.cos(a), 0.196 + 0.020 * (i % 2), -0.385 + 0.170 * math.sin(a)), 0.062 + 0.008 * g.rand()))
    eggs.append(((0.0, 0.170, -0.385), 0.072))
    E = U(*[ball(c, (r, r * 0.94, r)) for c, r in eggs], k=0.006)
    A('egg', E, 900, 110, 'body', 'gold', 0.0066, smooth=30, tone=lambda p, n: 0.72 + 0.34 * ramp(p[1], 0.10, 0.24))
    lines = []
    for i, (c, r) in enumerate(eggs):
        for ax in ((0.9, 0.35, 0.2), (0.1, 0.45, 1.0))[None if i == 8 else i % 2:None if i == 8 else i % 2 + 1]: lines.append(hoop(c, (ax[0] * (-1) ** i, ax[1], ax[2]), (r * 0.985, r * 0.965), 0.0062))
    A('web', U(*lines), 620, 20, 'body', 'metal', 0.0050, smooth=30)
    # ── Thorax: three plates overlapping backward over a leather core ──
    A('waist', U(ball((0, 0.368, 0.030), (0.148, 0.108, 0.180)), cone((0, 0.385, 0.10), (0, 0.392, 0.20), 0.100, 0.082), k=0.03), 420, 90, 'body', 'leather', 0.0072, smooth=20)
    for i, (z, w, h, L) in enumerate(((-0.075, 0.150, 0.112, 0.075), (0.022, 0.176, 0.130, 0.080), (0.122, 0.150, 0.120, 0.072))):
        s = boulder((0, 0.385, z), (w, h, L * 1.28), 61 + i, 22, None, 0.90)
        s = where(cut(s, ball((0, 0.335, z), (w * 0.86, h * 0.90, L * 1.6))), lambda P: 0.352 - P[:, 1], k=0.006)
        A(f'plate{i}', U(s, spike((0, 0.385 + h * 0.90, z - 0.012), (0, 0.385 + h * 1.30, z - 0.060), 0.026), k=0.008), 420, 76, 'body', 'top', 0.0058, smooth=14, plane=0.04, tone=lambda p, n: 0.80 + 0.32 * ramp(p[1], 0.36, 0.52))
    # ── Head: a skull under a ridged carapace whose brow overhangs the eyes ──
    sk = U(ball((0, 0.372, 0.290), (0.120, 0.104, 0.120)), ball((0, 0.340, 0.345), (0.092, 0.066, 0.074)), k=0.025)
    A('head', sk, 620, (110, 34), H, 'top', 0.0056, smooth=15, plane=0.036, tone=lambda p, n: 0.86)
    car = boulder((0, 0.420, 0.262), (0.150, 0.108, 0.142), 71, 30, None, 0.90)
    car = cut(where(car, lambda P: 0.400 + 0.16 * np.maximum(P[:, 2] - 0.29, 0) + 0.10 * np.abs(P[:, 0]) - P[:, 1], k=0.006), ball((0, 0.345, 0.275), (0.108, 0.108, 0.108)))
    for q in (1, -1): car = U(car, cone((q * 0.020, 0.500, 0.350), (q * 0.034, 0.532, 0.200), 0.012, 0.014), cone((q * 0.066, 0.478, 0.350), (q * 0.088, 0.500, 0.205), 0.012, 0.013), k=0.010)
    horns = [spike((q * x, y, z), (q * (x + dx), y + dy, z + dz), r) for q in (1, -1) for x, y, z, dx, dy, dz, r in ((0.112, 0.468, 0.215, 0.042, 0.052, -0.050, 0.022), (0.046, 0.520, 0.200, 0.010, 0.056, -0.056, 0.021))]
    A('carapace', U(car, *horns, k=0.006), 900, (140, 40), H, 'top', 0.0054, smooth=14, plane=0.034, tone=lambda p, n: 0.84 + 0.36 * ramp(p[1], 0.42, 0.55))
    E2 = [(0.041, 0.372, 0.0330), (0.092, 0.392, 0.0170), (0.026, 0.424, 0.0150), (0.066, 0.424, 0.0155)]
    def ez(x, y, r): return touch(sk, (x, y, 1), (0, 0, -1), 1)[2] + r * 0.12
    A('eye', U(*[ball((x, y, ez(x, y, r)), r) for x, y, r in E2]), 230, 60, H, 'eyeGlow', 0.0046, mirror=True, smooth=40, mat='flat')
    A('glint', U(*[ball((x + r * 0.28, y + r * 0.45, ez(x, y, r) + r * 0.80), r * 0.24) for x, y, r in E2[:2]]), 24, 8, H, 'fixed', 0.0022, col=(1, 1, 1), mirror=True, smooth=60, mat='flat')
    # Mouth: two armoured cheeks with an ivory fang each, a hooked claw outside them.
    A('jaw', U(beam((0.036, 0.332, 0.372), (0.040, 0.262, 0.420), 0.030, 0.032, (1, 0, 0), 0.010, 0.86), ball((0.040, 0.252, 0.420), 0.027), k=0.008), 190, 34, H, 'bottom', 0.0050, mirror=True, smooth=16)
    A('fang', lock((0.040, 0.256, 0.424), (0.042, 0.205, 0.440), (0.024, 0.128, 0.418), 0.0200, 0.0180, (0, 0, 1), end=0.05), 64, 12, H, 'metal', 0.0038, mirror=True, smooth=26)
    A('palp', U(rod_((0.084, 0.330, 0.345), (0.132, 0.288, 0.405), 0.022, 0.026, 0.004, 6), ball((0.134, 0.284, 0.408), 0.027), rod_((0.134, 0.282, 0.410), (0.140, 0.222, 0.440), 0.024, 0.020, 0.004, 6), k=0.004), 220, 34, H, 'top', 0.0048, mirror=True, smooth=16)
    A('claw', lock((0.140, 0.226, 0.438), (0.140, 0.165, 0.462), (0.082, 0.118, 0.452), 0.0205, 0.0170, (0, 0, 1), end=0.05), 70, 12, H, 'bottom', 0.0042, mirror=True, smooth=24)
    # ── Legs: a leather hip, a thigh that thickens to the knee, a cap on it, a barbed shin, a spear ──
    out = 1.07
    for i, (z0, kx, kz, fx, fz) in enumerate(((0.100, 0.380, 0.190, 0.590 * out, 0.330), (-0.050, 0.410, -0.055, 0.650 * out, -0.055), (-0.200, 0.380, -0.290, 0.590 * out, -0.430))):
        w = f'legR{i}'; a, k_, m, f = np.array([0.120, 0.375, z0]), np.array([kx, 0.600, kz]), np.array([(kx + fx) / 2 + 0.045, 0.300, (kz + fz) / 2]), np.array([fx, 0.002, fz])
        flat = unit_(np.cross(k_ - a, (0, 1, 0))); dk, dm = unit_(k_ - a), unit_(m - k_); o = unit_(np.cross(dm, np.cross((0, 1, 0), dm)))
        if o @ (k_ - a) < 0: o = -o
        thigh = beam(a + dk * 0.050, k_ - dk * 0.030, 0.034, 0.036, flat, 0.012, 1.42)
        ridge_ = beam(a + dk * 0.070 + (0, 0.030, 0), k_ - dk * 0.034 + (0, 0.046, 0), 0.012, 0.012, flat, 0.004, 1.2)
        A(f'thigh{i}', U(thigh, ridge_, k=0.012), 330, 40, w, 'top', 0.0054, mirror=True, smooth=14, plane=0.030, tone=lambda p, n, a=a: 0.78 + 0.36 * ramp(p[1], 0.36, 0.60))
        A(f'joint{i}', U(rod_(a - dk * 0.012, a + dk * 0.072, 0.050, 0.044, 0.008, 8), rod_(k_ - dk * 0.052, k_ + dm * 0.040, 0.047, 0.045, 0.008, 8), ball(k_, 0.049), rod_(m - dm * 0.020, m + unit_(f - m) * 0.022, 0.033, 0.032, 0.006, 8)), 380, 60, w, 'leather', 0.0056, mirror=True, smooth=20)
        cap = where(boulder(k_ + (0.010, 0.014, 0), (0.060, 0.052, 0.058), 81 + i, 16, None, 0.86), lambda P, k_=k_: k_[1] + 0.004 - P[:, 1])
        A(f'cap{i}', U(cap, spike(k_ + (0.010, 0.040, 0), k_ + (0.034, 0.118, 0), 0.030), k=0.008), 170, 28, w, 'top', 0.0048, mirror=True, smooth=16, tone=lambda p, n: 0.92 + 0.30 * ramp(p[1], 0.62, 0.71))
        shin = beam(k_ + dm * 0.030, m - dm * 0.010, 0.040, 0.036, flat, 0.012, 0.80)
        spur = [spike(k_ + (m - k_) * s + o * 0.028, k_ + (m - k_) * (s + 0.10) + o * (0.084 - 0.018 * j), 0.020) for j, s in enumerate((0.34, 0.68))]
        A(f'shin{i}', U(shin, beam(k_ + dm * 0.050 + o * 0.032, m - dm * 0.030 + o * 0.028, 0.012, 0.010, flat, 0.004, 0.8), k=0.010), 330, 36, w, 'top', 0.0054, mirror=True, smooth=14, plane=0.030, tone=lambda p, n: 0.70 + 0.44 * ramp(p[1], 0.30, 0.58))
        A(f'barb{i}', U(*spur), 90, 20, w, 'ribbon', 0.0046, mirror=True, smooth=20, tone=lambda p, n: 0.66)
        df = unit_(f - m)
        A(f'spear{i}', shard(m + df * 0.004, f, 0.041, 0.20), 130, 20, w, 'bottom', 0.0048, mirror=True, smooth=16, tone=lambda p, n: 0.80 + 0.55 * ramp(p[1], 0.02, 0.27))
    return F
creature('enemy:spider', 'spiders.py', spider_figure)
creature('enemy:broodMother', 'spiders.py', mother_figure, 15000)
