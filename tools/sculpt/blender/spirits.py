"""
What floats: the fire elemental, the voidling, the homunculus and the Ember Lord, on a rig without legs (torso, head, two arms).
Roles: 'top' the body, 'bottom' its point, 'dark' rock, 'glow'/'eyeGlow' light, 'gold' flame, 'ribbon' crystal, 'metal', 'leather'.
"""
def w_farm(p):
    if p[1] > 0.77: return mix(bone('torso'), bone('armR'), ramp(p[0], 0.20, 0.29))
    if p[1] > 0.64: return mix(bone('armR'), bone('foreR'), smooth01(ramp(p[1], 0.75, 0.67)))
    return mix(bone('foreR'), bone('handR'), smooth01(ramp(p[1], 0.62, 0.57)))
def drop(top=0.965, wide=0.300, deep=0.255, y0=0.0, seed=5, cuts=0, waist=0.0):
    """The body: broad at the shoulders, a point at the foot, cut in facets."""
    f = turned([(y0, 0.010, 0.010, 0.010), (0.20, 0.115, 0.108, 0.108), (0.42, wide * 0.80 - waist, deep * 0.80, deep * 0.80), (0.64, wide * 0.985, deep, deep), (0.78, wide * 0.93, deep * 0.92, deep * 0.92), (0.87, wide * 0.68, deep * 0.66, deep * 0.66), (top, wide * 0.42, deep * 0.44, deep * 0.44)], 2.0, r=0.006)
    if not cuts: return f
    g = np.random.RandomState(seed); m = np.array([0, 0.52, 0])
    for i in range(cuts):
        a = 2 * math.pi * (i * 0.618 % 1); y = 0.16 + 0.72 * ((i + 0.5) / cuts); d = np.array([math.cos(a), 0, math.sin(a)]); p = np.array(touch(f, tuple(d + (0, y, 0)), tuple(-d), 1.2)); sl = np.array([math.cos(a), -0.55 if y < 0.55 else 0.45, math.sin(a)]); sl /= np.linalg.norm(sl); q = (p @ sl) - g.uniform(0.004, 0.011)
        f = where(f, lambda P, sl=sl, q=q: P @ sl - q)
    return f
def rock_head(A, seed=61, r=(0.205, 0.185, 0.195), y=1.105, role='dark'):
    sk = even(boulder((0, y, 0), r, seed, 26, None, 0.90)); A('head', sk, 620, 140, 'head', role, 0.0078, smooth=10, tone=lambda p, n: 0.86 + 0.24 * ramp(p[1], y - 0.16, y + 0.16)); return sk
def lamp_face(A, sk, eyes, mouth, y=1.105, t=0.010):
    """Lit holes in a rock's face: polygons laid on it."""
    fz = lambda x, yy: touch(sk, (x, yy, 1.0), (0, 0, -1), 1.0)[2]
    for nm, poly, c in (('eye', eyes, (0.086, y + 0.010)), ('mouth', mouth, (0.0, y - 0.075))):
        if not poly: continue
        x0, y0 = c; z = min(fz(x0 + u * 0.7, y0 + v * 0.7) for u, v in poly) if nm == 'eye' else fz(0, y0)
        f = where(shell(sk, -0.012, 0.0055), lambda P, poly=poly, x0=x0, y0=y0: np.maximum(_inpoly(P[:, 0] - x0, P[:, 1] - y0, poly), 0.02 - P[:, 2]))
        A(nm, f, 150 if nm == 'eye' else 260, 40 if nm == 'eye' else 72, 'head', 'eyeGlow', 0.0044, mirror=nm == 'eye', smooth=30, mat='glow')
def _inpoly(x, y, poly):
    """Signed distance to a polygon (its corners in order), below 0 inside."""
    P = np.stack([x, y], 1); V = np.array(poly, float); d = np.full(len(P), 1e9); s = np.zeros(len(P), bool)
    for i in range(len(V)):
        a, b = V[i], V[(i + 1) % len(V)]; e = b - a; w = P - a; t = np.clip((w @ e) / (e @ e), 0, 1); d = np.minimum(d, np.linalg.norm(w - t[:, None] * e, axis=1))
        c = (a[1] > P[:, 1]) != (b[1] > P[:, 1]); xi = (b[0] - a[0]) * (P[:, 1] - a[1]) / ((b[1] - a[1]) or 1e-12) + a[0]; s ^= c & (P[:, 0] < xi)
    return np.where(s, -d, d)
def flame_crown(A, n=7, y=1.235, tall=0.290, spread=0.62, role=None, z=-0.010, r=0.040, w='head', name='flame', tris=260, low_=66, R=0.130):
    S = []
    for i in range(n):
        u = 2 * i / (n - 1) - 1; a = u * spread * 1.5; L = tall * (1 - 0.34 * abs(u)) * (0.86 if i % 2 else 1.0); d = np.array([math.sin(a), math.cos(a), -0.14])
        p = np.array([math.sin(a) * R, y - R + math.cos(a) * R, z]); S.append(beam(p, p + d * L, r, r * 0.80, (0, 0, 1), 0.004, 0.06))
    A(name, U(*S), tris, low_, w, role, 0.0062, smooth=20, mat='glow')
def rocks_on(f, spots, r, seed=70):
    """Lumps of rock half sunk in a body: (point outside, direction)."""
    out = []
    for i, (p, d) in enumerate(spots):
        a = np.array(touch(f, p, d, 1.4)); k = r[i % len(r)]; out.append(boulder(tuple(a - unit_(d) * k * 0.25), k, seed + i, 12, None, 0.84))
    return U(*out)

def fire_figure(char):
    F = Figure(char); A = maker(F); f = drop(cuts=26)
    for q in (1, -1): f = U(f, ball((q * 0.105, 0.780, 0.165), (0.120, 0.072, 0.070)), ball((q * 0.215, 0.850, 0.0), (0.110, 0.075, 0.100)), k=0.03)
    A('trunk', f, 1500, 330, 'torso', lambda p, n: 'bottom' if p[1] < 0.27 + 0.06 * math.sin(p[0] * 40) else 'top', 0.0088, smooth=12, tone=lambda p, n: 0.84 + 0.22 * ramp(p[1], 0.10, 0.85))
    arm = U(ball((0.325, 0.835, 0), (0.082, 0.080, 0.080)), cone((0.335, 0.825, 0), (0.345, 0.720, 0), 0.070, 0.058), cone((0.345, 0.710, 0), (0.340, 0.605, 0.004), 0.066, 0.052), k=0.025)
    A('arm', arm, 620, 132, w_farm, 'top', 0.0062, mirror=True, smooth=14, plane=0.05)
    A('hand', claw_hand(0.342, 0.560, 0.004, 1.42), 560, 140, 'handR', 'top', 0.0050, mirror=True, smooth=16)
    A('band', hoop((0.345, 0.715, 0), (0, 1, 0), 0.062, 0.0125, 1.5), 180, 46, 'foreR', 'leather', 0.0056, mirror=True, smooth=22)
    A('rock', rocks_on(f, [((-0.085, 0.820, 1), (0, 0, -1)), ((0.045, 0.690, 1), (0, 0, -1)), ((-0.110, 0.560, 1), (0, 0, -1)), ((0.140, 0.500, 1), (0, 0, -1)), ((0.090, 0.810, -1), (0, 0, 1)), ((-0.120, 0.620, -1), (0, 0, 1)), ((0.070, 0.500, -1), (0, 0, 1))], (0.046, 0.034, 0.024)), 260, 72, 'torso', 'dark', 0.0068, smooth=10)
    A('rockArm', U(boulder((0.400, 0.865, 0.010), 0.034, 81, 12, None, 0.84), boulder((0.392, 0.665, 0.010), 0.026, 82, 12, None, 0.84), boulder((0.384, 0.560, 0.030), 0.028, 83, 12, None, 0.84)), 150, 40, w_farm, 'dark', 0.0058, mirror=True, smooth=10)
    A('wisp', U(spike((0.330, 0.890, -0.01), (0.370, 0.975, -0.03), 0.030), spike((0.380, 0.640, -0.03), (0.432, 0.725, -0.06), 0.026)), 70, 18, w_farm, 'gold', 0.0054, mirror=True, smooth=20, mat='glow')
    sk = rock_head(A)
    lamp_face(A, sk, [(-0.052, -0.018), (-0.040, 0.020), (0.000, 0.034), (0.020, 0.100), (0.030, 0.040), (0.052, 0.046), (0.046, -0.008), (0.018, -0.036), (-0.024, -0.036)],
              [(-0.120, 0.034), (-0.080, 0.004), (-0.058, 0.020), (-0.030, -0.006), (0, 0.016), (0.030, -0.006), (0.058, 0.020), (0.080, 0.004), (0.120, 0.034), (0.086, -0.030), (0.060, -0.012), (0.032, -0.038), (0, -0.018), (-0.032, -0.038), (-0.060, -0.012), (-0.086, -0.030)])
    flame_crown(A, role=lambda p, n: 'glow' if p[1] < 1.305 - 0.35 * abs(p[0]) else 'gold' if p[1] < 1.44 - 0.45 * abs(p[0]) else 'dark')
    return F
def voidling_figure(char):
    F = Figure(char); A = maker(F); f = drop(cuts=30, wide=0.310, seed=8)
    A('trunk', f, 1200, 330, 'torso', lambda p, n: 'bottom' if p[1] < 0.40 + 0.08 * math.sin(p[0] * 26) else 'top', 0.0088, smooth=9, tone=lambda p, n: 0.86 + 0.22 * ramp(p[1], 0.10, 0.85) + 0.10 * n[1])
    A('heart', where(shell(f, -0.01, 0.007), lambda P: np.maximum(_inpoly(P[:, 0] - 0.060, P[:, 1] - 0.560, [(-0.044, 0.0), (-0.024, 0.036), (0.016, 0.044), (0.044, 0.014), (0.032, -0.034), (-0.014, -0.042)]), -P[:, 2])), 90, 26, 'torso', 'eyeGlow', 0.0052, smooth=30, mat='glow')
    A('vein', cracks(f, [[((x, y, 1.0), (0, 0, -1)) for x, y in L] for L in (((0.085, 0.605), (0.120, 0.680), (0.105, 0.735)), ((0.050, 0.515), (0.030, 0.430), (0.050, 0.350)), ((0.010, 0.565), (-0.060, 0.590)))], 0.0080, 0.0), 130, 36, 'torso', 'glow', 0.0050, smooth=26, mat='glow')
    A('arm', boulder((0.345, 0.790, 0.030), 0.098, 71, 20, None, 0.90), 260, 60, 'armR', 'ribbon', 0.0072, mirror=True, smooth=9, tone=lambda p, n: 0.94 + 0.16 * n[1])
    A('shards', U(shard((0.300, 0.840, -0.05), (0.330, 0.965, -0.09), 0.034), shard((0.380, 0.745, -0.02), (0.480, 0.690, -0.03), 0.028), shard((0.290, 0.760, 0.07), (0.260, 0.850, 0.14), 0.030)), 130, 36, 'armR', 'ribbon', 0.0056, mirror=True, smooth=12)
    A('hand', boulder((0.350, 0.560, 0.020), 0.054, 72, 16, None, 0.88), 160, 40, 'handR', 'dark', 0.0062, mirror=True, smooth=9)
    A('rock', rocks_on(f, [((-0.100, 0.755, 1), (0, 0, -1)), ((0.090, 0.800, -1), (0, 0, 1))], (0.044, 0.040)), 110, 30, 'torso', 'dark', 0.0068, smooth=10)
    sk = rock_head(A, 62)
    lamp_face(A, sk, [(-0.044, -0.014), (-0.034, 0.016), (-0.006, 0.024), (0.036, 0.086), (0.034, 0.018), (0.044, -0.008), (0.020, -0.038), (-0.020, -0.038)],
              [(-0.074, 0.018), (-0.050, 0.004), (0, -0.002), (0.050, 0.004), (0.074, 0.018), (0.052, -0.008), (0.042, -0.030), (0.030, -0.010), (0, -0.014), (-0.030, -0.010), (-0.042, -0.030), (-0.052, -0.008)])
    flame_crown(A, role='ribbon', tall=0.300, r=0.044)
    return F
def homunculus_figure(char):
    F = Figure(char); A = maker(F)
    f = turned([(0.040, 0.012, 0.012, 0.012), (0.24, 0.128, 0.124, 0.124), (0.46, 0.262, 0.252, 0.252), (0.60, 0.292, 0.280, 0.280), (0.72, 0.240, 0.232, 0.232), (0.81, 0.165, 0.160, 0.160), (0.86, 0.145, 0.142, 0.142)], 2.0, r=0.006)
    A('trunk', f, 900, 260, 'torso', lambda p, n: 'trim' if p[1] > 0.700 else 'top', 0.0088, smooth=22, tone=lambda p, n: 0.84 + 0.22 * ramp(p[1], 0.10, 0.65) + (0.14 if n[0] > 0.45 and n[2] > 0.3 else 0))
    ring = lambda y, r, t, k: cut(rod_((0, y - t, 0), (0, y + t, 0), r, sides=k), rod_((0, y - 0.1, 0), (0, y + 0.1, 0), r - 0.030, sides=k), k=0.003)
    A('band', ring(0.535, 0.318, 0.036, 20), 420, 116, 'torso', 'gold', 0.0072, smooth=22); A('bandStud', studs((0, 0.535, 0), (0, 1, 0), 0.318, 10, 0.022), 220, 60, 'torso', 'leather', 0.0060, smooth=24)
    A('neckRing', ring(0.842, 0.178, 0.028, 16), 320, 88, 'torso', 'gold', 0.0066, smooth=22); A('neckStud', studs((0, 0.842, 0), (0, 1, 0), 0.178, 8, 0.014), 120, 32, 'torso', 'leather', 0.0050, smooth=24)
    A('cork', rod_((0, 0.850, 0), (0, 0.925, 0), 0.120, 0.132, sides=14), 140, 44, 'torso', 'wood', 0.0076, smooth=22)
    A('arm', boulder((0.350, 0.790, 0.020), 0.088, 75, 18, None, 0.89), 220, 52, 'armR', 'dark', 0.0070, mirror=True, smooth=9)
    A('spark', U(*[spike((0.385 + dx, 0.850, 0.020 + dz), (0.415 + dx * 1.8, 0.930 - abs(dx) * 0.8, 0.010 + dz * 1.8), 0.022) for dx, dz in ((0, 0), (0.026, 0.02), (-0.020, 0.024))]), 70, 18, 'armR', 'ribbon', 0.0050, mirror=True, smooth=20, mat='glow')
    A('hand', boulder((0.350, 0.570, 0.020), 0.050, 76, 14, None, 0.88), 140, 36, 'handR', 'dark', 0.0060, mirror=True, smooth=9)
    sk = rock_head(A, 63, (0.195, 0.180, 0.185))
    lamp_face(A, sk, [(-0.040, -0.026), (-0.044, 0.020), (0.010, 0.034), (0.044, 0.018), (0.042, -0.026), (0.018, -0.044), (-0.018, -0.044)], None)
    z = lambda x, y: touch(sk, (x, y, 1.0), (0, 0, -1), 1.0)[2]
    A('brow', beam((0.034, 1.172, z(0.034, 1.172) + 0.008), (0.136, 1.140, z(0.136, 1.140) + 0.009), 0.015, 0.012, (0, 1, 0), 0.004, 0.8), 60, 16, 'head', 'dark', 0.0050, mirror=True, smooth=22)
    A('scar', cracks(sk, [[((x, y, 1.0), (0, 0, -1)) for x, y in ((0.0, 1.235), (0.022, 1.215), (0.018, 1.195), (0.044, 1.180))]], 0.0080, 0.1), 40, 12, 'head', 'ribbon', 0.0046, smooth=26, mat='glow')
    flame_crown(A, role=lambda p, n: 'ribbon' if p[1] < 1.320 - 0.30 * abs(p[0]) else 'glow', tall=0.280)
    return F
def ember_figure(char):
    F = Figure(char); A = maker(F); f = drop(cuts=26, waist=0.012, seed=12)
    for q in (1, -1): f = U(f, ball((q * 0.215, 0.850, 0.0), (0.115, 0.080, 0.100)), k=0.03)
    A('trunk', f, 1200, 270, 'torso', lambda p, n: 'bottom' if p[1] < 0.24 + 0.05 * math.sin(p[0] * 40) else 'top', 0.0088, smooth=11, tone=lambda p, n: 0.84 + 0.22 * ramp(p[1], 0.10, 0.75))
    edge = lambda P: 0.655 + 0.030 * (np.abs(saw(np.arctan2(P[:, 0], P[:, 2]) * 1.6 + 0.5) - 0.5) * 4 - 1)
    ch = U(where(shell(f, -0.004, 0.026), lambda P: np.maximum(edge(P) - P[:, 1], P[:, 1] - 0.905)), *[ball((q * 0.098, 0.790, 0.165), (0.112, 0.074, 0.078)) for q in (1, -1)], ball((0, 0.690, 0.195), (0.120, 0.042, 0.066)), k=0.010)
    A('plate', ch, 1000, 230, 'torso', 'dark', 0.0076, smooth=14, plane=0.055)
    A('gorget', hoop((0, 0.910, -0.010), (0, 1, 0.1), (0.170, 0.160), 0.026, 1.6), 300, 80, 'torso', 'dark', 0.0070, smooth=18)
    arm = U(ball((0.325, 0.835, 0), (0.082, 0.080, 0.080)), cone((0.335, 0.825, 0), (0.345, 0.720, 0), 0.074, 0.060), cone((0.345, 0.710, 0), (0.340, 0.605, 0.004), 0.062, 0.050), k=0.025)
    A('arm', arm, 460, 96, w_farm, 'top', 0.0064, mirror=True, smooth=14, plane=0.05)
    A('hand', claw_hand(0.342, 0.560, 0.004, 1.42), 560, 146, 'handR', 'dark', 0.0050, mirror=True, smooth=16)
    # Black plates over fire on shoulder and forearm: the seams laid out as the Cinder Golem's are.
    def cracked(name, g, n, w, seed, bones, h=0.0054):
        A(name, g, 460, Made(lambda: plates_low(g, n, w, seed)), bones, 'dark', h, mirror=True, smooth=12, plane=0.05)
        A(name + 'Lit', where(shell(g, -0.008, 0.0030), plates_gap(g, n, w, seed), k=0.002), 330, Made(lambda: plates_low(g, n, w, seed, True)), bones, 'glow', h, mirror=True, smooth=30, mat='glow')
    pad = U(ball((0.360, 0.880, 0.0), (0.140, 0.085, 0.135), rot=(0, 0, -18)), k=0.0)
    cracked('pad', pad, 9, 0.0070, 21, lambda p: mix(bone('torso'), bone('armR'), 0.55))
    A('padRim', hoop((0.380, 0.850, 0.0), (-0.32, 0.95, 0), (0.138, 0.140), 0.017, 1.3), 260, 66, lambda p: mix(bone('torso'), bone('armR'), 0.55), 'dark', 0.0064, mirror=True, smooth=20)
    A('padHorn', U(spike((0.380, 0.945, 0.0), (0.430, 1.055, 0.0), 0.034), spike((0.450, 0.900, 0.0), (0.535, 0.960, 0.0), 0.028)), 90, 24, lambda p: mix(bone('torso'), bone('armR'), 0.55), 'dark', 0.0058, mirror=True, smooth=20)
    cracked('bracer', U(cone((0.345, 0.715, 0), (0.341, 0.615, 0.004), 0.078, 0.064)), 7, 0.0060, 23, 'foreR')
    # Chain round the waist, its links by turns flat and upright.
    n = 14; L = []
    for i in range(n):
        a = 2 * math.pi * i / n; d = np.array([math.cos(a), 0, math.sin(a)]); y = 0.520; p = np.array(touch(f, tuple(d + (0, y, 0)), tuple(-d), 1.2)) + d * 0.016; t = np.array([-d[2], 0, d[0]]); ax = d if i % 2 else np.array([0, 1.0, 0])
        o = unit_(np.cross(ax, t)); q = [p + t * 0.050, p + o * 0.026 + t * 0.026, p + o * 0.026 - t * 0.026, p - t * 0.050, p - o * 0.026 - t * 0.026, p - o * 0.026 + t * 0.026, p + t * 0.050]; L.append(chain([(*c, 0.0100) for c in q]))
    A('chain', U(*L), 900, 230, 'torso', 'metal', 0.0050, smooth=22)
    sk = even(boulder((0, 1.105, 0.0), (0.158, 0.165, 0.160), 64, 14, None, 0.90)); fz = lambda x, y, g=sk: touch(g, (x, y, 1.0), (0, 0, -1), 1.0)[2]
    sk = U(sk, cone((0, 1.130, fz(0, 1.13) - 0.006), (0, 1.065, fz(0, 1.065) + 0.016), 0.018, 0.030), *[ball((q * 0.068, 1.150, fz(0.068, 1.150) - 0.004), (0.058, 0.020, 0.026), rot=(0, 0, 14 * q)) for q in (1, -1)], k=0.012)
    A('head', sk, 760, 166, 'head', 'dark', 0.0062, smooth=13)
    A('eye', plate([(-0.030, -0.010), (-0.010, 0.006), (0.030, 0.014), (0.024, -0.008), (-0.006, -0.014)], (0.062, 1.118, fz(0.062, 1.118) + 0.004), (1, 0, -0.35), (0, 1, 0.1), 0.010, 0.004), 40, 12, 'head', 'eyeGlow', 0.0042, mirror=True, smooth=30, mat='glow')
    A('flameBrow', lock((0.018, 1.142, fz(0.018, 1.142, sk) + 0.004), (0.075, 1.172, fz(0.075, 1.16, sk) + 0.012), (0.150, 1.200, 0.070), 0.017, 0.012, (0, 0, 1), end=0.1), 40, 10, 'head', 'gold', 0.0042, mirror=True, smooth=22, mat='glow')
    B = []
    for y0, xs, ln in ((1.050, (-0.120, -0.072, 0.072, 0.120), 0.130), (1.030, (-0.095, -0.032, 0.032, 0.095), 0.165), (1.000, (-0.055, 0.0, 0.055), 0.175)):
        for x in xs: z = fz(x, max(y0, 1.0)); B.append(((x, y0, z - 0.012), (x * 1.10, y0 - ln * 0.42, z + 0.040), (x * 0.70, y0 - ln, z + 0.030), 0.050, 0.030, (x, 0, 1)))
    B += [((q * 0.012, 1.052, fz(0, 1.05) + 0.010), (q * 0.060, 1.046, fz(0.05, 1.05) + 0.034), (q * 0.116, 1.000, fz(0.1, 1.03) + 0.030), 0.030, 0.024, (0, 0.4, 1)) for q in (1, -1)]
    A('beardF', fur(B, k=0.004), 620, 150, 'head', lambda p, n: 'gold' if p[1] < 0.965 or n[1] > 0.5 else 'glow', 0.0058, smooth=16, mat='glow')
    H = []
    for j, (y, r, k, ln, up) in enumerate(((1.215, 0.115, 7, 0.200, 1.0), (1.150, 0.140, 7, 0.180, 0.80), (1.075, 0.145, 7, 0.170, 0.62), (1.000, 0.140, 6, 0.150, 0.55))):
        for i in range(k):
            a = math.pi * (0.5 + (i + 0.5) / k) if j else 2 * math.pi * i / k; d = np.array([math.sin(a) if j else math.cos(a), 0, math.cos(a) if j else math.sin(a) * 0.9]); p = d * r + (0, y, 0); H.append((tuple(p - d * 0.02), tuple(p + d * 0.045 + (0, ln * 0.40 * up, 0)), tuple(p + d * 0.030 + (0, ln * up, -0.02)), 0.062, 0.040, tuple(d)))
    H.append(((0, 1.230, 0.040), (0, 1.330, 0.060), (0, 1.470, 0.0), 0.070, 0.050, (0, 0, 1)))
    A('flameHair', U(where(ball((0, 1.120, -0.030), (0.178, 0.170, 0.165)), lambda P: np.maximum(P[:, 2] - 0.030 - 0.5 * np.maximum(P[:, 1] - 1.16, 0), 0.985 - P[:, 1])), fur(H, k=0.005), k=0.004), 760, 176, 'head', lambda p, n: 'gold' if p[1] > 1.33 or n[1] > 0.55 else 'glow', 0.0066, smooth=16, mat='glow')
    A('horn', chain([(0.120, 1.180, 0.020, 0.040), (0.195, 1.205, 0.020, 0.036), (0.235, 1.270, 0.020, 0.024), (0.215, 1.350, 0.015, 0.005)], k=0.012), 200, 48, 'head', 'dark', 0.0060, mirror=True, smooth=18)
    A('ear', lock((0.150, 1.110, -0.005), (0.195, 1.125, -0.020), (0.255, 1.165, -0.045), 0.030, 0.014, (0, 0.2, 1), end=0.06), 40, 10, 'head', 'dark', 0.0048, mirror=True, smooth=22)
    return F

def lord_figure(char):
    """The Void Lord: horned, a crystal in his brow, plates of night over a long gown, a torn cape."""
    F = Figure(char); A = maker(F)
    wt = lambda p: mix(bone('hips'), bone('torso'), smooth01(ramp(p[1], 0.40, 0.50)))
    t = turned([(0.400, 0.232, 0.205, 0.200), (0.520, 0.222, 0.196, 0.188), (0.640, 0.240, 0.198, 0.186), (0.730, 0.250, 0.176, 0.176), (0.790, 0.185, 0.130, 0.140), (0.835, 0.095, 0.090, 0.095)], 2.2, r=0.016)
    strip = lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - 0.058 - 0.04 * (P[:, 1] - 0.5)) - 0.016, 0.02 - P[:, 2])
    A('coat', t, 1100, 250, wt, lambda p, n: 'trim' if p[2] > 0.02 and abs(p[0]) < 0.046 else 'top', 0.0070, smooth=14, plane=0.055)
    A('coatTrim', where(shell(t, -0.005, 0.0060), lambda P: np.maximum(strip(P), P[:, 1] - 0.790), k=0.002), 240, 'inlay', wt, 'ribbon', 0.0046, smooth=20, inlay=('coat', strip))
    fold = lambda a, y: ramp_(y) * (0.0110 * np.sin(a * 9 + 0.7 * np.sin(a * 2)) + 0.005 * np.sin(a * 17 + 1)); ramp_ = lambda y: np.clip((0.46 - y) / 0.36, 0, 1)
    def wg(p):
        k = 0.22 * smooth01((0.40 - p[1]) / 0.30); s = smooth01((p[0] + 0.12) / 0.24); return {b: v for b, v in (('hips', 1 - k), ('legR', k * s), ('legL', k * (1 - s))) if v > 1e-3}
    g = turned([(0.030, 0.335, 0.315, 0.315), (0.200, 0.300, 0.280, 0.280), (0.360, 0.255, 0.236, 0.230), (0.470, 0.232, 0.210, 0.204)], 2.2, mod=fold)
    hem = lambda P: 0.098 - P[:, 1]
    A('gown', where(shell(g, -0.016, 0.0), lambda P: np.maximum(0.062 - P[:, 1], P[:, 1] - 0.462), k=0.003), 1100, 230, wg, 'top', 0.0064, smooth=12, plane=0.056, tone=lambda p, n: 0.66 + 0.40 * ramp(p[1], 0.08, 0.40))
    A('gownTrim', where(shell(g, -0.018, 0.0065), lambda P: np.maximum(P[:, 1] - 0.100, 0.060 - P[:, 1]), k=0.002), 420, 'inlay', wg, 'ribbon', 0.0050, smooth=18, inlay=('gown', lambda P: P[:, 1] - 0.100))
    # The front panel, its two borders with runes, and the short tabards beside it.
    def panel(name, pts, up, d, role, rim, tris, low_, mirror=False):
        fr = grown(g, up); poly = poly2(pts); f = lambda P: np.maximum(poly(P[:, :2]), 0.0 - P[:, 2] * d)
        A(name, where(shell(fr, -0.008, 0.0), f, k=0.002), tris, low_, wg, role, 0.0052, mirror=mirror, smooth=14, tone=lambda p, n: 0.80 + 0.24 * ramp(p[1], 0.08, 0.40))
        q = lambda P: -poly(P[:, :2]) - 0.017
        A(name + 'Rim', where(shell(fr, -0.010, 0.0050), lambda P: np.maximum(f(P), q(P)), k=0.002), tris // 2, 'inlay', wg, rim, 0.0042, mirror=mirror, smooth=20, inlay=(name, q))
    panel('panel', [(-0.075, 0.470), (0.075, 0.470), (0.120, 0.080), (-0.120, 0.080)], 0.012, 1, 'cape', 'ribbon', 420, 84)
    panel('tab', [(0.070, 0.470), (0.215, 0.470), (0.282, 0.240), (0.200, 0.215), (0.125, 0.300)], 0.022, 1, 'top', 'ribbon', 360, 92, mirror=True)
    A('belt', where(shell(U(t, grown(g, 0.012)), -0.004, 0.0205), lambda P: np.abs(P[:, 1] - 0.478) - 0.024, k=0.003), 420, 104, 'hips', 'leather', 0.0062, smooth=20)
    A('buckle', U(hoop((0, 0.478, 0.244), (0, 0.1, 1), (0.040, 0.034), 0.0095), beam((0, 0.440, 0.243), (0, 0.516, 0.243), 0.0085, 0.007), k=0.004), 170, 50, 'hips', 'gold', 0.0046, smooth=22)
    for q in (1, -1):
        ln = lambda P, q=q: np.maximum(np.abs(q * P[:, 0] * 0.62 + (P[:, 1] - 0.640) * 0.785) - 0.020, np.maximum(np.maximum(0.500 - P[:, 1], P[:, 1] - 0.772), -P[:, 2]))
        A('sash' if q > 0 else 'sashB', where(shell(t, -0.004, 0.0120 + 0.0045 * (q > 0)), ln, k=0.003), 260, 64, wt, 'leather', 0.0054, smooth=20)
    A('sashStud', U(*[ball((x, y, touch(t, (x, y, 1), (0, 0, -1), 1)[2] + 0.014), 0.0115) for x, y in ((0.120, 0.735), (-0.120, 0.735), (0.115, 0.548), (-0.115, 0.548))]), 100, 28, 'torso', 'gold', 0.0042, smooth=26)
    # ── Arms, bracers, clawed hands: the right one round the staff ──
    w_la = lambda p: mix(mix(bone('torso'), bone('armR'), ramp(p[0], 0.180, 0.250)), bone('foreR'), smooth01(ramp(p[1], 0.650, 0.575)))
    A('sleeve', U(ball((0.270, 0.745, 0), (0.085, 0.080, 0.085)), cone((0.285, 0.745, 0), (0.292, 0.610, 0), 0.074, 0.062), cone((0.292, 0.620, 0), (0.292, 0.550, 0), 0.066, 0.058), k=0.02), 420, 90, w_la, 'top', 0.0058, mirror=True, smooth=13, plane=0.045)
    A('bracer', cut(U(rod_((0.292, 0.500, 0.002), (0.292, 0.600, 0), 0.058, 0.074, sides=10), hoop((0.292, 0.600, 0), (0, 1, 0), 0.075, 0.0095), hoop((0.292, 0.502, 0.002), (0, 1, 0), 0.058, 0.0085)), rod_((0.292, 0.46, 0), (0.292, 0.64, 0), 0.046), k=0.003), 300, 72, 'foreR', 'leather', 0.0052, mirror=True, smooth=20)
    A('fist', U(monster_fist('weapon', char, 1.16), cone((0.292, 0.520, 0.0), (0.292, 0.470, 0.012), 0.046, 0.042), k=0.008), 620, 150, 'handR', 'dark', 0.0042, smooth=16)
    A('palm', mirrored(claw_hand(0.292, 0.462, 0.004, 1.0)), 560, 140, 'handL', 'dark', 0.0044, smooth=16)
    # ── Shoulder plates: night crystal set in purple rims, two lames under them ──
    wp = lambda p: mix(bone('torso'), bone('armR'), 0.45); c = np.array([0.330, 0.800, 0.0]); ax = unit_((0.42, 0.90, 0))
    dome = where(boulder(tuple(c), (0.178, 0.150, 0.155), 91, 12, (0, 0, -22), 0.86), lambda P: 0.010 - (P - c) @ ax)
    A('pad', dome, 420, 92, wp, 'armor', 0.0062, mirror=True, smooth=9, tone=lambda p, n: 0.92 + 0.30 * max(0, n[1]) * (0.5 + 0.5 * math.sin(p[0] * 60 + p[2] * 45)))
    A('padRim', hoop(tuple(c + ax * 0.008), ax, (0.176, 0.152), 0.0170, 1.5), 330, 84, wp, 'ribbon', 0.0056, mirror=True, smooth=18)
    A('lame', where(shell(ball((0.325, 0.765, 0.0), (0.155, 0.110, 0.140)), -0.064, 0.006), lambda P: np.maximum(np.abs(P[:, 1] + 0.45 * (P[:, 0] - 0.325) - 0.715) - 0.026, 0.270 - P[:, 0]), k=0.003), 260, 60, wp, 'ribbon', 0.0056, mirror=True, smooth=18)
    # ── Collar, hood behind the neck, the torn cape ──
    A('collar', where(shell(turned([(0.760, 0.165, 0.130, 0.140), (0.830, 0.118, 0.105, 0.115), (0.900, 0.150, 0.130, 0.140)], 2.1), -0.007, 0.007), lambda P: np.maximum(0.765 - P[:, 1], P[:, 1] - 0.850 - 0.050 * np.clip(-P[:, 2] / 0.1 + 0.6, 0, 1.4) + 0.5 * np.maximum(0.045 - np.abs(P[:, 0]), 0) * (P[:, 2] > 0) * 1.6), k=0.003), 420, 104, 'torso', 'ribbon', 0.0054, smooth=18)
    A('cowl', chain([(math.cos(a) * 0.150, 0.812 - 0.012 * math.sin(a), math.sin(a) * 0.140 - 0.020, 0.030 + 0.014 * (math.sin(a) < 0)) for a in np.linspace(-math.pi - 0.45, 0.45, 13)], k=0.01), 420, 92, 'torso', 'cape', 0.0060, smooth=13)
    def zs(x, y):
        s = np.clip((0.80 - y) / 0.70, 0, 1); return -0.175 - 0.155 * s ** 0.75 + 0.95 * np.abs(x) ** 2.1 * (1 - 0.30 * s) - 0.034 * s ** 0.8 * (tri(x * 7.5 + 0.18) - 0.5)
    torn = lambda x: 0.110 + 0.085 * (tri(x * 6.2 + 0.1) - 0.5) + 0.040 * (tri(x * 14.3) - 0.5) + 0.10 * np.abs(x)
    drape = lambda P: np.maximum(np.maximum(np.abs(P[:, 2] - zs(P[:, 0], P[:, 1])) * 0.78 - 0.0070, torn(P[:, 0]) - P[:, 1]), np.maximum(P[:, 1] - 0.815, np.abs(P[:, 0]) - (0.205 + 0.155 * np.clip((0.80 - P[:, 1]) / 0.70, 0, 1) ** 0.8)))
    A('drape', Field(drape, (-0.380, 0.03, -0.42), (0.380, 0.83, -0.02)), 900, 190, lambda p: mix(mix(bone('torso'), bone('cape'), ramp(p[1], 0.80, 0.70)), bone('cape2'), smooth01((0.64 - p[1]) / 0.32)), 'cape', 0.0064, smooth=12, plane=0.050, tone=lambda p, n: 0.76 + 0.28 * ramp(p[1], 0.10, 0.75))
    # ── The head ──
    neck = cone((0, 0.780, -0.005), (0, 0.900, 0.0), 0.070, 0.066)
    sk = U(ball((0, 1.080, -0.010), (0.170, 0.180, 0.178)), block((0, 0.950, 0.060), (0.088, 0.055, 0.082), 0.040, taper=(1.35, 1.12)), ball((0, 0.905, 0.095), (0.048, 0.030, 0.040)), k=0.045)
    for q in (1, -1): sk = U(sk, ball((q * 0.075, 1.092, 0.146), (0.070, 0.022, 0.034), rot=(10, 0, 18 * q)), ball((q * 0.090, 0.995, 0.118), (0.045, 0.030, 0.034)), k=0.018)
    sk = U(sk, cone((0, 1.080, 0.160), (0, 1.000, 0.196), 0.016, 0.026), k=0.016); sk = groove(sk, [(-0.040, 0.942, 0.6), (0, 0.948, 0.6), (0.040, 0.942, 0.6)], 0.0055, sink=0.001)
    A('head', U(neck, sk, k=0.02), 1500, (330, 40), lambda p: mix(bone('neck'), bone('head'), smooth01(ramp(p[1], 0.84, 0.90))), 'skin', 0.0058, smooth=15, plane=0.045)
    fz = lambda x, y: touch(sk, (x, y, 1.0), (0, 0, -1), 1.0)[2]
    A('eye', plate([(-0.040, -0.014), (-0.014, 0.010), (0.040, 0.020), (0.032, -0.010), (-0.006, -0.020)], (0.076, 1.052, fz(0.076, 1.052) + 0.004), (1, 0, -0.42), (0, 1, 0.1), 0.011, 0.005), 50, 14, 'head', 'eyeGlow', 0.0044, mirror=True, smooth=30, mat='glow')
    A('ear', cut(lock((0.155, 1.030, 0.010), (0.215, 1.060, -0.010), (0.300, 1.125, -0.045), 0.050, 0.020, (0.2, 0.2, 1), end=0.05), lock((0.175, 1.036, 0.024), (0.215, 1.060, 0.010), (0.265, 1.095, -0.012), 0.026, 0.010, (0.2, 0.2, 1), end=0.05), k=0.003), 110, 28, 'head', 'skin', 0.0048, mirror=True, smooth=20)
    A('horn', bent(chain([(0.105, 1.190, 0.030, 0.044), (0.190, 1.255, 0.030, 0.042), (0.215, 1.350, 0.020, 0.034), (0.170, 1.440, 0.010, 0.022), (0.175, 1.540, 0.0, 0.004)], k=0.014), lambda P: 0.0020 * np.sin(P[:, 1] * 150), 0.005), 380, 92, 'head', 'dark', 0.0062, mirror=True, smooth=18)
    A('crownSpike', U(*[spike((q, 1.205, 0.115 - abs(q) * 0.3), (q * 1.5, 1.300, 0.120 - abs(q) * 0.3), 0.024) for q in (0.060, -0.060)]), 60, 16, 'head', 'dark', 0.0050, smooth=20)
    A('gem', U(shard((0, 1.165, 0.150), (0, 1.400, 0.140), 0.042, 0.42), shard((0.036, 1.180, 0.140), (0.052, 1.300, 0.130), 0.020), shard((-0.036, 1.180, 0.140), (-0.052, 1.300, 0.130), 0.020)), 130, 36, 'head', 'glow', 0.0052, smooth=12, mat='glow')
    A('shoe', ground(block((0.120, 0.036, 0.060), (0.064, 0.036, 0.130), 0.026, taper=(0.86, 0.80))), 160, 36, 'footR', 'dark', 0.0062, mirror=True, smooth=18)
    A('shin', cone((0.120, 0.050, 0.010), (0.120, 0.500, 0.0), 0.040, 0.052), 90, 24, lambda p: mix(bone('shinR'), bone('legR'), smooth01(ramp(p[1], 0.18, 0.30))), 'dark', 0.0070, mirror=True, smooth=18)
    A('orb', ball((-0.120, 0.405, 0.015), 0.050), 140, 40, 'offhand', 'glow', 0.0056, smooth=40, mat='glow')
    return F
def void_staff(P, lod):
    n = lod_n(lod, 8, 5)
    solid(P, [row(_rz(z, r, n), WP, 'dark', sh, axis=(0, 0, z)) for z, r, sh in ((-0.440, 0.012, 0.8), (-0.415, 0.024, 0.9), (0.560, 0.021, 1.05), (0.600, 0.030, 1.1), (0.640, 0.018, 0.9))])
    for z in ((-0.050, 0.050, 0.520) if not lod else (0.0, 0.520)): solid(P, [row(_rz(z + d, r, n), WP, 'gold', sh, axis=(0, 0, z + d)) for d, r, sh in ((0, 0.022, 0.8), (0.006, 0.031, 1.0), (0.030, 0.031, 1.1), (0.036, 0.022, 0.9))])
    for q in (1, -1):                                    # two horns round a crystal
        pts = [(0.012, 0.610, 0.024), (0.085, 0.680, 0.022), (0.100, 0.780, 0.016), (0.055, 0.880, 0.003)]
        solid(P, [row([(q * (x - w), 0, z), (q * x, -w * 0.8, z), (q * (x + w), 0, z), (q * x, w * 0.8, z)][::q], WP, 'dark', sh, axis=(q * x, 0, z)) for (x, z, w), sh in zip(pts, (0.85, 1.0, 1.1, 1.25))])
    solid(P, [row(_rz(z, r, 6), WP, 'glow', sh, axis=(0, 0, z), mat='glow') if 'mat' in row.__code__.co_varnames else row(_rz(z, r, 6), WP, 'glow', sh, axis=(0, 0, z)) for z, r, sh in ((0.650, 0.004, 1.0), (0.740, 0.050, 1.0), (0.860, 0.003, 1.2))])
HELD['voidStaff'] = void_staff
for _c, _m in (('enemy:fireElemental', fire_figure), ('enemy:voidling', voidling_figure), ('minion:homunculus', homunculus_figure), ('enemy:emberLord', ember_figure)): creature(_c, 'spirits.py', _m)
creature('enemy:voidLord', 'spirits.py', lord_figure, 15000, 0.62); HELD_FINE['enemy:voidLord'] = 'voidStaff'
