"""
Dragons on theirs (body, two neck bones, head, jaw, three tail bones, wings, four legs), the Hydra (one neck modelled; the game sets it on all seven sockets) without
wings, and the wyvern (nine bones). A `Spine` is a line through a neck, a back and a tail: it gives the form, where along it a point lies,
which way its belly faces, its plates and its crest. Roles: 'top' hide, 'bottom' darker back, 'trim' belly, 'cape' spikes, 'metal' horns
and claws, 'wing' skin, 'glow'/'eyeGlow'.
"""
class Spine:
    def __init__(self, pts, front=(0, -0.45, 0.89), n=90):
        P = np.array(pts, float); k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1))]; s = np.linspace(0, k[-1], n)
        X = np.stack([np.interp(s, k, P[:, i]) for i in range(4)], 1)
        for _ in range(6): X[1:-1] = (X[:-2] + 2 * X[1:-1] + X[2:]) / 4                                          # rounds the corners
        self.k, self.s, self.c, self.r = k, s, X[:, :3], X[:, 3]
        t = np.gradient(self.c, axis=0); self.t = t / np.linalg.norm(t, axis=1)[:, None]; F_ = np.array(front, float)
        b = F_ - (self.t @ F_)[:, None] * self.t; self.b = b / np.linalg.norm(b, axis=1)[:, None]; self.a = np.cross(self.t, self.b)
    def form(self, k=0.05, every=6):
        i = np.r_[np.arange(0, len(self.s), every), len(self.s) - 1]; return chain([(*self.c[j], self.r[j]) for j in i], k=k)
    def at(self, P):
        """(how far along, how far to the side, how far to the belly, how thick) of points."""
        P = np.atleast_2d(np.asarray(P, float)); d = np.linalg.norm(P[:, None] - self.c[None], axis=2); i = d.argmin(1); o = P - self.c[i]
        return self.s[i] + np.einsum('ij,ij->i', o, self.t[i]), np.einsum('ij,ij->i', o, self.a[i]), np.einsum('ij,ij->i', o, self.b[i]), self.r[i]
    def belly(self, w, s0, s1, deep=0.10):
        def g(P):
            s, a, b, r = self.at(P); return np.maximum(np.maximum(np.abs(a) - np.interp(s, *zip(*w)) if hasattr(w, '__len__') else np.abs(a) - w * r, deep * r - b), np.maximum(s0 - s, s - s1))
        return g
    def plates(self, form, step, deep=0.007, grow=0.006): return bent(grown(form, grow), lambda P: (lambda s, a, b, r: deep * (saw((s - 0.35 * np.abs(a)) / step) - 0.5) * 2)(*self.at(P)), deep)
    def crest(self, form, at, tall, r, lean=0.6, sink=0.014, make=spike, side=0.0):
        """Spikes along the back: at those lengths, leaning towards the tail."""
        out = []
        for i, s in enumerate(at):
            j = int(np.abs(self.s - s).argmin()); up = unit_(-self.b[j] + self.a[j] * side); p = np.array(touch(form, tuple(self.c[j] + up * self.r[j] * 3.2), tuple(-up), 2.0, quiet=True))
            h = tall(i) if callable(tall) else tall; q = r(i) if callable(r) else r; out.append(make(p - up * sink, p + up * h + self.t[j] * h * lean, q))
        return U(*out)
def tone_plates(sp, step): return lambda p, n: 0.90 + 0.14 * (1 - float(saw((sp.at(p)[0] - 0.35 * abs(sp.at(p)[1])) / step)[0]))
def dtoes(c, k=1.0, turn=0.0, claws=True, n=3):
    """A foot of three thick toes and a heel spur; returns (foot, claws)."""
    x, y, z = c; T, C = [block((x, y + 0.010 * k, z + 0.01 * k), (0.082 * k, 0.050 * k, 0.090 * k), 0.034 * k, taper=(0.85, 0.85))], []
    for a in (np.linspace(-30, 30, n) + turn):
        d = np.array([math.sin(math.radians(a)), 0, math.cos(math.radians(a))]); p = np.array([x, 0, z])
        T.append(chain([(*(p + d * 0.05 * k + (0, y + 0.020 * k, 0)), 0.046 * k), (*(p + d * 0.130 * k + (0, y + 0.014 * k, 0)), 0.043 * k), (*(p + d * 0.180 * k + (0, y - 0.004 * k, 0)), 0.034 * k)], k=0.01))
        C.append(lock(tuple(p + d * 0.180 * k + (0, y + 0.012 * k, 0)), tuple(p + d * 0.230 * k + (0, y + 0.006 * k, 0)), tuple(p + d * 0.265 * k + (0, max(0.004, y - 0.046 * k), 0)), 0.026 * k, 0.026 * k, (0, 1, 0), end=0.08))
    return U(*T, k=0.014 * k), U(*C)
def w_dleg(top, up, low, ft, ys):
    a, b, c, d, e, f = ys
    return lambda p: mix(bone('body'), bone(up), smooth01(ramp(p[1], a, b))) if p[1] > c else mix(bone(up), bone(low), smooth01(ramp(p[1], c, d))) if p[1] > e else mix(bone(low), bone(ft), smooth01(ramp(p[1], e, f)))

def dragon_head(A, eye='eyeGlow', mat='glow', beard=True, ears=False, long_=1.0, horns='swept', teeth=6, jawbone='jaw', low_k=1.0, fierce=1.0, front=0.0):
    """A dragon's head as it sits on the rig (skull at y 1.42, z .90, the snout to z 1.50)."""
    zt = 1.03 + 0.42 * long_
    sk = U(ball((0, 1.430, 0.905), (0.168, 0.142, 0.190)), ball((0, 1.385, 0.960), (0.158, 0.100, 0.150)), k=0.05)
    sk = U(sk, block((0, 1.392, (1.02 + zt) / 2), (0.108, 0.062, (zt - 1.02) / 2 + 0.04), 0.040, taper=(0.86, 0.94)), ball((0, 1.425, zt - 0.045), (0.082, 0.048, 0.062)), k=0.045)
    for q in (1, -1): sk = U(sk, chain([(q * 0.060, 1.468, zt - 0.17, 0.020), (q * 0.105, 1.505, 1.055, 0.034), (q * 0.142, 1.535, 0.930, 0.030)], k=0.02), ball((q * 0.046, 1.452, zt - 0.040), (0.028, 0.022, 0.032)), k=0.020)
    sk = cut(sk, *[ball((q * 0.050, 1.458, zt - 0.010), (0.013, 0.011, 0.022)) for q in (1, -1)], k=0.004)
    sk = where(sk, lambda P: np.where(P[:, 2] > 0.955, 1.336 + 0.010 * np.sin((P[:, 2] - 1.0) * 26) - P[:, 1], -1.0), k=0.010)
    A('head', sk, 1700, (int(330 * low_k), 40), 'head', lambda p, n: 'bottom' if n[1] > 0.80 and p[2] < 1.10 else 'top', 0.0088, smooth=15, plane=0.060)
    jw = U(block((0, 1.292, (0.96 + zt) / 2 - 0.02), (0.096, 0.034, (zt - 0.96) / 2), 0.026, taper=(0.82, 0.90)), ball((0, 1.300, 0.955), (0.128, 0.062, 0.095)), k=0.03)
    A('jaw', where(jw, lambda P: P[:, 1] - 1.326, k=0.008), 620, int(112 * low_k), jawbone, lambda p, n: 'trim' if n[1] < -0.35 else 'top', 0.0082, smooth=15, plane=0.055)
    A('gum', block((0, 1.330, (1.00 + zt) / 2 - 0.02), (0.086, 0.016, (zt - 1.00) / 2 - 0.01), 0.008), 80, 20, 'head', 'fixed', 0.0080, col=GUM, smooth=26)
    X = lambda z: 0.108 * (1 - 0.14 * (z - 1.02) / 0.4) - 0.018; Z = np.linspace(1.08, zt - 0.035, teeth)
    T = [lock((X(z), 1.352, z), (X(z) + 0.004, 1.325, z + 0.002), (X(z) - 0.002, 1.352 - (0.082 if i in (teeth - 1, teeth - 3) else 0.056), z), 0.0165, 0.0150, (0, 0, 1), end=0.06) for i, z in enumerate(Z)] + [lock((0.030, 1.355 + front * 0.5, zt - 0.006 - front), (0.030, 1.326, zt - 0.002 - front), (0.028, 1.298, zt - 0.008 - front), 0.0140, 0.0130, (0, 0, 1), end=0.06)]
    A('teeth', U(*T), 36 * len(T) // 2, 7 * len(T), 'head', 'fixed', 0.0052, col=TOOTH, mirror=True, smooth=26)
    A('fang', U(*[lock((X(z) - 0.006, 1.300, z), (X(z) + 0.006, 1.335, z), (X(z) + 0.004, 1.300 + L, z), 0.0160, 0.0145, (0, 0, 1), end=0.06) for z, L in ((zt - 0.075, 0.088), (1.20, 0.066))]), 40, 14, jawbone, 'fixed', 0.0052, col=TOOTH, mirror=True, smooth=26)
    slit_eye(A, sk, 0.134, 1.470, (0.80, 0.18, 0.57), 1.62, 16, eye, mat, pupil=mat == 'flat')
    if horns == 'swept':
        A('horn', bent(chain([(0.092, 1.535, 0.840, 0.050), (0.150, 1.655, 0.700, 0.046), (0.195, 1.765, 0.500, 0.034), (0.185, 1.860, 0.300, 0.020), (0.165, 1.915, 0.130, 0.004)], k=0.014), lambda P: 0.0028 * np.sin(P[:, 2] * 95), 0.005), 420, int(80 * low_k), 'head', 'metal', 0.0084, mirror=True, smooth=18)
        A('hornB', U(*[lock(a, b, c, 0.040, 0.034, (0, 0.5, 1), end=0.05) for a, b, c in (((0.140, 1.450, 0.810), (0.215, 1.480, 0.730), (0.320, 1.560, 0.600)), ((0.145, 1.385, 0.820), (0.225, 1.385, 0.760), (0.330, 1.400, 0.660)), ((0.130, 1.330, 0.860), (0.190, 1.300, 0.820), (0.265, 1.270, 0.755)))]), 170, int(36 * low_k), 'head', 'metal', 0.0070, mirror=True, smooth=20)
        A('noseHorn', spike((0, 1.462, zt - 0.10), (0, 1.560, zt - 0.115), 0.028), 40, 10, 'head', 'metal', 0.0062, smooth=20)
    elif horns == 'curl':
        A('horn', bent(chain([(0.088, 1.530, 0.840, 0.044), (0.125, 1.640, 0.760, 0.040), (0.150, 1.740, 0.640, 0.030), (0.135, 1.800, 0.500, 0.018), (0.110, 1.800, 0.390, 0.004)], k=0.014), lambda P: 0.0028 * np.sin(P[:, 1] * 95), 0.005), 360, int(72 * low_k), 'head', 'metal', 0.0084, mirror=True, smooth=18)
    if ears:
        r = np.array([0.140, 1.430, 0.850]); A('earFin', web(r, [r + np.array(q) for q in ((0.095, 0.165, -0.115), (0.160, 0.075, -0.150), (0.155, -0.035, -0.130), (0.085, -0.110, -0.075))], 0.0075, 0.015, 0.34), 320, int(60 * low_k), 'head', 'cape', 0.0072, mirror=True, smooth=20)
    if beard: A('beardSpike', U(*[lock((x, 1.275, z), (x * 1.1, 1.235, z - 0.01), (x * 1.1, 1.275 - L, z - 0.055), 0.028, 0.024, (0, 0.2, 1), end=0.06) for x, z, L in ((0.0, 1.36, 0.105), (0.050, 1.24, 0.085), (-0.050, 1.24, 0.085), (0.0, 1.14, 0.090))]), 120, int(32 * low_k), jawbone, 'metal', 0.0060, smooth=20)
    return sk

NECK = [(0, 1.420, 0.840, 0.140), (0, 1.340, 0.740, 0.158), (0, 1.180, 0.620, 0.185), (0, 1.000, 0.500, 0.245), (0, 0.850, 0.300, 0.330), (0, 0.790, 0.050, 0.350), (0, 0.800, -0.250, 0.320), (0, 0.805, -0.560, 0.250)]
TAIL_D = [(0, 0.800, -0.900, 0.190), (0, 0.795, -1.300, 0.138), (0, 0.795, -1.750, 0.090), (0, 0.790, -2.200, 0.048), (0, 0.790, -2.440, 0.016)]
def dragon_body(A, neck=True):
    sp = Spine((NECK if neck else NECK[3:]) + TAIL_D)
    f = U(sp.form(0.06), ball((0, 0.790, 0.330), (0.330, 0.345, 0.300)), ball((0, 0.740, 0.0), (0.350, 0.320, 0.400)), k=0.08)
    for q in (1, -1): f = U(f, ball((q * 0.215, 0.960, 0.180), (0.150, 0.150, 0.210)), ball((q * 0.180, 0.860, -0.360), (0.180, 0.210, 0.240)), k=0.06)
    def w(p):
        x, y, z = p
        if z < -0.46: return mix(bone('body'), bone('tail1'), smooth01(ramp(-z, 0.50, 0.68))) if z > -0.9 else mix(bone('tail1'), bone('tail2'), smooth01(ramp(-z, 1.00, 1.18))) if z > -1.34 else mix(bone('tail2'), bone('tail3'), smooth01(ramp(-z, 1.46, 1.64)))
        if not neck: return bone('body')
        u = (y - 1.0) * 0.72 + (z - 0.52) * 0.69                  # how far up the neck
        k = smooth01(ramp(u, -0.12, 0.11)) * smooth01(ramp(y, 0.80, 1.02)) * smooth01(ramp(z, 0.12, 0.38))
        lo = mix(bone('body'), bone('neck'), k)
        return mix(lo, bone('neck2'), smooth01(ramp(u, 0.14, 0.26))) if u < 0.29 else mix(bone('neck2'), bone('head'), smooth01(ramp(u, 0.32, 0.42)))
    return sp, f, w
def dragon_legs(A, spur=True, claw='metal'):
    front = U(ball((0.330, 0.680, 0.340), (0.178, 0.225, 0.210)), cone((0.330, 0.600, 0.355), (0.322, 0.390, 0.360), 0.152, 0.110), cone((0.322, 0.400, 0.360), (0.320, 0.120, 0.405), 0.110, 0.090), ball((0.345, 0.420, 0.345), (0.105, 0.095, 0.105)), k=0.035)
    back = U(ball((0.345, 0.620, -0.330), (0.188, 0.262, 0.250), rot=(-18, 0, 0)), cone((0.345, 0.500, -0.290), (0.342, 0.370, -0.380), 0.160, 0.112), cone((0.342, 0.380, -0.380), (0.340, 0.200, -0.490), 0.110, 0.084), cone((0.340, 0.205, -0.485), (0.340, 0.070, -0.360), 0.084, 0.080), k=0.035)
    A('legF', front, 1000, 200, w_dleg('body', 'legFR', 'shinFR', 'footFR', (0.86, 0.70, 0.52, 0.34, 0.16, 0.07)), 'top', 0.0098, mirror=True, smooth=15, plane=0.075)
    A('legB', back, 1000, 200, w_dleg('body', 'legBR', 'shinBR', 'footBR', (0.86, 0.70, 0.48, 0.34, 0.16, 0.07)), 'top', 0.0098, mirror=True, smooth=15, plane=0.075)
    for nm, c, b in (('footF', (0.320, 0.042, 0.430), 'footFR'), ('footB', (0.340, 0.042, -0.310), 'footBR')):
        t, c_ = dtoes(c, 1.06); A(nm, ground(t), 420, 92, b, 'top', 0.0084, mirror=True, smooth=16); A('claw' + nm[-1], c_, 72, 21, b, claw, 0.0060, mirror=True, smooth=26)
    if spur: A('spur', U(*[lock((0.355, y, z), (0.375, y + 0.030, z - 0.055), (0.385, y + 0.080, z - 0.130), 0.030, 0.026, (1, 0, 0.3), end=0.06) for y, z in ((0.420, 0.275), (0.340, 0.295))]), 80, 20, 'shinFR', claw, 0.0066, mirror=True, smooth=20); A('spurB', lock((0.350, 0.300, -0.500), (0.360, 0.350, -0.560), (0.365, 0.420, -0.630), 0.032, 0.028, (1, 0, 0.3), end=0.06), 40, 10, 'shinBR', claw, 0.0066, mirror=True, smooth=20)
def dragon_wings(A, R, E, W, tips, last, body, t=0.0095, r=0.034, h=0.0110, tris=(900, 620), low_=(120, 130), thumb=0.17, bone_='wingR'):
    """A wing lying in one plane: root, elbow, wrist, the fingers' tips, the skin's foot on the body."""
    R, E, W, last, body = (np.array(q, float) for q in (R, E, W, last, body)); tips = [np.array(q, float) for q in tips]
    A('skinW', web([tuple(W)] * len(tips) + [tuple(E), tuple(R)], tips + [last, body], t, 0, 0.30), tris[0], low_[0], bone_, 'wing', h, mirror=True, smooth=20, tone=lambda p, n: 0.84 + 0.20 * ramp(float(np.linalg.norm(np.array(p) - W)), 0.1, 0.9))
    arm = chain([(*R, r * 1.75), (*((R + E) / 2 + (0, 0.02, 0)), r * 1.45), (*E, r * 1.15), (*((E + W) / 2), r * 1.0), (*W, r * 0.95)], k=0.02)
    fing = [chain([(*W, r * 0.72), (*((W + q) / 2 + np.array([0, 0.018, 0])), r * 0.55), (*q, r * 0.16)], k=0.008) for q in tips] + [chain([(*E, r * 0.66), (*((E + last) / 2 + np.array([0, 0.014, 0])), r * 0.48), (*last, r * 0.15)], k=0.008)]
    A('wingArm', U(arm, *fing, k=0.010), tris[1] + 300, low_[1], bone_, 'top', h * 0.86, mirror=True, smooth=17)
    d = unit_(W - E); A('thumb', U(lock(tuple(W), tuple(W + d * thumb * 0.5 + (0, 0.04, 0.05)), tuple(W + d * thumb * 0.8 + (0, 0.02, 0.17)), r * 1.15, r, (0, 1, 0), end=0.05), *[spike(q - unit_(q - W) * 0.05, q + unit_(q - W) * 0.05 + (0, -0.02, 0), r * 0.50) for q in tips]), 130, 32, bone_, 'metal', 0.0066, mirror=True, smooth=22)
def void_dragon(char):
    F = Figure(char); A = maker(F); sp, f, w = dragon_body(A)
    n = 34; at = np.linspace(0.10, sp.s[-1] - 0.10, n)
    A('trunk', f, 3000, 640, w, lambda p, n: 'bottom' if n[1] > 0.70 or (p[2] > 0.55 and n[2] < -0.6) else 'top', 0.0118, smooth=15, plane=0.090, tone=lambda p, n: 0.84 + 0.20 * ramp(p[1], 0.45, 1.0))
    g = sp.belly(0.50, 0.04, 2.30, 0.10); step = 0.092
    A('belly', where(shell(sp.plates(f, step), -0.018, 0.0), g, k=0.004), 1300, 300, w, 'trim', 0.0096, smooth=15, tone=tone_plates(sp, step)); LOW[char]['belly'] = 'inlay'; F.pieces[-1]['inlay'] = ('trunk', g)
    s1 = sp.s[-1]; dragon_legs(A); dragon_head(A)
    A('crest', sp.crest(f, np.linspace(0.12, s1 - 0.20, 24), lambda i: 0.062 + 0.070 * math.sin(math.pi * min(1, (i + 4) / 20)) , lambda i: 0.046 - 0.0009 * i, 0.75), 720, 168, w, 'metal', 0.0088, smooth=20)
    A('sideCrest', U(*[sp.crest(f, np.linspace(1.50, s1 - 0.35, 8), 0.060, 0.030, 0.9, side=q) for q in (1.0, -1.0)]), 380, 92, w, 'bottom', 0.0082, smooth=20)
    A('tailTip', U(*[lock((0, 0.790, z), (q * 0.09, 0.80, z - 0.05), (q * L, 0.80, z - 0.16), 0.050, 0.026, (0, 1, 0), end=0.05) for z, L in ((-2.10, 0.20), (-2.26, 0.17)) for q in (1, -1)], lock((0, 0.79, -2.34), (0, 0.80, -2.44), (0, 0.79, -2.56), 0.050, 0.034, (0, 1, 0), end=0.05)), 200, 50, 'tail3', 'metal', 0.0080, smooth=20)
    y = lambda x, z: 1.150 + 0.42 * (x - 0.26) + 0.12 * z; P = lambda x, z: (x, y(x, z), z)
    dragon_wings(A, P(0.240, 0.0), P(0.700, 0.115), P(1.120, 0.000), [P(1.840, -0.300), P(1.680, -0.830), P(1.300, -1.120)], P(0.780, -1.080), P(0.235, -0.620))
    # The light inside: a gem in the chest, seams round it and over the shoulders.
    c = np.array(touch(f, (0, 0.860, 2.0), (0, 0, -1), 2.0)); A('gem', shard(tuple(c + (0, -0.115, -0.028)), tuple(c + (0, 0.135, -0.010)), 0.062, 0.45), 120, 28, 'body', 'glow', 0.0074, smooth=12, mat='glow')
    A('gemRim', chain([(*(c + np.array(q)), 0.017) for q in ((0, 0.170, 0.000), (0.082, 0.020, 0.0), (0, -0.150, 0.0), (-0.082, 0.020, 0.0), (0, 0.170, 0.000))]), 220, 52, 'body', 'metal', 0.0074, smooth=20)
    L = [[((q * x, y, 1.30), (0, 0, -1)) for x, y in l] for q in (1, -1) for l in (((0.100, 0.900), (0.150, 0.940), (0.170, 1.000)), ((0.105, 0.850), (0.175, 0.850), (0.220, 0.890)), ((0.085, 0.790), (0.140, 0.740), (0.150, 0.690)), ((0.220, 0.890), (0.262, 0.860), (0.280, 0.900)))]
    A('vein', cracks(f, L, 0.0120, 0.0), 420, 120, 'body', 'glow', 0.0076, smooth=26, mat='glow')
    leg = ball((0.330, 0.680, 0.340), (0.150, 0.205, 0.185)); L = [[((2.0, y, z), (-1, 0, 0)) for y, z in l] for l in (((0.780, 0.300), (0.730, 0.330), (0.690, 0.310), (0.640, 0.350)), ((0.730, 0.330), (0.745, 0.390), (0.710, 0.430)), ((0.690, 0.310), (0.670, 0.260)))]
    A('veinLeg', cracks(grown(leg, 0.012), [[((0.80, a[1], a[2]), d) for a, d in l] for l in L], 0.0115, 0.2), 170, 44, w_dleg('body', 'legFR', 'shinFR', 'footFR', (0.86, 0.70, 0.52, 0.34, 0.16, 0.07)), 'glow', 0.0074, mirror=True, smooth=26, mat='glow')
    return F
HYDRA_NECK0 = (1.18, 0.46)   # the middle socket (y, z): `rigs/hydraRig.ts`
def hydra_figure(char):
    """A broad wingless bulk, and ONE neck with its head on the middle socket: the game sets it on the other six (`repeatHeads`)."""
    F = Figure(char); A = maker(F)
    sp = Spine([(0, 0.86, 0.62, 0.300), (0, 0.86, 0.34, 0.440), (0, 0.84, 0.0, 0.430), (0, 0.80, -0.36, 0.400), (0, 0.80, -0.64, 0.330), (0, 0.80, -1.02, 0.245), (0, 0.80, -1.45, 0.165), (0, 0.795, -1.90, 0.100), (0, 0.79, -2.25, 0.050), (0, 0.79, -2.48, 0.018)])
    f = U(sp.form(0.06), ball((0, 0.830, 0.270), (0.520, 0.470, 0.440)), ball((0, 1.090, 0.270), (0.420, 0.240, 0.330)), k=0.09)
    for q in (1, -1): f = U(f, ball((q * 0.340, 0.930, 0.260), (0.240, 0.270, 0.280)), ball((q * 0.240, 0.850, -0.380), (0.270, 0.300, 0.330)), k=0.07)
    w = lambda p: bone('body') if p[2] > -0.52 else mix(bone('body'), bone('tail1'), smooth01(ramp(-p[2], 0.54, 0.74))) if p[2] > -0.95 else mix(bone('tail1'), bone('tail2'), smooth01(ramp(-p[2], 1.04, 1.24))) if p[2] > -1.40 else mix(bone('tail2'), bone('tail3'), smooth01(ramp(-p[2], 1.50, 1.70)))
    A('trunk', f, 1700, 500, w, lambda p, n: 'bottom' if n[1] > 0.66 or (p[2] > 0.60 and n[2] < -0.7) else 'top', 0.0126, smooth=15, plane=0.105, tone=lambda p, n: 0.82 + 0.22 * ramp(p[1], 0.45, 1.15))
    step = 0.125; g0 = sp.belly(0.62, 0.10, 2.30, 0.05)
    # The pale chest between the shoulders: plates across it, one above the other, arched like the neck's.
    chest = lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - 0.36 - 0.10 * np.clip(1.0 - P[:, 1], 0, 1), 0.40 - P[:, 2]), P[:, 1] - 1.12)
    g = lambda P: np.minimum(g0(P), chest(P))
    bands = lambda P: np.where((P[:, 2] > 0.40) & (chest(P) < 0.05), (P[:, 1] + 0.30 * np.abs(P[:, 0])) / 0.135, (lambda s, a, b, r: -(s - 0.35 * np.abs(a)) / step)(*sp.at(P)))
    A('belly', where(shell(bent(grown(f, 0.007), lambda P: 0.009 * (saw(-bands(P)) - 0.5) * 2, 0.009), -0.018, 0.0), g, k=0.004), 1100, 'inlay', w, 'trim', 0.0104, smooth=15, inlay=('trunk', g), tone=lambda p, n: 0.88 + 0.17 * (1 - float(saw(-bands(np.array([p], float)))[0])))
    front = U(ball((0.440, 0.650, 0.320), (0.215, 0.250, 0.245)), cone((0.445, 0.580, 0.330), (0.455, 0.380, 0.355), 0.180, 0.145), cone((0.455, 0.400, 0.355), (0.450, 0.110, 0.385), 0.142, 0.128), ball((0.475, 0.410, 0.340), (0.135, 0.120, 0.130)), k=0.035)
    back = U(ball((0.440, 0.630, -0.400), (0.245, 0.300, 0.290), rot=(-14, 0, 0)), cone((0.445, 0.500, -0.380), (0.455, 0.360, -0.450), 0.200, 0.150), cone((0.455, 0.370, -0.450), (0.450, 0.200, -0.500), 0.145, 0.120), cone((0.450, 0.200, -0.495), (0.450, 0.070, -0.400), 0.120, 0.118), k=0.035)
    A('legF', front, 380, 130, w_dleg('body', 'legFR', 'shinFR', 'footFR', (0.88, 0.72, 0.52, 0.32, 0.17, 0.08)), 'top', 0.0104, mirror=True, smooth=15, plane=0.085)
    A('legB', back, 380, 130, w_dleg('body', 'legBR', 'shinBR', 'footBR', (0.88, 0.72, 0.48, 0.32, 0.17, 0.08)), 'top', 0.0104, mirror=True, smooth=15, plane=0.085)
    for nm, c, b in (('footF', (0.450, 0.050, 0.400), 'footFR'), ('footB', (0.450, 0.050, -0.375), 'footBR')):
        t, c_ = dtoes(c, 1.30); A(nm, ground(t), 300, 76, b, 'top', 0.0092, mirror=True, smooth=16); A('claw' + nm[-1], c_, 66, 18, b, 'metal', 0.0066, mirror=True, smooth=26)
    s1 = sp.s[-1]
    A('crest', sp.crest(f, np.linspace(0.70, s1 - 0.25, 15), lambda i: 0.150 - 0.0060 * i, lambda i: 0.058 - 0.0020 * i, 0.55, sink=0.045), 260, 75, w, 'cape', 0.0090, smooth=20)
    A('tailTip', plate([(0, 0.05), (0.135, -0.10), (0, -0.36), (-0.135, -0.10)], (0, 0.790, -2.30), (1, 0, 0), (0, 0, 1), 0.034, 0.010), 90, 20, 'tail3', 'cape', 0.0090, smooth=16)
    c = np.array(touch(f, (0, 0.800, 2.0), (0, 0, -1), 2.0)); A('gem', ball(tuple(c + (0, 0, 0.004)), (0.105, 0.105, 0.052)), 160, 40, 'body', 'glow', 0.0090, smooth=34, mat='glow')
    # The neck, straight up as built; the game shares its skin out among its four joints by height.
    y0, z0 = HYDRA_NECK0
    nk = Spine([(0, y0 + y, z0, r) for y, r in ((-0.16, 0.285), (0.0, 0.256), (0.14, 0.230), (0.30, 0.206), (0.50, 0.188), (0.70, 0.176), (0.90, 0.168), (1.08, 0.164), (1.22, 0.130))], front=(0, 0, 1)); fn = nk.form(0.04, 5)
    # Folds round it, a hand apart: it bends at them (and the light version keeps its rings there).
    fold = lambda P: 0.0075 * np.cos((P[:, 1] - y0) * 2 * math.pi / 0.16); fn = bent(fn, fold, 0.008)
    A('neck', fn, 380, 84, 'neck', lambda p, n: 'top', 0.0118, smooth=15, plane=0.075, tone=lambda p, n: 0.90 + 0.16 * ramp(-n[2], -0.2, 0.9))
    gn = nk.belly(0.72, 0.02, 1.26, 0.05); A('neckBelly', where(shell(grown(fn, 0.016), -0.027, 0.0), gn, k=0.006), 420, 'inlay', 'neck', 'trim', 0.0104, smooth=24, inlay=('neck', gn), tone=lambda p, n: 0.93 + 0.13 * math.cos((p[1] - y0) * 2 * math.pi / 0.16))
    A('neckCrest', nk.crest(fn, np.linspace(0.38, 1.18, 5), 0.120, 0.044, -0.55, sink=0.045), 60, 15, 'neck', 'cape', 0.0088, smooth=20)
    k = 1.16; M = Matrix.Translation(Vector((0, y0 + 1.12, z0))) @ Matrix.Translation(Vector((0, -1.38, -0.80)) * k); I = (M @ Matrix.Scale(k, 4)).inverted()
    bk = lambda p: tuple(I @ Vector(p)); nb = lambda n: tuple((I.to_3x3() @ Vector(tuple(n))).normalized())
    def B(name, form, tris, low_, w_, role, h, **kw):
        r0 = role
        if callable(role): role = lambda p, n: r0(bk(p), nb(n))
        A(name, placed(form, M, k), {'head': 440, 'jaw': 120, 'horn': 80, 'earFin': 56, 'teeth': 64, 'fang': 36}.get(name, max(16, int(tris * 0.3))), {'head': (100, 22), 'jaw': 34, 'horn': 20, 'earFin': 16, 'gum': 8, 'teeth': 15, 'fang': 7, 'glint': 2, 'rim': 8, 'eye': 8, 'pupil': 6}.get(name, low_), w_, role, h * 1.05, **kw)
    dragon_head(B, 'gold', 'flat', beard=False, ears=True, long_=0.66, horns='curl', teeth=4, low_k=0.42, front=0.034)
    # What a cut leaves: raw flesh round a bone; or, burnt shut, a black crust with a last glow in its cracks.
    ring = lambda y, r, t: chain([(r * math.cos(a), y, z0 + r * math.sin(a), t) for a in np.linspace(0, 2 * math.pi, 13)], k=0.008)
    A('stub', cone((0, y0 - 0.230, z0), (0, y0 - 0.075, z0), 0.222, 0.188), 44, 14, 'socket', 'top', 0.0100, smooth=30)
    A('cutFlesh', U(ball((0, y0 + 0.125, z0), (0.196, 0.060, 0.196)), ring(y0 + 0.150, 0.170, 0.026), k=0.012), 60, 20, 'cut', 'fixed', 0.0100, col=(0.300, 0.022, 0.030), smooth=24)
    A('cutBone', ball((0, y0 + 0.180, z0 - 0.02), (0.058, 0.040, 0.058)), 20, 8, 'cut', 'fixed', 0.0080, col=TOOTH, smooth=26)
    A('searCrust', bent(U(ball((0, y0 + 0.120, z0), (0.206, 0.062, 0.206)), ring(y0 + 0.140, 0.176, 0.030), k=0.012), lambda P: 0.008 * np.sin(P[:, 0] * 60) * np.sin(P[:, 2] * 55), 0.010), 64, 20, 'sear', 'fixed', 0.0100, col=(0.020, 0.013, 0.010), smooth=14)
    A('searGlow', U(*[chain([(0.02 * math.cos(a), y0 + 0.180, z0 + 0.02 * math.sin(a), 0.012), (0.09 * math.cos(a + 0.25), y0 + 0.176, z0 + 0.09 * math.sin(a + 0.25), 0.011), (0.150 * math.cos(a), y0 + 0.158, z0 + 0.150 * math.sin(a), 0.007)], k=0.004) for a in np.linspace(0.3, 2 * math.pi + 0.3, 6)[:-1]]), 50, 10, 'sear', 'fixed', 0.0064, col=(1.0, 0.130, 0.012), smooth=30, mat='glow')
    return F
def wyvern_figure(char):
    F = Figure(char); A = maker(F)
    sp = Spine([(0, 1.250, 0.520, 0.100), (0, 1.150, 0.430, 0.108), (0, 1.030, 0.310, 0.150), (0, 0.930, 0.130, 0.225), (0, 0.890, -0.080, 0.235), (0, 0.900, -0.300, 0.165), (0, 0.900, -0.600, 0.095), (0, 0.880, -0.950, 0.052), (0, 0.860, -1.240, 0.016)])
    f = U(sp.form(0.05, 5), ball((0, 0.890, 0.060), (0.230, 0.235, 0.260)), k=0.05)
    def w(p):
        if p[2] < -0.26: return mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.28, 0.46)))
        u = (p[1] - 1.05) * 0.7 + (p[2] - 0.32) * 0.7
        return bone('body') if p[2] < 0.12 else mix(bone('body'), bone('neck'), smooth01(ramp(u, -0.05, 0.07))) if u < 0.10 else mix(bone('neck'), bone('head'), smooth01(ramp(u, 0.14, 0.25)))
    A('trunk', f, 1500, 330, w, lambda p, n: 'bottom' if n[1] > 0.75 else 'top', 0.0086, smooth=15, plane=0.065, tone=lambda p, n: 0.86 + 0.18 * ramp(p[1], 0.65, 1.05))
    step = 0.080; g = sp.belly(0.60, 0.03, 1.55, 0.05)
    A('belly', where(shell(sp.plates(f, step, 0.0055, 0.005), -0.014, 0.0), g, k=0.003), 700, 'inlay', w, 'trim', 0.0074, smooth=15, inlay=('trunk', g), tone=tone_plates(sp, step))
    A('crest', sp.crest(f, np.linspace(0.16, 1.0, 8), 0.055, 0.026, 0.6), 200, 48, w, 'cape', 0.0066, smooth=20)
    A('tailTip', plate([(0, 0.06), (0.085, -0.03), (0, -0.20), (-0.085, -0.03)], (0, 0.868, -1.18), (1, 0, 0), (0, 0.02, 1), 0.020, 0.007), 70, 16, 'tail', 'cape', 0.0070, smooth=16)
    sk = U(ball((0, 1.310, 0.600), (0.142, 0.136, 0.150)), block((0, 1.262, 0.790), (0.088, 0.058, 0.120), 0.040, taper=(0.86, 0.92)), k=0.045)
    for q in (1, -1): sk = U(sk, ball((q * 0.080, 1.380, 0.705), (0.060, 0.022, 0.052), rot=(14, 0, -20 * q)), ball((q * 0.040, 1.312, 0.885), (0.024, 0.018, 0.024)), k=0.016)
    sk = groove(sk, [(-0.6, 1.262, 0.70), (-0.6, 1.240, 0.80), (-0.6, 1.246, 0.93)], 0.0075, (1, 0, 0), sink=0.002); sk = groove(sk, [(0.6, 1.262, 0.70), (0.6, 1.240, 0.80), (0.6, 1.246, 0.93)], 0.0075, (-1, 0, 0), sink=0.002); sk = groove(sk, [(-0.07, 1.246, 1.4), (0, 1.246, 1.4), (0.07, 1.246, 1.4)], 0.0075, sink=0.002)
    sk = cut(sk, *[ball((q * 0.044, 1.316, 0.908), (0.0095, 0.0080, 0.013)) for q in (1, -1)], k=0.003)
    A('head', sk, 1200, (260, 40), 'head', lambda p, n: 'trim' if p[1] < 1.236 and p[2] > 0.62 else 'top', 0.0066, smooth=15, plane=0.050)
    slit_eye(A, sk, 0.102, 1.328, (0.62, 0.12, 0.77), 1.45, 16, 'gold', 'flat')
    A('fang', U(lock((0.052, 1.250, 0.880), (0.054, 1.232, 0.888), (0.052, 1.200, 0.882), 0.0125, 0.0115, (0, 0, 1), end=0.07), lock((0.070, 1.240, 0.800), (0.075, 1.258, 0.802), (0.074, 1.282, 0.800), 0.0110, 0.0100, (0, 0, 1), end=0.07)), 44, 14, 'head', 'fixed', 0.0042, col=TOOTH, mirror=True, smooth=26)
    A('horn', chain([(0.080, 1.420, 0.560, 0.036), (0.115, 1.490, 0.500, 0.030), (0.130, 1.560, 0.400, 0.004)], k=0.01), 150, 34, 'head', 'metal', 0.0062, mirror=True, smooth=20)
    leg = U(ball((0.140, 0.720, -0.030), (0.085, 0.105, 0.100)), cone((0.140, 0.690, -0.030), (0.140, 0.520, -0.050), 0.072, 0.046), cone((0.140, 0.530, -0.050), (0.140, 0.440, 0.000), 0.046, 0.040), k=0.025)
    A('leg', leg, 420, 88, lambda p: mix(bone('body'), bone('legR'), smooth01(ramp(p[1], 0.82, 0.72))), 'top', 0.0070, mirror=True, smooth=15, plane=0.05)
    t, c_ = dtoes((0.140, 0.420, 0.010), 0.62); A('foot', t, 280, 62, 'legR', 'top', 0.0058, mirror=True, smooth=16); A('claw', c_, 66, 18, 'legR', 'metal', 0.0044, mirror=True, smooth=26)
    y = lambda x, z: 1.100 + 0.13 * (x - 0.20) + 0.04 * z; P = lambda x, z: (x, y(x, z), z)
    dragon_wings(A, P(0.130, 0.020), P(0.440, 0.100), P(0.720, 0.060), [P(1.180, -0.080), P(1.080, -0.400), P(0.830, -0.560)], P(0.490, -0.540), P(0.130, -0.300), 0.0070, 0.021, 0.0078, (620, 420), (100, 110), 0.10)
    return F
for _c, _m in (('voidDragon', void_dragon), ('hydra', hydra_figure), ('wyvern', wyvern_figure)): creature('enemy:' + _c, 'drakes.py', _m, 10000 if _c == 'wyvern' else 15000)
