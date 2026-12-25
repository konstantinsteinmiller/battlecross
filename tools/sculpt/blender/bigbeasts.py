"""
The great four-legged ones on the drawn beast's rig: the chimera, the sphinx (and its acolyte, in other colours), Tusker the boar, the bore
mole, the centaur's horse. Roles as beasts.py; what is worn: 'ribbon' cloth, 'gold', 'leather', 'cape' and 'skin' as each says.
"""
def cat_body(A, chest=1.0):
    """A lion: deep in the chest, lean behind; the trunk, four strong legs on broad paws."""
    trunk = U(ball((0, 0.560, 0.170), (0.178 * chest, 0.212, 0.225)), cone((0, 0.572, 0.10), (0, 0.590, -0.24), 0.158, 0.138), ball((0, 0.580, -0.285), (0.155, 0.168, 0.170)), k=0.07)
    trunk = U(trunk, cone((0, 0.620, 0.225), (0, 0.735, 0.370), 0.158, 0.132), k=0.06)
    for q in (1, -1): trunk = U(trunk, ball((q * 0.120, 0.545, 0.195), (0.078, 0.160, 0.110)), ball((q * 0.112, 0.535, -0.285), (0.080, 0.155, 0.118)), k=0.04)
    A('trunk', trunk, 2300, 470, w_beast, lambda p, n: 'trim' if n[1] < -0.62 and p[1] < 0.46 else 'top', 0.0070, smooth=15, plane=0.080, tone=lambda p, n: 0.84 + 0.20 * ramp(p[1], 0.36, 0.60))
    pf, cf = paw(0.158, 0.262, 1.16)
    fl = U(cone((0.128, 0.530, 0.205), (0.150, 0.330, 0.200), 0.088, 0.066), cone((0.150, 0.340, 0.200), (0.158, 0.070, 0.235), 0.064, 0.056), k=0.03)
    A('legF', U(fl, pf, k=0.018), 540, 116, w_limb('legFR'), 'top', 0.0056, mirror=True, smooth=14, plane=0.050, tone=lambda p, n: 0.90 if p[1] < 0.10 else 1.0)
    A('clawF', cf, 72, 20, 'legFR', 'metal', 0.0032, mirror=True, smooth=26)
    pb, cb = paw(0.160, -0.262, 1.10)
    bl = U(ball((0.128, 0.460, -0.285), (0.080, 0.145, 0.125), rot=(-14, 0, 0)), cone((0.142, 0.370, -0.240), (0.156, 0.250, -0.320), 0.068, 0.050), cone((0.156, 0.250, -0.320), (0.160, 0.070, -0.288), 0.048, 0.050), k=0.03)
    A('legB', U(bl, pb, k=0.018), 560, 124, w_limb('legBR'), 'top', 0.0056, mirror=True, smooth=14, plane=0.050, tone=lambda p, n: 0.90 if p[1] < 0.10 else 1.0)
    A('clawB', cb, 72, 20, 'legBR', 'metal', 0.0032, mirror=True, smooth=26)
    return trunk
W_TAIL = lambda p: mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.36, 0.44)))

def chimera_figure(char):
    F = Figure(char); A = maker(F); H = 'head'
    trunk = cat_body(A)
    A('ridge', U(*[row_of(trunk, [(0, 1.4, z) for z in (0.02, -0.07, -0.16, -0.25)], (0, -1, 0), (0.085, 0.080, 0.070, 0.055), 0.034, (0, 0, -0.9), 0.016)]), 180, 40, 'body', 'bottom', 0.0062, smooth=18)
    # ── The lion ──
    skull = U(ball((0, 0.742, 0.500), (0.128, 0.124, 0.130)), ball((0, 0.695, 0.545), (0.122, 0.082, 0.090)), k=0.03)
    for q in (1, -1): skull = U(skull, ball((q * 0.060, 0.802, 0.585), (0.050, 0.022, 0.040), rot=(0, 0, -20 * q)), k=0.018)
    skull = U(skull, block((0, 0.697, 0.655), (0.060, 0.042, 0.068), 0.026, taper=(0.82, 1)), cone((0, 0.770, 0.590), (0, 0.728, 0.700), 0.044, 0.038), k=0.026)
    gape = lambda P: P[:, 1] - 0.655 - 0.12 * np.abs(P[:, 0])
    skull = cut(skull, where(ball((0, 0.62, 0.66), (0.10, 0.10, 0.12)), lambda P: gape(P)), k=0.004)
    A('head', skull, 1400, (380, 40), H, lambda p, n: 'trim' if p[2] > 0.615 and p[1] < 0.722 else 'top', 0.0056, smooth=15, plane=0.042)
    A('jaw', U(cone((0, 0.612, 0.550), (0, 0.592, 0.672), 0.066, 0.042), block((0, 0.598, 0.655), (0.042, 0.026, 0.046), 0.014), k=0.02), 220, 44, H, 'trim', 0.0050, smooth=16, plane=0.036)
    A('gum', ball((0, 0.632, 0.615), (0.050, 0.020, 0.080)), 50, 14, H, 'fixed', 0.0056, col=GUM, smooth=30)
    A('tongue', ball((0, 0.640, 0.650), (0.024, 0.010, 0.046)), 50, 12, H, 'fixed', 0.0040, col=TONGUE_F, smooth=30)
    A('nose', U(ball((0, 0.738, 0.728), (0.036, 0.022, 0.022)), ball((0, 0.718, 0.724), (0.014, 0.018, 0.016)), k=0.01), 120, 26, H, 'leather', 0.0040, smooth=24)
    A('fang', U(lock((0.034, 0.664, 0.700), (0.036, 0.645, 0.706), (0.034, 0.612, 0.700), 0.0110, 0.0105, (0, 0, 1), end=0.08), lock((0.030, 0.606, 0.688), (0.032, 0.626, 0.692), (0.031, 0.650, 0.688), 0.0095, 0.0090, (0, 0, 1), end=0.08)), 48, 14, H, 'fixed', 0.0032, col=TOOTH, mirror=True, smooth=26)
    slit_eye(A, skull, 0.056, 0.770, (0.36, 0.14, 0.92), 1.10, 18, 'gold')
    A('ear', cut(ball((0.112, 0.862, 0.470), (0.040, 0.046, 0.022), rot=(0, 22, -24)), ball((0.116, 0.864, 0.492), (0.026, 0.031, 0.016), rot=(0, 22, -24)), k=0.003), 110, 26, H, 'top', 0.0046, mirror=True, smooth=20)
    M = []
    c = np.array([0, 0.725, 0.470]); d = unit_((0, 0.10, 1)); up = np.array([0, d[2], -d[1]])
    for j, (R, z, n, ln, w) in enumerate(((0.128, 0.040, 14, 0.125, 0.042), (0.142, -0.030, 15, 0.150, 0.047), (0.140, -0.110, 15, 0.165, 0.050))):
        for i in range(n):
            a = 2 * math.pi * (i + 0.5 * (j % 2)) / n + math.pi / 2; o = np.array([math.cos(a), 0, 0]) + up * math.sin(a)
            b = c + d * z + o * R * (1.0 if math.sin(a) > -0.3 else 1.06); t = unit_(o - d * (0.55 + 0.22 * j) - np.array([0, 0.25, 0]))
            L_ = ln * (1.0 if i % 2 else 0.82); M.append((b - o * 0.030, b + o * 0.030 + t * L_ * 0.35, b + t * L_, w, 0.024, o + d * 0.5))
    A('mane', U(where(grown(cone(tuple(c - d * 0.16), tuple(c + d * 0.02), 0.150, 0.126), 0.0), lambda P: (P - c) @ d - 0.045), fur(M, k=0.007), k=0.007), 1500, 380, w_beast, lambda p, n: 'ribbon' if (p - c) @ d > -0.005 and np.linalg.norm(p - c) < 0.205 else 'bottom', 0.0074, smooth=17)
    # ── The goat, over the lion's left shoulder ──
    nk = [(-0.095, 0.690, 0.110, 0.088), (-0.165, 0.830, 0.140, 0.070), (-0.208, 0.930, 0.205, 0.060)]
    wg = lambda p: mix(bone('body'), bone('head'), smooth01(ramp(p[1], 0.70, 0.86)))
    hd = np.array([-0.225, 0.955, 0.255]); f = unit_((-0.42, -0.28, 0.86)); sd = unit_(np.cross((0, 1, 0), f)); u_ = np.cross(f, sd)
    at = lambda x, y, z: tuple(hd + sd * x + u_ * y + f * z)
    gs = U(ball(hd, (0.062, 0.062, 0.066)), cone(at(0, -0.002, 0.02), at(0, -0.022, 0.145), 0.054, 0.034), k=0.02)
    A('goat', U(chain(nk, k=0.03), gs, k=0.025), 900, 190, wg, 'skin', 0.0056, smooth=16, plane=0.040)
    A('goatNose', U(ball(at(0, -0.012, 0.172), (0.026, 0.020, 0.018))), 60, 14, H, 'blush', 0.0040, smooth=30)
    A('goatEye', U(*[ball(at(q * 0.049, 0.016, 0.052), 0.0125) for q in (1, -1)]), 70, 24, H, 'gold', 0.0034, smooth=40, mat='flat')
    A('goatPupil', U(*[ball(at(q * 0.0585, 0.016, 0.056), (0.0048, 0.0052, 0.0052)) for q in (1, -1)]), 40, 16, H, 'fixed', 0.0021, col=EYE_DARK, smooth=40, mat='flat')
    A('goatEar', U(*[lock(at(q * 0.052, 0.020, 0.005), at(q * 0.092, 0.018, 0.000), at(q * 0.125, -0.010, 0.000), 0.019, 0.009, u_, end=0.1) for q in (1, -1)]), 100, 28, H, 'skin', 0.0042, smooth=22)
    A('goatBeard', U(*[lock(at(x, -0.045, 0.110), at(x, -0.082, 0.112), at(x * 0.4, -0.130, 0.098), 0.020, 0.013, f, end=0.05) for x in (-0.012, 0.012)]), 90, 22, H, 'trim', 0.0042, smooth=20)
    horn = [chain([(*at(q * 0.026, 0.048, 0.010), 0.0235), (*at(q * 0.036, 0.108, -0.016), 0.0225), (*at(q * 0.050, 0.142, -0.072), 0.0190), (*at(q * 0.066, 0.136, -0.134), 0.0140), (*at(q * 0.078, 0.102, -0.176), 0.0045)], k=0.008) for q in (1, -1)]
    A('goatHorn', bent(U(*horn), lambda P: 0.0022 * np.sin(((P - hd) @ u_ - (P - hd) @ f * 0.9) * 230), 0.004), 420, 84, H, 'wood', 0.0046, smooth=20)
    # ── The serpent for a tail ──
    S = [(0, 0.640, -0.390, 0.060), (0, 0.670, -0.520, 0.054), (0, 0.780, -0.630, 0.050), (0, 0.930, -0.640, 0.046), (0, 1.060, -0.570, 0.042), (0, 1.125, -0.480, 0.038)]
    A('serpent', bent(chain(S, k=0.02), lambda P: -0.0030 * (np.mod((P[:, 1] - P[:, 2] * 0.7) / 0.050, 1.0) < 0.14), 0.004), 760, 170, W_TAIL, lambda p, n: 'trim' if n[1] * 0.5 + n[2] > 0.72 and p[1] > 0.72 else 'cape', 0.0056, smooth=16, plane=0.045)
    sh = U(ball((0, 1.150, -0.430), (0.052, 0.040, 0.062)), ball((0, 1.142, -0.370), (0.038, 0.026, 0.050)), k=0.02)
    A('serpentHead', sh, 280, 64, 'tail', 'cape', 0.0050, smooth=16, plane=0.034)
    A('serpentEye', U(*[ball((q * 0.041, 1.166, -0.396), 0.0125) for q in (1, -1)]), 70, 24, 'tail', 'gold', 0.0034, smooth=40, mat='flat')
    A('serpentTongue', U(*[lock((0, 1.134, -0.335), (0, 1.128, -0.300), (q * 0.016, 1.122, -0.268), 0.0055, 0.0040, (0, 1, 0), end=0.2) for q in (1, -1)]), 40, 12, 'tail', 'ribbon', 0.0024, smooth=30)
    return F
creature('enemy:chimera', ('bigbeasts.py', 'beasts.py'), chimera_figure, 15000)

class Moved:
    """A figure that hands its pieces on, moved and resized, to a maker: a man's head for a sphinx."""
    def __init__(self, A, char, M, k, w, low, skip=()): self.A, self.char, self.M, self.k, self.w, self.low, self.skip = A, char, M, k, w, low, skip; self.I = (M @ Matrix.Scale(k, 4)).inverted(); self.pieces = []
    def add(self, name, f, tris, w, role, h=0.0036, tone=None, **kw):
        if name in self.skip: return
        bk = lambda p: tuple(self.I @ Vector(tuple(float(c) for c in p)))
        r = (lambda p, n: role(bk(p), n)) if callable(role) else role
        if tone: kw['tone'] = lambda p, n: tone(bk(p), n)
        self.A(name, placed(f, self.M, self.k), tris, self.low.get(name, 0), self.w, r, h * self.k, **kw)

NEMES_C = np.array([0, 0.905, 0.300])
def nemes_sets(hd, open_, rows=6):
    G, B = (_nemes(hd, open_, q, rows) for q in (False, True)); n = {}; k = lambda p: tuple(np.round(p, 5))
    for V, T in (G, B):
        for t in T:
            for i in range(3): a, b = V[t[i]], V[t[(i + 1) % 3]]; e = frozenset((k(a), k(b))); n.setdefault(e, []).append((a, b))
    V, T = list(G[0]), G[1].tolist(); c = len(V); V.append(np.array([0, 0.93, 0.24]))      # closed towards a point inside the head
    for e in n.values():
        if len(e) == 1 and len({k(e[0][0]), k(e[0][1])}) == 2: i = len(V); V += [e[0][1], e[0][0]]; T.append([i, i + 1, c])
    V = np.array(V); key, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True)
    return (key, np.array(inv).ravel()[np.array(T)]), B
def _nemes(hd, open_, blue, rows=6):
    """The striped cloth for weak devices, laid out along its stripes: rays from its middle, a fan of angles by a sweep from its rim to the back."""
    E = [0.0] + [k + e for k in range(8) for e in (0.48, 1.02)][:14]; A_ = [e * math.pi / 9 for e in E]; V, T = [], []
    def hit(a, f):
        d = np.array([math.sin(a) * math.cos(f), math.cos(a) * math.cos(f), math.sin(f)]); p = np.array(touch(hd, NEMES_C + d * 0.62, -d, 0.9, quiet=True)); p[1] = max(p[1], 0.742); return p
    def rim(a):
        f = math.radians(70)
        while f > math.radians(-40) and open_(hit(a, f)[None])[0] < 0.004: f -= 0.02
        return f
    def quad(a, b, c, d, s):
        k = len(V); V.extend([a, b, c, d]); T.extend([(k, k + 1, k + 2), (k, k + 2, k + 3)] if s > 0 else [(k, k + 2, k + 1), (k, k + 3, k + 2)])
    R = [rim(a) for a in A_]; back = -math.pi / 2 + 0.02
    for s in (1, -1):
        m = np.array([s, 1, 1])
        for i in range(len(A_) - 1):
            if (i % 2 == 0) != blue: continue
            P = [[hit(A_[j], R[j] + (back - R[j]) * v) * m for v in np.linspace(0, 1, rows)] for j in (i, i + 1)]
            for v in range(rows - 1): quad(P[0][v], P[0][v + 1], P[1][v + 1], P[1][v], -s)
            # (Its rim has a thickness: a strip going in beside the face.)
            q = [P[j][0] * (0.80, 1, 1) + ((0, -0.03 * math.cos(A_[i + j]), -0.10)) for j in (0, 1)]; quad(q[0], P[0][0], P[1][0], q[1], -s)
    V = np.array(V); key, inv = np.unique(np.round(V, 5), axis=0, return_inverse=True); T = np.array(inv).ravel()[np.array(T)]
    return key, np.array([t for t in T if len(set(t.tolist())) == 3])

def sphinx_head(A, char, plain=False):
    """A pharaoh's: a calm man's face, larger than life, in a striped cloth with a cobra at the brow."""
    k = 1.36; M = Matrix.Translation(Vector((0, 0.955 - 0.950 * k, 0.372)))
    human_head(Moved(A, char, M, k, 'head', dict(head=(330, 60), eye=(12, 80), iris=(12, 80), pupil=0, glint=4, lash=(12, 50), lid=(10, 80), brow=12, mouth=14)), jaw=1.04, nose=1.02, iris=(0.05, 0.30, 0.62), ears=False, tris=1900)
    hd = U(ball((0, 1.040, 0.330), (0.205, 0.190, 0.215)), k=0.0)
    for q in (1, -1): hd = U(hd, chain([(q * 0.130, 1.090, 0.330, 0.095), (q * 0.205, 0.960, 0.300, 0.075), (q * 0.235, 0.840, 0.270, 0.055), (q * 0.215, 0.765, 0.260, 0.036)], k=0.05), k=0.05)
    hd = U(hd, cone((0, 1.02, 0.230), (0, 0.800, 0.130), 0.165, 0.110), k=0.06)
    face = lambda P: np.maximum(np.abs(P[:, 0]) - 0.142 - 0.10 * np.maximum(0.94 - P[:, 1], 0), np.maximum(P[:, 1] - 1.108, 0.350 - P[:, 2]))      # open round the face
    f = where(hd, lambda P: -face(P), k=0.006); f = where(f, lambda P: 0.742 - P[:, 1], k=0.006)
    a = lambda P: np.arctan2(np.abs(P[:, 0]), P[:, 1] - 0.905 + 0.0)
    g = lambda P: (np.abs(saw(a(P) * 9 / math.pi + 0.25) - 0.5) - 0.23) * math.pi / 9 * np.hypot(P[:, 0], P[:, 1] - 0.905)
    A('nemes', f, 1500, Made(lambda: nemes_sets(hd, face)[0]), 'head', 'gold', 0.0072, smooth=14, plane=0.055)
    A('stripe', where(shell(f, -0.006, 0.0075), lambda P: np.maximum(g(P), np.maximum(0.004 - face(P), 0.746 - P[:, 1])), k=0.002), 1200, Made(lambda: nemes_sets(hd, face)[1]), 'head', 'ribbon', 0.0058, smooth=18)
    A('band', where(shell(hd, -0.006, 0.0130), lambda P: np.maximum(np.abs(P[:, 1] - 1.108 + 0.12 * (0.45 - P[:, 2])) - 0.017, 0.30 - P[:, 2]), k=0.003), 260, 64, 'head', 'gold', 0.0054, smooth=20)
    z0 = touch(hd, (0, 1.12, 1.2), (0, 0, -1), 1.2)[2]
    if not plain:
        A('cobra', U(chain([(0, 1.110, z0 + 0.004, 0.022), (0, 1.180, z0 + 0.034, 0.026), (0, 1.235, z0 + 0.024, 0.021), (0, 1.262, z0 + 0.050, 0.017), (0, 1.256, z0 + 0.078, 0.009)], k=0.01), ball((0, 1.195, z0 + 0.030), (0.046, 0.050, 0.016)), k=0.012), 260, 62, 'head', 'gold', 0.0050, smooth=18)
        for q in (1,): A('lappet', U(plate([(-0.034, 0.10), (0.034, 0.10), (0.040, -0.09), (-0.040, -0.09)], (0.160, 0.770, 0.425), (1, 0, -0.35), (0.05, 1, 0.05), 0.022, 0.017), k=0), 160, 32, 'head', 'ribbon', 0.0060, mirror=True, smooth=18)
        A('lappetRing', U(*[hoop((0.160 + 0.0025 * i, 0.835 - 0.055 * i, 0.424 - 0.003 * i), (0.05, 1, 0.05), (0.042 + 0.002 * i, 0.026), 0.0085) for i in range(3)]), 240, 54, 'head', 'gold', 0.0050, mirror=True, smooth=20)
        A('tassel', shard((0.168, 0.692, 0.418), (0.172, 0.600, 0.412), 0.030, 0.4), 50, 14, 'head', 'ribbon', 0.0056, mirror=True, smooth=14)
def sphinx_figure(char):
    F = Figure(char); A = maker(F); plain = char.endswith('Acolyte'); t = cat_body(A, 1.06); sphinx_head(A, char, plain)
    cl = turned([(0.560, 0.235, 0.300, 0.100), (0.650, 0.220, 0.290, 0.120), (0.745, 0.190, 0.270, 0.130), (0.800, 0.165, 0.240, 0.115)], 2.1, cz=0.180)
    A('collar', where(shell(cl, -0.012, 0.004), lambda P: np.maximum(0.600 + 0.35 * np.maximum(0.20 - P[:, 2], 0) - P[:, 1], P[:, 1] - 0.795), k=0.004), 520, 124, 'body', 'gold', 0.0066, smooth=16)
    A('jewel', U(*[(lambda p, d: shard(tuple(p - np.array([0, 0.036, 0]) + d * 0.004), tuple(p + np.array([0, 0.036, 0]) + d * 0.004), 0.021, 0.5))(np.array(touch(cl, (x * 3, 0.672, 1.4 if abs(x) < 0.15 else 1.0), (-x * 2.2, 0, -1), 1.6)), unit_((x * 2.2, 0, 1))) for x in (0.0, 0.085, -0.085, 0.160, -0.160)]), 190, 56, 'body', 'glow', 0.0054, smooth=14, mat='flat')
    A('bangle', U(*[hoop((0.156, y, 0.226), (0, 1, 0.05), 0.066, 0.0110, 1.3) for y in (0.150, 0.190, 0.230)]), 330, 84, 'legFR', 'gold', 0.0050, mirror=True, smooth=22)
    A('tail', chain([(0, 0.640, -0.400, 0.036), (0, 0.600, -0.500, 0.030), (0, 0.520, -0.590, 0.025), (0, 0.500, -0.680, 0.022)], k=0.02), 240, 54, W_TAIL, 'top', 0.0058, smooth=16)
    A('tuft', fur([((0, 0.500, -0.665), (x, 0.505 + y, -0.725), (x * 0.5, 0.512 + y * 0.6, -0.800), 0.036, 0.030, (x, y, 0.01)) for x, y in ((0.026, 0.0), (-0.026, 0.0), (0, 0.026), (0, -0.026))], k=0.006), 170, 40, 'tail', 'dark', 0.0056, smooth=16)
    A('bib', fur([((x, y, 0.375 - abs(x) * 0.5), (x * 1.05, y - 0.045, 0.440 - abs(x) * 0.6), (x * 0.7, y - 0.115, 0.415 - abs(x) * 0.6), 0.050, 0.024, (x, 0.2, 1)) for y, xs in ((0.600, (-0.09, -0.03, 0.03, 0.09)), (0.555, (-0.06, 0.0, 0.06)), (0.515, (0.0,))) for x in xs], k=0.005), 330, 72, 'body', 'trim', 0.0060, smooth=16)
    if plain: return F
    # ── Wings: three rows of feathers fanned from the shoulder, each row under the one before ──
    R = lambda s: np.array([0.150 + 0.560 * s, 0.735 + 0.330 * max(s, 0.0) ** 0.85, 0.050 + 0.030 * math.sin(s * 3)])
    nrm = unit_(np.cross(R(1) - R(0), (0.25, 0, -1))); nrm = nrm * np.sign(nrm[1])
    def row_f(n, L, w, lift, s0, s1, t=0.010):
        out = []
        for i in range(n):
            s = i / (n - 1); a = math.radians(4 + 62 * s); d = unit_(np.array([math.sin(a), 0.42 * math.sin(a), -math.cos(a)])); d = unit_(d - nrm * (d @ nrm)); b = R(s0 + (s1 - s0) * s) + nrm * (lift + 0.0012 * (i % 2)); u = np.cross(nrm, d); ln = L * (0.86 + 0.26 * math.sin(math.pi * (0.25 + 0.6 * s)))
            out.append(plate([(-w * 0.55, -0.02), (w * 0.55, -0.02), (w, ln * 0.55), (w * 0.72, ln * 0.86), (0, ln), (-w * 0.72, ln * 0.86), (-w, ln * 0.55)], tuple(b), tuple(u), tuple(d), t, t * 0.55))
        return U(*out)
    A('quill', row_f(10, 0.400, 0.036, -0.012, 0.02, 1.0), 620, 140, 'wingR', 'ribbon', 0.0072, mirror=True, smooth=18, tone=lambda p, n: 0.86 + 0.20 * n[1] ** 2)
    A('covert', row_f(9, 0.250, 0.038, 0.006, 0.02, 0.96), 520, 118, 'wingR', lambda p, n: 'ribbon' if p[2] < -0.13 else 'gold', 0.0072, mirror=True, smooth=18)
    A('down', row_f(8, 0.140, 0.040, 0.023, 0.02, 0.92), 420, 96, 'wingR', 'gold', 0.0070, mirror=True, smooth=18)
    A('wingArm', chain([(*(R(s) + nrm * 0.012), 0.040 - 0.018 * s) for s in np.linspace(-0.08, 1.0, 6)], k=0.02), 260, 58, 'wingR', 'top', 0.0070, mirror=True, smooth=16)
    return F

def tusker_figure(char):
    F = Figure(char); A = maker(F); H = 'head'
    wt = lambda p: mix(bone('body'), bone('head'), smooth01(ramp(p[2] + 0.25 * (p[1] - 0.55), 0.40, 0.54)))
    t = U(ball((0, 0.590, 0.170), (0.335, 0.350, 0.350)), ball((0, 0.560, -0.240), (0.325, 0.325, 0.360)), ball((0, 0.560, 0.430), (0.250, 0.260, 0.230)), k=0.07)
    for q in (1, -1): t = U(t, ball((q * 0.215, 0.500, 0.270), (0.125, 0.200, 0.160)), ball((q * 0.210, 0.480, -0.310), (0.130, 0.200, 0.180)), k=0.05)
    A('trunk', t, 2400, 480, wt, lambda p, n: 'bottom' if n[1] < -0.70 and p[1] < 0.36 else 'top', 0.0094, smooth=14, plane=0.095, tone=lambda p, n: 0.82 + 0.22 * ramp(p[1], 0.26, 0.66))
    for nm, z in (('F', 0.300), ('B', -0.320)):
        A('leg' + nm, U(cone((0.195, 0.420, z), (0.200, 0.250, z + 0.005), 0.128, 0.100), cone((0.200, 0.255, z + 0.005), (0.200, 0.060, z + 0.010), 0.098, 0.078), k=0.03), 520, 100, w_limb(f'leg{nm}R', 0.44, 0.31), 'top', 0.0084, mirror=True, smooth=14, plane=0.070, tone=lambda p, n: 0.84 + 0.16 * ramp(p[1], 0.05, 0.35))
        A('hoof' + nm, ground(cut(rod_((0.200, 0.075, z + 0.012), (0.200, 0.0, z + 0.024), 0.080, 0.098, sides=8), block((0.200, 0.030, z + 0.110), (0.0075, 0.060, 0.050), 0.003), k=0.003)), 220, 48, f'leg{nm}R', 'dark', 0.0062, mirror=True, smooth=18)
    sk = U(ball((0, 0.570, 0.580), (0.232, 0.222, 0.230)), cone((0, 0.530, 0.660), (0, 0.447, 0.835), 0.190, 0.130), cone((0, 0.400, 0.660), (0, 0.365, 0.850), 0.130, 0.085), k=0.05)
    for q in (1, -1): sk = U(sk, ball((q * 0.115, 0.665, 0.700), (0.095, 0.032, 0.062), rot=(22, 0, 20 * q)), ball((q * 0.150, 0.470, 0.760), (0.072, 0.066, 0.110)), k=0.03)
    for q in (1, -1): sk = groove(sk, [(q * 0.8, 0.385, 0.700), (q * 0.8, 0.372, 0.800), (q * 0.8, 0.392, 0.900)], 0.010, (-q, 0, 0), sink=0.003)
    A('head', sk, 1700, (360, 40), wt, lambda p, n: 'bottom' if n[1] > 0.78 and p[2] < 0.72 else 'top', 0.0080, smooth=14, plane=0.070)
    ns = U(rod_((0, 0.450, 0.800), (0, 0.444, 0.930), 0.112, 0.120, sides=16), rod_((0, 0.446, 0.915), (0, 0.438, 1.000), 0.134, 0.124, sides=16), k=0.010)
    A('snout', ns, 460, 104, H, 'blush', 0.0066, smooth=22)
    A('nostril', ball((0.043, 0.440, 0.995), (0.023, 0.034, 0.012)), 60, 20, H, 'dark', 0.0046, mirror=True, smooth=40)
    slit_eye(A, sk, 0.122, 0.622, (0.44, 0.14, 0.88), 1.55, 18, 'gold')
    A('ear', cut(lock((0.165, 0.700, 0.500), (0.235, 0.770, 0.470), (0.320, 0.800, 0.400), 0.105, 0.045, (0.3, 0.3, 1), end=0.08), lock((0.185, 0.712, 0.535), (0.240, 0.768, 0.512), (0.300, 0.792, 0.450), 0.062, 0.026, (0.3, 0.3, 1), end=0.08), k=0.005), 220, 48, H, 'top', 0.0070, mirror=True, smooth=18)
    A('tusk', chain([(0.150, 0.390, 0.830, 0.044), (0.215, 0.410, 0.890, 0.042), (0.262, 0.490, 0.930, 0.036), (0.268, 0.600, 0.935, 0.026), (0.232, 0.720, 0.910, 0.005)], k=0.012), 320, 70, H, 'trim', 0.0066, mirror=True, smooth=16)
    A('tuskRing', hoop((0.196, 0.402, 0.872), (0.72, 0.30, 0.62), 0.045, 0.0120, 1.5), 180, 44, H, 'metal', 0.0056, mirror=True, smooth=20)
    pts = [(0, 1.6, z) for z in (0.500, 0.415, 0.330, 0.245)]; A('mane', row_of(U(t, sk), pts, (0, -1, 0), (0.120, 0.150, 0.150, 0.110), (0.040, 0.046, 0.046, 0.040), (0, 0, -0.65), 0.018), 240, 52, wt, 'bottom', 0.0078, smooth=18)
    A('bristle', U(*[(lambda p: spike(p - np.array([q * 0.01, 0.01, 0]), p + np.array([q * 0.045, 0.045, -0.060]), 0.024))(np.array(touch(t, (q * x * 3, 1.2, z), (-q * x * 3 + q * x, -0.65, 0), 1.6))) for q in (1, -1) for x, z in ((0.22, 0.32), (0.24, 0.16), (0.20, 0.44), (0.18, -0.44))]), 260, 60, wt, 'bottom', 0.0074, smooth=18)
    A('tail', U(cone((0, 0.660, -0.560), (0, 0.710, -0.660), 0.036, 0.024), ball((0, 0.722, -0.678), (0.034, 0.034, 0.036)), k=0.012), 130, 32, lambda p: mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.55, 0.61))), 'bottom', 0.0070, smooth=16)
    # ── What he carries: a saddle on its cloth, a girth, two red flags hung with gold ──
    A('cloth', where(shell(t, -0.004, 0.014), lambda P: np.maximum(np.maximum(np.abs(P[:, 2] + 0.040) - 0.215, 0.785 - P[:, 1]), 0), k=0.003) if False else where(shell(t, -0.004, 0.014), lambda P: np.maximum(np.abs(P[:, 2] + 0.040) - 0.215, 0.785 - P[:, 1]), k=0.003), 420, 96, 'body', 'ribbon', 0.0080, smooth=16)
    sd = U(ball((0, 0.930, -0.040), (0.190, 0.040, 0.200)), ball((0, 0.965, -0.205), (0.150, 0.072, 0.050)), ball((0, 0.950, 0.130), (0.075, 0.066, 0.045)), k=0.03)
    A('saddleS', sd, 520, 118, 'saddle', 'leather', 0.0076, smooth=16)
    A('girth', where(shell(t, -0.004, 0.018), lambda P: np.maximum(np.abs(P[:, 2] - 0.030) - 0.026, P[:, 1] - 0.915), k=0.003), 420, 92, 'body', 'leather', 0.0078, smooth=18)
    A('flag', where(shell(grown(t, 0.012), -0.004, 0.012), lambda P: np.maximum(np.maximum(np.abs(P[:, 2] + 0.050) - 0.175, 0.420 - P[:, 1]), np.maximum(P[:, 1] - 0.690, 0.05 - P[:, 0])), k=0.003), 300, 66, 'body', 'ribbon', 0.0078, mirror=True, smooth=16, tone=lambda p, n: 0.84 + 0.18 * ramp(p[1], 0.42, 0.69))
    A('bell', U(*[ball((touch(grown(t, 0.024), (1.0, 0.418, z), (-1, 0, 0), 1.2)[0], 0.408, z), 0.0235) for z in (-0.195, -0.100, 0.000, 0.095)]), 260, 64, 'body', 'gold', 0.0062, mirror=True, smooth=24)
    return F

def bore_figure(char):
    """The mole's body, half as big again in the shoulders and stone-grey, a steel drill strapped before his face, slabs of rock on his back."""
    F = Figure(char); A = maker(F); k = 1.13; G = mole_figure('enemy:cragMole'); LOWM = LOW['enemy:cragMole']; back = lambda p: tuple(c / k for c in p)
    for q in G.pieces:
        if q['name'] in ('snout', 'jaw', 'gum', 'palate', 'tongue', 'fang', 'fangLow', 'whisker', 'whiskers', 'tooth'): continue
        w, r, t = q['w'], 'top' if q['name'] in ('tail', 'ear') else q['role'], q['tone']
        A(q['name'], placed(q['f'], Matrix.Identity(4), k), q['tris'], LOWM.get(q['name'], 0), (lambda p, w=w: {b: v for b, v in w(back(p)).items()}) if callable(w) else w, (lambda p, n, r=r: r(back(p), n)) if callable(r) else r, q['h'] * k, **{x: q[x] for x in ('mirror', 'smooth', 'plane', 'col', 'mat') if q.get(x) is not None}, **(dict(tone=lambda p, n, t=t: t(back(p), n)) if t else {}))
    ax = np.array([0, 0.395, 0.0]); H = 'head'
    D = []
    Z = np.linspace(0.700, 1.150, 7)
    for i, z in enumerate(Z):
        r = 0.150 * (1 - i / 7.4); d = unit_((0.10, 0.10, 1)); c = ax + (0, 0, z); D.append(cone(tuple(c), tuple(c + d * 0.115), r, r * 0.42))
    D.append(cone(tuple(ax + (0, 0, 1.17)), tuple(ax + (0, 0, 1.255)), 0.030, 0.003)); D.append(cone(tuple(ax + (0, 0, 0.60)), tuple(ax + (0, 0, 1.15)), 0.110, 0.022))
    A('drill', U(*D), 900, 210, H, 'metal', 0.0066, smooth=12, tone=lambda p, n: 0.58 + 0.50 * max(0.0, 0.3 + n[2]) ** 1.5)
    A('drillRing', U(rod_(tuple(ax + (0, 0, 0.590)), tuple(ax + (0, 0, 0.690)), 0.165, 0.158, sides=12), studs(tuple(ax + (0, 0, 0.640)), (0, 0, 1), 0.166, 8, 0.0150)), 360, 96, H, 'metal', 0.0066, smooth=18, tone=lambda p, n: 0.86)
    hd = U(ball((0, 0.420, 0.446), (0.180, 0.169, 0.172)), k=0)
    A('strap', where(shell(grown(hd, 0.010), -0.004, 0.012), lambda P: np.abs(P[:, 2] - 0.520) - 0.021, k=0.003), 360, 84, H, 'leather', 0.0066, smooth=18)
    A('strapSide', U(*[beam((q * 0.165, y, 0.510), (q * 0.108, 0.395 + (y - 0.395) * 0.7, 0.604), 0.022, 0.012, (0, 1, 0), 0.004, 0.9) for q in (1, -1) for y in (0.460, 0.350)], beam((0, 0.600, 0.505), (0, 0.550, 0.615), 0.022, 0.012, (1, 0, 0), 0.004, 0.9)), 240, 60, H, 'leather', 0.0062, smooth=18)
    A('slab', U(*[boulder((x, y, z), (rx, 0.062, rz), 50 + i, 14, (tx, 0, tz), 0.84) for i, (x, y, z, rx, rz, tx, tz) in enumerate(((0.0, 0.700, 0.060, 0.150, 0.105, 6, 0), (0.060, 0.690, -0.120, 0.140, 0.100, -6, -8), (-0.065, 0.695, -0.110, 0.120, 0.095, -4, 10), (0.0, 0.640, -0.300, 0.150, 0.100, -24, 0), (0.0, 0.665, 0.215, 0.115, 0.080, 18, 0)))]), 620, 130, 'body', 'bottom', 0.0086, smooth=12)
    A('gauntlet', boulder((0.345, 0.205, 0.250), (0.120, 0.105, 0.125), 57, 14, None, 0.86), 260, 56, 'legFR', 'bottom', 0.0080, mirror=True, smooth=12)
    return F

def horse_figure(char):
    """The Centaur Warchief's lower half: a chestnut horse as far as the withers, where the warrior grows out of it (his own figure)."""
    F = Figure(char); A = maker(F)
    t = U(ball((0, 0.575, 0.150), (0.198, 0.215, 0.205)), cone((0, 0.585, 0.10), (0, 0.595, -0.25), 0.182, 0.170), ball((0, 0.600, -0.300), (0.190, 0.190, 0.200)), k=0.07)
    t = U(t, chain([(0, 0.640, 0.190, 0.165), (0, 0.715, 0.212, 0.128), (0, 0.775, 0.212, 0.080)], k=0.05), k=0.05)
    for q in (1, -1): t = U(t, ball((q * 0.105, 0.560, 0.215), (0.088, 0.150, 0.110)), ball((q * 0.115, 0.560, -0.300), (0.092, 0.165, 0.150)), k=0.04)
    A('trunk', t, 2200, 500, 'body', lambda p, n: 'bottom' if n[1] < -0.72 else 'top', 0.0076, smooth=15, plane=0.078, tone=lambda p, n: 0.82 + 0.22 * ramp(p[1], 0.36, 0.66))
    fl = U(cone((0.130, 0.520, 0.225), (0.150, 0.310, 0.235), 0.090, 0.060), cone((0.150, 0.315, 0.235), (0.158, 0.120, 0.240), 0.056, 0.042), ball((0.151, 0.300, 0.240), (0.056, 0.050, 0.056)), k=0.025)
    bl = U(ball((0.130, 0.470, -0.300), (0.098, 0.160, 0.145), rot=(-12, 0, 0)), cone((0.142, 0.390, -0.270), (0.154, 0.265, -0.355), 0.076, 0.052), cone((0.154, 0.270, -0.355), (0.160, 0.110, -0.310), 0.050, 0.042), ball((0.154, 0.265, -0.360), (0.050, 0.050, 0.055)), k=0.025)
    A('legF', fl, 560, 124, w_limb('legFR'), lambda p, n: 'bottom' if p[1] < 0.20 else 'top', 0.0062, mirror=True, smooth=15, plane=0.050)
    A('legB', bl, 620, 136, w_limb('legBR'), lambda p, n: 'bottom' if p[1] < 0.20 else 'top', 0.0062, mirror=True, smooth=15, plane=0.050)
    for nm, x, z in (('F', 0.158, 0.245), ('B', 0.160, -0.305)):
        A('hoof' + nm, ground(rod_((x, 0.072, z + 0.004), (x, 0.0, z + 0.020), 0.050, 0.068, sides=10)), 130, 36, f'leg{nm}R', 'dark', 0.0056, mirror=True, smooth=18)
        A('feather' + nm, fur([((x + math.cos(a) * 0.036, 0.195, z + math.sin(a) * 0.036), (x + math.cos(a) * 0.066, 0.125, z + math.sin(a) * 0.066), (x + math.cos(a) * 0.072, 0.034 + 0.026 * (i % 2), z + 0.010 + math.sin(a) * 0.072), 0.050, 0.020, (math.cos(a), 0.2, math.sin(a))) for i, a in enumerate(np.arange(8) * math.pi / 4)], k=0.005), 330, 76, f'leg{nm}R', 'trim', 0.0056, mirror=True, smooth=16)
    A('tail', fur([((x * 0.3, 0.700, -0.455), (x * 1.0, 0.640, -0.590 - z), (x * 1.3, 0.640 - L, -0.610 - z), 0.075, 0.050, (x, 0.1, -1)) for x, z, L in ((0, 0.030, 0.430), (0.045, 0.0, 0.380), (-0.045, 0.0, 0.390), (0.022, -0.035, 0.330), (-0.022, -0.035, 0.340))], k=0.008), 520, 116, lambda p: mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.44, 0.50))), 'hair', 0.0072, smooth=16)
    # A belt of fur where man and horse meet.
    R = []
    for j, (y, r, n) in enumerate(((0.800, 0.128, 15), (0.768, 0.140, 15))):
        for i in range(n):
            a = 2 * math.pi * (i + 0.5 * j) / n; d = np.array([math.cos(a), 0, math.sin(a)]); c = np.array([0, y, 0.212]); R.append((tuple(c + d * (r - 0.015)), tuple(c + d * (r + 0.026) - (0, 0.030, 0)), tuple(c + d * (r + 0.030) - (0, 0.100 if i % 2 else 0.072, 0)), 0.058, 0.026, tuple(d)))
    A('pelt', fur(R, k=0.005), 620, 140, 'body', 'trim', 0.0066, smooth=16)
    return F
creature('enemy:sphinx', ('bigbeasts.py', 'beasts.py', 'parts.py'), sphinx_figure, 15000)
creature('enemy:sphinxAcolyte', ('bigbeasts.py', 'beasts.py', 'parts.py'), sphinx_figure)
creature('enemy:tusker', ('bigbeasts.py', 'beasts.py'), tusker_figure, 15000)
creature('enemy:boreMole', ('bigbeasts.py', 'critters.py'), bore_figure, 15000)
creature('enemy:centaurWarchief', ('bigbeasts.py', 'beasts.py'), horse_figure, 15000)
