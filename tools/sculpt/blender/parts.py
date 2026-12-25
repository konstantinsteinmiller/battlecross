"""
The parts people are dressed in (roadmap #300): one function each, on the drawn rig's bones, so a figure (`fine.py`, `people.py`) is a
list of calls and only what is its own is modelled for it. Every piece is closed and stands clear of the one below it; nothing has
to be matched at a seam. +X is the figure's own right; `mirror=True` makes the other side.

A new part goes here as soon as a second figure wears it.
"""
# ─── Which bones a corner rides, by where it is ─────────────────────────────

def mix(a, b, t):
    t = max(0.0, min(1.0, t))
    out = {k: v * (1 - t) for k, v in a.items()}
    for k, v in b.items(): out[k] = out.get(k, 0) + v * t
    return {k: v for k, v in out.items() if v > 1e-3}
def ramp(x, a, b): return max(0.0, min(1.0, (x - a) / (b - a)))
def bone(n): return {n: 1.0}

def w_head(p): return mix(bone('neck'), bone('head'), ramp(p[1], 0.80, 0.85))
def w_trunk(p):
    lo = mix(bone('hips'), bone('torso'), ramp(p[1], 0.38, 0.49))
    return mix(lo, bone('neck'), ramp(p[1], 0.79, 0.83) * 0.6)
def w_shoulder(p): return mix(bone('torso'), bone('armR'), ramp(p[0], 0.135, 0.215))
def w_upper(p):
    """An upper arm that ends in a ball at the elbow, turning in the mouth of a bracer: nothing to fold."""
    return mix(bone('torso'), bone('armR'), smooth01(ramp(p[0], 0.10, 0.225)))
def w_arm(p):
    a = mix(bone('torso'), bone('armR'), smooth01(ramp(p[0], 0.10, 0.225)))
    return mix(a, bone('foreR'), ramp(p[1], 0.685, 0.535))
def w_fore(p): return bone('foreR')
def w_hem(p):
    """A hem hung round both legs."""
    k = 0.42 * smooth01((0.43 - p[1]) / 0.18)
    s = smooth01((p[0] + 0.09) / 0.18)
    return {b: v for b, v in (('hips', 1 - k), ('legR', k * s), ('legL', k * (1 - s))) if v > 1e-3}
def w_leg(p):
    a = mix(bone('hips'), bone('legR'), ramp(p[1], 0.46, 0.25))
    return mix(a, bone('shinR'), ramp(p[1], 0.240, 0.170))
def w_boot(p): return mix(bone('shinR'), bone('footR'), ramp(p[1], 0.115, 0.055))
def w_waist(p): return {'hips': 0.5, 'torso': 0.5}

# ─── Hands, in the grip's own space (grips.ts: the grip along Z, +X the back of the hand, +Y the wrist) ─────────────────

def fist_solid(size=1.0, cuffed=False):
    """A closed fist: palm block, four fingers of three joints with raised knuckles, a thumb across them."""
    fs = [block((0.002, 0.020, -0.016), (0.037, 0.034, 0.050), 0.016, taper=(0.75, 0.80))]
    fingers = []
    for z, l, r in ((0.027, 0.95, 0.0145), (-0.002, 1.05, 0.0155), (-0.031, 1.0, 0.0150), (-0.058, 0.86, 0.0132)):
        fingers.append(chain([(0.036, 0.034, z, r), (0.052 * l, 0.010, z, r * 1.12), (0.044 * l, -0.036 * l, z, r * 1.02), (0.004, -0.047 * l, z, r * 0.98), (-0.024, -0.032 * l, z, r * 0.86)], k=0.006))
    hand = U(*fs, U(*fingers), k=0.005)
    thumb = chain([(-0.030, 0.034, 0.018, 0.0185), (-0.044, 0.002, 0.036, 0.0175), (-0.032, -0.030, 0.034, 0.0160), (-0.012, -0.046, 0.026, 0.0130)], k=0.008)
    return U(hand, thumb, k=0.006)

def open_hand():
    """A relaxed hand hanging from the wrist at the origin (its own space: -Y down, +X the back of the hand, +Z forward)."""
    palm = block((0.000, -0.046, 0.000), (0.023, 0.040, 0.043), 0.018, taper=(1.05, 0.72))
    heel = ball((-0.012, -0.034, 0.022), (0.020, 0.030, 0.022))
    parts = []
    for z, l, r in ((0.034, 0.94, 0.0140), (0.010, 1.05, 0.0148), (-0.014, 1.0, 0.0143), (-0.036, 0.84, 0.0125)):
        z2 = z * 1.18
        parts.append(chain([(0.006, -0.076, z, r * 1.1), (0.014, -0.106 * l - 0.004, z2, r * 1.05), (-0.002, -0.134 * l - 0.004, z2 * 1.02, r * 0.94), (-0.024, -0.147 * l - 0.004, z2, r * 0.72)], k=0.006))
    thumb = chain([(-0.008, -0.020, 0.032, 0.018), (-0.018, -0.052, 0.060, 0.0165), (-0.026, -0.084, 0.066, 0.0148), (-0.034, -0.102, 0.058, 0.0105)], k=0.008)
    return U(palm, heel, *parts, thumb, k=0.007)

def placed(f, m, s=1.0):
    """A form of its own space put into the rig's by a 4x4 matrix, scaled s."""
    M = np.array(m.to_3x3()); t = np.array(m.translation)
    c = np.array([[x, y, z] for x in (f.lo[0], f.hi[0]) for y in (f.lo[1], f.hi[1]) for z in (f.lo[2], f.hi[2])]) * s @ M.T + t
    return Field(lambda P: f(((P - t) @ M) / s) * s, c.min(axis=0), c.max(axis=0))

def mirrored(f):
    lo, hi = f.lo.copy(), f.hi.copy()
    lo[0], hi[0] = -f.hi[0], -f.lo[0]
    return Field(lambda P: f(P * np.array([-1.0, 1, 1])), lo, hi)

# ─── The head everybody human wears ─────────────────────────────────────────

BROW = [(0.0165, 0.9765), (0.0150, 0.9915), (0.0400, 1.0030), (0.0660, 1.0120), (0.0880, 0.9950), (0.0640, 0.9955), (0.0400, 0.9860), (0.0270, 0.9775)]
BROW_FEM = [(0.0170, 0.9800), (0.0160, 0.9900), (0.0400, 1.0015), (0.0640, 1.0095), (0.0880, 0.9985), (0.0640, 1.0010), (0.0400, 0.9915), (0.0260, 0.9815)]
BROW_BUSHY = [(0.0110, 0.9745), (0.0090, 0.9960), (0.0380, 1.0110), (0.0660, 1.0200), (0.0980, 0.9980), (0.1010, 0.9860), (0.0660, 0.9930), (0.0400, 0.9850), (0.0250, 0.9750)]
LIP = [(-0.0370, -0.0140), (-0.0190, 0.0090), (0, 0.0130), (0.0190, 0.0090), (0.0370, -0.0140), (0.0190, -0.0040), (0, -0.0020), (-0.0190, -0.0040)]
LIP_FEM = [(-0.0270, 0.0000), (-0.0120, 0.0120), (0, 0.0060), (0.0120, 0.0120), (0.0270, 0.0000), (0.0120, -0.0150), (0, -0.0180), (-0.0120, -0.0150)]

def human_head(F, jaw=1.0, nose=1.0, brow=BROW, brow_out=0.0062, lip=LIP, iris=(0.075, 0.032, 0.016), fem=False, ears=True, tris=2200, tone=None):
    """Head, eyes, lids, brows and mouth; `jaw` and `nose`: how wide. The eyes, brows and mouth stay where the face's bones are, so
    every human shares the hero's pivots (`fine.json`). Gives back the form without its features, the whole one, and on(poly, i, o):
    a patch laid on the face."""
    # Read off the hero's sheet, front and side (0.42 m = 234 px of them): ONE soft form, round from ear to ear and
    # drawn in to a small flat chin, with a jaw that climbs back to the ear. No planes: the sheet's face is the one soft thing on
    # him. Brows, mouth and lashes are laid on that form, so they follow it from every side
    face = [(0.840, 0.024, 0.072, 0.050), (0.852, 0.0465, 0.0895, 0.060), (0.870, 0.0665, 0.0955, 0.070), (0.892, 0.0825, 0.0980, 0.085), (0.915, 0.0900, 0.0990, 0.095), (0.940, 0.0935, 0.1000, 0.100),
                   (0.965, 0.0950, 0.1005, 0.105), (0.990, 0.0955, 0.1010, 0.108), (1.015, 0.0965, 0.0985, 0.108), (1.040, 0.0970, 0.0870, 0.108), (1.075, 0.0875, 0.0760, 0.100)]
    face = turned([(y, x * (1 + (jaw - 1) * ramp(y, 0.965, 0.90)), a, b) for y, x, a, b in face], 2.12, cz=0.018, r=0.022)
    face = where(face, lambda P: (0.8465 + 0.55 * np.maximum(0.060 - P[:, 2], 0) - P[:, 1]) * 0.88, k=0.018)                       # the jaw's line, up to the ear
    base = U(face, ball((0, 1.030, -0.014), (0.106, 0.104, 0.117)), k=0.030)
    base = U(base, ball((0, 0.8620, 0.101), (0.024 * jaw, 0.0125, 0.0150)), k=0.022)                                        # chin
    base = U(base, ball((0, 0.8960, 0.100), (0.032, 0.0240, 0.0195)), k=0.034)                                        # the mouth stands forward of the cheeks
    for q in (1, -1):                                                                                                # (no cheeks of their own: the owner found them puffed)
        base = U(base, cone((q * 0.016, 0.990, 0.1115), (q * 0.072, 1.003, 0.0850), 0.0100, 0.0090), k=0.018)             # brow ridge
    skull = base
    for q in (1, -1): skull = cut(skull, ball((q * 0.0440, 0.968, 0.1420), (0.0320, 0.0220, 0.0385)), k=0.024)          # the hollow beside the nose
    for q in (1, -1): skull = cut(skull, ball((q * 0.0500, 0.967, 0.1240), (0.0295, 0.0205, 0.0265)), k=0.008)          # eye sockets
    nose_ = chain([(0, 0.994, 0.1110, 0.0100 * nose), (0, 0.962, 0.1225, 0.0130 * nose), (0, 0.9335, 0.1335, 0.0152 * nose)], k=0.006)
    nose_ = U(nose_, *[ball((q * 0.0135 * nose, 0.9310, 0.1210), (0.0105 * nose, 0.0095 * nose, 0.0130)) for q in (1, -1)], k=0.010)
    skull = U(skull, nose_, k=0.009)
    skull = U(skull, ball((0, 0.8775, 0.1165), (0.020, 0.0050, 0.0060)), k=0.010)                                     # the lower lip
    skull = U(skull, cone((0, 0.895, -0.020), (0, 0.765, -0.014), 0.060, 0.076), k=0.022)
    ear = cut(ball((0.1045, 0.954, -0.024), (0.018, 0.037, 0.026), rot=(8, 32, -10)), ball((0.1165, 0.957, -0.010), (0.011, 0.024, 0.015), rot=(8, 32, -10)), k=0.006)
    if ears: skull = U(skull, ear, mirrored(ear), k=0.008)
    def face_role(p, n):
        if 0.914 < p[1] < 0.936 and p[2] > 0.130 and abs(p[0]) < 0.024: return 'blush'
        if abs(p[0]) > 0.102 and 0.90 < p[1] < 1.0: return 'blush'
        return 'skin'
    def face_tone(p, n):
        t = 1.0
        if abs(p[0]) < 0.028 and p[2] > 0.112 and 0.915 < p[1] < 0.985: t *= 1.0 + 0.06 * n[2] - 0.20 * min(1.0, abs(n[0]) * 1.3)   # the nose: a lit front, softly darker sides
        t *= 1 - 0.13 * smooth01(ramp(abs(p[0]), 0.050, 0.088)) * smooth01(ramp(p[1], 0.955, 0.905))                                       # the cheek turns away
        t *= 1 - 0.10 * math.exp(-((p[1] - 0.8815) / 0.0045) ** 2) * math.exp(-(p[0] / 0.018) ** 2) * (p[2] > 0.09)       # under the lip
        return t * (tone(p, n) if tone else 1.0)
    F.add('head', skull, tris, w_head, face_role, h=0.0032, tone=face_tone, smooth=75)
    on = lambda poly, i, o: where(shell(base, i, o), lambda P, g=poly2(poly): np.maximum(g(P[:, :2]), 0.04 - P[:, 2]), k=0.0015)
    eyeball = ball((0.0500, 0.9670, 0.0800), (0.0275, 0.0190, 0.0225), rot=(0, 16, 0))
    F.add('eye', eyeball, 80, bone('head'), 'fixed', h=0.002, col=(0.86, 0.80, 0.72), mirror=True, smooth=80, tone=lambda p, n: 1.0 if p[1] < 0.975 else 0.70)
    F.add('iris', ball((0.0475, 0.9675, 0.0970), (0.0132, 0.0162, 0.0092), rot=(0, 14, 0)), 70, bone('head'), 'fixed', h=0.0013, col=iris, mirror=True, smooth=80, tone=lambda p, n: 1.25 if p[1] < 0.962 else 0.8)
    F.add('pupil', ball((0.0477, 0.9690, 0.1028), (0.0070, 0.0090, 0.0045), rot=(0, 14, 0)), 50, bone('head'), 'fixed', h=0.0010, col=(0.014, 0.007, 0.005), mirror=True, smooth=80)
    F.add('glint', ball((0.0507, 0.9740, 0.1061), (0.0026, 0.0026, 0.0018)), 16, bone('head'), 'fixed', h=0.0008, col=(0.9, 0.9, 0.9), mirror=True, smooth=80, mat='glow')
    over = U(skull, eyeball)
    line = ((0.0275, 0.9710, 0.0020), (0.0350, 0.9790, 0.0036), (0.0490, 0.9840, 0.0044), (0.0650, 0.9800, 0.0044), (0.0755, 0.9715, 0.0024))
    if fem: line = ((0.0260, 0.9705, 0.0022), (0.0345, 0.9795, 0.0040), (0.0490, 0.9850, 0.0052), (0.0660, 0.9820, 0.0054), (0.0850, 0.9800, 0.0026))      # drawn out past the corner
    lash = [(x, y, touch(over, (x, y, 0.4), (0, 0, -1))[2] + 0.0006, r_) for x, y, r_ in line]
    F.add('lash', chain(lash, k=0.002), 70, bone('head'), 'fixed', h=0.0018, col=(0.045, 0.018, 0.011), mirror=True, smooth=50)
    F.add('lid', ball((0.0500, 0.9665, 0.0805), (0.0295, 0.0212, 0.0250), rot=(0, 14, 0)), 60, bone('lids'), 'lid', h=0.0024, mirror=True, smooth=60)
    F.add('brow', on(brow, -0.004, brow_out), 80, bone('browR'), 'brow', h=0.0020, mirror=True, smooth=30, tone=lambda p, n: 1.25 if n[1] > 0.3 else 1.0)
    # A frown: its line at rest is a third as tall (the mouth bone's scale), and it opens to a shout.
    if lip: F.add('mouth', on([(x, y + 0.8905) for x, y in lip], -0.005, 0.0016), 70, bone('mouth'), 'mouth', h=0.0018, smooth=40)
    return base, skull, on

# ─── Hair: pointed locks grown out of one mass ──────────────────────────────

class Hair:
    """`fall`: a lock that hangs; `sweep`: one combed over the crown; `front`: a point `lift` off the front of the skull. The locks
    are collected in L; `form()` melts them into the mass."""
    def __init__(self):
        self.L = []
        self.whole = U(ball((0, 1.032, -0.018), (0.118, 0.108, 0.138)), ball((0, 0.985, -0.052), (0.113, 0.085, 0.104)), k=0.03)
        self.mass = where(self.whole, lambda P: np.minimum(np.where(P[:, 2] > 0.02, 1.062 - P[:, 1] + (0.075 - P[:, 2]) * 0.5, 0.935 - P[:, 1] + np.maximum(P[:, 2] + 0.02, 0) * 1.6), 1.0), k=0.012)
        self.c = np.array([0, 1.010, -0.018])
    def dome(self, az, el, out=0.0):
        """A point over the skull: az 0 at his right, 90 in front; el up from the level of the brows."""
        a, e = math.radians(az), math.radians(el)
        d = np.array([math.cos(a) * math.cos(e), math.sin(e), math.sin(a) * math.cos(e)])
        return np.array(touch(self.whole, self.c + d * 0.35, -d)) + d * out, d
    def at(self, az, y, out=0.0):
        a = math.radians(az)
        d = np.array([math.cos(a), 0, math.sin(a)])
        q = np.array(touch(self.whole, (0.35 * d[0], max(0.925, y), 0.35 * d[2] - 0.018), -d)) + d * out
        q[1] = y
        return q, d
    def fall(self, az0, y0, az1, y1, out0, belly, out1, w, t=0.016):
        """A lock that falls from (az0, y0) to a point at (az1, y1), standing `belly` off the head on its way."""
        a, c = self.at(az0, y0, out0)[0], self.at(az1, y1, out1)[0]
        b, d = self.at((az0 + az1) / 2, (y0 + y1) / 2 + (y0 - y1) * 0.12, belly)
        self.L.append(lock(a, b, c, w, t, (d[0], 0.15, d[2]), end=0.03))
    def sweep(self, az0, el0, az1, el1, lift, out, w, t=0.018):
        """A lock combed over the crown from one place to another, its point standing `out` off the head."""
        a = self.dome(az0, el0, -0.008)[0]
        c, d1 = self.dome(az1, el1, out)
        b, d = self.dome((az0 + az1) / 2, (el0 + el1) / 2, lift)
        self.L.append(lock(a, b, c, w, t, d, end=0.03))
    def front(self, x, y, lift, z=None):
        if z is None: z = touch(self.whole, (x, y, 0.4), (0, 0, -1))[2]
        return (x, y, z + lift)
    def form(self): return U(self.mass, *self.L, k=0.003)

def w_hair(p): return mix(bone('head'), bone('hairF'), 0.55 * ramp(p[2], 0.06, 0.12) * ramp(p[1], 1.14, 1.05)) if p[2] > 0 else mix(bone('head'), bone('hairB'), 0.6 * ramp(p[1], 0.99, 0.92))

# ─── Legs and feet ──────────────────────────────────────────────────────────

def trousers(F, role='legs', tris=280):
    lg = U(ball((0.085, 0.385, 0), (0.082, 0.070, 0.105)), cone((0.094, 0.38, 0), (0.113, 0.29, 0.002), 0.078, 0.080), ball((0.119, 0.262, 0.006), (0.086, 0.048, 0.090)), cone((0.119, 0.25, 0), (0.121, 0.17, 0), 0.074, 0.060), k=0.03)
    for pts in ([(0.18, 0.300, 0.3), (0.12, 0.278, 0.3), (0.06, 0.290, 0.3)], [(0.17, 0.250, 0.3), (0.11, 0.236, 0.3), (0.05, 0.252, 0.3)], [(0.05, 0.330, 0.3), (0.09, 0.312, 0.3)]): lg = crease(lg, pts, 0.026, 0.0065)
    for pts in ([(0.17, 0.290, -0.3), (0.06, 0.275, -0.3)],): lg = crease(lg, pts, 0.028, 0.0065, d=(0, 0, 1))
    F.add('trousers', lg, tris, w_leg, role, h=0.005, mirror=True, smooth=11, plane=0.042)

BOOT = Matrix.Translation(Vector((0.121, 0, 0))) @ Matrix.Rotation(math.radians(17), 4, 'Y')

def boots(F, role='boot', tris=450):
    """A heavy leather boot with a toe cap and a sole; its shaft ends at the calf."""
    sh = U(turned([(0.075, 0.066, 0.070, 0.072), (0.11, 0.062, 0.064, 0.066), (0.15, 0.067, 0.068, 0.070), (0.21, 0.074, 0.074, 0.074)], 2.6),
           block((0, 0.050, -0.030), (0.054, 0.046, 0.052), 0.024), cone((0, 0.092, 0.004), (0.003, 0.050, 0.088), 0.062, 0.046),
           block((0.004, 0.043, 0.098), (0.063, 0.036, 0.066), 0.030, taper=(0.86, 0.80)), k=0.028)
    for pts in ([(-0.07, 0.100, 0.3), (0, 0.086, 0.3), (0.07, 0.100, 0.3)], [(-0.07, 0.125, 0.3), (0, 0.112, 0.3), (0.07, 0.128, 0.3)]): sh = crease(sh, pts, 0.026, 0.005)
    sh = groove(sh, [(-0.075, 0.3, 0.058), (-0.03, 0.3, 0.078), (0.03, 0.3, 0.080), (0.078, 0.3, 0.060)], 0.0050, d=(0, -1, 0), k=0.006)                    # the toe cap's seam
    sh = where(sh, lambda P: 0.018 - P[:, 1], k=0.004)
    F.add('boot', placed(sh, BOOT), tris, w_boot, role, h=0.0042, mirror=True, smooth=11, plane=0.036)
    foot2 = [(-0.052, -0.090), (0.052, -0.090), (0.064, -0.030), (0.062, 0.030), (0.074, 0.090), (0.066, 0.146), (0.030, 0.172), (-0.026, 0.172), (-0.060, 0.146), (-0.070, 0.090), (-0.060, 0.030), (-0.062, -0.030)]
    F.add('sole', placed(plate([(x * 0.97, z * 0.97) for x, z in foot2], (0, 0.013, 0), (1, 0, 0), (0, 0, 1), 0.013, 0.004), BOOT), 56, bone('footR'), 'boot', h=0.004, mirror=True, tone=lambda p, n: 0.42)

def boot_cuffs(F, role='shin', tris=260):
    """The turned-down cuff, slit at the outside."""
    cf = turned([(0.150, 0.096, 0.098, 0.098), (0.185, 0.090, 0.092, 0.092), (0.222, 0.083, 0.085, 0.085), (0.238, 0.079, 0.081, 0.081)], 2.6, r=0.006)
    cfin = turned([(0.10, 0.080, 0.082, 0.082), (0.205, 0.070, 0.072, 0.072), (0.26, 0.068, 0.070, 0.070)], 2.6, r=0.002)
    def cuff_g(P):
        a = np.arctan2(P[:, 2], P[:, 0])
        low = 0.156 + 0.012 * np.cos(a - 0.4) + 0.005 * np.sin(3 * a)
        return np.maximum(low - P[:, 1], np.minimum(0.030 - np.abs(np.angle(np.exp(1j * (a - 1.02)))) * 0.085 - np.maximum(P[:, 1] - 0.158, 0) * 0.42, 0.03))
    cff = where(cut(cf, cfin), cuff_g, k=0.003)
    F.add('cuff', placed(cff, BOOT), tris, bone('shinR'), role, h=0.004, mirror=True, smooth=20)

# ─── Arms and hands ─────────────────────────────────────────────────────────

def gauntlets(F, role='leather', tris=310):
    # Close to the arm, its rim under the elbow: a wide cuff goes into the shirt at every bend (owner, 2026-12-24).
    gt = turned([(0.478, 0.044, 0.047, 0.045), (0.510, 0.047, 0.050, 0.048), (0.555, 0.054, 0.056, 0.054), (0.582, 0.058, 0.060, 0.058), (0.603, 0.060, 0.062, 0.060)], 2.6, cx=0.230, cz=0.002, r=0.005)
    tilt = lambda P: P[:, 1] + (P[:, 0] - 0.230) * -0.10
    gt = bent(gt, lambda P: np.where(tilt(P) > 0.579, 0.0040, np.where(np.abs(tilt(P) - 0.576) < 0.0035, -0.004, np.where(np.abs(tilt(P) - 0.512) < 0.004, -0.0045, 0.0))), 0.01)
    gt = crease(gt, [(0.29, 0.575, 0.3), (0.235, 0.545, 0.3), (0.190, 0.552, 0.3)], 0.024, 0.0040)
    gt = cut(gt, cone((0.230, 0.583, 0.002), (0.230, 0.67, 0.002), 0.050, 0.057), k=0.004)
    F.add('gauntlet', gt, tris, w_fore, role, h=0.004, mirror=True, smooth=11, plane=0)

def hands(F, role='hand', size=1.0, tris=720, left='open', plane=0):
    """A fist on the grip bone (`grips.ts`), and the left hand: open, or a fist too (`left='fist'`)."""
    wrist = U(cone((0.225, 0.505, 0.004), (0.225, 0.452, 0.012), 0.041, 0.036), k=0)
    F.add('wristR', wrist, 50, bone('handR'), role, h=0.005)
    F.add('fist', placed(fist_solid(), ref_of(F.char).bone_m('gripR'), size), tris, bone('gripR'), role, h=0.0036, smooth=14, plane=plane)
    if left == 'open': F.add('handL', placed(open_hand(), Matrix.Translation(Vector((-0.225, 0.500, 0.004))) @ Matrix.Rotation(math.pi, 4, 'Y') @ Matrix.Scale(-1, 4, Vector((0, 0, 1))), 0.93 * size), round(tris * 0.89), bone('handL'), role, h=0.0036, smooth=14, plane=plane)
    else:
        F.add('wristL', mirrored(wrist), 50, bone('handL'), role, h=0.005)
        F.add('fistL', placed(mirrored(fist_solid()), ref_of(F.char).bone_m('gripL'), size), tris, bone('gripL'), role, h=0.0036, smooth=14, plane=plane)

# ─── Cape ───────────────────────────────────────────────────────────────────

def cape(F, role='cape', tris=700, hood=530, name='hood'):
    """A rolled hood round the neck (`hood`: its triangles, 0 for none) and a drape down to the heels, as the drawn cast wears it."""
    def roll(R0x, R0z, y0, rise, r0, r1, open_=0.72, z0=-0.012, wob=0.0):
        pts = []
        for i in range(27):
            a = math.pi / 2 + open_ + (2 * math.pi - 2 * open_) * i / 26
            b = 0.5 - 0.5 * math.sin(a)
            w_ = max(0.0, math.sin(math.pi * i / 26)) ** 0.5
            pts.append((R0x * math.cos(a), y0 + rise * math.sin(math.pi * min(1, b * 1.25) * 0.5) , R0z * math.sin(a) + z0, r0 + (r1 - r0) * w_))
        return chain(pts, k=0.004)
    roll_ = U(roll(0.138, 0.124, 0.776, 0.034, 0.024, 0.038, 0.52, -0.014), roll(0.108, 0.098, 0.806, 0.056, 0.020, 0.030, 0.62, -0.016),
             ball((0, 0.800, -0.128), (0.128, 0.050, 0.046), rot=(-14, 0, 0)), k=0.016)
    for pts in ([(-0.125, 0.835, -0.4), (-0.070, 0.795, -0.4), (0, 0.780, -0.4), (0.070, 0.795, -0.4), (0.125, 0.835, -0.4)],): roll_ = crease(roll_, pts, 0.026, 0.009, d=(0, 0, 1))
    if hood: F.add(name, roll_, hood, lambda p: mix(bone('torso'), bone('neck'), 0.35 * ramp(p[1], 0.80, 0.87)), role, h=0.0045, smooth=12, plane=0.036)
    def zs(x, y):
        t = np.clip((0.79 - y) / 0.66, 0, 1)
        f = 0.034 * t ** 0.8 * (tri(x * 9.5 + 0.18) - 0.5) + 0.010 * t * np.sin(x * 47)
        return -0.138 - 0.125 * t ** 0.7 + 1.5 * np.abs(x) ** 2.1 * (1 - 0.25 * t) - f
    hemc = lambda x: 0.128 + 0.020 * (tri(x * 9.5 + 0.18) - 0.5) + 0.05 * x + 0.06 * np.abs(x)
    def cape_f(P):
        x, y, z = P[:, 0], P[:, 1], P[:, 2]
        t = np.clip((0.79 - y) / 0.66, 0, 1)
        d = np.abs(z - zs(x, y)) * 0.78 - 0.0065
        return np.maximum(np.maximum(d, hemc(x) - y), np.maximum(y - 0.80, np.abs(x) - (0.162 + 0.080 * t ** 0.8)))
    def cw(p):
        return mix(mix(bone('torso'), bone('cape'), ramp(p[1], 0.80, 0.70)), bone('cape2'), smooth01((0.64 - p[1]) / 0.32))
    F.add('drape', Field(cape_f, (-0.250, 0.10, -0.32), (0.250, 0.80, -0.03)), tris, cw, role, h=0.0042, smooth=12, plane=0.040)

# ─── Clothes and armour made of a form and its edges ───────────────────────

def trimmed(F, name, form, edge, width, tris, w, role='trim', on=None, proud=0.006, h=0.0034, **kw):
    """A band laid on `form` along the line where edge(P) = 0, `width` wide to the side where edge < 0: a hem, a rim, a border."""
    F.add(name, where(shell(form, -0.007, proud), lambda P: np.abs(edge(P) + width / 2) - width / 2, k=0.0025), tris, w, role, h=h, inlay=on and (on, lambda P: -edge(P) - width), **{'smooth': 20, **kw})

def belt(F, rows, buckle=None, tris=280, y=0.471, tone=None):
    """A wide belt round rows (y, half width, front, back) with a raised rim; `buckle(z)` adds its buckle at the front. Its form."""
    b = turned(rows, 2.5, r=0.006)
    F.add('belt', bent(b, lambda P: np.where(np.abs(P[:, 1] - y) > 0.026, 0.0045, 0.0), 0.01), tris, w_waist, 'belt', h=0.004, smooth=20, tone=tone)
    if buckle: buckle(touch(b, (0, y, 0.4), (0, 0, -1))[2])
    return b

def star(n, r0, r1, turn=0.0): return [((r0 if i % 2 == 0 else r1) * math.sin(math.pi * i / n + turn), (r0 if i % 2 == 0 else r1) * math.cos(math.pi * i / n + turn)) for i in range(2 * n)]
def scaled(poly, k): return [(x * k, y * k) for x, y in poly]

def long_sleeve(F, rows, role='top', trim=None, tris=420, trim_tris=130, dirt=0.0):
    """A sleeve down the whole arm through (x, y, r) points, open at the wrist, with a border there (`trim`: its role)."""
    pts = [(0.150, 0.748, 0.0, rows[0][2])] + [(x, y, 0.002, r) for x, y, r in rows]
    f = chain(pts, k=0.022)
    f = crease(f, [(0.30, 0.625, 0.3), (0.235, 0.612, 0.3), (0.17, 0.628, 0.3)], 0.030, 0.006)
    f = crease(f, [(0.30, 0.690, 0.3), (0.225, 0.700, 0.3)], 0.026, 0.005)
    f = crease(f, [(0.30, 0.640, -0.3), (0.22, 0.622, -0.3)], 0.030, 0.006, d=(0, 0, 1))
    x1, y1, r1 = rows[-1]
    end = lambda P: y1 - P[:, 1]
    hollow = cone((x1, y1 + 0.050, 0.002), (x1, y1 - 0.03, 0.002), r1 - 0.030, r1 - 0.006)
    ws = lambda p: mix(w_shoulder(p), bone('foreR'), smooth01(ramp(p[1], 0.665, 0.560)))
    F.add('sleeve', cut(where(f, end, k=0.003), hollow, k=0.003), tris // 2, ws, role, h=0.0044, mirror=True, smooth=11, plane=0.050)
    if trim: F.add('sleeveTrim', cut(where(grown(f, 0.0065), lambda P: np.maximum(end(P) - 0.004, P[:, 1] - y1 - 0.026), k=0.002), grown(hollow, 0.003), k=0.002), trim_tris // 2, ws, trim, h=0.0036, mirror=True, smooth=20, inlay=('sleeve', lambda P: P[:, 1] - y1 - 0.026))
    F.add('arm', cone((x1 - 0.004, y1 + 0.085, 0.002), (0.225, 0.500, 0.003), 0.040, 0.036), 30, w_fore, 'fore', h=0.005, mirror=True)

def pauldron(F, k=1.0, role='metal', rim='trim', mirror=True, tris=420, lames=1, at=(0.0, 0.0)):
    """A great rounded shoulder plate with a border below, a flange toward the neck, and `lames` smaller plates under it."""
    c = np.array([0.206 + at[0], 0.742 + at[1], 0.0]); ax = np.array([0.50, 0.866, 0.0])
    up = lambda P: (P - c) @ ax
    pw = lambda p: mix(bone('torso'), bone('armR'), 0.55)
    dome = both_of(ball(tuple(c), (0.130 * k, 0.120 * k, 0.134 * k), rot=(0, 0, -30)), block(tuple(c + np.array([0.030, 0.045, 0])), (0.128 * k, 0.108 * k, 0.118 * k), 0.035, rot=(0, 0, -30)), k=0.02)
    inner = lambda P: 0.136 - (k - 1) * 0.06 + at[0] - P[:, 0]
    F.add('pad', where(shell(dome, -0.016, 0.0), lambda P: np.maximum(0.004 - up(P), inner(P)), k=0.004), tris // (2 if mirror else 1), pw, role, h=0.0042, mirror=mirror, smooth=11, plane=0.050)
    F.add('padRim', where(shell(dome, -0.010, 0.0120), lambda P: np.maximum(np.maximum(-0.006 - up(P), up(P) - 0.028), inner(P)), k=0.003), 100, pw, rim, h=0.0036, mirror=mirror, smooth=22, inlay=('pad', lambda P: up(P) - 0.028))
    F.add('padNeck', where(shell(dome, -0.012, 0.030), lambda P: np.maximum(np.abs(inner(P) + 0.012) - 0.013, 0.020 - up(P)), k=0.003), 80, pw, rim, h=0.0038, mirror=mirror, smooth=22, inlay=('pad', lambda P: -inner(P) - 0.022))
    for i in range(lames):
        d = 0.026 + 0.030 * i
        g = ball(tuple(c + np.array([0.012 + 0.006 * i, -d, 0])), (0.106 * k, 0.110 * k, 0.108 * k), rot=(0, 0, -30))
        F.add('lame', where(shell(g, -0.013, 0.0), lambda P, d=d: np.maximum(np.abs(up(P) + d - 0.004) - 0.020, 0.150 + at[0] - P[:, 0]), k=0.003), 70, pw, role, h=0.004, mirror=mirror, smooth=14)

def bracers(F, role='metal', rim='trim', tris=240, k=1.0):
    """Close forearm plates (the glove's own measure: nothing wide at the elbow), bordered above and below."""
    f = turned([(0.484, 0.046 * k, 0.049 * k, 0.047 * k), (0.520, 0.049 * k, 0.052 * k, 0.050 * k), (0.560, 0.055 * k, 0.057 * k, 0.055 * k), (0.604, 0.060 * k, 0.062 * k, 0.060 * k)], 2.6, cx=0.230, cz=0.002, r=0.004)
    hollow = cone((0.230, 0.584, 0.002), (0.230, 0.67, 0.002), 0.050 * k, 0.057 * k)
    F.add('bracer', cut(f, hollow, k=0.003), tris // 2, w_fore, role, h=0.004, mirror=True, smooth=11, plane=0.040)
    if rim:
        for y0, y1 in ((0.584, 0.609), (0.480, 0.502)):
            F.add('bracerRim', cut(where(grown(f, 0.0055), lambda P, y0=y0, y1=y1: np.maximum(y0 - P[:, 1], P[:, 1] - y1), k=0.002), grown(hollow, 0.003), k=0.002), 60, w_fore, rim, h=0.0036, mirror=True, smooth=22)

# ─── Hoods, beards, fur ─────────────────────────────────────────────────────

def hood(F, role='cape', trim='trim', w=0.154, half=0.120, tris=1500, trim_tris=420, tip=1.0, low=0.812, lean=0.105, add=None, tone=None, fall=0.0, high=1.0):
    """A deep hood whose edge frames the face: `w` half as wide, its opening `half` as wide, `tip` how long the point behind is (0:
    round), `lean` how far forward its edge lies, `fall` how much lower it hangs over the brow. Read off the sheets: its edge
    lies on the fringe, 0.11 above the brows, its crown 0.18 above them, close over the hair. `add`: forms melted into it (ears,
    tufts). The form it is cut from."""
    hd = U(ball((0, 1.000, -0.042), (w, 0.146, 0.176)), ball((0, 0.925, -0.045), (w * 0.96, 0.110, 0.152)), cone((0, 0.86, -0.030), (0, 0.80, -0.030), w * 0.80, w * 0.76), k=0.024)
    hd = U(hd, ball((0, 1.004, 0.030), (w * 0.97, 0.126, 0.150)), k=0.03)                                                    # full right up to its edge
    hd = U(hd, cone((0, 1.096, 0.150), (0, 1.130, -0.040), 0.014, 0.022), k=0.055)
    if high != 1.0: hd = Field(lambda P, f=hd.fn: f(P * np.array([1, 1 / high, 1]) + np.array([0, 0.90 * (1 - 1 / high), 0])), hd.lo, hd.hi)       # flatter over the crown
    if tip: hd = U(hd, chain([(0, 1.050, -0.110, 0.098), (0, 1.050, -0.150 - 0.055 * tip, 0.058), (0, 1.022, -0.160 - 0.120 * tip, 0.012)], k=0.02), k=0.05)
    hd = crease(hd, [(-0.13, 1.00, -0.4), (0, 0.955, -0.4), (0.13, 1.00, -0.4)], 0.044, 0.009, d=(0, 0, 1))
    hd = crease(hd, [(0.4, 1.08, -0.10), (0.4, 0.99, -0.04), (0.4, 0.90, -0.06)], 0.040, 0.007, d=(-1, 0, 0))
    hd = crease(hd, [(-0.4, 1.08, -0.10), (-0.4, 0.99, -0.04), (-0.4, 0.90, -0.06)], 0.040, 0.007, d=(1, 0, 0))
    k = half / 0.140
    gap = poly2([(0, 1.094 - fall), (0.062 * k, 1.070 - fall), (0.114 * k, 1.020 - fall * 0.6), (0.140 * k, 0.965), (0.124 * k, 0.880), (0.080 * k, 0.800), (-0.080 * k, 0.800), (-0.124 * k, 0.880), (-0.140 * k, 0.965), (-0.114 * k, 1.020 - fall * 0.6), (-0.062 * k, 1.070 - fall)])
    front = lambda P: P[:, 2] - lean - 0.30 * (P[:, 1] - 1.0)
    edge = lambda P: np.maximum(np.where(P[:, 2] > -0.03, -gap(P[:, :2]), -1.0), front(P))
    shape = lambda P: np.maximum(edge(P), low - P[:, 1])
    out = where(shell(hd, -0.016, 0.0), shape, k=0.004)
    F.add('hood', U(out, *add, k=0.004) if add else out, tris, w_head, role, h=0.0046, smooth=11, plane=0.064, tone=tone)
    def tuck(name='hair'):
        """Hair lies under the cloth: cut back to its inside, but for what is seen in its opening."""
        for q in F.pieces:
            if q['name'] == name: q['f'] = where(q['f'], lambda P: np.where((gap(P[:, :2]) < 0.004) & (P[:, 2] > 0), -1.0, hd(P) + 0.021), k=0.004)
    F.tuck = tuck; tuck()
    if trim: F.add('hoodTrim', where(shell(hd, -0.021, 0.0075), lambda P: np.maximum(shape(P), -edge(P) - 0.030), k=0.002), trim_tris, w_head, trim, h=0.0038, smooth=22, inlay=('hood', lambda P: -edge(P) - 0.030))
    return hd

def beard(F, skull, y1=0.735, w=0.074, tris=620, role='hair', full=True):
    """A pointed beard from ear to ear down to y1, and a moustache."""
    line = lambda x: np.interp(np.abs(x), [0, 0.020, 0.034, 0.060, 0.100, 0.130], [0.874, 0.880, 0.905, 0.915, 0.965, 1.000])
    L = [where(grown(skull, 0.013), lambda P: np.maximum(P[:, 1] - line(P[:, 0]), -0.005 - P[:, 2]), k=0.010),
         chain([(0, 0.862, 0.082, 0.050), (0, 0.815, 0.084, 0.046), (0, 0.780, 0.092, 0.030)], k=0.03)]
    for x, y, u, z, t in ((0, y1, 0.030, 0.112, 0.024), (0.026, y1 + 0.014, 0.028, 0.106, 0.022), (0.050, y1 + 0.040, 0.028, 0.092, 0.021), (0.072, y1 + 0.074, 0.027, 0.072, 0.020), (0.090, y1 + 0.116, 0.026, 0.046, 0.019)):
        for q in ((1, -1) if x else (1,)):
            top = (q * x * 1.18, 0.880 + x * 0.55, 0.108 - x * 0.62)
            L.append(lock(top, (q * x * 1.12, (y + 0.880) / 2, z + 0.022 - x * 0.10), (q * x * w / 0.092, y, z), u, t, (q * x * 6, -0.1, 1.0), end=0.04))
    F.add('beard', U(*L, k=0.005), tris, w_head, role, h=0.0036, smooth=14)
    M = [lock((q * 0.004, 0.914, 0.136), (q * 0.036, 0.910, 0.134), (q * 0.066, 0.868, 0.112), 0.016, 0.013, (q * 0.3, 0.2, 1), end=0.06) for q in (1, -1)]
    F.add('moustache', U(*M, k=0.004), 150, bone('head'), role, h=0.003, smooth=16, tone=lambda p, n: 1.06)

def fur(rows, k=0.004):
    """Pointed tufts: (from, bend, to, half width, thickness, the way it faces)."""
    return U(*[lock(*r, end=0.05) for r in rows], k=k)

def fur_ring(y, r, n, drop, out, w=0.030, t=0.016, cx=0.0, cz=0.0, turn=0.0, tilt=0.4):
    """A ring of tufts at height y: r = (half width, half depth); each hangs `drop` and stands `out` from it. Every other is shorter."""
    R = []
    for i in range(n):
        a = 2 * math.pi * i / n + turn; d = np.array([math.cos(a), 0, math.sin(a)]); s = 1.0 if i % 2 == 0 else 0.78
        A = np.array([cx, y, cz]) + d * np.array([r[0], 0, r[1]])
        R.append((A - d * 0.012, A + d * out * 0.9 + np.array([0, -drop * 0.35 * s, 0]), A + d * out + np.array([0, -drop * s, 0]), w, t, d + np.array([0, tilt, 0])))
    return fur(R)

def short_sleeve(F, role='top', trim='trim', tris=300, r=1.0):
    """A sleeve to the elbow, its hem turned up in a border."""
    sl = U(cone((0.150, 0.748, 0.0), (0.216, 0.730, 0.0), 0.064 * r, 0.068 * r), cone((0.216, 0.730, 0.0), (0.250, 0.630, 0.0), 0.068 * r, 0.080 * r), k=0.03)
    o, axis = np.array([0.222, 0.742, 0.0]), np.array([0.30, -0.954, 0.0])
    along = lambda P: (P - o) @ axis
    for pts in ([(0.28, 0.76, 0.3), (0.235, 0.715, 0.3), (0.200, 0.705, 0.3)], [(0.290, 0.700, 0.3), (0.235, 0.685, 0.3)]): sl = crease(sl, pts, 0.028, 0.005)
    sl = crease(sl, [(0.290, 0.720, -0.3), (0.225, 0.700, -0.3)], 0.028, 0.005, d=(0, 0, 1))
    hollow = cone((0.230, 0.692, 0.0), (0.258, 0.606, 0.0), 0.053 * r, 0.068 * r)
    F.add('sleeve', cut(where(sl, lambda P: along(P) - 0.092), hollow, k=0.004), tris // 2, w_shoulder, role, h=0.0042, mirror=True, smooth=11, plane=0.045)
    if trim: F.add('sleeveTrim', cut(where(grown(sl, 0.0060), lambda P: np.abs(along(P) - 0.084) - 0.013), grown(hollow, 0.002), k=0.002), 60, w_shoulder, trim, h=0.0036, mirror=True, smooth=20, inlay=('sleeve', lambda P: 0.071 - along(P)))

def bare_arms(F, tris=300, k=1.0):
    """Strong bare arms, shoulder to wrist."""
    a = U(ball((0.205, 0.735, 0.0), (0.066 * k, 0.064 * k, 0.066 * k)), cone((0.205, 0.735, 0), (0.232, 0.645, 0.002), 0.052 * k, 0.046 * k), ball((0.226, 0.684, 0.014), (0.050 * k, 0.050, 0.052 * k)), cone((0.234, 0.655, 0.002), (0.232, 0.590, 0.002), 0.046 * k, 0.047 * k), cone((0.232, 0.60, 0.002), (0.226, 0.505, 0.002), 0.047 * k, 0.036 * k), k=0.016)
    a = crease(a, [(0.32, 0.712, 0.3), (0.245, 0.705, 0.3), (0.19, 0.722, 0.3)], 0.024, 0.0045)
    F.add('arm', a, tris // 2, w_arm, 'skin', h=0.0042, mirror=True, smooth=12, plane=0.036)

def wraps(F, name, form, y0, y1, w, tris, role='fixed', col=(0.72, 0.66, 0.54), step=0.026, m=None):
    """A bandage wound round a limb between two heights, its turns lapped a little askew."""
    lap = lambda P: 0.0055 * (1 - np.mod((P[:, 1] + 0.22 * P[:, 0] + 0.10 * P[:, 2] - y0) / step, 1.0)) - 0.001
    f = where(bent(form, lap, 0.01), lambda P: np.maximum(y0 - P[:, 1], P[:, 1] - y1), k=0.003)
    F.add(name, placed(f, m) if m else f, tris // 2, w, role, h=0.0036, col=col, mirror=True, smooth=14)

def split_skirt(F, k=1.0, y=0.288, tris=760, trim_tris=400, trim='trim', role='top', gap=0.040, ragged=0.0, flat=0.0):
    """A jerkin's skirt to mid thigh, open in front, bordered along its hem and its slit. `ragged`: how torn its hem is."""
    K = [(0.255, 0.228 * k, 0.200 * k, 0.190 * k), (0.30, 0.218 * k, 0.190 * k, 0.180 * k), (0.36, 0.200 * k, 0.172 * k, 0.162 * k), (0.42, 0.182 * k, 0.152 * k, 0.142 * k), (0.47, 0.170 * k, 0.142 * k, 0.132 * k)]
    sk = turned(K, 2.5, mod=lambda a, y: 0.0080 * np.clip((0.46 - y) / 0.14, 0, 1) * np.sin(a * 7 + 0.8 * np.sin(a * 2)))
    g = poly2([(0, 0.452), (gap, 0.22), (-gap, 0.22)])
    hem = lambda P: y + ragged * (np.abs(np.mod(np.arctan2(P[:, 2], P[:, 0]) * 3.5, 2) - 1) - 0.5) - P[:, 1]
    e = lambda P: np.maximum(hem(P), np.where(P[:, 2] > 0, -g(P[:, :2]), -1.0))
    F.add('skirt', where(shell(sk, -0.013, 0.0), lambda P: np.maximum(e(P), P[:, 1] - 0.462), k=0.003), tris, w_hem, role, h=0.0044, smooth=11, plane=0.05)
    if trim: F.add('skirtTrim', where(shell(sk, -0.017, 0.006), lambda P: np.maximum(np.maximum(e(P), P[:, 1] - 0.436), -e(P) - 0.026), k=0.002), trim_tris, w_hem, trim, h=0.0038, smooth=20, inlay=('skirt', lambda P: -e(P) - 0.026))
    return sk

def jerkin(F, rows, folds=1.0, tris=620, role='top', seams=()):
    """A close body of cloth or leather, creased at the waist; `seams`: lines sewn down its front."""
    f = turned(rows, 2.5)
    b = f
    for q in (1, -1):
        b = crease(b, [(q * 0.150, 0.52, 0.3), (q * 0.100, 0.575, 0.3), (q * 0.060, 0.600, 0.3)], 0.034, 0.0055 * folds)
        b = crease(b, [(q * 0.12, 0.52, -0.3), (q * 0.07, 0.60, -0.3)], 0.036, 0.0055 * folds, d=(0, 0, 1))
        for x in seams: b = groove(b, [(q * x, 0.50, 0.3), (q * x * 1.12, 0.60, 0.3), (q * x * 1.10, 0.74, 0.3)], 0.0045, (0, 0, -1), 0.003, sink=0.001)
    F.add('tunic', b, tris, w_trunk, role, h=0.0045, smooth=11, plane=0.054)
    return f

def frame_buckle(F, w=0.060, tall=0.050, role='metal', col=None):
    """A square buckle for `belt`."""
    def put(z):
        O = [(-w, -tall), (w, -tall), (w, tall), (-w, tall)]
        F.add('buckle', U(cut(plate(O, (0, 0.471, z + 0.010), (1, 0, 0), (0, 1, 0), 0.0110, 0.006), plate(scaled(O, 0.62), (0, 0.471, z), (1, 0, 0), (0, 1, 0), 0.05, 0.004), k=0.003), chain([(w * 0.85, 0.471, z + 0.018, 0.0085), (-w * 0.2, 0.471, z + 0.021, 0.0068)]), k=0.003), 250, w_waist, role, h=0.0032, smooth=20, col=col)
    return put

def baldric(F, form, x=0.60, y=-0.80, at=0.610, half=0.021, role='belt', tris=300, low=0.485):
    """A strap across the chest and the back: where x*X + y*(Y - at) = 0. Gives how far a point lies from its middle."""
    diag = lambda P: P[:, 0] * x + (P[:, 1] - at) * y
    F.add('strap', where(shell(form, -0.003, 0.015), lambda P: np.maximum(np.abs(diag(P)) - half, low - P[:, 1]), k=0.003), tris, w_trunk, role, h=0.004, smooth=20, inlay=('tunic', (lambda P: diag(P) - half, lambda P: -diag(P) - half)))
    return diag

def pouch(F, x, z=None, y=0.452, w=0.036, tall=0.044, form=None, q=1, role='leather', turn=0.0):
    """A leather pouch on the belt, its flap buttoned down."""
    if z is None: z = touch(form, (x, y, 0.4 * q), (0, 0, -q))[2] + 0.016 * q
    rot = (0, turn, 0)
    F.add('pouch', U(block((x, y, z), (w, tall, 0.021), 0.010, rot=rot, taper=(0.88, 0.80)), k=0), 100, w_waist, role, h=0.0036, smooth=12)
    n = np.array([math.sin(math.radians(turn)), 0, math.cos(math.radians(turn))]) * q
    c = np.array([x, y, z]) + n * 0.013
    F.add('flap', block((c[0], y + tall * 0.55, c[2]), (w * 1.08, tall * 0.55, 0.014), 0.007, rot=rot), 60, w_waist, role, h=0.0036, smooth=14, tone=lambda p, n: 1.14)

def knee_pads(F, role='leather', rim='leather', tris=70, strap=True):
    """An eight-sided cop on each knee, a strap behind it."""
    k = [(0.040 * math.cos(math.pi / 8 + math.pi / 4 * i), 0.040 * math.sin(math.pi / 8 + math.pi / 4 * i)) for i in range(8)]
    leg = lambda p: mix(bone('legR'), bone('shinR'), ramp(p[1], 0.29, 0.22))
    if strap: F.add('kneeStrap', turned([(0.250, 0.086, 0.092, 0.090), (0.274, 0.086, 0.092, 0.090)], 2.3, cx=0.112, r=0.004), 60, leg, role, h=0.004, mirror=True, smooth=20, tone=lambda p, n: 0.80)
    F.add('kneeRim', plate(scaled(k, 1.32), (0.122, 0.262, 0.096), (1, 0, -0.22), (0, 1, 0), 0.0120, 0.004), 90, leg, rim, h=0.0034, mirror=True, smooth=22, tone=lambda p, n: 0.92)
    F.add('knee', plate(k, (0.124, 0.262, 0.107), (1, 0, -0.22), (0, 1, 0), 0.0120, 0.006), tris, leg, role, h=0.0034, mirror=True, smooth=22, tone=lambda p, n: 1.15)
