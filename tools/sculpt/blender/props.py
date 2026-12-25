"""
The hand props of everybody else (roadmap #300, the kit): what the teachers, traders, healers and big foes hold that no figure of the
first level did. Same rules as held.py, which this file follows: the weapon bone's own space, +Z along the shaft, the grip round the
origin, edge and guard along Y; `lod` 0 for the high-poly kit, 1 for the low-poly one. A left-hand prop is modelled the same way round
its `offhand` bone.
"""
def _rz(z, r, m, turn=0.0, cx=0.0, cy=0.0): return [(cx + r * math.cos(2 * math.pi * k / m + turn), cy + r * math.sin(2 * math.pi * k / m + turn), z) for k in range(m)]
def _round(P, st, n, role, mat='toon', turn=0.0):
    """A round thing along Z: stations (z, radius, shade)."""
    solid(P, [row(_rz(z, r, n, turn), WP, role, sh, axis=(0, 0, z)) for z, r, sh in st], mat)
def _ry(y, r, m, cx=0.0, cz=0.0): return [(cx + r * math.cos(2 * math.pi * k / m), y, cz + r * math.sin(2 * math.pi * k / m)) for k in range(m)][::-1]
def _upright(P, st, n, role, mat='toon', cx=0.0, cz=0.0):
    """The same along Y."""
    solid(P, [row(_ry(y, r, n, cx, cz), WP, role, sh, axis=(cx, y, cz)) for y, r, sh in st], mat)

def greatsword(P, lod):
    """A two-hander as long as its bearer is to the chest: a broad blade with a dark fuller, two lugs over a long iron guard."""
    st = [(0.100, 0.062, 0.024, 0, 0.8), (0.200, 0.062, 0.024, 0, 0.95), (0.560, 0.068, 0.020, 0, 1.05), (0.800, 0.074, 0.016, 0, 1.12)]
    if lod: st = [st[0], st[3]]
    P.loft(blade(P, lod, st), start=('pole', (0, 0, 0.094), WP, 'metal', 0.5), end=('pole', (0, 0, 0.960), WP, 'metal', 1.4))
    for s in (1, -1):
        hexa(P, [(-0.028, 0, 0.066), (0.028, 0, 0.066), (0.028, 0, 0.108), (-0.028, 0, 0.108)], [(-0.022, s * 0.165, 0.092), (0.022, s * 0.165, 0.092), (0.022, s * 0.178, 0.140), (-0.022, s * 0.178, 0.140)], WP, 'gold', 0.95)
        wedge(P, (0, s * 0.058, 0.170), (0, s * 0.112, 0.225), (1, 0, 0), 0.050, 0.024, WP, 'metal', 0.9, tipshade=1.3)
    box(P, (0, 0, 0.090), (0.036, 0.038, 0.033), WP, 'gold', 1.1)
    n = lod_n(lod, 7, 5)
    _round(P, [(-0.180, 0.023, 0.85), (-0.060, 0.026, 1.05), (0.064, 0.025, 1.0)][::1 + lod], n, 'leather')
    _round(P, [(-0.236, 0.018, 0.7), (-0.206, 0.044, 1.15), (-0.170, 0.030, 0.8)], n, 'gold')

def club(P, lod):
    """A knotted tree limb, thicker toward its head, shod with an iron ring and long bone thorns."""
    n = lod_n(lod, 8, 6)
    st = [(-0.130, 0.030, 0, 0, 0.7), (-0.100, 0.036, 0, 0, 0.9), (0.040, 0.033, 0, 0, 1.0), (0.200, 0.055, 0.004, 0, 0.95), (0.360, 0.088, 0.008, -0.006, 1.05), (0.480, 0.098, 0.004, -0.004, 1.0), (0.545, 0.070, 0, 0, 1.2)]
    solid(P, rod_rows(st if not lod else [st[0], st[2], st[4], st[6]], n))
    _round(P, [(0.292, 0.083, 0.7), (0.300, 0.092, 1.1), (0.336, 0.098, 1.0), (0.344, 0.090, 0.7)][lod:4 - lod], n, 'metal')
    for i, (a, z) in enumerate(((0.3, 0.42), (2.4, 0.40), (4.4, 0.44), (1.4, 0.49), (3.5, 0.50), (5.5, 0.48))[:6 - 2 * lod]):
        d = Vector((math.cos(a), math.sin(a), 0.12)); b = Vector((0.004, -0.004, z)) + d * 0.074
        wedge(P, tuple(b), tuple(b + d * 0.090), (0, 0, 1), 0.036, 0.034, WP, 'fixed', 0.8, tipshade=1.25)
    for i in range(len(P.p)):
        if P.role[i] == 'fixed': P.col[i] = (0.74, 0.65, 0.47)

def wand(P, lod):
    """A pale wand with a twist in it, gold at the grip, a burning bead between two gold leaves."""
    n = lod_n(lod, 6, 5)
    st = [(-0.070, 0.013, 0, 0, 0.8), (-0.030, 0.019, 0, 0, 1.0), (0.120, 0.016, 0.006, 0, 1.1), (0.230, 0.014, -0.006, 0, 1.0), (0.300, 0.016, 0, 0, 1.1)]
    solid(P, rod_rows(st if not lod else [st[0], st[1], st[4]], n))
    _round(P, [(0.046, 0.020, 0.8), (0.058, 0.030, 1.1), (0.072, 0.022, 0.9)], n, 'gold')
    for s in (1, -1): wedge(P, (0, s * 0.016, 0.292), (0, s * 0.034, 0.392), (0, s, 0), 0.036, 0.014, WP, 'gold', 1.0, bulge=0.030, tipshade=1.4)
    P.loft([row(_rz(z, r, lod_n(lod, 7, 5)), WP, 'glow', 1.0, axis=(0, 0, z)) for z, r in ((0.330, 0.028), (0.354, 0.040), (0.380, 0.028))], 'glow', start=('pole', (0, 0, 0.312), WP, 'glow', 0.9), end=('pole', (0, 0, 0.402), WP, 'glow', 1.2))

def scythe(P, lod):
    """A reaper's scythe: a crooked snath bound with cloth, a long blade hooked toward -Y, a bone where they meet."""
    n = lod_n(lod, 7, 5)
    st = [(-0.600, 0.018, 0, 0, 0.7), (-0.300, 0.023, 0, 0.012, 0.95), (0.000, 0.024, 0, 0.004, 1.0), (0.330, 0.024, 0, -0.012, 1.05), (0.640, 0.025, 0, 0.004, 1.0), (0.850, 0.030, 0, 0.012, 0.9)]
    solid(P, rod_rows(st if not lod else [st[i] for i in (0, 2, 5)], n))
    _round(P, [(-0.070, 0.031, 0.8), (0.0, 0.034, 1.05), (0.070, 0.031, 0.9)], n, 'leather')
    # The blade, in the plane of the forearm: its spine above, its edge below, back toward the hand at the point.
    m = 7 - 3 * lod; top, low_ = [], []
    for i in range(m):
        t = i / (m - 1); y = 0.020 - 0.500 * t; z = 0.835 - 0.230 * t ** 2.0; h = 0.118 * (1 - t) ** 0.75 + 0.006
        top.append((y, z)); low_.append((y, z - h))
    R = []
    for i, ((y, z), (y1, z1)) in enumerate(zip(top, low_)):
        w_ = 0.017 * (1 - 0.6 * i / (m - 1))
        pts = [(w_, y, z), (0.0, y, z + 0.010), (-w_, y, z), (-w_ * 0.55, y1, lerp(z, z1, 0.55)), (0.0, y1, z1), (w_ * 0.55, y1, lerp(z, z1, 0.55))]
        r = row(pts, WP, 'metal', 1.0, axis=(0, (y + y1) / 2, (z + z1) / 2)); r['shade'] = lambda p, z1=z1, z=z: 1.38 if p[2] < z1 + 0.004 else 0.62 if abs(p[2] - lerp(z, z1, 0.55)) < 0.004 else 0.9
        R.append(r)
    P.loft(R, start=('pole', (0, 0.050, 0.790), WP, 'metal', 0.6), end=('pole', (0, -0.530, 0.590), WP, 'metal', 1.4))
    box(P, (0, 0.012, 0.790), (0.034, 0.040, 0.050), WP, 'gold', 0.9)

def gun(P, lod):
    """An aether pistol: a steel body with a lit coil on it, a fat barrel, a wooden grip raked back, which is what the fist holds."""
    at = len(P.p)
    n = lod_n(lod, 8, 6)
    box(P, (0, 0.040, 0.105), (0.031, 0.036, 0.125), WP, 'metal', 0.9)
    box(P, (0, 0.083, 0.070), (0.017, 0.013, 0.095), WP, 'gold', 1.0)
    ring_ = lambda z, r: _rz(z, r, n, 0.0, 0.0, 0.045)
    rows = [(0.215, 0.034, 0.7), (0.232, 0.042, 1.1), (0.262, 0.042, 1.0), (0.276, 0.030, 0.8), (0.370, 0.030, 1.0), (0.380, 0.040, 1.15), (0.412, 0.040, 1.2)]
    solid(P, [row(ring_(z, r), WP, 'metal', sh, axis=(0, 0.045, z)) for z, r, sh in (rows if not lod else [rows[i] for i in (0, 2, 4, 6)])])
    P.loft([row(_rz(z, r, n, 0, 0, 0.045), WP, 'glow', 1.0, axis=(0, 0.045, z)) for z, r in ((0.405, 0.024), (0.421, 0.026))], 'glow', start=('pole', (0, 0.045, 0.400), WP, 'glow', 0.8), end=('pole', (0, 0.045, 0.428), WP, 'glow', 1.2))
    for z in ((0.030, 0.080, 0.130) if not lod else (0.050, 0.120)): box(P, (0, 0.044, z), (0.0395, 0.024, 0.013), WP, 'glow', 1.0, 'glow')
    hexa(P, [(-0.021, 0.020, -0.034), (0.021, 0.020, -0.034), (0.021, 0.012, 0.030), (-0.021, 0.012, 0.030)], [(-0.024, -0.112, -0.072), (0.024, -0.112, -0.072), (0.024, -0.118, 0.000), (-0.024, -0.118, 0.000)], WP, 'wood', 1.0)
    hexa(P, [(-0.008, 0.008, 0.040), (0.008, 0.008, 0.040), (0.008, 0.008, 0.052), (-0.008, 0.008, 0.052)], [(-0.007, -0.034, 0.036), (0.007, -0.034, 0.036), (0.007, -0.034, 0.048), (-0.007, -0.034, 0.048)], WP, 'gold', 0.9)
    # The middle of the grip into the fist (it held the body, and the pistol hung too low: the owner, 2026-12-24).
    P.p[at:] = [(x, y + 0.058, z + 0.026) for x, y, z in P.p[at:]]

def cannon(P, lod):
    """A hand cannon: a banded iron barrel on a wooden stock, its mouth lit."""
    n = lod_n(lod, 10, 7); c = 0.055
    R = lambda z, r, role, sh: row(_rz(z, r, n, 0, 0, c), WP, role, sh, axis=(0, c, z))
    solid(P, [R(z, r, 'metal', sh) for z, r, sh in ((-0.030, 0.050, 0.7), (0.000, 0.092, 0.9), (0.440, 0.082, 1.0), (0.470, 0.104, 1.15), (0.530, 0.104, 1.2))])
    for z in (0.080, 0.330): solid(P, [R(z, 0.092, 'gold', 0.8), R(z + 0.010, 0.106, 'gold', 1.05), R(z + 0.040, 0.105, 'gold', 1.1), R(z + 0.050, 0.090, 'gold', 0.8)][lod:4 - lod])
    P.loft([row(_rz(z, 0.070, n, 0, 0, c), WP, 'glow', 1.0, axis=(0, c, z)) for z in (0.500, 0.540)], 'glow', start=('pole', (0, c, 0.49), WP, 'glow', 0.8), end=('pole', (0, c, 0.552), WP, 'glow', 1.2))
    hexa(P, [(-0.022, 0.000, -0.034), (0.022, 0.000, -0.034), (0.022, 0.000, 0.030), (-0.022, 0.000, 0.030)], [(-0.024, -0.112, -0.072), (0.024, -0.112, -0.072), (0.024, -0.118, 0.000), (-0.024, -0.118, 0.000)], WP, 'wood', 1.0)

def sling(P, lod):
    """A leather cradle on two cords, a river stone in it."""
    for s in (1, -1): solid(P, [row([(s * x + 0.007 * math.cos(2 * math.pi * k / 4), 0.007 * math.sin(2 * math.pi * k / 4), z) for k in range(4)], WP, 'leather', 0.9, axis=(s * x, 0, z)) for x, z in ((0.004, -0.075), (0.010, 0.060), (0.052, 0.190))], 'flat')
    n = lod_n(lod, 8, 6)
    solid(P, [row([(x * r, y * r * 0.7, z + 0.10 * (x * r) ** 2 * 9) for x, y in [(math.cos(2 * math.pi * k / n), math.sin(2 * math.pi * k / n)) for k in range(n)]], WP, 'leather', sh, axis=(0, 0, z)) for z, r, sh in ((0.236, 0.028, 0.8), (0.212, 0.060, 1.0), (0.190, 0.064, 1.15))][::-1])
    P.ellipsoid((0, 0, 0.188), (0.050, 0.043, 0.038), lod_n(lod, 7, 5), lod_n(lod, 5, 4), WP, 'fixed', 1.0, col=(0.30, 0.30, 0.32), grad=lambda t: 0.8 + 0.35 * t)

def flask(P, lod):
    """A round-bellied bottle held by its throat (the owner, 2026-12-24): the neck runs through the fist, its lip and cork stand over the
    thumb, the belly hangs below the hand, a little away from the wrist. What is in it glows."""
    n = lod_n(lod, 9, 6); cy = lambda z: -0.024 * min(1.0, max(0.0, (-z - 0.03) / 0.10))
    R = lambda z, r, sh, role: row(_rz(z, r, n, 0, 0, cy(z)), WP, role, sh, axis=(0, cy(z), z))
    st = [(-0.212, 0.040), (-0.180, 0.074), (-0.140, 0.086), (-0.098, 0.070), (-0.072, 0.036)]
    P.loft([R(z, r, 1.12 + 0.4 * (z + 0.14), 'glow') for z, r in st], 'glow', start=('pole', (0, cy(-0.22), -0.222), WP, 'glow', 0.7), end=('pole', (0, cy(-0.06), -0.062), WP, 'glow', 1.2))
    solid(P, [R(z, r, sh, 'fixed') for z, r, sh in ((-0.080, 0.038, 0.85), (-0.062, 0.027, 0.95), (0.066, 0.024, 1.05), (0.074, 0.036, 1.2), (0.090, 0.035, 1.0))])
    for i in range(len(P.p)):
        if P.role[i] == 'fixed': P.col[i] = (0.62, 0.74, 0.76)
    _round(P, [(0.082, 0.021, 0.8), (0.118, 0.027, 1.1)], lod_n(lod, 6, 5), 'wood')
    if not lod: _round(P, [(-0.074, 0.036, 0.8), (-0.069, 0.041, 1.1), (-0.060, 0.036, 0.9)], n, 'gold')

# ─── In the left hand (`offhand`): +Y up the hand, -X the outside, +Z forward ──────────

def tome(P, lod):
    """A thick old book with gold corners and a clasp, lying on the open palm (the palm's normal is +X in the off hand's space)."""
    v0 = len(P.p)
    box(P, (0, 0.020, 0.150), (0.026, 0.108, 0.082), WP, 'fixed', 0.95, col=(0.74, 0.64, 0.44))
    for s in (1, -1): box(P, (s * 0.034, 0.020, 0.147), (0.0095, 0.124, 0.097), WP, 'trim', 1.0)
    hexa(P, [(-0.0435, -0.104, 0.046), (0.0435, -0.104, 0.046), (0.034, -0.104, 0.018), (-0.034, -0.104, 0.018)], [(-0.0435, 0.144, 0.046), (0.0435, 0.144, 0.046), (0.034, 0.144, 0.018), (-0.034, 0.144, 0.018)], WP, 'trim', 0.78)
    for s in (1, -1):
        for y in ((-0.090, 0.130) if not lod else ()): box(P, (s * 0.041, y, 0.228), (0.0085, 0.021, 0.022), WP, 'gold', 1.1)
    for s in (1, -1): _boss(P, s, lod)
    box(P, (0, 0.020, 0.249), (0.047, 0.019, 0.0120), WP, 'gold', 1.0)
    # Turned half round on the palm: the spine on the holder's left, so it opens for reading from left to right (the owner, 2026-12-24).
    for i in range(v0, len(P.p)): x, y, z = P.p[i]; P.p[i] = (x, 0.040 - y, 0.275 - z)
    _moved(P, v0, TOME_AT)

# From where a prop is modelled to where the carrying hand has it (`humanoid.ts` draws them at the same place).
TOME_AT = (0.082, -0.075, -0.135)

def _moved(P, v0, by):
    for i in range(v0, len(P.p)): P.p[i] = tuple(a + b for a, b in zip(P.p[i], by))

def _boss(P, s, lod):
    n = lod_n(lod, 8, 4); c = (0.020, 0.150)
    R = lambda x, r, sh: row([(s * x, c[0] + r * math.cos(2 * math.pi * k / n), c[1] + r * math.sin(2 * math.pi * k / n)) for k in range(n)], WP, 'gold', sh, axis=(s * x, *c))
    solid(P, [R(0.038, 0.042, 0.8), R(0.049, 0.040, 1.05), R(0.056, 0.020, 1.3)])

def orb(P, lod):
    """A glowing globe that floats over the open palm, a gold ring round it."""
    c = (0.150, -0.035, 0.0)
    P.ellipsoid(c, (0.082, 0.082, 0.082), lod_n(lod, 10, 7), lod_n(lod, 7, 5), WP, 'glow', 1.0, 'glow', grad=lambda t: 0.8 + 0.4 * t)
    P.ringshell(c, 0.114, [(-0.010, -0.009), (0.010, -0.009), (0.010, 0.009), (-0.010, 0.009)] if not lod else [(-0.010, -0.009), (0.011, 0.0), (-0.010, 0.009)], lod_n(lod, 16, 9), WP, 'gold', 1.0, tilt=(0.30, 0, math.pi / 2 + 0.22))

def syringe(P, lod):
    """A brass-bound glass syringe, its needle forward."""
    n = lod_n(lod, 8, 5)
    _round(P, [(-0.110, 0.034, 0.9), (-0.098, 0.036, 1.1), (-0.090, 0.012, 0.8), (0.040, 0.013, 1.0)][lod:], n, 'metal')
    _round(P, [(0.030, 0.034, 0.8), (0.040, 0.046, 1.1), (0.062, 0.046, 1.0), (0.070, 0.034, 0.8)][lod:4 - lod], n, 'gold')
    P.loft([row(_rz(z, 0.033, n), WP, 'glow', sh, axis=(0, 0, z)) for z, sh in ((0.060, 0.85), (0.205, 1.1))], 'glow', start=('pole', (0, 0, 0.056), WP, 'glow', 0.8), end=('pole', (0, 0, 0.209), WP, 'glow', 1.1))
    _round(P, [(0.198, 0.034, 0.8), (0.206, 0.044, 1.1), (0.226, 0.040, 1.0), (0.246, 0.014, 0.8)][lod:], n, 'gold')
    wedge(P, (0, 0, 0.240), (0, 0, 0.370), (1, 0, 0), 0.016, 0.014, WP, 'metal', 1.1, lean=False, tipshade=1.4)

def battery(P, lod):
    """A steel canister with a window of light in it, carried by a handle."""
    n = lod_n(lod, 9, 6); z = 0.125
    _upright(P, [(-0.110, 0.052, 0.7), (-0.100, 0.068, 0.9), (-0.060, 0.068, 1.0), (-0.052, 0.056, 0.7)], n, 'metal', cz=z)
    _upright(P, [(-0.056, 0.055, 0.8), (0.086, 0.055, 1.1)], n, 'glow', 'glow', cz=z)
    _upright(P, [(0.082, 0.056, 0.8), (0.090, 0.068, 1.05), (0.130, 0.068, 1.15), (0.142, 0.050, 1.0)], n, 'metal', cz=z)
    for a in ((0.0, 2.1, 4.2) if not lod else ()): box(P, (0.062 * math.cos(a), 0.015, z + 0.062 * math.sin(a)), (0.0085, 0.072, 0.0085), WP, 'gold', 1.0)
    _round(P, [(-0.060, 0.016, 0.8), (0.075, 0.016, 1.0)], lod_n(lod, 6, 5), 'leather')

HELD.update({'greatsword': greatsword, 'club': club, 'wand': wand, 'scythe': scythe, 'gun': gun, 'cannon': cannon, 'sling': sling, 'flask': flask,
             'tome': tome, 'orb': orb, 'syringe': syringe, 'battery': battery})
