"""
The golems on their rig (no neck, wide shoulders at 0.48, knees at 0.20): boulders fitted together, the core in the chest; and the cyclops,
who is flesh on the same bones. 'top' stone, 'bottom' darker stone, 'metal' plates, 'leather' straps, 'glow'/'eyeGlow' the light inside.
"""
def w_gleg(p):
    if p[1] > 0.24: return mix(bone('hips'), bone('legR'), smooth01(ramp(p[1], 0.44, 0.36)))
    return mix(bone('legR'), bone('shinR'), smooth01(ramp(p[1], 0.24, 0.16)))
def w_garm(p): return mix(bone('torso'), bone('armR'), ramp(p[0] + max(0.0, 0.84 - p[1]), 0.265, 0.400))
w_pad = lambda p: mix(bone('torso'), bone('armR'), 0.35)   # what sits on a shoulder: it tips a little with the arm
w_padL = lambda p: mix(bone('torso'), bone('armL'), 0.35)
FIST_G = (0.480, 0.345, 0.010)
def rock_fist(c, k=1.0, mirror_=False):
    """A great hand half closed: a block of a palm, four square fingers curled in, a thumb in front."""
    x, y, z = c; F_ = [block((x + 0.004 * k, y + 0.030 * k, z - 0.005), (0.066 * k, 0.066 * k, 0.092 * k), 0.026 * k, taper=(1.1, 1.08))]
    for i, zz in enumerate((0.070, 0.024, -0.022, -0.066)):
        r = (0.026, 0.028, 0.027, 0.024)[i] * k
        F_.append(chain([(x + 0.046 * k, y + 0.010 * k, z + zz * k, r), (x + 0.048 * k, y - 0.050 * k, z + zz * k * 1.02, r * 1.02), (x + 0.008 * k, y - 0.086 * k, z + zz * k, r * 0.96), (x - 0.034 * k, y - 0.070 * k, z + zz * k * 0.95, r * 0.86)], k=0.006))
    F_.append(ball((x + 0.006 * k, y - 0.040 * k, z), (0.044 * k, 0.040 * k, 0.082 * k)))         # (closed: no light through it)
    F_.append(chain([(x - 0.030 * k, y + 0.030 * k, z + 0.080 * k, 0.029 * k), (x - 0.046 * k, y - 0.020 * k, z + 0.106 * k, 0.027 * k), (x - 0.030 * k, y - 0.062 * k, z + 0.094 * k, 0.021 * k)], k=0.006))
    return U(*F_, k=0.008)

def golem_body(A, seed=1, deep=0.80, cuts=16, plane=0.0, role='top', core=True, tone=None, belly=1.0):
    """The boulders of a golem. Returns the trunk."""
    B = lambda c, r, i, rot=None, n=cuts: boulder(c, r, seed * 31 + i, n, rot, deep)
    trunk = U(B((0, 0.800, -0.020), (0.315, 0.245, 0.235), 1), B((0, 0.600, 0.020), (0.258 * belly, 0.205, 0.215 * belly), 2), B((0.175, 0.850, 0.030), (0.185, 0.165, 0.185), 3), B((-0.175, 0.850, 0.030), (0.185, 0.165, 0.185), 4), B((0, 0.430, 0.0), (0.225, 0.115, 0.165), 5), k=0.012)
    hw = lambda p: mix(bone('hips'), bone('torso'), smooth01(ramp(p[1], 0.40, 0.52)))
    A('trunk', trunk, 1900, 420, hw, role, 0.0092, smooth=12, plane=plane, tone=tone or (lambda p, n: 0.86 + 0.16 * ramp(p[1], 0.36, 0.62)))
    A('arm', U(B((0.440, 0.880, 0.0), (0.145, 0.140, 0.145), 6), B((0.485, 0.760, 0.0), (0.112, 0.125, 0.115), 7), k=0.010), 700, 140, w_garm, role, 0.0080, mirror=True, smooth=12, plane=plane)
    A('fore', U(B((0.484, 0.590, 0.0), (0.138, 0.150, 0.140), 8), B((0.480, 0.460, 0.004), (0.112, 0.085, 0.118), 9), k=0.010), 700, 140, 'foreR', role, 0.0080, mirror=True, smooth=12, plane=plane)
    A('hand', rock_fist(FIST_G, 1.12), 900, 190, 'handR', role, 0.0066, mirror=True, smooth=14, plane=plane)
    A('leg', U(B((0.195, 0.345, 0.0), (0.135, 0.125, 0.140), 10), B((0.200, 0.170, 0.004), (0.122, 0.105, 0.125), 11), k=0.008), 560, 116, w_gleg, role, 0.0080, mirror=True, smooth=12, plane=plane)
    A('foot', ground(U(block((0.200, 0.040, 0.035), (0.122, 0.046, 0.160), 0.030, taper=(0.86, 0.84)), *[ball((0.200 + d, 0.034, 0.180), (0.038, 0.034, 0.042)) for d in (-0.076, 0, 0.076)], k=0.012)), 320, 64, 'footR', role, 0.0076, mirror=True, smooth=14, plane=plane)
    return trunk
def core_disc(A, trunk, y=0.745, r=0.128, role='metal', bars=False, gem=False, rays=0):
    z = touch(trunk, (0, y, 1.0), (0, 0, -1), 1.0)[2]
    A('coreRim', U(hoop((0, y, z - 0.004), (0, 0.05, 1), r, 0.030, 1.25), studs((0, y, z + 0.030), (0, 0.05, 1), r, 8, 0.010, 0.5)), 460, 108, 'torso', role, 0.0066, smooth=18)
    A('core', shard((0, y, z - 0.060), (0, y, z + 0.052), r * 0.92, 0.78) if gem else ball((0, y, z - 0.006), (r * 0.92, r * 0.92, 0.036)), 160, 44, 'torso', 'glow', 0.0070, smooth=16 if gem else 30, mat='glow')
    if bars: A('bars', U(*[rod_((x, y - math.sqrt(max(0, (r * 0.95) ** 2 - x * x)), z + 0.030), (x, y + math.sqrt(max(0, (r * 0.95) ** 2 - x * x)), z + 0.030), 0.0085, sides=6) for x in (-0.054, -0.018, 0.018, 0.054)]), 150, 48, 'torso', 'dark', 0.0046, smooth=26)
    if rays:
        L = []
        for i in range(rays):
            a = 2 * math.pi * (i + 0.5) / rays; d = np.array([math.cos(a), math.sin(a)])
            L.append([((d[0] * q, y + d[1] * q, 1.0), (0, 0, -1)) for q in (r * 1.42, r * 1.75, r * 2.05)])
        A('ray', cracks(trunk, L, 0.0125, 0.1), 200, 64, 'torso', 'glow', 0.0058, smooth=26, mat='glow')
    return z
def golem_eyes(A, skull, x=0.066, y=1.105, w=0.030, h=0.012, tilt=12, d=0.004):
    z = touch(skull, (x, y, 1.0), (0, 0, -1), 1.0)[2]
    A('eye', plate([(-w, -h * 0.6), (-w * 0.2, h * 0.8), (w, h * 1.5), (w * 0.8, -h), (-w * 0.4, -h)], (x, y, z + d), (1, 0, -0.35), (0, 1, 0.1), 0.010, 0.004), 40, 12, 'head', 'eyeGlow', 0.0042, mirror=True, smooth=30, mat='glow')
def seam_lines(form, seed, n, y0, y1, side=1, r=0.0085, front=None):
    """Glowing cracks wandering over a form, all round it."""
    g = np.random.RandomState(seed); L = []
    for i in range(n):
        a = 2 * math.pi * (i + g.uniform(-0.25, 0.25)) / n if front is None else g.uniform(-front, front) + math.pi / 2; y = g.uniform(y0, y1); c = []
        for s in range(4):
            d = np.array([math.cos(a), 0, math.sin(a)]); m = (form.lo + form.hi) / 2
            c.append(((m[0] + d[0] * 0.6, y, m[2] + d[2] * 0.6), tuple(-d))); a += g.uniform(-0.32, 0.32); y += (y1 - y0) * g.uniform(0.16, 0.34) * (1 if i % 2 else -1); y = min(max(y, y0), y1)
        L.append(c)
    return cracks(form, L, r, 0.25)

def iron_figure(char):
    F = Figure(char); A = maker(F)
    t = golem_body(A, 1)
    sk = U(even(boulder((0, 1.105, 0.020), (0.150, 0.130, 0.150), 91, 14)), block((0, 1.165, 0.060), (0.140, 0.030, 0.130), 0.020), k=0.008)
    sk = cut(sk, block((0, 1.108, 0.190), (0.110, 0.022, 0.060), 0.010), k=0.004)
    A('head', sk, 700, 150, 'head', 'top', 0.0070, smooth=13)
    golem_eyes(A, sk, 0.052, 1.106, 0.034, 0.012, 0, 0.006)
    A('slab', U(block((0.420, 1.022, 0.0), (0.150, 0.036, 0.150), 0.016, rot=(0, 0, 8)), *[ball((0.420 + dx, 1.062 - dx * -0.14, dz), 0.017) for dx in (-0.08, 0.08) for dz in (-0.09, 0.09)]), 360, 84, w_pad, 'bottom', 0.0072, mirror=True, smooth=18)
    core_disc(A, t, rays=8)
    A('strapA', hoop((0.484, 0.690, 0.0), (0.1, 1, 0), (0.104, 0.108), 0.013, 1.9), 220, 56, 'armR', 'leather', 0.0062, mirror=True, smooth=22)
    A('strapL', hoop((0.200, 0.255, 0.002), (0, 1, 0), (0.110, 0.114), 0.012, 1.9), 220, 52, 'legR', 'leather', 0.0062, mirror=True, smooth=22)
    return F
def colossus_figure(char):
    F = Figure(char); A = maker(F)
    t = golem_body(A, 2, 0.86, 18)
    sk = turned([(0.985, 0.150, 0.150, 0.150), (1.060, 0.156, 0.160, 0.156), (1.150, 0.138, 0.146, 0.140), (1.215, 0.090, 0.098, 0.095), (1.240, 0.030, 0.034, 0.034)], 2.2, r=0.012)
    sk = cut(sk, block((0, 1.118, 0.170), (0.112, 0.017, 0.080), 0.005), *[block((x, 1.050, 0.170), (0.008, 0.026, 0.050), 0.003) for x in (-0.036, 0, 0.036)], k=0.003)
    A('head', sk, 620, 132, 'head', 'top', 0.0066, smooth=16, plane=0.05)
    A('comb', where(shell(sk, -0.004, 0.020), lambda P: np.maximum(np.abs(P[:, 0]) - 0.022, 1.140 - P[:, 1]), k=0.003), 180, 48, 'head', 'metal', 0.0056, smooth=22)
    A('visor', where(shell(sk, -0.004, 0.014), lambda P: np.maximum(np.abs(P[:, 1] - 1.150) - 0.016, 0.010 - P[:, 2]), k=0.003), 180, 48, 'head', 'metal', 0.0056, smooth=22)
    A('horn', beam((0.088, 1.170, -0.010), (0.178, 1.420, -0.030), 0.036, 0.024, (1, 0, 0), 0.006, 0.45), 90, 24, 'head', 'metal', 0.0060, mirror=True, smooth=22)
    golem_eyes(A, grown(sk, 0.0), 0.060, 1.118, 0.040, 0.011, 0, -0.010)
    # ── Towers for shoulders ──
    c = (0.455, 0, 0)
    tower = U(rod_((0.455, 0.905, 0), (0.455, 1.075, 0), 0.150, 0.150, sides=8), rod_((0.455, 1.050, 0), (0.455, 1.110, 0), 0.168, sides=8))
    tower = cut(tower, rod_((0.455, 1.080, 0), (0.455, 1.300, 0), 0.128, sides=8), *[block((0.455, 1.150, 0), (0.020, 0.044, 0.300), 0.002, rot=(0, a, 0)) for a in (22, 67, 112, 157)], k=0.003)
    A('tower', tower, 640, 150, w_pad, 'top', 0.0072, mirror=True, smooth=20)
    A('towerRim', U(hoop((0.455, 0.935, 0), (0, 1, 0), 0.158, 0.018, 1.5), *[spike((0.455 + math.cos(a) * 0.150, 0.985, math.sin(a) * 0.150), (0.455 + math.cos(a) * 0.222, 0.990, math.sin(a) * 0.222), 0.026) for a in np.radians((0, 60, 120, -60, -120))]), 420, 108, w_pad, 'metal', 0.0062, mirror=True, smooth=20)
    A('sideHorn', spike((0.215, 1.020, -0.02), (0.250, 1.165, -0.03), 0.034), 50, 12, 'torso', 'top', 0.0060, mirror=True, smooth=20)
    core_disc(A, t, bars=True)
    A('plateArm', U(where(shell(boulder((0.484, 0.590, 0.0), (0.138, 0.150, 0.140), 70, 18, None, 0.86), -0.004, 0.018), lambda P: np.maximum(0.515 - P[:, 0], np.abs(P[:, 1] - 0.590) - 0.085), k=0.004), *[ball((0.618 - 0.006 * (y > 0.6), y, z), 0.013) for y in (0.525, 0.650) for z in (-0.060, 0.060)]), 300, 76, 'foreR', 'metal', 0.0062, mirror=True, smooth=20)
    A('light', shard((0.634, 0.530, 0.0), (0.634, 0.650, 0.0), 0.020, 0.5), 50, 14, 'foreR', 'glow', 0.0044, mirror=True, smooth=20, mat='glow')
    A('belt', where(shell(t, -0.004, 0.018), lambda P: np.abs(P[:, 1] - 0.505) - 0.026, k=0.003), 300, 84, 'torso', 'metal', 0.0068, smooth=20)
    A('spine', where(shell(t, -0.004, 0.022), lambda P: np.maximum(np.abs(P[:, 0]) - 0.030, np.maximum(P[:, 2] + 0.05, 0.530 - P[:, 1])), k=0.004), 220, 56, 'torso', 'metal', 0.0066, smooth=20)
    A('strapA', hoop((0.484, 0.690, 0.0), (0.1, 1, 0), (0.106, 0.110), 0.013, 1.9), 220, 56, 'armR', 'leather', 0.0062, mirror=True, smooth=22)
    return F
def gargoyle_figure(char):
    F = Figure(char); A = maker(F)
    t = golem_body(A, 3)
    sk = U(even(boulder((0, 1.090, 0.030), (0.150, 0.130, 0.145), 93, 12, None, 0.86)), block((0, 1.030, 0.110), (0.095, 0.038, 0.080), 0.024), k=0.018)
    for q in (1, -1): sk = U(sk, ball((q * 0.060, 1.142, 0.150), (0.062, 0.024, 0.040), rot=(14, 0, -22 * q)), k=0.012)
    sk = cut(sk, block((0, 1.040, 0.190), (0.084, 0.0055, 0.040), 0.002), k=0.003)
    A('head', sk, 800, 170, 'head', 'top', 0.0062, smooth=14)
    A('fang', U(lock((0.052, 1.030, 0.186), (0.056, 1.055, 0.196), (0.054, 1.086, 0.190), 0.013, 0.012, (0, 0, 1), end=0.08)), 30, 8, 'head', 'gold', 0.0034, mirror=True, smooth=26)
    A('nose', ball((0, 1.088, 0.176), (0.030, 0.024, 0.024)), 50, 14, 'head', 'top', 0.0046, smooth=24)
    A('horn', chain([(0.095, 1.150, 0.0, 0.040), (0.165, 1.180, 0.0, 0.034), (0.200, 1.235, 0.010, 0.022), (0.190, 1.290, 0.025, 0.005)], k=0.012), 200, 48, 'head', 'bottom', 0.0060, mirror=True, smooth=18)
    golem_eyes(A, sk, 0.058, 1.112, 0.030, 0.012, 18, 0.004)
    A('slab', U(boulder((0.415, 1.010, 0.0), (0.165, 0.052, 0.155), 97, 12, (0, 0, 10)), *[ball((0.415 + dx, 1.060, dz), 0.018) for dx in (-0.07, 0.07) for dz in (-0.08, 0.08)]), 360, 84, w_pad, 'bottom', 0.0072, mirror=True, smooth=16)
    core_disc(A, t, role='top', gem=True, rays=5)
    r = np.array([0.110, 0.900, -0.200]); T = [r + np.array(q) for q in ((0.120, 0.215, -0.120), (0.250, 0.130, -0.190), (0.265, -0.030, -0.170), (0.170, -0.150, -0.110), (0.05, -0.170, -0.04))]
    A('wing', web(r, T, 0.0085, 0.018, 0.30), 460, 100, 'torso', 'bottom', 0.0066, mirror=True, smooth=20)
    A('belt', where(shell(t, -0.004, 0.020), lambda P: np.abs(P[:, 1] - 0.505) - 0.028, k=0.003), 300, 84, 'torso', 'leather', 0.0068, smooth=20)
    A('strapA', hoop((0.484, 0.690, 0.0), (0.1, 1, 0), (0.106, 0.110), 0.014, 1.9), 220, 56, 'armR', 'leather', 0.0062, mirror=True, smooth=22)
    A('claw', U(*[lock((0.200 + d, 0.040, 0.205), (0.200 + d, 0.038, 0.225), (0.200 + d, 0.006, 0.245), 0.018, 0.018, (0, 1, 0), end=0.1) for d in (-0.076, 0, 0.076)]), 66, 18, 'footR', 'metal', 0.0040, mirror=True, smooth=26)
    return F
def cinder_figure(char):
    F = Figure(char); A = maker(F)
    t = golem_body(A, 5, 0.78)
    def crack(name, f, n, w, seed, on, tris, bones, h, mirror=False):
        A(name, where(shell(f, -0.010, 0.0035), plates_gap(f, n, w, seed), k=0.002), tris, Made(lambda: plates_low(f, n, w, seed, True)), bones, 'glow', h, mirror=mirror, smooth=30, mat='glow')
        LOW[char][on] = Made(lambda: plates_low(f, n, w, seed))
    crack('crackT', t, 24, 0.0085, 3, 'trunk', 900, lambda p: mix(bone('hips'), bone('torso'), smooth01(ramp(p[1], 0.40, 0.52))), 0.0056)
    Bo = lambda c, r, i: boulder(c, r, 5 * 31 + i, 16, None, 0.78)
    fo = U(Bo((0.484, 0.590, 0.0), (0.138, 0.150, 0.140), 8), Bo((0.480, 0.460, 0.004), (0.112, 0.085, 0.118), 9), k=0.010)
    lg = U(Bo((0.195, 0.345, 0.0), (0.135, 0.125, 0.140), 10), Bo((0.200, 0.170, 0.004), (0.122, 0.105, 0.125), 11), k=0.008)
    ua = U(Bo((0.440, 0.880, 0.0), (0.145, 0.140, 0.145), 6), Bo((0.485, 0.760, 0.0), (0.112, 0.125, 0.115), 7), k=0.010)
    crack('crackA', ua, 10, 0.0075, 4, 'arm', 400, w_garm, 0.0052, mirror=True)
    crack('crackF', fo, 10, 0.0075, 5, 'fore', 400, 'foreR', 0.0052, mirror=True)
    crack('crackL', lg, 10, 0.0075, 6, 'leg', 400, w_gleg, 0.0052, mirror=True)
    sk = U(even(boulder((0, 1.090, 0.030), (0.150, 0.130, 0.145), 95, 12, None, 0.86)), block((0, 1.030, 0.110), (0.095, 0.038, 0.080), 0.024), k=0.018)
    for q in (1, -1): sk = U(sk, ball((q * 0.060, 1.142, 0.150), (0.062, 0.024, 0.040), rot=(14, 0, -22 * q)), k=0.012)
    A('head', sk, 760, 160, 'head', 'top', 0.0062, smooth=14)
    A('horn', spike((0.095, 1.170, 0.010), (0.150, 1.285, 0.015), 0.044), 60, 16, 'head', 'bottom', 0.0058, mirror=True, smooth=18)
    golem_eyes(A, sk, 0.058, 1.112, 0.032, 0.013, 18, 0.004)
    A('mouth', plate([(-0.070, 0.004), (-0.035, 0.013), (0.035, 0.013), (0.070, 0.004), (0.035, -0.008), (-0.035, -0.008)], (0, 1.036, touch(sk, (0, 1.036, 1), (0, 0, -1), 1)[2] - 0.004), (1, 0, 0), (0, 1, 0), 0.010, 0.004, dish=lambda uv: -3.0 * uv[:, 0] ** 2), 60, 16, 'head', 'glow', 0.0044, smooth=26, mat='glow')
    A('peak', U(boulder((0.400, 1.015, 0.0), (0.150, 0.075, 0.150), 99, 12), *[spike((0.400 + dx, 1.045, dz), (0.400 + dx * 1.5, 1.150, dz * 1.4), 0.046) for dx, dz in ((-0.06, 0.05), (0.07, 0.03), (0.01, -0.07))], k=0.008), 460, 104, w_pad, 'bottom', 0.0072, mirror=True, smooth=16)
    core_disc(A, t, role='bottom')
    A('strap', where(shell(t, -0.004, 0.020), lambda P: np.maximum(np.abs(P[:, 0] * 0.55 + (P[:, 1] - 0.72) * 0.84 * np.where(P[:, 2] > 0, -1, 1)) - 0.024, P[:, 2] - 0.04), k=0.003), 260, 72, 'torso', 'leather', 0.0068, smooth=20)
    A('belt', where(shell(t, -0.004, 0.018), lambda P: np.abs(P[:, 1] - 0.515) - 0.022, k=0.003), 300, 84, 'torso', 'leather', 0.0068, smooth=20)
    return F
def cyclops_figure(char):
    F = Figure(char); A = maker(F)
    hw = lambda p: mix(bone('hips'), bone('torso'), smooth01(ramp(p[1], 0.40, 0.52)))
    t = turned([(0.330, 0.185, 0.150, 0.150), (0.420, 0.225, 0.190, 0.175), (0.540, 0.240, 0.225, 0.190), (0.680, 0.275, 0.215, 0.205), (0.830, 0.330, 0.200, 0.220), (0.950, 0.270, 0.150, 0.190), (1.020, 0.140, 0.110, 0.140)], 2.2, r=0.02)
    for q in (1, -1): t = U(t, ball((q * 0.130, 0.800, 0.150), (0.135, 0.095, 0.070)), ball((q * 0.215, 0.955, -0.015), (0.150, 0.085, 0.115), rot=(0, 0, -24 * q)), k=0.035)
    for q in (1, -1):
        for y in (0.665, 0.600, 0.535): t = U(t, ball((q * 0.055, y, 0.205), (0.050, 0.030, 0.022)), k=0.014)
    t = groove(t, [(0, 0.86, 0.6), (0, 0.74, 0.6), (0, 0.52, 0.6)], 0.006, sink=0.002)
    A('trunk', t, 2300, 500, hw, 'skin', 0.0084, smooth=15, plane=0.066, tone=lambda p, n: 0.90 + 0.12 * ramp(p[1], 0.40, 0.8))
    arm = U(ball((0.425, 0.890, 0.0), (0.142, 0.135, 0.140)), ball((0.480, 0.770, 0.010), (0.108, 0.120, 0.112)), cone((0.480, 0.760, 0), (0.482, 0.650, 0), 0.102, 0.086), k=0.03)
    A('arm', arm, 740, 160, w_garm, 'skin', 0.0076, mirror=True, smooth=15, plane=0.060)
    A('fore', U(ball((0.486, 0.600, 0.0), (0.112, 0.105, 0.112)), cone((0.484, 0.600, 0), (0.480, 0.420, 0.004), 0.104, 0.080), k=0.03), 440, 90, 'foreR', 'skin', 0.0072, mirror=True, smooth=15, plane=0.055)
    A('hand', rock_fist(FIST_G, 1.06), 900, 200, 'handR', 'skin', 0.0060, mirror=True, smooth=16)
    br = cut(U(rod_((0.483, 0.455, 0.002), (0.484, 0.640, 0.0), 0.100, 0.120, sides=10), hoop((0.484, 0.640, 0), (0, 1, 0), 0.120, 0.013), hoop((0.483, 0.460, 0.002), (0, 1, 0), 0.101, 0.012)), rod_((0.483, 0.40, 0), (0.484, 0.70, 0), 0.085, 0.100), k=0.003)
    A('bracer', br, 420, 100, 'foreR', 'leather', 0.0064, mirror=True, smooth=20)
    A('bracerStud', U(*[studs((0.484, y, 0.001), (0, 1, 0), 0.107 + (y - 0.52) * 0.10, 8, 0.0135, 0.25) for y in (0.520, 0.585)]), 240, 64, 'foreR', 'metal', 0.0050, mirror=True, smooth=26)
    lg = U(ball((0.180, 0.375, 0.0), (0.140, 0.120, 0.145)), cone((0.195, 0.330, 0.0), (0.200, 0.210, 0.006), 0.118, 0.092), ball((0.200, 0.160, -0.014), (0.098, 0.090, 0.106)), cone((0.200, 0.160, 0), (0.200, 0.060, 0.0), 0.086, 0.070), k=0.03)
    A('leg', lg, 560, 120, w_gleg, 'skin', 0.0076, mirror=True, smooth=15, plane=0.055)
    A('foot', ground(U(block((0.200, 0.036, 0.040), (0.082, 0.040, 0.130), 0.030, taper=(0.86, 0.8)), *[ball((0.200 + d, 0.026, 0.165 - abs(d + 0.05) * 0.25), (r, 0.027, 0.036)) for d, r in ((-0.066, 0.030), (-0.018, 0.023), (0.022, 0.022), (0.056, 0.020), (0.084, 0.017))], k=0.008)), 380, 84, 'footR', 'skin', 0.0060, mirror=True, smooth=16)
    # ── The head: a bald dome, one eye under one brow, a jaw with two tusks ──
    sk = U(ball((0, 1.115, 0.010), (0.128, 0.124, 0.135)), block((0, 1.030, 0.055), (0.104, 0.056, 0.092), 0.040, taper=(1.05, 1.0)), k=0.04)
    sk = U(sk, ball((0, 1.168, 0.118), (0.098, 0.024, 0.034)), cone((0, 1.140, 0.140), (0, 1.080, 0.168), 0.022, 0.034), k=0.018)
    sk = U(sk, ball((0.022, 1.075, 0.158), 0.018), ball((-0.022, 1.075, 0.158), 0.018), k=0.010)
    sk = cut(sk, ball((0, 1.132, 0.185), (0.046, 0.026, 0.052)), k=0.006)
    sk = groove(sk, [(-0.062, 1.022, 0.6), (-0.025, 1.036, 0.6), (0.025, 1.036, 0.6), (0.062, 1.022, 0.6)], 0.0075, sink=0.001)
    A('head', sk, 1500, (400, 40), 'head', 'skin', 0.0058, smooth=15, plane=0.045)
    A('ear', cut(ball((0.136, 1.090, -0.005), (0.022, 0.044, 0.032), rot=(0, 18, -10)), ball((0.148, 1.092, 0.010), (0.014, 0.026, 0.018)), k=0.003), 90, 24, 'head', 'skin', 0.0046, mirror=True, smooth=22)
    A('eyeball', ball((0, 1.128, 0.118), (0.045, 0.034, 0.040)), 140, 36, 'head', 'fixed', 0.0046, col=(0.86, 0.80, 0.66), smooth=40, mat='flat')
    A('iris', ball((0, 1.128, 0.1385), (0.0240, 0.0240, 0.0215)), 80, 24, 'head', 'gold', 0.0036, smooth=40, mat='flat')
    A('pupil', ball((0, 1.128, 0.1490), (0.0100, 0.0135, 0.0125)), 40, 12, 'head', 'fixed', 0.0028, col=EYE_DARK, smooth=40, mat='flat')
    A('browB', plate([(-0.080, -0.004), (-0.040, 0.016), (0, 0.006), (0.040, 0.016), (0.080, -0.004), (0.044, -0.010), (0, -0.018), (-0.044, -0.010)], (0, 1.172, 0.148), (1, 0, 0), (0, 0.92, 0.4), 0.012, 0.005, dish=lambda uv: -4.2 * uv[:, 0] ** 2), 90, 24, 'head', 'hair', 0.0046, smooth=22)
    A('fang', lock((0.052, 1.022, 0.140), (0.056, 1.045, 0.150), (0.054, 1.078, 0.146), 0.0125, 0.0115, (0, 0, 1), end=0.08), 30, 8, 'head', 'fixed', 0.0034, col=TOOTH, mirror=True, smooth=26)
    A('horn', spike((0, 1.215, 0.070), (0, 1.285, 0.085), 0.026), 40, 10, 'head', 'bone' if False else 'gold', 0.0046, smooth=20)
    # ── What he wears: a cartwheel on the left shoulder, fur round the neck and hips, a skull on the belt ──
    c = np.array([-0.455, 0.965, 0.040]); ax = unit_((-0.62, 0.62, 0.42)); u = unit_(np.cross(ax, (0, 1, 0))); v = np.cross(ax, u)
    A('wheel', U(hoop(c, ax, 0.132, 0.022, 1.0), rod_(c - ax * 0.030, c + ax * 0.034, 0.036, sides=8), *[beam(c + (u * math.cos(a) + v * math.sin(a)) * 0.02, c + (u * math.cos(a) + v * math.sin(a)) * 0.125, 0.014, 0.012, ax, 0.004) for a in np.arange(8) * math.pi / 4]), 620, 150, w_padL, 'wood', 0.0060, smooth=20)
    A('wheelRim', hoop(c, ax, 0.150, 0.011, 1.9), 220, 60, w_padL, 'metal', 0.0056, smooth=22)
    on = lambda x, y, dy: (lambda z0, z1: ((x, y, z0 - 0.010), (x * 1.06, y - dy * 0.45, z1 + 0.040), (x * 0.96, y - dy, z1 + 0.030)))(touch(t, (x, y, 1), (0, 0, -1), 1)[2], touch(t, (x * 0.94, y - dy, 1), (0, 0, -1), 1)[2])
    R = [(*on(x, 0.945 - 0.5 * abs(x) * 0.2 - j * 0.060, 0.105), 0.050, 0.026, (x, 0.2, 1)) for j, xs in enumerate(((-0.16, -0.08, 0.0, 0.08, 0.16), (-0.11, -0.04, 0.04, 0.11), (-0.05, 0.05), (0.0,))) for x in xs]
    A('furNeck', fur(R, k=0.004), 520, 130, 'torso', 'hair', 0.0060, smooth=16, tone=lambda p, n: 0.78 + 0.34 * max(0.0, n[2]) ** 2 * (0.6 + 0.4 * n[1] if n[1] > 0 else 0.6))
    S = []
    for j, (y, r, n, drop) in enumerate(((0.440, 0.232, 13, 0.165), (0.375, 0.238, 13, 0.190))):
        for i in range(n):
            a = 2 * math.pi * (i + 0.5 * j) / n; d = np.array([math.cos(a), 0, math.sin(a) * 0.84])
            S.append((tuple(d * (r - 0.020) + (0, y, 0)), tuple(d * (r + 0.030) + (0, y - drop * 0.45, 0)), tuple(d * (r + 0.022) + (0, y - drop * (1.0 if i % 2 else 0.84), 0)), 0.072, 0.022, tuple(d)))
    A('furSkirt', U(where(turned([(0.240, 0.240, 0.205, 0.198), (0.380, 0.242, 0.212, 0.198), (0.470, 0.242, 0.212, 0.194)], 2.2, r=0.012), lambda P: 0.285 - P[:, 1]), fur(S, k=0.007), k=0.008), 1100, 250, 'hips', 'hair', 0.0080, smooth=16)
    A('belt', hoop((0, 0.468, 0.012), (0, 1, 0), (0.250, 0.214), 0.021, 1.7), 320, 84, 'hips', 'leather', 0.0068, smooth=20)
    k0 = np.array([0, 0.452, 0.246]); sku = U(ball(k0, (0.050, 0.046, 0.038)), block(k0 + (0, -0.044, 0.004), (0.028, 0.020, 0.024), 0.010), k=0.010)
    sku = cut(sku, *[ball(k0 + (q * 0.020, -0.004, 0.038), (0.0145, 0.0155, 0.020)) for q in (1, -1)], ball(k0 + (0, -0.028, 0.038), (0.006, 0.009, 0.014)), k=0.002)
    A('skull', sku, 330, 84, 'hips', 'gold', 0.0042, smooth=20, tone=lambda p, n: 0.35 if p[2] < k0[2] + 0.030 and p[2] > k0[2] + 0.01 and abs(abs(p[0]) - 0.020) < 0.013 and abs(p[1] - k0[1] + 0.004) < 0.014 else 1.0)
    return F
for _c, _m in (('ironGolem', iron_figure), ('ironColossus', colossus_figure), ('gargoyle', gargoyle_figure), ('cinderGolem', cinder_figure), ('cyclops', cyclops_figure)): creature('enemy:' + _c, 'golems.py', _m, 15000 if _c in ('ironColossus', 'cinderGolem', 'cyclops') else 10000)
