"""
The first level's foes and townspeople on two legs (roadmap #300), after their sheets, dressed in the shared parts (parts.py). Each
names its figure (FIGURES), what it holds (HELD_FINE) and what its low version may cost (LOW: this file comes after low.py).
"""
_HEAD = dict(eye=(14, 80), iris=(12, 80), pupil=0, glint=4, lash=(14, 50), lid=(12, 80), brow=14, mouth=16)
_BODY = dict(boot=66, sole=12, cuff=36, wristR=0, wristL=0, fist=130, fistL=130, handL=120, belt=Tube(14, (0.04, 0.96)), gauntlet=Tube(8, (0.03, 0.55, 0.72, 0.97)),
             tunic=110, collar='inlay', strap='inlay', sleeve=44, sleeveTrim='inlay', arm=22, skirt=110, skirtTrim='inlay', trousers=60, buckle=30, pad=72, padRim='inlay', padNeck='inlay', lame=16)

def stubble(p, n):
    """A day's beard, painted: the jaw and the lip darker."""
    y = p[1]; k = ramp(y, 0.925, 0.895) * ramp(p[2], 0.0, 0.05)
    if abs(p[0]) < 0.020 and 0.868 < y: k *= 0.45
    return 1.0 - 0.42 * k

def round_collar(F, form, y=0.772, tris=150, role='trim'):
    """A border round the neck, dipping to a short slit in front."""
    line = lambda P: P[:, 1] - y + 0.055 * np.clip(1 - np.abs(P[:, 0]) / 0.060, 0, 1) * (P[:, 2] > 0) - 0.25 * np.maximum(0.02 - P[:, 2], 0)
    F.add('collar', where(shell(form, -0.006, 0.0085), lambda P: np.abs(line(P)) - 0.013, k=0.003), tris, w_trunk, role, h=0.0036, smooth=20, inlay=('tunic', lambda P: np.abs(line(P)) - 0.013))

def lacing(F, form, ys=(0.700, 0.655, 0.612), role='belt'):
    zc = lambda x, y: touch(form, (x, y, 0.4), (0, 0, -1))[2] + 0.004
    X = [chain([(q * 0.022, y + 0.014, zc(q * 0.022, y + 0.014), 0.0052), (0, y, zc(0, y) + 0.004, 0.0052), (-q * 0.022, y - 0.014, zc(-q * 0.022, y - 0.014), 0.0052)]) for y in ys for q in (1, -1)]
    F.add('lace', U(*X, k=0.002), 160, w_trunk, role, h=0.0028, smooth=26)

def bandana(F, role='headCol', tris=700):
    """A cloth tied tight over the crown, its knot and two ends behind."""
    cap = U(ball((0, 1.030, -0.012), (0.119, 0.118, 0.137)), ball((0, 0.995, -0.030), (0.117, 0.090, 0.122)), k=0.02)
    for a, b in (((-0.10, 1.10), (0.0, 1.030)), ((0.10, 1.10), (0.0, 1.030)), ((-0.12, 1.04), (0.0, 1.015)), ((0.12, 1.04), (0.0, 1.015))): cap = crease(cap, [(*a, -0.4), (*b, -0.4)], 0.022, 0.006, d=(0, 0, 1))
    edge = lambda P: 1.020 - 0.30 * np.maximum(0.05 - P[:, 2], 0) - P[:, 1]
    F.add('bandana', where(shell(cap, -0.020, 0.004), edge, k=0.004), tris, bone('head'), role, h=0.0042, smooth=12, plane=0.045)
    kn = U(ball((0, 1.000, -0.150), (0.026, 0.024, 0.022)), k=0)
    for q in (1, -1): kn = U(kn, lock((q * 0.010, 0.998, -0.156), (q * 0.034, 0.950, -0.182), (q * 0.066, 0.895, -0.180), 0.027, 0.0095, (0.2 * q, 0.3, -1), end=0.25), lock((q * 0.010, 1.004, -0.152), (q * 0.036, 1.022, -0.166), (q * 0.060, 1.016, -0.150), 0.018, 0.012, (0, 0, -1), end=0.5), k=0.003)
    F.add('knot', kn, 260, lambda p: mix(bone('head'), bone('hairB'), ramp(-p[2], 0.145, 0.175) * ramp(p[1], 0.99, 0.94)), role, h=0.0036, smooth=16, tone=lambda p, n: 0.95)

def short_hair(F, role='hair', tris=420, top=1.03):
    """Cropped hair under a hat: the back of the head and the sideburns."""
    H = Hair()
    h = where(grown(H.whole, 0.003), lambda P: np.maximum(P[:, 1] - (top(P) if callable(top) else top), np.where(np.abs(P[:, 0]) > 0.088, np.maximum(0.925 - P[:, 1] - 0.8 * np.maximum(P[:, 2] - 0.02, -0.03), P[:, 2] - 0.052), np.maximum(P[:, 2] + 0.005, 0.895 - P[:, 1]))), k=0.006)
    T = [H.at(az, 0.930, 0.0) for az in (200, 222, 246, 270, 294, 318, 340)]
    fr = fur([(q - np.array([0, -0.020, 0]) + d * -0.010, q + d * 0.006, q + d * 0.006 + np.array([0, -0.045, 0]), 0.026, 0.014, d) for q, d in T])
    F.add('hair', cut(U(h, fr, k=0.004), *[ball((q * 0.128, 0.950, -0.024), (0.036, 0.040, 0.030)) for q in (1, -1)], k=0.004), tris, bone('head'), role, h=0.0040, smooth=16)

def bandit():
    F = Figure('look:bandit')
    human_head(F, jaw=1.20, nose=1.32, brow=BROW_BUSHY, brow_out=0.0072, tone=stubble)
    short_hair(F)
    bandana(F)
    # ── A red leather jerkin laced in front, its edges bound in brown ──
    solid0 = jerkin(F, body_rows(1.04, 1.03, 1.02), 1.1, 700)
    round_collar(F, solid0)
    lacing(F, solid0, (0.690, 0.650, 0.560))
    hole = lambda P: np.hypot(np.abs(P[:, 0]) - 0.236, P[:, 1] - 0.722)
    F.add('armBand', where(shell(solid0, -0.005, 0.010), lambda P: np.abs(hole(P) - 0.082) - 0.0105, k=0.003), 260, w_trunk, 'trim', h=0.0038, smooth=20, inlay=('tunic', (lambda P: hole(P) - 0.0925,)))
    diag = baldric(F, solid0, -0.62, 0.78, 0.640, 0.022)
    bx, by = 0.012, 0.640 + 0.012 * 0.62 / 0.78
    strap_buckle(F, solid0, bx, by, 0.78, 0.62)
    short_sleeve(F, 'top', None, 320, 1.02)
    F.add('arm', U(cone((0.222, 0.725, 0), (0.234, 0.655, 0.002), 0.046, 0.052), cone((0.234, 0.670, 0.002), (0.228, 0.56, 0.002), 0.052, 0.042), k=0.02), 130, w_arm, 'skin', h=0.005, mirror=True, smooth=11, plane=0.036)
    pauldron(F, 1.02, 'leather', 'leather', mirror=False, tris=300, lames=0)
    gauntlets(F, 'leather', 340)
    hands(F, 'leather', 1.0, 720)
    belt(F, [(0.436, 0.186, 0.156, 0.146), (0.470, 0.183, 0.153, 0.144), (0.506, 0.184, 0.153, 0.145)], frame_buckle(F, 0.066, 0.056), 280)
    split_skirt(F, 1.02, 0.296)
    trousers(F, 'bottom', 280)
    boots(F, 'boot', 480)
    boot_cuffs(F, 'shin', 280)
    return F

FIGURES['look:bandit'] = bandit
HELD_FINE['look:bandit'] = 'sabre'
LOW['look:bandit'] = {**_HEAD, **_BODY, **dict(head=(360, 75), hair=60, bandana=90, knot=40, tunic=76, lace=0, armBand='inlay', strapBuckle=14, sleeve=36, buckle=30, pad=70, skirt=72, trousers=50, boot=56, fist=120, handL=110, cuff=30)}

# ─── What several of them wear ──────────────────────────────────────────────

BONE_C, FUR_DARK, INK_C = (0.74, 0.65, 0.47), (0.055, 0.034, 0.022), (0.016, 0.011, 0.012)

def broad(F, b, d=None):
    """A bulky look's body: everything under the neck is widened as its bones are (`bulk`); fists sit on their bones already."""
    d = d or 1 + (b - 1) * 0.6
    s = np.array([b, 1.0, d]); t = tuple(1 / x for x in s)
    pt = lambda p: (p[0] * t[0], p[1], p[2] * t[2])
    for q in F.pieces:
        if q['name'] in ('fist', 'fistL') or q['w'] == bone('head') or q['w'] is w_head or q.get('high'): continue
        f, w, role, tone, inlay = q['f'], q['w'], q['role'], q['tone'], q['inlay']
        lo, hi = f.lo * s, f.hi * s
        q['f'] = Field(lambda P, f=f: f(P / s), lo, hi)
        if callable(w): q['w'] = lambda p, w=w: w(pt(p))
        if callable(role): q['role'] = lambda p, n, r=role: r(pt(p), n)
        if tone: q['tone'] = lambda p, n, g=tone: g(pt(p), n)
        if inlay:
            gs = inlay[1] if isinstance(inlay[1], tuple) else (inlay[1],)
            q['inlay'] = (inlay[0], tuple((lambda P, g=g: g(P / s)) for g in gs))

def drop(F, *names): F.pieces = [q for q in F.pieces if q['name'] not in names]

def quiver(F, feather=(0.36, 0.030, 0.018), n=4):
    """On the back, its mouth over his right shoulder, the drawing hand's. (An archer's rig is not mirrored: his right is at -X.)"""
    a, b = np.array([0.050, 0.480, -0.186]), np.array([-0.128, 0.808, -0.206])
    d = (b - a) / np.linalg.norm(b - a); L = np.linalg.norm(b - a)
    along = lambda P: (P - a) @ d
    q = where(cone(tuple(a - d * 0.05), tuple(b + d * 0.05), 0.043, 0.055), lambda P: np.maximum(-along(P), along(P) - L), k=0.006)
    F.add('quiver', cut(q, cone(tuple(b - d * 0.035), tuple(b + d * 0.06), 0.044, 0.046), k=0.003), 180, bone('torso'), 'leather', h=0.0042, smooth=16, plane=0.030)
    F.add('quiverBand', where(cone(tuple(a - d * 0.05), tuple(b + d * 0.05), 0.049, 0.061), lambda P: np.minimum(np.abs(along(P) - L * 0.94) - 0.013, np.abs(along(P) - L * 0.16) - 0.011), k=0.002), 130, bone('torso'), 'leather', h=0.0036, smooth=20, tone=lambda p, n: 0.72, inlay=('quiver', lambda P: L * 0.94 - 0.013 - along(P)))
    u = np.cross(d, (0, 0, 1)); u /= np.linalg.norm(u); v = np.cross(d, u)
    for i in range(n):
        g = 2 * math.pi * i / n + 0.5; o = b + (u * math.cos(g) + v * math.sin(g)) * 0.022; e = d + (u * math.cos(g) + v * math.sin(g)) * 0.10; e /= np.linalg.norm(e)
        ln = 0.105 + 0.018 * (i % 2)
        F.add('shaft', cone(tuple(o - e * 0.03), tuple(o + e * ln), 0.0046, 0.0046), 10, bone('torso'), 'wood', h=0.0028, smooth=40)
        for w_ in ((u * math.cos(g + 0.6) + v * math.sin(g + 0.6)), (u * math.cos(g + 2.2) + v * math.sin(g + 2.2))):
            F.add('fletch', plate([(-0.021, 0.022), (0.021, 0.022), (0.023, 0.082), (0.010, 0.070), (0, 0.080), (-0.010, 0.070), (-0.023, 0.082)], tuple(o + e * (ln - 0.076)), tuple(w_), tuple(e), 0.0030, 0.001), 16, bone('torso'), 'fixed', h=0.0024, col=feather, smooth=30)

def shoulder_cape(F, role='cape', hem=0.690, teeth=0.030, tris=520, r=1.0, sleeve=((0.150, 0.748, 0.060), (0.220, 0.712, 0.060), (0.236, 0.625, 0.062))):
    """A short cape over the shoulders with a torn hem, closed at the throat. It lies over the arm's own `sleeve` (x, y, r) and turns with
    it, bone for bone: a cape that followed the arm only half way let the shoulder through (owner, 2026-12-24)."""
    f = turned([(0.640, 0.292 * r, 0.166, 0.162), (0.700, 0.282 * r, 0.160, 0.156), (0.752, 0.252 * r, 0.146, 0.148), (0.792, 0.190, 0.120, 0.130), (0.838, 0.112, 0.092, 0.102), (0.880, 0.092, 0.082, 0.092)], 2.2, r=0.004)
    if sleeve: f = U(f, *(chain([(q * x, y, 0.0, w + 0.021) for x, y, w in sleeve], k=0.022) for q in (1, -1)), k=0.030)
    for x, z in ((0.10, 0.3), (-0.10, 0.3)): f = crease(f, [(x * 1.9, 0.68, z), (x * 0.9, 0.79, z)], 0.040, 0.008)
    f = crease(f, [(0.10, 0.68, -0.3), (0.05, 0.80, -0.3)], 0.040, 0.008, d=(0, 0, 1)); f = crease(f, [(-0.12, 0.68, -0.3), (-0.05, 0.80, -0.3)], 0.040, 0.008, d=(0, 0, 1))
    e = lambda P: hem + teeth * (np.abs(np.mod(np.arctan2(P[:, 2], P[:, 0]) * 9 / (2 * math.pi) + 0.25, 1) - 0.5) * 2 - 0.5) - P[:, 1]
    F.add('mantle', where(shell(f, -0.013, 0.0), lambda P: np.maximum(e(P) * 0.85, P[:, 1] - 0.872), k=0.003), tris, lambda p: mix(w_trunk(p), bone('armR' if p[0] > 0 else 'armL'), ramp(abs(p[0]), 0.135, 0.215)), role, h=0.0044, smooth=11, plane=0.052)
    return f

def strap_buckle(F, form, bx, by, dx, dy, k=1.0, role='metal'):
    """A square buckle on a baldric that runs along (dx, dy)."""
    zc = touch(form, (bx, by, 0.4), (0, 0, -1))[2]
    O = [(-0.034 * k, -0.030 * k), (0.034 * k, -0.030 * k), (0.034 * k, 0.030 * k), (-0.034 * k, 0.030 * k)]
    F.add('strapBuckle', cut(plate(O, (bx, by, zc + 0.020), (dx, dy, 0.0), (-dy, dx, 0), 0.0090, 0.004), plate(scaled(O, 0.60), (bx, by, zc), (dx, dy, 0), (-dy, dx, 0), 0.06, 0.003), k=0.002), 90, w_trunk, role, h=0.0028, smooth=22)

def wizard_hat(F, y=1.040, top=1.400, brim=0.245, back=0.060, role='headCol', band='trim', ball_='gold', torn=False, wrinkle=0.004, sag=0.055):
    """A tall pointed felt hat: a wide brim, a band, a crumpled cone leaning back, a bead on its tip."""
    droop = lambda P: sag * (np.hypot(P[:, 0], P[:, 2]) / brim) ** 2
    rag = (lambda P: 0.012 * np.sign(np.sin(np.arctan2(P[:, 2], P[:, 0]) * 7 + 1)) * (np.sin(np.arctan2(P[:, 2], P[:, 0]) * 3) > 0.3)) if torn else (lambda P: 0.0)
    tip_ = lambda P: P[:, 1] - 0.16 * P[:, 2]                                                      # tipped back: the face shows under it
    br = Field(lambda P: np.maximum(np.abs(tip_(P) - y + droop(P)) * 0.95 - 0.0095, np.hypot(P[:, 0], P[:, 2] + 0.012) - brim - rag(P)), (-brim - 0.02, y - 0.12, -brim - 0.05), (brim + 0.02, y + 0.07, brim + 0.03))
    cone_ = chain([(0, y - 0.010, -0.012, 0.142), (0, y + 0.080, -0.020, 0.112), (0, lerp(y, top, 0.48), -0.032 - back * 0.35, 0.070), (0, lerp(y, top, 0.76), -0.040 - back * 0.8, 0.036), (0, top - 0.030, -0.045 - back * 1.35, 0.013)], k=0.02)
    for h, w_ in ((0.42, 0.030), (0.62, 0.024), (0.24, 0.034)): cone_ = crease(cone_, [(-0.10, lerp(y, top, h) + 0.012, 0.3), (0.0, lerp(y, top, h) - 0.010, 0.3), (0.10, lerp(y, top, h) + 0.014, 0.3)], w_, wrinkle * 2)
    body = where(cut(cone_, ball((0, y - 0.060, -0.014), (0.112, 0.120, 0.128)), k=0.004), lambda P: y - 0.022 - tip_(P), k=0.004)
    hang = lambda p: mix(bone('head'), bone('hairB'), 0.75 * smooth01(ramp(p[1], lerp(y, top, 0.40), lerp(y, top, 0.85))))
    F.add('hat', body, 620, hang, role, h=0.0052, smooth=12, plane=0.050)
    F.add('brim', cut(br, ball((0, y - 0.050, -0.012), (0.098, 0.110, 0.108)), k=0.003), 420, bone('head'), role, h=0.0052, smooth=16, plane=0.055, tone=lambda p, n: 1.0 if n[1] > 0 else 0.62)
    F.add('hatBand', where(shell(cone_, -0.004, 0.0085), lambda P: np.abs(tip_(P) - y - 0.036) - 0.021, k=0.002), 200, bone('head'), band, h=0.0042, smooth=20, inlay=('hat', lambda P: tip_(P) - y - 0.057))
    if ball_: F.add('bead', ball((0, top - 0.012, -0.046 - back * 1.42), 0.026), 60, bone('hairB'), ball_, h=0.0044, smooth=22, plane=0.02)

def round_cap(y=1.010, w=1.0):
    """The form of a close cap or helmet over the crown."""
    return U(ball((0, 1.018, -0.014), (0.126 * w, 0.126, 0.144 * w)), cone((0, 1.02, -0.018), (0, 0.930, -0.020), 0.127 * w, 0.129 * w), k=0.02)

def face_mask(F, skull):
    """A black cloth over nose and mouth."""
    drop(F, 'mouth')
    top_ = lambda P: 0.950 + 0.10 * np.clip(0.05 - np.abs(P[:, 0]), 0, 1) - P[:, 1]
    f = grown(skull, 0.0120)
    F.add('mask', where(shell(f, -0.016, 0.0), lambda P: np.maximum(np.maximum(-top_(P), 0.815 - P[:, 1]), -0.040 - P[:, 2]), k=0.003), 460, w_head, 'fixed', h=0.0040, col=(0.030, 0.029, 0.033), smooth=13, plane=0.030)

def skull_mask(F, skull, base):
    """A bone mask of a skull: sockets, a heart of a nose hole, a row of teeth over a dark gap."""
    drop(F, 'eye', 'iris', 'pupil', 'glint', 'lash', 'lid', 'brow', 'mouth')
    f = U(grown(base, 0.012), ball((0.066, 0.932, 0.092), (0.034, 0.016, 0.026), rot=(0, 25, 12)), ball((-0.066, 0.932, 0.092), (0.034, 0.016, 0.026), rot=(0, -25, -12)), k=0.012)
    f = U(f, cone((-0.070, 1.008, 0.096), (0.070, 1.008, 0.096), 0.015, 0.015), block((0, 0.880, 0.108), (0.050, 0.026, 0.026), 0.014), k=0.014)
    edge = poly2([(0, 1.074), (0.058, 1.068), (0.094, 1.032), (0.102, 0.970), (0.094, 0.925), (0.066, 0.902), (0.060, 0.852), (0.034, 0.840), (-0.034, 0.840), (-0.060, 0.852), (-0.066, 0.902), (-0.094, 0.925), (-0.102, 0.970), (-0.094, 1.032), (-0.058, 1.068)])
    hole = [poly2([(q * x, y) for x, y in ((0.016, 0.962), (0.024, 0.984), (0.052, 0.992), (0.076, 0.980), (0.078, 0.956), (0.058, 0.941), (0.030, 0.944))]) for q in (1, -1)]
    nose_ = poly2([(0, 0.948), (0.011, 0.930), (0.014, 0.916), (0.005, 0.913), (0, 0.920), (-0.005, 0.913), (-0.014, 0.916), (-0.011, 0.930)])
    F.add('socket', where(shell(U(base, ball((0, 0.930, 0.112), (0.020, 0.030, 0.020)), k=0.01), 0.0015, 0.0055), lambda P: np.maximum(edge(P[:, :2]) + 0.014, 0.02 - P[:, 2]), k=0.002), 150, bone('head'), 'fixed', h=0.0040, col=INK_C, smooth=30)
    solid_ = where(Field(lambda P: np.maximum(f(P), 0.0070 - base(P)), f.lo, f.hi), lambda P: np.maximum(np.maximum(edge(P[:, :2]), 0.012 - P[:, 2]), -np.minimum(np.minimum(hole[0](P[:, :2]), hole[1](P[:, :2])), nose_(P[:, :2]))), k=0.002)
    solid_ = cut(solid_, *[block((x, 0.879, 0.16), (0.0022, 0.015, 0.05), 0.001) for x in (-0.036, -0.024, -0.012, 0, 0.012, 0.024, 0.036)], block((0, 0.879, 0.16), (0.044, 0.0022, 0.05), 0.001), k=0.001)
    F.add('skullMask', solid_, 1250, bone('head'), 'fixed', h=0.0026, col=(0.70, 0.63, 0.50), smooth=18, tone=lambda p, n: 1.0 - 0.30 * ramp(p[1], 0.905, 0.895) * (1 if p[1] > 0.862 else 0.4))

def cropped(F, tris=1200, wild=1.0, fringe=True):
    """Short tousled hair, pointed all round, ears free."""
    H = Hair()
    for az, y1 in ((206, 0.918), (236, 0.900), (266, 0.910), (296, 0.898), (334, 0.918)): H.fall(az, 0.995, az + 3, y1, -0.010, 0.012, 0.010 * wild, 0.040)
    for az, y1 in ((190, 0.985), (220, 0.962), (252, 0.975), (288, 0.958), (322, 0.968), (350, 0.988)): H.fall(az, 1.075, az - 4, y1, -0.008, 0.020, 0.022 * wild, 0.046)
    if fringe:
        for a, b, c, zc, w in (((0.060, 1.108), (0.088, 1.068), (0.098, 1.004), 0.070, 0.028), ((0.052, 1.112), (0.040, 1.074), (0.018, 1.020), 0.122, 0.030), ((0.024, 1.118), (-0.008, 1.082), (-0.034, 1.022), 0.120, 0.031),
                               ((0.008, 1.118), (-0.056, 1.080), (-0.088, 1.010), 0.088, 0.034), ((-0.040, 1.106), (-0.104, 1.050), (-0.116, 0.975), 0.040, 0.030), ((0.070, 1.100), (0.112, 1.050), (0.118, 0.975), 0.036, 0.028)):
            A = H.front(*a, -0.004); B = H.front(*b, 0.016) if abs(b[0]) < 0.09 else (b[0], b[1], (A[2] + zc) / 2 + 0.010)
            H.L.append(lock(A, B, (*c, zc), w, 0.018, (b[0] * 3, (b[1] - 1.05) * 2, 0.6), end=0.04))
    for az0, az1, el1, out in ((160, 184, 34, 0.028), (205, 214, 26, 0.030), (250, 250, 24, 0.032), (292, 290, 28, 0.030), (335, 324, 24, 0.030), (15, 2, 34, 0.026)): H.sweep(az0, 74, az1, el1, 0.018, out * wild, 0.046, 0.020)
    F.add('hair', cut(H.form(), *[ball((q * 0.128, 0.950, -0.024), (0.036, 0.040, 0.030)) for q in (1, -1)], k=0.004), tris, w_hair, 'hair', h=0.0040, smooth=16)

def bare_forearms(F, role='skin', r=1.0):
    # Down to the hand's own joint and round there: with no glove on, the hand turns on this ball and never leaves it.
    F.add('arm', U(cone((0.222, 0.725, 0), (0.234, 0.655, 0.002), 0.046 * r, 0.052 * r), cone((0.234, 0.670, 0.002), (0.228, 0.56, 0.002), 0.052 * r, 0.043 * r), cone((0.228, 0.56, 0.002), (0.225, 0.500, 0.004), 0.043 * r, 0.037), k=0.02), 150, w_arm, role, h=0.005, mirror=True, smooth=11, plane=0.036)

def arm_bands(F, form, role='trim'):
    hole = lambda P: np.hypot(np.abs(P[:, 0]) - 0.236, P[:, 1] - 0.722)
    F.add('armBand', where(shell(form, -0.005, 0.010), lambda P: np.abs(hole(P) - 0.082) - 0.0105, k=0.003), 260, w_trunk, role, h=0.0038, smooth=20, inlay=('tunic', lambda P: hole(P) - 0.0925))

BELT = [(0.436, 0.186, 0.156, 0.146), (0.470, 0.183, 0.153, 0.144), (0.506, 0.184, 0.153, 0.145)]
def legs(F, tris=480, cuffs=True):
    trousers(F, 'bottom', 280); boots(F, 'boot', tris)
    if cuffs: boot_cuffs(F, 'shin', 280)

# ─── The archers over the bridge ────────────────────────────────────────────

def _archer(F, sleeve_role):
    solid0 = jerkin(F, body_rows(0.98, 0.99, 0.97), 1.1, 640)
    long_sleeve(F, [(0.220, 0.712, 0.058), (0.236, 0.625, 0.060), (0.231, 0.560, 0.052)], sleeve_role, None, 360)
    drop(F, 'arm')
    shoulder_cape(F)
    diag = baldric(F, grown(solid0, 0.012), 0.62, 0.78, 0.628, 0.021)
    strap_buckle(F, grown(solid0, 0.012), -0.008, 0.634, 0.78, -0.62)
    quiver(F)
    gauntlets(F, 'leather', 340); hands(F, 'leather', 0.98, 700, left='fist')            # one round the bow, one round the arrow
    bf = belt(F, [(y, x * 0.955, a * 0.97, b * 0.97) for y, x, a, b in BELT], frame_buckle(F, 0.052, 0.046), 280)
    pouch(F, 0.132, form=bf, turn=36, y=0.442, w=0.040, tall=0.046)
    split_skirt(F, 0.98, 0.292)
    legs(F, 460)

def bandit_archer():
    F = Figure('look:banditArcher')
    _, skull, _ = human_head(F, jaw=1.06, nose=1.06, brow=BROW_BUSHY, ears=False, tris=1500)
    face_mask(F, skull)
    hood(F, 'cape', None, tris=1400, tip=0.55, low=0.830, lean=0.112)
    _archer(F, 'top')
    return F

def archer_skull():
    F = Figure('look:banditArcherSkull')
    base, skull, _ = human_head(F, jaw=1.04, nose=0.80, tris=1300)
    q = F.pieces[0]; q['f'] = cut(q['f'], block((0, 0.940, 0.168), (0.040, 0.062, 0.058)))                    # no nose under a mask
    skull_mask(F, skull, base)
    cropped(F, 1300, 1.15)
    _archer(F, 'fore')
    return F

# ─── Their chief ────────────────────────────────────────────────────────────

def chief():
    F = Figure('look:banditChief')
    _, skull, _ = human_head(F, jaw=1.10, nose=1.22, brow=BROW_BUSHY, brow_out=0.0090, tris=1500)
    beard(F, skull, 0.700, 0.082, 760)
    zb = [touch(turned(body_rows(1.04, 1.06, 1.05, 0.010), 2.5), (0, y, 0.4), (0, 0, -1))[2] for y in (0.700, 0.590)]
    F.add('braid', U(*[ball((0, y, zb[0] + 0.020), (0.021 - 0.002 * i, 0.021, 0.018)) for i, y in enumerate((0.708, 0.680, 0.654))], lock((0, 0.645, zb[0] + 0.020), (0, 0.620, zb[0] + 0.024), (0, 0.590, zb[1] + 0.016), 0.018, 0.014, (0, 0, 1)), chain([(0, 0.780, 0.108, 0.036), (0, 0.735, zb[0] + 0.006, 0.032), (0, 0.705, zb[0] + 0.018, 0.024)]), k=0.004), 130, w_trunk, 'hair', h=0.0034, smooth=16)
    F.add('tie', turned([(0.640, 0.0165, 0.0165, 0.0165), (0.654, 0.0165, 0.0165, 0.0165)], 2.0, cz=zb[0] + 0.020, r=0.003), 40, w_trunk, 'gold', h=0.0028, smooth=24)
    # ── A riveted cap of leather and iron, two horns ──
    hl = round_cap()
    line = lambda P: 1.010 - 0.04 * np.maximum(0.05 - P[:, 2], 0) - P[:, 1]
    F.add('helm', where(shell(hl, -0.014, 0.0), line, k=0.003), 560, bone('head'), 'headCol', h=0.0044, smooth=11, plane=0.045)
    F.add('helmBand', where(shell(hl, -0.006, 0.0125), lambda P: np.minimum(np.abs(line(P) + 0.018) - 0.017, np.maximum(np.abs(P[:, 0]) - 0.017, line(P))), k=0.002), 420, bone('head'), 'metal', h=0.0038, smooth=20)
    studs = []
    for i in range(10):
        a = 2 * math.pi * i / 10 + 0.31; d = np.array([math.cos(a), 0, math.sin(a)]); q = touch(hl, tuple(np.array([0, 1.030, -0.016]) + d * 0.4), tuple(-d)); studs.append(ball(np.array(q) + d * 0.011, 0.0068))
    F.add('stud', U(*studs, k=0), 160, bone('head'), 'metal', h=0.0030, smooth=24, tone=lambda p, n: 1.3)
    F.add('horn', chain([(0.118, 1.058, -0.010, 0.034), (0.170, 1.076, -0.008, 0.029), (0.206, 1.122, -0.002, 0.021), (0.212, 1.176, 0.006, 0.012), (0.202, 1.216, 0.012, 0.004)], k=0.012), 200, bone('head'), 'fixed', h=0.0040, col=BONE_C, mirror=True, smooth=16, plane=0.030, tone=lambda p, n: 0.62 + 0.5 * ramp(p[0] + p[1], 1.20, 1.36))
    F.add('hornRing', where(ball((0.124, 1.060, -0.010), (0.042, 0.042, 0.042)), lambda P: np.abs((P[:, 0] - 0.124) * 0.94 + (P[:, 1] - 1.060) * 0.33 - 0.010) - 0.009), 60, bone('head'), 'metal', h=0.0036, mirror=True, smooth=20)
    # ── A studded red jerkin, straps, a skull on his belt ──
    solid0 = jerkin(F, body_rows(1.04, 1.06, 1.05, 0.010), 1.0, 640)
    F.add('placket', where(shell(solid0, -0.005, 0.008), lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - 0.020, -P[:, 2]), np.maximum(0.49 - P[:, 1], P[:, 1] - 0.760)), k=0.003), 70, w_trunk, 'trim', h=0.0036, smooth=20, inlay=('tunic', (lambda P: np.abs(P[:, 0]) - 0.020, lambda P: np.maximum(-P[:, 2], P[:, 1] - 0.760))))
    zc = lambda x, y: touch(solid0, (x, y, 0.4), (0, 0, -1))[2]
    F.add('stud2', U(*[plate([(0, 0.013), (0.013, 0), (0, -0.013), (-0.013, 0)], (x, y, zc(x, y) + 0.003), (1, 0, -x * 2), (0, 1, 0), 0.006, 0.002) for x in (0.062, 0.116) for y in (0.560, 0.625, 0.690)]), 110, w_trunk, 'metal', h=0.0030, mirror=True, smooth=26)
    baldric(F, solid0, -0.62, 0.78, 0.640, 0.020)
    short_sleeve(F, 'bottom', None, 240, 0.92); bare_forearms(F)
    pauldron(F, 1.16, 'leather', 'metal', tris=680, lames=1)
    bracers(F, 'metal', 'leather', 300, 1.06)
    F.add('furCuff', fur_ring(0.618, (0.050, 0.051), 10, 0.050, 0.020, 0.022, 0.013, cx=0.230, cz=0.002, tilt=1.0), 220, w_fore, 'fixed', h=0.0038, mirror=True, smooth=16, col=FUR_DARK)
    hands(F, 'leather', 1.06, 700)
    def skull_buckle(z):
        o = np.array([0, 0.471, z])
        F.add('buckle', plate([(0.058 * math.cos(math.pi / 4 * i + 0.39), 0.050 * math.sin(math.pi / 4 * i + 0.39)) for i in range(8)], (0, 0.471, z + 0.006), (1, 0, 0), (0, 1, 0), 0.0100, 0.004), 90, w_waist, 'metal', h=0.0032, smooth=22, tone=lambda p, n: 0.8)
        sk = U(ball(o + (0, 0.008, 0.016), (0.036, 0.033, 0.026)), block(tuple(o + (0, -0.024, 0.018)), (0.020, 0.016, 0.014), 0.006), k=0.008)
        F.add('bossSkull', cut(sk, *[ball(o + (q * 0.0145, 0.002, 0.040), (0.0100, 0.0105, 0.012)) for q in (1, -1)], ball(o + (0, -0.013, 0.042), (0.0045, 0.006, 0.010)), k=0.002), 210, w_waist, 'fixed', h=0.0028, col=BONE_C, smooth=20)
    belt(F, BELT, skull_buckle, 280)
    split_skirt(F, 1.03, 0.280)
    legs(F, 500)
    # ── A torn cape under a collar of dark fur ──
    cape(F, 'cape', 760, 0)
    q = F.pieces[-1]; q['f'] = where(q['f'], lambda P: 0.150 + 1.7 * tatters(P) - P[:, 1], k=0.002)
    R = []
    for row_, n, y, rx, rz, out, dr in ((0, 11, 0.880, 0.094, 0.094, 0.096, 0.046), (1, 13, 0.850, 0.140, 0.124, 0.118, 0.096), (0, 12, 0.812, 0.150, 0.146, 0.092, 0.130)):
        for i in range(n):
            a = math.pi * (0.92 + 1.16 * i / (n - 1)); d = np.array([math.cos(a), 0, math.sin(a)]); s = 1.0 if i % 2 else 0.8
            A = np.array([d[0] * rx, y, d[2] * rz - 0.014])
            R.append((A - d * 0.02, A + d * out * 0.6 + np.array([0, -dr * 0.2, 0]), A + d * out * s + np.array([0, -dr * s, 0]), 0.040, 0.020, np.array([d[0] * 0.4, 1, d[2] * 0.4])))
    F.add('furCollar', U(chain([(math.cos(a) * 0.128, 0.818, math.sin(a) * 0.108 - 0.014, 0.042) for a in np.linspace(math.pi * 0.90, math.pi * 2.10, 11)], k=0.01), fur(R), k=0.005), 560, bone('torso'), 'fixed', h=0.0048, smooth=14, col=FUR_DARK)
    F.add('clasp', plate([(0.026 * math.cos(math.pi / 4 * i + 0.39), 0.026 * math.sin(math.pi / 4 * i + 0.39)) for i in range(8)], (0.104, 0.770, zc(0.104, 0.765) + 0.024), (1, 0, -0.35), (0, 1, -0.45), 0.0110, 0.005), 60, bone('torso'), 'metal', h=0.003, mirror=True, smooth=22)
    broad(F, 1.12)
    return F

# ─── Goblins in office ──────────────────────────────────────────────────────

def shaman():
    F = Figure('look:goblinShaman')
    goblin_head(F)
    for q in F.pieces:
        if q['name'] == 'eye': q.update(col=(0.26, 1.0, 0.42), mat='glow')
    drop(F, 'pupil', 'glint', 'tusk')
    F.add('hook', chain([(0, 0.970, 0.196, 0.026), (0, 0.942, 0.220, 0.020), (0, 0.912, 0.224, 0.010)], k=0.01), 110, w_head, 'blush', h=0.0036, smooth=14, plane=0.025)
    wizard_hat(F, 1.128, 1.500, 0.246, 0.050, torn=True, ball_='trim', sag=0.012)
    for q in F.pieces:
        if q['name'] == 'ear':                                                                           # under the brim
            f0, r0, t0 = q['f'], q['role'], q['tone']; up = np.array([0, 0.034, 0])
            q.update(f=Field(lambda P: f0(P + up), f0.lo - up, f0.hi - up), role=lambda p, n: r0((p[0], p[1] + 0.034, p[2]), n), tone=lambda p, n: t0((p[0], p[1] + 0.034, p[2]), n))
    # ── A dark green robe, bordered pale, a broad collar over the shoulders ──
    solid0 = jerkin(F, body_rows(0.98, 1.0, 1.0, 0.012), 1.0, 640)
    F.add('placket', where(shell(solid0, -0.005, 0.008), lambda P: np.maximum(np.maximum(np.abs(np.abs(P[:, 0]) - 0.020) - 0.0075, -P[:, 2]), np.maximum(0.49 - P[:, 1], P[:, 1] - 0.740)), k=0.003), 110, w_trunk, 'trim', h=0.0032, smooth=20, inlay=('tunic', lambda P: np.where(P[:, 2] > 0, np.abs(P[:, 0]) - 0.0275, 1.0)))
    mt = turned([(0.690, 0.262, 0.166, 0.160), (0.745, 0.238, 0.150, 0.150), (0.790, 0.186, 0.124, 0.130), (0.836, 0.120, 0.098, 0.104), (0.870, 0.104, 0.090, 0.096)], 2.2, r=0.004)
    vee = poly2([(0, 0.700), (0.052, 0.88), (-0.052, 0.88)])
    mhem = lambda P: np.maximum(np.maximum((0.722 - 0.020 * np.clip(1 - np.abs(P[:, 0]) / 0.20, 0, 1) - P[:, 1]) * 0.96, P[:, 1] - 0.862), np.where(P[:, 2] > 0, -vee(P[:, :2]), -1.0))
    wm = lambda p: mix(w_trunk(p), {'torso': 0.6, 'armR' if p[0] > 0 else 'armL': 0.4}, ramp(abs(p[0]), 0.14, 0.21))
    F.add('mantle', where(shell(mt, -0.013, 0.0), mhem, k=0.003), 420, wm, 'top', h=0.0042, smooth=11, plane=0.050, tone=lambda p, n: 1.10)
    trimmed(F, 'mantleTrim', mt, lambda P: np.where(P[:, 1] > 0.845, -1.0, mhem(P)), 0.020, 260, wm, on='mantle')
    long_sleeve(F, [(0.220, 0.712, 0.056), (0.236, 0.620, 0.062), (0.246, 0.500, 0.090)], 'top', 'trim')
    hands(F, 'hand', 1.08, 640)
    cordz = lambda x, y: touch(mt, (x, y, 0.4), (0, 0, -1))[2]
    for x, y, l in ((-0.086, 0.784, 0.046), (-0.050, 0.758, 0.050), (0.050, 0.758, 0.050), (0.086, 0.784, 0.046)):
        F.add('tooth', lock((x, y, cordz(x, y) + 0.004), (x * 1.02, y - l * 0.5, cordz(x, y - l * 0.5) + 0.013), (x * 0.92, y - l, cordz(x, y - l) + 0.006), 0.0130, 0.010, (0, 0, 1), end=0.08), 40, w_trunk, 'fixed', h=0.0028, col=BONE_C, smooth=24)
    zt = touch(solid0, (0, 0.712, 0.4), (0, 0, -1))[2] + 0.016
    F.add('charm', cut(U(ball((0, 0.716, zt), (0.026, 0.025, 0.018)), block((0, 0.690, zt), (0.013, 0.014, 0.011), 0.005), k=0.006), *[ball((q * 0.010, 0.712, zt + 0.018), (0.0072, 0.0078, 0.009)) for q in (1, -1)], k=0.002), 150, w_trunk, 'fixed', h=0.0026, col=BONE_C, smooth=20)
    # ── A rope for a belt, vials and a little skull hung from it ──
    rope = turned([(0.452, 0.174, 0.150, 0.140), (0.470, 0.176, 0.152, 0.142), (0.488, 0.174, 0.150, 0.140)], 2.5, r=0.006)
    F.add('belt', bent(rope, lambda P: 0.0045 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 22 + P[:, 1] * 160), 0.008), 420, w_waist, 'belt', h=0.0036, smooth=18)
    F.add('ropeEnd', U(ball((-0.050, 0.470, 0.156), 0.021), chain([(-0.050, 0.460, 0.162, 0.0095), (-0.056, 0.400, 0.178, 0.0085), (-0.052, 0.352, 0.186, 0.012)]), k=0.004), 100, lambda p: mix(bone('hips'), bone('legL'), 0.35 * ramp(p[1], 0.42, 0.33)), 'belt', h=0.0034, smooth=18)
    for x, z, c, s in ((0.112, 0.138, (0.10, 0.36, 0.30), 1.0), (0.155, 0.103, (0.10, 0.22, 0.32), 0.9)):
        F.add('vial', U(ball((x, 0.408, z), (0.026 * s, 0.028 * s, 0.024 * s)), cone((x, 0.425, z), (x, 0.446, z), 0.011, 0.011), k=0.004), 70, w_waist, 'fixed', h=0.0032, col=c, smooth=20, plane=0.018, tone=lambda p, n: 1.0 if p[1] < 0.424 else 1.7)
        F.add('cork', cone((x, 0.446, z), (x, 0.458, z), 0.0160, 0.0150), 20, w_waist, 'belt', h=0.0032)
    # ── The robe's skirt to the knee, open in front ──
    split_skirt(F, 1.02, 0.232, gap=0.066, ragged=0.012)
    legs(F, 460)
    return F

def overseer():
    F = Figure('look:goblinOverseer')
    goblin_head(F)
    # ── A red helmet over a goblin's skull, gold round the face, a nasal, a low crest ──
    hl = U(ball((0, 1.060, -0.008), (0.150, 0.124, 0.154)), cone((0, 1.05, -0.010), (0, 0.930, -0.022), 0.148, 0.142), k=0.02)
    face_ = poly2([(-0.118, 1.082), (0.118, 1.082), (0.104, 1.00), (0.100, 0.84), (-0.100, 0.84), (-0.104, 1.00)])
    ears_ = lambda P: np.hypot((P[:, 1] - 1.028) * 0.80, P[:, 2] + 0.010) - 0.050
    hg = lambda P: np.maximum(np.maximum(np.where(P[:, 2] > 0.045, -face_(P[:, :2]), -1.0), np.where(P[:, 2] > 0.03, 0.872, 0.900) - P[:, 1]), -ears_(P))
    F.add('helm', where(shell(hl, -0.014, 0.0), hg, k=0.003), 1050, w_head, 'headCol', h=0.0048, smooth=11, plane=0.054)
    F.add('helmBand', where(shell(hl, -0.006, 0.0105), lambda P: np.maximum(np.abs(P[:, 1] - 1.096 + 0.10 * np.maximum(0.05 - P[:, 2], 0)) - 0.0155, 0.010 - P[:, 2]), k=0.002), 240, bone('head'), 'trim', h=0.0038, smooth=22)
    F.add('cheekPlate', plate([(-0.030, 0.085), (0.052, 0.085), (0.050, -0.040), (0.018, -0.096), (-0.018, -0.070)], (0.143, 0.975, 0.058), (-0.24, 0, 1), (0.02, 1, 0), 0.0090, 0.004), 90, bone('head'), 'headCol', h=0.0038, mirror=True, smooth=18, tone=lambda p, n: 0.94)
    zn = touch(hl, (0, 1.100, 0.4), (0, 0, -1))[2]
    F.add('nasal', plate([(-0.022, 1.125), (0.022, 1.125), (0.016, 1.060), (0.010, 1.022), (-0.010, 1.022), (-0.016, 1.060)], (0, 0, zn + 0.018), (1, 0, 0), (0, 1, 0.02), 0.0110, 0.004), 90, bone('head'), 'trim', h=0.0034, smooth=20, tone=lambda p, n: 1.12)
    arc = [(0.128, 1.128), (0.148, 1.166), (0.090, 1.214), (0.010, 1.232), (-0.070, 1.216), (-0.136, 1.158), (-0.166, 1.080), (-0.140, 1.080), (-0.108, 1.140), (-0.050, 1.170), (0.020, 1.176), (0.080, 1.160)]
    F.add('crest', plate(arc, (0, 0, 0), (0, 0, 1), (0, 1, 0), 0.0165, 0.005), 220, bone('head'), 'trim', h=0.0040, smooth=20)
    # ── A leather jerkin edged in gold ──
    solid0 = jerkin(F, body_rows(1.06, 1.08, 1.06, 0.014), 1.0, 640)
    F.add('placket', where(shell(solid0, -0.005, 0.008), lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - 0.0165, -P[:, 2]), np.maximum(0.49 - P[:, 1], P[:, 1] - 0.760)), k=0.003), 70, w_trunk, 'trim', h=0.0034, smooth=20, inlay=('tunic', (lambda P: np.abs(P[:, 0]) - 0.0165, lambda P: np.maximum(-P[:, 2], P[:, 1] - 0.760))))
    baldric(F, solid0, -0.62, 0.78, 0.625, 0.022)
    zc = lambda x, y: touch(solid0, (x, y, 0.4), (0, 0, -1))[2]
    kx, ky = -0.078, 0.668; kz = zc(kx, ky) + 0.020
    ring_ = Field(lambda P: np.hypot(np.hypot(P[:, 0] - kx, P[:, 1] - ky) - 0.026, P[:, 2] - kz) - 0.0055, (kx - 0.04, ky - 0.04, kz - 0.01), (kx + 0.04, ky + 0.04, kz + 0.01))
    F.add('keys', U(ring_, *[U(chain([(kx + dx, ky - 0.026, kz + 0.002, 0.0055), (kx + dx * 1.9, ky - 0.092, kz + 0.008, 0.0050)]), block((kx + dx * 1.9 + 0.008, ky - 0.084, kz + 0.008), (0.010, 0.008, 0.0042), 0.002), k=0.001) for dx in (-0.014, 0.0, 0.014)], k=0.001), 240, w_trunk, 'metal', h=0.0028, smooth=22)
    bare_forearms(F, 'skin', 1.04); short_sleeve(F, 'bottom', None, 220, 0.96)
    pauldron(F, 1.10, 'leather', 'trim', tris=620, lames=1)
    F.add('spike', cone((0.262, 0.838, 0.0), (0.300, 0.900, 0.0), 0.026, 0.003), 40, lambda p: mix(bone('torso'), bone('armR'), 0.55), 'gold', h=0.0036, mirror=True, smooth=24, plane=0.03)
    bracers(F, 'leather', 'metal', 300, 1.05)
    hands(F, 'leather', 1.10, 700)
    bf = belt(F, BELT, frame_buckle(F, 0.056, 0.048, 'gold'), 280)
    c_, n_, u_ = np.array([-0.196, 0.352, 0.136]), np.array([-0.72, 0, 0.69]), np.array([0.69, 0, 0.72])
    coil = [(lambda P, r=r, o=o: np.hypot(np.hypot((P - c_) @ u_, (P[:, 1] - 0.352) * 0.72) - r, (P - c_) @ n_ - o) - 0.0088) for r, o in ((0.046, 0.0), (0.054, 0.013), (0.049, 0.026))]
    F.add('rope', Field(lambda P: np.minimum(np.minimum(coil[0](P), coil[1](P)), coil[2](P)), (-0.30, 0.25, 0.02), (-0.09, 0.46, 0.26)), 420, lambda p: mix(bone('hips'), bone('legL'), 0.4 * ramp(p[1], 0.42, 0.30)), 'belt', h=0.0040, smooth=18, tone=lambda p, n: 1.45)
    split_skirt(F, 1.04, 0.282)
    legs(F, 500)
    cape(F, 'cape', 760, 520, 'cowl')
    broad(F, 1.10)
    return F

# ─── The whistle's gnome ────────────────────────────────────────────────────

def gnome():
    F = Figure('look:gnome')
    _, skull, _ = human_head(F, jaw=1.08, nose=1.35, brow=BROW_BUSHY, brow_out=0.0092, tris=1500)
    beard(F, skull, 0.742, 0.074, 660)
    short_hair(F, 'hair', 300, 1.030)
    wizard_hat(F, 1.060, 1.415, 0.240, 0.075, band='belt')
    solid0 = jerkin(F, body_rows(1.06, 1.12, 1.10, 0.030), 1.1, 680)
    round_collar(F, solid0)
    short_sleeve(F, 'top', 'top', 300, 1.10)
    for q in F.pieces:
        if q['name'] == 'sleeveTrim': q.update(tone=lambda p, n: 1.45)
    bare_arms(F, 340, 0.99)
    hands(F, 'skin', 1.08, 720)
    belt(F, [(y, x * 1.03, a * 1.13, b * 1.05) for y, x, a, b in BELT], frame_buckle(F, 0.056, 0.048, 'gold'), 280)
    split_skirt(F, 1.06, 0.300, trim=None, gap=0.010, ragged=0.012)
    legs(F, 470)
    return F

# ─── The caravan's guards ───────────────────────────────────────────────────

# Hair goes up behind the turned-up rim and no further: above it, it came through the cap.
under_rim = lambda P: 1.046 - 0.075 * smooth_(0.04 - P[:, 2], 0.0, 0.10)

def leather_cap(F, role='headCol'):
    """A stitched cap: a peak edged pale, flaps before the ears with a stud, a turned-up rim behind."""
    hl = round_cap()
    rim_ = lambda P: 1.022 - 0.075 * smooth_(0.04 - P[:, 2], 0.0, 0.10) - P[:, 1]
    F.add('cap', where(shell(hl, -0.014, 0.0), rim_, k=0.003), 560, bone('head'), role, h=0.0044, smooth=11, plane=0.046)
    F.add('capRim', where(shell(hl, -0.005, 0.0100), lambda P: np.maximum(np.maximum(rim_(P), -rim_(P) - 0.044), P[:, 2] - 0.030), k=0.003), 200, bone('head'), role, h=0.0040, smooth=16, tone=lambda p, n: 0.84)
    out = [(-0.112, 0.060), (-0.098, 0.128), (-0.052, 0.176), (0, 0.190), (0.052, 0.176), (0.098, 0.128), (0.112, 0.060)]
    pk = lambda P: P[:, 1] - 1.030 + 0.16 * (P[:, 2] - 0.10) + 0.9 * P[:, 0] ** 2 * 3
    g = poly2(out + [(0.080, 0.050), (-0.080, 0.050)])
    F.add('peak', Field(lambda P: np.maximum(np.maximum(np.abs(pk(P)) - 0.0085, g(P[:, [0, 2]])), 0.004 - grown(hl, -0.010)(P)), (-0.13, 0.96, 0.04), (0.13, 1.06, 0.20)), 220, bone('head'), 'trim', h=0.0040, smooth=18)
    F.add('flap2', plate([(-0.026, 0.062), (0.026, 0.062), (0.022, -0.030), (0.0, -0.050), (-0.022, -0.030)], (0.118, 0.952, 0.030), (0, 0, 1), (0.02, 1, 0), 0.0085, 0.004), 80, bone('head'), role, h=0.0036, mirror=True, smooth=18, tone=lambda p, n: 0.9)
    F.add('capStud', ball((0.130, 0.916, 0.030), 0.0085), 24, bone('head'), 'gold', h=0.0030, mirror=True, smooth=24)

def smooth_(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def _guard(F, glove=True):
    solid0 = jerkin(F, body_rows(1.04, 1.04, 1.03, 0.008), 1.1, 700)
    round_collar(F, solid0)
    F.add('placket', where(shell(solid0, -0.005, 0.008), lambda P: np.maximum(np.maximum(np.abs(np.abs(P[:, 0]) - 0.0165) - 0.0070, -P[:, 2]), np.maximum(0.49 - P[:, 1], P[:, 1] - 0.722)), k=0.003), 110, w_trunk, 'trim', h=0.0032, smooth=20, inlay=('tunic', lambda P: np.where((P[:, 2] > 0) & (P[:, 1] < 0.722), np.abs(P[:, 0]) - 0.0235, 1.0)))
    arm_bands(F, solid0)
    baldric(F, solid0, 0.68, 0.73, 0.630, 0.022)
    x, y = 0.086, 0.700; z = touch(solid0, (x, y, 0.4), (0, 0, -1))[2]
    F.add('sun', plate(star(8, 0.050, 0.025), (x, y, z + 0.004), (1, 0, -0.40), (0, 1, -0.14), 0.0085, 0.002), 120, w_trunk, 'gold', h=0.0028, smooth=24)
    F.add('sunBoss', ball((x, y, z + 0.009), (0.024, 0.024, 0.012)), 50, w_trunk, 'gold', h=0.0028, smooth=22, plane=0.016, tone=lambda p, n: 1.18)
    long_sleeve(F, [(0.220, 0.712, 0.060), (0.236, 0.630, 0.062), (0.231, 0.560, 0.053)], 'top', None, 380)
    drop(F, 'arm')
    gauntlets(F, 'leather', 340); hands(F, 'leather' if glove else 'skin', 1.0, 700)
    bf = belt(F, BELT, frame_buckle(F, 0.056, 0.048, 'gold'), 280)
    pouch(F, 0.142, form=bf, turn=38, y=0.440, w=0.038, tall=0.046)
    split_skirt(F, 1.03, 0.286)
    legs(F, 480)

def guard_a():
    F = Figure('look:caravanGuard')
    _, skull, _ = human_head(F, jaw=1.10, nose=1.16, brow=BROW_BUSHY, tris=1500)
    beard(F, skull, 0.780, 0.080, 600)
    short_hair(F, 'hair', 380, under_rim); leather_cap(F)
    _guard(F); return F

def guard_b():
    F = Figure('look:caravanGuardB')
    human_head(F, jaw=1.06, nose=1.05, tone=stubble, tris=1700)
    short_hair(F, 'hair', 380, under_rim); leather_cap(F)
    _guard(F); return F

def guard_c():
    F = Figure('look:caravanGuardC')
    human_head(F, jaw=1.02, nose=1.0, tris=1700)
    cropped(F, 1500, 0.95)
    _guard(F, False); return F

# ─── The digger ─────────────────────────────────────────────────────────────

def miner():
    F = Figure('look:miner')
    _, skull, _ = human_head(F, jaw=1.12, nose=1.30, brow=BROW_BUSHY, ears=False, tris=1500)
    beard(F, skull, 0.745, 0.088, 700)
    # ── A dented brass helmet, a brow band and a nasal, cheek plates, a leather comb, a candle in a holder ──
    hl = U(ball((0, 1.022, -0.014), (0.136, 0.132, 0.152)), cone((0, 1.02, -0.020), (0, 0.930, -0.024), 0.137, 0.142), k=0.02)
    for x, y in ((0.080, 1.110), (-0.070, 1.095)): hl = cut(hl, ball(np.array(touch(hl, (x, y, 0.4), (0, 0, -1))) + (0, 0, 0.012), 0.017), k=0.004)
    F.add('helm', where(shell(hl, -0.014, 0.0), lambda P: np.where(P[:, 2] > 0.045, 1.012, 0.926) - P[:, 1], k=0.003), 700, bone('head'), 'headCol', h=0.0046, smooth=11, plane=0.050)
    F.add('helmBand', where(shell(hl, -0.006, 0.0095), lambda P: np.where(P[:, 2] > 0.045, np.abs(P[:, 1] - 1.026) - 0.013, np.abs(P[:, 1] - 0.942) - 0.014), k=0.002), 260, bone('head'), 'headCol', h=0.0040, smooth=20, tone=lambda p, n: 0.84)
    zn = touch(hl, (0, 1.020, 0.4), (0, 0, -1))[2]
    F.add('nasal', plate([(-0.015, 1.046), (0.015, 1.046), (0.011, 0.985), (0, 0.962), (-0.011, 0.985)], (0, 0, zn + 0.014), (1, 0, 0), (0, 1, 0), 0.0090, 0.003), 70, bone('head'), 'headCol', h=0.0032, smooth=20, tone=lambda p, n: 1.12)
    F.add('cheekPlate', plate([(-0.036, 0.040), (0.040, 0.040), (0.044, -0.028), (0.014, -0.062), (-0.024, -0.044)], (0.146, 0.946, 0.030), (0, 0, 1), (0.05, 1, 0), 0.0085, 0.004), 80, bone('head'), 'headCol', h=0.0036, mirror=True, smooth=18, tone=lambda p, n: 0.94)
    comb = [(0.070, 1.128), (0.066, 1.176), (0.020, 1.204), (-0.050, 1.206), (-0.120, 1.170), (-0.166, 1.100), (-0.182, 1.010), (-0.152, 1.010), (-0.110, 1.100), (-0.050, 1.140), (0.020, 1.146)]
    F.add('crest', plate(comb, (0, 0, 0), (0, 0, 1), (0, 1, 0), 0.0150, 0.005), 200, bone('head'), 'trim', h=0.0040, smooth=20)
    F.add('holder', U(plate([(-0.028, -0.028), (0.028, -0.028), (0.028, 0.028), (-0.028, 0.028)], (0, 1.058, zn + 0.030), (1, 0, 0), (0, 0, 1), 0.0065, 0.003), cone((0, 1.058, zn - 0.01), (0, 1.058, zn + 0.02), 0.009, 0.009), k=0.002), 60, bone('head'), 'metal', h=0.0034, smooth=22)
    F.add('candle', cone((0, 1.058, zn + 0.030), (0, 1.098, zn + 0.030), 0.0145, 0.0130), 50, bone('head'), 'fixed', h=0.0032, col=(0.78, 0.70, 0.54), smooth=24)
    F.add('flame', lock((0, 1.102, zn + 0.030), (0, 1.120, zn + 0.030), (0.002, 1.146, zn + 0.028), 0.0095, 0.0095, (0, 0, 1), end=0.05), 24, bone('head'), 'glow', h=0.0026, mat='glow')
    # ── A blue shirt, its sleeves rolled, under a leather apron ──
    solid0 = jerkin(F, body_rows(1.02, 1.05, 1.06, 0.022), 1.0, 620)
    short_sleeve(F, 'top', 'top', 300, 1.04); bare_forearms(F, 'skin', 1.0)
    for q in F.pieces:
        if q['name'] == 'sleeveTrim': q.update(tone=lambda p, n: 1.32)
    bib = poly2([(-0.076, 0.752), (0.076, 0.752), (0.118, 0.640), (0.128, 0.470), (-0.128, 0.470), (-0.118, 0.640)])
    F.add('bib', where(shell(solid0, -0.004, 0.0125), lambda P: np.maximum(bib(P[:, :2]), -P[:, 2]), k=0.003), 330, w_trunk, 'trim', h=0.0042, smooth=12, plane=0.050)
    F.add('braces', where(shell(solid0, -0.004, 0.0100), lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - 0.062 - 0.10 * np.maximum(P[:, 1] - 0.74, 0)) - 0.0125, np.where(P[:, 2] > 0, 0.735, 0.49) - P[:, 1]), k=0.002), 140, w_trunk, 'trim', h=0.0036, smooth=20, tone=lambda p, n: 0.78, inlay=('tunic', lambda P: np.where((P[:, 1] > 0.735) | (P[:, 2] < 0), np.abs(np.abs(P[:, 0]) - 0.066) - 0.0125, 1.0)))
    zp = touch(solid0, (0, 0.625, 0.4), (0, 0, -1))[2]
    F.add('pocket', plate([(-0.048, 0.034), (0.048, 0.034), (0.046, -0.018), (0.030, -0.034), (-0.030, -0.034), (-0.046, -0.018)], (0, 0.628, zp + 0.015), (1, 0, 0), (0, 1, -0.05), 0.0085, 0.004, dish=lambda uv: -1.6 * uv[:, 0] ** 2), 80, w_trunk, 'trim', h=0.0036, smooth=18, tone=lambda p, n: 1.12)
    gauntlets(F, 'leather', 340); hands(F, 'leather', 1.02, 700)
    belt(F, BELT, None, 280)
    zb = touch(turned(BELT, 2.5), (0, 0.471, 0.4), (0, 0, -1))[2]
    F.add('buckle', block((0, 0.471, zb + 0.010), (0.034, 0.030, 0.011), 0.005), 60, w_waist, 'metal', h=0.0034, smooth=20)
    K = [(0.255, 0.206, 0.196, 0.150), (0.30, 0.200, 0.188, 0.150), (0.36, 0.192, 0.174, 0.148), (0.42, 0.182, 0.158, 0.144), (0.47, 0.172, 0.148, 0.136)]
    lap = poly2([(-0.128, 0.470), (0.128, 0.470), (0.138, 0.300), (0.100, 0.262), (-0.100, 0.262), (-0.138, 0.300)])
    F.add('apron', where(shell(turned(K, 2.5), -0.014, 0.0), lambda P: np.maximum(lap(P[:, :2]), -P[:, 2]), k=0.003), 300, w_hem, 'trim', h=0.0042, smooth=12, plane=0.050)
    x = 0.196
    F.add('mallet', U(block((x, 0.478, 0.040), (0.024, 0.022, 0.036), 0.005), k=0), 60, w_waist, 'metal', h=0.0034, smooth=20)
    F.add('malletGrip', cone((x, 0.470, 0.040), (x + 0.010, 0.335, 0.046), 0.0115, 0.0130), 40, lambda p: mix(bone('hips'), bone('legR'), 0.5 * ramp(p[1], 0.42, 0.34)), 'wood', h=0.0034, smooth=24)
    legs(F, 480)
    broad(F, 1.15)
    return F

FIGURES.update({'look:miner': miner, 'look:banditArcher': bandit_archer, 'look:banditArcherSkull': archer_skull, 'look:banditChief': chief, 'look:goblinShaman': shaman, 'look:goblinOverseer': overseer, 'look:gnome': gnome,
                'look:caravanGuard': guard_a, 'look:caravanGuardB': guard_b, 'look:caravanGuardC': guard_c})
HELD_FINE.update({'look:banditArcher': 'bow', 'look:banditArcherSkull': 'bow', 'look:banditChief': 'axe', 'look:goblinShaman': 'staff', 'look:goblinOverseer': 'hammer', 'look:gnome': 'dagger'})

_ARCH = dict(sleeve=34, mantle=120, strapBuckle=14, quiver=60, quiverBand='inlay', shaft=6, fletch=4, pouch=14, flap=8, skirt=100, trousers=50, tunic=80, gauntlet=Tube(8, (0.03, 0.72, 0.97)))
_GOB = dict(ear=30, head=360, eye=(12, 80), pupil=8, glint=0, lid=(10, 80), brow=12, mouth=10, tusk=8)
_GRD = dict(tunic=120, placket='inlay', armBand='inlay', sun=16, sunBoss=8, sleeve=40, pouch=14, flap=8, skirt=100, trousers=52, buckle=30, cuff=30)
LOW['look:banditArcher'] = {**_HEAD, **_BODY, **_ARCH, **dict(head=(240, 75), mask=80, hood=210)}
LOW['look:banditArcherSkull'] = {**_HEAD, **_BODY, **_ARCH, **dict(head=(150, 75), socket=40, skullMask=300, hair=280)}
LOW['look:banditChief'] = {**_HEAD, **_BODY, **dict(head=(240, 75), beard=130, moustache=26, braid=20, tie=0, helm=64, helmBand=60, stud=0, horn=26, hornRing=0, tunic=72, placket='inlay', stud2=8, sleeve=24, arm=16, pad=58,
    bracer=Tube(8, (0.03, 0.97)), bracerRim=Tube(8, (0.05, 0.95)), furCuff=26, buckle=16, bossSkull=50, skirt=90, trousers=44, cuff=26, drape=80, furCollar=104, clasp=8)}
LOW['look:goblinShaman'] = {**_GOB, **_BODY, **dict(head=330, ear=26, hook=14, hat=78, brim=64, hatBand='inlay', bead=12, tunic=60, placket='inlay', mantle=66, mantleTrim='inlay', sleeve=44, arm=10, tooth=6, charm=26,
    belt=Tube(12, (0.05, 0.84)), ropeEnd=14, vial=12, cork=0, skirt=92, trousers=30, boot=56, cuff=24)}
LOW['look:goblinOverseer'] = {**_GOB, **_BODY, **dict(head=330, ear=26, helm=160, helmBand=30, cheekPlate=12, nasal=12, crest=36, tunic=84, placket='inlay', keys=40, arm=16, sleeve=22, pad=54, spike=6, bracer=Tube(8, (0.03, 0.97)), bracerRim=Tube(8, (0.05, 0.95)),
    rope=60, skirt=96, trousers=46, boot=58, cuff=26, cowl=80, drape=80)}
LOW['look:gnome'] = {**_HEAD, **_BODY, **dict(head=(260, 75), beard=130, moustache=26, hair=40, hat=90, brim=70, hatBand='inlay', bead=12, tunic=100, sleeve=30, sleeveTrim='inlay', arm=40, skirt=90, trousers=46, boot=58, cuff=26)}
LOW['look:caravanGuard'] = {**_HEAD, **_BODY, **_GRD, **dict(head=(260, 75), beard=120, moustache=26, hair=60, cap=80, capRim=40, peak=26, flap2=10, capStud=0)}
LOW['look:caravanGuardB'] = {**_HEAD, **_BODY, **_GRD, **dict(head=(340, 75), hair=60, cap=80, capRim=40, peak=26, flap2=10, capStud=0)}
LOW['look:caravanGuardC'] = {**_HEAD, **_BODY, **_GRD, **dict(head=(340, 75), hair=340)}
LOW['look:miner'] = {**_HEAD, **_BODY, **dict(head=(240, 75), beard=130, moustache=26, helm=90, helmBand=50, nasal=10, cheekPlate=10, crest=34, holder=10, candle=10, flame=8, tunic=70, sleeve=26, sleeveTrim='inlay', arm=16, bib=50,
    braces='inlay', pocket=10, buckle=12, apron=44, mallet=12, malletGrip=8, trousers=54, boot=58, cuff=26)}
