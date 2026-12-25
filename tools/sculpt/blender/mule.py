"""
The mule of the carts and the wagon (roadmap #300, the owner, 2026-12-26: "sculpt the mule"), after `concepts/prop-mule.png`: a barrel on
four straight legs, a long sleepy head, a stiff mane, the harness. The robbed caravan's wears a bandit's hat, its ears through the brim.
The wagon's reins start at the collar's rings (`buildWagon`, rigs/creatures.ts): move those with these.
"""
def mule_figure(char, hat=False):
    F = Figure(char); A = maker(F); H = bone('head')
    # The neck bends between the collar, which the body carries, and the head.
    w_neck = lambda p: mix(bone('body'), H, smooth01(ramp(p[2] + 0.55 * (p[1] - 0.95), 0.40, 0.56)))
    # ── Barrel, chest and quarters, the neck out of the shoulders ──
    t = U(ball((0, 0.745, 0.215), (0.232, 0.252, 0.250)), cone((0, 0.735, 0.13), (0, 0.750, -0.24), 0.236, 0.228), ball((0, 0.775, -0.290), (0.228, 0.236, 0.245)), k=0.08)
    for q in (1, -1): t = U(t, ball((q * 0.128, 0.690, 0.270), (0.112, 0.175, 0.130)), ball((q * 0.130, 0.700, -0.300), (0.115, 0.185, 0.165)), k=0.045)
    neck = chain([(0, 0.830, 0.260, 0.190), (0, 0.950, 0.385, 0.146), (0, 1.045, 0.490, 0.112)], k=0.05)
    t = U(t, neck, k=0.06)
    A('trunk', t, 2300, 350, w_neck, lambda p, n: 'trim' if n[1] < -0.62 and p[1] < 0.60 and abs(p[2]) < 0.36 else 'top', 0.0078, smooth=15, plane=0.080, tone=lambda p, n: 0.84 + 0.20 * ramp(p[1], 0.50, 0.90))
    # ── The head: long, a heavy brow, a broad pale muzzle ──
    sk = U(ball((0, 1.050, 0.555), (0.114, 0.118, 0.130)), cone((0, 1.030, 0.610), (0, 0.935, 0.825), 0.106, 0.080), ball((0, 0.916, 0.852), (0.086, 0.074, 0.072)), ball((0, 0.880, 0.832), (0.070, 0.046, 0.070)), k=0.040)
    for q in (1, -1): sk = U(sk, ball((q * 0.066, 1.082, 0.655), (0.036, 0.020, 0.040), rot=(24, 0, 0)), ball((q * 0.060, 0.975, 0.590), (0.050, 0.070, 0.070)), k=0.025)
    mouth = lambda P: P[:, 1] - 0.874 - 0.16 * np.abs(P[:, 0]) - 0.26 * np.maximum(0.880 - P[:, 2], 0)
    sk = cut(sk, where(ball((0, 0.87, 0.92), (0.13, 0.10, 0.115)), lambda P: np.abs(mouth(P)) - 0.0040), k=0.003)
    A('head', sk, 1700, (340, 50), H, lambda p, n: 'trim' if p[2] - 0.45 * (p[1] - 0.92) > 0.800 else 'top', 0.0060, smooth=15, plane=0.052, tone=lambda p, n: 0.88 + 0.14 * ramp(p[1], 0.85, 1.10))
    A('nostril', ball((0.040, 0.936, 0.9120), (0.0155, 0.022, 0.012), rot=(0, 0, 24)), 50, 14, H, 'dark', 0.0040, mirror=True, smooth=40)
    small_eye(F, sk, 0.082, 1.040, (0.80, 0.12, 0.58), 0.0235, 'dark', glint=0.32); LOW[char].update(rim=14, eye=20, glint=4)
    # (Half shut: the lid lies over the eye's upper half.)
    n_ = unit_((0.80, 0.12, 0.58)); e = np.array([0.082, 1.040, touch(sk, (0.082, 1.040, 1.2), (0, 0, -1), 1.1)[2]]) + n_ * 0.004
    A('lid', where(ball(e, 0.0330), lambda P: e[1] + 0.004 - P[:, 1] - 0.10 * (P[:, 2] - e[2])), 130, 20, H, 'bottom', 0.0046, mirror=True, smooth=24)
    # ── Ears: tall cups, dark at the tips, rosy inside ──
    ear = lambda k, d, lift: plate([(-0.024 * k, 0.0), (0.024 * k, 0.0), (0.045 * k, 0.085), (0.036 * k, 0.165), (0.004, 0.232 * (0.86 + 0.14 * k)), (-0.030 * k, 0.165), (-0.041 * k, 0.085)], np.array((0.072, 1.128, 0.520)) + np.array((0.10, -0.02, 0.97)) * lift, (0.97, -0.24, -0.10), (0.235, 0.965, -0.115), d, 0.005, dish=lambda uv: -0.022 * np.clip(1 - np.abs(uv[:, 0]) / 0.045, 0, 1))
    A('ear', U(ear(1.0, 0.0150, 0.0), ball((0.072, 1.128, 0.520), (0.034, 0.026, 0.032)), k=0.016), 300, 50, H, lambda p, n: 'hair' if p[1] > 1.300 else 'top', 0.0054, mirror=True, smooth=18, plane=0.045)
    A('earIn', ear(0.62, 0.0060, 0.0160), 90, 18, H, 'blush', 0.0050, mirror=True, smooth=24)
    # ── The mane: stiff wedges along the crest, a tuft between the ears ──
    crest = U(neck, sk); M = []
    for i, (y, z) in enumerate(((0.985, 0.235), (1.020, 0.285), (1.055, 0.335), (1.090, 0.385), (1.120, 0.430), (1.145, 0.480), (1.155, 0.530))):
        p = np.array(touch(crest, (0, 1.6, z), (0, -1, 0), 1.4)); o = unit_((0, 0.86, -0.50)); L = 0.100 - 0.006 * abs(i - 3)
        M.append((tuple(p - o * 0.030), tuple(p + o * L * 0.55), tuple(p + o * L + np.array((0, 0, -0.012))), 0.036, 0.021, (1, 0, 0)))
    A('mane', fur(M, k=0.004), 420, 68, w_neck, 'hair', 0.0062, smooth=16)
    A('forelock', fur([((0, 1.150, 0.560), (0, 1.182, 0.625), (0, 1.150, 0.672), 0.030, 0.017, (0, 1, 0.3)), ((0.022, 1.150, 0.555), (0.032, 1.172, 0.610), (0.036, 1.138, 0.648), 0.022, 0.014, (0, 1, 0.3))], k=0.004), 110, 16, H, 'hair', 0.0054, smooth=16)
    # ── Legs, dark towards the hooves; the hind ones with a hock ──
    dusk = lambda p, n: 'bottom' if p[1] < 0.215 + 0.018 * math.sin(math.atan2(p[0] - 0.17, p[2]) * 5) else 'top'
    fl = U(cone((0.132, 0.690, 0.280), (0.165, 0.375, 0.290), 0.084, 0.062), ball((0.167, 0.350, 0.294), (0.062, 0.056, 0.062)), cone((0.167, 0.350, 0.290), (0.170, 0.080, 0.296), 0.054, 0.049), k=0.028)
    bl = U(ball((0.136, 0.600, -0.300), (0.092, 0.160, 0.140), rot=(-10, 0, 0)), cone((0.158, 0.510, -0.285), (0.168, 0.345, -0.335), 0.080, 0.057), cone((0.168, 0.350, -0.335), (0.170, 0.080, -0.300), 0.054, 0.049), k=0.028)
    leg = lambda b: (lambda p: mix(bone(b), bone('body'), smooth01(ramp(p[1], 0.50, 0.68))))
    A('legF', fl, 560, 88, leg('legFR'), dusk, 0.0064, mirror=True, smooth=15, plane=0.052)
    A('legB', bl, 620, 94, leg('legBR'), dusk, 0.0064, mirror=True, smooth=15, plane=0.052)
    for nm, z in (('F', 0.298), ('B', -0.298)):
        A('hoof' + nm, ground(rod_((0.170, 0.092, z), (0.170, 0.0, z + 0.016), 0.057, 0.074, sides=10)), 140, 28, f'leg{nm}R', 'dark', 0.0058, mirror=True, smooth=18)
    # ── The tail, thin, a dark tuft at its end ──
    wt = lambda p: mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.49, 0.59)))
    A('tail', chain([(0, 0.920, -0.470, 0.040), (0, 0.905, -0.560, 0.030), (0, 0.800, -0.610, 0.023), (0, 0.660, -0.625, 0.019)], k=0.02), 220, 40, wt, 'top', 0.0056, smooth=18)
    A('tuft', fur([((x * 0.4, 0.690, -0.622 - z * 0.4), (x, 0.590, -0.632 - z), (x * 0.5, 0.590 - L, -0.622 - z), 0.034, 0.026, (x, 0.05, -1)) for x, z, L in ((0, 0.012, 0.130), (0.020, -0.004, 0.090), (-0.020, -0.004, 0.100))], k=0.006), 200, 30, 'tail', 'hair', 0.0056, smooth=16)
    # ── The harness: a padded collar with two rings, a pad on the back, its girth, the bridle ──
    c, ax = (0, 0.850, 0.372), (0, 0.50, 0.866)
    A('collar', hoop(c, ax, (0.216, 0.222), 0.0310, flat=1.35), 640, 100, 'body', 'leather', 0.0072, smooth=18, tone=lambda p, n: 0.96)
    A('piping', U(*[hoop(np.array(c) + unit_(ax) * d, ax, (0.232, 0.238), 0.0095) for d in (0.036, -0.036)], k=0.0), 420, 0, 'body', 'belt', 0.0052, smooth=24)
    A('lug', beam((0.236, 0.880, 0.378), (0.262, 0.862, 0.384), 0.018, 0.012, side=(0, 0.5, 0.86), r=0.004), 60, 12, 'body', 'leather', 0.0048, mirror=True, smooth=24)
    A('ring', hoop((0.262, 0.838, 0.384), (0.90, 0.10, 0.42), 0.030, 0.0072), 170, 32, 'body', 'metal', 0.0040, mirror=True, smooth=30)
    pad = lambda g: (lambda P: np.maximum(np.abs(P[:, 2] + 0.055) - 0.125 + g, 0.795 + g - P[:, 1]))
    A('pad', where(shell(t, -0.004, 0.0130), pad(0.0), k=0.004), 420, 60, 'body', 'belt', 0.0072, smooth=18)
    A('padTop', where(shell(t, 0.0040, 0.0230), pad(0.022), k=0.004), 360, 50, 'body', 'leather', 0.0072, smooth=18, tone=lambda p, n: 0.94 + 0.16 * ramp(p[1], 0.82, 1.0))
    A('girth', where(shell(t, -0.004, 0.0120), lambda P: np.maximum(np.abs(P[:, 2] + 0.050) - 0.026, P[:, 1] - 0.840), k=0.003), 340, 48, 'body', 'leather', 0.0070, smooth=20)
    # (Each strap is a slab of the head: across the nose, behind the brow, and one along each cheek.)
    ln = lambda n, d, w: (lambda P: np.abs(P @ unit_(n) - np.dot(unit_(n), d)) - w)
    strap = lambda g, o=0.0105: where(shell(sk, -0.005, o), g, k=0.002)
    A('noseBand', strap(ln((0, -0.42, 0.91), (0, 0.965, 0.758), 0.0145)), 300, 48, H, 'leather', 0.0052, smooth=20)
    A('crown', strap(lambda P: np.maximum(ln((0, -0.10, 0.995), (0, 1.04, 0.575), 0.0135)(P), 0.955 - P[:, 1])), 260, 44, H, 'leather', 0.0052, smooth=20)
    A('cheek', strap(lambda P: np.maximum(np.maximum(ln((0, 0.90, 0.44), (0, 0.972, 0.670), 0.0125)(P), np.abs(P[:, 2] - 0.665) - 0.088), 0.02 - P[:, 0]), 0.0085), 160, 20, H, 'leather', 0.0052, mirror=True, smooth=20)
    for i, (y, z) in enumerate(((0.932, 0.744), (1.012, 0.578))):
        q = np.array(touch(sk, (0.6, y, z), (-1, 0, 0), 0.6)); nn = unit_((0.96, 0, 0.28 if i == 0 else 0.0))
        A('buckle%d' % i, block(tuple(q + nn * 0.010), (0.0075, 0.0170, 0.0170), 0.003, rot=(24, -16 if i == 0 else 0, 0)), 70, 12, H, 'metal', 0.0042, mirror=True, smooth=28)
    if hat:
        # The raiders' hat, cocked, the ears through its brim: a dented crown, their red band.
        o, up = np.array((0.004, 1.176, 0.590)), unit_((-0.20, 0.96, 0.10)); u = unit_(np.cross(up, (0, 0, 1))); v = np.cross(u, up)
        poly = [((0.176 + 0.010 * math.sin(3 * a)) * math.cos(a), (0.190 + 0.008 * math.cos(2 * a)) * math.sin(a)) for a in np.arange(18) * math.pi / 9]
        A('brim', plate(poly, o, u, v, 0.0085, 0.004, dish=lambda uv: 0.030 * (uv[:, 0] / 0.18) ** 2 - 0.022 * (uv[:, 1] / 0.19) ** 2), 420, 80, H, 'headCol', 0.0066, smooth=18)
        crown = cut(U(cone(o + v * 0.012, o + v * 0.012 + up * 0.092, 0.080, 0.062), ball(o + v * 0.012 + up * 0.030, (0.082, 0.050, 0.086)), k=0.02), ball(o + v * 0.012 + up * 0.185, (0.030, 0.050, 0.070)), k=0.018)
        A('crownH', where(crown, lambda P: -((P - o) @ up)), 420, 72, H, 'headCol', 0.0064, smooth=16, tone=lambda p, n: 1.08)
        A('hatBand', where(shell(crown, -0.004, 0.0075), lambda P: np.abs((P - o) @ up - 0.026) - 0.0150, k=0.002), 260, 44, H, 'ribbon', 0.0054, smooth=20)
    return F
creature('prop:mule', 'mule.py', mule_figure, 10000)
creature('prop:raidersMule', 'mule.py', lambda c: mule_figure(c, True), 10000)
