"""
The figures the kit is cut from (roadmap #300, `assembly.py`): one for each kind of clothes, head and body the townspeople, teachers,
traders, players and big foes wear, after the archetypes' sheets. Each stands on a plain rig (`KIT_REF`: no bulk, nothing held), so its
pieces fit every other's. Names start with `kit:`; none of them is a character of its own.
"""
KIT_REF = 'look:villager'
_ref_of = ref_of
def ref_of(char):
    """A kit figure stands on the plain rig, in its archetype's colours."""
    if not char.startswith('kit:'): return _ref_of(char)
    if char not in _REFS:
        r = Ref(KIT_REF); r.id = char; name = char[4:]
        path = os.path.join(REF_DIR, 'look-' + name + '.json')
        if os.path.exists(path): r.role_rgb = json.load(open(path, encoding='utf8'))['roleRgb']
        _REFS[char] = r
    return _REFS[char]

def w_dress(p):
    """A skirt to the ankle: it swings with the legs a little and never folds between them."""
    k = 0.22 * smooth01((0.40 - p[1]) / 0.30); s = smooth01((p[0] + 0.12) / 0.24)
    return {b: v for b, v in (('hips', 1 - k), ('legR', k * s), ('legL', k * (1 - s))) if v > 1e-3}

_EARS = lambda: [ball((q * 0.128, 0.950, -0.024), (0.036, 0.040, 0.030)) for q in (1, -1)]
EARS_FREE = lambda f: cut(f, *_EARS(), k=0.004)

LINEN_K = (0.62, 0.53, 0.38)
# Brows of people who mean no harm: level and arched, a finger over the eye (the first level's cast all frown).
BROW_SOFT = [(0.0190, 0.9940), (0.0180, 1.0010), (0.0400, 1.0100), (0.0620, 1.0125), (0.0860, 1.0000), (0.0640, 1.0055), (0.0410, 1.0020), (0.0280, 0.9960)]
BROW_CALM = [(0.0150, 0.9900), (0.0140, 1.0050), (0.0400, 1.0130), (0.0680, 1.0150), (0.0940, 1.0000), (0.0930, 0.9930), (0.0660, 1.0010), (0.0400, 0.9985), (0.0260, 0.9920)]

# ─── Hair ───────────────────────────────────────────────────────────────────

def _front_locks(H, rows, low=0.985):
    """Locks over the brow and the temples: (from, bend, to, its z, half width); hair behind them down to `low`, before the ear."""
    H.mass = U(H.mass, where(H.whole, lambda P: np.maximum(np.maximum(low - P[:, 1] + 0.25 * np.maximum(P[:, 2], 0), P[:, 2] - 0.066), 0.066 - np.abs(P[:, 0])), k=0.010), k=0.006)
    for a, b, c, zc, w in rows:
        A = H.front(*a, -0.005)
        B = H.front(*b, 0.015) if abs(b[0]) < 0.09 else (b[0], b[1], (A[2] + zc) / 2 + 0.012)
        H.L.append(lock(A, B, (c[0], c[1], zc), w, 0.018, (b[0] * 3.0, (b[1] - 1.05) * 1.6, 0.65), end=0.05))

PARTED = [r for q in (1, -1) for r in (((q * 0.004, 1.112), (q * 0.058, 1.092), (q * 0.104, 1.018), 0.070, 0.033), ((q * 0.020, 1.120), (q * 0.098, 1.072), (q * 0.118, 0.972), 0.030, 0.034), ((q * 0.090, 1.030), (q * 0.119, 0.960), (q * 0.107, 0.890), 0.052, 0.018))]
SIDEWAYS = [((0.036, 1.116), (-0.030, 1.092), (-0.086, 1.012), 0.094, 0.036), ((0.046, 1.112), (0.004, 1.080), (-0.036, 1.024), 0.121, 0.029), ((0.040, 1.114), (0.072, 1.082), (0.094, 1.004), 0.088, 0.034),
            ((0.080, 1.070), (0.112, 0.990), (0.100, 0.880), 0.066, 0.026), ((-0.080, 1.070), (-0.114, 0.990), (-0.102, 0.872), 0.066, 0.028)]

def hair_bun(F):
    """Parted in the middle, combed up into a knot on the crown."""
    H = Hair(); _front_locks(H, PARTED)
    for az in (196, 218, 238, 256, 270, 284, 302, 322, 344): H.sweep(az, -14, 270, 60, 0.008, -0.004, 0.034, 0.013)
    F.add('hair', EARS_FREE(H.form()), 900, bone('head'), 'hair', h=0.0038, smooth=16)
    F.add('bun', U(ball((0, 1.158, -0.108), (0.058, 0.054, 0.056)), cone((0, 1.118, -0.082), (0, 1.140, -0.098), 0.036, 0.044), k=0.008), 130, lambda p: mix(bone('head'), bone('hairB'), 0.4 * ramp(p[1], 1.12, 1.17)), 'hair', h=0.0042, smooth=12, plane=0.038)

def _tail(H, side=0.0):
    T = []
    for dx, dz, y1, w in ((0.0, 0.0, 0.800, 0.050), (0.030, 0.006, 0.838, 0.036), (-0.030, 0.006, 0.826, 0.036), (0.0, -0.026, 0.846, 0.036)):
        T.append(lock((dx * 0.4 + side * 0.5, 1.085, -0.128), (dx + side * 0.8, 1.020, -0.252 + dz), (dx * 0.5 + side, y1, -0.196 + dz), w, 0.032, (dx * 8, 0.2, -1), end=0.06))
    return U(*T, k=0.006)

def hair_ponytail(F):
    """A fringe thrown to one side, the rest combed back and tied high; the tail swings."""
    H = Hair(); _front_locks(H, SIDEWAYS)
    for az in (194, 216, 236, 254, 270, 286, 304, 324, 346): H.sweep(az, -12, 270, 26, 0.008, -0.003, 0.034, 0.013)
    for az in (30, 90, 150): H.sweep(az, 62, 270, 44, 0.012, 0.0, 0.050, 0.014)
    F.add('hair', EARS_FREE(H.form()), 900, bone('head'), 'hair', h=0.0038, smooth=16)
    F.add('tail', _tail(H), 380, lambda p: mix(bone('head'), bone('hairB'), 0.75 * smooth01(ramp(p[1], 1.06, 0.92))), 'hair', h=0.0042, smooth=14)
    F.add('tie', placed(turned([(-0.014, 0.034, 0.034, 0.034), (0.014, 0.034, 0.034, 0.034)], 2.0, r=0.006), Matrix.Translation(Vector((0, 1.080, -0.152))) @ Matrix.Rotation(math.radians(62), 4, 'X')), 70, bone('head'), 'ribbon', h=0.0034, smooth=20)

def hair_long(F):
    """Parted hair that falls to the shoulders, before them and behind."""
    H = Hair(); _front_locks(H, PARTED)
    for az, y1 in ((206, 0.800), (230, 0.780), (252, 0.770), (274, 0.764), (296, 0.774), (318, 0.784), (338, 0.802)): H.fall(az, 1.040, az, y1, -0.004, 0.026, 0.044, 0.046, 0.022)
    for az in (186, 216, 246, 276, 306, 336): H.fall(az, 1.100, az + 3, 0.880, -0.006, 0.022, 0.030, 0.050, 0.020)
    for q in (1, -1): H.L.append(lock((q * 0.098, 1.040, 0.030), (q * 0.136, 0.930, 0.040), (q * 0.112, 0.800, 0.074), 0.036, 0.022, (q, 0.1, 0.5), end=0.06))
    for q in (1, -1):
        for z, z1, el in ((0.066, 0.030, 0.0), (0.020, -0.020, 0.0), (-0.030, -0.070, 0.0)):
            a = np.array(touch(H.whole, (q * 0.004, 1.3, z), (0, -1, 0))) - np.array([0, 0.006, 0])
            b = np.array(touch(H.whole, (q * 0.4, 1.105, (z + z1) / 2), (-q, 0, 0))) + np.array([q * 0.010, 0.012, 0])
            H.L.append(lock(a, b, (q * 0.132, 0.985, z1), 0.046, 0.018, (q, 0.9, 0), end=0.05))
    H.sweep(90, 88, 270, 20, 0.010, 0.012, 0.060, 0.018)
    F.add('hair', H.form(), 1150, lambda p: mix(bone('head'), bone('hairB'), 0.45 * smooth01(ramp(p[1], 0.95, 0.80)) * ramp(-p[2], -0.03, 0.04)), 'hair', h=0.0040, smooth=16)

def hair_spiky(F):
    """Hair that stands up on end, whatever the comb says."""
    H = Hair()
    _front_locks(H, [((0.040, 1.100), (0.010, 1.075), (-0.030, 1.026), 0.124, 0.028), ((0.060, 1.095), (0.080, 1.062), (0.094, 1.006), 0.084, 0.026), ((-0.030, 1.100), (-0.066, 1.070), (-0.096, 1.006), 0.082, 0.028)])
    for az, y1 in ((204, 0.914), (232, 0.900), (262, 0.910), (292, 0.900), (336, 0.914)): H.fall(az, 0.995, az, y1, -0.010, 0.014, 0.020, 0.038)
    for az, el, out in ((90, 58, 0.075), (38, 52, 0.090), (142, 52, 0.090), (90, 88, 0.110), (270, 60, 0.110), (322, 40, 0.105), (218, 40, 0.105), (270, 26, 0.100), (6, 26, 0.072), (174, 26, 0.072), (300, 6, 0.070), (240, 6, 0.070)):
        a = H.dome(az, el - 16, -0.016)[0]; c, d = H.dome(az, min(el + 10, 90), out); b = H.dome(az, el - 1, 0.036)[0]
        t = (c - a) / np.linalg.norm(c - a); s_ = np.cross(t, (0, 1, 0)); s_ = s_ / np.linalg.norm(s_) if np.linalg.norm(s_) > 0.1 else np.array([1.0, 0, 0])
        H.L.append(lock(a, b, c, 0.052, 0.034, np.cross(s_, t), end=0.03))
    F.add('hair', EARS_FREE(H.form()), 1100, w_hair, 'hair', h=0.0040, smooth=16)

# ─── On the head ────────────────────────────────────────────────────────────

def hair_smooth(F):
    """Hair combed close to the head, short at the nape: what a crown or a circlet sits on."""
    H = Hair(); _front_locks(H, [((0.044, 1.112), (0.010, 1.086), (-0.030, 1.046), 0.118, 0.032), ((0.030, 1.114), (-0.050, 1.082), (-0.092, 1.024), 0.082, 0.034), ((0.052, 1.108), (0.080, 1.074), (0.096, 1.020), 0.080, 0.030)])
    for az in (196, 220, 246, 270, 294, 320, 344): H.fall(az, 0.985, az, 0.900, -0.010, 0.006, 0.002, 0.034, 0.014)
    F.add('hair', EARS_FREE(H.form()), 760, bone('head'), 'hair', h=0.0040, smooth=16)

def crown_(F):
    """A heavy gold ring with five points, a red stone in front."""
    r0 = turned([(1.050, 0.122, 0.128, 0.146), (1.112, 0.130, 0.136, 0.154), (1.180, 0.138, 0.144, 0.162)], 2.0)
    a_ = lambda P: np.arctan2(P[:, 2] + 0.006, P[:, 0]) - math.pi / 2
    top = lambda P: P[:, 1] - 1.102 - 0.058 * np.maximum(0, 1 - np.abs(np.mod(a_(P) * 7 / (2 * math.pi) + 0.5, 1) - 0.5) * 3.4)
    F.add('crown', where(shell(r0, -0.011, 0.0), lambda P: np.maximum(1.056 - P[:, 1], top(P) * 0.7), k=0.003), 520, bone('head'), 'gold', h=0.0036, smooth=20)
    F.add('crownRim', where(shell(r0, -0.004, 0.0075), lambda P: np.minimum(np.abs(P[:, 1] - 1.064) - 0.0085, np.abs(P[:, 1] - 1.088) - 0.0050), k=0.002), 260, bone('head'), 'gold', h=0.0034, smooth=22, tone=lambda p, n: 1.12, inlay=('crown', lambda P: P[:, 1] - 1.0725))
    F.add('gem', ball((0, 1.082, 0.139), (0.0170, 0.0200, 0.0110)), 60, bone('head'), 'fixed', h=0.0026, col=(0.62, 0.030, 0.060), smooth=20, plane=0.013, tone=lambda p, n: 1.2)

def circlet_(F):
    """A thin band across the brow, a stone set in its point."""
    H = Hair(); f = grown(H.whole, 0.018)
    line = lambda P: P[:, 1] - 1.046 - 0.10 * np.maximum(0, 0.03 - np.abs(P[:, 0])) * (P[:, 2] > 0) + 0.06 * np.minimum(P[:, 2] - 0.10, 0)
    F.add('circlet', where(shell(f, -0.012, 0.004), lambda P: np.abs(line(P)) - 0.0095, k=0.002), 240, bone('head'), 'headCol', h=0.0034, smooth=22)
    z = touch(f, (0, 1.050, 0.4), (0, 0, -1))[2]
    F.add('gem', ball((0, 1.054, z + 0.006), (0.0150, 0.0200, 0.0100)), 60, bone('head'), 'glow', h=0.0026, smooth=20, plane=0.012, mat='glow')

def knit_cap(F):
    """A felt cap with a rolled brim and a nib on top."""
    f = U(ball((0, 1.040, -0.016), (0.128, 0.116, 0.146)), cone((0, 1.130, -0.020), (0.002, 1.196, -0.030), 0.046, 0.013), k=0.05)
    edge = lambda P: 1.026 - 0.115 * np.maximum(0.05 - P[:, 2], 0) - P[:, 1]
    for a in (30, 90, 150, 210, 270, 330):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); f = crease(f, [(c * 0.4, 1.050, s * 0.4 - 0.016), (c * 0.4, 1.110, s * 0.4 - 0.016)], 0.020, 0.0045, d=(-c, 0, -s))
    F.add('cap', where(shell(f, -0.018, 0.0), edge, k=0.004), 560, bone('head'), 'headCol', h=0.0044, smooth=11, plane=0.052)
    F.add('capRim', where(shell(f, -0.006, 0.0115), lambda P: np.maximum(edge(P), -edge(P) - 0.036), k=0.006), 300, bone('head'), 'headCol', h=0.0042, smooth=14, plane=0.04, tone=lambda p, n: 0.88)

# ─── Clothes ────────────────────────────────────────────────────────────────

def villager():
    """A laced shirt with its sleeves rolled, a belt with a pouch; a felt cap."""
    F = Figure('kit:villager')
    human_head(F, jaw=1.10, nose=1.12, brow=BROW_BUSHY, tone=stubble, tris=1700)
    short_hair(F); knit_cap(F)
    solid0 = jerkin(F, body_rows(1.03, 1.05, 1.05, 0.012), 1.1, 680)
    round_collar(F, solid0, role='top'); lacing(F, solid0, (0.712, 0.672))
    for q in F.pieces:
        if q['name'] == 'collar': q.update(tone=lambda p, n: 1.16)
    short_sleeve(F, 'top', 'top', 320, 1.05)
    for q in F.pieces:
        if q['name'] == 'sleeveTrim': q.update(tone=lambda p, n: 1.18)
    bare_forearms(F, 'skin', 0.98)
    hands(F, 'hand', 1.0, 720)
    bf = belt(F, BELT, frame_buckle(F, 0.056, 0.048, 'gold'), 280)
    pouch(F, -0.150, form=bf, turn=-42, y=0.440, w=0.040, tall=0.048)
    split_skirt(F, 1.03, 0.288, trim=None, gap=0.016, ragged=0.006)
    legs(F, 480)
    return F

def villager_f():
    """A laced bodice over a shirt with a collar, puffed sleeves, a long skirt with an apron."""
    F = Figure('kit:villagerF')
    human_head(F, jaw=0.98, nose=0.80, brow=BROW_SOFT, lip=LIP_SMILE, fem=True, tris=1900)
    hair_bun(F)
    rows = body_rows(0.93, 0.96, 0.92)
    form = U(turned(rows, 2.4), *[ball((q * 0.066, 0.684, 0.086), (0.066, 0.052, 0.048)) for q in (1, -1)], k=0.036)
    b = form
    for q in (1, -1): b = crease(crease(b, [(q * 0.150, 0.53, 0.3), (q * 0.090, 0.585, 0.3)], 0.030, 0.0045), [(q * 0.12, 0.53, -0.3), (q * 0.06, 0.61, -0.3)], 0.034, 0.005, d=(0, 0, 1))
    F.add('tunic', b, 620, w_trunk, 'top', h=0.0045, smooth=11, plane=0.052)
    yoke = poly2([(-0.019, 0.50), (0.019, 0.50), (0.024, 0.690), (0.060, 0.704), (0.064, 0.780), (0.086, 0.86), (-0.086, 0.86), (-0.064, 0.780), (-0.060, 0.704), (-0.024, 0.690)])
    inY = lambda P: np.where(P[:, 2] > 0, yoke(P[:, :2]), 1.0)
    F.add('yoke', where(shell(form, -0.004, 0.0045), inY, k=0.002), 170, w_trunk, 'bottom', h=0.0036, smooth=16, inlay=('tunic', inY))
    F.add('neckline', where(shell(form, -0.004, 0.0100), lambda P: np.maximum(np.abs(np.where(P[:, 2] > 0, yoke(P[:, :2]), 1.0) - 0.004) - 0.0055, P[:, 1] - 0.800), k=0.002), 240, w_trunk, 'top', h=0.0030, smooth=20, tone=lambda p, n: 0.74)
    lacing(F, grown(form, 0.006), (0.660, 0.620, 0.580, 0.542))
    col_ = turned([(0.764, 0.140, 0.106, 0.112), (0.800, 0.110, 0.092, 0.098), (0.846, 0.080, 0.078, 0.082)], 2.2, r=0.003)
    F.add('collar', where(shell(col_, -0.012, 0.004), lambda P: np.maximum(np.maximum(0.782 - 0.030 * np.clip(1 - np.abs(np.abs(P[:, 0]) - 0.052) / 0.040, 0, 1) * (P[:, 2] > 0) - P[:, 1], P[:, 1] - 0.838), np.where(P[:, 2] > 0, 0.004 + 0.55 * np.maximum(0.80 - P[:, 1], 0) - np.abs(P[:, 0]), -1.0)), k=0.002), 260, lambda p: mix(bone('torso'), bone('neck'), 0.35 * ramp(p[1], 0.79, 0.84)), 'bottom', h=0.0036, smooth=18)
    puff = U(cone((0.140, 0.748, 0), (0.210, 0.730, 0), 0.052, 0.058), ball((0.220, 0.712, 0), (0.078, 0.066, 0.080), rot=(0, 0, 16)), k=0.03)
    for pts in ([(0.255, 0.77, 0.3), (0.240, 0.70, 0.3)], [(0.200, 0.76, 0.3), (0.212, 0.69, 0.3)]): puff = crease(puff, pts, 0.026, 0.006)
    puff = crease(puff, [(0.230, 0.77, -0.3), (0.228, 0.69, -0.3)], 0.030, 0.006, d=(0, 0, 1))
    F.add('sleeve', puff, 170, w_shoulder, 'top', h=0.0044, mirror=True, smooth=11, plane=0.044)
    ax_, o_ = np.array([0.20, -0.98, 0.0]), np.array([0.224, 0.710, 0.0])
    cuf = cone((0.228, 0.690, 0), (0.240, 0.630, 0), 0.057, 0.063)
    F.add('sleeveTrim', cut(where(cuf, lambda P: np.abs((P - o_) @ ax_ - 0.066) - 0.015, k=0.003), cone((0.232, 0.665, 0), (0.246, 0.60, 0), 0.044, 0.056), k=0.002), 90, w_arm, 'trim', h=0.0038, mirror=True, smooth=18)
    bare_forearms(F, 'skin', 0.86)
    hands(F, 'hand', 0.92, 680)
    belt(F, [(0.440, 0.162, 0.138, 0.128), (0.474, 0.157, 0.133, 0.125), (0.510, 0.158, 0.134, 0.126)], None, 240, y=0.475)
    K = [(0.110, 0.268, 0.240, 0.246), (0.20, 0.240, 0.212, 0.216), (0.30, 0.206, 0.180, 0.180), (0.38, 0.176, 0.152, 0.148), (0.45, 0.152, 0.130, 0.122), (0.480, 0.146, 0.124, 0.116)]
    fold = lambda a, y: np.clip((0.45 - y) / 0.30, 0, 1) * (0.0105 * np.sin(a * 9 + 0.7 * np.sin(a * 2)) + 0.004 * np.sin(a * 17 + 1))
    sk = turned(K, 2.2, mod=fold)
    e = lambda P: 0.124 - P[:, 1]
    F.add('skirt', where(shell(sk, -0.015, 0.0), lambda P: np.maximum(e(P), P[:, 1] - 0.468), k=0.003), 1250, w_dress, 'top', h=0.0048, smooth=11, plane=0.056)
    trimmed(F, 'skirtTrim', sk, e, 0.024, 300, w_dress, on='skirt')
    ap = poly2([(-0.092, 0.48), (0.092, 0.48), (0.112, 0.36), (0.124, 0.212), (0.060, 0.196), (-0.060, 0.196), (-0.124, 0.212), (-0.112, 0.36)])
    inA = lambda P: np.where(P[:, 2] > 0, ap(P[:, :2]), 1.0)
    F.add('apron', where(Field(lambda P: np.maximum(sk(P) - 0.0100 * np.clip((0.452 - P[:, 1]) / 0.03, -0.6, 1), -0.005 - sk(P)), sk.lo - 0.01, sk.hi + 0.01), lambda P: np.maximum(inA(P), P[:, 1] - 0.462), k=0.003), 420, w_dress, 'bottom', h=0.0044, smooth=12, plane=0.045, inlay=('skirt', inA))
    legs(F, 460)
    drop(F, 'trousers')
    return F

# ─── Aprons ─────────────────────────────────────────────────────────────────

def apron(F, form, sk, bib, low, role='trim', stitch=0.86, pocket=None, tris=420):
    """A leather apron over the clothes: a bib on `form` (its outline above the belt) and a flap on the skirt `sk` (below it), with a
    painted seam; `pocket`: its outline on the bib."""
    gb, gl = poly2(bib), poly2(low)
    fr = lambda g: (lambda P: np.where(P[:, 2] > 0, g(P[:, :2]), 1.0))
    seam = lambda g: (lambda p, n: stitch if -0.0135 < g(np.array([[p[0], p[1]]]))[0] < -0.0065 else 1.0)
    F.add('bib', where(shell(form, -0.004, 0.0095), lambda P: np.maximum(fr(gb)(P), 0.482 - P[:, 1]), k=0.003), tris, w_trunk, role, h=0.0042, smooth=12, plane=0.050, tone=seam(gb), inlay=('tunic', fr(gb)))
    if pocket:
        gp = poly2(pocket)
        F.add('pocket', where(shell(grown(form, 0.012), -0.004, 0.0065), fr(gp), k=0.002), 110, w_trunk, role, h=0.0034, smooth=16, tone=lambda p, n: 1.10 * seam(gp)(p, n))
    F.add('flap_', where(Field(lambda P: np.maximum(sk(P) - 0.0115 * np.clip((0.452 - P[:, 1]) / 0.03, -0.6, 1), -0.005 - sk(P)), sk.lo - 0.02, sk.hi + 0.02), lambda P: np.maximum(fr(gl)(P), P[:, 1] - 0.462), k=0.003), tris, w_hem, role, h=0.0044, smooth=12, plane=0.050, tone=seam(gl))
    return fr(gb)

def braces(F, form, x0, y0, x1, half=0.017, role='trim', tone=0.88):
    """Two straps from a bib's corners (x0, y0) over the shoulders (at x1) and down to the belt behind."""
    X = lambda P: np.where(P[:, 2] > 0, x0 + (x1 - x0) * np.clip((P[:, 1] - y0) / (0.80 - y0), 0, 1), x1 * (0.55 + 0.45 * np.clip((P[:, 1] - 0.50) / 0.30, 0, 1)))
    F.add('brace', where(shell(form, -0.004, 0.0135), lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - X(P)) - half, np.where(P[:, 2] > 0, y0 - 0.022, 0.480) - P[:, 1]), k=0.003), 320, w_trunk, role, h=0.0038, smooth=18, tone=lambda p, n: tone, inlay=('tunic', lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - X(P)) - half, np.where(P[:, 2] > 0, y0 - 0.022, 0.480) - P[:, 1])))

def brim_hat(F, y=1.052, brim=0.232, tall=0.115, role='headCol', band='trim', curl=0.030):
    """A round hat with a wide soft brim, a band round its crown."""
    r_ = lambda P: np.hypot(P[:, 0], P[:, 2] + 0.012)
    lift = lambda P: P[:, 1] - 0.14 * P[:, 2] - y + curl * (np.clip(r_(P) - 0.13, 0, 1) / 0.10) ** 1.5 - 0.010 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 2 + 0.6) * np.clip((r_(P) - 0.13) / 0.08, 0, 1)
    cr = U(cone((0, y - 0.010, -0.012), (0, y + tall * 0.55, -0.022), 0.139, 0.122), ball((0, y + tall * 0.45, -0.022), (0.122, tall * 0.62, 0.124)), k=0.02)
    cr = crease(cr, [(0, y + tall * 1.05, 0.055), (0, y + tall * 1.02, -0.02), (0, y + tall * 1.05, -0.085)], 0.030, 0.007, d=(0, -1, 0))
    under = ball((0, y - 0.060, -0.016), (0.110, 0.118, 0.116))
    F.add('hat', where(cut(cr, under, k=0.004), lambda P: 0.004 - lift(P), k=0.003), 460, bone('head'), role, h=0.0048, smooth=12, plane=0.055)
    F.add('brim', cut(Field(lambda P: np.maximum(np.abs(lift(P)) * 0.92 - 0.0085, r_(P) - brim - 0.006 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 5)), (-brim - 0.02, y - 0.12, -brim - 0.04), (brim + 0.02, y + 0.08, brim + 0.02)), ball((0, y - 0.050, -0.012), (0.098, 0.110, 0.108)), k=0.003), 420, bone('head'), role, h=0.0050, smooth=16, plane=0.055, tone=lambda p, n: 1.0 if n[1] > 0 else 0.66)
    F.add('hatBand', where(shell(cr, -0.004, 0.0075), lambda P: np.abs(lift(P) - 0.026) - 0.018, k=0.002), 180, bone('head'), band, h=0.0040, smooth=20, inlay=('hat', lambda P: lift(P) - 0.044))

def farmer():
    """A smile under a straw hat, a shirt with rolled sleeves, a leather apron on braces."""
    F = Figure('kit:farmer')
    human_head(F, jaw=1.10, nose=1.30, brow=BROW_CALM, lip=[(x * 1.12, y) for x, y in LIP_SMILE], tris=1700)
    cropped(F, 900, 0.7); brim_hat(F)
    for q in F.pieces:
        if q['name'] == 'hair': q['f'] = where(q['f'], lambda P: P[:, 1] - 0.14 * P[:, 2] - 1.046, k=0.004)
    rows = body_rows(1.02, 1.04, 1.04, 0.012)
    form = jerkin(F, rows, 1.0, 600); round_collar(F, form, role='top')
    short_sleeve(F, 'top', 'top', 320, 1.04)
    for q in F.pieces:
        if q['name'] in ('sleeveTrim', 'collar'): q.update(tone=lambda p, n: 1.16)
    bare_forearms(F, 'skin', 1.0); hands(F, 'hand', 1.0, 720)
    sk = split_skirt(F, 1.02, 0.352, tris=460, trim=None, gap=0.0)
    apron(F, form, sk, [(-0.088, 0.700), (0.088, 0.700), (0.112, 0.600), (0.150, 0.540), (0.156, 0.46), (-0.156, 0.46), (-0.150, 0.540), (-0.112, 0.600)],
          [(-0.150, 0.47), (0.150, 0.47), (0.152, 0.270), (0.080, 0.258), (0.062, 0.276), (0.046, 0.256), (-0.146, 0.268)], pocket=[(-0.044, 0.655), (0.044, 0.655), (0.044, 0.610), (0, 0.592), (-0.044, 0.610)])
    braces(F, grown(form, 0.002), 0.076, 0.690, 0.100)
    belt(F, BELT, frame_buckle(F, 0.056, 0.048, 'belt'), 280)
    for q in F.pieces:
        if q['name'] == 'buckle': q.update(tone=lambda p, n: 1.5)
    legs(F, 480)
    return F

def cross_braces(F, form, x0, y0, half=0.0175, role='belt', tone=0.92):
    """Two straps from a bib's corners over the shoulders, crossed behind."""
    def f(P, q):
        front = P[:, 0] * q - (x0 + 0.012 * np.clip((P[:, 1] - y0) / 0.1, 0, 1))
        back = (P[:, 0] * q - 0.100 + (0.800 - P[:, 1]) * 0.68) * 0.83
        return np.where(P[:, 2] > 0.0, np.maximum(np.abs(front) - half, y0 - 0.020 - P[:, 1]), np.maximum(np.abs(back) - half, 0.480 - P[:, 1]))
    X = lambda P: np.minimum(f(P, 1), f(P, -1))
    F.add('brace', where(shell(form, -0.004, 0.0140), X, k=0.003), 420, w_trunk, role, h=0.0038, smooth=18, tone=lambda p, n: tone, inlay=('tunic', X))

def smith():
    """Bald, a full brown beard, a dark leather apron on crossed straps, gloves to the elbow."""
    F = Figure('kit:smith')
    _, skull, _ = human_head(F, jaw=1.10, nose=1.30, brow=BROW_BUSHY, brow_out=0.0100, tris=2000)
    for q in F.pieces:
        if q['name'] == 'mouth': q['f'] = where(q['f'], lambda P: P[:, 1] - 0.900, k=0)
    beard(F, skull, 0.752, 0.092, 700, role='beard')
    form = jerkin(F, body_rows(1.05, 1.06, 1.06, 0.012), 1.0, 600); round_collar(F, form, role='top')
    short_sleeve(F, 'top', 'top', 320, 1.08)
    for q in F.pieces:
        if q['name'] in ('sleeveTrim', 'collar'): q.update(tone=lambda p, n: 0.86)
    bare_arms(F, 300, 1.0); gauntlets(F, 'hand', 310); hands(F, 'hand', 1.0, 720)
    sk = split_skirt(F, 1.04, 0.340, tris=460, trim=None, gap=0.0)
    apron(F, form, sk, [(-0.100, 0.712), (0.100, 0.712), (0.118, 0.620), (0.158, 0.550), (0.164, 0.46), (-0.164, 0.46), (-0.158, 0.550), (-0.118, 0.620)],
          [(-0.160, 0.47), (0.160, 0.47), (0.158, 0.262), (0.066, 0.244), (0.052, 0.274), (0.038, 0.242), (-0.070, 0.240), (-0.150, 0.262)], stitch=0.78)
    cross_braces(F, grown(form, 0.002), 0.086, 0.704)
    bf = belt(F, BELT, None, 280)
    for x in (-0.100, 0.100): z = touch(bf, (x, 0.471, 0.4), (0, 0, -1))[2]; F.add('loop', block((x, 0.471, z + 0.004), (0.0125, 0.045, 0.009), 0.004, rot=(0, math.degrees(math.atan2(x, 0.34)), 0)), 50, w_waist, 'belt', h=0.0034, smooth=20, tone=lambda p, n: 1.25)
    z = touch(bf, (0.0, 0.471, 0.4), (0, 0, -1))[2]
    legs(F, 480)
    return F

def felt_hat(F, y=1.050, brim=0.238, role='headCol', band='gold'):
    """A traveller's hat: a stiff wide brim turned up at the sides, a pinched crown, a band with a feather in it."""
    r_ = lambda P: np.hypot(P[:, 0], P[:, 2] + 0.012)
    lift = lambda P: P[:, 1] - 0.10 * P[:, 2] - y - 0.026 * (np.abs(P[:, 0]) / brim) ** 2.4 + 0.012 * np.clip(r_(P) - 0.13, 0, 1) / 0.10
    cr = U(turned([(y - 0.010, 0.137, 0.140, 0.152), (y + 0.050, 0.128, 0.132, 0.146), (y + 0.118, 0.106, 0.112, 0.128)], 2.3), k=0)
    cr = crease(cr, [(0, y + 0.130, 0.080), (0, y + 0.122, -0.02), (0, y + 0.130, -0.085)], 0.046, 0.022, d=(0, -1, 0))
    for q in (1, -1): cr = crease(cr, [(q * 0.040, y + 0.116, 0.3), (q * 0.062, y + 0.060, 0.3)], 0.034, 0.010)
    F.add('hat', where(cut(cr, ball((0, y - 0.096, -0.016), (0.112, 0.118, 0.118)), k=0.004), lambda P: 0.004 - lift(P), k=0.003), 460, bone('head'), role, h=0.0048, smooth=12, plane=0.055)
    F.add('brim', cut(Field(lambda P: np.maximum(np.abs(lift(P)) * 0.92 - 0.0085, r_(P) - brim), (-brim - 0.02, y - 0.08, -brim - 0.04), (brim + 0.02, y + 0.08, brim + 0.02)), ball((0, y - 0.050, -0.012), (0.098, 0.110, 0.108)), k=0.003), 380, bone('head'), role, h=0.0050, smooth=18, plane=0.060, tone=lambda p, n: 1.0 if n[1] > 0 else 0.62)
    F.add('hatBand', where(shell(cr, -0.004, 0.0075), lambda P: np.abs(lift(P) - 0.024) - 0.016, k=0.002), 180, bone('head'), band, h=0.0040, smooth=20, inlay=('hat', lambda P: lift(P) - 0.040))
    q0 = np.array([0.137, y + 0.018, -0.020])
    vane = [(0, 0), (0.012, 0.020), (0.022, 0.050), (0.021, 0.090), (0.010, 0.126), (0, 0.142), (-0.010, 0.118), (-0.016, 0.082), (-0.012, 0.040)]
    F.add('feather', plate(vane, tuple(q0), (0.72, -0.10, -0.68), (0.22, 0.96, -0.10), 0.0048, 0.002, dish=lambda uv: 0.05 * np.abs(uv[:, 0])), 70, lambda p: mix(bone('head'), bone('hairB'), 0.3), 'fixed', h=0.0030, col=(0.62, 0.60, 0.55), smooth=20, tone=lambda p, n: 0.55 if p[1] > y + 0.105 else 1.0)

def satchel(F, form, turn=62.0):
    """A bag on a strap across the chest, at his right hip."""
    f = grown(form, 0.0)
    baldric(F, f, 0.62, 0.785, 0.560, 0.0165, low=0.480)
    x, y, z = 0.184, 0.408, 0.020
    F.add('bag', block((x, y, z), (0.052, 0.056, 0.025), 0.010, rot=(0, turn, 8), taper=(0.92, 0.88)), 110, bone('hips'), 'leather', h=0.0038, smooth=14)
    n = np.array([math.sin(math.radians(turn)), 0, math.cos(math.radians(turn))])
    c = np.array([x, y + 0.033, z]) + n * 0.013
    F.add('bagFlap', block(tuple(c), (0.056, 0.032, 0.020), 0.008, rot=(0, turn, 8)), 70, bone('hips'), 'leather', h=0.0038, smooth=16, tone=lambda p, n: 1.16)
    F.add('bagStud', ball(tuple(c + n * 0.021 + np.array([0, -0.018, 0])), (0.009, 0.010, 0.009)), 24, bone('hips'), 'gold', h=0.0028, smooth=22)

def trader():
    """A buttoned vest over a shirt with its sleeves rolled up, a satchel, a big belt; grey-bearded under a feathered hat."""
    F = Figure('kit:woodsTrader')
    _, skull, _ = human_head(F, jaw=1.08, nose=1.24, brow=BROW_BUSHY, brow_out=0.0095, tris=1700)
    for q in F.pieces:
        if q['name'] == 'mouth': q['f'] = where(q['f'], lambda P: P[:, 1] - 0.900, k=0)
    beard(F, skull, 0.722, 0.086, 700, role='beard'); short_hair(F); felt_hat(F)
    rows = body_rows(1.03, 1.05, 1.05, 0.014)
    form = turned(rows, 2.5)
    F.add('shirt', where(form, lambda P: 0.640 - P[:, 1], k=0.004), 170, w_trunk, 'fixed', col=LINEN_K, h=0.0050, smooth=12, plane=0.05, tone=lambda p, n: 1.0)
    V_ = poly2([(-0.012, 0.660), (0.012, 0.660), (0.070, 0.86), (-0.070, 0.86)])
    neck = lambda P: np.maximum(np.where(P[:, 2] > 0, -V_(P[:, :2]), -1.0), P[:, 1] - 0.796 + 0.20 * np.abs(P[:, 0]))
    arms = lambda P: 0.078 - np.sqrt((np.abs(P[:, 0]) - 0.236) ** 2 + (P[:, 1] - 0.742) ** 2)
    v = bent(form, lambda P: 0.0115 + 0.0 * P[:, 0], 0.02)
    for q in (1, -1): v = crease(crease(v, [(q * 0.150, 0.52, 0.3), (q * 0.095, 0.578, 0.3)], 0.034, 0.0055), [(q * 0.12, 0.52, -0.3), (q * 0.07, 0.60, -0.3)], 0.036, 0.0055, d=(0, 0, 1))
    v = groove(v, [(0.012, 0.48, 0.3), (0.012, 0.660, 0.3)], 0.0045, (0, 0, -1), 0.003, sink=0.001)
    F.add('tunic', where(both_of(v, bent(form, lambda P: 0.03 + 0 * P[:, 0], 0.04)), lambda P: np.maximum(np.maximum(neck(P), arms(P)), -0.006 - form(P)), k=0.003), 720, w_trunk, 'top', h=0.0045, smooth=11, plane=0.054)
    for y in (0.640, 0.598, 0.556): z = touch(v, (0.030, y, 0.4), (0, 0, -1))[2]; F.add('button', ball((0.030, y, z + 0.001), (0.0100, 0.0100, 0.0065)), 24, w_trunk, 'gold', h=0.0026, smooth=22)
    short_sleeve(F, 'fixed', 'fixed', 340, 1.02)
    for q in F.pieces:
        if q['name'] == 'sleeveTrim': q.update(tone=lambda p, n: 1.12)
        if q['name'] in ('sleeve', 'sleeveTrim'): q.update(col=LINEN_K)
    bare_forearms(F, 'skin', 1.0); hands(F, 'hand', 1.0, 720)
    satchel(F, grown(form, 0.0115))
    belt(F, BELT, frame_buckle(F, 0.056, 0.050, 'gold'), 280)
    split_skirt(F, 1.03, 0.300, trim=None, gap=0.040)
    legs(F, 480)
    return F

def old_head(F): human_head(F, jaw=1.04, nose=1.30, brow=[(x, y - 0.002) for x, y in BROW_CALM], lip=[(x * 0.9, y) for x, y in LIP_SMILE], tris=1900)

def elder():
    """A plain robe to the shin, a stole down both sides of it, a rope for a belt; long hair parted over an old face."""
    F = Figure('kit:elder')
    old_head(F)
    hair_long(F)
    for q in F.pieces:
        if q['name'] == 'hair': q['tris'] = 1100
    rows = body_rows(0.98, 1.00, 1.00)
    form = jerkin(F, rows, 1.0, 560)
    edge = lambda P: np.abs(np.abs(P[:, 0]) - 0.066 - 0.10 * np.clip(P[:, 1] - 0.70, 0, 1)) - 0.021
    F.add('stole', where(shell(form, -0.004, 0.0095), lambda P: np.maximum(np.maximum(edge(P), 0.470 - P[:, 1]), np.where(P[:, 2] > -0.02, P[:, 1] - 0.822, 1.0)), k=0.003), 300, w_trunk, 'trim', h=0.0040, smooth=16, inlay=('tunic', (edge, lambda P: np.maximum(-0.02 - P[:, 2], P[:, 1] - 0.822))))
    round_collar(F, form, 0.790, role='top')
    for q in F.pieces:
        if q['name'] == 'collar': q.update(tone=lambda p, n: 0.86)
    long_sleeve(F, [(0.220, 0.712, 0.058), (0.236, 0.620, 0.064), (0.246, 0.500, 0.086)], 'top', 'trim')
    hands(F, 'hand', 0.94, 680)
    K = [(0.120, 0.264, 0.226, 0.238), (0.20, 0.250, 0.210, 0.216), (0.30, 0.226, 0.184, 0.184), (0.38, 0.192, 0.156, 0.152), (0.45, 0.162, 0.136, 0.128), (0.480, 0.158, 0.132, 0.124)]
    fold = lambda a, y: np.clip((0.45 - y) / 0.30, 0, 1) * (0.0095 * np.sin(a * 8 + 0.7 * np.sin(a * 2)) + 0.004 * np.sin(a * 15 + 1))
    sk = turned(K, 2.3, mod=fold)
    e = lambda P: 0.142 + 0.006 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 3) - P[:, 1]
    F.add('skirt', where(shell(sk, -0.015, 0.0), lambda P: np.maximum(e(P), P[:, 1] - 0.468), k=0.003), 1100, w_dress, 'top', h=0.0048, smooth=11, plane=0.056, tone=lambda p, n: 0.70 + 0.34 * ramp(p[1], 0.14, 0.36))
    s2 = lambda P: np.where(P[:, 2] > 0, np.maximum(np.abs(np.abs(P[:, 0]) - 0.066 - 0.12 * np.clip(0.46 - P[:, 1], 0, 1)) - 0.023 - 0.03 * np.clip(0.46 - P[:, 1], 0, 1), 0.112 + 0.4 * np.abs(np.abs(P[:, 0]) - 0.104) * 0.5 - P[:, 1]), 1.0)
    F.add('stoleEnd', where(Field(lambda P: np.maximum(sk(P) - 0.0095 * np.clip((0.458 - P[:, 1]) / 0.03, -0.6, 1), -0.018 - sk(P)), sk.lo - 0.02, sk.hi + 0.02), lambda P: np.maximum(s2(P), P[:, 1] - 0.455), k=0.003), 420, w_dress, 'trim', h=0.0044, smooth=14, plane=0.05, inlay=('skirt', (s2, lambda P: P[:, 1] - 0.470)))
    rope = turned([(0.459, 0.174, 0.148, 0.141), (0.490, 0.174, 0.148, 0.141)], 2.4, r=0.012)
    F.add('rope', bent(rope, lambda P: 0.0035 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 26 + P[:, 1] * 220), 0.01), 420, w_waist, 'fixed', h=0.0040, col=(0.42, 0.30, 0.16), smooth=16)
    z = touch(rope, (0, 0.473, 0.4), (0, 0, -1))[2]
    ends = U(ball((0, 0.473, z + 0.004), (0.020, 0.020, 0.014)), chain([(-0.006, 0.470, z + 0.004, 0.0105), (-0.020, 0.400, z + 0.022, 0.0100), (-0.022, 0.335, z + 0.040, 0.0105)]), chain([(0.006, 0.470, z + 0.004, 0.0105), (0.018, 0.410, z + 0.020, 0.0100), (0.020, 0.360, z + 0.033, 0.0105)]), k=0.004)
    F.add('ropeEnd', ends, 150, lambda p: mix(bone('hips'), w_dress(p), 0.8), 'fixed', h=0.0036, col=(0.42, 0.30, 0.16), smooth=18)
    legs(F, 460)
    return F

def goggles_(F, y=1.076, up=0.10):
    """Brass goggles pushed up on the brow, their strap round the head."""
    H = Hair(); f = grown(H.whole, 0.010)
    line = lambda P: P[:, 1] - y - up * np.minimum(P[:, 2] - 0.06, 0.02)
    F.add('strapG', where(shell(f, -0.012, 0.008), lambda P: np.abs(line(P)) - 0.0165, k=0.002), 320, bone('head'), 'leather', h=0.0040, smooth=20)
    oct_ = [(math.cos(math.pi / 8 + math.pi / 4 * i), math.sin(math.pi / 8 + math.pi / 4 * i)) for i in range(8)]
    z = touch(f, (0.045, y, 0.4), (0, 0, -1))[2]
    for nm, R, d, t, role, b, mat in (('goggleRim', 0.041, 0.010, 0.0170, 'gold', 0.006, 'toon'), ('goggleGlass', 0.0265, 0.0245, 0.0080, 'glow', 0.004, 'glow')):
        F.add(nm, plate(scaled(oct_, R), (0.047, y + 0.002, z + d), (1, 0, -0.42), (0, 1, 0.18), t, b), 110 if nm == 'goggleRim' else 40, bone('head'), role, h=0.0032, mirror=True, smooth=24, mat=mat)
    F.add('goggleBridge', block((0, y + 0.002, z + 0.018), (0.014, 0.009, 0.009), 0.003), 24, bone('head'), 'gold', h=0.0028, smooth=22)

def tinker():
    """A workshop apron with a pocket of tools, pouches round the belt, gloves, brass on one arm; goggles in spiky hair."""
    F = Figure('kit:tinker')
    human_head(F, jaw=1.06, nose=1.16, brow=BROW_CALM, lip=LIP_SMILE, tris=1700)
    hair_spiky(F); goggles_(F)
    form = jerkin(F, body_rows(1.02, 1.04, 1.04, 0.010), 1.0, 600)
    col_ = turned([(0.768, 0.156, 0.114, 0.118), (0.806, 0.118, 0.096, 0.102), (0.846, 0.088, 0.082, 0.086)], 2.2, r=0.003)
    tips = lambda P: 0.786 - 0.034 * np.clip(1 - np.abs(np.abs(P[:, 0]) - 0.052) / 0.042, 0, 1) * (P[:, 2] > 0) - P[:, 1]
    F.add('collar', where(shell(col_, -0.012, 0.004), lambda P: np.maximum(np.maximum(tips(P), P[:, 1] - 0.838), np.where(P[:, 2] > 0, 0.006 + 0.6 * np.maximum(0.82 - P[:, 1], 0) - np.abs(P[:, 0]), -1.0)), k=0.002), 260, lambda p: mix(bone('torso'), bone('neck'), 0.35 * ramp(p[1], 0.79, 0.84)), 'top', h=0.0036, smooth=18, tone=lambda p, n: 1.14)
    short_sleeve(F, 'top', 'top', 320, 1.04)
    for q in F.pieces:
        if q['name'] == 'sleeveTrim': q.update(tone=lambda p, n: 1.14)
    bare_arms(F, 280, 0.96); gauntlets(F, 'hand', 310); hands(F, 'hand', 1.0, 720)
    sk = split_skirt(F, 1.02, 0.372, tris=380, trim=None, gap=0.0)
    pk = [(-0.056, 0.640), (0.056, 0.640), (0.056, 0.578), (-0.056, 0.578)]
    apron(F, form, sk, [(-0.090, 0.700), (0.090, 0.700), (0.114, 0.600), (0.152, 0.540), (0.158, 0.46), (-0.158, 0.46), (-0.152, 0.540), (-0.114, 0.600)],
          [(-0.150, 0.47), (0.150, 0.47), (0.154, 0.262), (0.060, 0.250), (0.046, 0.274), (0.032, 0.248), (-0.148, 0.260)], pocket=pk)
    ztool = touch(grown(form, 0.012), (0, 0.655, 0.4), (0, 0, -1))[2] + 0.002
    F.add('tools', U(chain([(-0.036, 0.630, ztool, 0.0055), (-0.036, 0.664, ztool, 0.0055)]), ball((-0.036, 0.674, ztool), (0.014, 0.013, 0.006)), chain([(0, 0.630, ztool, 0.0050), (0, 0.660, ztool, 0.0050)]), ball((0, 0.668, ztool), (0.010, 0.010, 0.006)), plate(star(7, 0.021, 0.015), (0.037, 0.664, ztool), (1, 0, 0), (0, 1, 0), 0.0050, 0.002), k=0.002), 170, w_trunk, 'metal', h=0.0028, smooth=22)
    braces(F, grown(form, 0.002), 0.078, 0.692, 0.100)
    bf = belt(F, BELT, frame_buckle(F, 0.050, 0.044, 'gold'), 280)
    for q in (1, -1): pouch(F, q * 0.158, form=bf, turn=q * 46, y=0.446, w=0.038, tall=0.050)
    for q in (1, -1): pouch(F, q * 0.085, form=bf, turn=0, y=0.446, w=0.036, tall=0.050, q=-1)
    legs(F, 480)
    return F

def w_shoulders(p): return mix(w_trunk(p), {'torso': 0.6, 'armR' if p[0] > 0 else 'armL': 0.4}, ramp(abs(p[0]), 0.14, 0.21))

def ermine(F, y=0.822, tris=620):
    """A thick white fur round the neck and over the shoulders, open in front."""
    pts = []
    for i in range(25):
        a = math.pi / 2 + 0.80 + (2 * math.pi - 1.60) * i / 24; b = 0.5 - 0.5 * math.sin(a)
        pts.append((0.150 * math.cos(a), y - 0.012 + 0.030 * b, 0.122 * math.sin(a) - 0.020, 0.032 + 0.018 * max(0.0, math.sin(math.pi * i / 24)) ** 0.5))
    T = []
    for j, (dy, off, n) in enumerate(((0.026, 0.0, 15), (-0.006, 0.5, 15), (-0.030, 0.0, 15))):
        for i in range(n):
            a = math.pi / 2 + 0.92 + (2 * math.pi - 1.84) * (i + off * 0.9) / (n - 1 + off)
            d = np.array([math.cos(a), 0, math.sin(a)]); b = 0.5 - 0.5 * math.sin(a)
            A = np.array([0.150 * d[0], y - 0.012 + 0.030 * b + dy, 0.122 * d[2] - 0.020]) + d * (0.026 + 0.012 * (j == 1))
            T.append((A, A + d * 0.022 + np.array([0, -0.010, 0]), A + d * 0.022 + np.array([0, -0.046, 0]), 0.027, 0.015, d + np.array([0, 0.5, 0])))
    F.add('furCollar', U(chain(pts, k=0.004), fur(T, 0.005), k=0.004), tris, lambda p: mix(bone('torso'), bone('neck'), 0.25 * ramp(p[1], 0.82, 0.88)), 'fixed', h=0.0044, col=(0.80, 0.77, 0.70), smooth=14)

def sovereign():
    """A king's coat edged in gold, a gold collar over the shoulders, an ermine and a long red cape."""
    F = Figure('kit:trainerSovereign')
    human_head(F, jaw=1.08, nose=1.12, brow=BROW_BUSHY, tris=1700)
    hair_smooth(F); crown_(F)
    form = jerkin(F, body_rows(1.02, 1.04, 1.02), 1.0, 600, seams=(0.110,))
    F.add('placket', where(shell(form, -0.005, 0.0095), lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - 0.0190, -P[:, 2]), np.maximum(0.49 - P[:, 1], P[:, 1] - 0.752)), k=0.003), 100, w_trunk, 'trim', h=0.0034, smooth=20, inlay=('tunic', lambda P: np.maximum(np.abs(P[:, 0]) - 0.0190, -P[:, 2])))
    col_ = turned([(0.780, 0.128, 0.098, 0.106), (0.812, 0.098, 0.088, 0.094), (0.852, 0.086, 0.082, 0.088)], 2.2, r=0.003)
    F.add('collar', where(shell(col_, -0.010, 0.003), lambda P: np.maximum(np.maximum(0.785 - P[:, 1], P[:, 1] - 0.852 + 0.16 * np.maximum(P[:, 2], 0)), np.where(P[:, 2] > 0, 0.012 + 0.5 * np.maximum(P[:, 1] - 0.79, 0) - np.abs(P[:, 0]), -1.0)), k=0.002), 180, lambda p: mix(bone('torso'), bone('neck'), 0.4 * ramp(p[1], 0.79, 0.84)), 'trim', h=0.0036, smooth=18)
    mt = turned([(0.690, 0.262, 0.154, 0.156), (0.745, 0.242, 0.140, 0.146), (0.790, 0.186, 0.114, 0.126), (0.836, 0.108, 0.086, 0.096), (0.870, 0.086, 0.078, 0.086)], 2.2, r=0.004)
    hem = lambda P: np.maximum(0.722 - 0.012 * np.clip(1 - np.abs(P[:, 0]) / 0.16, 0, 1) - P[:, 1], P[:, 1] - 0.822)
    F.add('mantle', where(shell(mt, -0.013, 0.0), hem, k=0.003), 460, w_shoulders, 'trim', h=0.0042, smooth=12, plane=0.052)
    trimmed(F, 'mantleTrim', mt, lambda P: np.where(P[:, 1] > 0.80, -1.0, hem(P)), 0.017, 260, w_shoulders, 'trim', on='mantle', tone=lambda p, n: 1.20)
    for q in (1, -1): F.add('brooch', plate([(math.cos(math.pi / 3 * i) * 0.027, math.sin(math.pi / 3 * i) * 0.027) for i in range(6)], (q * 0.098, 0.770, touch(mt, (q * 0.098, 0.770, 0.4), (0, 0, -1))[2] + 0.004), (1, 0, -0.45 * q), (0, 1, -0.5), 0.0095, 0.004), 60, bone('torso'), 'gold', h=0.003, smooth=24, tone=lambda p, n: 1.12)
    long_sleeve(F, [(0.220, 0.712, 0.058), (0.234, 0.620, 0.058), (0.238, 0.520, 0.060)], 'top', None, 400)
    cf = cone((0.236, 0.572, 0.002), (0.242, 0.498, 0.002), 0.066, 0.084)
    F.add('sleeveTrim', cut(where(cf, lambda P: np.maximum(P[:, 1] - 0.566, 0.504 - P[:, 1]), k=0.004), cone((0.237, 0.545, 0.002), (0.242, 0.48, 0.002), 0.050, 0.070), k=0.003), 110, w_fore, 'trim', h=0.0040, mirror=True, smooth=16, plane=0.045)
    hands(F, 'hand', 1.0, 700)
    belt(F, [(y, x * 0.98, a * 0.99, b * 0.99) for y, x, a, b in BELT], frame_buckle(F, 0.056, 0.048, 'gold'), 280)
    split_skirt(F, 1.03, 0.262, gap=0.040, tris=820, trim_tris=440)
    legs(F, 480)
    ermine(F); cape(F, 'cape', 760, 0)
    return F

# ─── Armour ─────────────────────────────────────────────────────────────────

def cuirass(F, w=1.06, d=1.06, chev_y=0.560, slope=0.28, high=0.0095, collar='metal'):
    """Padding, a breastplate cut to a point over the belt and bordered there and at the arms, a gorget. Its form."""
    form = turned(body_rows(w, d), 2.5)
    chest = U(form, ball((0.078, 0.680, 0.090), (0.084, 0.072, 0.058)), ball((-0.078, 0.680, 0.090), (0.084, 0.072, 0.058)), k=0.045)
    chest = groove(chest, [(0, 0.560, 0.3), (0, 0.76, 0.3)], 0.006, (0, 0, -1), 0.0, sink=-0.0025)
    F.add('shirt', form, 200, w_trunk, 'bottom', h=0.0055, smooth=11, plane=0.05)
    chev = lambda P: P[:, 1] - chev_y - 0.026 + slope * np.abs(P[:, 0])
    neck = lambda P: P[:, 1] - 0.802 + 0.2 * np.abs(P[:, 0])
    arms = lambda P: 0.078 - np.sqrt((np.abs(P[:, 0]) - 0.236) ** 2 + (P[:, 1] - 0.742) ** 2)
    e = lambda P: np.maximum(np.maximum(neck(P), arms(P)), -chev(P))
    pl = grown(chest, 0.013)
    F.add('plate', where(shell(chest, -0.006, 0.013), e, k=0.003), 780, w_trunk, 'metal', h=0.0046, smooth=11, plane=0.066, tone=lambda p, n: 1.06)
    trimmed(F, 'plateTrim', pl, lambda P: np.where(neck(P) > -0.03, -1.0, np.maximum(arms(P), -chev(P)) - 0.004), 0.018, 380, w_trunk, on='plate')
    gor = turned([(0.768, 0.148, 0.112, 0.114), (0.802, 0.120, 0.102, 0.108), (0.852, 0.096, 0.094, 0.094)], 2.3, r=0.004)
    F.add('gorget', cut(gor, turned([(0.79, 0.086, 0.080, 0.082), (0.87, 0.084, 0.080, 0.082)], 2.3, r=0.002), k=0.003), 190, lambda p: mix(bone('torso'), bone('neck'), 0.3), collar, h=0.004, smooth=16, plane=0.045)
    return form

def plate_sleeve(F):
    a = U(cone((0.160, 0.745, 0), (0.228, 0.715, 0), 0.058, 0.060), cone((0.228, 0.715, 0), (0.232, 0.630, 0.002), 0.060, 0.055), cone((0.232, 0.64, 0.002), (0.226, 0.53, 0.002), 0.052, 0.040), k=0.02)
    F.add('sleeve', crease(a, [(0.30, 0.650, 0.3), (0.235, 0.640, 0.3), (0.17, 0.652, 0.3)], 0.024, 0.005), 240, w_arm, 'bottom', h=0.005, mirror=True, smooth=11, plane=0.036)

def tassets(F, role='metal', trim='trim', k=1.02, y=0.300, front=True, tone=1.0):
    """Two plates over each hip and a pointed one in front and behind, each bordered."""
    K = [(0.255, 0.232 * k, 0.200 * k, 0.192 * k), (0.32, 0.216 * k, 0.184 * k, 0.174 * k), (0.40, 0.192 * k, 0.160 * k, 0.150 * k), (0.47, 0.172 * k, 0.142 * k, 0.134 * k), (0.52, 0.158 * k, 0.130 * k, 0.122 * k)]
    # (Its closed top well over the cut at 0.462: under it lay a thin lid that joined all the plates, and no thinning got through that.)
    sk = turned(K, 2.5)
    ang = lambda P: np.degrees(np.arctan2(P[:, 0], np.abs(P[:, 2])))                       # 0 before and behind, 90 at the side
    side = lambda P: np.maximum(np.maximum(26 - np.abs(ang(P)), -999) * 0.0032, y + 0.004 - P[:, 1])
    gap = lambda P: 0.0050 - np.abs(np.abs(ang(P)) - 78) * 0.0032
    s_ = lambda P: np.maximum(side(P), gap(P))
    F.add('tasset', where(shell(sk, -0.013, 0.0), lambda P: np.maximum(s_(P), P[:, 1] - 0.462), k=0.002), 620, w_hem, role, h=0.0042, smooth=14, tone=lambda p, n: 0.94 * tone)
    if trim: F.add('tassetTrim', where(shell(sk, -0.016, 0.0055), lambda P: np.maximum(np.maximum(side(P) - 0.006, P[:, 1] - 0.440), -side(P) - 0.018), k=0.002), 420, w_hem, trim, h=0.0038, smooth=20, inlay=('tasset', lambda P: -side(P) - 0.018))
    if front:
        g = poly2([(-0.056, 0.47), (0.056, 0.47), (0.074, 0.306), (0, 0.262), (-0.074, 0.306)])
        ft = lambda P: g(P[:, :2])
        out = grown(sk, 0.012)
        F.add('tabard', where(shell(out, -0.012, 0.0), lambda P: np.maximum(ft(P), P[:, 1] - 0.462), k=0.002), 280, w_hem, role, h=0.0042, smooth=14, plane=0.055, tone=lambda p, n: 1.05 * tone)
        F.add('tabardTrim', where(shell(out, -0.015, 0.0055), lambda P: np.maximum(np.maximum(ft(P) - 0.004, P[:, 1] - 0.440), -ft(P) - 0.017), k=0.002), 300, w_hem, trim, h=0.0038, smooth=20, inlay=('tabard', lambda P: -ft(P) - 0.017))

def guard_helm(F):
    """A round helmet with a visor, cheek plates, a flared neck and a short stiff crest."""
    hl = U(ball((0, 1.020, -0.014), (0.128, 0.136, 0.148)), cone((0, 1.02, -0.020), (0, 0.905, -0.024), 0.130, 0.134), k=0.02)
    hl = bent(hl, lambda P: 0.45 * np.clip(0.925 - P[:, 1], 0, 0.045) * np.clip((0.035 - P[:, 2]) / 0.05, 0, 1), 0.03)
    face_ = poly2([(-0.066, 1.022), (0.066, 1.022), (0.088, 0.990), (0.074, 0.965), (0.066, 0.840), (-0.066, 0.840), (-0.074, 0.965), (-0.088, 0.990)])
    low_ = lambda P: np.where(P[:, 2] > 0.02, 0.858 + 0.16 * np.clip(0.088 - np.abs(P[:, 0]), 0, 1), 0.880) - P[:, 1]
    g = lambda P: np.maximum(np.where(P[:, 2] > 0.02, -face_(P[:, :2]), -1.0), low_(P))
    F.add('helm', where(shell(hl, -0.017, 0.0), g, k=0.003), 1250, w_head, 'metal', h=0.0042, smooth=11, plane=0.052)
    vis = lambda P: np.maximum(np.maximum(1.000 + 0.10 * np.clip(np.abs(P[:, 0]) - 0.02, 0, 1) - 0.06 * np.clip(1 - np.abs(P[:, 0]) / 0.018, 0, 1) - P[:, 1], P[:, 1] - 1.064), -0.012 - P[:, 2])
    F.add('cheek', where(shell(hl, -0.006, 0.0125), vis, k=0.003), 260, bone('head'), 'metal', h=0.0040, smooth=16, plane=0.045, tone=lambda p, n: 1.10)
    F.add('helmBand', where(shell(grown(hl, 0.0125), -0.006, 0.0070), lambda P: np.maximum(np.maximum(np.abs(P[:, 1] - 1.044) - 0.0105, np.abs(P[:, 0]) - 0.082), 0.02 - P[:, 2]), k=0.002), 130, bone('head'), 'trim', h=0.0034, smooth=22)
    F.add('stud', ball((0.143, 1.022, 0.004), (0.010, 0.018, 0.018)), 50, bone('head'), 'metal', h=0.0030, mirror=True, smooth=22, plane=0.016)
    fan = lambda r0, r1, a0, a1, n: [(-0.030 + r1 * math.cos(math.radians(lerp(a0, a1, i / n))), 1.040 + r1 * math.sin(math.radians(lerp(a0, a1, i / n)))) for i in range(n + 1)] + [(-0.030 + r0 * math.cos(math.radians(lerp(a1, a0, i / n))), 1.040 + r0 * math.sin(math.radians(lerp(a1, a0, i / n)))) for i in range(n + 1)]
    F.add('crest', U(*[plate(fan(0.104, 0.186, a, a + 19.5, 3), (0, 0, 0), (0, 0, 1), (0, 1, 0), 0.0165, 0.004) for a in (48, 71.5, 95, 118.5)], k=0.0), 260, lambda p: mix(bone('head'), bone('hairB'), 0.3 * ramp(p[1], 1.16, 1.24)), 'trim', h=0.0038, smooth=20)

def royal_guard():
    """The city's guard: steel edged in gold from head to foot."""
    F = Figure('kit:royalGuard')
    human_head(F, jaw=1.08, nose=1.12, brow=BROW_BUSHY, ears=False, tris=1500)
    guard_helm(F); cuirass(F); plate_sleeve(F)
    pauldron(F, 1.06, 'metal', 'trim', tris=580, lames=1); bracers(F, 'metal', 'trim', 320); hands(F, 'leather', 1.0, 700, left='fist')
    belt(F, [(0.436, 0.188, 0.156, 0.146), (0.470, 0.184, 0.152, 0.143), (0.506, 0.184, 0.152, 0.144)], frame_buckle(F, 0.056, 0.050, 'gold'), 280)
    tassets(F); trousers(F, 'bottom', 280); boots(F, 'boot', 480); boot_cuffs(F, 'trim', 280)
    return F

def great_helm(F):
    """A closed helmet: a slit for the eyes and the breath, black within, two lights in it, three spikes."""
    hl = U(ball((0, 1.004, -0.010), (0.134, 0.142, 0.150)), cone((0, 1.004, -0.010), (0, 0.880, -0.004), 0.134, 0.130), k=0.02)
    slit = poly2([(-0.092, 1.004), (-0.012, 0.984), (0.012, 0.984), (0.092, 1.004), (0.086, 0.972), (0.016, 0.958), (0.021, 0.840), (-0.021, 0.840), (-0.016, 0.958), (-0.086, 0.972)])
    gap = lambda P, d=0.0: np.where(P[:, 2] > 0.0, -slit(P[:, :2]) + d, -1.0)
    bottom = lambda P: 0.858 + 0.022 * np.clip(-P[:, 2] / 0.1, 0, 1) - P[:, 1]
    F.add('greathelm', where(shell(hl, -0.016, 0.0), lambda P: np.maximum(gap(P), bottom(P)), k=0.003), 1100, w_head, 'metal', h=0.0042, smooth=10, plane=0.056)
    vis = lambda P: np.maximum(np.maximum(np.maximum(gap(P, 0.004), bottom(P) + 0.006), P[:, 1] - 1.056 + 0.30 * np.abs(P[:, 0])), 0.018 - P[:, 2])
    F.add('visor', where(shell(hl, -0.006, 0.0130), vis, k=0.003), 520, bone('head'), 'metal', h=0.0040, smooth=13, plane=0.045, tone=lambda p, n: 1.12)
    F.add('helmRim', where(shell(hl, -0.008, 0.0090), lambda P: np.maximum(np.maximum(bottom(P) - 0.002, P[:, 1] - 0.902), P[:, 2] - 0.006), k=0.002), 220, bone('head'), 'metal', h=0.0040, smooth=16, tone=lambda p, n: 0.86)
    F.add('stud', ball((0.139, 1.012, 0.004), (0.011, 0.019, 0.019)), 50, bone('head'), 'metal', h=0.0030, mirror=True, smooth=22, plane=0.016)
    F.add('void', where(U(ball((0, 0.985, -0.008), (0.106, 0.112, 0.100)), cone((0, 0.985, -0.012), (0, 0.910, -0.004), 0.100, 0.096), cone((0, 0.90, 0), (0, 0.80, 0), 0.070, 0.072), k=0.01), lambda P: 0.800 - P[:, 1], k=0.002), 260, w_head, 'fixed', h=0.0070, col=(0.012, 0.009, 0.014), smooth=10)
    F.add('horn', U(cone((0, 1.120, -0.014), (0, 1.236, -0.014), 0.030, 0.0022), cone((0.066, 1.098, -0.014), (0.098, 1.186, -0.014), 0.026, 0.0022), cone((-0.066, 1.098, -0.014), (-0.098, 1.186, -0.014), 0.026, 0.0022)), 150, bone('head'), 'metal', h=0.0032, smooth=16, plane=0.034, tone=lambda p, n: 0.92 + 0.25 * ramp(p[1], 1.13, 1.22))
    F.add('slitGlow', ball((0.051, 0.982, 0.090), (0.024, 0.0095, 0.018), (0, 0, 9)), 60, bone('lids'), 'eyeGlow', h=0.0022, mirror=True, mat='glow')

def warlord():
    """The dreadful knight: black steel bordered in the trim, spikes, a torn cloth before and behind."""
    F = Figure('kit:warlord')
    great_helm(F)
    form = cuirass(F, 1.08, 1.08, chev_y=0.572, collar='trim')
    bl = grown(form, 0.006)
    for y0, y1, o in ((0.470, 0.523, 0.0), (0.518, 0.580, 0.004)):
        F.add('belly', where(shell(bl, -0.008, o), lambda P, a=y0, b=y1: np.maximum(np.maximum(a - P[:, 1], P[:, 1] - b), np.maximum(np.abs(P[:, 0]) - 0.088, 0.02 - P[:, 2])), k=0.002), 110, w_trunk, 'metal', h=0.0040, smooth=14, plane=0.045, tone=lambda p, n: 0.95, inlay=('shirt', (lambda P, a=y0, b=y1: np.maximum(a - P[:, 1], P[:, 1] - b), lambda P: np.maximum(np.abs(P[:, 0]) - 0.088, 0.02 - P[:, 2]))))
    plate_sleeve(F); pauldron(F, 1.14, 'metal', 'trim', tris=600, lames=2)
    F.add('padSpike', cone((0.262, 0.800, 0.0), (0.338, 0.905, 0.0), 0.034, 0.0022), 70, w_shoulder, 'metal', h=0.0034, mirror=True, smooth=16, plane=0.034)
    bracers(F, 'metal', 'trim', 340, 1.06); hands(F, 'leather', 1.0, 700, left='fist')
    rows = [(0.436, 0.190, 0.158, 0.148), (0.470, 0.186, 0.154, 0.145), (0.506, 0.186, 0.154, 0.146)]
    belt(F, rows, frame_buckle(F, 0.056, 0.050, 'gold'), 280)
    b = turned(rows, 2.5)
    F.add('spike', U(*[ball(tuple(touch(b, (math.sin(math.radians(a)) * 0.35, 0.470, math.cos(math.radians(a)) * 0.35), (-math.sin(math.radians(a)), 0, -math.cos(math.radians(a))))), (0.0105, 0.0105, 0.0105)) for a in (-62, -38, 38, 62, 130, 160, 200, 230)]), 160, w_waist, 'gold', h=0.0030, smooth=20, plane=0.012)
    tassets(F, 'metal', None, front=False, tone=0.95)
    K = [(0.235, 0.238, 0.206, 0.198), (0.32, 0.218, 0.186, 0.176), (0.40, 0.192, 0.160, 0.150), (0.47, 0.172, 0.142, 0.134)]
    c = grown(turned(K, 2.5, mod=lambda t, y: 0.006 * np.sin(t * 22) * np.clip((0.45 - y) / 0.15, 0, 1)), 0.004)
    tear = lambda P: np.maximum(np.abs(P[:, 0]) - 0.070 - 0.10 * np.clip(0.45 - P[:, 1], 0, 1), 0.252 + tatters(P) - P[:, 1])
    F.add('tabard', where(shell(c, -0.012, 0.0), lambda P: np.maximum(tear(P), P[:, 1] - 0.462), k=0.002), 420, w_hem, 'trim', h=0.0042, smooth=14, plane=0.04)
    trousers(F, 'bottom', 280); boots(F, 'boot', 480); boot_cuffs(F, 'trim', 280)
    return F

def wardens_plate():
    G = Figure('kit:warden'); cuirass(G, 1.08, 1.08, chev_y=0.572)
    return next(p['f'] for p in G.pieces if p['name'] == 'plate')

def chain_links(n, pl=None):
    """n links of the Warden's chain on the breastplate: (middle, along, across, out, half sizes)."""
    pl = pl or wardens_plate(); out = []
    def lie(x, y):
        o = np.array([x * 1.6, 0.05, 1.0]); return np.array(touch(pl, (x, y, 0.45), (0, 0, -1), 0.5)) + o / np.linalg.norm(o) * 0.0085
    way = [lie(x, y) for x, y in ((0.120, 0.752), (0.090, 0.722), (0.058, 0.688), (0.052, 0.650), (0.018, 0.618), (-0.022, 0.606), (-0.066, 0.594), (-0.108, 0.582), (-0.140, 0.572))]
    seg = np.array([0] + [np.linalg.norm(b - a) for a, b in zip(way, way[1:])]).cumsum()
    at = lambda s: np.array([np.interp(s, seg, [p[i] for p in way]) for i in range(3)])
    for i in range(n):
        s = seg[-1] * (i + 0.5) / n; m = at(s); d = at(min(s + 0.008, seg[-1])) - at(max(s - 0.008, 0)); d /= np.linalg.norm(d)
        o = np.array([m[0] * 1.6, 0.05, 1.0]); o -= d * (o @ d); o /= np.linalg.norm(o)
        out.append((m, d, np.cross(o, d), o, (seg[-1] / n * 0.80, 0.0115, 0.0100)))
    return out

def warden():
    """What the Void Warden wears over the dreadful knight's plate (the owner, 2026-12-24: a jailer, not a purple knight): a crystal in a brass
    ring with glowing cracks running out of it, a chain across the breast, a quilted skirt bordered in brass, a ring of keys, a torn cape."""
    F, G, pl = Figure('kit:warden'), Figure('kit:warden'), wardens_plate()
    def on(x, y, out=0.0):
        p = np.array(touch(pl, (x, y, 0.45), (0, 0, -1), 0.5)); return p + np.array([x * 1.6, 0.05, 1.0]) / np.linalg.norm([x * 1.6, 0.05, 1.0]) * out
    # ── The crystal and its cracks ──
    c = on(0, 0.668, 0.004)
    ring = [c + np.array([0.0335 * math.cos(a), 0.0335 * math.sin(a), 0.004 - 0.006 * abs(math.cos(a))]) for a in (2 * math.pi * i / 14 for i in range(15))]
    F.add('runeRing', chain([(*p, 0.0085) for p in ring]), 200, w_trunk, 'gold', h=0.0032, smooth=24)
    F.add('rune', ball(c + np.array([0, 0, 0.006]), (0.0262, 0.0262, 0.0190)), 90, w_trunk, 'glow', h=0.0036, smooth=12, plane=0.016, mat='glow')
    def crack(*pts, r=0.0044):
        P_ = [on(x, y, 0.0005) for x, y in pts]
        return chain([(*p, r * (1 - 0.62 * i / (len(pts) - 1))) for i, p in enumerate(P_)])
    cr = [crack((0.036, 0.690), (0.058, 0.704), (0.072, 0.730), (0.094, 0.742)), crack((0.058, 0.704), (0.086, 0.706), r=0.0034), crack((-0.034, 0.692), (-0.062, 0.700), (-0.078, 0.722)), crack((-0.040, 0.664), (-0.074, 0.660), (-0.094, 0.676)),
          crack((0.030, 0.640), (0.050, 0.618), (0.074, 0.612), (0.092, 0.588)), crack((0.050, 0.618), (0.050, 0.596), r=0.0034), crack((-0.018, 0.628), (-0.024, 0.612), (-0.016, 0.598))]
    F.add('crack', U(*cr), 260, w_trunk, 'glow', h=0.0025, smooth=30, mat='glow')
    # ── The chain, from under his right shoulder plate to his left side ──
    links = []
    for i, (m, d, v, o, (a, b, _)) in enumerate(chain_links(17, pl)):
        side_, W_ = (v, 0.0115) if i % 2 == 0 else (o, 0.0060)
        links.append(chain([(*(m + d * a * p + side_ * W_ * q), 0.0043) for p, q in ((1, 0), (0.62, 1), (-0.62, 1), (-1, 0), (-0.62, -1), (0.62, -1), (1, 0))]))
    F.add('chain', U(*links, k=0.0012), 1150, w_trunk, 'metal', h=0.0026, smooth=30, tone=lambda p, n: 0.62)
    # ── The quilted skirt, open under the tabard ──
    K = [(0.255, 0.236, 0.204, 0.196), (0.32, 0.220, 0.188, 0.178), (0.40, 0.194, 0.161, 0.151), (0.446, 0.176, 0.146, 0.138), (0.52, 0.150, 0.122, 0.114)]
    ang = lambda P: np.arctan2(P[:, 0], P[:, 2])
    sk = turned(K, 2.5)
    sew = lambda P: -0.0046 * np.maximum(np.exp(-((tri(ang(P) * 26 / (2 * math.pi) + P[:, 1] * 13) / 0.16) ** 2)), np.exp(-((tri(ang(P) * 26 / (2 * math.pi) - P[:, 1] * 13) / 0.16) ** 2)))
    e = lambda P: np.maximum(np.where(P[:, 2] > 0, 0.30 - np.abs(ang(P)), -1.0) * 0.17, 0.300 - P[:, 1])
    F.add('quilt', where(shell(bent(sk, sew, 0.008), -0.016, -0.004), lambda P: np.maximum(e(P), P[:, 1] - 0.456), k=0.002), 900, w_hem, 'top', h=0.0044, smooth=24, plane=0.0)
    F.add('quiltTrim', where(shell(sk, -0.021, 0.0108), lambda P: np.maximum(np.maximum(e(P) - 0.004, P[:, 1] - 0.436), -e(P) - 0.017), k=0.002), 330, w_hem, 'trim', h=0.0038, smooth=20, inlay=('quilt', lambda P: -e(P) - 0.017))
    # ── A brass band over the brow of the closed helmet, a rivet at either end ──
    great_helm(G)
    vz = next(p['f'] for p in G.pieces if p['name'] == 'visor')
    hz = U(next(p['f'] for p in G.pieces if p['name'] == 'greathelm'), vz)
    F.add('browBand', where(shell(hz, -0.004, 0.0075), lambda P: np.maximum(np.abs(P[:, 1] - 1.030 - 0.10 * np.clip(0.05 - np.abs(P[:, 0]), 0, 1)) - 0.0145, 0.022 - P[:, 2]), k=0.002), 300, bone('head'), 'headTrim', h=0.0036, smooth=18, plane=0.04)
    # ── The keys at his left hip ──
    kx = -0.128
    h = np.array(touch(grown(sk, 0.006), (kx, 0.432, 0.4), (0, 0, -1), 0.5)) + np.array([-0.006, -0.004, 0.012])
    down, side_, o = np.array([-0.10, -0.97, 0.20]), np.array([0.86, -0.02, 0.50]), np.array([-0.45, 0.10, 0.88])
    F.add('keyRing', chain([(*(h + side_ * 0.030 * math.cos(a) + down * 0.030 * math.sin(a)), 0.0052) for a in (2 * math.pi * i / 12 for i in range(13))]), 150, w_hem, 'gold', h=0.0030, smooth=30)
    ks = []
    for f_, ln, lift in ((-0.42, 0.070, 0.000), (0.02, 0.082, 0.007), (0.44, 0.066, 0.001)):
        d = down * math.cos(f_) + side_ * math.sin(f_); s = side_ * math.cos(f_) - down * math.sin(f_)
        b0 = h + d * 0.036 + o * lift; tip = b0 + d * ln
        bow = chain([(*(b0 + d * 0.004 + (d * math.sin(a) + s * math.cos(a)) * 0.0105), 0.0038) for a in (2 * math.pi * i / 7 for i in range(8))])
        ks.append(U(bow, cone(b0 + d * 0.014, tip, 0.0046, 0.0044), cone(tip - d * 0.004, tip - d * 0.004 + s * 0.019, 0.0052, 0.0048), cone(tip - d * 0.018, tip - d * 0.018 + s * 0.015, 0.0048, 0.0042)))
    F.add('keys', U(*ks), 420, w_hem, 'gold', h=0.0028, smooth=26)
    # ── A torn cape: midnight without, ash within ──
    cape(G, 'cape', 620, 460)
    for p in G.pieces:
        if p['name'] == 'hood': F.add('hood', p['f'], 460, p['w'], 'cape', h=0.0045, smooth=12, plane=0.036)
        if p['name'] == 'drape':
            rip = lambda P: (0.150 + 0.115 * np.abs(tri(P[:, 0] * 6.3 + 0.21)) ** 1.6 + 0.045 * np.abs(tri(P[:, 0] * 15.0 + 0.4)) - P[:, 1]) * 0.55
            F.add('drape', where(p['f'], rip, k=0.002), 820, p['w'], lambda p_, n_: 'ribbon' if n_[2] > 0.15 else 'cape', h=0.0042, smooth=12, plane=0.040)
    return F

# ─── The bare, the dead and the ragged ──────────────────────────────────────

def bare_legs(F, claws=False, wraps_=True):
    """A bare calf and a broad foot with four toes, linen round the ankle (or claws on the toes)."""
    leg = U(cone((0.108, 0.290, 0), (0.110, 0.225, 0.006), 0.058, 0.056), ball((0.112, 0.212, 0.022), (0.052, 0.040, 0.046)), ball((0.114, 0.165, -0.014), (0.056, 0.058, 0.054)), cone((0.112, 0.20, 0), (0.112, 0.080, -0.002), 0.052, 0.042), k=0.018)
    F.add('leg', leg, 190, lambda p: mix(w_leg(p), bone('footR'), ramp(p[1], 0.115, 0.06)), 'legs', h=0.005, mirror=True, smooth=11, plane=0.038)
    RF = Matrix.Translation(Vector((0.118, 0, 0))) @ Matrix.Rotation(math.radians(16), 4, 'Y')
    ft = U(block((0, 0.040, -0.030), (0.041, 0.040, 0.044), 0.026), cone((0, 0.085, -0.004), (0.004, 0.042, 0.070), 0.046, 0.036), block((0.006, 0.030, 0.074), (0.064, 0.028, 0.048), 0.022, taper=(0.74, 0.8)), k=0.022)
    toes = [(-0.044, 0.122, 0.0215), (-0.008, 0.130, 0.0185), (0.025, 0.124, 0.0172), (0.054, 0.110, 0.0155)]
    ft = U(ft, *[chain([(x * 0.92, 0.028, 0.094, r), (x, r * 1.02, z, r * 1.02)]) for x, z, r in toes], k=0.0075)
    F.add('foot', placed(where(ft, lambda P: 0.002 - P[:, 1], k=0.004), RF), 420, bone('footR'), 'boot', h=0.0042, mirror=True, smooth=11, plane=0.024)
    if claws: F.add('claw', placed(where(U(*[cone((x, r * 1.1, z + r * 0.45), (x, 0.005, z + r * 0.9 + 0.026), r * 0.72, 0.0016) for x, z, r in toes]), lambda P: 0.002 - P[:, 1]), RF), 110, bone('footR'), 'fixed', h=0.0030, col=(0.045, 0.026, 0.045), mirror=True, smooth=20)
    if wraps_: wraps(F, 'wrapLeg', turned([(0.082, 0.052, 0.056, 0.054), (0.115, 0.055, 0.058, 0.058), (0.170, 0.066, 0.066, 0.072)], 2.3, cx=0.112, r=0.004), 0.084, 0.166, lambda p: mix(bone('shinR'), bone('footR'), 0.45 * ramp(p[1], 0.14, 0.085)), 380, col=(0.50, 0.42, 0.30))

def torn_skirt(F, y=0.270, k=1.0, role='bottom', teeth=0.045, tris=620, name='skirt'):
    """A rag of cloth round the hips, its hem in long points."""
    K = [(y - 0.06, 0.232 * k, 0.196 * k, 0.190 * k), (0.32, 0.206 * k, 0.172 * k, 0.166 * k), (0.40, 0.182 * k, 0.152 * k, 0.144 * k), (0.47, 0.162 * k, 0.134 * k, 0.128 * k)]
    sk = turned(K, 2.4, mod=lambda a, yy: np.clip((0.45 - yy) / 0.15, 0, 1) * (0.008 * np.sin(a * 7 + 0.6) + 0.004 * np.sin(a * 13)))
    hem = lambda P: (y + teeth * (tri(np.arctan2(P[:, 2], P[:, 0]) * 9 / (2 * math.pi) + 0.2 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 2)) - 0.4) - P[:, 1]) * 0.7
    F.add(name, where(shell(sk, -0.014, 0.0), lambda P: np.maximum(hem(P), P[:, 1] - 0.466), k=0.002), tris, w_hem, role, h=0.0046, smooth=11, plane=0.05, tone=lambda p, n: 0.80 + 0.25 * ramp(p[1], 0.26, 0.40))
    return sk

def demon():
    """A horned brute: a bare chest, a belt of iron, rags, wings and a barbed tail."""
    F = Figure('kit:demon')
    skull, on = None, None
    human_head(F, jaw=1.26, nose=1.34, brow=BROW_BUSHY, brow_out=0.0100, ears=False, tris=1500)
    for q in F.pieces:
        if q['name'] == 'brow': q.update(role='skin', tone=lambda p, n: 0.80)
    F.add('ear', cut(cone((0.092, 0.975, -0.012), (0.176, 1.040, -0.044), 0.030, 0.0022), cone((0.112, 0.982, 0.014), (0.160, 1.020, -0.014), 0.017, 0.002), k=0.004), 130, bone('head'), 'skin', h=0.0032, mirror=True, smooth=14, plane=0.03)
    F.add('fang', U(cone((0.030, 0.884, 0.111), (0.036, 0.924, 0.124), 0.0105, 0.0016), cone((0.052, 0.890, 0.100), (0.058, 0.912, 0.110), 0.0070, 0.0014)), 70, bone('head'), 'fixed', h=0.0022, col=(0.80, 0.72, 0.54), mirror=True, smooth=22)
    F.add('horn', chain([(0.058, 1.076, 0.030, 0.034), (0.100, 1.118, 0.026, 0.031), (0.128, 1.168, 0.012, 0.026), (0.126, 1.220, 0.006, 0.019), (0.108, 1.262, 0.012, 0.011), (0.116, 1.306, 0.022, 0.0018)], k=0.010), 260, bone('head'), 'headCol', h=0.0040, mirror=True, smooth=12, plane=0.030, tone=lambda p, n: 0.85 + 0.45 * ramp(p[1], 1.20, 1.30) + (0.12 if math.sin(p[1] * 190) > 0.4 else 0))
    # ── The trunk: a chest of slabs, a belly of them ──
    form = turned(body_rows(1.10, 1.06, 0.92), 2.4)
    for q in (1, -1):
        form = U(form, ball((q * 0.084, 0.690, 0.104), (0.088, 0.062, 0.062)), k=0.010)
        form = U(form, ball((q * 0.090, 0.780, -0.030), (0.090, 0.050, 0.072)), k=0.040)
        for y in (0.598, 0.553, 0.510): form = U(form, ball((q * 0.037, y, 0.118), (0.037, 0.0235, 0.034)), k=0.007)
        form = U(form, ball((q * 0.090, 0.640, -0.100), (0.080, 0.110, 0.044)), k=0.030)
    form = groove(form, [(0, 0.500, 0.3), (0, 0.76, 0.3)], 0.0090, (0, 0, -1), 0.007); form = groove(form, [(0, 0.480, -0.3), (0, 0.78, -0.3)], 0.0080, (0, 0, 1), 0.010)
    nk = cone((0, 0.77, 0.004), (0, 0.86, 0.012), 0.088, 0.070)
    F.add('trunk', U(form, nk, k=0.030), 1300, w_trunk, 'upper', h=0.0046, smooth=10, plane=0.038)
    bare_arms(F, 420, 1.16)
    rows = [(0.434, 0.186, 0.158, 0.146), (0.470, 0.184, 0.156, 0.144), (0.508, 0.184, 0.156, 0.144)]
    b = turned(rows, 2.5, r=0.006)
    F.add('belt', b, 260, w_waist, 'metal', h=0.0046, smooth=14, plane=0.045)
    for y0, y1 in ((0.428, 0.446), (0.496, 0.514)): F.add('beltRim', where(grown(b, 0.0065), lambda P, a=y0, c=y1: np.maximum(a - P[:, 1], P[:, 1] - c), k=0.002), 150, w_waist, 'trim', h=0.0038, smooth=20, inlay=('belt', lambda P, a=y0, c=y1: np.maximum(a - P[:, 1], P[:, 1] - c)))
    z = touch(b, (0, 0.47, 0.4), (0, 0, -1))[2]
    F.add('buckle', plate([(-0.058, 0.040), (0, 0.054), (0.058, 0.040), (0.050, -0.030), (0, -0.056), (-0.050, -0.030)], (0, 0.470, z + 0.010), (1, 0, 0), (0, 1, 0), 0.0130, 0.004, dish=lambda uv: -0.20 * np.abs(uv[:, 0])), 80, w_waist, 'metal', h=0.0034, smooth=20, plane=0.03, tone=lambda p, n: 1.25)
    sk = torn_skirt(F, 0.285, 1.02)
    lo = grown(sk, 0.0125)
    F.add('loin', where(shell(lo, -0.011, 0.0), lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - 0.020 - 0.42 * np.clip(P[:, 1] - 0.215, 0, 0.14), 0.215 + tatters(P) - P[:, 1]), np.maximum(P[:, 1] - 0.448, -P[:, 2])), k=0.002), 240, w_hem, 'bottom', h=0.0042, smooth=13, plane=0.04, tone=lambda p, n: 1.12)
    # ── Boots without toes ──
    trousers(F, 'legs', 260); bare_legs(F, claws=True, wraps_=False); drop(F, 'leg')
    for q in F.pieces:
        if q['name'] == 'trousers': q['name'] = 'thigh'
    bt = turned([(0.052, 0.062, 0.070, 0.070), (0.100, 0.060, 0.064, 0.066), (0.160, 0.066, 0.068, 0.072), (0.215, 0.074, 0.076, 0.076)], 2.5, cx=0.113, r=0.004)
    F.add('boot', where(U(bt, placed(cone((0, 0.075, 0.0), (0.003, 0.050, 0.060), 0.060, 0.052), BOOT), placed(block((0, 0.046, -0.036), (0.054, 0.044, 0.054), 0.022), BOOT), k=0.02), lambda P: 0.012 - P[:, 1], k=0.003), 260, w_boot, 'leather', h=0.0044, mirror=True, smooth=11, plane=0.036, tone=lambda p, n: 0.72)
    boot_cuffs(F, 'leather', 260)
    for q in F.pieces:
        if q['name'] == 'cuff': q['tone'] = lambda p, n: 0.86
    bracers(F, 'metal', 'metal', 340, 1.22)
    f = lambda a, y: (0.230 + 0.066 * math.cos(math.radians(a)), y, 0.002 + 0.068 * math.sin(math.radians(a)))
    g = lambda a, y: (0.230 + 0.104 * math.cos(math.radians(a)), y, 0.002 + 0.106 * math.sin(math.radians(a)))
    F.add('bracerSpike', U(*[cone(f(a, 0.545), g(a, 0.547), 0.0170, 0.0018) for a in (0, 58, 122, 238, 302)]), 110, w_fore, 'metal', h=0.0032, mirror=True, smooth=20, plane=0.03, tone=lambda p, n: 1.2)
    hands(F, 'hand', 1.10, 700, left='fist')
    # ── Wings: an arm, a claw at its wrist, four fingers and the skin between them; a tail to the ground with a barb ──
    O = (0.0, 0.0, -0.030); U_, V_ = (0.84, 0, -0.54), (0, 1, -0.10)
    at = lambda u, v, d=0.0: tuple(np.array(O) + np.array(U_) * u + np.array(V_) * v + np.array((-0.54, 0, -0.84)) * d)
    tips = [(0.440, 0.660), (0.352, 0.640), (0.262, 0.640), (0.175, 0.660)]
    skin = [(0.100, 0.800), (0.235, 0.962), (0.330, 0.872), (0.400, 0.780), tips[0], (0.395, 0.700), tips[1], (0.305, 0.692), tips[2], (0.218, 0.700), tips[3], (0.130, 0.712)]
    ww = lambda p: bone('wingR')
    F.add('wing', plate(skin, O, U_, V_, 0.0075, 0.003, dish=lambda uv: 0.012 * np.sin(uv[:, 0] * 62)), 420, ww, 'wing', h=0.0046, mirror=True, smooth=12, plane=0.04, tone=lambda p, n: 0.80 + 0.30 * ramp(p[1], 0.62, 0.85))
    bn = [chain([(*at(0.060, 0.735, -0.02), 0.030), (*at(0.150, 0.880), 0.022), (*at(0.235, 0.965), 0.018)])] + [chain([(*at(0.235, 0.960), 0.0150), (*at((0.235 + u) / 2 + 0.030, (0.960 + v) / 2 + 0.030), 0.0125), (*at(u, v), 0.0045)]) for u, v in tips]
    F.add('wingBone', U(*bn, cone(at(0.232, 0.968), at(0.262, 1.050), 0.0165, 0.0018), k=0.006), 420, ww, 'wing', h=0.0040, mirror=True, smooth=14, plane=0.036, tone=lambda p, n: 0.62)
    T = [(0, 0.440, -0.110, 0.034), (0, 0.392, -0.185, 0.030), (0, 0.318, -0.245, 0.026), (0, 0.240, -0.290, 0.022), (0, 0.168, -0.345, 0.018), (0, 0.120, -0.415, 0.0135)]
    F.add('tail', chain(T, k=0.012), 260, bone('tail'), 'tailSkin', h=0.0042, smooth=12, plane=0.034)
    F.add('tailTip', plate([(0, 0.075), (0.044, -0.022), (0.012, -0.010), (0.012, -0.036), (-0.012, -0.036), (-0.012, -0.010), (-0.044, -0.022)], (0, 0.098, -0.455), (1, 0, 0), (0, -0.42, -0.90), 0.0105, 0.003), 50, bone('tail'), 'tailSkin', h=0.0034, smooth=22, tone=lambda p, n: 0.74)
    return F

def skeleton():
    """Bones: a great skull, ribs one can see through, a rag on a cracked belt, one rusty shoulder plate."""
    F = Figure('kit:skeleton')
    hd = U(ball((0, 1.030, -0.014), (0.112, 0.108, 0.124)), block((0, 0.930, 0.050), (0.058, 0.044, 0.056), 0.020, taper=(1.35, 1.1)), k=0.030)
    for q in (1, -1):
        hd = U(hd, cone((q * 0.040, 0.940, 0.108), (q * 0.098, 0.958, 0.040), 0.017, 0.014), cone((q * 0.012, 1.012, 0.108), (q * 0.078, 1.022, 0.086), 0.016, 0.015), k=0.014)
        hd = cut(hd, ball((q * 0.045, 0.975, 0.116), (0.034, 0.029, 0.052)), k=0.008)
        hd = cut(hd, ball((q * 0.100, 0.985, 0.040), (0.016, 0.034, 0.034)), k=0.012)
    hd = cut(hd, cone((0, 0.948, 0.120), (0, 0.922, 0.122), 0.0075, 0.0155), k=0.003)
    hd = groove(hd, [(0.030, 1.118, 0.3), (0.046, 1.086, 0.3), (0.034, 1.062, 0.3), (0.050, 1.040, 0.3)], 0.0042, k=0.003)
    F.add('head', hd, 1500, w_head, 'skin', h=0.0038, smooth=10, plane=0.034)
    F.add('socket', ball((0.045, 0.975, 0.078), (0.030, 0.026, 0.022)), 80, bone('head'), 'fixed', h=0.0036, col=(0.014, 0.010, 0.016), mirror=True)
    F.add('spark', ball((0.045, 0.973, 0.102), (0.0125, 0.0125, 0.0080)), 50, bone('head'), 'eyeGlow', h=0.0020, mirror=True, mat='glow')
    jw = cut(block((0, 0.872, 0.046), (0.052, 0.022, 0.058), 0.014, taper=(1.12, 1.0)), block((0, 0.892, 0.030), (0.036, 0.022, 0.056), 0.010), k=0.004)
    F.add('jaw', U(jw, cone((0.054, 0.880, 0.006), (0.066, 0.930, -0.004), 0.013, 0.012), cone((-0.054, 0.880, 0.006), (-0.066, 0.930, -0.004), 0.013, 0.012), k=0.008), 300, bone('mouth'), 'skin', h=0.0036, smooth=12, plane=0.03, tone=lambda p, n: 0.90)
    F.add('tooth', U(*[block((x, 0.8875, 0.1065 - 3.2 * x * x), (0.0072, 0.0105, 0.0060), 0.002) for x in (-0.034, -0.017, 0, 0.017, 0.034)]), 120, bone('head'), 'fixed', h=0.0024, col=(0.84, 0.79, 0.64), smooth=24)
    # ── The cage of ribs on its spine ──
    ch = turned(body_rows(0.90, 0.98), 2.3)
    rib = lambda P: np.min([np.abs(P[:, 1] - y + 0.16 * (P[:, 2] - 0.02)) for y in (0.752, 0.706, 0.660, 0.614)], axis=0) - 0.0125
    gap = lambda P: np.where(P[:, 2] > 0, 0.016 + 0.9 * np.clip(0.640 - P[:, 1], 0, 1) - np.abs(P[:, 0]), -1.0)
    F.add('ribs', where(shell(ch, -0.021, 0.0), lambda P: np.maximum(np.maximum(rib(P), gap(P)), np.maximum(0.560 - P[:, 1], P[:, 1] - 0.772)), k=0.007), 1300, w_trunk, 'skin', h=0.0042, smooth=10, plane=0.030)
    F.add('ribs', U(block((0, 0.695, 0.122), (0.017, 0.062, 0.010), 0.006), ball((0, 0.756, 0.112), (0.028, 0.016, 0.012)), k=0.008), 90, w_trunk, 'skin', h=0.0036, smooth=14, plane=0.03, tone=lambda p, n: 1.06)
    F.add('spine', U(*[ball((0, 0.430 + i * 0.042, -0.040 - 0.030 * math.sin((i - 1) * 0.45)), (0.030, 0.0165, 0.030)) for i in range(10)], chain([(0, 0.420, -0.030, 0.017), (0, 0.560, -0.058, 0.017), (0, 0.720, -0.060, 0.017), (0, 0.850, -0.014, 0.020), (0, 0.935, -0.006, 0.022)]), k=0.006), 420, lambda p: w_head(p) if p[1] > 0.80 else w_trunk(p), 'skin', h=0.0040, smooth=12, plane=0.028)
    F.add('pelvis', cut(U(ball((0.070, 0.440, -0.004), (0.066, 0.052, 0.056)), ball((-0.070, 0.440, -0.004), (0.066, 0.052, 0.056)), ball((0, 0.415, -0.030), (0.050, 0.036, 0.040)), k=0.018), ball((0, 0.475, 0.030), (0.055, 0.045, 0.045)), k=0.010), 300, bone('hips'), 'skin', h=0.0046, smooth=11, plane=0.036)
    F.add('collarbone', U(chain([(0.016, 0.770, 0.092, 0.012), (0.100, 0.790, 0.070, 0.012), (0.196, 0.768, 0.014, 0.015)]), block((0.112, 0.725, -0.098), (0.040, 0.046, 0.010), 0.006, rot=(0, -14, -12)), k=0.004), 170, w_shoulder, 'skin', h=0.0036, mirror=True, smooth=13, plane=0.028)
    F.add('arm', U(ball((0.222, 0.742, 0), (0.038, 0.036, 0.036)), chain([(0.225, 0.735, 0, 0.021), (0.229, 0.680, 0, 0.018), (0.230, 0.625, 0, 0.021)]), ball((0.230, 0.612, 0), (0.032, 0.026, 0.030)), k=0.010), 200, lambda p: mix(bone('armR'), bone('foreR'), 0.5 * ramp(p[1], 0.625, 0.590)), 'skin', h=0.0040, mirror=True, smooth=12, plane=0.03)
    F.add('fore', U(chain([(0.214, 0.602, 0.004, 0.0145), (0.212, 0.550, 0.006, 0.0125), (0.218, 0.490, 0.003, 0.0150)]), chain([(0.246, 0.602, -0.004, 0.0135), (0.249, 0.550, -0.006, 0.0120), (0.241, 0.490, 0.000, 0.0145)]), ball((0.230, 0.488, 0.002), (0.034, 0.016, 0.026)), k=0.005), 180, w_fore, 'skin', h=0.0038, mirror=True, smooth=13, plane=0.028)
    hands(F, 'hand', 0.98, 700)
    belt(F, [(0.448, 0.158, 0.132, 0.124), (0.470, 0.157, 0.131, 0.123), (0.494, 0.158, 0.132, 0.124)], frame_buckle(F, 0.052, 0.046, 'metal'), 260)
    torn_skirt(F, 0.300, 0.98, 'dark', 0.060, 620, 'cloth')
    pauldron(F, 1.0, 'metal', 'metal', mirror=False, tris=300, lames=1)
    for q in F.pieces:
        if q['name'] in ('pad', 'padRim', 'padNeck', 'lame'): q['tone'] = lambda p, n: 0.80
    lg = U(ball((0.100, 0.372, 0), (0.036, 0.034, 0.036)), chain([(0.100, 0.370, 0, 0.022), (0.106, 0.290, 0.002, 0.019), (0.112, 0.222, 0.002, 0.024)]), ball((0.112, 0.207, 0.006), (0.038, 0.032, 0.038)), chain([(0.112, 0.200, 0, 0.022), (0.113, 0.130, -0.004, 0.018), (0.114, 0.070, -0.002, 0.021)]), k=0.012)
    F.add('leg', lg, 260, lambda p: mix(w_leg(p), bone('footR'), ramp(p[1], 0.095, 0.06)), 'legs', h=0.0042, mirror=True, smooth=11, plane=0.03)
    RF = Matrix.Translation(Vector((0.116, 0, 0))) @ Matrix.Rotation(math.radians(16), 4, 'Y')
    toes = [(-0.040, 0.128, 0.0150), (-0.012, 0.138, 0.0135), (0.016, 0.132, 0.0130), (0.042, 0.118, 0.0120)]
    ft = U(block((0, 0.030, -0.034), (0.032, 0.030, 0.036), 0.018), cone((0, 0.062, -0.004), (0.002, 0.034, 0.050), 0.032, 0.026), k=0.016)
    ft = U(ft, *[chain([(x * 0.55, 0.034, 0.040, 0.0135), (x * 0.95, 0.022, 0.090, 0.0125), (x, r * 1.05, z, r)]) for x, z, r in toes], k=0.005)
    F.add('foot', placed(where(ft, lambda P: 0.002 - P[:, 1], k=0.003), RF), 420, bone('footR'), 'boot', h=0.0038, mirror=True, smooth=11, plane=0.022)
    return F

def survivor():
    """A refugee: a patched smock without sleeves on a rope, a bandaged forearm, short torn trousers, rags round the feet."""
    F = Figure('kit:survivor')
    human_head(F, jaw=1.10, nose=1.16, brow=BROW_SOFT, tris=1700, tone=stubble); bandana(F, 'headCol')
    form = jerkin(F, body_rows(1.02, 1.02, 0.98), 1.2, 700)
    for q in F.pieces:
        if q['name'] == 'tunic': q['tone'] = lambda p, n: 0.92 + 0.08 * math.sin(p[0] * 31 + p[1] * 17)
    F.add('chest', where(shell(form, -0.004, 0.0052), lambda P: np.maximum(np.maximum(np.abs(P[:, 0]) - 0.012 - 0.42 * np.clip(P[:, 1] - 0.690, 0, 1), 0.690 - P[:, 1]), -P[:, 2]), k=0.002), 120, w_trunk, 'skin', h=0.0036, smooth=14, inlay=('tunic', lambda P: np.maximum(np.where(P[:, 2] > 0, np.abs(P[:, 0]) - 0.012 - 0.42 * np.clip(P[:, 1] - 0.690, 0, 1), 1.0), 0.690 - P[:, 1])))
    cp = where(shell(U(ball((0.196, 0.748, 0.0), (0.074, 0.070, 0.078)), cone((0.150, 0.755, 0), (0.205, 0.735, 0), 0.072, 0.070), k=0.02), -0.012, 0.0), lambda P: 0.720 + 0.030 * (tri(np.arctan2(P[:, 2], P[:, 0] - 0.19) * 1.6) - 0.5) - P[:, 1], k=0.002)
    F.add('sleeve', cp, 170, w_shoulder, 'top', h=0.0042, mirror=True, smooth=12, plane=0.04, tone=lambda p, n: 0.94)
    bare_arms(F, 380, 1.02)
    q_ = [(-0.028, -0.024), (0.026, -0.028), (0.030, 0.024), (-0.024, 0.028)]
    F.add('patch', plate(q_, (0.082, 0.585, touch(form, (0.082, 0.585, 0.4), (0, 0, -1))[2] + 0.004), (0.94, 0.12, -0.34), (-0.10, 0.99, 0.02), 0.0055, 0.002), 40, w_trunk, 'top', h=0.0030, smooth=24, tone=lambda p, n: 0.74)
    bare_fore = cone((0.234, 0.60, 0.002), (0.230, 0.49, 0.002), 0.050, 0.042)
    F.add('bandage', where(bent(bare_fore, lambda P: 0.0055 * (1 - np.mod((P[:, 1] + 0.22 * P[:, 0] - 0.4) / 0.024, 1.0)) + 0.001, 0.01), lambda P: np.maximum(0.503 - P[:, 1], P[:, 1] - 0.584), k=0.003), 220, w_fore, 'fixed', h=0.0036, col=(0.60, 0.52, 0.40), smooth=14)
    torn_skirt(F, 0.300, 1.0, 'top', 0.040, 640)
    rope = turned([(0.457, 0.170, 0.146, 0.138), (0.490, 0.170, 0.146, 0.138)], 2.4, r=0.012)
    F.add('rope', bent(rope, lambda P: 0.0035 * np.sin(np.arctan2(P[:, 2], P[:, 0]) * 26 + P[:, 1] * 220), 0.01), 420, w_waist, 'fixed', h=0.0040, col=(0.42, 0.30, 0.16), smooth=16)
    z = touch(rope, (0.03, 0.472, 0.4), (0, 0, -1))[2]
    F.add('ropeEnd', U(ball((0.03, 0.472, z + 0.004), (0.020, 0.019, 0.014)), chain([(0.024, 0.470, z + 0.004, 0.0100), (0.012, 0.410, z + 0.020, 0.0095), (0.014, 0.362, z + 0.030, 0.0105)]), chain([(0.036, 0.470, z + 0.004, 0.0100), (0.050, 0.430, z + 0.014, 0.0095), (0.054, 0.398, z + 0.022, 0.0100)]), k=0.004), 150, lambda p: mix(bone('hips'), w_hem(p), 0.8), 'fixed', h=0.0036, col=(0.42, 0.30, 0.16), smooth=18)
    trousers(F, 'bottom', 280)
    for q in F.pieces:
        if q['name'] == 'trousers': q['f'] = where(q['f'], lambda P: 0.212 + 0.026 * (tri(np.arctan2(P[:, 2], P[:, 0] - 0.12) * 1.3) - 0.5) - P[:, 1], k=0.002)
    bare_legs(F); hands(F, 'hand', 1.0, 700)
    return F

def goblin_king():
    """The goblin king's robe: purple over a great belly, gold at every edge, a gold belt with a skull on it."""
    F = Figure('kit:goblinKing')
    goblin_head(F); crown_(F)
    form = jerkin(F, body_rows(1.08, 1.10, 1.06, belly=0.072), 1.0, 640, seams=(0.120,))
    front = lambda P: np.maximum(np.abs(P[:, 0]) - 0.024, -P[:, 2])
    F.add('placket', where(shell(form, -0.005, 0.0095), lambda P: np.maximum(front(P), np.maximum(0.49 - P[:, 1], P[:, 1] - 0.765)), k=0.003), 110, w_trunk, 'trim', h=0.0034, smooth=20, inlay=('tunic', front))
    round_collar(F, form, 0.786)
    long_sleeve(F, [(0.222, 0.712, 0.064), (0.238, 0.620, 0.080), (0.250, 0.535, 0.090)], 'top', 'trim', 440)
    bare_forearms(F, 'fore', 1.08)
    F.add('ring', where(shell(cone((0.234, 0.53, 0.002), (0.230, 0.480, 0.002), 0.052, 0.049), -0.010, 0.0085), lambda P: np.maximum(0.490 - P[:, 1], P[:, 1] - 0.518), k=0.003), 80, w_fore, 'gold', h=0.0036, mirror=True, smooth=20)
    rows = [(0.424, 0.196, 0.208, 0.150), (0.462, 0.194, 0.215, 0.148), (0.504, 0.192, 0.217, 0.148)]
    b = turned(rows, 2.5, r=0.006)
    F.add('belt', b, 280, w_waist, 'gold', h=0.0046, smooth=14, plane=0.045)
    z = touch(b, (0, 0.464, 0.5), (0, 0, -1))[2]
    sk_ = U(ball((0, 0.472, z + 0.004), (0.036, 0.032, 0.022)), block((0, 0.440, z + 0.006), (0.019, 0.014, 0.014), 0.005), k=0.010)
    for q in (1, -1): sk_ = cut(sk_, ball((q * 0.0145, 0.470, z + 0.027), (0.0095, 0.0095, 0.012)), k=0.002)
    F.add('buckle', sk_, 240, w_waist, 'fixed', h=0.0028, col=(0.76, 0.70, 0.54), smooth=16, plane=0.02)
    K = [(0.135, 0.272, 0.256, 0.242), (0.22, 0.248, 0.236, 0.216), (0.31, 0.222, 0.224, 0.186), (0.39, 0.200, 0.210, 0.160), (0.45, 0.180, 0.196, 0.138), (0.480, 0.168, 0.184, 0.126)]
    sk = turned(K, 2.3, mod=lambda a, y: np.clip((0.45 - y) / 0.30, 0, 1) * (0.0095 * np.sin(a * 8 + 0.7 * np.sin(a * 2)) + 0.004 * np.sin(a * 15 + 1)))
    hem = lambda P: np.maximum(0.165 - P[:, 1], np.where(P[:, 2] > 0, 0.004 + 0.30 * np.clip(0.44 - P[:, 1], 0, 1) - np.abs(P[:, 0]), -1.0))
    F.add('skirt', where(shell(sk, -0.015, 0.0), lambda P: np.maximum(hem(P), P[:, 1] - 0.468), k=0.003), 1000, w_dress, 'top', h=0.0050, smooth=11, plane=0.056, tone=lambda p, n: 0.72 + 0.32 * ramp(p[1], 0.18, 0.38))
    F.add('skirtTrim', where(shell(sk, -0.018, 0.0060), lambda P: np.maximum(np.maximum(hem(P), P[:, 1] - 0.440), -hem(P) - 0.022), k=0.002), 520, w_dress, 'trim', h=0.0040, smooth=18, inlay=('skirt', lambda P: -hem(P) - 0.022))
    trousers(F, 'bottom', 280); bare_legs(F, wraps_=False); hands(F, 'hand', 1.08, 700, left='fist')
    return F

def _under(maker, y=1.036):
    """The same hair where it comes out from under a hat."""
    def make(F):
        maker(F)
        for q in F.pieces:
            if q['name'] == 'hair': q['f'] = where(q['f'], lambda P: P[:, 1] - y, k=0.004)
            if q['name'] == 'tail': q['f'] = placed(q['f'], Matrix.Translation(Vector((0, -0.105, 0.012))))
        drop(F, 'tie')
    return make

def _hairs(name, *makers):
    """A bare head to grow hair on, or to put something on."""
    def make():
        F = Figure('kit:' + name)
        if name == 'ponytail': human_head(F, jaw=0.98, nose=0.82, brow=BROW_FEM, lip=LIP_FEM, fem=True, tris=1900)       # the stern woman's face
        else: human_head(F, tris=900)
        for m in makers: m(F)
        return F
    return make

def bald():
    F = Figure('kit:bald'); old_head(F)
    return F

FIGURES.update({'kit:bald': bald, 'kit:villager': villager, 'kit:villagerF': villager_f, 'kit:farmer': farmer, 'kit:smith': smith, 'kit:woodsTrader': trader, 'kit:elder': elder, 'kit:tinker': tinker, 'kit:royalGuard': royal_guard, 'kit:warlord': warlord, 'kit:warden': warden, 'kit:demon': demon, 'kit:skeleton': skeleton, 'kit:survivor': survivor, 'kit:goblinKing': goblin_king, 'kit:trainerSovereign': sovereign, 'kit:longUnder': _hairs('longUnder', _under(hair_long)), 'kit:ponyUnder': _hairs('ponyUnder', _under(hair_ponytail)), 'kit:ponytail': _hairs('ponytail', hair_ponytail), 'kit:long': _hairs('long', hair_long), 'kit:spiky': _hairs('spiky', hair_spiky),
                'kit:crown': _hairs('crown', crown_), 'kit:circlet': _hairs('circlet', circlet_)})
_KHEAD = {**_HEAD, 'head': (330, 75)}
LOW['kit:villager'] = {**_KHEAD, **_BODY, **dict(hair=60, cap=84, capRim=64, tunic=90, lace=0, sleeve=36, pouch=14, flap=8, skirt=84, trousers=50, boot=58, cuff=28)}
LOW['kit:villagerF'] = {**_KHEAD, **_BODY, **dict(hair=170, bun=36, tunic=150, yoke='inlay', neckline=0, lace=0, collar=40, sleeve=26, sleeveTrim=16, arm=22, belt=Tube(12, (0.04, 0.96)), skirt=170, skirtTrim='inlay', apron='inlay', boot=58, cuff=28)}
LOW['kit:ponytail'] = {**_KHEAD, **dict(hair=200, tail=70, tie=14)}
LOW['kit:long'] = {**_KHEAD, **dict(hair=290)}
LOW['kit:spiky'] = {**_KHEAD, **dict(hair=270)}
LOW['kit:bald'] = dict(_KHEAD)
LOW['kit:crown'] = {**_KHEAD, **dict(crown=110, crownRim=0, gem=10)}
LOW['kit:circlet'] = {**_KHEAD, **dict(circlet=48, gem=10)}
LOW['kit:farmer'] = {**_KHEAD, **_BODY, **dict(hair=150, hat=70, brim=84, hatBand='inlay', tunic=150, collar='inlay', bib='inlay', brace='inlay', pocket=0, flap_=40, sleeve=36, skirt=50, trousers=56, boot=58, cuff=28)}
LOW['kit:smith'] = {**_KHEAD, **_BODY, **dict(head=(360, 75), beard=120, moustache=24, tunic=140, collar='inlay', bib='inlay', brace='inlay', flap_=44, sleeve=36, arm=36, skirt=50, trousers=56, boot=58, cuff=28, loop=0)}
LOW['kit:longUnder'] = {**_KHEAD, **dict(hair=190)}
LOW['kit:ponyUnder'] = {**_KHEAD, **dict(hair=110, tail=70)}
LOW['kit:woodsTrader'] = {**_KHEAD, **_BODY, **dict(hair=60, beard=120, moustache=24, hat=74, brim=84, hatBand='inlay', feather=14, shirt=40, tunic=170, button=0, strap=24, bag=16, bagFlap=10, bagStud=0, sleeve=36, skirt=84, trousers=50, boot=58, cuff=28)}
LOW['kit:elder'] = {**_KHEAD, **_BODY, **dict(hair=290, tunic=130, stole='inlay', collar='inlay', sleeve=44, arm=10, skirt=130, stoleEnd='inlay', rope=Tube(14, (0.08, 0.78)), ropeEnd=20, boot=58, cuff=28, trousers=0)}
LOW['kit:tinker'] = {**_KHEAD, **_BODY, **dict(hair=270, strapG=40, goggleRim=24, goggleGlass=8, goggleBridge=0, tunic=150, collar=40, bib='inlay', brace='inlay', pocket=16, tools=0, flap_=40, sleeve=36, arm=36, pouch=12, flap=8, skirt=40, trousers=56, boot=58, cuff=28)}
LOW['kit:trainerSovereign'] = {**_KHEAD, **_BODY, **dict(hair=130, crown=110, crownRim=0, gem=10, tunic=110, placket='inlay', collar=36, mantle=110, mantleTrim='inlay', brooch=10, sleeve=40, sleeveTrim=26, arm=0, skirt=120, trousers=50, boot=58, cuff=28, furCollar=150, drape=150)}
_PLATED = dict(shirt=70, plate=130, plateTrim='inlay', gorget=40, sleeve=44, pad=72, padRim='inlay', padNeck='inlay', lame=16, bracer=Tube(8, (0.03, 0.97)), bracerRim=Tube(8, (0.05, 0.95)), tasset=70, tassetTrim='inlay', tabard=26, tabardTrim='inlay', trousers=60, buckle=30, boot=62, cuff=28)
LOW['kit:royalGuard'] = {**_KHEAD, **_BODY, **_PLATED, **dict(helm=190, cheek=50, helmBand=12, stud=0, crest=48)}
LOW['kit:warden'] = dict(runeRing=28, rune=14, crack=64, chain=Links(lambda: chain_links(9)), browBand=44, quilt=96, quiltTrim='inlay', keyRing=24, keys=60, hood=40, drape=90)
LOW['kit:warlord'] = {**_KHEAD, **_BODY, **_PLATED, **dict(greathelm=170, visor=90, helmRim=20, stud=0, void=26, horn=30, slitGlow=8, belly='inlay', padSpike=8, spike=0, tabard=44)}
LOW['kit:demon'] = {**_KHEAD, **_BODY, **dict(ear=12, fang=8, horn=44, trunk=230, arm=60, belt=Tube(12, (0.04, 0.96)), beltRim='inlay', buckle=16, skirt=110, loin=24, foot=50, claw=0, thigh=36, boot=30, cuff=28, bracer=Tube(8, (0.03, 0.97)), bracerRim=Tube(8, (0.05, 0.95)), bracerSpike=20, wing=44, wingBone=70, tail=40, tailTip=16)}
LOW['kit:skeleton'] = {**_KHEAD, **_BODY, **dict(socket=12, spark=8, jaw=60, tooth=0, ribs=230, spine=60, pelvis=40, collarbone=24, arm=36, fore=40, cloth=110, pad=70, padRim='inlay', padNeck=0, lame=0, leg=60, foot=60, buckle=30)}
LOW['kit:survivor'] = {**_KHEAD, **_BODY, **dict(bandana=100, knot=40, tunic=150, chest='inlay', sleeve=26, arm=44, patch=8, bandage=Tube(8, (0.03, 0.97)), skirt=120, rope=Tube(14, (0.14, 0.78)), ropeEnd=20, trousers=44, leg=34, foot=50, wrapLeg=Tube(8, (0.03, 0.97)))}
LOW['kit:goblinKing'] = {**LOW['enemy:goblin'], **dict(crown=110, crownRim=0, gem=10, tunic=140, placket='inlay', collar=40, sleeve=44, sleeveTrim='inlay', arm=20, ring=0, belt=Tube(14, (0.04, 0.96)), buckle=30, skirt=170, skirtTrim='inlay', trousers=30, leg=34, foot=50)}
