"""
The town's animals (owner, 2026-12-26): a cat, a red squirrel and a hen, on rigs of their own (`rigs/pets.ts`). The town's dog is the stray
(hounds.py). Colour roles: 'top' the coat, 'bottom' its dark (stripes, the tail's edge, a hen's comb), 'trim' the pale (chest, muzzle,
socks, a hen's wing), 'blush' ears and nose, 'iris' the eye, 'leather' the dark of nose and pupil, 'gold' beak and shanks.
"""
def unit3(v): v = np.array(v, float); return v / np.linalg.norm(v)

def pet_eye(F, A, skull, ex, ey, n_, size, role, glint=0.3, tall=1.0, slit=None, low=(16, 24, 6)):
    """An eye set into the head: a dark rim, the eye, its pupil (`slit` how wide), a glint."""
    n_ = unit3(n_); u = unit3(np.cross((0, 1, 0), n_)); v = np.cross(n_, u)
    o = np.array([ex, ey, touch(skull, (ex, ey, 1.2), (0, 0, -1), 1.3)[2]]) - n_ * size * 0.62
    H = bone('head'); s = size
    A('rim', ball(o, (s * 1.22, s * 1.22 * tall, s * 1.1)), 60, low[0], H, 'fixed', s * 0.20, col=EYE_DARK, mirror=True, smooth=40, mat='flat')
    A('eye', ball(o + n_ * s * 0.50, (s * 0.95, s * 0.95 * tall, s * 0.90)), 80, low[1], H, role, s * 0.16, mirror=True, smooth=40, mat='flat')
    if slit: A('pupil', ball(o + n_ * s * 1.02, (s * slit, s * 0.74 * tall, s * 0.46)), 40, 10, H, 'fixed', s * 0.12, col=EYE_DARK, mirror=True, smooth=40, mat='flat')
    A('glint', ball(o + n_ * s * 1.36 + u * s * 0.30 + v * s * 0.40, s * glint), 12, low[2], H, 'fixed', s * 0.10, col=(1, 1, 1), mirror=True, smooth=60, mat='flat')

def tail_weights(marks):
    """A tail of a chain of bones: weights by the nearest place along the line through `marks` ((y, z), the last its end)."""
    M = [np.array(m, float) for m in marks]
    names = ['tail', 'tail2', 'tail3']
    def w(p):
        q = np.array([p[1], p[2]]); best = (1e9, 0.0)
        for i in range(3):
            d = M[i + 1] - M[i]; t = float(np.clip((q - M[i]) @ d / (d @ d), 0, 1)); e = float(np.linalg.norm(q - M[i] - d * t))
            if e < best[0]: best = (e, i + t)
        s = best[1]
        i = min(2, int(s)); f = s - i
        if f > 0.72 and i < 2: return mix(bone(names[i]), bone(names[i + 1]), 0.5 * smooth01((f - 0.72) / 0.28))
        if f < 0.28 and i > 0: return mix(bone(names[i - 1]), bone(names[i]), 0.5 + 0.5 * smooth01(f / 0.28))
        if i == 0 and f < 0.2: return mix(bone('body'), bone('tail'), smooth01((f + 0.05) / 0.25))
        return bone(names[i])
    return w

def cat_figure(char):
    F = Figure(char); A = maker(F); H = bone('head')
    w_cat = lambda p: mix(bone('body'), H, smooth01(ramp(p[2] + 0.55 * (p[1] - 0.50), 0.19, 0.31)))
    band = lambda s, w: abs(s - math.floor(s) - 0.5) < w
    # ── The trunk: a deep chest, a level back, round haunches; stripes over the back that end in points on the flanks ──
    trunk = U(ball((0, 0.372, 0.170), (0.166, 0.160, 0.175)), cone((0, 0.374, 0.08), (0, 0.384, -0.16), 0.146, 0.146), ball((0, 0.372, -0.195), (0.166, 0.156, 0.142)), k=0.06)
    trunk = U(trunk, cone((0, 0.425, 0.200), (0, 0.545, 0.290), 0.146, 0.132), k=0.05)
    for q in (1, -1): trunk = U(trunk, ball((q * 0.112, 0.335, 0.185), (0.066, 0.120, 0.085)), ball((q * 0.112, 0.340, -0.205), (0.072, 0.128, 0.102)), k=0.03)
    def coat_(p, n):
        if p[2] > 0.20 and abs(p[0]) < 0.075 + 0.02 * math.sin(p[1] * 60) and n[2] > 0.1 and p[1] < 0.50: return 'trim'
        if n[1] < -0.50 and p[1] < 0.29: return 'trim'
        return 'top'
    A('trunk', trunk, 2700, 330, w_cat, coat_, 0.0066, smooth=15, plane=0.055, tone=lambda p, n: 0.88 + 0.14 * ramp(p[1], 0.24, 0.42))
    # Four stripes over the back, each narrowing to a point on the flank; cut into the coat, so they stay sharp on the thin one too.
    def stripe(z0, w0, y0): return lambda P: np.maximum(np.abs(P[:, 2] + 0.22 * np.abs(P[:, 0]) - z0) - w0 * np.clip((P[:, 1] - y0) / (0.52 - y0), -1.0, 1.0), y0 - P[:, 1])
    for i, (z0, w0, y0) in enumerate(((0.128, 0.021, 0.36), (0.036, 0.023, 0.33), (-0.056, 0.023, 0.33), (-0.148, 0.023, 0.34))):
        g = stripe(z0, w0, y0)
        A('stripe%d' % i, where(shell(trunk, -0.008, 0.0060), g, k=0.002), 110, 'inlay', w_cat, 'bottom', 0.0040, smooth=20, inlay=('trunk', g))
    at = lambda x, y: touch(trunk, (x, y, 0.9), (0, 0, -1), 0.9)[2]
    bib = [((x, y, at(x, y) - 0.012), (x * 1.05, y - 0.040, at(x, y - 0.040) + 0.014), (x * 0.8, y - 0.092, at(x * 0.8, y - 0.092) + 0.008), 0.040, 0.018, (x * 2, 0, 1)) for x, y in ((0, 0.475), (0.046, 0.455), (-0.046, 0.455), (0, 0.410), (0.032, 0.385), (-0.032, 0.385))]
    A('bib', fur(bib, k=0.006), 260, 60, w_cat, 'trim', 0.0056, smooth=16)
    # ── The head: a big round skull, full cheeks in two wedges, a short pale muzzle ──
    skull = U(ball((0, 0.602, 0.335), (0.184, 0.162, 0.170)), ball((0, 0.560, 0.400), (0.150, 0.100, 0.110)), k=0.04)
    for q in (1, -1): skull = U(skull, ball((q * 0.036, 0.548, 0.488), (0.050, 0.038, 0.040)), k=0.018)
    skull = U(skull, ball((0, 0.518, 0.470), (0.044, 0.028, 0.040)), k=0.016)
    for q in (1, -1): skull = U(skull, ball((q * 0.072, 0.662, 0.448), (0.050, 0.018, 0.030), rot=(24, 0, 12 * q)), k=0.020)
    mouth = [[(0, 0.552, 0.9), (0, 0.533, 0.9), (q * 0.026, 0.524, 0.9), (q * 0.058, 0.536, 0.9)] for q in (1, -1)]
    for m in mouth: skull = groove(skull, m, 0.0042, k=0.003)
    ck = [((q * 0.150, y, 0.375), (q * 0.186, y - 0.018, 0.335), (q * ex, y - 0.052, 0.290), 0.040, 0.020, (q, 0.1, 0.6)) for q in (1, -1) for y, ex in ((0.590, 0.200), (0.545, 0.186))]
    def face(p, n):
        if p[2] > 0.40 and p[1] < 0.566 + 0.20 * max(0.0, p[2] - 0.47) and abs(p[0]) < 0.092: return 'trim'
        if p[1] < 0.500 and p[2] > 0.24: return 'trim'
        if p[1] > 0.672 and p[2] > 0.20 and band(abs(p[0]) / 0.060 + 0.5, 0.17): return 'bottom'
        if abs(p[0]) > 0.125 and p[2] < 0.42 and band((p[1] + 0.30 * p[2]) / 0.062, 0.18): return 'bottom'
        return 'top'
    A('head', U(skull, fur(ck, k=0.005), k=0.006), 1900, (380, 40), w_cat, face, 0.0054, smooth=15, plane=0.045)
    A('nose', U(ball((0, 0.5655, touch(skull, (0, 0.5655, 1.0), (0, 0, -1), 0.9)[2]), (0.021, 0.0115, 0.012)), ball((0, 0.557, touch(skull, (0, 0.557, 1.0), (0, 0, -1), 0.9)[2]), (0.010, 0.010, 0.010)), k=0.006), 90, 20, H, 'blush', 0.0034, smooth=24)
    pet_eye(F, A, skull, 0.079, 0.606, (0.34, 0.10, 0.93), 0.0315, 'iris', slit=0.36, tall=1.08)
    A('whisker', U(*[lock((0.056, 0.545 - 0.010 * i, 0.500), (0.115, 0.556 - 0.022 * i, 0.480), (0.190, 0.560 - 0.040 * i, 0.440), 0.0036, 0.0032, (0, 1, 0), end=0.1) for i in range(3)]), 60, 24, H, 'fixed', 0.0020, col=(0.86, 0.84, 0.80), mirror=True, smooth=26, mat='flat')
    fw = unit3((0.34, 0.06, 0.94)); a, b, c = np.array([0.104, 0.660, 0.312]), np.array([0.128, 0.745, 0.306]), np.array([0.150, 0.822, 0.292])
    e = lock(a, b, c, 0.074, 0.030, fw, end=0.10); e2 = lock(a + fw * 0.024 + (0, 0.018, 0), b + fw * 0.020, c + fw * 0.010 - (0, 0.026, 0), 0.050, 0.018, fw, end=0.12)
    A('ear', cut(e, e2, k=0.004), 260, 44, bone('earR'), 'top', 0.0044, mirror=True, smooth=20, plane=0.03)
    A('earIn', where(grown(e2, -0.0012), lambda P: (P - b) @ fw - 0.0135), 60, 10, bone('earR'), 'blush', 0.0036, mirror=True, smooth=26)
    # ── Legs, banded, in white socks ──
    def leg_coat(p, n): return 'trim' if p[1] < 0.088 + 0.010 * math.sin(p[2] * 90) else 'bottom' if p[1] < 0.27 and abs(p[0]) > 0.108 and band((p[1] + 0.02) / 0.066, 0.17) else 'top'
    pf, _ = paw(0.110, 0.196, 0.94)
    A('legF', U(U(cone((0.098, 0.360, 0.182), (0.106, 0.215, 0.180), 0.072, 0.056), cone((0.106, 0.215, 0.180), (0.110, 0.060, 0.186), 0.055, 0.047), k=0.03), pf, k=0.014), 560, 92, w_limb('legFR', 0.38, 0.27), leg_coat, 0.0050, mirror=True, smooth=14, plane=0.045)
    pb, _ = paw(0.112, -0.196, 0.94)
    bl = U(ball((0.108, 0.330, -0.200), (0.074, 0.122, 0.106)), cone((0.112, 0.265, -0.180), (0.112, 0.168, -0.252), 0.068, 0.049), cone((0.112, 0.168, -0.252), (0.112, 0.055, -0.212), 0.049, 0.046), k=0.03)
    A('legB', U(bl, pb, k=0.014), 600, 104, w_limb('legBR', 0.38, 0.27), leg_coat, 0.0050, mirror=True, smooth=14, plane=0.045)
    # ── The tail, up, with a crook ──
    marks = ((0.455, -0.28), (0.585, -0.415), (0.745, -0.45), (0.875, -0.405))
    tl = chain([(0, 0.420, -0.250, 0.052), (0, 0.500, -0.340, 0.049), (0, 0.585, -0.415, 0.047), (0, 0.665, -0.442, 0.047), (0, 0.745, -0.450, 0.047), (0, 0.815, -0.434, 0.045), (0, 0.868, -0.408, 0.036)], k=0.02)
    A('tail', tl, 620, 104, tail_weights(marks), lambda p, n: 'trim' if p[1] > 0.800 + 0.012 * math.sin(p[0] * 150) else 'top', 0.0052, smooth=16, plane=0.045)
    for i, y0 in enumerate((0.565, 0.655, 0.740)):
        g = (lambda P, y0=y0: np.abs(P[:, 1] - 0.35 * P[:, 2] - 0.14 - y0) - 0.017)
        A('ring%d' % i, where(shell(tl, -0.008, 0.0060), g, k=0.002), 70, 'inlay', tail_weights(marks), 'bottom', 0.0040, smooth=20, inlay=('tail', g))
    return F
creature('pet:cat', 'pets.py', cat_figure, 9000)

def squirrel_figure(char):
    F = Figure(char); A = maker(F); H = bone('head')
    w_sq = lambda p: mix(bone('body'), H, smooth01(ramp(p[2] + 0.5 * (p[1] - 0.29), 0.125, 0.215)))
    # ── The trunk: a small chest, the back rising to its arch over great haunches ──
    trunk = U(ball((0, 0.206, 0.110), (0.122, 0.130, 0.145)), ball((0, 0.212, -0.050), (0.150, 0.152, 0.150)), ball((0, 0.190, -0.120), (0.150, 0.130, 0.105)), k=0.06)
    trunk = U(trunk, cone((0, 0.240, 0.130), (0, 0.310, 0.200), 0.105, 0.090), k=0.04)
    pale = lambda p, n: 'trim' if (p[2] > 0.10 and abs(p[0]) < 0.058 and n[2] > 0.05 and p[1] < 0.275) or (n[1] < -0.55 and p[1] < 0.13) else 'top'
    A('trunk', trunk, 1900, 230, w_sq, pale, 0.0056, smooth=15, plane=0.055, tone=lambda p, n: 0.88 + 0.16 * ramp(p[1], 0.06, 0.26))
    # ── The head: a round skull, a short wedge of a face ──
    skull = U(ball((0, 0.340, 0.235), (0.110, 0.100, 0.112)), cone((0, 0.330, 0.290), (0, 0.308, 0.368), 0.074, 0.028), k=0.03)
    skull = U(skull, ball((0, 0.292, 0.318), (0.044, 0.026, 0.044)), k=0.018)
    skull = groove(skull, [(-0.026, 0.292, 0.9), (0, 0.296, 0.9), (0.026, 0.292, 0.9)], 0.0036, k=0.003)
    A('head', skull, 1300, (250, 32), w_sq, lambda p, n: 'trim' if p[2] > 0.275 and p[1] < 0.309 + 0.05 * (0.37 - p[2]) else 'top', 0.0042, smooth=15, plane=0.040)
    A('nose', ball((0, 0.316, 0.392), (0.017, 0.012, 0.012)), 60, 16, H, 'leather', 0.0030, smooth=26)
    pet_eye(F, A, skull, 0.072, 0.356, (0.78, 0.16, 0.60), 0.0235, 'iris', glint=0.34, low=(16, 24, 8))
    fw = unit3((0.55, 0.04, 0.83)); a, b, c = np.array([0.064, 0.400, 0.222]), np.array([0.074, 0.455, 0.218]), np.array([0.080, 0.520, 0.204])
    e = lock(a, b, c, 0.037, 0.019, fw, end=0.14); e2 = lock(a + fw * 0.015 + (0, 0.010, 0), b + fw * 0.013, c + fw * 0.006 - (0, 0.022, 0), 0.023, 0.011, fw, end=0.12)
    A('ear', cut(e, e2, k=0.003), 200, 38, H, 'top', 0.0032, mirror=True, smooth=20, plane=0.02, tone=lambda p, n: 1.0 - 0.30 * ramp(p[1], 0.46, 0.51))
    # ── Short forelegs with hands, long folded hind legs with long feet ──
    def foot(x, z, long, w, n=4): return U(cone((x, 0.022, z - long * 0.4), (x, 0.018, z + long * 0.35), w, w * 0.92), *[cone((x + dx * w, 0.013, z + long * 0.35), (x + dx * w * 1.25, 0.011, z + long * 0.72), 0.0115, 0.0095) for dx in (-0.85, -0.28, 0.28, 0.85)], k=0.006)
    A('legF', where(U(U(cone((0.088, 0.200, 0.152), (0.090, 0.115, 0.130), 0.054, 0.036), cone((0.090, 0.115, 0.130), (0.092, 0.030, 0.178), 0.035, 0.026), k=0.02), foot(0.092, 0.196, 0.066, 0.026), k=0.010), lambda P: 0.002 - P[:, 1]), 460, 84, w_limb('legFR', 0.23, 0.13), 'top', 0.0040, mirror=True, smooth=15, plane=0.034, tone=lambda p, n: 0.80 + 0.2 * ramp(p[1], 0.02, 0.10))
    thigh = U(ball((0.112, 0.170, -0.080), (0.068, 0.118, 0.112), rot=(18, 0, 0)), cone((0.122, 0.120, -0.010), (0.124, 0.045, -0.108), 0.046, 0.028), k=0.02)
    A('legB', where(U(thigh, foot(0.124, -0.040, 0.150, 0.029), k=0.012), lambda P: 0.002 - P[:, 1]), 560, 104, w_limb('legBR', 0.60, 0.50), 'top', 0.0042, mirror=True, smooth=15, plane=0.040, tone=lambda p, n: 0.80 + 0.2 * ramp(p[1], 0.02, 0.10))
    # ── The tail: an S as long as the rest of it, in wedges ──
    line = [(0, 0.205, -0.175, 0.040), (0, 0.300, -0.245, 0.066), (0, 0.410, -0.250, 0.082), (0, 0.500, -0.175, 0.090), (0, 0.580, -0.130, 0.096), (0, 0.655, -0.150, 0.088), (0, 0.705, -0.215, 0.062), (0, 0.728, -0.290, 0.020)]
    form = chain(line, k=0.03)
    T = [((0, 0.290, -0.290), (0, 0.360, -0.360), (0, 0.440, -0.368), 0.052, 0.026, (0, 0.3, -1)), ((0, 0.390, -0.310), (0, 0.470, -0.352), (0, 0.545, -0.318), 0.052, 0.026, (0, 0.5, -1)),
         ((0, 0.460, -0.105), (0, 0.500, -0.070), (0, 0.560, -0.010), 0.050, 0.024, (0, 0.6, 1)), ((0, 0.600, -0.060), (0, 0.670, -0.040), (0, 0.745, -0.060), 0.052, 0.026, (0, 0.6, 1)),
         ((0, 0.640, -0.200), (0, 0.660, -0.260), (0, 0.655, -0.340), 0.050, 0.024, (0, -0.8, -0.6)), ((0, 0.690, -0.170), (0, 0.760, -0.190), (0, 0.775, -0.270), 0.052, 0.026, (0, 1, 0))]
    T += [((q * 0.070, y, z), (q * 0.104, y + 0.050, z + dz), (q * 0.100, y + 0.115, z + dz * 1.6), 0.044, 0.020, (q, 0.2, 0)) for q in (1, -1) for y, z, dz in ((0.330, -0.250, 0.0), (0.470, -0.200, 0.030), (0.590, -0.130, -0.030))]
    edge = lambda p, n: 'bottom' if n[2] < -0.35 or abs(p[0]) > 0.082 or p[1] > 0.70 else 'top'
    A('tail', U(form, fur(T, k=0.006), k=0.010), 1500, 250, tail_weights(((0.24, -0.20), (0.41, -0.25), (0.57, -0.13), (0.73, -0.28))), edge, 0.0056, smooth=16, plane=0.050)
    return F
creature('pet:squirrel', 'pets.py', squirrel_figure, 8000)

def hen_figure(char):
    F = Figure(char); A = maker(F); H = bone('head')
    def w_hen(p):
        t = smooth01(ramp(p[1] + 0.3 * (p[2] - 0.09), 0.335, 0.405))
        return mix(bone('body'), bone('neck'), t) if p[1] < 0.42 else mix(bone('neck'), H, smooth01(ramp(p[1], 0.450, 0.500)))
    # ── The body: a full breast, a level back, rising to the tail ──
    trunk = U(ball((0, 0.262, 0.030), (0.148, 0.150, 0.162)), ball((0, 0.285, -0.090), (0.122, 0.112, 0.125)), k=0.05)
    A('trunk', trunk, 1500, 190, 'body', 'top', 0.0060, smooth=15, plane=0.055, tone=lambda p, n: 0.84 + 0.18 * ramp(p[1], 0.12, 0.30))
    neck = U(cone((0, 0.320, 0.070), (0, 0.480, 0.098), 0.118, 0.066), ball((0, 0.532, 0.104), (0.066, 0.066, 0.070)), k=0.03)
    for q in (1, -1): neck = U(neck, ball((q * 0.036, 0.516, 0.130), (0.030, 0.030, 0.032)), k=0.012)
    A('head', neck, 1100, (220, 24), w_hen, 'top', 0.0046, smooth=15, plane=0.040)
    # Its hackle: two rows of pointed feathers lying over the breast.
    R = []
    for row_, (y, ry, ln, n) in enumerate(((0.375, 0.098, 0.088, 12), (0.430, 0.082, 0.080, 10))):
        for i in range(n):
            a = 2 * math.pi * (i + 0.5 * row_) / n; o = np.array([math.sin(a), 0, math.cos(a)]); c = np.array([0, y, 0.074 + 0.012 * row_])
            R.append((c + o * (ry - 0.018), c + o * (ry + 0.024) + (0, -ln * 0.5, 0), c + o * (ry + 0.044) + (0, -ln, 0), 0.036, 0.014, tuple(o + (0, 0.4, 0))))
    A('hackle', fur(R, k=0.004), 900, 170, lambda p: mix(bone('body'), bone('neck'), smooth01(ramp(p[1], 0.30, 0.42))), lambda p, n: 'trim' if p[1] < 0.302 else 'top', 0.0048, smooth=16)
    beak = U(cone((0, 0.528, 0.160), (0, 0.520, 0.212), 0.030, 0.013), cone((0, 0.520, 0.212), (0, 0.506, 0.234), 0.013, 0.004), k=0.01)
    A('beak', groove(beak, [(0.05, 0.512, 0.160), (0.05, 0.510, 0.205)], 0.0028, d=(-1, 0, 0), k=0.002), 200, 34, H, 'gold', 0.0034, smooth=20)
    comb = [(0.186, 0.548), (0.192, 0.590), (0.180, 0.616), (0.163, 0.601), (0.141, 0.649), (0.124, 0.622), (0.088, 0.664), (0.074, 0.628), (0.040, 0.640), (0.030, 0.606), (0.055, 0.575), (0.110, 0.570)]
    A('comb', plate([(z - 0.11, y - 0.6) for z, y in comb], (0, 0.6, 0.11), (0, 0, 1), (0, 1, 0), 0.026, 0.007), 260, 56, H, 'bottom', 0.0038, smooth=18)
    A('wattle', ball((0.024, 0.466, 0.160), (0.0145, 0.037, 0.021)), 90, 20, H, 'bottom', 0.0036, mirror=True, smooth=20)
    A('ring', ball((0.0535, 0.541, 0.136), (0.0100, 0.0225, 0.0225), rot=(0, -28, 0)), 60, 12, H, 'blush', 0.0034, mirror=True, smooth=24)
    A('eye', ball((0.0590, 0.541, 0.1395), (0.0085, 0.0150, 0.0150), rot=(0, -28, 0)), 60, 14, H, 'iris', 0.0028, mirror=True, smooth=40, mat='flat')
    A('pupil', ball((0.0645, 0.541, 0.1425), (0.0055, 0.0082, 0.0082), rot=(0, -28, 0)), 40, 10, H, 'leather', 0.0020, mirror=True, smooth=40, mat='flat')
    # ── Wings, folded: a round shoulder, the long feathers in two rows to the rump ──
    wing = ball((0.142, 0.300, 0.005), (0.036, 0.078, 0.092), rot=(-14, 0, 0))
    W1 = [((0.150, 0.330 - 0.036 * i, -0.030), (0.170, 0.312 - 0.036 * i, -0.095), (0.150, 0.300 - 0.030 * i, -0.165 + 0.012 * i), 0.030, 0.013, (1, 0.15, 0)) for i in range(4)]
    W2 = [((0.158, 0.345 - 0.036 * i, 0.030), (0.186, 0.325 - 0.034 * i, -0.020), (0.180, 0.306 - 0.030 * i, -0.075 + 0.006 * i), 0.030, 0.013, (1, 0.25, 0)) for i in range(4)]
    A('wing', U(wing, fur(W1 + W2, k=0.004), k=0.008), 760, 126, bone('wingR'), lambda p, n: 'trim' if p[2] < -0.128 or (p[0] > 0.166 and -0.085 < p[2] < -0.052) else 'top', 0.0044, mirror=True, smooth=16)
    # ── The tail: a fan, folded in the middle ──
    T = [((q * 0.018 * i, 0.310, -0.150), (q * 0.036 * i, 0.395 - 0.010 * i, -0.215), (q * 0.040 * i, 0.500 - 0.030 * i, -0.262 + 0.004 * i), 0.050, 0.015, (1.0 if i else 0.02, 0.25, 0.35 * (i == 0))) for i in range(4) for q in ((1, -1) if i else (1,))]
    A('tail', fur(T, k=0.004), 620, 124, lambda p: mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.150, 0.195))), lambda p, n: 'trim' if p[1] > 0.440 or abs(p[0]) > 0.098 else 'top', 0.0046, smooth=16)
    # ── Legs: feathered to the hock, then bare and scaly ──
    A('thigh', U(ball((0.075, 0.205, -0.004), (0.060, 0.066, 0.068)), cone((0.075, 0.180, -0.010), (0.075, 0.112, -0.036), 0.054, 0.030), k=0.02), 260, 44, bone('legR'), 'top', 0.0048, mirror=True, smooth=16, plane=0.04, tone=lambda p, n: 0.80 + 0.2 * ramp(p[1], 0.10, 0.20))
    shank = bent(cone((0.075, 0.128, -0.040), (0.075, 0.020, -0.012), 0.0165, 0.0150), lambda P: 0.0022 * (np.mod(P[:, 1] / 0.017, 1.0) - 0.5), 0.004)
    A('shank', shank, 160, 26, lambda p: mix(bone('footR'), bone('shinR'), smooth01(ramp(p[1], 0.018, 0.034))), 'gold', 0.0034, mirror=True, smooth=20, tone=lambda p, n: 0.94)
    toes = [cone((0.075, 0.018, -0.010), (0.075 + math.sin(a) * L, 0.0115, -0.010 + math.cos(a) * L), 0.0150, 0.0105) for a, L in ((0, 0.088), (0.62, 0.078), (-0.62, 0.078), (math.pi, 0.046))]
    A('foot', where(U(*toes, k=0.006), lambda P: 0.002 - P[:, 1]), 240, 60, bone('footR'), 'gold', 0.0034, mirror=True, smooth=18)
    A('claw', U(*[lock((0.075 + math.sin(a) * L, 0.0125, -0.010 + math.cos(a) * L), (0.075 + math.sin(a) * (L + 0.014), 0.0125, -0.010 + math.cos(a) * (L + 0.014)), (0.075 + math.sin(a) * (L + 0.025), 0.0045, -0.010 + math.cos(a) * (L + 0.025)), 0.0068, 0.0068, (0, 1, 0), end=0.1) for a, L in ((0, 0.088), (0.62, 0.078), (-0.62, 0.078), (math.pi, 0.046))]), 48, 16, bone('footR'), 'metal', 0.0022, mirror=True, smooth=26)
    return F
creature('pet:hen', 'pets.py', hen_figure, 8000)
