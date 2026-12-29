"""
The kit's parts for the invasion's big foes (roadmap #324): story arc 2's giants, its one-eyed brute, its imp and its pit lord wore the
bandits' coats and the demon's belt. Each figure here stands on the kit's plain rig (`townsfolk.py`) and only has the pieces that are
its own; the recipes (`recipes.ts`) put them together with the rest. Loaded after `monsters.py` (shards, tufts, hoops).
"""
ICE, WAR, BONE, HEMP = (0.17, 0.56, 0.86), (0.045, 0.12, 0.24), (0.70, 0.62, 0.46), (0.36, 0.25, 0.12)
def both(w): return lambda p: w((abs(p[0]), p[1], p[2])) if p[0] >= 0 else {_other(b): v for b, v in w((-p[0], p[1], p[2])).items()}
def bare_trunk(F, w=1.10, d=1.06, waist=0.92, belly=0.0, slabs=True, role='skin'):
    """A bare chest and back, the belly in slabs or in one round piece."""
    f = turned(body_rows(w, d, waist, belly), 2.4)
    for q in (1, -1):
        f = U(f, ball((q * 0.084 * w / 1.1, 0.690, 0.104 * d / 1.06), (0.088, 0.062, 0.062)), k=0.012); f = U(f, ball((q * 0.090, 0.780, -0.030), (0.090, 0.050, 0.072)), k=0.040)
        if slabs:
            for y in (0.598, 0.553, 0.510): f = U(f, ball((q * 0.037, y, 0.118), (0.037, 0.0235, 0.034)), k=0.007)
        f = U(f, ball((q * 0.090, 0.640, -0.100), (0.080, 0.110, 0.044)), k=0.030)
    f = groove(f, [(0, y, 0.3) for y in np.linspace(0.640 if belly else 0.500, 0.735, 9)], 0.0070, (0, 0, -1), 0.014); f = groove(f, [(0, y, -0.3) for y in np.linspace(0.480, 0.735, 9)], 0.0070, (0, 0, 1), 0.014)
    if belly: f = cut(f, ball((0, 0.530, touch(f, (0, 0.530, 0.5), (0, 0, -1))[2] + 0.004), (0.013, 0.008, 0.012)), k=0.006)
    F.add('trunk', U(f, cone((0, 0.77, 0.004), (0, 0.86, 0.012), 0.088, 0.070), k=0.030), 1300, w_trunk, role, h=0.0046, smooth=10, plane=0.038)
    return f
def thighs(F):
    trousers(F, 'skin', 240)
    for q in F.pieces:
        if q['name'] == 'trousers': q['name'] = 'thigh'
def across(form, a, b, half, lift=0.012, low_=0.50, high=0.81):
    """A band over a shoulder, in front and behind along the line from a to b (x, y)."""
    a, b = np.array(a), np.array(b); d = (b - a) / np.linalg.norm(b - a); n = np.array([-d[1], d[0]])
    return where(shell(form, -0.004, lift), lambda P: np.maximum(np.abs((P[:, :2] - a) @ n) - half, np.maximum(low_ - P[:, 1], P[:, 1] - high)), k=0.003)

def frost_giant():
    """A giant of the ice: blue bare hide with crystals grown out of it, a wide belt, two layers of pelt, a fur on one shoulder, fur boots."""
    F = Figure('kit:frostGiant'); f = bare_trunk(F); bare_arms(F, 420, 1.18); hands(F, 'hand', 1.10, 700, left='fist')
    def war(P):
        x, y = np.abs(P[:, 0]), P[:, 1]
        return np.min([np.maximum(np.abs(y - y0 - 0.42 * (x - 0.10)) - 0.0085 * np.clip((0.170 - x) / 0.10, 0.25, 1), np.maximum(0.034 - x, x - 0.168)) for y0 in (0.722, 0.690, 0.658)], axis=0)
    F.add('warpaint', where(shell(f, -0.005, 0.0034), war, k=0.002), 330, w_trunk, 'fixed', h=0.0036, col=WAR, smooth=16)
    _under(hair_long, 1.028)(F)
    F.add('strap', across(f, (-0.115, 0.770), (0.120, 0.520), 0.0215), 260, w_trunk, 'belt', h=0.0040, smooth=20)
    b = turned([(0.412, 0.194, 0.166, 0.156), (0.460, 0.190, 0.162, 0.152), (0.512, 0.187, 0.158, 0.150)], 2.5, r=0.006)
    F.add('belt', bent(b, lambda P: np.where(np.abs(P[:, 1] - 0.462) > 0.034, 0.0055, 0.0), 0.01), 300, w_waist, 'belt', h=0.0042, smooth=18)
    F.add('beltFur', fur_ring(0.508, (0.172, 0.146), 16, -0.034, 0.014, 0.032, 0.014), 330, w_waist, 'trim', h=0.0044, smooth=18)
    z = touch(b, (0, 0.462, 0.5), (0, 0, -1))[2]
    F.add('ringBuckle', U(hoop((0, 0.462, z + 0.010), (0, 0, 1), (0.047, 0.047), 0.0115, 1.0), beam((-0.062, 0.462, z + 0.018), (-0.004, 0.462, z + 0.022), 0.0105, 0.007, (0, 1, 0))), 190, w_waist, 'metal', h=0.0036, smooth=20)
    torn_skirt(F, 0.262, 1.06, 'bottom', 0.060, 620); F.add('skirtFur', U(fur_ring(0.418, (0.186, 0.156), 15, 0.105, 0.030, 0.046, 0.018)), 420, w_hem, 'trim', h=0.0048, smooth=17)
    # ── The pelt on the left shoulder ──
    c, R = np.array([-0.190, 0.765, 0.0]), []
    for up, n, ln in ((1.05, 5, 0.085), (0.62, 9, 0.098), (0.18, 11, 0.110)):
        for i in range(n):
            a = math.tau * i / n + up * 2; d = np.array([math.cos(up) * math.cos(a), math.sin(up), math.cos(up) * math.sin(a)]); q = c + d * (0.104, 0.080, 0.112)
            if q[0] > -0.085 and up < 1: continue
            h = unit_(np.array([d[0] * 0.55 - 0.10, -0.85, d[2] * 0.55])); R.append((q - d * 0.014, q + d * 0.024 + h * ln * 0.45, q + d * 0.012 + h * ln, 0.038, 0.018, d + (0, 0.2, 0)))
    wl = lambda p: mix(bone('torso'), bone('armL'), 0.55 * ramp(-p[0], 0.08, 0.16))
    F.add('furPad', U(ball(tuple(c), (0.100, 0.076, 0.108)), fur(R), k=0.006), 720, wl, 'trim', h=0.0050, smooth=16)
    # ── The ice in him ──
    wr = lambda p: mix(bone('torso'), bone('armR'), 0.70)
    F.add('ice', U(shard((0.205, 0.775, -0.010), (0.300, 0.975, -0.030), 0.040), shard((0.150, 0.800, -0.040), (0.168, 0.888, -0.050), 0.021), shard((0.245, 0.750, 0.020), (0.350, 0.792, 0.045), 0.024), shard((0.215, 0.765, 0.040), (0.246, 0.832, 0.118), 0.022), shard((0.225, 0.760, -0.050), (0.290, 0.810, -0.120), 0.021)), 170, wr, 'fixed', h=0.0044, col=ICE, smooth=12, tone=lambda p, n: 0.86 + 0.5 * ramp(p[1], 0.80, 0.95))
    F.add('iceArm', U(shard((0.256, 0.570, 0.000), (0.335, 0.680, -0.012), 0.025), shard((0.256, 0.540, 0.014), (0.320, 0.596, 0.030), 0.018), shard((0.250, 0.600, 0.030), (0.296, 0.660, 0.070), 0.016), shard((0.254, 0.510, -0.016), (0.306, 0.548, -0.034), 0.014)), 130, w_fore, 'fixed', h=0.0040, col=ICE, mirror=True, smooth=12, tone=lambda p, n: 1.05)
    thighs(F); boots(F, 'boot'); fur_shins(F)
    return F
def fur_shins(F, wrap=True):
    F.add('furTop', placed(U(fur_ring(0.232, (0.070, 0.072), 11, 0.060, 0.026, 0.034, 0.015), turned([(0.130, 0.068, 0.070, 0.070), (0.232, 0.080, 0.082, 0.082)], 2.4, r=0.006)), BOOT), 360, bone('shinR'), 'trim', h=0.0044, mirror=True, smooth=17)
    if not wrap: return
    F.add('furLow', placed(fur_ring(0.128, (0.062, 0.064), 10, 0.046, 0.022, 0.032, 0.014), BOOT), 200, bone('shinR'), 'trim', h=0.0042, mirror=True, smooth=17)
    F.add('thong', placed(U(hoop((0, 0.156, 0), (0.18, 1, 0.10), (0.074, 0.076), 0.0068, 1.5), hoop((0, 0.142, 0), (-0.20, 1, 0.05), (0.073, 0.075), 0.0068, 1.5)), BOOT), 200, bone('shinR'), 'belt', h=0.0034, mirror=True, smooth=22)

def frost_jarl():
    """What makes the Jarl a king of the ice: a crown of icicles, a braided beard, ice through his pauldrons, a rune on his breast."""
    F = Figure('kit:frostJarl'); _, skull, _ = human_head(F, jaw=1.12, tris=900)
    r0 = turned([(1.046, 0.123, 0.129, 0.147), (1.100, 0.129, 0.135, 0.153)], 2.0)
    F.add('band', where(shell(r0, -0.013, 0.004), lambda P: np.abs(P[:, 1] - 1.072) - 0.0215, k=0.004), 300, bone('head'), 'headCol', h=0.0036, smooth=20, tone=lambda p, n: 0.80)
    F.add('bandStud', U(*[ball((0.131 * math.cos(a), 1.072, -0.008 + 0.146 * math.sin(a)), 0.0088) for a in (math.tau * (i + 0.5) / 10 for i in range(10))]), 160, bone('head'), 'headCol', h=0.0026, smooth=24)
    I = []
    for a, h, r in ((0, 0.215, 0.031), (32, 0.105, 0.019), (-32, 0.105, 0.019), (62, 0.150, 0.023), (-62, 0.150, 0.023), (105, 0.085, 0.017), (-105, 0.085, 0.017), (142, 0.115, 0.020), (-142, 0.115, 0.020), (180, 0.135, 0.022)):
        s, c = math.sin(math.radians(a)), math.cos(math.radians(a)); p = np.array([0.127 * s, 1.074, -0.006 + 0.140 * c]); I.append(shard(tuple(p), tuple(p + (0.020 * s, h, 0.018 * c)), r))
    F.add('icicle', U(*I), 300, bone('head'), 'fixed', h=0.0038, col=ICE, smooth=12, tone=lambda p, n: 0.88 + 0.55 * ramp(p[1], 1.10, 1.24))
    F.add('gemRim', plate([(0, 0.050), (0.032, 0), (0, -0.050), (-0.032, 0)], (0, 1.074, 0.144), (1, 0, 0), (0, 1, 0.05), 0.0090, 0.003), 40, bone('head'), 'headCol', h=0.0032, smooth=20, tone=lambda p, n: 0.9)
    F.add('gem', shard((0, 1.040, 0.150), (0, 1.108, 0.152), 0.0195, 0.5), 40, bone('head'), 'glow', h=0.0026, smooth=12, mat='glow')
    # ── The beard: a mass from ear to ear, and three braids out of it with rings on ──
    beard(F, skull, 0.765, 0.078, 620)
    def braid(p0, p1, r, n):
        p0, p1 = np.array(p0), np.array(p1); d = p1 - p0
        return [ball(tuple(p0 + d * (i / (n - 1)) + np.array([0.007 * (1 if i % 2 else -1), 0, 0.004])), (r * 1.10 * (1 - 0.18 * i / n), r * 1.05, r * 0.92), rot=(0, 0, 38 if i % 2 else -38)) for i in range(n)]
    B = [(1, (0.066, 0.868, 0.100), (0.078, 0.752, 0.128), 0.0185, 6), (-1, (-0.066, 0.868, 0.100), (-0.078, 0.752, 0.128), 0.0185, 6), (0, (0, 0.822, 0.136), (0, 0.772, 0.150), 0.0210, 4)]
    F.add('braid', U(*[q for _, a, b, r, n in B for q in braid(a, b, r, n)], *[lock(tuple(np.array(b) + (0, -0.010, 0)), tuple(np.array(b) + (0, -0.036, 0.008)), tuple(np.array(b) + (0, -0.074, 0.002)), 0.021 if q else 0.026, 0.017, (0, 0, 1), end=0.05) for q, a, b, r, n in B], k=0.003), 440, w_head, 'hair', h=0.0036, smooth=18, tone=lambda p, n: 1.04)
    F.add('ring', U(*[rod_(tuple(np.array(b) + (0, -0.018, 0.001)), tuple(np.array(b) + (0, 0.004, -0.003)), r * 1.12, r * 1.12, 0.003) for q, a, b, r, n in B]), 130, bone('head'), 'headCol', h=0.0030, smooth=22)
    pw = lambda p: mix(bone('torso'), bone('armR'), 0.55)
    F.add('padIce', U(shard((0.255, 0.820, -0.010), (0.400, 1.010, -0.030), 0.040), shard((0.215, 0.840, -0.030), (0.250, 0.940, -0.060), 0.022), shard((0.262, 0.758, 0.028), (0.392, 0.812, 0.082), 0.027), shard((0.262, 0.758, -0.032), (0.390, 0.806, -0.092), 0.026), shard((0.240, 0.820, 0.060), (0.284, 0.886, 0.142), 0.023)), 130, pw, 'fixed', h=0.0044, col=ICE, mirror=True, smooth=12, tone=lambda p, n: 0.86 + 0.5 * ramp(p[1], 0.86, 0.98))
    G = Figure('kit:frostJarl'); cuirass(G); pl = next(q['f'] for q in G.pieces if q['name'] == 'plate'); z = touch(pl, (0, 0.638, 0.4), (0, 0, -1))[2] + 0.004
    F.add('runeRim', hoop((0, 0.638, z), (0, 0.10, 1), (0.048, 0.048), 0.0075, 1.2), 160, bone('torso'), 'headCol', h=0.0032, smooth=22)
    F.add('rune', U(*[beam(a, b, 0.0055, 0.006, (-(b[1] - a[1]), b[0] - a[0], 0)) for a, b in (((q * x0, 0.638 + 0.9 * y0, z + 0.004), (q * x1, 0.638 + 0.9 * y1, z + 0.004)) for q in (1, -1) for x0, y0, x1, y1 in ((0.012, 0.036, 0.034, 0.016), (0.034, 0.016, 0.012, -0.002), (0.012, -0.002, 0.034, -0.020), (0.034, -0.020, 0.012, -0.038)))], ), 170, bone('torso'), 'glow', h=0.0032, smooth=24, mat='glow')
    fur_shins(F, False)
    return F

def cyclops():
    """The brute of the one-eyed: a single eye under one brow, a horn, tusks; a belly, a pelt over a shoulder, a hide on a rope with a skull."""
    F = Figure('kit:cyclops'); base, skull, on = human_head(F, jaw=1.34, nose=1.55, tris=1700)
    drop(F, 'eye', 'iris', 'pupil', 'glint', 'lash', 'lid', 'brow')
    hd = U(skull, *[ball((q * 0.050, 0.965, 0.082), (0.046, 0.034, 0.040)) for q in (1, -1)], ball((0, 0.990, 0.094), (0.060, 0.036, 0.030)), cone((-0.062, 1.008, 0.098), (0.062, 1.008, 0.098), 0.017, 0.017), k=0.014)
    hd = cut(hd, ball((0, 0.974, 0.152), (0.058, 0.036, 0.042)), k=0.010)
    for q in F.pieces:
        if q['name'] == 'head': q['f'] = hd
    F.add('eye', ball((0, 0.974, 0.098), (0.0540, 0.0345, 0.0270)), 120, bone('head'), 'fixed', h=0.0022, col=(0.9, 0.6, 0.12), smooth=80)
    F.add('iris', ball((0, 0.975, 0.1180), (0.0240, 0.0270, 0.0092)), 60, bone('head'), 'fixed', h=0.0016, col=(0.62, 0.12, 0.010), smooth=80)
    F.add('pupil', ball((0, 0.975, 0.1242), (0.0105, 0.0160, 0.0052)), 40, bone('head'), 'fixed', h=0.0012, col=(0.014, 0.007, 0.005), smooth=80)
    F.add('glint', ball((0.009, 0.986, 0.1272), (0.0042, 0.0042, 0.0024)), 16, bone('head'), 'fixed', h=0.0009, col=(0.95, 0.95, 0.9), smooth=80, mat='glow')
    F.add('lash', chain([(-0.055, 0.978, 0.106, 0.003), (-0.034, 1.002, 0.121, 0.0052), (0, 1.010, 0.127, 0.0058), (0.034, 1.002, 0.121, 0.0052), (0.055, 0.978, 0.106, 0.003)], k=0.002), 70, bone('head'), 'fixed', h=0.0020, col=(0.045, 0.018, 0.011), smooth=50)
    F.add('lid', ball((0, 0.9735, 0.0985), (0.0570, 0.0375, 0.0300)), 90, bone('lids'), 'lid', h=0.0026, smooth=60)
    br = [(0.0, 1.012), (0.030, 1.018), (0.070, 1.004), (0.078, 1.020), (0.036, 1.042), (0.0, 1.034)]
    F.add('brow', where(shell(hd, -0.004, 0.0120), lambda P, g=poly2(br): np.maximum(g(P[:, :2]), 0.04 - P[:, 2]), k=0.002), 90, bone('browR'), 'brow', h=0.0024, mirror=True, smooth=26)
    F.add('horn', chain([(0, 1.088, 0.066, 0.034), (0, 1.134, 0.092, 0.026), (0, 1.178, 0.106, 0.016), (0, 1.224, 0.102, 0.002)], k=0.008), 170, bone('head'), 'fixed', h=0.0036, col=BONE, smooth=14, plane=0.03)
    F.add('tusk', U(cone((0.034, 0.880, 0.112), (0.042, 0.936, 0.130), 0.0140, 0.0018), cone((0.060, 0.886, 0.098), (0.069, 0.920, 0.110), 0.0100, 0.0016)), 80, bone('head'), 'fixed', h=0.0024, col=BONE, mirror=True, smooth=20)
    f = bare_trunk(F, 1.12, 1.08, 1.04, 0.040, False); bare_arms(F, 420, 1.24); hands(F, 'hand', 1.14, 700, left='fist')
    # ── The pelt from the right shoulder to the left hip, ragged at both edges ──
    a, b = np.array([0.128, 0.785]), np.array([-0.170, 0.515]); d = (b - a) / np.linalg.norm(b - a); n = np.array([-d[1], d[0]]); T = []
    for s_ in (1, -1):
        for i in range(10):
            for q in (1, -1):
                m = a + d * 0.043 * i + n * q * 0.016; p = np.array(touch(f, (m[0], m[1], 0.4 * s_), (0, 0, -s_), quiet=True))
                if abs(p[2]) > 0.3: continue
                h = np.array([*(d * 0.75 + n * q * 0.62), 0.0]); T.append((p - (0, 0, 0.004 * s_), p + h * 0.026 + np.array([0, 0, 0.018 * s_]), p + h * 0.062 + np.array([0, 0, 0.007 * s_]), 0.026, 0.012, (0, 0, s_)))
    for i in range(6):
        g = math.pi * (i + 0.5) / 6; p = np.array([0.150, 0.800 + 0.010 * math.sin(g), 0.105 * math.cos(g)]); T.append((p, p + (0.045, 0.024, 0.0), p + (0.088, -0.022, 0.018 * math.cos(g)), 0.034, 0.016, (0.4, 1, 0)))
    F.add('sash', U(across(f, a, b, 0.030, 0.014, 0.50, 0.83), ball((0.140, 0.782, 0), (0.044, 0.034, 0.112)), fur(T), k=0.005), 1000, lambda p: mix(w_trunk(p), bone('armR'), 0.35 * ramp(p[0], 0.12, 0.20)), 'bottom', h=0.0044, smooth=17, tone=lambda p, n: 1.10)
    torn_skirt(F, 0.250, 1.10, 'bottom', 0.070, 620)
    F.add('skirtFur', U(fur_ring(0.430, (0.196, 0.172), 14, 0.105, 0.030, 0.050, 0.018), fur_ring(0.345, (0.214, 0.184), 13, 0.100, 0.026, 0.056, 0.018, turn=0.2)), 820, w_hem, 'bottom', h=0.0050, smooth=17, tone=lambda p, n: 1.12)
    rope = turned([(0.452, 0.192, 0.176, 0.158), (0.482, 0.190, 0.176, 0.157)], 2.4, r=0.012)
    F.add('rope', bent(rope, lambda P: 0.0040 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 26 + P[:, 1] * 220), 0.01), 420, w_waist, 'fixed', h=0.0042, col=HEMP, smooth=16)
    z = touch(rope, (-0.055, 0.466, 0.4), (0, 0, -1))[2]
    F.add('ropeEnd', U(ball((-0.055, 0.466, z + 0.006), (0.023, 0.021, 0.016)), chain([(-0.062, 0.462, z + 0.006, 0.0105), (-0.078, 0.402, z + 0.030, 0.0100), (-0.076, 0.350, z + 0.042, 0.0115)]), chain([(-0.048, 0.462, z + 0.006, 0.0105), (-0.034, 0.415, z + 0.026, 0.0100), (-0.030, 0.376, z + 0.036, 0.0110)]), k=0.004), 150, lambda p: mix(bone('hips'), w_hem(p), 0.8), 'fixed', h=0.0038, col=HEMP, smooth=18)
    z = touch(rope, (0.082, 0.466, 0.4), (0, 0, -1))[2]; c = np.array([0.082, 0.456, z + 0.014])
    s = U(ball(tuple(c + (0, 0.012, 0)), (0.046, 0.042, 0.032)), block(tuple(c + (0, -0.034, 0.008)), (0.026, 0.022, 0.020), 0.008), k=0.012)
    for q in (1, -1): s = cut(s, ball(tuple(c + (q * 0.0185, 0.004, 0.032)), (0.0130, 0.0120, 0.016)), k=0.002)
    s = cut(s, cone(tuple(c + (0, -0.014, 0.034)), tuple(c + (0, -0.024, 0.034)), 0.003, 0.007)); F.add('skull', U(s, *[cone(tuple(c + (x, -0.050, 0.018)), tuple(c + (x * 1.05, -0.078, 0.016)), 0.0070, 0.0012) for x in (-0.014, 0.014)]), 300, w_waist, 'fixed', h=0.0030, col=BONE, smooth=16)
    X = [(-0.108, 0.782), (-0.092, 0.748), (-0.060, 0.722), (0.0, 0.708), (0.060, 0.722), (0.092, 0.748), (0.108, 0.782)]; Z = [np.array(touch(f, (x, y, 0.4), (0, 0, -1), quiet=True)) + (0, 0, 0.012) for x, y in X]
    back = [np.array([0.086 * math.cos(g), 0.819, -0.02 - 0.066 * math.sin(g)]) for g in np.linspace(0.1, math.pi - 0.1, 6)]
    F.add('cord', chain([(*p, 0.0058) for p in [*Z, *back, Z[0]]]), 200, w_trunk, 'leather', h=0.0034, smooth=26, tone=lambda p, n: 0.7)
    F.add('neckTooth', U(*[lock(tuple(p + (0, 0.008, 0.002)), tuple(p + (0, -0.020 * k, 0.012)), tuple(p + (x * 0.05, -0.052 * k, 0.006)), 0.0135 * k, 0.0100, (0, 0, 1), end=0.06) for p, (x, y), k in zip(Z, X, (0.8, 1.0, 1.05, 1.45, 1.05, 1.0, 0.8))]), 210, w_trunk, 'fixed', h=0.0032, col=BONE, smooth=18)
    cu = turned([(0.482, 0.056, 0.059, 0.057), (0.540, 0.062, 0.065, 0.063), (0.612, 0.070, 0.072, 0.070)], 2.6, cx=0.230, cz=0.002, r=0.004)
    F.add('cuffWrap', cut(where(bent(cu, lambda P: 0.0065 * (1 - np.mod((P[:, 1] + 0.30 * P[:, 0] + 0.12 * P[:, 2]) / 0.036, 1.0)), 0.01), lambda P: np.maximum(0.486 - P[:, 1], P[:, 1] - 0.606), k=0.003), cone((0.230, 0.590, 0.002), (0.230, 0.68, 0.002), 0.058, 0.066), k=0.003), 230, w_fore, 'leather', h=0.0040, mirror=True, smooth=16, tone=lambda p, n: 0.86)
    thighs(F); bare_legs(F, wraps_=False)
    return F

def hooves(F):
    """A bare calf on a cloven hoof."""
    bare_legs(F, wraps_=False); F.pieces = [q for q in F.pieces if q['name'] != 'foot']
    ft = U(block((0, 0.062, -0.016), (0.047, 0.040, 0.050), 0.026), cone((0, 0.100, -0.004), (0.002, 0.062, 0.044), 0.048, 0.044), k=0.022)
    F.add('foot', placed(where(ft, lambda P: 0.010 - P[:, 1], k=0.004), BOOT), 260, w_boot, 'skin', h=0.0044, mirror=True, smooth=11, plane=0.032)
    toe = U(*[cone((q * 0.027, 0.060, 0.038), (q * 0.036, 0.030, 0.104), 0.043, 0.030) for q in (1, -1)])
    toe = where(cut(toe, block((0.0, 0.03, 0.115), (0.0055, 0.08, 0.055), 0.003), k=0.003), lambda P: np.maximum(0.001 - P[:, 1], P[:, 1] - 0.078 + 0.18 * np.clip(P[:, 2] - 0.05, 0, 1)), k=0.003)
    F.add('hoof', placed(toe, BOOT), 260, bone('footR'), 'fixed', h=0.0042, col=(0.070, 0.042, 0.036), mirror=True, smooth=14, plane=0.030)
def ram(P0, tris, F, name='horn', role='headCol'):
    F.add(name, bent(chain(P0, k=0.010), lambda P: 0.0022 * np.sin(np.linalg.norm(P - np.array(P0[0][:3]), axis=1) * 150), 0.01), tris, bone('head'), role, h=0.0040, mirror=True, smooth=14, plane=0.026, tone=lambda p, n: 0.95 + 0.25 * ramp(np.linalg.norm(np.array(p) - P0[0][:3]), 0.05, 0.25))
def seam(form, L, d=1, r=0.0072):
    """Cracks with light in them: polylines (x, y) on the front (d = 1) or the back, or (z, y) on the outside (d = 0)."""
    return cracks(form, [[((x, y, 0.4 * d), (0, 0, -d)) if d else ((0.5, y, x), (-1, 0, 0)) for x, y in l] for l in L], r, 0.10)

def pit_lord():
    """The pit's lord: horns in gold rings, a beard of embers, cracks full of fire, a demon's mask on his belt, one spiked pauldron, hooves."""
    F = Figure('kit:pitLord')
    ram([(0.060, 1.066, 0.026, 0.041), (0.116, 1.098, 0.032, 0.038), (0.158, 1.150, 0.028, 0.033), (0.162, 1.212, 0.014, 0.026), (0.140, 1.262, 0.010, 0.018), (0.130, 1.306, 0.022, 0.010), (0.144, 1.350, 0.030, 0.002)], 300, F)
    a, b = np.array([0.118, 1.100, 0.032]), np.array([0.146, 1.134, 0.030]); F.add('hornRing', U(rod_(tuple(a), tuple(b), 0.0425, 0.0400, 0.003), rod_(tuple(a - (b - a) * 0.05), tuple(a + (b - a) * 0.22), 0.0465, 0.0455, 0.002), rod_(tuple(b - (b - a) * 0.22), tuple(b + (b - a) * 0.05), 0.0440, 0.0430, 0.002)), 150, bone('head'), 'gold', h=0.0036, mirror=True, smooth=20)
    B = []
    for row_, n, ln, w_ in ((0, 13, 1.0, 0.021), (1, 10, 0.72, 0.019)):
        for i in range(n):
            g = (2 * i / (n - 1) - 1) * 1.45; c = math.cos(g); x, y, z = 0.101 * math.sin(g) / math.sin(1.45), 0.952 - 0.088 * c + 0.016 * row_, 0.004 + 0.110 * c ** 0.75 + 0.004 * row_
            B.append(lock((x * 0.94, y + 0.014, z - 0.010), (x * 1.10, y - 0.030 * ln, z + 0.012), (x * 1.20, y - (0.052 + 0.045 * c * c) * ln, z * 1.04 + 0.004), w_, 0.013, (math.sin(g), 0, c + 0.05), end=0.05))
    F.add('beard', U(*B, k=0.003), 620, w_head, 'beard', h=0.0036, smooth=16, tone=lambda p, n: 0.72 + 0.62 * ramp(p[1], 0.80, 0.93))
    f = bare_trunk(F, 1.16, 1.10, 0.96); bare_arms(F, 420, 1.26); arm = next(q['f'] for q in F.pieces if q['name'] == 'arm'); hands(F, 'hand', 1.14, 700, left='fist')
    F.add('magma', U(seam(f, [[(0.070, 0.752), (0.096, 0.722), (0.088, 0.696)], [(0.096, 0.722), (0.140, 0.708), (0.152, 0.680)], [(-0.150, 0.746), (-0.112, 0.728), (-0.100, 0.700), (-0.056, 0.690)], [(-0.112, 0.728), (-0.080, 0.746)], [(0.062, 0.600), (0.086, 0.582), (0.078, 0.556)]]),
        seam(f, [[(0.120, 0.750), (0.090, 0.716), (0.104, 0.680)], [(0.090, 0.716), (0.052, 0.706)], [(-0.070, 0.652), (-0.100, 0.620), (-0.088, 0.586)], [(-0.100, 0.620), (-0.134, 0.612)]], -1)), 460, w_trunk, 'glow', h=0.0030, smooth=30, mat='glow')
    F.add('magmaArm', seam(arm, [[(0.040, 0.762), (0.018, 0.738), (-0.024, 0.744), (-0.040, 0.716)], [(0.018, 0.738), (0.030, 0.702), (0.008, 0.676)], [(-0.012, 0.660), (0.012, 0.640), (0.030, 0.650)]], 0), 230, w_arm, 'glow', h=0.0030, mirror=True, smooth=30, mat='glow')
    b = turned([(0.404, 0.200, 0.172, 0.160), (0.460, 0.196, 0.168, 0.156), (0.520, 0.193, 0.164, 0.154)], 2.5, r=0.006)
    F.add('belt', b, 280, w_waist, 'metal', h=0.0046, smooth=14, plane=0.045)
    for y0, y1 in ((0.400, 0.424), (0.500, 0.524)): F.add('beltRim', where(grown(b, 0.0075), lambda P, a=y0, c=y1: np.maximum(a - P[:, 1], P[:, 1] - c), k=0.002), 150, w_waist, 'belt', h=0.0040, smooth=20, inlay=('belt', lambda P, a=y0, c=y1: np.maximum(a - P[:, 1], P[:, 1] - c)))
    S_ = []
    for g in (38, 58, 122, 142):
        d = np.array([math.cos(math.radians(g)), 0, math.sin(math.radians(g))]); q = np.array(touch(b, tuple(np.array([0, 0.462, 0]) + d * 0.39), tuple(-d))); S_.append(shard(tuple(q - d * 0.010), tuple(q + d * 0.026), 0.0185, 0.45))
    F.add('beltStud', U(*S_), 90, w_waist, 'gold', h=0.0036, smooth=14)
    z = touch(b, (0, 0.462, 0.4), (0, 0, -1))[2]
    F.add('beltPlate', plate([(-0.070, 0.050), (0, 0.082), (0.070, 0.050), (0.060, -0.044), (0, -0.090), (-0.060, -0.044)], (0, 0.462, z + 0.006), (1, 0, 0), (0, 1, 0), 0.0100, 0.003), 70, w_waist, 'metal', h=0.0040, smooth=20, tone=lambda p, n: 0.86)
    m = np.array([0, 0.462, z + 0.022]); face_ = U(ball(tuple(m + (0, 0.012, 0)), (0.044, 0.040, 0.026)), block(tuple(m + (0, -0.026, 0.002)), (0.026, 0.026, 0.018), 0.008, taper=(1.4, 1.0)), cone(tuple(m + (0, 0.010, 0.022)), tuple(m + (0, -0.016, 0.030)), 0.0055, 0.0100), k=0.010)
    for q in (1, -1): face_ = cut(face_, ball(tuple(m + (q * 0.0185, 0.008, 0.026)), (0.0125, 0.0080, 0.010), rot=(0, 0, q * 18)), k=0.002)
    face_ = cut(face_, block(tuple(m + (0, -0.034, 0.024)), (0.0165, 0.0055, 0.010), 0.002), k=0.002)
    for q in (1, -1): face_ = U(face_, chain([(*(m + (q * 0.026, 0.040, 0.000)), 0.0115), (*(m + (q * 0.044, 0.056, 0.002)), 0.0095), (*(m + (q * 0.048, 0.080, 0.006)), 0.0015)]), cone(tuple(m + (q * 0.040, 0.010, -0.004)), tuple(m + (q * 0.070, 0.022, -0.004)), 0.0110, 0.0012), k=0.003)
    F.add('mask', face_, 420, w_waist, 'gold', h=0.0028, smooth=16, plane=0.018)
    F.add('maskEye', U(*[ball(tuple(m + (q * 0.0185, 0.008, 0.0165)), (0.0100, 0.0062, 0.0050)) for q in (1, -1)]), 40, w_waist, 'glow', h=0.0022, smooth=30, mat='glow')
    sk = torn_skirt(F, 0.262, 1.10, 'bottom', 0.062, 620); lo = grown(sk, 0.0125)
    F.add('loin', where(shell(lo, -0.011, 0.0), lambda P: np.maximum(np.abs(P[:, 0]) - 0.024 - 0.40 * np.clip(P[:, 1] - 0.195, 0, 0.14), np.maximum(0.195 + tatters(P) + 0.5 * np.abs(P[:, 0]) - P[:, 1], P[:, 1] - 0.448)), k=0.002), 380, w_hem, 'leather', h=0.0042, smooth=13, plane=0.04, tone=lambda p, n: 0.92)
    pauldron(F, 1.10, 'metal', 'metal', mirror=False, tris=340, lames=1); pw = lambda p: mix(bone('torso'), bone('armR'), 0.55)
    F.add('padSpike', U(shard((0.240, 0.850, -0.008), (0.292, 0.985, -0.014), 0.036, 0.22), shard((0.310, 0.795, 0.030), (0.402, 0.842, 0.052), 0.028, 0.24), shard((0.262, 0.800, 0.098), (0.306, 0.830, 0.172), 0.027, 0.24), shard((0.310, 0.790, -0.054), (0.392, 0.828, -0.094), 0.026, 0.24)), 130, pw, 'gold', h=0.0042, smooth=12)
    bracers(F, 'metal', 'metal', 340, 1.24)
    F.add('bracerPlate', plate([(-0.056, 0.030), (0, 0.072), (0.056, 0.030), (0.050, -0.052), (0, -0.074), (-0.050, -0.052)], (0.308, 0.552, 0.002), (0, 0, 1), (0.12, 0.993, 0), 0.0075, 0.003, dish=lambda uv: -3.0 * uv[:, 0] ** 2), 120, w_fore, 'metal', h=0.0040, mirror=True, smooth=16, plane=0.036, tone=lambda p, n: 0.88)
    F.add('bracerSpike', U(shard((0.300, 0.572, 0.004), (0.366, 0.592, 0.006), 0.0200, 0.22), *[shard((0.296, y, z_), (0.340, y + 0.008, z_ * 1.35), 0.0135, 0.24) for y, z_ in ((0.548, 0.034), (0.548, -0.030), (0.512, 0.022), (0.512, -0.020))]), 150, w_fore, 'gold', h=0.0034, mirror=True, smooth=12)
    thighs(F); hooves(F)
    gr = turned([(0.080, 0.072, 0.076, 0.076), (0.150, 0.075, 0.078, 0.080), (0.222, 0.086, 0.088, 0.088)], 2.5, r=0.005)
    F.add('greave', placed(gr, BOOT), 200, bone('shinR'), 'metal', h=0.0046, mirror=True, smooth=11, plane=0.040)
    for y0, y1 in ((0.076, 0.098), (0.200, 0.228)): F.add('greaveRim', placed(where(grown(gr, 0.0075), lambda P, a=y0, c=y1: np.maximum(a - P[:, 1], P[:, 1] - c), k=0.002), BOOT), 110, bone('shinR'), 'metal', h=0.0040, mirror=True, smooth=20, tone=lambda p, n: 1.18)
    F.add('knee', placed(plate([(-0.046, 0.030), (0, 0.056), (0.046, 0.030), (0.040, -0.026), (0, -0.052), (-0.040, -0.026)], (0, 0.218, 0.103), (1, 0, 0), (0, 0.99, 0.10), 0.0095, 0.003, dish=lambda uv: -4.0 * uv[:, 0] ** 2), BOOT), 90, bone('shinR'), 'metal', h=0.0038, mirror=True, smooth=16, plane=0.03, tone=lambda p, n: 1.08)
    return F

def high_demon():
    """What the High Demon has before other demons: a ram's horns round his ears, bone grown out of his shoulders, a burning sign on his breast."""
    F = Figure('kit:highDemon')
    ram([(0.056, 1.078, 0.014, 0.043), (0.122, 1.124, -0.014, 0.042), (0.196, 1.112, -0.052, 0.038), (0.236, 1.046, -0.062, 0.033), (0.236, 0.974, -0.026, 0.027), (0.222, 0.934, 0.040, 0.019), (0.234, 0.942, 0.104, 0.002)], 420, F)
    F.add('crest', U(*[shard((0, y, z), (0, y + dy, z + dz), r_, 0.25) for y, z, dy, dz, r_ in ((1.112, 0.050, 0.074, 0.014, 0.0170), (1.124, -0.004, 0.090, -0.020, 0.0200))]), 120, bone('head'), 'headCol', h=0.0036, smooth=12)
    pw = lambda p: mix(bone('torso'), bone('armR'), 0.70)
    F.add('boneSpike', U(shard((0.196, 0.790, -0.004), (0.262, 0.930, -0.030), 0.031, 0.22), shard((0.238, 0.762, 0.010), (0.345, 0.850, 0.000), 0.029, 0.22), shard((0.252, 0.728, 0.004), (0.338, 0.752, 0.000), 0.023, 0.22), shard((0.150, 0.800, -0.040), (0.176, 0.890, -0.080), 0.022, 0.24)), 150, pw, 'headCol', h=0.0042, mirror=True, smooth=12, tone=lambda p, n: 1.1)
    f = bare_trunk(Figure('kit:highDemon')); c = np.array([0, 0.655])
    ring_ = [(c[0] + 0.058 * math.sin(math.tau * i / 16), c[1] + 0.058 * math.cos(math.tau * i / 16)) for i in range(17)]; st = [(q * 0.022 * math.sin(math.pi * t), c[1] + 0.052 - 0.104 * t) for q in (1,) for t in np.linspace(0, 1, 7)]
    F.add('sigil', seam(f, [ring_, st, [(-x, y) for x, y in st]], 1, 0.0064), 420, w_trunk, 'glow', h=0.0028, smooth=30, mat='glow')
    F.add('vein', seam(f, [[(0.058, 0.690), (0.092, 0.712), (0.120, 0.704), (0.150, 0.726)], [(0.050, 0.648), (0.080, 0.622), (0.072, 0.592)], [(-0.058, 0.690), (-0.092, 0.712), (-0.120, 0.704), (-0.150, 0.726)], [(-0.050, 0.648), (-0.080, 0.622), (-0.072, 0.592)]], 1, 0.0060), 260, w_trunk, 'glow', h=0.0028, smooth=30, mat='glow')
    return F

def demon_miner():
    """The Demon Miner's gear: broken horns, a lamp on a band, a basket of burning ore on his back."""
    F = Figure('kit:demonMiner')
    ram([(0.060, 1.076, 0.020, 0.034), (0.100, 1.110, 0.016, 0.031), (0.120, 1.146, 0.006, 0.027)], 150, F)
    F.add('hornCut', U(*[rod_((0.119, 1.142, 0.007), (0.127, 1.158, 0.002), 0.0215, 0.0175, 0.003, 6)]), 40, bone('head'), 'fixed', h=0.0036, col=BONE, mirror=True, smooth=20)
    r0 = turned([(1.020, 0.1125, 0.118, 0.137), (1.064, 0.1120, 0.114, 0.137)], 2.0)
    F.add('band', where(shell(r0, -0.012, 0.004), lambda P: np.abs(P[:, 1] - 1.040) - 0.0150, k=0.003), 220, bone('head'), 'leather', h=0.0036, smooth=20, tone=lambda p, n: 0.72)
    F.add('lampRim', U(rod_((0, 1.044, 0.104), (0, 1.048, 0.146), 0.0330, 0.0370, 0.003, 8), rod_((0, 1.078, 0.124), (0, 1.094, 0.126), 0.0100, 0.0060, 0.002)), 130, bone('head'), 'gold', h=0.0034, smooth=18)
    F.add('lampLight', ball((0, 1.048, 0.146), (0.0270, 0.0270, 0.0120)), 60, bone('head'), 'glow', h=0.0030, smooth=40, mat='glow')
    bk = turned([(0.500, 0.105, 0.060, 0.060), (0.620, 0.125, 0.074, 0.074), (0.745, 0.140, 0.086, 0.086)], 2.8, cz=-0.222, r=0.004)
    rib = lambda P: 0.0080 * (1 - np.mod((P[:, 1] - 0.50) / 0.041, 1.0)); bs = bent(bk, rib, 0.01)
    F.add('basket', cut(bs, turned([(0.60, 0.100, 0.058, 0.058), (0.78, 0.126, 0.072, 0.072)], 2.8, cz=-0.222), k=0.003), 460, bone('torso'), 'leather', h=0.0040, smooth=20, tone=lambda p, n: 0.86 + 0.22 * math.sin(p[1] * 153))
    F.add('basketRim', cut(where(grown(bk, 0.0080), lambda P: np.abs(P[:, 1] - 0.728) - 0.014, k=0.003), turned([(0.60, 0.100, 0.058, 0.058), (0.78, 0.126, 0.072, 0.072)], 2.8, cz=-0.222), k=0.003), 170, bone('torso'), 'leather', h=0.0044, smooth=18, tone=lambda p, n: 0.70)
    F.add('rock', U(*[block((x, y, -0.222 + z_), (a_, a_ * 0.8, a_ * 0.9), 0.010, rot=(31 * i, 47 * i, 23 * i)) for i, (x, y, z_, a_) in enumerate(((-0.070, 0.742, 0.010, 0.042), (0.066, 0.746, -0.014, 0.046), (0.000, 0.756, 0.022, 0.044), (0.010, 0.744, -0.034, 0.040)))]), 180, bone('torso'), 'fixed', h=0.0048, col=(0.085, 0.070, 0.075), smooth=11, plane=0.03)
    F.add('ore', U(*[shard(a_, b_, r_) for a_, b_, r_ in (((-0.036, 0.745, -0.232), (-0.066, 0.862, -0.250), 0.026), ((0.040, 0.750, -0.205), (0.054, 0.838, -0.192), 0.021), ((0.080, 0.750, -0.246), (0.128, 0.822, -0.270), 0.020), ((-0.086, 0.750, -0.204), (-0.136, 0.806, -0.188), 0.017), ((0.010, 0.750, -0.250), (0.014, 0.824, -0.292), 0.019))]), 160, bone('torso'), 'glow', h=0.0042, smooth=12, mat='glow')
    return F

FIGURES.update({'kit:pitLord': pit_lord, 'kit:highDemon': high_demon, 'kit:demonMiner': demon_miner, 'kit:frostGiant': frost_giant, 'kit:frostJarl': frost_jarl, 'kit:cyclops': cyclops})
_GB = {k: v for k, v in _BODY.items()}
LOW['kit:frostGiant'] = {**_GB, **dict(hair=118, trunk=124, warpaint=0, arm=44, strap='inlay', belt=Tube(12, (0.04, 0.96)), beltFur=0, ringBuckle=24, skirt=84, skirtFur=34, furPad=58, ice=28, iceArm=14, thigh=26, boot=46, sole=8, furTop=34, furLow=0, thong=0)}
LOW['kit:frostJarl'] = {**_KHEAD, **dict(band=50, bandStud=0, icicle=64, gemRim=8, gem=8, beard=110, moustache=20, braid=84, ring=20, padIce=30, runeRim=0, rune=40, furTop=32)}
LOW['kit:cyclops'] = {**_KHEAD, **_GB, **dict(eye=24, iris=12, pupil=8, glint=0, lash=14, lid=16, horn=22, tusk=8, trunk=150, arm=48, sash=92, skirt=84, skirtFur=80, head=(400, 75), rope=Tube(12, (0.14, 0.78)), ropeEnd=16, skull=36, cord=0, neckTooth=28, cuffWrap=Tube(7, (0.03, 0.97)), thigh=26, leg=26, foot=40)}
LOW['kit:pitLord'] = {**_GB, **dict(horn=40, hornRing=14, beard=74, trunk=112, arm=44, magma=40, magmaArm=18, belt=Tube(12, (0.04, 0.96)), beltRim='inlay', beltStud=0, beltPlate=8, mask=44, maskEye=0, skirt=72, loin=30, pad=50, padRim='inlay', padNeck='inlay', lame=0, padSpike=20, bracer=Tube(7, (0.03, 0.97)), bracerRim=0, bracerPlate=10, bracerSpike=14, thigh=24, leg=0, foot=18, hoof=22, greave=Tube(7, (0.03, 0.97)), greaveRim=0, knee=10)}
LOW['kit:highDemon'] = dict(horn=54, crest=12, boneSpike=20, sigil=56, vein=0)
LOW['kit:demonMiner'] = dict(horn=26, hornCut=8, band=40, lampRim=24, lampLight=12, basket=64, basketRim=40, rock=20, ore=34)
_face('cyclops', 'kit:cyclops', ' tusk horn iris pupil glint', glow=True); del KIT['eyes_cyclops']
KIT.update({
    'horns_banded': [('kit:pitLord', 'horn hornRing', {})], 'beard_ember': [('kit:pitLord', 'beard', {})], 'body_pit': [('kit:pitLord', 'trunk arm belt beltRim beltStud beltPlate mask skirt loin', {})], 'pit_glow': [('kit:pitLord', 'magma magmaArm maskEye', {}, {'mat': 'glow'})],
    'pad_pit': [('kit:pitLord', 'pad padRim padNeck lame padSpike', {})], 'bracers_pit': [('kit:pitLord', 'bracer bracerRim bracerPlate bracerSpike', {})], 'legs_hoof': [('kit:pitLord', 'thigh leg foot hoof', {'legs': 'skin'})], 'greaves': [('kit:pitLord', 'greave greaveRim knee', {})],
    'horns_ram': [('kit:highDemon', 'horn crest', {})], 'bone_spikes': [('kit:highDemon', 'boneSpike', {})], 'sigil': [('kit:highDemon', 'sigil vein', {}, {'mat': 'glow'})],
    'horns_stub': [('kit:demonMiner', 'horn hornCut', {})], 'lamp': [('kit:demonMiner', 'band lampRim', {}), ('kit:demonMiner', 'lampLight', {}, {'mat': 'glow'})], 'ore_basket': [('kit:demonMiner', 'basket basketRim rock', {}), ('kit:demonMiner', 'ore', {}, {'mat': 'glow'})],
    'body_frost': [('kit:frostGiant', 'trunk warpaint arm strap belt beltFur ringBuckle skirt skirtFur furPad ice iceArm', {})], 'legs_bare': [('kit:cyclops', 'thigh leg foot', {'legs': 'skin', 'boot': 'skin'})], 'thighs': [('kit:frostGiant', 'thigh', {})],
    'under_mane': [('kit:frostGiant', 'hair', {})], 'boots_fur': [('kit:frostGiant', 'boot sole furTop furLow thong', {})], 'fur_shins': [('kit:frostJarl', 'furTop', {'trim': 'beard'})], 'cape_frost': [('look:sbMasterBeastcaller', 'drape', {}), ('look:sbMasterBeastcaller', 'furCollar', {'fixed': 'beard'})],
    'crown_ice': [('kit:frostJarl', 'band bandStud icicle gemRim', {})], 'crown_ice_glow': [('kit:frostJarl', 'gem', {}, {'mat': 'glow'})], 'beard_braids': [('kit:frostJarl', 'beard moustache braid', {'hair': 'beard'}), ('kit:frostJarl', 'ring', {})],
    'ice_pads': [('kit:frostJarl', 'padIce', {})], 'rune_chest': [('kit:frostJarl', 'runeRim', {}), ('kit:frostJarl', 'rune', {}, {'mat': 'glow'})],
    'body_hide': [('kit:cyclops', 'trunk arm sash skirt skirtFur rope ropeEnd skull cord neckTooth cuffWrap', {})],
})
