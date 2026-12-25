"""
The serpent folk on the naga's rig (hips, torso, head, three tail bones, two arms): one body, one tail, one head with what makes each of
them who it is. Roles: 'top' scales, 'bottom' the darker back, 'trim' the belly's plates, 'cape' fins, 'gold', 'leather', 'ribbon' cloth.
"""
def w_serp(p):
    x, y, z = p
    tail = ramp(-z, 0.02, 0.22) * ramp(y, 0.40, 0.22)
    if tail > 0 and z < -0.02:
        if z > -0.33: return mix(bone('hips'), bone('tail1'), smooth01(tail))
        if z > -0.60: return mix(bone('tail1'), bone('tail2'), smooth01(ramp(-z, 0.33, 0.47)))
        return mix(bone('tail2'), bone('tail3'), smooth01(ramp(-z, 0.66, 0.82)))
    return mix(bone('hips'), bone('torso'), smooth01(ramp(y, 0.40, 0.56)))
w_neck = lambda p: mix(bone('torso'), bone('head'), smooth01(ramp(p[1], 0.86, 0.95)))
def w_sarm(p): return mix(mix(bone('torso'), bone('armR'), ramp(p[0] + max(0.0, 0.73 - p[1]), 0.120, 0.240)), bone('foreR'), smooth01(ramp(p[1], 0.665, 0.595)))

def serp_body(A, char, chest=1.0, waist=1.0, fem=False, belly=True, tail_tip=(0, 0.075, -1.13)):
    q = 0.86 if fem else 1.0
    body = turned([(0.02, 0.150, 0.165, 0.10), (0.12, 0.170, 0.185, 0.14), (0.26, 0.165 * waist, 0.172, 0.150), (0.42, 0.138 * waist, 0.132, 0.128), (0.55, 0.142 * waist * q, 0.128, 0.120), (0.68, 0.182 * chest * q, 0.140, 0.138), (0.78, 0.196 * chest * q, 0.128, 0.142), (0.85, 0.120, 0.088, 0.100), (0.885, 0.080, 0.070, 0.080)], 2.2, r=0.02)
    tl = chain([(0, 0.150, -0.030, 0.152), (0, 0.128, -0.220, 0.132), (0, 0.112, -0.440, 0.112), (0, 0.090, -0.700, 0.086), (0, 0.070, -0.920, 0.056), (*tail_tip, 0.020)], k=0.03)
    f = U(body, tl, k=0.05)
    if belly: f = scutes(f, lambda P: P[:, 2], 0.085, 0.0050, lambda P: np.clip((-P[:, 2] - 0.20) / 0.04, 0, 1))
    if chest > 0.9 and not fem:
        for s in (1, -1): f = U(f, ball((s * 0.075, 0.715, 0.112), (0.078, 0.056, 0.036)), k=0.022)
    f = where(f, lambda P: 0.002 - P[:, 1], k=0.012)
    def role(p, n):
        if p[2] < -0.10 and p[1] < 0.035: return 'trim'
        return 'bottom' if n[2] < -0.45 and p[1] > 0.30 and abs(p[0]) < 0.10 or p[2] < -0.15 and n[1] > 0.80 else 'top'
    A('trunk', f, 3000, 900, w_serp, role, 0.0076, smooth=15, plane=0.062, tone=lambda p, n: 0.84 + 0.18 * ramp(p[1], 0.04, 0.30))
    # The belly's plates: a layer of their own, so their edge is a clean line.
    g = lambda P: np.maximum(np.abs(P[:, 0]) - (0.112 - 0.17 * np.maximum(P[:, 1] - 0.62, 0)) * q, np.maximum(0.015 - P[:, 2], P[:, 1] - 0.868))
    pl = scutes(grown(f, 0.0045), lambda P: P[:, 1] + 0.16 * np.abs(P[:, 0]), 0.072, 0.0050, lambda P: np.clip((0.80 - P[:, 1]) / 0.03, 0, 1))
    A('belly', where(shell(pl, -0.012, 0.0), g, k=0.003), 900, 'inlay', w_serp, 'trim', 0.0060, smooth=15, inlay=('trunk', g), tone=lambda p, n: (0.84 + 0.18 * ramp(p[1], 0.04, 0.30)) * (0.90 + 0.12 * (1 - saw((p[1] + 0.16 * abs(p[0])) / 0.072)) if p[1] < 0.80 else 1.0))
    return f
def serp_arms(A, char, k=1.0, claws=True, left='open', bulk=1.0):
    up = U(ball((0.212, 0.762, 0.0), (0.076 * bulk, 0.070, 0.072 * bulk)), cone((0.226, 0.745, 0), (0.236, 0.640, 0), 0.062 * bulk, 0.052), ball((0.244, 0.705, 0.010), (0.050 * bulk, 0.060, 0.056)), k=0.03)
    fo = cone((0.236, 0.640, 0), (0.235, 0.535, 0.004), 0.056 * bulk, 0.045)
    A('arm', U(up, fo, k=0.02), 620, 130, w_sarm, 'top', 0.0052, mirror=True, smooth=15, plane=0.045)
    fz = monster_fist('weapon', char, 0.95, 34)
    A('fist', U(fz, cone((0.235, 0.545, 0.004), (0.235, 0.505, 0.026), 0.040, 0.036), k=0.008), 620, 150, 'handR', 'top', 0.0038, smooth=16)
    m = Matrix.Translation(Vector((-0.235, 0.535, 0.004))) @ Matrix.Rotation(math.pi, 4, 'Y') @ Matrix.Scale(-1, 4, Vector((0, 0, 1)))
    A('palm', placed(open_hand(), m, 0.98 * k), 560, 140, 'handL', 'top', 0.0038, smooth=16)
    if claws:
        C = [(0.034, 0.94), (0.010, 1.05), (-0.014, 1.0), (-0.036, 0.84)]
        A('nail', U(*[lock((-0.235 + 0.018, 0.535 - 0.135 * l, 0.004 + z * 1.15), (-0.235 + 0.026, 0.535 - 0.158 * l, 0.006 + z * 1.18), (-0.235 + 0.044, 0.535 - 0.180 * l, 0.008 + z * 1.2), 0.0085, 0.0075, (0, 0, 1), end=0.1) for z, l in C]), 64, 20, 'handL', 'metal', 0.0028, smooth=26)
def serp_head(A, brow=1.0, snout=1.0, eye='gold', eye_mat='flat', fang=True, wide=1.0, pale=True):
    """A blunt snake's head on a thick neck: brows, a long mouth, nostrils. Returns the skull."""
    neck = chain([(0, 0.800, -0.012, 0.098), (0, 0.905, -0.006, 0.090), (0, 1.030, 0.010, 0.100)], k=0.02)
    sk = U(ball((0, 1.105, 0.045), (0.142 * wide, 0.128, 0.150)), ball((0, 1.060, 0.110), (0.128 * wide, 0.080, 0.120)), k=0.04)
    z1 = 0.105 + 0.125 * snout
    sk = U(sk, block((0, 1.052, z1), (0.090 * wide, 0.050, 0.088 * snout), 0.034, taper=(0.86, 0.94)), k=0.035)
    for q in (1, -1): sk = U(sk, ball((q * 0.074 * wide, 1.172, 0.140), (0.058, 0.021 * brow, 0.050), rot=(16, 0, -20 * q)), ball((q * 0.050, 1.092, z1 + 0.070 * snout), (0.024, 0.014, 0.022)), k=0.016)
    line = lambda P: P[:, 1] - 1.034 + 0.16 * np.maximum(0.16 - P[:, 2], 0) * 0 - 0.10 * np.maximum(0.17 - P[:, 2], 0) - 0.05 * np.abs(P[:, 0])
    sk = cut(sk, where(ball((0, 1.03, 0.20), (0.2, 0.2, 0.19)), lambda P: np.maximum(np.abs(line(P)) - 0.0055, 0.07 - P[:, 2])), k=0.003)
    for q in (1, -1): sk = cut(sk, ball((q * 0.036, 1.090, z1 + 0.090 * snout), (0.0085, 0.0070, 0.014)), k=0.003)
    f = U(neck, sk, k=0.04)
    f = scutes(f, lambda P: P[:, 1], 0.045, 0.0034, lambda P: np.clip((P[:, 2] - 0.02) / 0.03, 0, 1) * np.clip((0.99 - P[:, 1]) / 0.02, 0, 1))
    role = lambda p, n: 'trim' if pale and (p[1] < 1.032 + 0.05 * abs(p[0]) and p[2] > 0.10 or p[1] < 0.99 and p[2] > 0.03 and abs(p[0]) < 0.075) else 'bottom' if n[1] > 0.75 and p[2] < 0.10 or n[2] < -0.6 else 'top'
    A('head', f, 1900, (620, 40), w_neck, role, 0.0058, smooth=15, plane=0.046)
    if fang: A('fang', U(lock((0.040, 1.046, z1 + 0.072 * snout), (0.042, 1.026, z1 + 0.080 * snout), (0.040, 0.996, z1 + 0.074 * snout), 0.0100, 0.0090, (0, 0, 1), end=0.08), lock((0.064, 1.028, z1 + 0.018), (0.069, 1.046, z1 + 0.020), (0.068, 1.066, z1 + 0.016), 0.0085, 0.0080, (0, 0, 1), end=0.08)), 48, 14, 'head', 'fixed', 0.0030, col=TOOTH, mirror=True, smooth=26)
    slit_eye(A, sk, 0.076 * wide, 1.136, (0.44, 0.16, 0.88), 1.10, 18, eye, eye_mat, pupil=eye_mat == 'flat')
    return f
def ear_fin(A, k=1.0, role='cape', at=(0.118, 1.105, 0.02), n=4, up=1.0):
    r = np.array(at); T = [r + np.array([0.060, 0.135 * up, -0.055]) * k, r + np.array([0.118, 0.080 * up, -0.075]) * k, r + np.array([0.128, 0.005, -0.075]) * k, r + np.array([0.085, -0.062, -0.055]) * k][:n]
    A('earFin', web(r, T, 0.0050, 0.0105, 0.34), 300, 64, 'head', role, 0.0050, mirror=True, smooth=22)
def crest(A, pts, role='cape', name='crest', w='head', low_=64, tris=300, ray=0.0105):
    """A fin along the spine: rows of (foot, tip) from front to back."""
    A(name, web([a for a, _ in pts], [b for _, b in pts], 0.0052, ray, 0.30), tris, low_, w, role, 0.0052, smooth=22)
def tail_fin(A, role='cape', k=1.0, at=(0, 0.078, -1.02)):
    r = np.array(at); T = [r + np.array(q) * k for q in ((0.020, 0.190, -0.150), (0.045, 0.120, -0.205), (0.030, 0.045, -0.175), (-0.005, 0.0, -0.13))]
    A('tailFin', U(web(r, T, 0.0052, 0.011, 0.34), web(r, [t * (-1, 1, 1) + (0, 0.0, 0) for t in T[:3]], 0.0052, 0.011, 0.34)), 420, 84, 'tail3', role, 0.0054, smooth=22)
def collar(A, y=0.838, R=(0.128, 0.120), r=0.020, role='gold', gem=True, flat=1.5):
    A('collar', hoop((0, y, -0.004), (0, 1, 0.20), R, r, flat), 340, 92, 'torso', role, 0.0058, smooth=22)
    if gem: A('gem', shard((0, y + 0.006, 0.122), (0, y - 0.062, 0.146), 0.021, 0.5), 60, 16, 'torso', 'glow', 0.0040, smooth=18, mat='glow')
def cuff(A, role='gold', y=0.585, r=0.062, tall=0.030, low_=56, name='cuff', w='foreR'):
    f = cut(U(rod_((0.236, y - tall, 0.003), (0.236, y + tall, 0), r * 0.94, r * 1.08), hoop((0.236, y + tall, 0), (0, 1, 0), r * 1.06, 0.0080), hoop((0.236, y - tall, 0.002), (0, 1, 0), r * 0.94, 0.0080)), rod_((0.236, y - tall * 2, 0.003), (0.236, y + tall * 2, 0), r * 0.70), k=0.003)
    A(name, f, 260, low_, w, role, 0.0050, mirror=True, smooth=22)
def sash(A, trunk, x=0.60, y=0.80, at=0.655, half=0.020, role='leather', name='sash'):
    """A strap over the right shoulder, laid on the chest and the back."""
    n = math.hypot(x, y); g = lambda P: np.abs((P[:, 0] * x * np.where(P[:, 2] > -0.02, 1, 1) + (P[:, 1] - at) * -y) / n) - half
    A(name, where(shell(trunk, -0.004, 0.0115), lambda P: np.maximum(g(P), np.maximum(0.50 - P[:, 1], P[:, 1] - 0.842)), k=0.003), 420, 104, w_serp, role, 0.0052, smooth=20)
def waist_belt(A, trunk, y=0.500, half=0.022, role='leather', name='belt', lift=0.0125):
    A(name, where(shell(trunk, -0.004, lift), lambda P: np.maximum(np.abs(P[:, 1] - y - 0.10 * P[:, 2] * 0) - half, -P[:, 1] + 0.4), k=0.003), 300, 80, w_serp, role, 0.0054, smooth=20)
def trident(P, lod):
    """A three-pronged spear, its shaft bound at the grip."""
    n = lod_n(lod, 8, 5)
    solid(P, [row(_rz(z, r, n), WP, 'wood', sh, axis=(0, 0, z)) for z, r, sh in ((-0.190, 0.014, 0.8), (-0.170, 0.021, 0.9), (0.640, 0.018, 1.05), (0.660, 0.014, 1.0))])
    for z in ((-0.045, 0.045, 0.600) if not lod else (0.0, 0.600)): solid(P, [row(_rz(z + d, r, n), WP, 'gold', sh, axis=(0, 0, z + d)) for d, r, sh in ((0, 0.020, 0.8), (0.006, 0.029, 1.0), (0.034, 0.029, 1.1), (0.040, 0.020, 0.9))])
    box(P, (0, 0, 0.668), (0.082, 0.014, 0.016), WP, 'gold', 1.0)
    for x, top_ in ((-0.072, 0.880), (0, 0.980), (0.072, 0.880)):
        solid(P, [row([(x - w, 0, z), (x, -t, z), (x + w, 0, z), (x, t, z)], WP, 'metal', sh, axis=(x, 0, z)) for z, w, t, sh in ((0.672, 0.013, 0.010, 0.8), (top_ - 0.115, 0.013, 0.010, 0.95), (top_ - 0.095, 0.028, 0.012, 1.05), (top_, 0.002, 0.002, 1.25))])
HELD['trident'] = trident

HEAD_K, HEAD_C, HEAD_TO = 1.30, np.array([0, 1.10, 0.03]), np.array([0, 1.105, 0.02])
def big_head(A):
    """The head was modelled at a person's size: everything on it (its roles and tones too) 1.3 times as big, on a short neck."""
    M = Matrix.Translation(Vector(HEAD_TO - HEAD_C * HEAD_K)); back = lambda p: tuple((np.array(p) - HEAD_TO) / HEAD_K + HEAD_C)
    def B(name, f, tris, low_, w, role, h, **kw):
        if w not in ('head', w_neck): return A(name, f, tris, low_, w, role, h, **kw)
        if callable(role): r0 = role; role = lambda p, n: r0(back(p), n)
        A(name, placed(f, M, HEAD_K), tris, low_, w, role, h * 1.15, **kw)
    return B

def naga_figure(char):
    F = Figure(char); A = big_head(maker(F))
    t = serp_body(A, char); serp_arms(A, char); h = serp_head(A)
    ear_fin(A, 1.05)
    A('ridge', row_of(h, [(0, 1.6, 0.115), (0, 1.6, 0.045), (0, 1.6, -0.03)], (0, -1, 0), (0.070, 0.095, 0.080), (0.030, 0.034, 0.030), (0, 0, -0.7), 0.012), 150, 36, 'head', 'metal', 0.0056, smooth=18)
    tail_fin(A); collar(A); cuff(A); sash(A, t); waist_belt(A, t)
    return F
def oracle_figure(char):
    F = Figure(char); A = big_head(maker(F))
    t = serp_body(A, char, 0.92, 0.94, fem=True); serp_arms(A, char, 0.92, bulk=0.84); h = serp_head(A, 0.8, 0.86, 'eyeGlow', 'glow', fang=False, wide=0.92)
    hood = [(0, 0.255), (0.095, 0.235), (0.170, 0.160), (0.196, 0.060), (0.172, -0.050), (0.110, -0.140), (0.060, -0.185)]
    poly = hood + [(-x, y) for x, y in hood[1:]][::-1]
    H = plate(poly, (0, 1.095, -0.055), (1, 0, 0), (0, 1, 0), 0.020, 0.016, dish=lambda uv: 0.055 - 0.9 * uv[:, 0] ** 2 * -1.6)
    A('cobra', H, 700, 170, w_neck, lambda p, n: 'trim' if n[2] > 0.3 and abs(p[0]) < 0.105 else 'ribbon' if n[2] > 0.3 and abs(p[0]) < 0.150 else 'top', 0.0062, smooth=17, plane=0.05)
    A('crown', U(where(shell(h, -0.004, 0.018), lambda P: np.maximum(np.abs(P[:, 1] - 1.185 + 0.10 * (P[:, 2] - 0.10)) - 0.022, 0.0 - P[:, 2])), *[beam((x, 1.185, 0.125 - abs(x) * 0.25), (x * 1.25, 1.185 + ln, 0.110 - abs(x) * 0.3), 0.017, 0.010, (1, 0, 0), 0.004, 0.72) for x, ln in ((0.024, 0.215), (-0.024, 0.215), (0.066, 0.140), (-0.066, 0.140))]), 420, 110, 'head', 'gold', 0.0050, smooth=22)
    A('crownGem', shard((0, 1.165, 0.180), (0, 1.232, 0.160), 0.018, 0.5), 50, 14, 'head', 'glow', 0.0036, smooth=18, mat='glow')
    A('collar', U(*[where(shell(t, 0.0, 0.016 - 0.003 * i), lambda P, y=y: np.abs(P[:, 1] - y) - 0.020, k=0.003) for i, y in enumerate((0.850, 0.812))]), 420, 110, 'torso', 'gold', 0.0056, smooth=20)
    cuff(A, y=0.590, r=0.052, tall=0.026, low_=50); cuff(A, y=0.700, r=0.058, tall=0.013, low_=44, name='armlet', w='armR')
    bust = U(*[ball((s * 0.066, 0.720, 0.108), (0.060, 0.052, 0.046)) for s in (1, -1)], k=0.012)
    A('bust', U(bust, where(shell(t, -0.003, 0.010), lambda P: np.abs(P[:, 1] - 0.705) - 0.020), k=0.008), 420, 104, 'torso', 'ribbon', 0.0052, smooth=18)
    wrap = where(shell(t, -0.004, 0.022), lambda P: np.maximum(P[:, 1] - 0.520, 0.360 + 0.30 * np.abs(P[:, 0]) - 0.10 * (P[:, 2] < 0) - P[:, 1]))
    wrap = bent(wrap, lambda P: 0.0060 * np.sin((P[:, 1] + 0.25 * P[:, 0]) * 105), 0.01)
    A('wrap', U(wrap, plate([(-0.050, 0.06), (0.050, 0.06), (0.042, -0.16), (0.0, -0.215), (-0.042, -0.16)], (0, 0.440, 0.158), (1, 0, 0), (0, 0.99, 0.10), 0.0085, 0.005), k=0.01), 620, 150, w_serp, 'ribbon', 0.0058, smooth=18)
    A('ridge', row_of(t, [(0, 1.0, z) for z in (-0.20, -0.36, -0.52, -0.68, -0.84)], (0, -1, 0), (0.075, 0.080, 0.080, 0.070, 0.060), 0.022, (0, 0, -0.6), 0.012), 200, 50, w_serp, 'cape', 0.0054, smooth=20)
    A('tailCrystal', U(shard((0, 0.070, -1.02), (0, 0.290, -1.19), 0.034), shard((0.02, 0.070, -0.98), (0.075, 0.220, -1.08), 0.026), shard((-0.02, 0.070, -0.98), (-0.070, 0.180, -1.10), 0.024)), 150, 42, 'tail3', 'cape', 0.0054, smooth=18)
    A('orb', ball((-0.235, 0.490, 0.120), 0.058), 160, 44, 'handL', 'glow', 0.0056, smooth=40, mat='glow')
    return F
def demon_figure(char):
    F = Figure(char); A = big_head(maker(F))
    t = serp_body(A, char, 1.12, 1.10); serp_arms(A, char, 1.06, bulk=1.16)
    neck = chain([(0, 0.800, -0.012, 0.122), (0, 0.910, 0.0, 0.120), (0, 1.030, 0.020, 0.120)], k=0.02)
    sk = U(ball((0, 1.105, 0.050), (0.158, 0.130, 0.160)), ball((0, 1.045, 0.120), (0.150, 0.086, 0.130)), k=0.04)
    for q in (1, -1): sk = U(sk, ball((q * 0.078, 1.172, 0.150), (0.066, 0.024, 0.050), rot=(16, 0, -24 * q)), k=0.016)
    gape = lambda P: np.abs(P[:, 1] - 1.040 + 0.45 * np.abs(P[:, 0]) ** 1.4) - 0.0170
    sk = cut(sk, where(ball((0, 1.04, 0.20), (0.175, 0.2, 0.17)), lambda P: np.maximum(gape(P), 0.12 - P[:, 2])), k=0.005)
    sk = U(sk, ball((0, 0.992, 0.165), (0.118, 0.034, 0.090)), k=0.020)
    f = U(neck, sk, k=0.04)
    A('head', f, 1900, (620, 40), w_neck, lambda p, n: 'fixed' if False else 'trim' if p[1] < 1.012 and p[2] > 0.06 else 'bottom' if n[2] < -0.5 else 'top', 0.0060, smooth=15, plane=0.050)
    A('gum', where(ball((0, 1.040, 0.110), (0.140, 0.050, 0.150)), lambda P: P[:, 1] - 1.075), 80, 24, 'head', 'fixed', 0.0070, col=GUM, smooth=30)
    T = [lock((x, 0.998 - 0.05 * abs(x), 0.250 - 0.9 * x * x * 3), (x, 1.020 - 0.05 * abs(x), 0.262 - 0.9 * x * x * 3), (x, 1.020 + ln, 0.256 - 0.9 * x * x * 3), 0.0105, 0.0085, (0, 0, 1), end=0.08) for x, ln in ((-0.092, 0.050), (-0.052, 0.034), (-0.018, 0.026), (0.018, 0.026), (0.052, 0.034), (0.092, 0.050))]
    T += [lock((x, 1.070, 0.262 - 2.5 * x * x), (x, 1.052, 0.268 - 2.5 * x * x), (x, 1.026, 0.262 - 2.5 * x * x), 0.0090, 0.0075, (0, 0, 1), end=0.08) for x in (-0.070, -0.034, 0.0, 0.034, 0.070)]
    A('fang', U(*T), 230, 66, 'head', 'fixed', 0.0034, col=TOOTH, smooth=26)
    slit_eye(A, sk, 0.074, 1.128, (0.44, 0.16, 0.88), 1.10, 18, 'eyeGlow', 'glow', pupil=False)
    ear_fin(A, 0.92, at=(0.136, 1.090, 0.02), n=4)
    A('horn', spike((0, 1.215, 0.110), (0, 1.335, 0.095), 0.020), 40, 10, 'head', 'cape', 0.0044, smooth=20)
    crest(A, [((0, 1.200, 0.02), (0, 1.375, -0.045)), ((0, 1.150, -0.08), (0, 1.300, -0.185)), ((0, 1.060, -0.09), (0, 1.170, -0.265))])
    crest(A, [((0, 0.930, -0.100), (0, 1.010, -0.265)), ((0, 0.800, -0.120), (0, 0.840, -0.275)), ((0, 0.660, -0.115), (0, 0.670, -0.250)), ((0, 0.540, -0.110), (0, 0.520, -0.200))], name='backFin', w='torso', low_=56)
    A('armFin', web([(0.272, 0.640, -0.030), (0.268, 0.600, -0.030), (0.262, 0.560, -0.026)], [(0.345, 0.700, -0.095), (0.352, 0.625, -0.105), (0.318, 0.562, -0.080)], 0.0046, 0.0085, 0.3), 170, 38, 'foreR', 'cape', 0.0046, mirror=True, smooth=22)
    tail_fin(A, k=1.08)
    R = hoop((0, 0.862, 0.004), (0, 1, 0.26), (0.142, 0.136), 0.0135)
    A('rope', bent(R, lambda P: 0.0032 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 26 + P[:, 1] * 260), 0.005), 360, 84, 'torso', 'leather', 0.0050, smooth=20)
    A('charm', ball((0, 0.768, 0.150), (0.024, 0.026, 0.014)), 60, 16, 'torso', 'ribbon', 0.0040, smooth=28)
    g = np.random.RandomState(4); B = []
    for i in range(7):
        a, b = g.uniform(0.1, 1.2), g.uniform(-1.0, 1.0); d = unit_((math.cos(b) * math.sin(a) + 0.25, math.cos(a) + 0.15, math.sin(b))); c = np.array([0.212, 0.762, 0]) + d * np.array([0.088, 0.070, 0.083]); r = g.uniform(0.014, 0.021)
        B.append(cut(cone(c - d * 0.006, c + d * r * 1.1, r * 1.15, r * 0.80), ball(c + d * r * 1.7, r * 0.72), k=0.002))
    A('barnacle', U(*B), 330, 84, 'armR', 'gold', 0.0042, mirror=True, smooth=22)
    lf = lambda a, b, w: lock(a, (np.array(a) + np.array(b)) / 2 + (0, 0.018, 0), b, w, 0.006, (0, 0.6, 1), end=0.1)
    A('weed', U(lf((-0.180, 0.830, 0.03), (-0.300, 0.925, 0.05), 0.026), lf((-0.170, 0.835, 0.0), (-0.255, 0.965, -0.01), 0.024), lf((-0.190, 0.820, 0.05), (-0.285, 0.800, 0.115), 0.022)), 130, 34, 'torso', 'wing', 0.0048, smooth=20)
    return F
def hydraling_figure(char):
    F = Figure(char); A = big_head(maker(F))
    t = serp_body(A, char, 1.0); serp_arms(A, char); h = serp_head(A, 1.15, 1.06, wide=1.04)
    ear_fin(A, 0.86, n=3, up=1.15)
    crest(A, [((0, 1.215, 0.10), (0, 1.350, 0.075)), ((0, 1.215, 0.0), (0, 1.400, -0.060)), ((0, 1.150, -0.085), (0, 1.300, -0.195)), ((0, 1.040, -0.090), (0, 1.140, -0.235)), ((0, 0.930, -0.095), (0, 0.985, -0.215))], low_=84, tris=420)
    A('ridge', row_of(t, [(0, 1.0, z) for z in (-0.20, -0.32, -0.44, -0.56, -0.68, -0.80, -0.92)], (0, -1, 0), (0.055, 0.062, 0.062, 0.058, 0.052, 0.046, 0.036), 0.026, (0, 0, -0.7), 0.012), 240, 66, w_serp, 'cape', 0.0054, smooth=20)
    sash(A, t); waist_belt(A, t, 0.560, 0.018, lift=0.0175)
    A('sashB', where(shell(t, -0.0075, 0.0072), lambda P: np.maximum(np.abs((-P[:, 0] * 0.60 - (P[:, 1] - 0.655) * 0.80)) - 0.020, np.maximum(0.50 - P[:, 1], P[:, 1] - 0.842)), k=0.003), 420, 104, w_serp, 'leather', 0.0052, smooth=20)
    A('collar', hoop((0, 0.845, -0.004), (0, 1, 0.20), (0.122, 0.116), 0.0155, 1.5), 300, 80, 'torso', 'leather', 0.0056, smooth=22)
    return F
def scale_rows(form, y0, y1, step, n, d_of, w=0.034, long_=0.062):
    """Overlapping pointed scales down a back."""
    R = []
    for j, y in enumerate(np.arange(y1, y0, -step)):
        for i in range(n):
            a = math.radians(-62 + 124 * (i + 0.5 * (j % 2)) / (n - 0.5)); d = np.array([math.sin(a), 0.12, -math.cos(a)])
            R.append((np.array([0, y, 0.0]) + d * 0.05, d, (math.sin(a) * 0.1, -1, 0.05), long_))
    return tufts(form, R, w, 0.012, 0.004, 0.008)
def leviathan_figure(char):
    F = Figure(char); A = big_head(maker(F))
    t = serp_body(A, char, 1.10, 1.05); serp_arms(A, char, 1.02, bulk=1.10); h = serp_head(A, 1.2, 1.12, 'eyeGlow', 'glow', wide=1.06)
    A('scales', scale_rows(t, 0.44, 0.84, 0.068, 5, None), 900, 190, w_serp, 'bottom', 0.0056, smooth=18)
    ear_fin(A, 1.10)
    an = [chain([(q * 0.070, 1.200, 0.010, 0.026), (q * 0.105, 1.290, -0.020, 0.022), (q * 0.118, 1.370, -0.055, 0.015), (q * 0.105, 1.445, -0.060, 0.004)], k=0.008) for q in (1, -1)]
    an += [chain([(q * 0.104, 1.285, -0.018, 0.017), (q * 0.158, 1.335, -0.020, 0.013), (q * 0.180, 1.395, -0.030, 0.004)], k=0.006) for q in (1, -1)]
    A('antler', U(*an, k=0.006), 420, 100, 'head', 'cape', 0.0054, smooth=20)
    A('horn', spike((0, 1.205, 0.110), (0, 1.320, 0.080), 0.022), 40, 10, 'head', 'bottom', 0.0044, smooth=20)
    crest(A, [((0, 1.200, -0.02), (0, 1.350, -0.120)), ((0, 1.110, -0.090), (0, 1.230, -0.230)), ((0, 0.985, -0.088), (0, 1.070, -0.265))])
    crest(A, [((0, 0.900, -0.105), (0, 0.960, -0.275)), ((0, 0.780, -0.125), (0, 0.800, -0.285)), ((0, 0.640, -0.115), (0, 0.630, -0.255)), ((0, 0.520, -0.110), (0, 0.490, -0.200))], name='backFin', w='torso', low_=56)
    A('armFin', web([(0.272, 0.640, -0.030), (0.268, 0.600, -0.030), (0.262, 0.560, -0.026)], [(0.345, 0.700, -0.095), (0.352, 0.625, -0.105), (0.318, 0.562, -0.080)], 0.0046, 0.0085, 0.3), 170, 38, 'foreR', 'cape', 0.0046, mirror=True, smooth=22)
    A('beard', U(*[lock((x, 1.010, 0.235 - abs(x) * 0.6), (x * 1.1, 0.965, 0.250 - abs(x) * 0.6), (x * 0.9, 0.915, 0.235 - abs(x) * 0.6), 0.016, 0.010, (0, 0, 1), end=0.06) for x in (-0.038, 0.0, 0.038)]), 110, 28, 'head', 'trim', 0.0044, smooth=20)
    tail_fin(A, k=1.15); sash(A, t); cuff(A, 'leather', y=0.700, r=0.070, tall=0.012, low_=44, name='armlet', w='armR')
    return F
def tide_figure(char):
    F = Figure(char); A = big_head(maker(F))
    t = serp_body(A, char, 1.02); serp_arms(A, char); h = serp_head(A, 1.1, 0.98, 'eyeGlow', 'glow')
    ear_fin(A, 1.10)
    crest(A, [((0, 1.215, 0.09), (0, 1.440, 0.060)), ((0, 1.215, 0.0), (0, 1.400, -0.110)), ((0, 1.140, -0.085), (0, 1.290, -0.235)), ((0, 1.020, -0.090), (0, 1.110, -0.285)), ((0, 0.900, -0.100), (0, 0.930, -0.265))], low_=84, tris=420)
    crest(A, [((0, 0.820, -0.125), (0, 0.840, -0.255)), ((0, 0.680, -0.120), (0, 0.680, -0.235)), ((0, 0.550, -0.110), (0, 0.530, -0.195))], name='backFin', w='torso', low_=40)
    fan = lambda P: 0.0050 * np.cos(np.arctan2(P[:, 2], P[:, 0] - 0.150) * 9)
    A('shell', bent(cut(ball((0.222, 0.792, 0.0), (0.092, 0.066, 0.090)), ball((0.215, 0.735, 0), (0.090, 0.060, 0.086)), k=0.004), fan, 0.006), 420, 92, 'armR', 'ribbon', 0.0052, mirror=True, smooth=18)
    collar(A, r=0.015, flat=1.2); cuff(A); tail_fin(A, k=1.05)
    return F
for _c, _m in (('naga', naga_figure), ('nagaOracle', oracle_figure), ('seaDemon', demon_figure), ('hydraSpawn', hydraling_figure), ('leviathan', leviathan_figure), ('tideSerpent', tide_figure), ('chimeraTail', hydraling_figure)):
    creature('enemy:' + _c, 'serpents.py', _m, 15000 if _c in ('leviathan', 'tideSerpent') else 10000)
    if _c != 'nagaOracle': HELD_FINE['enemy:' + _c] = 'trident'
