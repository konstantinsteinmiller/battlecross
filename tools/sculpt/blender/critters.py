"""
The mimic, the crag mole and the stray rat (roadmap #300, the owner, 2026-12-24), each on its drawn rig. The mole and the rat have the
beasts' colour roles (beasts.py). The mimic is the game's chest with a monster inside: 'top' the planks, 'wood' posts, feet and arches,
'trim' the steel, 'gold' the lock, 'ribbon' the gem, 'dark' the rings, 'belt' the wood inside; 'mouth' the gums, 'blush' the tongue,
'glow' the eyes. A wooden or a golden chest is the same model in other colours. +X is its own right.
"""
BONE_F = (0.74, 0.70, 0.60)

# ── The mimic: a chest of planks whose lid is a jaw ─────────────────────────

def boards(axis, at, depth=0.011, r=0.0065):
    """The seams between planks, pressed in where `axis(P)` passes one of `at`."""
    def g(P):
        v = axis(P)
        return -depth * np.max([np.exp(-((v - a) / r) ** 2) for a in at], axis=0)
    return g

def tooth(a, tip, r, turn=0.0):
    """A blunt pyramid of a tooth standing at a, four faces to it."""
    a, tip = np.array(a, float), np.array(tip, float)
    n = (math.cos(turn), 0.0, math.sin(turn))
    return lock(a, a + (tip - a) * 0.36, tip, r, r * 0.92, n, end=0.04)

def chest_studs():
    """The rivets of the box: (middle, along, across, out, half sizes), as low.py builds them anew."""
    at = [(q * 0.262, y, z * 0.351) for q in (1, -1) for z in (1, -1) for y in (0.225, 0.348, 0.470)]
    at += [(sx * 0.451, y, sz * 0.358) for sx in (1, -1) for sz in (1, -1) for y in (0.134, 0.547)]
    return [(np.array(p), np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, 1.0 if p[2] > 0 else -1.0]), (0.016, 0.016, 0.012)) for p in at]

def lid_studs():
    out = []
    for q in (1, -1):
        for t in (0.36, 0.98, 2.16, 2.78):
            c, s = math.cos(t), math.sin(t)
            m = np.array([q * 0.262, 0.660 + 0.254 * s ** 0.8, 0.334 * math.copysign(abs(c) ** 0.8, c)])
            o = np.array([0, s ** 1.2 / 0.254, math.copysign(abs(c) ** 1.2, c) / 0.334]); o /= np.linalg.norm(o); x = np.array([1.0, 0, 0])
            out.append((m, x, np.cross(o, x), o, (0.016, 0.016, 0.013)))
    return out + [(np.array([sx * 0.451, 0.644, sz * 0.358]), np.array([1.0, 0, 0]), np.array([0, 1.0, 0]), np.array([0, 0, float(sz)]), (0.016, 0.016, 0.012)) for sx in (1, -1) for sz in (1, -1)]

def mimic_figure(char):
    """The game's treasure chest (src/game/gfx/chest.ts has the same numbers; its sheet is concepts/prop-chest.png) and the monster
    shut inside it. The chest is on the bones 'body' and 'lid', whatever is alive on 'maw', 'fangs' and 'tongue': the game takes
    those off again and has a plain chest (`readSculpt`), so nobody can tell the two apart. All of it lies INSIDE the shut box."""
    F = Figure(char)
    B, L, M, G = bone('body'), bone('lid'), bone('maw'), bone('fangs')
    HX, DZ, RIM, LID, DOME, RISE, WALL = 0.455, 0.315, 0.600, 0.606, 0.660, 0.235, 0.048
    worn = lambda P: 0.0035 * np.sin(P[:, 0] * 43 + P[:, 1] * 31) * np.sin(P[:, 2] * 47 + P[:, 1] * 23)
    span = lambda x0, x1, y0, y1, z0, z1, r=0.008: block(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), ((x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2), r)
    four = lambda f: U(*[f(sx, sz) for sx in (1, -1) for sz in (1, -1)])
    box_ = lambda g, y0, y1, r=0.008: block((0, (y0 + y1) / 2, 0), (HX + g, (y1 - y0) / 2, DZ + g), r)
    # ── The box: four rows of planks, a little fat in the middle, hollow ──
    fat = lambda P: 0.013 * (1 - np.clip((P[:, 1] - 0.348) / 0.2, -1, 1) ** 2)
    box = bent(box_(0, 0.118, 0.575, 0.012), fat, 0.02)
    planks = bent(box, boards(lambda P: P[:, 1] + 0.005 * np.sin(P[:, 0] * 9 + P[:, 2] * 7), (0.250, 0.348, 0.446)), 0.01)
    for x, y, w in ((-0.10, 0.205, 0.10), (0.10, 0.300, 0.11), (-0.02, 0.398, 0.12), (0.13, 0.492, 0.06)):
        for d in (-1, 1): planks = groove(planks, [(x - w, y, -d * 0.45), (x, y + 0.008, -d * 0.45), (x + w, y - 0.004, -d * 0.45)], 0.0050, d=(0, 0, d))
    hollow = span(-HX + WALL, HX - WALL, 0.163, 0.80, -DZ + WALL, DZ - WALL, 0.012)
    inside = lambda p: p[1] > 0.150 and abs(p[0]) < HX - WALL + 0.006 and abs(p[2]) < DZ - WALL + 0.006
    F.add('chest', cut(planks, hollow, k=0.004), 1500, B, lambda p, n: 'belt' if inside(p) else 'top', h=0.0080, smooth=18, plane=0.055, tone=lambda p, n: 0.93 + 0.09 * math.sin(math.floor((p[1] - 0.152) / 0.098) * 2.4 + 0.7))
    # Corner posts and the four square feet, of darker wood; the collar inside the rim that the lid shuts over.
    posts = four(lambda sx, sz: block((sx * (HX - 0.009), 0.348, sz * (DZ - 0.009)), (0.033, 0.205, 0.033), 0.007))
    F.add('post', bent(posts, worn, 0.005), 360, B, 'wood', h=0.0065, smooth=18, plane=0.03)
    feet = four(lambda sx, sz: block((sx * (HX - 0.055), 0.050, sz * (DZ - 0.050)), (0.059, 0.050, 0.054), 0.008))
    F.add('foot', where(bent(feet, worn, 0.005), lambda P: 0.001 - P[:, 1]), 240, B, 'wood', h=0.0065, smooth=18, plane=0.03)
    F.add('collar', cut(span(-HX + 0.059, HX - 0.059, 0.520, 0.648, -DZ + 0.059, DZ - 0.059, 0.005), span(-HX + 0.074, HX - 0.074, 0.3, 0.8, -DZ + 0.074, DZ - 0.074, 0.005)), 160, B, 'wood', h=0.0065, smooth=20, plane=0.04)
    # ── The steel: a frame at the foot, one at the rim, corner plates, two straps up the front and the back ──
    core = box_(-0.054, -0.2, 1.2)
    plates = lambda y0, y1: four(lambda sx, sz: cut(block((sx * (HX - 0.0045), (y0 + y1) / 2, sz * (DZ - 0.0045)), (0.0475, (y1 - y0) / 2, 0.0475), 0.010), span(*sorted((sx * (HX - 0.056), 0.0)), -1, 2, *sorted((sz * (DZ - 0.056), 0.0)))))
    straps = lambda y0, y1: U(*[span(q * 0.262 - 0.040, q * 0.262 + 0.040, y0, y1, *sorted((z * (DZ - 0.012), z * (DZ + 0.036)))) for q in (1, -1) for z in (1, -1)])
    F.add('bands', bent(U(cut(U(box_(0.030, 0.086, 0.157), box_(0.030, 0.537, RIM)), core), plates(0.077, 0.190), plates(0.500, RIM - 0.0045), straps(0.152, 0.542)), worn, 0.006), 1600, B, 'trim', h=0.0066, smooth=20, plane=0.045)
    F.add('stud', U(*[ball(tuple(m), (0.015, 0.015, 0.011)) for m, *_ in chest_studs()]), 320, B, 'trim', h=0.0048, smooth=30, tone=lambda p, n: 0.80)
    # ── A ring on either side, hung from a lug ──
    for q, nm in ((1, 'R'), (-1, 'L')):
        x = q * (HX + 0.036)
        F.add('ring' + nm, U(chain([(x, 0.352 + 0.073 * math.sin(a), 0.073 * math.cos(a), 0.0135) for a in (2 * math.pi * (i + 0.5) / 8 for i in range(9))]), block((q * (HX + 0.024), 0.435, 0), (0.030, 0.027, 0.026), 0.006)), 240, B, 'dark', h=0.0048, smooth=26)
    # ── The lid: a barrel top of six planks; at either end a wooden arch and a panel of planks set back in it; hollow ──
    def arch(by, hx):
        rz, ry = DZ - by, RISE - by
        def fn(P):
            z, y = np.abs(P[:, 2]) / rz, np.maximum(P[:, 1] - DOME, 0) / ry
            return np.maximum(((z ** 2.5 + y ** 2.5) ** (1 / 2.5) - 1) * min(rz, ry) * 0.92, np.abs(P[:, 0]) - hx)
        return Field(fn, np.array([-hx, 0.3, -rz]), np.array([hx, DOME + ry, rz]))
    above = lambda y: (lambda P: y - P[:, 1])
    ang = lambda P: np.arctan2((P[:, 1] - DOME) / RISE, P[:, 2] / DZ)
    seam_l, seam_y = boards(ang, [math.pi * i / 6 for i in range(1, 6)], 0.011, 0.026), boards(lambda P: P[:, 1], (0.722, 0.796), 0.010)
    lid = bent(where(arch(0, HX), above(0.618), k=0.008), lambda P: np.where(np.abs(P[:, 0]) < HX - 0.030, seam_l(P), 0.0), 0.01)
    for x, t, w in ((-0.10, 0.78, 0.09), (0.11, 1.30, 0.10), (-0.05, 1.84, 0.12), (0.12, 2.36, 0.09)):
        d = np.array([0, math.sin(t), math.cos(t)])
        lid = groove(lid, [(x - w, DOME + d[1] * 0.5, d[2] * 0.5), (x, DOME + d[1] * 0.5 + 0.006, d[2] * 0.5), (x + w, DOME + d[1] * 0.5, d[2] * 0.5)], 0.0050, d=tuple(-d))
    ends = U(*[where(arch(0.040, 1.0), lambda P, q=q: HX - 0.010 + seam_y(P) - q * P[:, 0]) for q in (1, -1)])
    void = where(arch(WALL, HX - WALL), lambda P: 0.4 - P[:, 1])
    dark = lambda p: abs(p[0]) < HX - WALL + 0.006 and (abs(p[2]) / (DZ - WALL + 0.007)) ** 2.5 + (max(p[1] - DOME, 0) / (RISE - WALL + 0.007)) ** 2.5 < 1
    F.add('lid', cut(lid, ends, void, k=0.003), 1500, L, lambda p, n: 'belt' if dark(p) else 'top', h=0.0080, smooth=18, plane=0.055,
          # (The panels lie back in the arch, where the traced light hardly comes.)
          tone=lambda p, n: 1.75 if abs(n[0]) > 0.6 and HX - 0.03 < abs(p[0]) < HX - 0.004 else 0.94 + 0.09 * math.sin(math.floor(math.atan2((p[1] - DOME) / RISE, p[2] / DZ) / (math.pi / 6)) * 2.6 + 0.4))
    bow = where(cut(arch(0.034, HX + 0.012), arch(0.078, 2.0)), lambda P: np.maximum(0.640 - P[:, 1], HX - 0.034 - np.abs(P[:, 0])), k=0.003)
    F.add('arch', bow, 400, L, 'wood', h=0.0062, smooth=18, plane=0.035)
    lcore = arch(0.012, 2.0)
    lstraps = where(cut(arch(-0.019, HX), lcore), lambda P: np.maximum(np.abs(np.abs(P[:, 0]) - 0.262) - 0.040, 0.640 - P[:, 1]), k=0.004)
    F.add('lidBand', bent(U(cut(box_(0.030, LID, 0.667), core), plates(LID + 0.0045, 0.678), lstraps), worn, 0.006), 1300, L, 'trim', h=0.0066, smooth=20, plane=0.045)
    F.add('lidStud', U(*[ball(tuple(m), (0.015, 0.013, 0.013)) for m, *_ in lid_studs()]), 200, L, 'trim', h=0.0048, smooth=30, tone=lambda p, n: 0.80)
    # ── The lock: a half on the lid with the gem, a half on the box with the keyhole ──
    front, X, Y = DZ + 0.056, (1, 0, 0), (0, 1, 0)
    F.add('lockLid', plate([(-0.082, LID + 0.004), (0.082, LID + 0.004), (0.082, 0.705), (0.046, 0.742), (-0.046, 0.742), (-0.082, 0.705)], (0, 0, front - 0.050), X, Y, 0.050, 0.008), 170, L, 'gold', h=0.0050, smooth=22, plane=0.03)
    F.add('lock', plate([(-0.082, 0.505), (-0.034, 0.462), (0.034, 0.462), (0.082, 0.505), (0.082, RIM - 0.004), (-0.082, RIM - 0.004)], (0, 0, front - 0.030), X, Y, 0.030, 0.008), 170, B, 'gold', h=0.0050, smooth=22, plane=0.03)
    F.add('keyhole', U(plate([(0.023 * math.cos(a), 0.547 + 0.023 * math.sin(a)) for a in (2 * math.pi * i / 8 for i in range(8))], (0, 0, front - 0.010), X, Y, 0.014, 0.001), plate([(-0.010, 0.545), (0.010, 0.545), (0.020, 0.488), (-0.020, 0.488)], (0, 0, front - 0.010), X, Y, 0.014, 0.001)), 60, B, 'fixed', h=0.0030, col=EYE_DARK, smooth=30, mat='flat')
    F.add('gem', plate([(0.032 * math.cos(a), 0.676 + 0.032 * math.sin(a)) for a in (math.pi * i / 3 for i in range(6))], (0, 0, front), X, Y, 0.020, 0.012), 60, L, 'ribbon', h=0.0036, smooth=16)

    # ═══ The monster ═══
    # A dark throat; over it, all round both rims, a thick wet gum drawn up round every fang (the sheet of 2026-12-25).
    IX, IZ = HX - 0.112, DZ - 0.112      # inside the lip that hides the lid's slit (`collar`)
    gum = where(span(-HX + WALL - 0.004, HX - WALL + 0.004, 0.400, 0.505, -DZ + WALL - 0.004, DZ - WALL + 0.004, 0.010), lambda P: P[:, 1] - 0.462 - 0.10 * np.clip(np.maximum(np.abs(P[:, 0]) - 0.30, np.abs(P[:, 2]) - 0.18), 0, 0.3), k=0.004)
    F.add('gum', gum, 110, M, 'mouth', h=0.0085, smooth=24, tone=lambda p, n: 1.5)
    #   Fangs: (x, z, length, thickness): close together, long at the corners, short beside the tongue and towards the back.
    LO = [(q * x, z, h, r) for q in (1, -1) for x, z, h, r in ((IX - 0.016, IZ - 0.016, 0.128, 0.048), (0.238, IZ, 0.078, 0.042), (0.160, IZ, 0.060, 0.037), (IX, 0.100, 0.082, 0.038), (IX, 0.020, 0.070, 0.036), (IX, -0.060, 0.076, 0.036), (IX, -0.135, 0.058, 0.032))]
    UP = [(q * x, z, h, r) for q in (1, -1) for x, z, h, r in ((IX - 0.016, IZ - 0.016, 0.150, 0.048), (0.238, IZ, 0.092, 0.042), (0.150, IZ, 0.084, 0.039), (0.052, IZ, 0.090, 0.040), (IX, 0.095, 0.086, 0.037), (IX, 0.015, 0.070, 0.034), (IX, -0.065, 0.058, 0.031))]
    def rim_gum(T, y, up):
        n = 40; R = []
        for a in 2 * math.pi * np.arange(n + 1) / n:
            c, d = math.cos(a), math.sin(a); k = max(abs(c), abs(d)) ** 0.86; x, z = IX * max(-1, min(1, c / k)), IZ * max(-1, min(1, d / k))
            g = min(math.hypot(x - t[0], z - t[1]) for t in T); w = max(0.0, 1 - g / 0.050)
            R.append((x, y + up * 0.012 * w, z, 0.025 + 0.007 * w))
        return chain(R, k=0.006)
    def fangs(T, y, up):
        return U(*[tooth((x, y, z), (x * 0.95, y + up * (h + 0.020), z * 0.94), r, 1.57 if abs(x) > IX - 0.005 else 0.5 * np.sign(x) if abs(x) > 0.3 else 0) for x, z, h, r in T])
    yl, yu = RIM - 0.026, LID + 0.034
    F.add('gumLo', rim_gum(LO, yl, 1), 260, M, 'mouth', h=0.0080, smooth=30, tone=lambda p, n: 2.3)
    F.add('gumUp', rim_gum(UP, yu, -1), 260, G, 'mouth', h=0.0080, smooth=30, tone=lambda p, n: 2.3)
    F.add('toothLo', fangs(LO, yl, 1), 330, M, 'fixed', h=0.0062, col=BONE_F, smooth=20, tone=lambda p, n: 1.5 + 0.9 * ramp(p[1], yl, yl + 0.05))
    F.add('toothUp', fangs(UP, yu, -1), 330, G, 'fixed', h=0.0062, col=BONE_F, smooth=20, tone=lambda p, n: 1.5 + 0.9 * ramp(yu - p[1], 0.0, 0.05))
    # The tongue: broad and soft, up out of the throat, over the rim, down the front, a fold down its middle. Drawn in to nothing while the lid is shut.
    tg = U(ball((0, 0.560, 0.080), (0.100, 0.036, 0.130), rot=(-32, 0, 0)), ball((0, 0.630, 0.260), (0.118, 0.034, 0.140)), k=0.050)
    tg = U(tg, ball((0, 0.578, 0.410), (0.112, 0.078, 0.030), rot=(-8, 0, 0)), ball((0.012, 0.462, 0.428), (0.086, 0.088, 0.027)), k=0.042)
    F.add('tongue', bent(tg, lambda P: -0.0110 * np.exp(-(P[:, 0] / 0.020) ** 2), 0.006), 440, bone('tongue'), 'blush', h=0.0055, smooth=40, tone=lambda p, n: 0.86 + 0.22 * ramp(p[1], 0.40, 0.62))
    # The eyes, glaring up out of the throat (the game looks down on it: under the lid nobody would see them), a scowl over each.
    ec = (0.165, 0.592, 0.085)
    F.add('eye', ball(ec, (0.068, 0.056, 0.056)), 110, M, 'glow', h=0.0058, mirror=True, smooth=40, mat='glow')
    F.add('pupil', ball((ec[0] - 0.006, ec[1] + 0.022, ec[2] + 0.046), (0.013, 0.030, 0.014), rot=(-28, 0, 0)), 36, M, 'fixed', h=0.0036, col=EYE_DARK, mirror=True, smooth=40, mat='flat')
    F.add('scowl', U(plate([(-0.082, 0.004), (0.078, 0.032), (0.070, 0.070), (-0.082, 0.056)], (ec[0], ec[1] + 0.006, ec[2] - 0.012), (1, 0, 0), (0, 1, 0), 0.050, 0.008), cone((ec[0], ec[1] + 0.02, ec[2] - 0.050), (ec[0], 0.440, ec[2] - 0.060), 0.052, 0.060), k=0.01), 110, M, 'mouth', h=0.0062, mirror=True, smooth=18)
    return F

FIGURES['enemy:mimic'] = lambda: mimic_figure('enemy:mimic')
PAINT['enemy:mimic'] = dict(grad=(0.78, 1.10), sky=0.40, edge=0.46, facet=0.024)

# ── What the mole and the rat share ─────────────────────────────────────────

def tufts(form, rows, w, t, k=0.005, lift=0.011):
    """Flat wedges of fur laid on a form: rows of (from, outward, along, length)."""
    R = []
    for A, o, d, ln in rows:
        o, d = np.array(o, float), np.array(d, float); o /= np.linalg.norm(o); d /= np.linalg.norm(d)
        A = np.array(touch(form, tuple(np.array(A) + o * 0.30), tuple(-o), 0.60), float)
        on = lambda s: np.array(touch(form, tuple(A + d * s + o * 0.20), tuple(-o), 0.45, quiet=True))
        R.append((A - o * 0.006, on(ln * 0.5) + o * lift, on(ln) + o * lift * 0.8, w, t, tuple(o)))
    return fur(R, k=k)

def small_eye(F, skull, ex, ey, n_, size, role, turn=0.0, glint=0.3):
    """A round eye set into the head: a dark rim, the eye, a glint."""
    n_ = np.array(n_, float); n_ /= np.linalg.norm(n_); u = np.cross((0, 1, 0), n_); u /= np.linalg.norm(u); v = np.cross(n_, u)
    o = np.array([ex, ey, touch(skull, (ex, ey, 1.2), (0, 0, -1), 1.1)[2]]) - n_ * size * 0.25
    F.add('rim', ball(o, size * 1.28), 60, bone('head'), 'fixed', h=size * 0.20, col=EYE_DARK, mirror=True, smooth=40, mat='flat')
    F.add('eye', ball(o + n_ * size * 0.62, size * 0.88), 60, bone('head'), role, h=size * 0.16, mirror=True, smooth=40, mat='flat')
    F.add('glint', ball(o + n_ * size * 1.32 + u * size * 0.34 + v * size * 0.42, size * glint), 12, bone('head'), 'fixed', h=size * 0.10, col=(1, 1, 1), mirror=True, smooth=60, mat='flat')

def digits(at, spread, reach, r, claw, k=1.0, n=4, fan=0.3, drop=0.0):
    """Toes fanned out before (x, y, z), and the claw on each: (the toes, the claws)."""
    x, y, z = at
    T, C = [], []
    for i in range(n):
        s = (i - (n - 1) / 2) / ((n - 1) / 2)
        a = s * fan
        d = np.array([math.sin(a), 0, math.cos(a)])
        p = np.array([x + s * spread, y, z - abs(s) * reach * 0.30])
        q = p + d * reach + np.array([0, -drop, 0])
        T.append(cone(p, q, r * 1.06, r * 0.86))
        if claw: C.append(lock(q + d * r * 0.2 + np.array([0, r * 0.15, 0]), q + d * (r + claw * 0.45) + np.array([0, r * 0.30, 0]), q + d * (r + claw) - np.array([0, q[1] - 0.006, 0]), r * 0.52, r * 0.50, (0, 1, 0.3), end=0.08))
    return T, C

# ── The crag mole: a fat barrel, a long rosy snout, shovels for hands ───────

def mole_figure(char):
    F = Figure(char)
    H = bone('head')
    w_mole = lambda p: mix(bone('body'), H, smooth01(ramp(p[2] + 0.2 * (p[1] - 0.35), 0.29, 0.40)))
    trunk = U(ball((0, 0.325, -0.030), (0.292, 0.286, 0.385)), ball((0, 0.310, -0.270), (0.235, 0.232, 0.215)), k=0.06)
    trunk = U(trunk, ball((0, 0.345, 0.220), (0.235, 0.235, 0.210)), k=0.06)
    for q in (1, -1): trunk = U(trunk, ball((q * 0.215, 0.260, 0.190), (0.105, 0.135, 0.130)), k=0.04)
    rows = []
    for j, (z, n, ln) in enumerate(((0.260, 5, 0.105), (0.170, 6, 0.110), (0.070, 7, 0.115), (-0.035, 7, 0.115), (-0.140, 7, 0.110), (-0.245, 5, 0.100))):
        for i in range(n):
            a = math.radians(-72 + 144 * (i + 0.25 * (j % 2)) / (n - 1))
            if abs(a) > 1.35: continue
            o = np.array([math.sin(a), math.cos(a), 0.0])
            rows.append((np.array([0, 0.325, z]) + o * 0.1, o, (math.sin(a) * 0.30, -0.12 * abs(math.sin(a)), -1), ln * (1.0 if (i + j) % 2 else 0.80)))
    coat_ = lambda p, n: 'trim' if n[1] < -0.55 and p[1] < 0.20 else 'top'
    F.add('trunk', U(trunk, tufts(trunk, rows, 0.034, 0.016), k=0.005), 3600, w_mole, coat_, h=0.0080, smooth=16, plane=0.075, tone=lambda p, n: 0.80 + 0.24 * ramp(p[1], 0.62, 0.22))
    # ── The head: a small wedge of a skull, a scowl, a short furry lip under the snout ──
    skull = U(ball((0, 0.372, 0.395), (0.158, 0.148, 0.150)), ball((0, 0.330, 0.470), (0.118, 0.092, 0.118)), k=0.04)
    for q in (1, -1): skull = U(skull, ball((q * 0.070, 0.448, 0.492), (0.056, 0.020, 0.036), rot=(18, 0, 16 * q)), k=0.018)
    skull = U(skull, block((0, 0.293, 0.555), (0.070, 0.026, 0.075), 0.022, taper=(0.9, 1)), k=0.025)
    line = lambda P: P[:, 1] - 0.268 - 0.10 * np.maximum(0.52 - P[:, 2], 0)
    skull = cut(skull, where(ball((0, 0.15, 0.62), (0.25, 0.25, 0.22)), lambda P: np.maximum(line(P), 0.468 - P[:, 2])), k=0.003)
    ck = [((q * 0.120, y, 0.480), (q * 0.158, y - 0.012, 0.440), (q * 0.170, y - 0.040, 0.372), 0.034, 0.018, (q, 0.1, 0.5)) for q in (1, -1) for y in (0.420, 0.368, 0.318)]
    ck += [((x, 0.508, 0.455), (x * 1.2, 0.532, 0.410), (x * 1.5, 0.530, 0.330), 0.030, 0.017, (x * 5, 1, 0)) for x in (-0.048, 0, 0.048)]
    F.add('head', U(skull, fur(ck, k=0.005), k=0.005), 1300, w_mole, 'top', h=0.0058, smooth=15, plane=0.040, tone=lambda p, n: 0.84 if p[1] > 0.47 else 1.0)
    # The snout: a long bare trunk, ringed, its end flared round two nostrils.
    sn = U(cone((0, 0.342, 0.490), (0, 0.332, 0.790), 0.080, 0.056), cone((0, 0.332, 0.800), (0, 0.331, 0.832), 0.062, 0.061), k=0.012)
    sn = where(sn, lambda P: P[:, 2] - 0.866, k=0.016)
    sn = bent(sn, lambda P: -0.0042 * np.max([np.exp(-((P[:, 2] - z) / 0.006) ** 2) for z in (0.605, 0.655, 0.705, 0.752)], axis=0) * np.clip((P[:, 1] - 0.30) / 0.04, 0, 1), 0.006)
    for q in (1, -1): sn = cut(sn, ball((q * 0.022, 0.338, 0.872), (0.012, 0.017, 0.020)), k=0.004)
    F.add('snout', sn, 620, H, lambda p, n: 'leather' if p[2] > 0.798 else 'blush', h=0.0052, smooth=22, plane=0.034, tone=lambda p, n: 0.45 if p[2] > 0.80 and p[2] < 0.862 and abs(abs(p[0]) - 0.022) < 0.012 and abs(p[1] - 0.338) < 0.017 and n[2] < 0.7 else 1.0)
    jaw = U(cone((0, 0.262, 0.470), (0, 0.252, 0.600), 0.064, 0.040), k=0)
    F.add('jaw', where(jaw, lambda P: line(P) + 0.004), 220, bone('jaw'), 'trim', h=0.0050, smooth=16, plane=0.034, tone=lambda p, n: 0.86)
    F.add('gum', block((0, 0.2595, 0.555), (0.040, 0.010, 0.060), 0.006), 40, bone('jaw'), 'fixed', h=0.005, col=(0.10, 0.020, 0.022), smooth=20)
    F.add('palate', where(ball((0, 0.281, 0.555), (0.046, 0.018, 0.066)), lambda P: 0.2712 - P[:, 1]), 40, H, 'fixed', h=0.005, col=(0.16, 0.030, 0.034), smooth=24)
    F.add('tongue', ball((0, 0.2695, 0.555), (0.024, 0.0070, 0.052)), 50, bone('jaw'), 'fixed', h=0.0036, col=(0.42, 0.075, 0.085), smooth=30)
    F.add('fang', lock((0.017, 0.284, 0.624), (0.018, 0.262, 0.630), (0.017, 0.222, 0.626), 0.0120, 0.0095, (0, 0, 1), end=0.35), 40, H, 'fixed', h=0.0032, col=TOOTH, mirror=True, smooth=26)
    F.add('fangLow', lock((0.030, 0.252, 0.602), (0.031, 0.264, 0.604), (0.030, 0.284, 0.602), 0.0080, 0.0075, (0, 0, 1), end=0.08), 24, bone('jaw'), 'fixed', h=0.0030, col=TOOTH, mirror=True, smooth=26)
    small_eye(F, skull, 0.086, 0.424, (0.42, 0.18, 0.89), 0.0165, 'gold')
    e = ball((0.128, 0.492, 0.366), (0.050, 0.058, 0.032), rot=(-10, 24, -20))
    e2 = ball((0.134, 0.495, 0.392), (0.034, 0.042, 0.026), rot=(-10, 24, -20))
    F.add('ear', cut(e, e2, k=0.004), 110, H, 'top', h=0.0050, mirror=True, smooth=18, tone=lambda p, n: 0.86)
    F.add('earIn', where(grown(e2, -0.0015), lambda P: P[:, 2] - 0.386), 30, H, 'blush', h=0.0044, mirror=True, smooth=24)
    F.add('whisker', U(*[lock((0.056, 0.322 - 0.014 * i, 0.690), (0.092, 0.326 - 0.026 * i, 0.690), (0.140, 0.322 - 0.044 * i, 0.676), 0.0040, 0.0036, (0, 1, 0), end=0.1) for i in range(3)]), 48, H, 'fixed', h=0.0022, col=(0.60, 0.52, 0.42), mirror=True, smooth=30, mat='flat')
    # ── The shovels: a thick sleeve of fur, a broad rosy palm, five claws ──
    sleeve = U(cone((0.235, 0.270, 0.200), (0.282, 0.155, 0.235), 0.108, 0.092), cone((0.282, 0.155, 0.235), (0.290, 0.085, 0.262), 0.092, 0.074), k=0.03)
    hang = [((0.290 + 0.072 * math.sin(a), 0.120, 0.250 + 0.070 * math.cos(a)), (0.290 + 0.086 * math.sin(a), 0.088, 0.254 + 0.084 * math.cos(a)), (0.290 + 0.080 * math.sin(a), 0.052, 0.256 + 0.078 * math.cos(a)), 0.026, 0.014, (math.sin(a), 0.1, math.cos(a))) for a in (2 * math.pi * i / 9 for i in range(9))]
    F.add('legF', U(sleeve, fur(hang, k=0.005), k=0.005), 460, w_limb('legFR', 0.30, 0.18), 'top', h=0.0062, mirror=True, smooth=15, plane=0.045, tone=lambda p, n: 0.80 + 0.2 * ramp(p[1], 0.05, 0.22))
    T, C = digits((0.290, 0.034, 0.385), 0.088, 0.062, 0.0255, 0.074, n=5, fan=0.42)
    palm = U(ball((0.290, 0.044, 0.315), (0.108, 0.042, 0.120)), *T, k=0.012)
    F.add('handF', where(palm, lambda P: 0.002 - P[:, 1]), 460, bone('legFR'), 'blush', h=0.0056, mirror=True, smooth=17, plane=0.034)
    F.add('clawF', where(U(*C), lambda P: 0.002 - P[:, 1]), 120, bone('legFR'), 'metal', h=0.0036, mirror=True, smooth=26)
    bl = U(ball((0.172, 0.210, -0.270), (0.088, 0.110, 0.115)), cone((0.176, 0.150, -0.262), (0.176, 0.062, -0.255), 0.074, 0.056), k=0.03)
    F.add('legB', bl, 230, w_limb('legBR', 0.27, 0.16), 'top', h=0.0060, mirror=True, smooth=15, plane=0.045, tone=lambda p, n: 0.78 + 0.2 * ramp(p[1], 0.05, 0.2))
    T, C = digits((0.176, 0.024, -0.185), 0.044, 0.030, 0.0165, 0.026, n=4, fan=0.35)
    F.add('footB', where(U(ball((0.176, 0.030, -0.225), (0.058, 0.030, 0.072)), *T, k=0.008), lambda P: 0.002 - P[:, 1]), 220, bone('legBR'), 'blush', h=0.0046, mirror=True, smooth=17)
    F.add('clawB', where(U(*C), lambda P: 0.002 - P[:, 1]), 60, bone('legBR'), 'metal', h=0.0030, mirror=True, smooth=26)
    F.add('tail', chain([(0, 0.330, -0.440, 0.046), (0, 0.362, -0.530, 0.038), (0, 0.392, -0.596, 0.022)], k=0.01), 130, bone('tail'), 'blush', h=0.0056, smooth=20, plane=0.03)
    return F

FIGURES['enemy:cragMole'] = lambda: mole_figure('enemy:cragMole')
PAINT['enemy:cragMole'] = dict(grad=(0.76, 1.12), sky=0.40, edge=0.38, facet=0.024)

# ── The stray rat: long and low, a pointed snout, big torn ears, a bare ringed tail ──

def rat_figure(char):
    F = Figure(char)
    H = bone('head')
    w_rat = lambda p: mix(bone('body'), H, smooth01(ramp(p[2] + 0.2 * (p[1] - 0.3), 0.23, 0.31)))
    trunk = U(ball((0, 0.248, -0.120), (0.192, 0.176, 0.228)), ball((0, 0.252, 0.060), (0.170, 0.160, 0.200)), k=0.06)
    trunk = U(trunk, ball((0, 0.258, 0.200), (0.138, 0.138, 0.140)), k=0.05)
    for q in (1, -1): trunk = U(trunk, ball((q * 0.130, 0.200, -0.190), (0.066, 0.110, 0.105)), ball((q * 0.108, 0.205, 0.185), (0.055, 0.095, 0.078)), k=0.03)
    rows = []
    for j, (z, n, ln) in enumerate(((0.215, 5, 0.080), (0.140, 5, 0.084), (0.055, 6, 0.088), (-0.035, 6, 0.090), (-0.125, 6, 0.090), (-0.210, 5, 0.084))):
        for i in range(n):
            a = math.radians(-78 + 156 * (i + 0.3 * (j % 2)) / (n - 1))
            if abs(a) > 1.45: continue
            o = np.array([math.sin(a), math.cos(a), 0.0])
            rows.append((np.array([0, 0.250, z]) + o * 0.06, o, (math.sin(a) * 0.25, -0.10 * abs(math.sin(a)), -1), ln * (1.0 if (i + j) % 2 else 0.78)))
    F.add('trunk', U(trunk, tufts(trunk, rows, 0.026, 0.013, 0.004, 0.009), k=0.004), 3200, w_rat, lambda p, n: 'trim' if n[1] < -0.55 and p[1] < 0.15 else 'top', h=0.0062, smooth=16, plane=0.055, tone=lambda p, n: 0.82 + 0.22 * ramp(p[1], 0.42, 0.16))
    # ── The head: a wedge from the ears to the nose, a heavy brow ──
    skull = U(ball((0, 0.318, 0.330), (0.116, 0.108, 0.118)), cone((0, 0.312, 0.390), (0, 0.290, 0.585), 0.090, 0.036), k=0.03)
    for q in (1, -1): skull = U(skull, ball((q * 0.058, 0.374, 0.418), (0.044, 0.014, 0.034), rot=(26, 0, 20 * q)), k=0.014)
    line = lambda P: P[:, 1] - 0.2555 - 0.12 * np.maximum(P[:, 2] - 0.50, 0) - 0.10 * np.maximum(0.44 - P[:, 2], 0)
    skull = cut(skull, where(ball((0, 0.15, 0.53), (0.2, 0.2, 0.2)), lambda P: np.maximum(line(P), 0.395 - P[:, 2])), k=0.003)
    ck = [((q * 0.092, y, 0.400), (q * 0.122, y - 0.010, 0.366), (q * 0.128, y - 0.034, 0.306), 0.026, 0.014, (q, 0.1, 0.5)) for q in (1, -1) for y in (0.332, 0.294, 0.258)]
    ck += [((x, 0.418, 0.370), (x * 1.2, 0.434, 0.330), (x * 1.5, 0.430, 0.262), 0.023, 0.013, (x * 6, 1, 0)) for x in (-0.034, 0, 0.034)]
    pale = lambda p, n: 'trim' if p[2] > 0.440 and p[1] < 0.330 - 0.20 * (p[2] - 0.44) else 'top'
    F.add('head', U(skull, fur(ck, k=0.004), k=0.004), 1500, w_rat, pale, h=0.0046, smooth=15, plane=0.032, tone=lambda p, n: 0.86 if p[1] > 0.39 else 1.0)
    F.add('nose', U(ball((0, 0.293, 0.610), (0.034, 0.030, 0.033)), ball((0, 0.276, 0.600), (0.017, 0.018, 0.020)), k=0.010), 130, H, 'leather', h=0.0038, smooth=24)
    jaw = cone((0, 0.246, 0.400), (0, 0.250, 0.545), 0.056, 0.022)
    F.add('jaw', where(jaw, lambda P: line(P) + 0.0035), 220, bone('jaw'), 'trim', h=0.0042, smooth=16, plane=0.028, tone=lambda p, n: 0.84)
    F.add('gum', block((0, 0.2475, 0.478), (0.030, 0.0085, 0.062), 0.005), 40, bone('jaw'), 'fixed', h=0.0042, col=(0.10, 0.020, 0.022), smooth=20)
    F.add('palate', where(ball((0, 0.2675, 0.478), (0.036, 0.016, 0.068)), lambda P: 0.2590 + 0.12 * np.maximum(P[:, 2] - 0.50, 0) - P[:, 1]), 40, H, 'fixed', h=0.0042, col=(0.16, 0.030, 0.034), smooth=24)
    F.add('tongue', ball((0, 0.2560, 0.478), (0.018, 0.0055, 0.050)), 50, bone('jaw'), 'fixed', h=0.0030, col=(0.42, 0.075, 0.085), smooth=30)
    F.add('fang', lock((0.0105, 0.272, 0.578), (0.0110, 0.252, 0.584), (0.0105, 0.216, 0.578), 0.0100, 0.0080, (0, 0, 1), end=0.45), 40, H, 'fixed', h=0.0028, col=(0.70, 0.52, 0.17), mirror=True, smooth=26)
    F.add('fangLow', lock((0.0080, 0.250, 0.548), (0.0082, 0.262, 0.551), (0.0080, 0.280, 0.549), 0.0068, 0.0060, (0, 0, 1), end=0.4), 24, bone('jaw'), 'fixed', h=0.0024, col=(0.70, 0.52, 0.17), mirror=True, smooth=26)
    small_eye(F, skull, 0.068, 0.352, (0.60, 0.24, 0.76), 0.0165, 'gold')
    F.add('whisker', U(*[lock((0.030, 0.284 - 0.009 * i, 0.555), (0.068, 0.292 - 0.022 * i, 0.548), (0.118, 0.292 - 0.040 * i, 0.516), 0.0034, 0.0030, (0, 1, 0), end=0.1) for i in range(3)]), 48, H, 'fixed', h=0.0019, col=(0.60, 0.52, 0.42), mirror=True, smooth=30, mat='flat')
    # Ears like dishes; a bite out of the left one.
    ring = [(math.cos(a), math.sin(a)) for a in (2 * math.pi * i / 12 for i in range(12))]
    for q, nm in ((1, 'R'), (-1, 'L')):
        ea, eu, ev = np.array([q * 0.104, 0.428, 0.292]), np.array([0.90, -q * 0.06, -q * 0.42]), np.array([q * 0.10, 0.985, -0.06])
        eu /= np.linalg.norm(eu); ev = ev - eu * (ev @ eu); ev /= np.linalg.norm(ev)
        fw = np.cross(eu, ev); fw = fw if fw[2] > 0 else -fw
        e = plate([(x * 0.074, y * 0.079) for x, y in ring], tuple(ea), tuple(eu), tuple(ev), 0.022, 0.009)
        e2 = plate([(x * 0.055, y * 0.059) for x, y in ring], tuple(ea + fw * 0.0190), tuple(eu), tuple(ev), 0.024, 0.006)
        torn = [ball(ea + eu * q * 0.070 + ev * 0.048, 0.033), ball(ea + eu * q * 0.080 + ev * 0.004, 0.021)] if q < 0 else []
        F.add('ear' + nm, cut(e, e2, *torn, k=0.003), 190, H, 'top', h=0.0044, smooth=20, tone=lambda p, n: 0.84)
        F.add('earIn' + nm, cut(where(grown(e2, -0.0010), lambda P, ea=ea, fw=fw: (P - ea) @ fw - 0.0105), *[grown(t, 0.007) for t in torn]), 60, H, 'blush', h=0.0038, smooth=24)
    # ── Four short legs, their fur ending in points over bare pink feet ──
    for nm, b, x, z, k in (('F', 'legFR', 0.120, 0.205, 0.92), ('B', 'legBR', 0.142, -0.195, 1.0)):
        leg = U(ball((x * 0.96, 0.170, z), (0.056 * k, 0.076, 0.068 * k)), cone((x, 0.140, z), (x + 0.002, 0.058, z + 0.004), 0.054 * k, 0.040 * k), k=0.02)
        hang = [((x + 0.036 * math.sin(a), 0.078, z + 0.036 * math.cos(a)), (x + 0.045 * math.sin(a), 0.060, z + 0.045 * math.cos(a)), (x + 0.041 * math.sin(a), 0.036, z + 0.041 * math.cos(a)), 0.017, 0.010, (math.sin(a), 0.1, math.cos(a))) for a in (2 * math.pi * i / 7 for i in range(7))]
        F.add('leg' + nm, U(leg, fur(hang, k=0.004), k=0.004), 260, w_limb(b, 0.21, 0.13), 'top', h=0.0048, mirror=True, smooth=15, plane=0.032, tone=lambda p, n: 0.80 + 0.2 * ramp(p[1], 0.03, 0.16))
        T, C = digits((x + 0.002, 0.017, z + 0.040), 0.030, 0.022, 0.0125, 0.016, n=4, fan=0.38)
        F.add('foot' + nm, where(U(cone((x, 0.055, z), (x, 0.030, z + 0.010), 0.026, 0.028), ball((x + 0.002, 0.021, z + 0.026), (0.036, 0.020, 0.042)), *T, k=0.006), lambda P: 0.002 - P[:, 1]), 220, bone(b), 'blush', h=0.0036, mirror=True, smooth=18)
        F.add('claw' + nm, where(U(*C), lambda P: 0.002 - P[:, 1]), 48, bone(b), 'metal', h=0.0022, mirror=True, smooth=26)
    tl = chain([(0, 0.262, -0.270, 0.040), (0, 0.232, -0.390, 0.034), (0, 0.190, -0.540, 0.027), (0, 0.150, -0.700, 0.019), (0, 0.126, -0.830, 0.011), (0, 0.120, -0.895, 0.005)], k=0.01)
    tl = bent(tl, lambda P: (0.0042 * (np.mod((-P[:, 2] - 0.29) / 0.058, 1.0)) - 0.0021) * np.clip((P[:, 2] + 0.88) / 0.2, 0, 1), 0.006)
    F.add('tail', tl, 560, bone('tail'), 'blush', h=0.0046, smooth=20, tone=lambda p, n: 1.04 - 0.16 * (((-p[2] - 0.29) / 0.058) % 1.0 < 0.16))
    return F

FIGURES['enemy:strayRat'] = lambda: rat_figure('enemy:strayRat')
PAINT['enemy:strayRat'] = dict(grad=(0.76, 1.12), sky=0.40, edge=0.38, facet=0.024)

LOW['enemy:mimic'] = dict(chest=440, post=80, foot=64, collar=40, bands=400, stud=Links(chest_studs), ringR=56, ringL=56, lid=440, arch=100, lidBand=330, lidStud=Links(lid_studs), lockLid=32, lock=32, keyhole=40, gem=20, gumLo=96, gumUp=96, toothLo=112, toothUp=112, tongue=100, eye=36, pupil=8, scowl=24, gum=36)
LOW['enemy:cragMole'] = dict(trunk=960, head=400, snout=200, jaw=44, gum=8, palate=10, tongue=14, fang=10, fangLow=6, rim=14, eye=20, glint=4, ear=48, earIn=14, whisker=18, legF=130, handF=130, clawF=30, legB=60, footB=44, clawB=16, tail=36)
LOW['enemy:strayRat'] = dict(trunk=680, head=380, nose=30, jaw=40, gum=8, palate=10, tongue=14, fang=10, fangLow=6, rim=14, eye=20, glint=4, whisker=18, earR=84, earL=96, earInR=18, earInL=20, legF=60, footF=48, clawF=16, legB=60, footB=48, clawB=16, tail=220)
