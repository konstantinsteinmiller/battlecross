"""
What the sculpted figures hold, each in full (lod 0, for the high-poly figure) and in
fewer triangles (lod 1, for the low-poly one). Built from rings and boxes in the weapon bone's own space: +Z along the blade,
the grip round the origin, edge and guard along Y, in the plane of the forearm, as the drawn weapons are held (`humanoid.ts`,
EDGE_ON).

    held('sword', 0, 'hero-m')                       the painted weapon in the hand, a Part to merge into a figure
    held(('sword', 'shield'), 1, 'look:trainerAegis')   and one in the left hand
"""
import math

def lod_n(lod, hi, lo): return hi if lod == 0 else lo

def row(pts, w, role, shade=1.0, pin=False, axis=None):
    c = axis or tuple(sum((V(p) for p in pts), Vector()) / len(pts))
    return dict(pts=pts, w=w, role=role, shade=shade, axis=c, pin=pin)

def solid(P, rows, mat='toon', start=True, end=True):
    """A loft closed at both ends with a flat fan (`start` / `end` False: left open, for a seam)."""
    def cap(r, on):
        if not on: return None
        return ('pole', r['axis'], r['w'], r['role'], r['shade'] if not callable(r['shade']) else 1.0)
    return P.loft(rows, mat, start=cap(rows[0], start), end=cap(rows[-1], end))

def hexa(P, a, b, w, role, shade=1.0, mat='toon', col=None):
    """A box between two quads (each 4 points in the same order round)."""
    pts = list(a) + list(b)
    faces = [(0, 1, 2, 3), (4, 5, 6, 7)] + [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)]
    P.mesh_shell(pts, faces, w, role, shade, mat, col=col)

def box(P, c, s, w, role, shade=1.0, mat='toon', rot=None, taper=(1.0, 1.0), shear=(0.0, 0.0), col=None):
    """A box round c of half sizes s; `taper` scales its top (x, z), `shear` leans it (x, z)."""
    R = Euler(rot).to_matrix() if rot else Matrix.Identity(3)
    def quad(y, tx, tz, dx, dz):
        return [tuple(V(c) + R @ Vector((x * s[0] * tx + dx, y * s[1], z * s[2] * tz + dz))) for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    hexa(P, quad(-1, 1, 1, 0, 0), quad(1, taper[0], taper[1], shear[0], shear[1]), w, role, shade, mat, col)

def wedge(P, base, tip, out, width, thick, w, role, shade=1.0, bulge=0.0, lean=True, tipshade=None, mat='toon', mid=0.45):
    """A thick pointed lock: a slab from `base` to a point at `tip`, `out` its flat side's normal, bulging out on the way."""
    B, T, N = V(base), V(tip), V(out).normalized()
    D = (T - B).normalized()
    S = D.cross(N).normalized()
    N = S.cross(D).normalized()
    def quad(c, hw, ht): return [tuple(c - S * hw - N * ht), tuple(c + S * hw - N * ht), tuple(c + S * hw * 0.8 + N * ht), tuple(c - S * hw * 0.8 + N * ht)]
    pts = quad(B, width / 2, thick / 2)
    faces = [(0, 1, 2, 3)]
    if lean:
        M = B.lerp(T, mid) + N * bulge
        pts += quad(M, width * 0.52, thick / 2)
        faces += [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)]
        k0 = 4
    else: k0 = 0
    pts.append(tuple(T))
    t = len(pts) - 1
    faces += [(k0 + k, k0 + (k + 1) % 4, t) for k in range(4)]
    n0 = len(P.p)
    P.mesh_shell(pts, faces, w, role, shade, mat, ref=tuple(B.lerp(T, 0.4) + N * bulge * 0.6))
    if tipshade is not None: P.shade[n0 + t] = tipshade

WP = {'weapon': 1.0}

def blade(P, lod, st, col_edge='metal'):
    """A thick blade as two painted sides: stations (z, half width, half thickness, shift in y). The cutting edges are bright, the
    middle falls away dark, as a painter lays steel."""
    rows = []
    for z, hw, ht, dy, sh in st:
        pts = [(0.0, dy - hw, z), (ht, dy - hw * 0.46, z), (ht * 0.72, dy, z), (ht, dy + hw * 0.46, z), (0.0, dy + hw, z), (-ht, dy + hw * 0.46, z), (-ht * 0.72, dy, z), (-ht, dy - hw * 0.46, z)]
        if lod: pts = [pts[i] for i in (0, 2, 4, 6)]
        r = row(pts, WP, 'metal', 1.0, axis=(0, dy, z))
        r['shade'] = (lambda p, sh=sh, hw=hw, dy=dy: sh * (1.32 if abs(p[1] - dy) > hw * 0.9 else 0.98 if abs(p[1] - dy) > hw * 0.3 else 0.52))
        rows.append(r)
    return rows

def sword(P, lod):
    """A boy's great sword: as broad as his hand, a dark fuller, a heavy gold guard that rakes forward, a red-bound grip."""
    st = [(0.070, 0.050, 0.020, 0, 0.8), (0.110, 0.050, 0.020, 0, 0.95), (0.360, 0.056, 0.018, 0, 1.05), (0.500, 0.062, 0.015, 0, 1.12)]
    if lod: st = [st[0], st[3]]
    P.loft(blade(P, lod, st), start=('pole', (0, 0, 0.066), WP, 'metal', 0.5), end=('pole', (0, 0, 0.625), WP, 'metal', 1.4))
    # The guard: a bar swelling to its ends.
    for s in (1, -1):
        a = [(-0.026, 0, 0.044), (0.026, 0, 0.044), (0.026, 0, 0.084), (-0.026, 0, 0.084)]
        b = [(-0.022, s * 0.098, 0.064), (0.022, s * 0.098, 0.064), (0.022, s * 0.108, 0.114), (-0.022, s * 0.108, 0.114)]
        hexa(P, a, b, WP, 'gold', 1.0)
    box(P, (0, 0, 0.069), (0.032, 0.030, 0.029), WP, 'gold', 1.1)
    n = lod_n(lod, 6, 5)
    ring_z = lambda z, r: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), z) for k in range(n)]
    solid(P, [row(ring_z(z, r), WP, 'leather', sh, axis=(0, 0, z)) for z, r, sh in ((-0.104, 0.022, 0.9), (0.046, 0.024, 1.1))])
    solid(P, [row(ring_z(z, r), WP, 'gold', sh, axis=(0, 0, z)) for z, r, sh in ((-0.146, 0.018, 0.8), (-0.124, 0.038, 1.15), (-0.096, 0.027, 0.8))])

def dagger(P, lod):
    """A goblin's knife: a broad crude cleaver of a blade with a notch and a hooked point, a rag-bound grip."""
    st = [(0.045, 0.030, 0.015, 0, 0.75), (0.120, 0.044, 0.015, -0.004, 1.0), (0.205, 0.050, 0.013, -0.008, 1.08), (0.225, 0.038, 0.012, 0.002, 0.9), (0.290, 0.046, 0.011, -0.006, 1.12)]
    if lod: st = [st[0], st[2], st[4]]
    P.loft(blade(P, lod, st), start=('pole', (0, 0, 0.040), WP, 'metal', 0.5), end=('pole', (0, 0.030, 0.385), WP, 'metal', 1.4))
    box(P, (0, 0, 0.052), (0.022, 0.050, 0.013), WP, 'leather', 0.85)
    n = lod_n(lod, 6, 4)
    ring_z = lambda z, r: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), z) for k in range(n)]
    solid(P, [row(ring_z(z, r), WP, 'leather', sh, axis=(0, 0, z)) for z, r, sh in ((-0.124, 0.032, 1.3), (-0.092, 0.022, 0.9), (0.036, 0.022, 1.1))])

def knife(P, lod):
    """A slim steel fighting knife: a straight guard, a leather grip, a round steel pommel."""
    st = [(0.050, 0.026, 0.013, 0, 0.8), (0.150, 0.030, 0.012, 0, 1.0), (0.260, 0.024, 0.010, 0, 1.12)]
    if lod: st = [st[0], st[2]]
    P.loft(blade(P, lod, st), start=('pole', (0, 0, 0.046), WP, 'metal', 0.5), end=('pole', (0, 0, 0.345), WP, 'metal', 1.4))
    box(P, (0, 0, 0.044), (0.016, 0.058, 0.012), WP, 'metal', 0.9)
    n = lod_n(lod, 6, 4)
    ring_z = lambda z, r: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), z) for k in range(n)]
    solid(P, [row(ring_z(z, r), WP, 'leather', sh, axis=(0, 0, z)) for z, r, sh in ((-0.070, 0.019, 0.9), (0.034, 0.021, 1.1))])
    solid(P, [row(ring_z(z, r), WP, 'metal', sh, axis=(0, 0, z)) for z, r, sh in ((-0.098, 0.016, 0.8), (-0.082, 0.027, 1.15), (-0.066, 0.018, 0.8))])

def sabre(P, lod):
    """A raider's sword: a plain broad blade, nicked, an iron bar for a guard, a leather grip."""
    st = [(0.070, 0.036, 0.014, 0, 0.8), (0.240, 0.040, 0.014, 0.002, 1.0), (0.430, 0.046, 0.012, 0.006, 1.1), (0.520, 0.040, 0.011, 0.010, 1.1)]
    if lod: st = [st[0], st[2]]
    P.loft(blade(P, lod, st), start=('pole', (0, 0, 0.066), WP, 'metal', 0.5), end=('pole', (0, 0.026, 0.610), WP, 'metal', 1.4))
    box(P, (0, 0, 0.062), (0.018, 0.082, 0.015), WP, 'metal', 0.75)
    n = lod_n(lod, 6, 4)
    ring_z = lambda z, r: [(r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n), z) for k in range(n)]
    solid(P, [row(ring_z(z, r), WP, 'leather', sh, axis=(0, 0, z)) for z, r, sh in ((-0.100, 0.022, 0.9), (0.048, 0.023, 1.1))])
    solid(P, [row(ring_z(z, r), WP, 'metal', sh, axis=(0, 0, z)) for z, r, sh in ((-0.134, 0.018, 0.7), (-0.116, 0.032, 1.0), (-0.094, 0.022, 0.8))])

def axe(P, lod):
    """A broad battle axe, its edge toward -Y as the arm chops; iron bands, a spike behind."""
    n = lod_n(lod, 6, 5)
    solid(P, rod_rows([(-0.140, 0.026, 0, 0, 0.8), (-0.100, 0.024, 0, 0, 1.0), (0.200, 0.025, 0.003, 0.003, 1.05), (0.530, 0.026, 0, 0, 0.95)] if not lod else [(-0.140, 0.026, 0, 0, 0.8), (0.530, 0.026, 0, 0, 1.0)], n))
    box(P, (0, 0.004, 0.440), (0.034, 0.042, 0.062), WP, 'metal', 0.65)
    prof = [(-0.030, 0.395, 0.020), (-0.030, 0.485, 0.020), (-0.150, 0.560, 0.012), (-0.245, 0.585, 0.004), (-0.285, 0.440, 0.004), (-0.245, 0.295, 0.004), (-0.150, 0.330, 0.012)]
    a = [P.vert((t, y, z), WP, 'metal', 1.30 if t < 0.006 else 0.85 if y > -0.1 else 1.0) for y, z, t in prof]; b = [P.vert((-t, y, z), WP, 'metal', 1.30 if t < 0.006 else 0.85 if y > -0.1 else 1.0) for y, z, t in prof]
    m = len(prof)
    for q in range(1, m - 1): P.face((a[0], a[q], a[q + 1])); P.face((b[0], b[q + 1], b[q]))
    for q in range(m):
        w = (q + 1) % m; P.face((a[q], b[q], b[w])); P.face((a[q], b[w], a[w]))
    wedge(P, (0, 0.040, 0.440), (0, 0.150, 0.450), (0, 0, 1), 0.060, 0.040, WP, 'metal', 0.9, tipshade=1.3)

def hammer(P, lod):
    """A great square iron hammer on a bound shaft."""
    n = lod_n(lod, 6, 5)
    solid(P, rod_rows([(-0.140, 0.028, 0, 0, 0.8), (0.200, 0.026, 0, 0, 1.05), (0.420, 0.028, 0, 0, 0.9)] if not lod else [(-0.140, 0.028, 0, 0, 0.8), (0.420, 0.028, 0, 0, 1.0)], n))
    sq = lambda y, a, c: [(a, y, 0.5 - c), (a, y, 0.5 + c), (-a, y, 0.5 + c), (-a, y, 0.5 - c)]
    solid(P, [row(sq(y, a, c), WP, 'metal', sh, axis=(0, y, 0.5)) for y, a, c, sh in ((-0.180, 0.078, 0.088, 0.9), (-0.155, 0.100, 0.110, 1.15), (-0.085, 0.100, 0.110, 1.0), (-0.070, 0.074, 0.084, 0.75), (0.070, 0.074, 0.084, 0.75), (0.085, 0.100, 0.110, 1.0), (0.155, 0.100, 0.110, 1.15), (0.180, 0.078, 0.088, 0.9))[::7 if lod else 1]])
    solid(P, [row([(a * x, b * z_, z) for x, z_ in ((1, 1), (-1, 1), (-1, -1), (1, -1))], WP, 'metal', sh, axis=(0, 0, z)) for z, a, b, sh in ((0.385, 0.036, 0.036, 0.8), (0.600, 0.060, 0.044, 0.7), (0.632, 0.050, 0.036, 1.0))])

def bow(P, lod):
    """A recurved bow: a thick wrapped belly thinning to tips tied with cord. The string and the arrow are `bow_string` and `bow_arrow`."""
    ref = P.ref; w, s = ref.bone_m('weapon'), ref.bone_m('strU'); d = w.inverted() @ s.to_translation(); tip, br = d[1], d[2]
    m = 5 if not lod else 3; st = []
    for i in range(-m, m + 1):
        t = i / m; k = abs(t); y = tip * t * 1.03; z = br * (1 - math.cos(k * math.pi / 2)) ** 0.9 - 0.004 + (0.020 if k == 1 else 0)
        st.append((y, z, 0.026 - 0.014 * k, 0.020 - 0.008 * k, 0.85 + 0.35 * k))
    n = 6 if not lod else 4
    solid(P, [row([(b * math.cos(2 * math.pi * q / n), y, z + a * math.sin(2 * math.pi * q / n)) for q in range(n)][::-1], WP, 'wood', sh, axis=(0, y, z)) for y, z, a, b, sh in st])
    solid(P, [row([(0.030 * math.cos(2 * math.pi * q / n), y, 0.034 * math.sin(2 * math.pi * q / n)) for q in range(n)][::-1], WP, 'leather', sh, axis=(0, y, 0)) for y, sh in ((-0.068, 0.85), (0.068, 1.1))])
def _string(sign, bone):
    def f(P, lod):
        w, s = P.ref.bone_m('weapon'), P.ref.bone_m(bone); L = abs((w.inverted() @ s.to_translation())[1]); r = 0.0060
        ys = (0.0, -sign * L) if sign < 0 else (-L, 0.0)
        solid(P, [row([(r * math.cos(2 * math.pi * q / 3 + math.pi / 6), y, r * math.sin(2 * math.pi * q / 3 + math.pi / 6)) for q in range(3)][::-1], WP, 'fixed', 0.88, axis=(0, y, 0)) for y in ys], 'flat')
    return f
def bow_arrow(P, lod):
    n = 4 if not lod else 3
    solid(P, rod_rows([(0.0, 0.010, 0, 0, 1.2), (0.600, 0.010, 0, 0, 1.2)], n))
    wedge(P, (0, 0, 0.600), (0, 0, 0.720), (0, 1, 0), 0.050, 0.020, WP, 'metal', 1.0, tipshade=1.4)
    for a in (0.3, 0.3 + 2 * math.pi / 3, 0.3 + 4 * math.pi / 3):
        c, s = math.cos(a), math.sin(a)
        hexa(P, [(c * 0.008 - s * 0.003, s * 0.008 + c * 0.003, 0.012), (c * 0.008 + s * 0.003, s * 0.008 - c * 0.003, 0.012), (c * 0.008 + s * 0.003, s * 0.008 - c * 0.003, 0.140), (c * 0.008 - s * 0.003, s * 0.008 + c * 0.003, 0.140)][::-1],
             [(c * 0.040 - s * 0.003, s * 0.040 + c * 0.003, 0.006), (c * 0.040 + s * 0.003, s * 0.040 - c * 0.003, 0.006), (c * 0.036 + s * 0.003, s * 0.036 - c * 0.003, 0.100), (c * 0.036 - s * 0.003, s * 0.036 + c * 0.003, 0.100)][::-1], WP, 'ribbon', 1.0)

def rod_rows(st, n):
    """A stick along Z: stations (z, radius, shift in x, shift in y, shade)."""
    return [row([(dx + r * math.cos(2 * math.pi * k / n), dy + r * math.sin(2 * math.pi * k / n), z) for k in range(n)], WP, 'wood', sh, axis=(dx, dy, z)) for z, r, dx, dy, sh in st]

def staff(P, lod):
    """A mage's staff: a crooked shaft down to the ground (`STAFF_FOOT`), wound with leather where it is held, four gold claws round a burning stone."""
    n = lod_n(lod, 7, 5)
    st = [(-0.620, 0.017, 0, 0, 0.65), (-0.590, 0.025, 0, 0, 0.8), (-0.340, 0.022, -0.004, -0.003, 0.95), (-0.120, 0.023, 0.003, 0.002, 1.0), (0.160, 0.024, -0.004, 0.003, 1.1), (0.420, 0.022, 0.006, -0.004, 1.0), (0.640, 0.026, 0, 0, 1.1), (0.700, 0.038, 0, 0, 0.9)]
    solid(P, rod_rows(st if not lod else [st[i] for i in (0, 1, 5, 7)], n))
    ring_z = lambda z, r, m: [(r * math.cos(2 * math.pi * k / m), r * math.sin(2 * math.pi * k / m), z) for k in range(m)]
    solid(P, [row(ring_z(z, r, n), WP, 'leather', sh, axis=(0, 0, z)) for z, r, sh in ((-0.075, 0.029, 0.8), (0.0, 0.031, 1.05), (0.075, 0.029, 0.9))])
    solid(P, [row(ring_z(z, r, 8 - 2 * lod), WP, 'gold', sh, axis=(0, 0, z)) for z, r, sh in ((0.690, 0.034, 0.7), (0.712, 0.050, 1.0), (0.735, 0.040, 1.2))])
    for i in range(4):
        a = math.pi / 4 + math.pi / 2 * i
        d = Vector((math.cos(a), math.sin(a), 0))
        wedge(P, tuple(d * 0.036 + Vector((0, 0, 0.722))), tuple(d * 0.034 + Vector((0, 0, 0.900))), tuple(d), 0.030, 0.018, WP, 'gold', 1.05, bulge=0.052, tipshade=1.4)
    m = lod_n(lod, 6, 5)
    P.loft([row(ring_z(z, r, m), WP, 'glow', 1.0, axis=(0, 0, z)) for z, r in ((0.775, 0.040), (0.815, 0.060), (0.858, 0.040))], 'glow', start=('pole', (0, 0, 0.745), WP, 'glow', 0.9), end=('pole', (0, 0, 0.905), WP, 'glow', 1.2))

def shield(P, lod):
    """A round steel shield, gold round its rim, a gold sun for a boss. Its face is -X, strapped to the hand."""
    n = lod_n(lod, 16, 8)
    c, out = (0.005, 0.02), 0.052                        # out on its strap and a little low: clear of the shoulder's plate
    ring_x = lambda x, r, r2=None: [(x - out, c[0] + (r if r2 is None or k % 2 == 0 else r2) * math.cos(2 * math.pi * k / n), c[1] - (r if r2 is None or k % 2 == 0 else r2) * math.sin(2 * math.pi * k / n)) for k in range(n)]
    R = lambda x, r, role, sh, r2=None: row(ring_x(x, r, r2), WP, role, sh, axis=(x - out, *c))
    solid(P, [R(-0.060, 0.044, 'leather', 0.6), R(0.024, 0.036, 'leather', 0.8)])
    solid(P, [R(-0.052, 0.225, 'leather', 0.7), R(-0.094, 0.240, 'metal', 0.95), R(-0.108, 0.120, 'metal', 1.15)])
    solid(P, [R(-0.046, 0.232, 'gold', 0.7), R(-0.050, 0.272, 'gold', 0.8), R(-0.088, 0.276, 'gold', 1.0), R(-0.106, 0.250, 'gold', 1.2), R(-0.100, 0.222, 'gold', 0.95)])
    solid(P, [R(-0.092, 0.155, 'gold', 0.8, 0.088), R(-0.116, 0.150, 'gold', 1.0, 0.084)])
    solid(P, [R(-0.104, 0.066, 'gold', 0.8), R(-0.132, 0.060, 'gold', 1.15), R(-0.148, 0.034, 'gold', 1.3)])

EXTRA = {'bow': ((_string(1, 'strU'), 'strU'), (_string(-1, 'strL'), 'strL'), (bow_arrow, 'nock'))}      # what hangs on bones of its own
HELD = {'sabre': sabre, 'axe': axe, 'hammer': hammer, 'bow': bow, 'sword': sword, 'dagger': dagger, 'knife': knife, 'staff': staff, 'shield': shield}

_REFS = {}
def ref_of(char):
    if char not in _REFS: _REFS[char] = Ref(char)
    return _REFS[char]

def held(names, lod, char):
    """What a figure holds, painted, as one Part: a name, or (right hand, left hand), either of them None."""
    out = Part('held', lod, ref_of(char))
    for name, b in zip((names,) if isinstance(names, str) else names or (), ('weapon', 'offhand')):
        if not name: continue
        for make, b in ((HELD[name], b), *EXTRA.get(name, ())):
            P = Part('held.' + name, lod, ref_of(char))
            make(P, lod)
            for i in range(len(P.w)): P.w[i] = {b: 1.0}
            P.transform(P.ref.bone_m(b))
            P.compact()
            harden(P, CREASE_DEG)
            paint(P, [P], grad=(1.0, 1.0), sky=0.10, crease=0.35, edge=0.10)
            out.merge(P)
    return out
