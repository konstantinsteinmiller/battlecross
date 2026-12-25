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
for _c in ('spider', 'broodMother'): creature('enemy:' + _c, 'spiders.py', spider_figure)
