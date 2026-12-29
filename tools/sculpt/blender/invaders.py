"""
The invasion's own creatures (roadmap #324): story arc 2 had borrowed them from others (the harpy was the wyvern in violet, the Elder
Dragon the Void Dragon in red ...). Each stands on its drawn rig's bones and is modelled from its own sheet (art-3d/sculpt/concepts).
"""
def feather(a, b, w, n, t=0.0058, ridge=0.0050, bow=0.0, notch=0.0):
    """A flight feather from a to b, w its half width, n the way its flat side faces: a blade with a keel, blunt then pointed."""
    a, b = np.array(a, float), np.array(b, float); L = float(np.linalg.norm(b - a)); d = (b - a) / L; n = np.array(n, float); n = unit_(n - d * (n @ d)); u = np.cross(d, n)
    poly = [(-0.30 * w, 0), (-0.86 * w, 0.16 * L), (-w, 0.60 * L), (-0.72 * w, 0.84 * L), (0, L), (0.80 * w, 0.80 * L), (w, 0.55 * L), (0.86 * w, 0.16 * L), (0.30 * w, 0)]
    return plate(poly, a, u, d, t, t * 0.45, dish=lambda uv: ridge * (1 - 2 * np.minimum(np.abs(uv[:, 0]) / w, 1)) + bow * np.sin(np.pi * np.clip(uv[:, 1] / L, 0, 1)))
def coat_rows(form, rows, w, t=0.012, long_=0.09, lift=0.010, k=0.004):
    """Rows of short overlapping feathers on a form: rows of (centre, [directions out], along)."""
    return tufts(form, [(c, o, al, long_) for c, outs, al in rows for o in outs], w, t, k, lift)

# ─── The harpy: a fierce bird-woman, leaning into the wind ───────────────────
HARPY_HEAD = (1.36, np.array([0, 0.850, -0.012]), np.array([0, 1.225, 0.190]))          # how big, the neck's foot on a person, where it goes
def harpy_figure(char):
    F = Figure(char); A = maker(F)
    # ── The body: hips behind, the chest thrust forward over them ──
    W = lambda p: mix(bone('body'), bone('neck'), smooth01(ramp(p[1] * 0.9 + p[2] * 0.45, 1.095, 1.185)))
    b = U(ball((0, 0.790, -0.165), (0.150, 0.132, 0.150)), cone((0, 0.800, -0.140), (0, 0.930, -0.050), 0.118, 0.112), ball((0, 1.010, 0.030), (0.166, 0.140, 0.140), rot=(28, 0, 0)), cone((0, 1.080, 0.070), (0, 1.200, 0.160), 0.080, 0.070), k=0.06)
    for q in (1, -1): b = U(b, ball((q * 0.066, 1.000, 0.128), (0.076, 0.070, 0.066)), ball((q * 0.150, 1.085, 0.050), (0.068, 0.062, 0.070)), k=0.035)
    A('trunk', b, 900, 160, W, lambda p, n: 'skin' if p[1] > 1.115 and p[2] > 0.02 else 'trim' if n[2] > 0.10 and abs(p[0]) < 0.135 else 'top', 0.0072, smooth=16, plane=0.055)
    out = lambda a, up=0.0: (math.sin(math.radians(a)), up, math.cos(math.radians(a)))
    lean = lambda y: (0, y, -0.165 + 0.72 * max(0.0, y - 0.79))
    rows = [(lean(y), [out(a + (0 if i % 2 else 13)) for a in (-52, -26, 0, 26)] + ([out(52)] if i % 2 else []), (0, -1, -0.55)) for i, y in enumerate((1.115, 1.060, 1.005, 0.900, 0.850, 0.800, 0.745))]
    A('breast', coat_rows(b, rows, 0.036, 0.012, 0.088, 0.011), 1050, 140, 'body', 'trim', 0.0062, smooth=16, tone=lambda p, n: 0.86 + 0.16 * ramp(n[1], -0.7, 0.3))
    rows = [(lean(y), [out(180 + a + (0 if i % 2 else 14), 0.25) for a in (-70, -42, -14, 14, 42)] + ([out(180 + 70, 0.25)] if i % 2 else []), (0, -1, -0.45)) for i, y in enumerate((0.900, 0.850, 0.800, 0.750, 0.700))]
    A('back', coat_rows(b, rows, 0.040, 0.013, 0.098, 0.012), 780, 90, 'body', 'top', 0.0066, smooth=16)
    # ── The harness: a leather back piece, two straps over the shoulders, a belt under the breast with its buckle ──
    ax = unit_((0, 0.80, 0.60)); along = lambda P: (P - np.array([0, 0.945, -0.010])) @ ax
    A('belt', where(shell(b, -0.004, 0.017), lambda P: np.abs(along(P)) - 0.023, k=0.003), 300, 52, 'body', 'leather', 0.0060, smooth=20)
    A('harness', where(shell(b, -0.004, 0.013), lambda P: np.maximum(np.maximum(-along(P), along(P) - 0.150), np.where(P[:, 2] > 0.055 + 0.6 * (P[:, 1] - 1.03), np.abs(np.abs(P[:, 0]) - 0.118) - 0.017, np.abs(P[:, 0]) - 0.140)), k=0.003), 460, 74, 'body', 'leather', 0.0060, smooth=20)
    q = np.array(touch(b, (0, 0.945 - 0.30, 0.52), tuple(-unit_((0, -0.60, 0.80))), 0.9)); n = unit_((0, -0.42, 0.90)); up = unit_(np.cross(n, (1, 0, 0)) * -1)
    c = np.array(touch(b, tuple(np.array([0, 0.930, 0.0]) + n * 0.4), tuple(-n), 0.6)) + n * 0.019
    fr = lambda w, h: [(-w, -h), (w, -h), (w, h), (-w, h)]
    A('buckle', cut(plate(fr(0.046, 0.034), c, (1, 0, 0), up, 0.009, 0.004), plate(fr(0.026, 0.016), c, (1, 0, 0), up, 0.03, 0.002)), 110, 24, 'body', 'metal', 0.0046, smooth=24)
    # ── The legs: feathered thighs, scaled yellow shanks, great talons hanging ready ──
    th = U(ball((0.108, 0.720, -0.130), (0.092, 0.120, 0.112), rot=(-14, 0, 0)), cone((0.112, 0.690, -0.120), (0.118, 0.545, -0.055), 0.090, 0.058), k=0.03)
    A('thigh', th, 300, 70, lambda p: mix(bone('body'), bone('legR'), smooth01(ramp(p[1], 0.80, 0.70))), 'top', 0.0072, mirror=True, smooth=16, plane=0.05)
    rows = [((0.112, y, z), [out(a + (0 if i % 2 else 26), 0.05) for a in range(-180, 180, 52)], (0, -1, 0.25)) for i, (y, z) in enumerate(((0.755, -0.140), (0.700, -0.122), (0.645, -0.098), (0.590, -0.075)))]
    A('thighCoat', coat_rows(th, rows, 0.036, 0.012, 0.086, 0.010), 620, 62, lambda p: mix(bone('body'), bone('legR'), smooth01(ramp(p[1], 0.80, 0.70))), 'top', 0.0064, mirror=True, smooth=16, tone=lambda p, n: 0.84 + 0.18 * ramp(p[1], 0.52, 0.72))
    sh = U(cone((0.118, 0.565, -0.060), (0.120, 0.375, -0.150), 0.041, 0.030), ball((0.118, 0.548, -0.056), (0.046, 0.042, 0.046)), k=0.015)
    sh = bent(sh, lambda P: 0.0035 * (saw(P[:, 1] / 0.030) - 0.5) * (P[:, 2] > -0.18 + 0.47 * (P[:, 1] - 0.375)), 0.004)
    A('shank', sh, 230, 46, 'legR', 'gold', 0.0056, mirror=True, smooth=18)
    c0 = np.array([0.120, 0.365, -0.150]); T, C = [ball(c0, (0.040, 0.034, 0.042))], []
    for a, L in ((-34, 0.92), (0, 1.0), (34, 0.92)):
        d = np.array([math.sin(math.radians(a)), 0, math.cos(math.radians(a))]); P = [c0 + d * 0.030, c0 + d * 0.085 * L + (0, -0.014, 0), c0 + d * 0.140 * L + (0, -0.062, 0)]
        T.append(chain([(*P[0], 0.026), (*P[1], 0.025), (*P[2], 0.020)], k=0.006)); C.append(lock(tuple(P[2] + (0, 0.008, 0)), tuple(P[2] + d * 0.034 + (0, -0.030, 0)), tuple(P[2] + d * 0.018 + (0, -0.092, 0)), 0.0185, 0.0170, (0, 0.3, 1), end=0.06))
    P = [c0 + (0, 0, -0.02), c0 + (0, -0.012, -0.070), c0 + (0, -0.050, -0.095)]; T.append(chain([(*P[0], 0.026), (*P[1], 0.023), (*P[2], 0.019)], k=0.006)); C.append(lock(tuple(P[2]), tuple(P[2] + (0, -0.036, -0.012)), tuple(P[2] + (0, -0.082, 0.018)), 0.0175, 0.0165, (0, 0.3, 1), end=0.06))
    A('foot', U(*T, k=0.012), 420, 62, 'legR', 'gold', 0.0054, mirror=True, smooth=16); A('claw', U(*C), 120, 24, 'legR', 'dark', 0.0048, mirror=True, smooth=26)
    # ── The tail: a fan of long feathers under a short one ──
    r = np.array([0, 0.800, -0.270]); Tl = []
    for i, a in enumerate(np.linspace(-42, 42, 7)):
        s, c_ = math.sin(math.radians(a)), math.cos(math.radians(a)); L = 0.62 - 0.0042 * abs(a); b_ = r + np.array([s * L * 0.66, -0.30 * L - 0.0008 * abs(a), -c_ * L * 0.90]); Tl.append(feather(r + np.array([s * 0.05, 0.004 * (i % 2), 0]), b_, 0.078 - 0.0003 * abs(a), (s * 0.35, 1, -0.33), 0.0066, bow=0.022))
    A('tail', U(*Tl, k=0.003), 720, 128, 'tail', lambda p, n: 'cape' if p[2] < -0.62 + 0.25 * abs(p[0]) else 'top', 0.0070, smooth=18, tone=lambda p, n: 0.84 + 0.20 * ramp(-p[2], 0.25, 0.60))
    Ts = [feather(r + np.array([math.sin(math.radians(a)) * 0.04, 0.030, 0.02]), r + np.array([math.sin(math.radians(a)) * 0.20, -0.050, -0.30 + 0.0012 * abs(a)]), 0.060, (0, 1, -0.3), 0.0070, bow=0.018) for a in (-50, -17, 17, 50)]
    A('tailCoat', U(*Ts, k=0.003), 260, 48, 'tail', 'top', 0.0070, smooth=18)
    # ── The wings: an arm in down, its hand a claw; ten feathers from the hand, nine from the arm, two rows of cover over them ──
    R, E, H = np.array([0.150, 1.090, 0.060]), np.array([0.400, 1.115, 0.150]), np.array([0.660, 1.160, 0.090])
    arm = U(chain([(*R, 0.062), (*((R + E) / 2), 0.052), (*E, 0.044), (*((E + H) / 2 + (0, 0, 0.012)), 0.043), (*H, 0.030), (0.740, 1.170, 0.055, 0.018)], k=0.02), k=0.02)
    A('wingArm', arm, 430, 64, lambda p: mix(bone('body'), bone('wingR'), smooth01(ramp(p[0], 0.11, 0.21))), lambda p, n: 'skin' if p[0] < 0.265 + 0.012 * math.sin(p[2] * 160) else 'top', 0.0070, mirror=True, smooth=16, plane=0.05)
    on = lambda s: R + (E - R) * min(1, s * 2) if s < 0.5 else E + (H - E) * (s * 2 - 1)
    G, NP, NS = [], 9, 8
    for i in range(NP):
        k = i / (NP - 1); a = math.radians(-8 - 74 * k); L = 0.560 - 0.10 * k - 0.10 * (1 - k) ** 4; b_ = H + (0.045 - 0.05 * k, 0, 0) + np.array([math.cos(a), 0.030 - 0.10 * k, math.sin(a)]) * L
        G.append(feather(H + (0.045 - 0.075 * k, 0.004, -0.004), b_, 0.043, (0.22 * math.sin(a), 1, -0.22), 0.0060, bow=0.016))
    A('primary', U(*G, k=0.002), 1150, 140, 'wingR', lambda p, n: 'cape' if math.hypot(p[0] - H[0], p[2] - H[2]) > 0.300 else 'wing', 0.0068, mirror=True, smooth=18, tone=lambda p, n: 0.86 + 0.18 * ramp(math.hypot(p[0] - H[0], p[2] - H[2]), 0.05, 0.28))
    G = []
    for i in range(NS):
        k = i / (NS - 1); a_ = on(0.88 - 0.74 * k); G.append(feather(a_ + (0, 0.002 + 0.003 * (i % 2), -0.02), a_ + (0.050 - 0.075 * k, -0.045, -0.400 + 0.035 * k), 0.046, (0.24, 1, -0.10), 0.0060, bow=0.018))
    A('secondary', U(*G, k=0.002), 760, 95, 'wingR', lambda p, n: 'cape' if p[2] < -0.215 else 'wing', 0.0068, mirror=True, smooth=18, tone=lambda p, n: 0.84 + 0.20 * ramp(-p[2], -0.05, 0.20))
    G = []
    for side in (1, -1):
        for i in range(11):
            k = i / 10; a_ = on(0.98 - 0.82 * k) if k > 0.18 else H + (0.05 * (1 - k * 5), 0, 0); d = np.array([0.150 * (1 - k) ** 2, -0.012, -0.205 + 0.055 * (1 - k)]); G.append(feather(a_ + (0, side * 0.030, 0.0), a_ + (0, side * 0.020, 0) + d, 0.037, (0.12, side, -0.10 * side), 0.0066, bow=0.010))
    A('covert', U(*G, k=0.003), 900, 100, 'wingR', 'top', 0.0072, mirror=True, smooth=18, tone=lambda p, n: 0.88 + 0.16 * ramp(-p[2], -0.10, 0.10))
    sh_ = U(b, arm, k=0.02); rows = [((x, 1.085, 0.055), [(0.15, 1, o)], (1, -0.12, o * 0.25)) for x in (0.115, 0.170) for o in (-0.95, -0.35, 0.35, 0.95)]
    A('shoulder', coat_rows(sh_, rows, 0.034, 0.013, 0.080, 0.012), 240, 48, lambda p: mix(bone('body'), bone('wingR'), 0.45), 'trim', 0.0062, mirror=True, smooth=18)
    A('thumb', lock((0.730, 1.172, 0.062), (0.785, 1.196, 0.090), (0.835, 1.176, 0.120), 0.0185, 0.0175, (0, 1, 0), end=0.06), 40, 10, 'wingR', 'dark', 0.0048, mirror=True, smooth=26)
    # ── Her head: a stern woman's face, feathers for hair ──
    k, c0, to = HARPY_HEAD; M = Matrix.Translation(Vector(to)) @ Matrix.Rotation(math.radians(-6), 4, 'X') @ Matrix.Translation(Vector(-c0 * k)); I = (M @ Matrix.Scale(k, 4)).inverted(); I3 = I.to_3x3()
    G_ = Figure(char); base, skull, _ = human_head(G_, jaw=0.88, nose=1.06, brow=[(x, y - 0.004 + 0.10 * (x - 0.05)) for x, y in BROW_FEM], lip=LIP_FEM, fem=True, ears=False, iris=(0.86, 0.40, 0.03), tris=1300)
    low_ = dict(head=(200, 60), eye=18, iris=12, pupil=8, glint=3, lash=8, brow=8, mouth=10, lid=0)
    for q in G_.pieces:
        if q['name'] == 'lid': continue                                   # (no lids on a beast's bones)
        r_, t_ = q['role'], q['tone']; back = lambda p: tuple(I @ Vector(tuple(p))); nb = lambda n: tuple((I3 @ Vector(tuple(n))).normalized())
        f_ = where(q['f'], lambda P: 0.825 + 0.5 * np.maximum(P[:, 2], 0) - P[:, 1], k=0.02) if q['name'] == 'head' else q['f']          # (his neck ends inside hers)
        A(q['name'], placed(f_, M, k), q['tris'], low_[q['name']], (lambda p: mix(bone('neck'), bone('head'), smooth01(ramp(back(p)[1], 0.80, 0.865)))) if q['name'] == 'head' else 'head',
          (lambda p, n, r_=r_: {'blush': 'skin'}.get(r_(back(p), nb(n)), r_(back(p), nb(n)))) if callable(r_) else {'brow': 'cape', 'mouth': 'blush'}.get(r_, r_), q['h'] * k * 1.05, col=q['col'], mirror=q['mirror'], smooth=q['smooth'], mat=q['mat'], tone=(lambda p, n, t_=t_: t_(back(p), nb(n))) if t_ else None)
    A('ear', placed(cut(lock((0.092, 0.945, -0.020), (0.128, 0.972, -0.038), (0.160, 1.045, -0.070), 0.026, 0.012, (1, 0, 0.7), end=0.05), lock((0.100, 0.950, -0.008), (0.132, 0.976, -0.024), (0.152, 1.022, -0.050), 0.013, 0.008, (1, 0, 0.7), end=0.05), k=0.002), M, k), 90, 18, 'head', 'skin', 0.0050, mirror=True, smooth=24)
    cap_ = where(ball((0, 1.030, -0.030), (0.112, 0.112, 0.118)), lambda P: 0.985 + 0.62 * np.maximum(P[:, 2] + 0.02, 0) - P[:, 1], k=0.01)
    H_ = [cap_]
    # Rows from the brow back: the front ones stand, the next sweep over the crown, the last fall to the shoulders.
    for (x, y, z), (bx, by, bz), L, w in [((x, 1.095 - 0.9 * abs(x) ** 1.4, 0.060 - 1.4 * x * x), (x * 2.0, 1.0, -0.34), 0.150 - 0.55 * abs(x), 0.034) for x in (-0.082, -0.042, 0.0, 0.042, 0.082)] + \
            [((x, 1.115 - 1.1 * abs(x) ** 1.4, 0.010), (x * 2.2, 0.62, -0.80), 0.205 - 0.5 * abs(x), 0.036) for x in (-0.090, -0.032, 0.032, 0.090)] + [((x, 1.095 - 1.1 * abs(x) ** 1.4, -0.050), (x * 2.6, 0.16, -1.0), 0.215 - 0.4 * abs(x), 0.038) for x in (-0.094, -0.048, 0.0, 0.048, 0.094)] + \
            [((x, 1.035, -0.105), (x * 3.0, -0.42, -0.86), 0.215, 0.038) for x in (-0.080, -0.028, 0.028, 0.080)] + [((x, 0.975, -0.100), (x * 2.4, -1.0, -0.62), 0.215, 0.036) for x in (-0.075, 0.0, 0.075)] + [((q * 0.098, 1.005, 0.004), (q * 0.62, -0.42 - 0.2 * j, -0.60 + 0.24 * j), 0.120, 0.028) for q in (1, -1) for j in (0, 1)]:
        a = np.array([x, y, z]); d = unit_((bx, by, bz)); m = a + d * L * 0.5 + np.array([0, 0.022, 0.0]); H_.append(lock(tuple(a - d * 0.03), tuple(m), tuple(a + d * L + (0, -0.006, 0)), w, 0.015, tuple(unit_((x * 4, 1.0, 0.35)) if by > -0.3 else (x * 3, 0.2, -1.0)), end=0.06))
    A('crest', placed(U(*H_, k=0.006), M, k), 1150, 170, 'head', lambda p, n: 'cape' if back_len(I, p) > 0.215 else 'hair', 0.0072, smooth=16, tone=lambda p, n: 0.92 + 0.14 * ramp(n[1], -0.2, 0.8))
    return F
def back_len(I, p): q = I @ Vector(tuple(p)); return math.sqrt(q.x ** 2 + (q.y - 1.0) ** 2 + (q.z + 0.02) ** 2)
creature('enemy:harpy', 'invaders.py', harpy_figure, 10000)

# ─── The Elder Dragon: older than the peaks, armoured from the brow to the club of its tail ────────
def back_plates(sp, f, at, wide, long_, thick=0.034, lift=0.030):
    """Overlapping saddle plates down a back: each a curved shield, its hind edge standing proud of the next."""
    out = []
    for i, s in enumerate(at):
        j = int(np.abs(sp.s - s).argmin()); up, t, a = -sp.b[j], sp.t[j], sp.a[j]; w, L = wide(i), long_(i)
        p = np.array(touch(f, tuple(sp.c[j] + up * sp.r[j] * 3.0), tuple(-up), 2.0, quiet=True)); v = unit_(t * math.cos(0.30) + up * math.sin(0.30))
        out.append(plate([(-0.62 * w, -0.55 * L), (0.62 * w, -0.55 * L), (w, 0.05 * L), (0.78 * w, 0.46 * L), (0.26 * w, 0.40 * L), (0, 0.62 * L), (-0.26 * w, 0.40 * L), (-0.78 * w, 0.46 * L), (-w, 0.05 * L)], p + up * lift * 0.35, a, v, thick * 0.5, 0.010,
                         dish=lambda uv, w=w, c=sp.r[j], q=1.0 if np.cross(a, v) @ up > 0 else -1.0: -q * (0.42 * uv[:, 0] ** 2 / max(c, 0.10) + 0.10 * np.abs(uv[:, 0]))))
    return U(*out)
def elder_figure(char):
    F = Figure(char); A = maker(F); sp, f, w = dragon_body(A)
    # Heavier than the young ones: a deep chest, a thick neck.
    f = U(f, ball((0, 0.770, 0.300), (0.365, 0.385, 0.340)), cone((0, 1.050, 0.520), (0, 1.300, 0.690), 0.225, 0.172), ball((0, 0.760, -0.080), (0.372, 0.345, 0.420)), k=0.07)
    young = w
    def w(p):
        """The young ones' weights, but let out over a thicker neck: none of its skin may leap a joint."""
        x, y, z = p
        if z < -0.10: return young(p)
        u = (y - 1.0) * 0.72 + (z - 0.52) * 0.69; lo = mix(bone('body'), bone('neck'), smooth01(ramp(u, -0.16, 0.10)) * smooth01(ramp(y, 0.76, 1.02)))
        return mix(lo, bone('neck2'), smooth01(ramp(u, 0.12, 0.27))) if u < 0.29 else mix(bone('neck2'), bone('head'), smooth01(ramp(u, 0.31, 0.44)))
    for L in ([((1.2, 0.880, 0.080), (-1, 0, 0)), ((1.2, 0.800, -0.060), (-1, 0, 0)), ((1.2, 0.770, -0.180), (-1, 0, 0))], [((-1.2, 0.900, -0.020), (1, 0, 0)), ((-1.2, 0.760, -0.120), (1, 0, 0))], [((1.2, 1.020, 0.520), (-1, 0, 0)), ((1.2, 1.100, 0.440), (-1, 0, 0))]): f = cut(f, cracks(f, [L], 0.017, 0.0), k=0.008)          # old scars
    A('trunk', f, 2400, 560, w, 'top', 0.0124, smooth=15, plane=0.100, tone=lambda p, n: 0.82 + 0.22 * ramp(p[1], 0.45, 1.05))
    g = sp.belly(0.60, 0.05, 2.75, 0.06); step = 0.128
    A('belly', where(shell(sp.plates(f, step, 0.0080, 0.0118), -0.020, 0.0), g, k=0.004), 1150, 270, w, 'trim', 0.0104, smooth=15, tone=tone_plates(sp, step)); LOW[char]['belly'] = 'inlay'; F.pieces[-1]['inlay'] = ('trunk', g)
    s1 = sp.s[-1]; n = 19; at = np.linspace(0.075, s1 - 0.44, n)
    wide = lambda i: 0.118 + 0.125 * math.sin(math.pi * min(1.0, (i + 1.2) / 13.5)) if i < 12 else max(0.062, 0.196 - 0.022 * (i - 11)); long_ = lambda i: 0.205 if i < 13 else 0.205 - 0.013 * (i - 12)
    A('armour', back_plates(sp, f, at, wide, long_), 1500, 330, w, 'cape', 0.0104, smooth=17, tone=lambda p, n: 0.84 + 0.28 * max(0.0, n[1]) + 0.10 * abs(math.sin(p[0] * 60)) * 0)
    dragon_legs(A, claw='metal'); 
    LEG = (0.86, 0.70, 0.52, 0.34, 0.16, 0.07)
    A('elbow', U(spike((0.420, 0.470, 0.280), (0.520, 0.560, 0.150), 0.048), spike((0.415, 0.385, 0.270), (0.490, 0.420, 0.150), 0.036), spike((0.400, 0.480, -0.440), (0.470, 0.570, -0.590), 0.044)), 150, 32, w_dleg('body', 'legFR', 'shinFR', 'footFR', LEG), 'metal', 0.0076, mirror=True, smooth=20)
    F.pieces[-1]['w'] = lambda p: bone('shinFR') if p[2] > 0 else bone('shinBR')
    # ── The head: the dragons' own, under a brow of bone, six horns (one broken off), a beard of spikes ──
    sk = dragon_head(A, beard=False, horns='', teeth=6, front=0.0)
    brow = U(*[plate([(0.000, -0.012), (0.030, 0.034), (0.085, 0.046), (0.150, 0.020), (0.165, -0.010), (0.110, -0.004), (0.050, -0.012)], (q * 0.022, 1.505, 1.085), (q * 0.80, 0.10, -0.60), (0, 0.86, 0.50), 0.024, 0.008) for q in (1, -1)], k=0.004)
    A('browPlate', brow, 220, 52, 'head', 'bottom', 0.0080, smooth=17, plane=0.05)
    rings = lambda P: 0.0042 * np.sin(P[:, 2] * 62 + P[:, 1] * 40)
    H1 = [(0.088, 1.520, 0.850, 0.066), (0.150, 1.640, 0.720, 0.062), (0.205, 1.775, 0.575, 0.050), (0.215, 1.915, 0.420, 0.034), (0.190, 2.030, 0.275, 0.006)]
    horn = lambda P, q=1: bent(chain([(q * x, y, z, r) for x, y, z, r in P], k=0.014), rings, 0.006)
    stump = U(horn(H1[:3] + [(0.214, 1.838, 0.505, 0.046)], -1)); stump = where(stump, lambda P: (P[:, 1] - 1.815) * 0.85 - (P[:, 2] - 0.53) * 0.5 + 0.018 * np.sin(P[:, 0] * 160) * np.sin(P[:, 2] * 130))
    A('horn', U(horn(H1), stump), 640, 120, 'head', 'metal', 0.0092, smooth=17, plane=0.06)
    A('hornB', U(*[lock(a, b, c, r, r * 0.9, (0, 0.5, 1), end=0.05) for a, b, c, r in (((0.130, 1.475, 0.840), (0.230, 1.530, 0.720), (0.330, 1.640, 0.560), 0.052), ((0.148, 1.410, 0.840), (0.245, 1.430, 0.750), (0.370, 1.470, 0.610), 0.048), ((0.140, 1.340, 0.850), (0.215, 1.325, 0.790), (0.315, 1.320, 0.680), 0.042), ((0.118, 1.290, 0.900), (0.170, 1.255, 0.860), (0.235, 1.215, 0.790), 0.034))]), 240, 52, 'head', 'metal', 0.0076, mirror=True, smooth=20)
    A('noseHorn', U(spike((0, 1.462, 1.350), (0, 1.555, 1.325), 0.034), *[spike((0, 1.455 + 0.018 * i, 1.250 - 0.075 * i), (0, 1.545 + 0.022 * i, 1.215 - 0.080 * i), 0.026) for i in range(2)]), 80, 20, 'head', 'metal', 0.0066, smooth=20)
    A('beardSpike', U(*[lock((x, 1.275, z), (x * 1.15, 1.225, z - 0.004), (x * 1.2, 1.275 - L, z - 0.045), 0.032, 0.028, (0, 0.2, 1), end=0.06) for x, z, L in ((0.0, 1.395, 0.135), (0.052, 1.365, 0.105), (-0.052, 1.365, 0.105), (0.074, 1.270, 0.095), (-0.074, 1.270, 0.095), (0.0, 1.250, 0.120), (0.080, 1.165, 0.085), (-0.080, 1.165, 0.085))]), 230, 56, 'jaw', 'metal', 0.0064, smooth=20)
    # ── The tail's club ──
    c = np.array([0, 0.795, -2.250]); A('club', even(boulder(tuple(c), (0.120, 0.112, 0.190), 7, 16, None, 0.84)), 260, 60, 'tail3', 'cape', 0.0100, smooth=14)
    dirs = [unit_(v) for v in ((1, 0.15, 0.5), (-1, 0.15, 0.5), (1, 0.25, -0.35), (-1, 0.25, -0.35), (0.25, 1, 0.35), (-0.2, 1, -0.45), (0.45, -0.8, 0.2), (-0.45, -0.8, -0.2), (0, 0.15, -1), (0.62, 0.45, -1.0), (-0.62, 0.45, -1.0))]
    A('clubSpike', U(*[spike(c + d * np.array([0.10, 0.092, 0.150]), c + d * np.array([0.10, 0.092, 0.150]) + d * 0.150, 0.042) for d in dirs]), 420, 92, 'tail3', 'metal', 0.0078, smooth=20)
    # ── The wings: charred fingers, torn between them, embers in the skin ──
    y = lambda x, z: 1.165 + 0.42 * (x - 0.26) + 0.12 * z; P = lambda x, z: (x, y(x, z), z)
    R_, E_, W_, tips, last, body = P(0.240, 0.020), P(0.720, 0.135), P(1.180, 0.015), [P(1.900, -0.330), P(1.740, -0.900), P(1.330, -1.200)], P(0.790, -1.140), P(0.235, -0.640)
    dragon_wings(A, R_, E_, W_, tips, last, body, r=0.041, h=0.0103, thumb=0.24)
    sk_ = next(q for q in F.pieces if q['name'] == 'skinW'); g_ = np.random.RandomState(9)
    rips = []
    for a, b in ((tips[0], tips[1]), (tips[1], tips[2]), (tips[2], last), (last, body), (tips[1], tips[2]), (last, body)):
        k = g_.uniform(0.32, 0.68); m = np.array(a) * (1 - k) + np.array(b) * k; to = np.array(W_) if b is not body else np.array(E_); d = unit_(to - m); s_ = unit_(np.cross(d, (0, 1, 0))); L = g_.uniform(0.38, 0.50)
        rips.append(plate([(-0.075, 0), (0.060, 0), (0.030, L * 0.62), (0.012, L), (-0.022, L * 0.70)], m - d * 0.02, s_, d, 0.10, 0.004))
    sk_['f'] = cut(sk_['f'], *rips, k=0.003)
    arm_ = next(q for q in F.pieces if q['name'] == 'wingArm'); arm_['role'] = lambda p, n: 'cape' if math.hypot(p[0] - W_[0], p[2] - W_[2]) > 0.13 and (p[2] < -0.12 or p[0] > W_[0]) else 'top'
    V = [chain([(*(np.array(W_) + (np.array(q) - np.array(W_)) * k + (np.array(o) - np.array(q)) * j * k + (0, 0.013, 0)), r) for k, j, r in ((0.30, 0.30, 0.010), (0.48, 0.42, 0.013), (0.60, 0.36, 0.012), (0.74, 0.46, 0.006))], k=0.004) for q, o in ((tips[0], tips[1]), (tips[1], tips[2]), (tips[2], last))]
    A('wingVein', U(*V), 210, 48, 'wingR', 'glow', 0.0074, mirror=True, smooth=26, mat='glow')
    # ── The fire inside: through the breastbone, over the shoulders, down the forelegs ──
    L = [[((q * x, y_, 1.60), (0, 0, -1)) for x, y_ in l] for q in (1, -1) for l in (((0.120, 0.640), (0.165, 0.690), (0.205, 0.690), (0.250, 0.745)), ((0.165, 0.690), (0.160, 0.750), (0.185, 0.800)), ((0.165, 0.690), (0.190, 0.630)))]
    A('vein', cracks(U(f, sp.plates(f, step, 0.0080, 0.0118)), L, 0.0155, 0.0), 420, 116, w, 'glow', 0.0080, smooth=26, mat='glow')
    leg = ball((0.330, 0.680, 0.340), (0.178, 0.225, 0.210)); L = [[((0.90, y_, z), (-1, 0, 0)) for y_, z in l] for l in (((0.820, 0.330), (0.760, 0.370), (0.700, 0.330), (0.630, 0.365), (0.560, 0.350)), ((0.760, 0.370), (0.775, 0.440)), ((0.700, 0.330), (0.690, 0.265)))]
    A('veinLeg', cracks(leg, L, 0.0145, 0.0), 190, 48, w_dleg('body', 'legFR', 'shinFR', 'footFR', LEG), 'glow', 0.0078, mirror=True, smooth=26, mat='glow')
    return F
creature('enemy:elderDragon', 'invaders.py', elder_figure, 15000)

# ─── The Leviathan: a crocodile of the deep, no arms for a trident but two webbed claws ────────────
def webbed_hand(k=1.0):
    """The right hand as it hangs from a serpent's wrist (0.235, 0.535, 0.004): (the hand, its webs, its claws)."""
    w = np.array([0.236, 0.535, 0.006]); L = lambda a, r, out=0.0: w + np.array([out, -math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r]) * k
    H, C = [cone(L(0, 0.0), L(0, 0.040), 0.046 * k, 0.050 * k), ball(L(0, 0.062), (0.034 * k, 0.050 * k, 0.056 * k))], []
    tips = [(-38, 0.150, 0.006), (-12, 0.178, 0.012), (14, 0.176, 0.012), (40, 0.150, 0.004)]
    for a, r, o in tips:
        H.append(chain([(*L(a * 0.7, 0.060), 0.022 * k), (*L(a * 0.9, r * 0.66, o + 0.012), 0.020 * k), (*L(a, r, o - 0.004), 0.014 * k)], k=0.004)); C.append(lock(tuple(L(a, r - 0.006, o - 0.004)), tuple(L(a, r + 0.026, o - 0.006)), tuple(L(a, r + 0.050, o - 0.034)), 0.0125 * k, 0.0115 * k, (1, 0, 0), end=0.06))
    th = [L(62, 0.035, -0.012), L(70, 0.082, -0.030), L(56, 0.118, -0.050)]; H.append(chain([(*th[0], 0.022 * k), (*th[1], 0.020 * k), (*th[2], 0.014 * k)], k=0.004))
    C.append(lock(tuple(th[2]), tuple(th[2] + (-0.010, -0.020, 0.006)), tuple(th[2] + (-0.034, -0.038, 0.000)), 0.0125 * k, 0.0115 * k, (0, 0, 1), end=0.06))
    W = web(tuple(L(0, 0.052, 0.004)), [L(a, r * 0.86, o + 0.004) for a, r, o in tips], 0.0052, 0, 0.20)
    return U(*H, k=0.010), W, U(*C)
def rayed_fin(A, name, feet, tips, w, low_, tris, t=0.0056, ray=0.0125, dip=0.26, mirror=False, h=0.0062, skin='cape', bone_='bottom'):
    """A fin of torn skin on rays of their own colour."""
    A(name, web([tuple(q) for q in feet], tips, t, 0, dip), tris, low_, w, skin, h, mirror=mirror, smooth=22, tone=lambda p, n: 0.92 + 0.14 * math.sin(p[1] * 47 + p[2] * 31 + p[0] * 23))
    A(name + 'Ray', U(*[cone(np.array(a, float), np.array(b, float) + unit_(np.array(b, float) - np.array(a, float)) * 0.030, ray, ray * 0.24) for a, b in zip(feet, tips)]), int(tris * 0.7), int(low_ * 0.9), w, bone_, h, mirror=mirror, smooth=24)
def leviathan_figure(char):
    F = Figure(char); A0 = maker(F); A = big_head(A0)
    t = serp_body(A, char, 1.30, 1.24, tail_tip=(0, 0.080, -1.13), plates=1.21)
    up = U(ball((0.226, 0.768, 0.0), (0.100, 0.088, 0.096)), cone((0.236, 0.745, 0), (0.240, 0.635, 0), 0.080, 0.060), ball((0.250, 0.700, 0.014), (0.060, 0.066, 0.066)), k=0.03)
    A('arm', U(up, cone((0.240, 0.640, 0), (0.236, 0.535, 0.004), 0.068, 0.050), k=0.02), 560, 120, w_sarm, 'top', 0.0056, mirror=True, smooth=15, plane=0.048)
    hd, wb, cl = webbed_hand(1.16)
    A('hand', hd, 480, 104, 'handR', 'top', 0.0044, mirror=True, smooth=16); A('handWeb', wb, 90, 22, 'handR', 'trim', 0.0046, mirror=True, smooth=22); A('nail', cl, 90, 24, 'handR', 'dark', 0.0034, mirror=True, smooth=26)
    # ── The head: long, flat, all teeth ──
    neck = chain([(0, 0.795, 0.004, 0.100), (0, 0.905, -0.004, 0.108), (0, 1.030, -0.004, 0.112)], k=0.02)
    sk = U(ball((0, 1.122, 0.030), (0.132, 0.100, 0.138)), block((0, 1.098, 0.245), (0.082, 0.040, 0.165), 0.030, taper=(0.82, 0.96)), ball((0, 1.112, 0.392), (0.066, 0.034, 0.040)), k=0.045)
    for q in (1, -1): sk = U(sk, chain([(q * 0.034, 1.150, 0.215, 0.018), (q * 0.078, 1.186, 0.130, 0.026), (q * 0.112, 1.176, 0.030, 0.024)], k=0.01), ball((q * 0.036, 1.146, 0.398), (0.022, 0.016, 0.024)), k=0.016)
    sk = where(sk, lambda P: np.where(P[:, 2] > 0.10, 1.066 + 0.006 * np.sin((P[:, 2] - 0.1) * 40) - P[:, 1], -1.0), k=0.008); sk = cut(sk, *[ball((q * 0.038, 1.152, 0.418), (0.0100, 0.0085, 0.016)) for q in (1, -1)], k=0.003)
    jw = U(block((0, 1.022, 0.215), (0.084, 0.030, 0.195), 0.024, taper=(0.98, 1.0)), ball((0, 1.030, 0.050), (0.124, 0.060, 0.110)), k=0.035)
    role = lambda p, n: 'trim' if p[1] < 0.990 and p[2] > 0.045 and abs(p[0]) < 0.10 else 'bottom' if n[2] < -0.55 else 'top'
    A('head', U(neck, sk, k=0.045), 1500, (420, 40), w_neck, role, 0.0062, smooth=15, plane=0.050)
    A('jaw', where(jw, lambda P: P[:, 1] - 1.052, k=0.006), 420, 96, 'head', lambda p, n: 'trim', 0.0062, smooth=15, plane=0.045)
    A('gum', block((0, 1.056, 0.215), (0.074, 0.014, 0.178), 0.007), 60, 16, 'head', 'fixed', 0.0060, col=GUM, smooth=26)
    X = lambda z: 0.084 - 0.055 * max(0.0, z - 0.10) - 0.008
    T = [lock((X(z), 1.076, z), (X(z) + 0.005, 1.050, z + 0.002), (X(z) + 0.001, 1.076 - L, z), 0.0120, 0.0110, (0, 0, 1), end=0.06) for z, L in ((0.385, 0.066), (0.340, 0.042), (0.295, 0.058), (0.245, 0.040), (0.195, 0.050), (0.145, 0.034))]
    T += [lock((X(z) - 0.002, 1.040, z), (X(z) + 0.007, 1.064, z), (X(z) + 0.003, 1.040 + L, z), 0.0110, 0.0100, (0, 0, 1), end=0.06) for z, L in ((0.362, 0.052), (0.268, 0.044), (0.170, 0.036))] + [lock((0.028, 1.074, 0.428), (0.028, 1.052, 0.434), (0.027, 1.026, 0.428), 0.0095, 0.0085, (0, 0, 1), end=0.06)]
    A('fang', U(*T), 190, 48, 'head', 'fixed', 0.0036, col=TOOTH, mirror=True, smooth=26)
    A('tusk', lock((0.040, 1.004, 0.350), (0.046, 0.952, 0.366), (0.044, 0.880, 0.345), 0.0165, 0.0145, (0, 0, 1), end=0.05), 40, 10, 'head', 'trim', 0.0042, mirror=True, smooth=24)
    slit_eye(A, sk, 0.086, 1.152, (0.66, 0.24, 0.72), 1.30, 14, 'eyeGlow', 'glow', pupil=False)
    A('horn', lock((0, 1.180, 0.150), (0, 1.260, 0.120), (0, 1.345, 0.150), 0.028, 0.024, (0, 0.3, 1), end=0.05), 50, 12, 'head', 'bottom', 0.0046, smooth=20)
    an = [chain([(0.070, 1.200, 0.010, 0.030), (0.112, 1.300, -0.040, 0.027), (0.146, 1.390, -0.085, 0.019), (0.138, 1.500, -0.105, 0.004)], k=0.008), chain([(0.128, 1.340, -0.060, 0.020), (0.190, 1.400, -0.075, 0.015), (0.206, 1.470, -0.090, 0.004)], k=0.006), chain([(0.100, 1.272, -0.026, 0.019), (0.082, 1.340, -0.020, 0.014), (0.086, 1.405, -0.030, 0.004)], k=0.006)]
    A('antler', U(*an, k=0.006), 300, 64, 'head', 'cape', 0.0056, mirror=True, smooth=19)
    r = np.array([0.118, 1.085, -0.010]); d = [(0.070, 0.165, -0.070), (0.145, 0.110, -0.095), (0.170, 0.020, -0.090), (0.145, -0.070, -0.070), (0.085, -0.140, -0.040)]
    rayed_fin(A, 'ruff', [r + np.array(q) * 0.10 for q in d], [r + np.array(q) for q in d], 'head', 72, 330, mirror=True)
    # ── The sail, from the crown to the root of the tail, and on along the tail ──
    B = [((0, 1.190, -0.060), (0, 1.300, -0.215), 'head'), ((0, 1.090, -0.095), (0, 1.170, -0.315), 'head'), ((0, 0.980, -0.100), (0, 1.030, -0.345), 'head')]
    rayed_fin(A, 'mane', [a for a, _, _ in B], [b for _, b, _ in B], 'head', 40, 220)
    B = [((0, 0.905, -0.105), (0, 0.955, -0.345)), ((0, 0.810, -0.140), (0, 0.820, -0.385)), ((0, 0.700, -0.140), (0, 0.690, -0.375)), ((0, 0.590, -0.125), (0, 0.560, -0.340)), ((0, 0.480, -0.120), (0, 0.440, -0.300)), ((0, 0.375, -0.140), (0, 0.350, -0.285))]
    rayed_fin(A, 'sail', [a for a, _ in B], [b for _, b in B], w_serp, 84, 420)
    B = [((0, 0.255 - 0.10 * k, -0.225 - 0.60 * k), (0, 0.375 - 0.135 * k, -0.330 - 0.62 * k)) for k in (0, 0.25, 0.5, 0.75, 1.0)]
    rayed_fin(A, 'keel', [a for a, _ in B], [b for _, b in B], lambda p: w_serp((p[0], min(p[1], 0.2), p[2])), 60, 260)
    c = np.array([0, 0.082, -1.03]); T = [c + np.array(q) for q in ((0.060, 0.200, -0.250), (0.190, 0.140, -0.330), (0.270, 0.045, -0.300), (0.230, -0.040, -0.190))]
    rayed_fin(A, 'fluke', [c + (0.006 * i, 0, 0) for i in range(4)], T, 'tail3', 56, 260, mirror=True)
    f_ = [(0.292, 0.655, -0.030), (0.286, 0.605, -0.034), (0.276, 0.556, -0.030)]; rayed_fin(A, 'armFin', f_, [(0.385, 0.735, -0.110), (0.400, 0.640, -0.125), (0.360, 0.560, -0.105)], 'foreR', 26, 120, ray=0.0100, mirror=True)
    # ── What years in the deep left on it ──
    g = np.random.RandomState(4); B = []
    for i in range(8):
        a, b = g.uniform(0.1, 1.1), g.uniform(-1.1, 1.1); d = unit_((math.cos(b) * math.sin(a) + 0.25, math.cos(a) + 0.15, math.sin(b))); q = np.array(touch(up, tuple(np.array([0.226, 0.768, 0]) + d * 0.3), tuple(-d), 0.4)); r_ = g.uniform(0.016, 0.026)
        B.append(cut(cone(q - d * 0.006, q + d * r_ * 1.0, r_ * 1.15, r_ * 0.80), ball(q + d * r_ * 1.7, r_ * 0.78), k=0.002))
    A('barnacle', U(*B), 330, 72, 'armR', 'gold', 0.0044, mirror=True, smooth=22)
    return F
creature('enemy:leviathan', 'invaders.py', leviathan_figure, 15000); HELD_FINE.pop('enemy:leviathan', None)

# ─── The gargoyle: a cathedral's stone, two great wings standing behind it ───────────────────────────
def gargoyle_figure(char):
    F = Figure(char); A = maker(F); t = golem_body(A, 3)
    sk = U(even(boulder((0, 1.105, 0.030), (0.142, 0.125, 0.140), 93, 12, None, 0.86)), block((0, 1.030, 0.095), (0.100, 0.044, 0.090), 0.026, taper=(0.92, 0.95)), k=0.020)
    for q in (1, -1): sk = U(sk, ball((q * 0.056, 1.152, 0.146), (0.066, 0.024, 0.040), rot=(14, 0, 16 * q)), k=0.012)
    sk = cut(U(sk, ball((0, 1.092, 0.176), (0.034, 0.026, 0.026)), k=0.012), block((0, 1.042, 0.200), (0.052, 0.0070, 0.040), 0.003), k=0.003)
    A('head', sk, 700, 160, 'head', 'top', 0.0064, smooth=14)
    A('fang', lock((0.058, 1.030, 0.180), (0.061, 1.060, 0.194), (0.057, 1.100, 0.188), 0.0155, 0.0145, (0, 0, 1), end=0.08), 30, 8, 'head', 'gold', 0.0036, mirror=True, smooth=26)
    A('horn', chain([(0.100, 1.150, -0.005, 0.046), (0.182, 1.176, -0.005, 0.040), (0.225, 1.245, 0.005, 0.027), (0.212, 1.335, 0.022, 0.005)], k=0.012), 210, 44, 'head', 'bottom', 0.0064, mirror=True, smooth=17, plane=0.05)
    golem_eyes(A, sk, 0.056, 1.112, 0.034, 0.014, 14, 0.004)
    A('slab', U(boulder((0.420, 1.010, 0.0), (0.178, 0.054, 0.165), 97, 12, (0, 0, 8)), spike((0.350, 1.030, -0.05), (0.330, 1.170, -0.075), 0.040), spike((0.470, 1.040, 0.03), (0.490, 1.120, 0.040), 0.028), spike((0.300, 1.030, 0.06), (0.285, 1.105, 0.075), 0.026), k=0.004), 420, 92, w_pad, 'bottom', 0.0074, mirror=True, smooth=16)
    # ── The gem in its carved ring, light in the cracks round it ──
    z = touch(t, (0, 0.745, 1.0), (0, 0, -1), 1.0)[2]
    A('coreRim', hoop((0, 0.745, z - 0.006), (0, 0.05, 1), (0.128, 0.156), 0.034, 1.2), 300, 76, 'torso', 'bottom', 0.0074, smooth=14, plane=0.05)
    A('core', ball((0, 0.745, z - 0.012), (0.112, 0.140, 0.058)), 120, 34, 'torso', 'glow', 0.0078, smooth=10, plane=0.055, mat='glow')
    L = [[((x, y_, 1.0), (0, 0, -1)) for x, y_ in l] for l in (((-0.030, 0.965), (-0.060, 1.000), (-0.075, 0.990)), ((0.165, 0.860), (0.205, 0.890), (0.240, 0.905)), ((0.190, 0.730), (0.235, 0.735), (0.265, 0.725)), ((-0.190, 0.735), (-0.235, 0.725), (-0.260, 0.735)), ((0.140, 0.590), (0.175, 0.625), (0.195, 0.640)), ((-0.060, 0.575), (-0.040, 0.540), (-0.030, 0.560)))]
    A('ray', cracks(t, L, 0.0135, 0.1), 170, 48, 'torso', 'glow', 0.0062, smooth=26, mat='glow')
    # ── The wings: out of the shoulder blades, up over the head, down behind the arms ──
    R, E, H = np.array([0.115, 0.880, -0.180]), np.array([0.270, 1.180, -0.300]), np.array([0.400, 1.600, -0.330]); T = [np.array(q) for q in ((0.800, 0.930, -0.440), (0.660, 0.860, -0.470), (0.500, 0.880, -0.450), (0.330, 0.900, -0.390))]
    mid = lambda q, o=0.07: (H + q) / 2 + np.array([o, 0.050, -0.035]); sw = lambda p: 'torso'
    lead = [H, mid(T[0], 0.085), T[0]]
    web_ = U(web([tuple(H)] * 4 + [tuple(E), tuple(R)], [*T, np.array([0.190, 0.800, -0.290]), np.array([0.120, 0.760, -0.200])], 0.0115, 0, 0.16), web(tuple(H), [lead[1], T[0]], 0.0115, 0, 0.0))
    tears = [plate([(-0.045, 0), (0.035, 0), (0.0, 0.16)], (T[i] + T[i + 1]) / 2 + np.array([0, -0.02, 0]), (1, 0, 0), (0.02, 1, 0.10), 0.10, 0.003) for i in range(3)]
    A('wing', cut(web_, *tears, k=0.003), 620, 116, 'torso', 'top', 0.0088, mirror=True, smooth=17, plane=0.08, tone=lambda p, n: 0.90 + 0.14 * ramp(p[1], 0.9, 1.5))
    bars = [chain([(*R, 0.050), (*((R + E) / 2 + np.array([0.02, 0, -0.02])), 0.044), (*E, 0.038), (*H, 0.032)], k=0.012), chain([(*lead[0], 0.032), (*lead[1], 0.030), (*lead[2], 0.010)], k=0.01)] + [chain([(*H, 0.026), (*mid(q, 0.03), 0.021), (*q, 0.008)], k=0.008) for q in T[1:]]
    A('wingArm', U(*bars, k=0.008), 760, 140, 'torso', 'bottom', 0.0084, mirror=True, smooth=15, plane=0.055)
    A('wingClaw', lock(tuple(H - (0, 0.02, 0)), tuple(H + (0.020, 0.090, 0.020)), tuple(H + (-0.070, 0.150, 0.080)), 0.036, 0.032, (0, 0.3, 1), end=0.06), 50, 12, 'torso', 'bottom', 0.0070, mirror=True, smooth=20)
    A('stud', U(*[even(boulder(tuple(np.array(touch(t, (0, y_, -1.0), (0, 0, 1), 1.0))), (0.036 * k, 0.040 * k, 0.034), 51 + i, 10)) for i, (y_, k) in enumerate(((0.930, 0.9), (0.850, 1.15), (0.765, 1.15), (0.680, 1.0), (0.600, 0.85)))]), 200, 50, 'torso', 'bottom', 0.0066, smooth=14)
    # ── Moss where the rain sat, old leather, claws ──
    g = np.random.RandomState(12); M = []
    for x, y_, zz, s_ in ((0.155, 0.960, -1, 0.050), (-0.190, 0.945, -1, 0.040), (-0.150, 0.690, -1, 0.042), (0.130, 0.560, -1, 0.045), (-0.215, 0.905, 1, 0.034)):
        M += [ball(touch(t, (x + g.uniform(-1, 1) * s_, y_ + g.uniform(-1, 1) * s_ * 0.7, zz), (0, 0, -zz), 1.0, quiet=True), (s_ * g.uniform(0.45, 0.75), s_ * g.uniform(0.35, 0.6), 0.012)) for _ in range(4)]
    A('moss', U(*M, k=0.006), 260, 56, 'torso', 'wing', 0.0062, smooth=18)
    A('belt', where(shell(t, -0.004, 0.024), lambda P: np.abs(P[:, 1] - 0.500) - 0.034, k=0.003), 280, 76, 'torso', 'leather', 0.0072, smooth=18, plane=0.06)
    zb = touch(t, (0, 0.47, -1.0), (0, 0, 1), 1.0)[2]
    A('cloth', plate([(-0.150, 0.05), (0.150, 0.05), (0.165, -0.150), (0.100, -0.110), (0.070, -0.185), (0.0, -0.215), (-0.055, -0.180), (-0.095, -0.115), (-0.150, -0.165)], (0, 0.465, zb - 0.026), (1, 0, 0), (0, 1, 0.10), 0.0095, 0.005, dish=lambda uv: 0.010 * np.cos(uv[:, 0] * 48) + 0.9 * uv[:, 0] ** 2), 180, 40, 'hips', 'leather', 0.0074, smooth=17)
    A('strapA', hoop((0.484, 0.690, 0.0), (0.1, 1, 0), (0.106, 0.110), 0.017, 1.9), 170, 44, 'armR', 'leather', 0.0070, mirror=True, smooth=20)
    A('claw', U(*[lock((0.200 + d, 0.040, 0.205), (0.200 + d, 0.038, 0.225), (0.200 + d, 0.006, 0.245), 0.021, 0.020, (0, 1, 0), end=0.1) for d in (-0.076, 0, 0.076)]), 66, 18, 'footR', 'metal', 0.0042, mirror=True, smooth=26)
    return F
creature('enemy:gargoyle', 'invaders.py', gargoyle_figure, 10000)

# ─── The snakes without arms: one head or two, each with a jaw that opens ───────────────────────────
def snake_head(A, o, w, jaw, eye='gold', lips=None, wide=1.0):
    """A viper's flat head over the head joint o, its lower jaw on a joint of its own. Returns the skull."""
    o = np.array(o, float); at = lambda x, y, z: tuple(o + (x, y, z))
    sk = U(ball(at(0, 0.062, 0.058), (0.150 * wide, 0.096, 0.152)), block(at(0, 0.034, 0.205), (0.098 * wide, 0.046, 0.098), 0.034, taper=(0.86, 0.95)), k=0.045)
    for q in (1, -1): sk = U(sk, ball(at(q * 0.084 * wide, 0.118, 0.128), (0.066, 0.021, 0.056), rot=(16, 0, -20 * q)), ball(at(q * 0.044, 0.060, 0.272), (0.024, 0.016, 0.024)), k=0.016)
    sk = where(sk, lambda P: np.where(P[:, 2] > o[2] + 0.03, o[1] + 0.002 + 0.10 * np.maximum(o[2] + 0.13 - P[:, 2], 0) - P[:, 1], -1.0), k=0.008)
    sk = cut(sk, *[ball(at(q * 0.040, 0.068, 0.294), (0.0095, 0.0080, 0.014)) for q in (1, -1)], k=0.003)
    jw = U(block(at(0, -0.022, 0.155), (0.080 * wide, 0.028, 0.110), 0.022, taper=(0.94, 1.0)), ball(at(0, -0.012, 0.040), (0.114 * wide, 0.042, 0.080)), k=0.03)
    lip = lambda p, n: lips and p[2] > o[2] + 0.10 and p[1] < o[1] + 0.030
    A('skull', sk, 700, (170, 30), w, lambda p, n: lips if lip(p, n) else 'bottom' if n[1] > 0.80 and p[2] < o[2] + 0.02 else 'top', 0.0056, mirror=o[0] > 0, smooth=15, plane=0.045)
    A('jaw', where(jw, lambda P: P[:, 1] - o[1] - 0.002, k=0.006), 260, 60, jaw, lambda p, n: lips if lips and p[1] > o[1] - 0.012 and abs(n[1]) < 0.7 else 'trim', 0.0056, mirror=o[0] > 0, smooth=16, plane=0.045)
    A('gum', block(at(0, 0.002, 0.160), (0.080 * wide, 0.010, 0.115), 0.006), 40, 12, w, 'fixed', 0.0056, col=GUM, mirror=o[0] > 0, smooth=26)
    A('gumJaw', block(at(0, -0.0015, 0.150), (0.066 * wide, 0.008, 0.100), 0.005), 40, 12, jaw, 'fixed', 0.0056, col=tuple(c * 0.8 for c in GUM), mirror=o[0] > 0, smooth=26)
    T = [lock(at(q * 0.050, 0.014, 0.280), at(q * 0.053, -0.026, 0.292), at(q * 0.050, -0.084, 0.276), 0.0145, 0.0130, (0, 0, 1), end=0.06) for q in (1, -1)] + [lock(at(q * 0.086 * wide, 0.010, z), at(q * 0.089 * wide, -0.012, z), at(q * 0.086 * wide, -0.038, z), 0.0090, 0.0080, (0, 0, 1), end=0.08) for q in (1, -1) for z in (0.205, 0.150)]
    A('fang', U(*T), 130, 36, w, 'fixed', 0.0034, col=TOOTH, mirror=o[0] > 0, smooth=26)
    A('fangJaw', U(*[lock(at(q * 0.062, -0.006, 0.232), at(q * 0.066, 0.016, 0.236), at(q * 0.063, 0.040, 0.228), 0.0085, 0.0080, (0, 0, 1), end=0.08) for q in (1, -1)]), 40, 12, jaw, 'fixed', 0.0032, col=TOOTH, mirror=o[0] > 0, smooth=26)
    if o[0]:
        for q, A_ in ((1, A), (-1, lambda name, *a, **k: A(name + 'B', *a, **k))): slit_eye(A_, sk, o[0] + q * 0.092 * wide, o[1] + 0.086, (q * 0.56, 0.20, 0.80), 1.28, 16 * q, eye, poly=[(x * q, y) for x, y in ALMOND][::q], w=w)
    else: slit_eye(A, sk, 0.092 * wide, o[1] + 0.086, (0.56, 0.20, 0.80), 1.28, 16, eye)
    return sk
def snake_body(A, prof, necks, w, half, axis, fork, top, tail_tip):
    """Tail, body and neck (or necks) in one skin, the belly's plates running up to the jaw. `half`: the plates' half width at a height,
    `axis`: x of a neck's middle at a height, above `fork`; `top`: where the plates end."""
    tl = chain([(0, 0.150, -0.030, 0.146), (0, 0.128, -0.220, 0.128), (0, 0.112, -0.440, 0.110), (0, 0.090, -0.700, 0.084), (0, 0.070, -0.920, 0.055), (*tail_tip, 0.018)], k=0.03)
    f = where(scutes(U(turned(prof, 2.2, r=0.02), tl, k=0.05), lambda P: P[:, 2], 0.085, 0.0050, lambda P: np.clip((-P[:, 2] - 0.20) / 0.04, 0, 1)), lambda P: 0.002 - P[:, 1], k=0.012)
    f = U(f, *necks, k=0.045)
    off = lambda P: np.minimum(np.abs(P[:, 0]) + np.maximum(P[:, 1] - fork, 0) * 0.55, np.abs(np.abs(P[:, 0]) - axis(P[:, 1])) + np.maximum(fork - 0.03 - P[:, 1], 0) * 2) if fork else np.abs(P[:, 0])
    u = lambda P: P[:, 1] + 0.16 * off(P); one = lambda fn, p: float(fn(np.array([p], float))[0])
    g = lambda P: np.maximum(off(P) - half(P[:, 1]), np.maximum((0.015 - 0.10 * np.clip((P[:, 1] - 0.60) / 0.3, 0, 1)) - P[:, 2], P[:, 1] - top))
    A('trunk', f, 3300, 980, w, lambda p, n: 'trim' if p[2] < -0.10 and p[1] < 0.035 else 'bottom' if n[2] < -0.55 and p[1] > 0.30 or p[2] < -0.15 and n[1] > 0.80 else 'top', 0.0072, smooth=15, plane=0.058, tone=lambda p, n: 0.84 + 0.18 * ramp(p[1], 0.04, 0.30))
    A('belly', where(shell(scutes(grown(f, 0.0085), u, 0.070, 0.0055), -0.014, 0.0), g, k=0.003), 1300, 'inlay', w, 'trim', 0.0058, smooth=15, inlay=('trunk', g), tone=lambda p, n: (0.84 + 0.18 * ramp(p[1], 0.04, 0.30)) * (0.90 + 0.12 * (1 - saw(one(u, p) / 0.070))))
    return f
def spine_teeth(t, ys, zs, tall=0.056):
    return U(row_of(t, [(0, y, -1.0) for y in ys], (0, 0, 1), tall, 0.026, (0, 0.55, 0), 0.012), row_of(t, [(0, 1.0, z) for z in zs], (0, -1, 0), [tall * (1.05 - 0.45 * i / len(zs)) for i in range(len(zs))], 0.027, (0, 0, -0.7), 0.012))

def viper_figure(char):
    F = Figure(char); A = maker(F)
    w = lambda p: w_serp(p) if p[1] < 0.70 else mix(mix(bone('torso'), bone('neck'), smooth01(ramp(p[1], 0.70, 0.86))), bone('head'), smooth01(ramp(p[1], 1.03, 1.13)))
    nk = chain([(0, 0.640, 0.000, 0.116), (0, 0.800, -0.034, 0.112), (0, 0.940, -0.052, 0.106), (0, 1.060, -0.038, 0.104), (0, 1.160, 0.000, 0.112)], k=0.03)
    t = snake_body(A, [(0.02, 0.150, 0.165, 0.10), (0.12, 0.166, 0.182, 0.14), (0.26, 0.152, 0.165, 0.145), (0.42, 0.130, 0.130, 0.124), (0.55, 0.120, 0.120, 0.116), (0.66, 0.115, 0.112, 0.114), (0.72, 0.090, 0.090, 0.090)], [nk], w, lambda y: 0.092 - 0.020 * np.clip((y - 0.5) / 0.4, 0, 1), None, 0, 1.075, (0, 0.060, -1.18))
    # ── The hood: a dish of skin behind the throat, pale inside, its rim turned forward ──
    h = [(0, 1.235), (0.100, 1.240), (0.215, 1.195), (0.300, 1.095), (0.318, 0.975), (0.270, 0.850), (0.190, 0.755), (0.110, 0.680), (0.060, 0.630)]
    lean = 0.20; H1 = plate(h + [(-0.02, 0.640), (-0.02, 1.235)], (0, 0, -0.085), (math.cos(lean), 0, math.sin(lean)), (0, 1, 0), 0.020, 0.012)
    H = U(H1, plate([(-x, y) for x, y in h + [(-0.02, 0.640), (-0.02, 1.235)]], (0, 0, -0.085), (math.cos(lean), 0, -math.sin(lean)), (0, 1, 0), 0.020, 0.012), k=0.01)
    A('hood', H, 1000, 210, w, lambda p, n: 'top', 0.0068, smooth=16, plane=0.045)
    # The pale inside: a panel of its own in the rim (paint would smear over so few corners), in folds that run up and out.
    i_ = [(0.0, 1.200), (0.092, 1.205), (0.193, 1.165), (0.268, 1.080), (0.284, 0.980), (0.243, 0.873), (0.170, 0.785), (0.090, 0.708), (0.0, 0.690)]
    I_ = plate(i_, (0, 0, -0.085 + 0.021), (math.cos(lean), 0, math.sin(lean)), (0, 1, 0), 0.008, 0.004)
    I_ = bent(I_, lambda P: 0.0055 * (saw((P[:, 1] + 0.0 * P[:, 0] - 0.45 * np.abs(P[:, 0])) / 0.092) - 0.5), 0.006)
    A('hoodIn', I_, 260, 40, w, 'trim', 0.0052, mirror=True, smooth=18, tone=lambda p, n: 0.80 + 0.22 * ramp(abs(p[0]), 0.08, 0.26))
    snake_head(A, (0, 1.115, -0.005), 'head', 'jaw')
    A('horn', chain([(0.108, 1.236, 0.040, 0.030), (0.128, 1.296, 0.026, 0.022), (0.126, 1.362, 0.034, 0.004)], k=0.006), 80, 20, 'head', 'dark', 0.0048, mirror=True, smooth=20)
    V = []
    for i, y in enumerate((1.180, 1.080, 0.980, 0.880, 0.780)):
        z = touch(U(H, t), (0, y, -1.0), (0, 0, 1), 1.2)[2]; k = 1.0 - 0.09 * i
        V.append(plate([(-0.066 * k, 0.030 * k), (0, -0.012), (0.066 * k, 0.030 * k), (0, -0.050 * k)], (0, y, z - 0.004), (1, 0, 0), (0, 1, 0.28), 0.009, 0.003))
    A('chevron', U(*V), 220, 48, w, 'dark', 0.0052, smooth=22)
    A('ridge', spine_teeth(t, (0.600, 0.520, 0.440, 0.360), (-0.24, -0.36, -0.48, -0.60, -0.72), 0.050), 260, 72, w_serp, 'dark', 0.0054, smooth=20)
    # ── A ring of the lion's mane is still on it, where it was cut ──
    c, L = np.array([0, 0.078, -0.86]), []
    for j, (dz, r_, n) in enumerate(((0.055, 0.056, 9), (0.005, 0.058, 9), (-0.045, 0.052, 8))):
        for i in range(n):
            a = math.tau * (i + 0.5 * (j % 2)) / n; d = np.array([math.cos(a), math.sin(a), 0.0]); q = c + (0, 0, dz) + d * r_ * 0.8
            if q[1] + d[1] * 0.06 > 0.012: L.append(lock(tuple(q), tuple(q + d * 0.055 + (0, 0, -0.020)), tuple(q + d * 0.085 + (0, 0, -0.085)), 0.030, 0.022, tuple(np.cross(d, (0, 0, 1))), end=0.08))
    A('mane', ground(U(*L, k=0.004)), 460, 104, 'tail3', 'cape', 0.0056, smooth=19)
    # (The drawn cobra is a slim thing: what weak devices get is thinned to it.)
    LOW[char] = {k: v if k in ('eye', 'rim', 'pupil', 'glint') or isinstance(v, (str, Tube, Links)) or not v else (max(8, int(v[0] * 0.62)), *v[1:]) if isinstance(v, tuple) else max(8, int(v * 0.60)) for k, v in LOW[char].items()}
    return F
creature('enemy:chimeraTail', 'invaders.py', viper_figure, 10000); HELD_FINE.pop('enemy:chimeraTail', None)

def hydraling_twin(char):
    F = Figure(char); A = maker(F)
    cx = lambda y: 0.082 + 0.123 * np.clip((y - 0.700) / 0.42, 0, 1) ** 0.85
    def w(p):
        s_ = 'R' if p[0] >= 0 else 'L'; k = smooth01(ramp(p[1], 0.72, 0.90)) * ramp(abs(p[0]), 0.0, 0.05)
        return w_serp(p) if p[1] < 0.70 else mix(mix(bone('torso'), bone('neck' + s_), k), bone('head' + s_), smooth01(ramp(p[1], 1.03, 1.13)))
    N_ = [chain([(q * 0.070, 0.640, 0.002, 0.112), (q * float(cx(0.80)), 0.800, -0.020, 0.106), (q * float(cx(0.93)), 0.930, -0.036, 0.097), (q * float(cx(1.05)), 1.050, -0.028, 0.094), (q * 0.205, 1.150, 0.000, 0.104)], k=0.03) for q in (1, -1)]
    t = snake_body(A, [(0.02, 0.155, 0.168, 0.10), (0.12, 0.178, 0.186, 0.14), (0.26, 0.166, 0.170, 0.150), (0.42, 0.142, 0.132, 0.128), (0.55, 0.150, 0.128, 0.120), (0.66, 0.182, 0.134, 0.130), (0.75, 0.160, 0.110, 0.110), (0.80, 0.090, 0.060, 0.070)], [U(*N_, k=0.02)], w, lambda y: 0.104 - 0.036 * np.clip((y - 0.68) / 0.12, 0, 1), cx, 0.730, 1.075, (0, 0.070, -1.15))
    sk = snake_head(A, (0.205, 1.115, -0.005), 'headR', 'jawR', wide=0.94)
    X = 0.205
    A('crest', web([(X, 1.205, 0.075), (X, 1.215, 0.005), (X, 1.185, -0.065), (X, 1.120, -0.110)], [(X, 1.335, 0.075), (X, 1.425, -0.030), (X, 1.340, -0.130), (X, 1.215, -0.190)], 0.0056, 0.0115, 0.36), 300, 60, 'headR', 'cape', 0.0054, mirror=True, smooth=22)
    for q in (1, -1):
        r_ = np.array([X + q * 0.112, 1.170, 0.005]); T = [r_ + np.array(v) * (q, 1, 1) for v in ((0.040, 0.110, -0.050), (0.095, 0.060, -0.065), (0.100, -0.010, -0.065), (0.060, -0.060, -0.045))]
        A('earFin' + 'AB'[q < 0], web(r_, T, 0.0052, 0.0105, 0.36), 170, 38, 'headR', 'cape', 0.0050, mirror=True, smooth=22)
    A('nape', U(*[spike((float(cx(y)), y, z + 0.012), (float(cx(y)), y + 0.040, z - 0.052), 0.024) for y, z in ((1.040, -0.118), (0.960, -0.128), (0.880, -0.128), (0.800, -0.120))]), 130, 32, w, 'cape', 0.0050, mirror=True, smooth=20)
    A('ridge', spine_teeth(t, (0.720, 0.630, 0.540, 0.450, 0.360), (-0.22, -0.32, -0.42, -0.52, -0.62, -0.72, -0.82, -0.92), 0.060), 420, 110, w_serp, 'cape', 0.0054, smooth=20)
    return F
creature('enemy:hydraSpawn', 'invaders.py', hydraling_twin, 10000); HELD_FINE.pop('enemy:hydraSpawn', None)

# ─── The hatchling: a baby dragon that still wears its egg ──────────────────────────────────────────
def hatchling_figure(char):
    F = Figure(char); A = maker(F)
    sp = Spine([(0, 1.290, 0.480, 0.120), (0, 1.170, 0.410, 0.140), (0, 1.030, 0.290, 0.200), (0, 0.900, 0.110, 0.272), (0, 0.860, -0.090, 0.262), (0, 0.880, -0.310, 0.172), (0, 0.880, -0.580, 0.098), (0, 0.855, -0.850, 0.050), (0, 0.835, -1.020, 0.016)])
    f = U(sp.form(0.05, 5), ball((0, 0.850, 0.080), (0.262, 0.250, 0.270)), k=0.05)
    def w(p):
        if p[2] < -0.26: return mix(bone('body'), bone('tail'), smooth01(ramp(-p[2], 0.28, 0.46)))
        u = (p[1] - 1.05) * 0.7 + (p[2] - 0.32) * 0.7
        return bone('body') if p[2] < 0.12 else mix(bone('body'), bone('neck'), smooth01(ramp(u, -0.05, 0.07))) if u < 0.10 else mix(bone('neck'), bone('head'), smooth01(ramp(u, 0.14, 0.25)))
    A('trunk', f, 1500, 330, w, lambda p, n: 'bottom' if n[1] > 0.80 and p[2] < 0 else 'top', 0.0086, smooth=15, plane=0.065, tone=lambda p, n: 0.88 + 0.16 * ramp(p[1], 0.65, 1.05))
    step = 0.105; g = sp.belly(0.72, 0.03, 1.40, 0.05)
    A('belly', where(shell(sp.plates(f, step, 0.0055, 0.008), -0.016, 0.0), g, k=0.003), 600, 'inlay', w, 'trim', 0.0076, smooth=15, inlay=('trunk', g), tone=tone_plates(sp, step))
    A('tailTip', plate([(0, 0.05), (0.050, 0.00), (0.082, -0.075), (0.045, -0.080), (0, -0.190), (-0.045, -0.080), (-0.082, -0.075), (-0.050, 0.00)], (0, 0.846, -0.965), (1, 0, 0), (0, 0.10, 1), 0.018, 0.007), 90, 20, 'tail', 'cape', 0.0068, smooth=16)
    # ── A head too big for it, a scowl, two milk teeth ──
    sk = U(ball((0, 1.365, 0.580), (0.190, 0.178, 0.185)), block((0, 1.292, 0.770), (0.120, 0.074, 0.115), 0.048, taper=(0.88, 0.92)), k=0.050)
    for q in (1, -1): sk = U(sk, ball((q * 0.092, 1.452, 0.722), (0.080, 0.027, 0.056), rot=(14, 0, 22 * q)), ball((q * 0.050, 1.352, 0.868), (0.028, 0.019, 0.026)), k=0.018)
    for L, d in (([(-0.6, 1.300, 0.640), (-0.6, 1.268, 0.740), (-0.6, 1.262, 0.900)], (1, 0, 0)), ([(0.6, 1.300, 0.640), (0.6, 1.268, 0.740), (0.6, 1.262, 0.900)], (-1, 0, 0))): sk = groove(sk, L, 0.0080, d, sink=0.002)
    sk = groove(sk, [(-0.095, 1.262, 1.4), (0, 1.262, 1.4), (0.095, 1.262, 1.4)], 0.0080, sink=0.002); sk = cut(sk, *[ball((q * 0.052, 1.354, 0.892), (0.0105, 0.0085, 0.014)) for q in (1, -1)], k=0.003)
    A('head', sk, 1200, (270, 40), 'head', lambda p, n: 'trim' if p[1] < 1.264 + 0.38 * max(0.0, 0.74 - p[2]) and p[2] > 0.56 else 'top', 0.0068, smooth=15, plane=0.055)
    slit_eye(A, sk, 0.116, 1.392, (0.55, 0.10, 0.80), 1.90, 14, 'gold', 'flat')
    A('fang', lock((0.070, 1.236, 0.830), (0.077, 1.276, 0.850), (0.077, 1.318, 0.848), 0.0145, 0.0130, (0, 0, 1), end=0.07), 30, 8, 'head', 'fixed', 0.0042, col=TOOTH, mirror=True, smooth=26)
    A('horn', chain([(0.094, 1.510, 0.545, 0.042), (0.118, 1.580, 0.480, 0.034), (0.128, 1.655, 0.385, 0.004)], k=0.01), 150, 34, 'head', 'metal', 0.0064, mirror=True, smooth=20)
    r_ = np.array([0.158, 1.360, 0.500]); T = [r_ + np.array(q) for q in ((0.080, 0.120, -0.075), (0.140, 0.045, -0.095), (0.135, -0.045, -0.085), (0.070, -0.110, -0.050))]
    A('earFin', web(r_, T, 0.0068, 0, 0.26), 180, 40, 'head', 'wing', 0.0064, mirror=True, smooth=22); A('earRay', U(*[cone(r_, q, 0.017, 0.006) for q in T]), 170, 38, 'head', 'top', 0.0060, mirror=True, smooth=22)
    # ── The lower half of its egg, still on its back ──
    c, R_ = np.array([0, 1.085, -0.130]), (0.212, 0.205, 0.232); e = ball(tuple(c), R_)
    def lip(P): a = np.arctan2(P[:, 0], P[:, 2] - c[2]); return P[:, 1] - (1.195 - 0.10 * np.cos(a) + 0.034 * (np.abs(((a * 5 / np.pi) % 2) - 1) * 2 - 1) + 0.012 * np.sin(a * 7))
    A('egg', where(cut(e, ball(tuple(c), tuple(v - 0.022 for v in R_))), lip, k=0.002), 760, 150, 'body', lambda p, n: 'leather', 0.0076, smooth=16, plane=0.070, tone=lambda p, n: 0.72 if np.dot(n, np.array(p) - c) < 0 else 0.96 + 0.05 * math.sin(p[0] * 31 + p[2] * 23))
    L = [[((x, y, -1.2), (0, 0, 1)) for x, y in l] for l in (((0.055, 1.130), (0.070, 1.085), (0.050, 1.050), (0.085, 1.010)), ((0.070, 1.085), (0.105, 1.075)), ((-0.100, 1.135), (-0.085, 1.090), (-0.112, 1.055)))]
    A('eggCrack', cracks(e, L, 0.0060, 0.0), 120, 30, 'body', 'dark', 0.0046, smooth=26)
    leg = U(ball((0.155, 0.700, -0.030), (0.108, 0.125, 0.120)), cone((0.155, 0.660, -0.030), (0.150, 0.510, -0.045), 0.090, 0.066), cone((0.150, 0.520, -0.045), (0.148, 0.430, 0.000), 0.066, 0.060), k=0.025)
    A('leg', leg, 420, 88, lambda p: mix(bone('body'), bone('legR'), smooth01(ramp(p[1], 0.82, 0.72))), 'top', 0.0072, mirror=True, smooth=15, plane=0.055)
    t, c_ = dtoes((0.148, 0.420, 0.010), 0.72); A('foot', t, 280, 62, 'legR', 'top', 0.0060, mirror=True, smooth=16); A('claw', c_, 66, 18, 'legR', 'metal', 0.0046, mirror=True, smooth=26)
    y = lambda x, z: 1.100 + 0.12 * (x - 0.20) + 0.04 * z; P = lambda x, z: (x, y(x, z), z)
    dragon_wings(A, P(0.170, 0.020), P(0.400, 0.090), P(0.640, 0.050), [P(0.990, -0.080), P(0.900, -0.340), P(0.700, -0.460)], P(0.440, -0.440), P(0.180, -0.260), 0.0056, 0.025, 0.0080, (560, 420), (92, 106), 0.10)
    return F
creature('enemy:drakeHatchling', 'invaders.py', hatchling_figure, 10000)
