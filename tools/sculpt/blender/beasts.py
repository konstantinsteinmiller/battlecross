"""
The beasts of the first level (roadmap #300), on the drawn four-legged rig: bones body, head, tail and a single one for each leg.
Colour roles: 'top' the coat, 'bottom' its dark back, 'trim' the pale underside, 'leather' the skin of nose, lips and pads, 'metal'
the claws, 'gold' the eye; a beast's colours are its palette's alone (`fine.json`). +X is its own right.
"""
EYE_DARK, TOOTH = (0.012, 0.010, 0.016), (0.80, 0.72, 0.56)

def w_beast(p):
    """The trunk; toward the head's bone along the neck."""
    return mix(bone('body'), bone('head'), smooth01(ramp(p[2] + 0.5 * (p[1] - 0.6), 0.30, 0.42)))
def w_limb(b, top=0.46, low=0.33): return lambda p: mix(bone(b), bone('body'), smooth01(ramp(p[1], low, top)))

def paw(x, z, k=1.0):
    """A broad paw with four toes at (x, z); its claws apart."""
    f = U(ball((x, 0.052, z - 0.005), (0.052 * k, 0.048, 0.062 * k)), k=0)
    claws = []
    for i, (dx, dz) in enumerate(((-0.040, 0.036), (-0.015, 0.056), (0.015, 0.056), (0.040, 0.036))):
        f = U(f, ball((x + dx * k, 0.033, z + dz * k), (0.0195 * k, 0.031, 0.034 * k)), k=0.006)
        claws.append(lock((x + dx * k, 0.034, z + dz * k + 0.022 * k), (x + dx * 1.05 * k, 0.026, z + dz * k + 0.040 * k), (x + dx * 1.08 * k, 0.008, z + dz * k + 0.050 * k), 0.0080 * k, 0.0080 * k, (0, 1, 0.4), end=0.1))
    return where(f, lambda P: 0.002 - P[:, 1]), U(*claws)

def wolf_figure(char, pup=False):
    F = Figure(char)
    ruff = 0.72 if pup else 1.0
    fat = 1.24 if pup else 1.0
    if pup:
        add = F.add; F.add = lambda name, f, tris, *a, **k: add(name, f, round(tris * 0.74), *a, **k)       # a simpler beast
    # ── The trunk: a deep chest, a tucked waist, the haunches; its underside pale, its back dark ──
    trunk = U(ball((0, 0.540, 0.170), (0.158, 0.205, 0.230)), cone((0, 0.560, 0.10), (0, 0.585, -0.24), 0.140, 0.128), ball((0, 0.575, -0.300), (0.142, 0.160, 0.170)), k=0.07)
    trunk = U(trunk, cone((0, 0.600, 0.240), (0, 0.735, 0.400), 0.150, 0.122), k=0.06)
    for q in (1, -1): trunk = U(trunk, ball((q * 0.120, 0.520, 0.215), (0.060, 0.150, 0.110), rot=(12, 0, 0)), ball((q * 0.105, 0.520, -0.290), (0.062, 0.140, 0.125), rot=(-14, 0, 0)), k=0.035)
    under = lambda p, n: 'trim' if n[1] < -0.45 and p[1] < 0.50 else 'top'
    F.add('trunk', trunk, 850, w_beast, under, h=0.0075, smooth=14, plane=0.075, tone=lambda p, n: 1.0 - 0.10 * ramp(p[1], 0.60, 0.74))
    # Tufts along the back, dark, and over the haunches.
    T = [((x, 0.700 + 0.020 * (z > 0) - abs(x) * 0.5, z), (x, 0.714 + 0.020 * (z > 0) - abs(x) * 0.5, z - 0.060), (x * 1.1, 0.722 + 0.018 * (z > 0) - abs(x) * 0.6, z - 0.125), 0.046, 0.026, (x * 6, 1, 0)) for z in (0.110, 0.025, -0.060, -0.145, -0.230) for x in ((0,) if round(z * 1000) % 2 else (0,))]
    T += [((q * 0.050, 0.690, z), (q * 0.058, 0.702, z - 0.055), (q * 0.066, 0.692, z - 0.125), 0.042, 0.022, (q * 0.5, 1, 0)) for z in (0.065, -0.020, -0.105, -0.190) for q in (1, -1)]
    if pup: T = [((0, 0.690, z), (0, 0.690 + hi * 0.7, z - 0.012), (0, 0.690 + hi, z - 0.060), 0.040, 0.024, (1, 0, 0)) for z, hi in ((0.150, 0.115), (0.075, 0.105), (0.0, 0.100), (-0.075, 0.098), (-0.150, 0.094), (-0.225, 0.086))] \
               + [((q * 0.040, 0.690, z), (q * 0.066, 0.716, z - 0.040), (q * 0.072, 0.720, z - 0.090), 0.036, 0.022, (q * 0.6, 1, 0)) for z in (0.110, 0.035, -0.040, -0.115, -0.190) for q in (1, -1)]
    F.add('spine', U(where(grown(trunk, 0.007), lambda P: np.maximum(0.672 - P[:, 1] + 0.8 * np.maximum(np.abs(P[:, 0]) - 0.03, 0), np.maximum(P[:, 2] - 0.13, -0.33 - P[:, 2]))), fur(T, k=0.006), k=0.008), 480, bone('body'), 'bottom', h=0.0065, smooth=16)
    for q, nm in ((1, 'haunchR'), (-1, 'haunchL')):
        F.add(nm, fur([((q * 0.150, 0.600, -0.26), (q * 0.176, 0.520, -0.33), (q * 0.158, 0.430, -0.385), 0.044, 0.020, (q, 0.1, -0.3)), ((q * 0.120, 0.640, -0.33), (q * 0.150, 0.570, -0.40), (q * 0.128, 0.480, -0.440), 0.042, 0.020, (q, 0.2, -0.6)),
                       ((q * 0.165, 0.560, -0.21), (q * 0.180, 0.480, -0.26), (q * 0.166, 0.400, -0.300), 0.040, 0.018, (q, 0.1, 0))], k=0.006), 130, bone('body'), 'top', h=0.006, smooth=16)
    # ── The mane: rows of tufts from behind the ears down over the shoulders; in front of them the pale chest ──
    R, C = [], []
    ax0, ax1 = np.array([0, 0.560, 0.180]), np.array([0, 0.745, 0.410])
    d = (ax1 - ax0) / np.linalg.norm(ax1 - ax0); up = np.array([0, d[2], -d[1]])
    for row_, (s, rx, ry, n, ln) in enumerate(((0.03, 0.178, 0.168, 13, 0.200), (0.10, 0.176, 0.166, 13, 0.185), (0.17, 0.170, 0.160, 12, 0.170), (0.240, 0.156, 0.150, 11, 0.150))):
        for i in range(n):
            a = math.pi * 2 * (i + 0.5 * (row_ % 2)) / n + math.pi / 2                    # from the top round
            o = np.array([math.cos(a), 0, 0]) + up * math.sin(a)
            A = ax0 + d * s + np.array([math.cos(a) * rx, 0, 0]) + up * math.sin(a) * ry
            low_ = math.sin(a) < -0.35
            fall_ = -d * 0.72 + o * 0.30 * ruff + np.array([0, -0.55 if not low_ else -0.75, 0])
            L_ = ln * ruff * (1.0 if i % 2 else 0.84); f_ = fall_ / np.linalg.norm(fall_)
            (C if low_ else R).append((A - o * 0.024, A + o * 0.018 + f_ * L_ * 0.45, A + o * (0.018 if not low_ else 0.0) + f_ * L_, 0.056, 0.028, o))
    if pup: C = C[::2]
    s_ = lambda P: (P - ax0) @ d
    h_ = lambda P: (P - ax0) @ up
    ends = lambda P: np.maximum(-0.02 - s_(P), s_(P) - 0.275)
    neck_ = U(trunk, cone(tuple(ax0 + d * 0.02), tuple(ax0 + d * 0.30), 0.168, 0.140), k=0.03)
    F.add('mane', U(where(grown(neck_, 0.010), lambda P: np.maximum(ends(P), -0.062 - h_(P))), fur(R, k=0.006), k=0.006), 1300, w_beast, 'top', h=0.0066, smooth=16, tone=lambda p, n: 0.80 + 0.26 * ramp(p[1], 0.86, 0.60))
    for z, y, n, w in ((0.395, 0.470, 3, 0.044), (0.420, 0.545, 4, 0.044), (0.440, 0.625, 3, 0.042)):
        for i in range(n):
            x = (i - (n - 1) / 2) * 0.062
            C.append(((x, y + 0.060, z - 0.055 - abs(x) * 0.4), (x, y, z - 0.012 - abs(x) * 0.5), (x * 0.86, y - 0.070, z - 0.055 - abs(x) * 0.5), w * 1.15, 0.026, (x * 3, 0.1, 1)))
    F.add('chest', U(where(grown(neck_, 0.003), lambda P: np.maximum(np.maximum(ends(P), h_(P) + 0.055), 0.40 - P[:, 1])), fur(C, k=0.007), k=0.006), 560, w_beast, 'trim', h=0.0066, smooth=16, tone=lambda p, n: 0.90 + 0.14 * ramp(p[1], 0.36, 0.60))
    # ── The head: a broad skull, a long blunt muzzle, the lips drawn off the teeth ──
    H = bone('head')
    k = 0.70 if pup else 0.86                                                           # how long the muzzle is
    zn = 0.560 + 0.215 * k
    skull = U(ball((0, 0.775, 0.455), (0.112, 0.105, 0.125)), ball((0, 0.735, 0.500), (0.108, 0.075, 0.090)), k=0.03)
    if pup: skull = U(skull, ball((0, 0.786, 0.452), (0.134, 0.122, 0.128)), ball((0, 0.735, 0.490), (0.122, 0.084, 0.092)), k=0.03)            # a big round puppy's head
    for q in (1, -1): skull = U(skull, ball((q * 0.060, 0.812, 0.528), (0.044, 0.022, 0.042), rot=(0, 0, -16 * q)), k=0.018)      # brow ridges
    upper = U(cone((0, 0.750, 0.540), (0, 0.722, zn - 0.040), 0.066, 0.043), block((0, 0.708, (0.560 + zn) / 2), (0.047, 0.032, (zn - 0.560) / 2 - 0.006), 0.022, taper=(0.86, 1)), k=0.02)
    skull = U(skull, upper, k=0.026)
    lips = where(ball((0, 0.7, 0.6), (0.3, 0.3, 0.4)), lambda P: np.maximum(np.abs(P[:, 1] - 0.676 - 0.35 * np.maximum(0.640 - P[:, 2], 0)) - 0.0060, 0.590 - P[:, 2]))
    skull = cut(skull, lips, k=0.003)
    cream = lambda p, n: 'trim' if (p[1] < 0.735 - 0.30 * max(0.0, p[2] - 0.56) + 0.02 * abs(math.sin(p[2] * 60)) and p[2] > 0.44) or (not pup and abs(p[0]) > 0.030 and 0.806 < p[1] < 0.836 and p[2] > 0.525) else 'top'
    F.add('head', skull, 1300, w_beast, cream, h=0.0048, smooth=15, plane=0.034, tone=lambda p, n: 0.86 if p[1] > 0.80 and p[2] < 0.52 else 1.0)
    jaw = U(cone((0, 0.690, 0.520), (0, 0.655, zn - 0.060), 0.054, 0.030), block((0, 0.653, (0.550 + zn) / 2 - 0.018), (0.036, 0.018, (zn - 0.560) / 2 - 0.018), 0.012), k=0.015)
    F.add('jaw', where(jaw, lambda P: P[:, 1] - 0.669 - 0.35 * np.maximum(0.640 - P[:, 2], 0)), 220, bone('jaw'), 'trim', h=0.0044, smooth=15, plane=0.03, tone=lambda p, n: 0.94)
    F.add('gum', block((0, 0.670, (0.545 + zn) / 2 - 0.014), (0.036, 0.013, (zn - 0.545) / 2 - 0.022), 0.006), 40, bone('jaw'), 'fixed', h=0.005, col=(0.10, 0.020, 0.022), smooth=20)
    # Seen when it bites: the roof of the mouth, and a tongue on the lower jaw.
    F.add('palate', where(ball((0, 0.694, (0.545 + zn) / 2), (0.038, 0.016, (zn - 0.545) / 2 - 0.020)), lambda P: 0.6785 - P[:, 1]), 40, H, 'fixed', h=0.005, col=(0.16, 0.030, 0.034), smooth=24)
    F.add('tongue', ball((0, 0.682, (0.540 + zn) / 2 - 0.010), (0.022, 0.0075, (zn - 0.545) / 2 - 0.030)), 50, bone('jaw'), 'fixed', h=0.0036, col=(0.42, 0.075, 0.085), smooth=30)
    F.add('nose', U(ball((0, 0.748, zn - 0.012), (0.031, 0.022, 0.024)), block((0, 0.730, zn - 0.012), (0.012, 0.016, 0.016), 0.006), k=0.01), 130, H, 'leather', h=0.0036, smooth=24)
    F.add('lip', chain([(0.054, 0.703, 0.592, 0.0062), (0.048, 0.688, 0.635, 0.0062), (0.040, 0.683, zn - 0.035, 0.0058), (0.014, 0.690, zn - 0.006, 0.0050)], k=0.003), 70, H, 'leather', h=0.0032, mirror=True, smooth=26)
    fang = [lock((0.033, 0.688, zn - 0.040), (0.036, 0.668, zn - 0.034), (0.034, 0.640, zn - 0.038), 0.0095, 0.0090, (0, 0, 1), end=0.08), lock((0.026, 0.660, zn - 0.066), (0.030, 0.676, zn - 0.062), (0.029, 0.696, zn - 0.066), 0.0080, 0.0075, (0, 0, 1), end=0.08)]
    fang += [lock((0.040, 0.686, z), (0.042, 0.676, z), (0.040, 0.664, z), 0.0085, 0.0060, (1, 0, 0), end=0.15) for z in ((0.625, 0.648, 0.670) if not pup else (0.620,))]
    low_ = fang.pop(1)
    F.add('fangLow', low_, 24, bone('jaw'), 'fixed', h=0.0028, col=TOOTH, mirror=True, smooth=26)
    F.add('fang', U(*(fang[:1] if pup else fang)), 90, H, 'fixed', h=0.0028, col=TOOTH, mirror=True, smooth=26)
    # Eyes: a slanted almond in a dark rim, a small pupil, a glint; flat, so no line is ever drawn round them.
    zq = lambda x, y: touch(skull, (x, y, 0.9), (0, 0, -1), 0.8)[2]
    big = 1.35 if pup else 1.0
    alm = [(-0.027, -0.0075), (-0.012, 0.0085), (0.010, 0.0115), (0.029, 0.0080), (0.016, -0.0060), (-0.006, -0.0115)]
    if pup: alm = [(-0.022, -0.0080), (-0.014, 0.0100), (0.004, 0.0150), (0.022, 0.0100), (0.024, -0.0050), (0.004, -0.0135)]
    ex, ey = (0.060, 0.790) if pup else (0.054, 0.786)
    n_ = np.array([0.40, 0.22, 0.89]); n_ /= np.linalg.norm(n_); u = np.cross((0, 1, 0), n_); u /= np.linalg.norm(u); v = np.cross(n_, u)
    o = np.array([ex, ey, zq(ex, ey)])
    turn = math.radians(8 if pup else 16); u, v = u * math.cos(turn) + v * math.sin(turn), v * math.cos(turn) - u * math.sin(turn)
    F.add('rim', plate(scaled(alm, 1.45 * big), o - n_ * 0.002, u, v, 0.0060, 0.003), 50, H, 'fixed', h=0.0026, col=EYE_DARK, mirror=True, smooth=30, mat='flat')
    F.add('eye', plate(scaled(alm, big), o + n_ * 0.0035, u, v, 0.0040, 0.002), 40, H, 'gold', h=0.0022, mirror=True, smooth=30, mat='flat')
    F.add('pupil', ball(o + n_ * 0.0062 + u * 0.001, (0.0066 * big, 0.0078 * big, 0.0040)), 24, H, 'fixed', h=0.0020, col=EYE_DARK, mirror=True, smooth=40, mat='flat', plane=0)
    F.add('glint', ball(o + n_ * 0.0098 + u * 0.0045 + v * 0.0045, 0.0027), 12, H, 'fixed', h=0.0013, col=(1, 1, 1), mirror=True, smooth=60, mat='flat')
    # Ears, the hair in them, the cheeks' tufts swept back.
    e = plate([(-0.046, 0), (0.046, 0), (0.034, 0.070), (0.004, 0.128), (-0.026, 0.080)], (0.074, 0.835, 0.415), (0.94, -0.16, 0.30), (0.17, 0.985, 0), 0.0190, 0.006)
    e2 = plate([(-0.029, 0.010), (0.029, 0.010), (0.020, 0.064), (0.003, 0.100), (-0.017, 0.066)], (0.080, 0.835, 0.434), (0.94, -0.16, 0.30), (0.17, 0.985, 0), 0.0150, 0.004)
    F.add('ear', cut(e, e2, k=0.003), 120, H, lambda p, n: 'top', h=0.0044, mirror=True, smooth=18, tone=lambda p, n: 0.72)
    F.add('earIn', where(grown(e2, -0.001), lambda P: (P - np.array([0.080, 0.835, 0.4275])) @ np.array([-0.30, 0.05, 0.95])), 30, H, 'blush', h=0.0036, mirror=True, smooth=24)
    ck = [((0.080, y + 0.018, 0.490), (0.138, y + dy * 0.4, 0.455), (0.168 * (0.92 if pup else 1), y + dy, 0.385), w_ * 1.2, 0.022, (1, 0.2, 0.5)) for y, dy, w_ in ((0.775, 0.006, 0.030), (0.738, -0.022, 0.034), (0.700, -0.052, 0.034), (0.668, -0.066, 0.028))]
    F.add('cheek', fur(ck, k=0.005), 180, H, 'trim', h=0.0050, mirror=True, smooth=16)
    F.add('crown', fur([((x, 0.862, 0.470), (x * 1.1, 0.876, 0.430), (x * 1.3, 0.872, 0.355), 0.034, 0.018, (x * 4, 1, 0)) for x in (-0.034, 0, 0.034)] + [((x, 0.880, 0.415), (x * 1.2, 0.868, 0.350), (x * 1.5, 0.815, 0.275), 0.040, 0.020, (x * 4, 1, 0)) for x in (-0.052, 0, 0.052)], k=0.006), 180, H, 'top', h=0.0052, smooth=16, tone=lambda p, n: 0.82)
    # ── Legs: strong forearms, bent hocks, big paws ──
    pf, cf = paw(0.158, 0.268)
    fl = U(cone((0.128, 0.520, 0.205), (0.150, 0.350, 0.205), 0.078 * fat, 0.060 * fat), cone((0.150, 0.360, 0.205), (0.158, 0.170, 0.238), 0.060 * fat, 0.043 * fat), cone((0.158, 0.170, 0.238), (0.158, 0.070, 0.245), 0.043 * fat, 0.048 * fat), k=0.03)
    F.add('legF', U(fl, pf, k=0.016), 520, w_limb('legFR'), 'top', h=0.0052, mirror=True, smooth=13, plane=0.042, tone=lambda p, n: 0.86 if p[1] < 0.10 else 1.0)
    F.add('clawF', cf, 72, bone('legFR'), 'metal', h=0.0030, mirror=True, smooth=26)
    F.add('elbow', fur([((0.160, 0.420, 0.150), (0.180, 0.370, 0.120), (0.166, 0.310, 0.112), 0.034, 0.018, (0.7, 0, -0.7)), ((0.150, 0.450, 0.265), (0.176, 0.390, 0.280), (0.168, 0.325, 0.272), 0.034, 0.018, (0.8, 0, 0.6))], k=0.005), 80, w_limb('legFR'), 'top', h=0.0052, mirror=True, smooth=16)
    pb, cb = paw(0.160, -0.285, 0.95)
    bl = U(ball((0.128, 0.460, -0.275), (0.072, 0.135, 0.118), rot=(-16, 0, 0)), cone((0.140, 0.380, -0.235), (0.156, 0.265, -0.235), 0.070 * fat, 0.050 * fat), cone((0.156, 0.275, -0.240), (0.160, 0.175, -0.350), 0.048 * fat, 0.036 * fat), cone((0.160, 0.180, -0.352), (0.160, 0.065, -0.315), 0.036, 0.042), k=0.028)
    F.add('legB', U(bl, pb, k=0.016), 560, w_limb('legBR'), 'top', h=0.0052, mirror=True, smooth=13, plane=0.042, tone=lambda p, n: 0.86 if p[1] < 0.10 else 1.0)
    F.add('clawB', cb, 72, bone('legBR'), 'metal', h=0.0030, mirror=True, smooth=26)
    # ── The brush: carried low behind him, its tip pale ──
    line = [(0, 0.625, -0.400, 0.052), (0, 0.660, -0.500, 0.070), (0, 0.672, -0.600, 0.078), (0, 0.655, -0.690, 0.052)]
    T = []
    for (x0, y0, z0, r0) in line[1:3]:
        for i in range(7):
            a = 2 * math.pi * i / 7 + z0 * 9; o_ = np.array([math.cos(a), math.sin(a), 0])
            A = np.array([0, y0, z0 + 0.03]) + o_ * r0 * 0.80
            T.append((A, A + o_ * 0.022 + np.array([0, 0, -0.070]), A + o_ * 0.004 + np.array([0, -0.010, -0.135]), 0.040, 0.020, o_))
    F.add('tail', U(chain(line, k=0.03), fur(T, k=0.006), k=0.008), 500, lambda p: mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.38, 0.45))), 'top', h=0.0062, smooth=15, tone=lambda p, n: 0.84 + 0.18 * ramp(p[1], 0.74, 0.60))
    tip = [(np.array([0, 0.655, -0.640]) + np.array([math.cos(a), math.sin(a), 0]) * 0.036, np.array([0, 0.648, -0.715]) + np.array([math.cos(a), math.sin(a), 0]) * 0.050, np.array([0, 0.630, -0.800 + 0.02 * (i % 2)]) + np.array([math.cos(a), math.sin(a), 0]) * 0.014, 0.036, 0.022, (math.cos(a), math.sin(a), 0)) for i, a in enumerate(2 * math.pi * i / 6 for i in range(6))]
    F.add('tailTip', U(chain([(0, 0.652, -0.665, 0.059), (0, 0.645, -0.735, 0.044), (0, 0.632, -0.790, 0.010)]), fur(tip, k=0.006), k=0.006), 220, bone('tail'), 'trim', h=0.0056, smooth=15)
    return F

FIGURES['enemy:wolf'] = lambda: wolf_figure('enemy:wolf')
FIGURES['enemy:wolfPup'] = lambda: wolf_figure('enemy:wolfPup', True)
PAINT['enemy:wolf'] = PAINT['enemy:wolfPup'] = dict(grad=(0.74, 1.12), sky=0.40, edge=0.38, facet=0.022)

# ── The bear: every bear of the game (`FINE_SHARED`), the cub smaller, the Beastcaller's in honey ──
def bear_paw(x, z):
    """A broad flat paw, five toes, long pale claws."""
    f = U(ball((x, 0.066, z), (0.094, 0.064, 0.108)), k=0)
    claws = []
    for dx, dz in ((-0.064, 0.056), (-0.022, 0.086), (0.022, 0.086), (0.064, 0.056)):
        f = U(f, ball((x + dx, 0.044, z + dz), (0.029, 0.042, 0.048)), k=0.009)
        claws.append(lock((x + dx, 0.046, z + dz + 0.028), (x + dx * 1.04, 0.040, z + dz + 0.068), (x + dx * 1.06, 0.008, z + dz + 0.096), 0.0125, 0.0120, (0, 1, 0.4), end=0.08))
    return where(f, lambda P: 0.002 - P[:, 1]), U(*claws)

def w_bear(p): return mix(bone('body'), bone('head'), smooth01(ramp(p[2] + 0.25 * (p[1] - 0.6), 0.36, 0.52)))

def bear_figure(char):
    F = Figure(char)
    H = bone('head')
    # ── The trunk: a barrel, the hump over the shoulders, a neck carried low ──
    trunk = U(ball((0, 0.555, 0.160), (0.272, 0.300, 0.300)), cone((0, 0.535, 0.10), (0, 0.540, -0.22), 0.268, 0.278), ball((0, 0.545, -0.255), (0.272, 0.285, 0.258)), k=0.07)
    trunk = U(trunk, ball((0, 0.765, 0.200), (0.170, 0.165, 0.215)), cone((0, 0.640, 0.240), (0, 0.635, 0.470), 0.250, 0.195), k=0.07)
    for q in (1, -1): trunk = U(trunk, ball((q * 0.215, 0.530, 0.225), (0.105, 0.235, 0.150)), ball((q * 0.195, 0.470, -0.310), (0.115, 0.245, 0.175)), k=0.045)
    top = lambda x, z: touch(trunk, (x, 1.4, z), (0, -1, 0), 1.4)
    def drape(A, o, d, ln, w, t=0.020):
        """A flat wedge of fur from A along d, laid on the body it hangs on (o: outward)."""
        A, o, d = np.array(A, float), np.array(o, float), np.array(d, float); d = d / np.linalg.norm(d); o = o / np.linalg.norm(o)
        on = lambda s: np.array(touch(trunk, tuple(A + d * s + o * 0.35), tuple(-o), 0.60, quiet=True))
        return (A - o * 0.010, on(ln * 0.5) + o * 0.017, on(ln) + o * 0.011, w, t, tuple(o))
    # ── The hump's dark mane, swept back ──
    T = []
    for z, n, wide, ln in ((0.400, 5, 0.150, 0.150), (0.310, 6, 0.185, 0.165), (0.215, 7, 0.200, 0.170), (0.120, 6, 0.190, 0.165), (0.030, 5, 0.150, 0.150)):
        for i in range(n):
            x = (i - (n - 1) / 2) / ((n - 1) / 2) * wide
            o = (x * 3.2, 1, 0.15 if z > 0.3 else -0.1)
            T.append(drape(top(x, z), o, (x * 1.4, 0, -1), ln * (1.0 if i % 2 else 0.84), 0.048))
    cap = where(grown(trunk, 0.009), lambda P: np.maximum(np.maximum(0.770 - P[:, 1] + 0.10 * np.abs(P[:, 2] - 0.2), P[:, 2] - 0.42), -0.02 - P[:, 2]))
    F.add('mane', U(cap, fur(T, k=0.007), k=0.008), 900, w_bear, 'bottom', h=0.0085, smooth=16, tone=lambda p, n: 0.86 + 0.20 * ramp(p[1], 0.76, 0.94))
    # ── Shaggy shoulders and haunches: coats over one another, each flush with the body above and ending in a jagged hem. One piece
    #    with the trunk: two that part at so flat an angle would flicker ──
    coats = trunk
    for q in (1, -1):
        def coat_(z0, z1, top_, hem, teeth, wide, thick=0.021):
            m, w = (z0 + z1) / 2, (z1 - z0) / 2
            zig = lambda P: np.abs(np.mod((P[:, 2] - z0 + 0.25 * (P[:, 1] - hem)) / wide, 1) - 0.5) * 2                  # 0 at a tooth's point
            rise = lambda P: -0.006 + (thick + 0.006) * np.clip((top_ - P[:, 1]) / (top_ - hem), 0, 1) - 0.010 * np.clip((np.abs(P[:, 2] - m) / w - 0.72) / 0.28, 0, 1)
            return where(bent(trunk, rise), lambda P: np.maximum(np.maximum((hem - teeth + teeth * 2 * zig(P) - P[:, 1]) * 0.62, np.abs(P[:, 2] - m) - w), 0.10 - q * P[:, 0]), k=0.003)
        for c in ((0.045, 0.385, 0.700, 0.365, 0.036, 0.085), (0.080, 0.390, 0.820, 0.520, 0.038, 0.078, 0.034), (-0.450, -0.150, 0.640, 0.370, 0.034, 0.075), (-0.430, -0.170, 0.780, 0.520, 0.036, 0.087, 0.032), (-0.165, 0.075, 0.680, 0.440, 0.036, 0.080, 0.018)):
            coats = U(coats, coat_(*c), k=0.002)
    F.add('trunk', coats, 2900, w_bear, 'top', h=0.0085, smooth=18, plane=0.095, tone=lambda p, n: 0.82 + 0.24 * ramp(p[1], 0.26, 0.56))
    # ── The chest: a lighter bib under the chin ──
    C = []
    for y, n, wide in ((0.520, 5, 0.150), (0.450, 4, 0.105), (0.395, 3, 0.055)):
        for i in range(n):
            x = (i - (n - 1) / 2) / ((n - 1) / 2) * wide
            C.append(drape(touch(trunk, (x, y, 1.2), (0, 0, -1), 1.2), (x * 2.0, 0.0, 1), (0, -1, -0.30), 0.105, 0.052))
    F.add('chest', fur(C, k=0.008), 230, w_bear, 'top', h=0.0085, smooth=16, tone=lambda p, n: 1.16)
    # ── The head: broad and heavy, a short square muzzle ──
    skull = U(ball((0, 0.675, 0.500), (0.178, 0.158, 0.165)), ball((0, 0.600, 0.525), (0.185, 0.120, 0.140)), k=0.05)
    for q in (1, -1): skull = U(skull, ball((q * 0.072, 0.722, 0.618), (0.060, 0.024, 0.046), rot=(14, 0, -13 * q)), k=0.024)
    muzzle = U(cone((0, 0.632, 0.600), (0, 0.578, 0.752), 0.098, 0.068), block((0, 0.545, 0.690), (0.073, 0.044, 0.095), 0.030, taper=(0.86, 1)), k=0.03)
    skull = U(skull, muzzle, k=0.034)
    line = lambda P: P[:, 1] - 0.508 - 0.10 * np.maximum(P[:, 2] - 0.70, 0) - 0.12 * np.maximum(0.62 - P[:, 2], 0)
    skull = cut(skull, where(ball((0, 0.40, 0.75), (0.3, 0.3, 0.3)), lambda P: np.maximum(line(P), 0.600 - P[:, 2])), k=0.003)
    tan = lambda p, n: 'trim' if p[2] > 0.600 and p[1] < 0.700 - 0.55 * max(0.0, abs(p[0]) - 0.030) and abs(p[0]) < 0.105 + 0.02 * math.sin(p[1] * 90) else 'top'
    F.add('head', skull, 1350, w_bear, tan, h=0.0062, smooth=15, plane=0.046, tone=lambda p, n: 0.92 if p[1] > 0.76 else 1.0 + 0.06 * ramp(p[2], 0.55, 0.62))
    jaw = U(cone((0, 0.505, 0.560), (0, 0.478, 0.725), 0.076, 0.044), block((0, 0.474, 0.690), (0.058, 0.026, 0.082), 0.018), k=0.02)
    F.add('jaw', where(jaw, lambda P: line(P) + 0.003), 260, bone('jaw'), 'trim', h=0.0056, smooth=15, plane=0.036, tone=lambda p, n: 0.86)
    F.add('gum', block((0, 0.499, 0.678), (0.050, 0.012, 0.080), 0.006), 40, bone('jaw'), 'fixed', h=0.006, col=(0.10, 0.020, 0.022), smooth=20)
    F.add('palate', where(ball((0, 0.522, 0.680), (0.056, 0.018, 0.092)), lambda P: 0.5135 - P[:, 1]), 40, H, 'fixed', h=0.006, col=(0.16, 0.030, 0.034), smooth=24)
    F.add('tongue', ball((0, 0.5095, 0.672), (0.031, 0.0075, 0.066)), 50, bone('jaw'), 'fixed', h=0.0042, col=(0.42, 0.075, 0.085), smooth=30)
    F.add('nose', U(ball((0, 0.616, 0.796), (0.050, 0.033, 0.030)), ball((0, 0.590, 0.786), (0.026, 0.026, 0.022)), k=0.018), 150, H, 'leather', h=0.0044, smooth=24)
    F.add('lip', chain([(0.078, 0.517, 0.625, 0.0070), (0.074, 0.512, 0.690, 0.0070), (0.060, 0.516, 0.748, 0.0066), (0.012, 0.536, 0.782, 0.0056)], k=0.003), 70, H, 'leather', h=0.0038, mirror=True, smooth=26)
    fang = [lock((0.043, 0.522, 0.738), (0.046, 0.498, 0.742), (0.044, 0.468, 0.738), 0.0115, 0.0110, (0, 0, 1), end=0.08)] + [lock((0.052, 0.520, z), (0.054, 0.507, z), (0.052, 0.494, z), 0.0105, 0.0075, (1, 0, 0), end=0.15) for z in (0.660, 0.690)]
    F.add('fang', U(*fang), 84, H, 'fixed', h=0.0032, col=TOOTH, mirror=True, smooth=26)
    F.add('fangLow', lock((0.036, 0.492, 0.716), (0.039, 0.512, 0.720), (0.037, 0.538, 0.716), 0.0100, 0.0095, (0, 0, 1), end=0.08), 24, bone('jaw'), 'fixed', h=0.0032, col=TOOTH, mirror=True, smooth=26)
    # Eyes: small and dark under the brow.
    alm = [(-0.0250, -0.0070), (-0.0110, 0.0090), (0.0090, 0.0115), (0.0250, 0.0050), (0.0140, -0.0085), (-0.0080, -0.0115)]
    ex, ey = 0.083, 0.690
    n_ = np.array([0.36, 0.14, 0.92]); n_ /= np.linalg.norm(n_); u = np.cross((0, 1, 0), n_); u /= np.linalg.norm(u); v = np.cross(n_, u)
    o = np.array([ex, ey, touch(skull, (ex, ey, 1.1), (0, 0, -1), 0.9)[2]])
    turn = math.radians(10); u, v = u * math.cos(turn) + v * math.sin(turn), v * math.cos(turn) - u * math.sin(turn)
    F.add('rim', plate(scaled(alm, 1.32), o - n_ * 0.001, u, v, 0.0062, 0.003), 50, H, 'fixed', h=0.0028, col=EYE_DARK, mirror=True, smooth=30, mat='flat')
    F.add('eye', plate(scaled(alm, 0.94), o + n_ * 0.0045, u, v, 0.0042, 0.002), 40, H, 'gold', h=0.0024, mirror=True, smooth=30, mat='flat')
    F.add('pupil', ball(o + n_ * 0.0074, (0.0072, 0.0082, 0.0042)), 24, H, 'fixed', h=0.0021, col=EYE_DARK, mirror=True, smooth=40, mat='flat', plane=0)
    F.add('glint', ball(o + n_ * 0.0112 + u * 0.0045 + v * 0.0050, 0.0033), 12, H, 'fixed', h=0.0015, col=(1, 1, 1), mirror=True, smooth=60, mat='flat')
    # Ears: small, round, cupped; the ruff of the cheeks.
    ring = [(math.cos(a), math.sin(a)) for a in (2 * math.pi * i / 9 for i in range(9))]
    ea, eu, ev = (0.168, 0.802, 0.462), (0.93, -0.10, -0.34), (0.16, 0.985, 0.05)
    e = plate([(x * 0.062, y * 0.064) for x, y in ring], ea, eu, ev, 0.026, 0.012)
    fw = np.cross(np.array(eu), np.array(ev)); fw = fw / np.linalg.norm(fw) * (1 if np.cross(eu, ev)[2] > 0 else -1)
    e2 = plate([(x * 0.040, y * 0.041) for x, y in ring], tuple(np.array(ea) + fw * 0.028), eu, ev, 0.020, 0.008)
    F.add('ear', cut(e, e2, k=0.004), 130, H, 'top', h=0.0056, mirror=True, smooth=18, tone=lambda p, n: 0.92)
    F.add('earIn', where(grown(e2, -0.0015), lambda P: (P - np.array(ea)) @ fw - 0.0165), 30, H, 'blush', h=0.0044, mirror=True, smooth=24)
    K = [((0.150, y + 0.020, 0.540), (0.196, y - 0.012 + dy * 0.3, 0.500), (0.214 - 0.10 * max(0, 0.60 - y), y + dy, 0.420), 0.050, 0.026, (1, 0.1, 0.5)) for y, dy in ((0.735, -0.030), (0.675, -0.055), (0.612, -0.075), (0.552, -0.085))]
    K += [((0.105, 0.500, 0.560), (0.130, 0.462, 0.535), (0.120, 0.415, 0.480), 0.052, 0.026, (0.7, -0.6, 0.4)), ((0.045, 0.490, 0.570), (0.052, 0.445, 0.550), (0.046, 0.392, 0.500), 0.052, 0.026, (0.2, -0.6, 0.8))]
    F.add('cheek', fur(K, k=0.006), 250, H, 'top', h=0.0068, mirror=True, smooth=16, tone=lambda p, n: 0.96)
    # ── Legs like pillars, shaggy to the wrist ──
    pf, cf = bear_paw(0.210, 0.292)
    fl = U(cone((0.212, 0.520, 0.235), (0.210, 0.320, 0.250), 0.128, 0.108), cone((0.210, 0.320, 0.250), (0.210, 0.080, 0.268), 0.108, 0.088), k=0.03)
    F.add('legF', U(fl, pf, k=0.020), 560, w_limb('legFR', 0.50, 0.35), 'top', h=0.0066, mirror=True, smooth=13, plane=0.052, tone=lambda p, n: 0.72 + 0.22 * ramp(p[1], 0.04, 0.34))
    F.add('clawF', cf, 76, bone('legFR'), 'metal', h=0.0040, mirror=True, smooth=26)
    pb, cb = bear_paw(0.205, -0.312)
    bl = U(ball((0.195, 0.430, -0.315), (0.118, 0.185, 0.160)), cone((0.202, 0.360, -0.335), (0.205, 0.080, -0.340), 0.118, 0.090), k=0.04)
    F.add('legB', U(bl, pb, k=0.020), 560, w_limb('legBR', 0.50, 0.35), 'top', h=0.0066, mirror=True, smooth=13, plane=0.052, tone=lambda p, n: 0.72 + 0.22 * ramp(p[1], 0.04, 0.34))
    F.add('clawB', cb, 76, bone('legBR'), 'metal', h=0.0040, mirror=True, smooth=26)
    F.add('tail', fur([((0, 0.700, -0.455), (0, 0.690, -0.540), (0, 0.600, -0.575), 0.075, 0.055, (0, 0.5, -1)), ((0.030, 0.690, -0.460), (0.040, 0.660, -0.530), (0.028, 0.575, -0.550), 0.055, 0.040, (0.4, 0.3, -1)), ((-0.030, 0.690, -0.460), (-0.040, 0.660, -0.530), (-0.028, 0.575, -0.550), 0.055, 0.040, (-0.4, 0.3, -1))], k=0.010), 130, bone('tail'), 'top', h=0.0072, smooth=15, tone=lambda p, n: 0.86)
    return F

FIGURES['enemy:denBear'] = lambda: bear_figure('enemy:denBear')
PAINT['enemy:denBear'] = dict(grad=(0.76, 1.12), sky=0.40, edge=0.38, facet=0.024)

def beast_budgets():
    LOW['enemy:wolf'] = dict(trunk=280, spine=110, haunchR=24, haunchL=24, mane=420, chest=170, head=(420, 40), jaw=44, gum=8, palate=10, tongue=14, fangLow=6, nose=26, lip=14, fang=20, rim=14, eye=(10, 80), pupil=8, glint=4,
        ear=22, earIn=8, cheek=44, crown=60, legF=150, clawF=20, elbow=16, legB=160, clawB=20, tail=130, tailTip=50)
    LOW['enemy:wolfPup'] = {**LOW['enemy:wolf'], **dict(trunk=260, mane=340, chest=120, head=(380, 40), legF=130, legB=140, fang=8)}
    LOW['enemy:denBear'] = dict(trunk=960, mane=330, chest=66, head=(440, 40), jaw=52, gum=8, palate=10, tongue=14, fangLow=6, nose=30, lip=14, fang=18, rim=14, eye=(10, 80),
        pupil=8, glint=4, ear=30, earIn=10, cheek=66, legF=170, clawF=24, legB=170, clawB=24, tail=36)
