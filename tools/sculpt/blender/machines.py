"""
The inventor's two turrets, on their drawn rigs (root: the legs; body: the bowl; head: what turns and shoots). Roles: 'top' the painted
plate, 'trim' the brass, 'metal' the steel, 'leather' the straps, 'glow' the lens, 'ribbon' the rockets.
"""
def turret_figure(char):
    F = Figure(char); A = maker(F); rocket = char.endswith('ocketTurret')
    # ── Four jointed legs on brass feet ──
    L, J, FT = [], [], []
    for a in (38, 142, 218, 322):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); o = np.array([c, 0, s]); side = (-s, 0, c)
        k, f = o * 0.262 + (0, 0.335, 0), o * 0.325 + (0, 0.045, 0)
        L += [beam(k + (0, 0.035, 0) - o * 0.006, f, 0.030, 0.022, side, 0.007, 0.86), beam(o * 0.10 + (0, 0.235, 0), k - (0, 0.055, 0), 0.016, 0.014, side, 0.005), beam(o * 0.17 + (0, 0.330, 0), k, 0.020, 0.016, side, 0.005)]
        J += [rod_(k - np.array(side) * 0.038, k + np.array(side) * 0.038, 0.024, sides=8), rod_(o * 0.10 + (0, 0.235, 0) - np.array(side) * 0.024, o * 0.10 + (0, 0.235, 0) + np.array(side) * 0.024, 0.017, sides=6)]
        FT.append(block(o * 0.335 + (0, 0.024, 0), (0.046, 0.023, 0.046), 0.008, rot=(0, -a, 0), taper=(0.72, 0.72)))
    A('strut', U(*L), 900, 176, 'root', 'metal', 0.0056, smooth=22)
    A('joint', U(*J), 420, 104, 'root', 'trim', 0.0050, smooth=24)
    A('foot', U(*FT), 240, 64, 'root', 'trim', 0.0058, smooth=24)
    # ── The bowl ──
    bowl = turned([(0.225, 0.070, 0.070, 0.070), (0.255, 0.128, 0.128, 0.128), (0.310, 0.176, 0.176, 0.176), (0.360, 0.186, 0.186, 0.186), (0.420, 0.172, 0.172, 0.172), (0.455, 0.120, 0.120, 0.120)], p=2.1, r=0.012)
    A('bowl', bowl, 460, 104, 'body', 'top', 0.0066, smooth=20, plane=0.060)
    A('bowlBand', band(bowl, lambda P: np.abs(P[:, 1] - 0.372) - 0.017), 260, 72, 'body', 'trim', 0.0056, smooth=24)
    A('neckRod', U(rod_((0, 0.440, 0), (0, 0.585, 0), 0.060, sides=10), rod_((0, 0.480, 0), (0, 0.520, 0), 0.082, sides=10)), 200, 52, 'body', 'metal', 0.0056, smooth=24)
    # ── The head: a riveted box with brass edges ──
    box_ = block((0, 0.738, 0.0), (0.205, 0.150, 0.195), 0.060, taper=(0.90, 0.92)) if not rocket else U(block((0, 0.742, -0.01), (0.200, 0.158, 0.190), 0.070, taper=(0.94, 0.94)))
    A('case', box_, 640, 130, 'head', 'top', 0.0068, smooth=20, plane=0.075)
    A('caseBand', U(band(box_, lambda P: np.abs(P[:, 1] - 0.622) - 0.018), band(box_, lambda P: np.abs(P[:, 1] - 0.848) - 0.012)), 520, 128, 'head', 'trim', 0.0058, smooth=24)
    A('strapHead', band(box_, lambda P: np.abs(P[:, 2] + 0.095) - 0.020, 0.0, 0.0145), 300, 80, 'head', 'leather', 0.0056, smooth=24)
    rv = [(q * 0.212, y, z) for q in (1, -1) for y in (0.735,) for z in (0.110, 0.030, -0.040)] + [(x, 0.735, -0.206) for x in (-0.13, 0.13)]
    A('rivet', U(*[ball(touch(box_, p, (-np.sign(p[0]), 0, 0) if abs(p[0]) > 0.2 else (0, 0, 1), 0.2), 0.0125) for p in rv]), 200, 48, 'head', 'trim', 0.0040, smooth=40)
    # The key in its back.
    K = [rod_((0, 0.735, -0.185), (0, 0.735, -0.268), 0.014, sides=6)] + [hoop((q * 0.030, 0.735, -0.286), (0, 0, 1), 0.024, 0.0085) for q in (1, -1)]
    A('key', U(*K), 240, 64, 'head', 'gold', 0.0042, smooth=28)
    lens = (-0.095, 0.800, 0.0) if not rocket else (0.0, 0.862, 0.0)
    z = touch(box_, (lens[0], lens[1], 0.6), (0, 0, -1), 0.6)[2]; r = 0.050 if not rocket else 0.033
    A('lensRim', hoop((lens[0], lens[1], z + 0.004), (0, 0.12, 1), r, 0.0125, flat=1.5), 220, 60, 'head', 'trim', 0.0050, smooth=26)
    A('lens', ball((lens[0], lens[1], z - 0.004), (r * 0.94, r * 0.94, 0.024)), 90, 26, 'head', 'glow', 0.0050, smooth=40, mat='glow')
    if not rocket:
        # Two barrels, one over the other, in a brass mount.
        A('mount', block((0.075, 0.728, 0.190), (0.066, 0.092, 0.040), 0.016), 130, 36, 'head', 'trim', 0.0058, smooth=24)
        for i, y in enumerate((0.772, 0.688)):
            b = U(rod_((0.075, y, 0.200), (0.075, y, 0.610), 0.031, sides=10), rod_((0.075, y, 0.575), (0.075, y, 0.632), 0.038, sides=10))
            A('barrel%d' % i, cut(b, rod_((0.075, y, 0.585), (0.075, y, 0.700), 0.021)), 250, 60, 'head', lambda p, n, y=y: 'dark' if p[2] > 0.584 and math.hypot(p[0] - 0.075, p[1] - y) < 0.0225 else 'metal', 0.0046, smooth=24)
    else:
        for q, nm in ((1, 'R'), (-1, 'L')):
            c = (q * 0.092, 0.728)
            b = U(rod_((c[0], c[1], 0.150), (c[0], c[1], 0.505), 0.076, sides=8), rod_((c[0], c[1], 0.470), (c[0], c[1], 0.520), 0.084, sides=8))
            A('tube' + nm, cut(b, rod_((c[0], c[1], 0.440), (c[0], c[1], 0.600), 0.060)), 320, 72, 'head', lambda p, n, c=c: 'dark' if p[2] > 0.440 and math.hypot(p[0] - c[0], p[1] - c[1]) < 0.061 else 'metal', 0.0060, smooth=22)
            A('tubeRim' + nm, hoop((c[0], c[1], 0.205), (0, 0, 1), 0.080, 0.012, flat=1.4), 180, 46, 'head', 'trim', 0.0056, smooth=26)
            A('rocket' + nm, U(rod_((c[0], c[1], 0.445), (c[0], c[1], 0.515), 0.047, sides=8), rod_((c[0], c[1], 0.505), (c[0], c[1], 0.592), 0.047, 0.004, sides=8)), 130, 36, 'head', 'ribbon', 0.0050, smooth=22)
    return F
creature('minion:turret', 'machines.py', turret_figure, 10000, 0.88, grad=(0.80, 1.10))
creature('minion:rocketTurret', 'machines.py', turret_figure, 10000, 0.88, grad=(0.80, 1.10))
