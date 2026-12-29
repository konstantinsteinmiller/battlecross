"""
The hero's shields, one form for every kind of shield icon (owner, 2026-12-28): sculpted high poly (15-20,000 triangles each), thinned by
low.py to 500-1,000 for the game. Everything is in the shield hand's own space, as held.py's: its face is -X, +Z is up in every stance,
the viewer's right is -Y. The colours are roles (`shFace`, `shRim`, `shMark`, `shGem`): `src/game/gfx/rigs/shields.ts` says which item wears
which form in which colours. Wood, leather and rivets keep their own.
"""
_sh_SC, _sh_SO = (0.005, 0.02), 0.092                          # the middle (y, z), and how far out on its strap: nearer than 0.08 the shoulder's plate came through
_sh_WOOD, _sh_STEEL, _sh_IRON = '#94592f', '#c3cbd8', '#6d7688'
_sh_OFFH = {'offhand': 1.0}

def _sh_bow(k):
    """How far the face curves back towards its edges."""
    return lambda uv: -k * (uv[:, 0] ** 2 + uv[:, 1] ** 2)

class _Shield(Figure):
    def __init__(self, name, curve=0.45):
        Figure.__init__(self, 'kit:shield' + name); self.curve = curve
    def add(self, name, f, tris, *a, **o):
        Figure.add(self, name, f, int(tris * (1.22 if name in ('board', 'rim', 'cross', 'plank', 'rib', 'umbo', 'bossRing') else 1.0)), *a, **o)
    def flat(self, name, poly, x, t, tris, role, r=0.004, h=0.0036, col=None, **o):
        """A shape (right, up) lying on the face, its front `x` out of the strap's plane, `t` thick."""
        o = {'smooth': 24.0, **o}
        f = plate([(a, b) for a, b in poly], (-_sh_SO - x + t / 2, _sh_SC[0], _sh_SC[1]), (0, -1, 0), (0, 0, 1), t / 2, r, _sh_bow(self.curve))
        self.add(name, f, tris, _sh_OFFH, role, h, col=hexlin(col) if col else None, **o)
    def lift(self, a, b): return -self.curve * (a * a + b * b)
    def at(self, a, b, x): return (-_sh_SO - x - self.lift(a, b), _sh_SC[0] - a, _sh_SC[1] + b)
    def knob(self, name, a, b, x, r, tris, role, high=0.7, col=None, h=0.0030):
        self.add(name, ball(self.at(a, b, x), (r * high, r, r)), tris, _sh_OFFH, role, h, col=hexlin(col) if col else None, smooth=30)
    def studs(self, pts, x, r=0.0095, col=_sh_STEEL, name='stud'):
        """Rivets, each its own piece."""
        for a, b in pts: self.add(name, ball(self.at(a, b, x), (r * 0.8, r, r)), 90, _sh_OFFH, 'fixed', 0.0026, col=hexlin(col), smooth=30)
    def grip(self):
        self.add('grip', chain([(-_sh_SO + 0.020, _sh_SC[0] - 0.045, _sh_SC[1], 0.014), (-0.006, _sh_SC[0], _sh_SC[1], 0.014), (-_sh_SO + 0.020, _sh_SC[0] + 0.045, _sh_SC[1], 0.014)], k=0.01), 320, _sh_OFFH, 'leather', 0.0036)

def _sh_ngon(r, n=40, a0=0.0): return [(r * math.cos(a0 + 2 * math.pi * k / n), r * math.sin(a0 + 2 * math.pi * k / n)) for k in range(n)]
def _sh_heater(k=1.0, peak=0.020, wide=0.225, top=0.225, foot=0.285):
    """A knight's shield: a low peak, straight shoulders, sides that run to a point. `k`: smaller by that much."""
    right = [(wide, top - 0.012), (wide * 0.995, 0.04), (wide * 0.93, -0.055), (wide * 0.76, -0.150), (wide * 0.45, -0.232)]
    P = [(0, top + peak)] + right + [(0, -foot)] + [(-a, b) for a, b in reversed(right)]
    return [(a * k, b * k) for a, b in P]
def _sh_tower(k=1.0): return _sh_heater(k, peak=0.0, wide=0.215, top=0.265, foot=0.300)
def _sh_border(S, line, x, t, tris, role='shRim', width=0.13, col=None, **o):
    """A raised border round the shield's own line."""
    out, inn = plate(line, (-_sh_SO - x + t / 2, _sh_SC[0], _sh_SC[1]), (0, -1, 0), (0, 0, 1), t / 2, 0.006, _sh_bow(S.curve)), None
    inn = plate([(a * (1 - width), b * (1 - width)) for a, b in line], (-_sh_SO - x + t / 2, _sh_SC[0], _sh_SC[1]), (0, -1, 0), (0, 0, 1), t * 2, 0.002, _sh_bow(S.curve))
    S.add('rim', cut(out, inn, k=0.004), tris, _sh_OFFH, role, 0.0036, col=hexlin(col) if col else None, smooth=24, **o)
def _sh_round(k): return _sh_ngon(0.262 * k, 44)
def _sh_cross(w, up, down, side, y=0.03): return [(-w, up), (w, up), (w, y + w), (side, y + w), (side, y - w), (w, y - w), (w, -down), (-w, -down), (-w, y - w), (-side, y - w), (-side, y + w), (-w, y + w)]
def _sh_fleury(w=0.021, up=0.165, down=0.190, side=0.135, y=0.03, e=0.024):
    """A cross whose arms end in points."""
    return [(0, up + e), (w + e * 0.7, up), (w, up - e), (w, y + w), (side - e, y + w), (side, y + w + e * 0.7), (side + e, y), (side, y - w - e * 0.7), (side - e, y - w), (w, y - w), (w, -down + e), (w + e * 0.7, -down), (0, -down - e),
            (-w - e * 0.7, -down), (-w, -down + e), (-w, y - w), (-side + e, y - w), (-side, y - w - e * 0.7), (-side - e, y), (-side, y + w + e * 0.7), (-side + e, y + w), (-w, y + w), (-w, up - e), (-w - e * 0.7, up)]
def _sh_gem(S, a, b, w, hgt, x, tris=260, role='shGem', name='gem'): S.flat(name, [(a, b + hgt), (a + w, b), (a, b - hgt), (a - w, b)], x, 0.030, tris, role, 0.010, 0.0028, smooth=18)
def _sh_rim_studs(line, k, n=12):
    """Points along a border, evenly spaced."""
    P = [np.array(p) * k for p in line]; L = [np.linalg.norm(P[(i + 1) % len(P)] - P[i]) for i in range(len(P))]; out, step = [], sum(L) / n
    for j in range(n):
        s = j * step; i = 0
        while s > L[i]: s -= L[i]; i += 1
        out.append(tuple(P[i] + (P[(i + 1) % len(P)] - P[i]) * s / L[i]))
    return out

def _sh_planks(S, r, n=7):
    """A round board of planks on a dark back, every one its own piece (so the low poly keeps their joints)."""
    S.flat('back', _sh_ngon(r - 0.004, 44), 0.022, 0.014, 900, 'fixed', 0.004, col='#4a2c18')
    w = 2 * r / n
    for i in range(n):
        a, b = -r + i * w + 0.0018, -r + (i + 1) * w - 0.0018; top = lambda x: math.sqrt(max(0.0, r * r - x * x))
        up = [(a + (b - a) * k / 3, max(0.03, top(a + (b - a) * k / 3))) for k in range(4)]
        S.flat('plank', up + [(x, -y) for x, y in reversed(up)], 0.034, 0.020, 620, 'fixed', 0.0045, 0.0034, col=_sh_WOOD, tone=lambda p, n, k=0.93 + 0.12 * (i * 5 % 3) / 2: k)
def _sh_board(S, line, tris=5200, role='shFace', x=0.032, t=0.030, tone=None, col=None): S.flat('board', line, x, t, tris, role, 0.005, tone=tone, col=col)
def _sh_boss(S, r=0.066, ring=0.098, role='shRim', x=0.034, tris=1700):
    S.flat('bossRing', _sh_ngon(ring, 24), x + 0.010, 0.022, 1100, role, 0.006); S.knob('umbo', 0, 0, x + 0.014, r, tris, role, 0.62)
def _sh_bar(a, b, w):
    a, b = np.array(a, float), np.array(b, float); d = (b - a) / np.linalg.norm(b - a); n = np.array([-d[1], d[0]]) * w
    return [tuple(a + n), tuple(a - n), tuple(b - n), tuple(b + n)]
def _sh_facet(p, n): return 1.0 + 0.10 * (1 if p[1] > _sh_SC[0] else -1) * (1 if n[0] < -0.4 else 0)       # two planes meeting on a middle ridge

def _sh_made(name, curve=0.45):
    def deco(f):
        def make():
            S = _Shield(name, curve); S.grip(); f(S); return S
        FIGURES['kit:shield' + name] = make; KIT['off_shield' + name] = [('kit:shield' + name, None, {})]
        return f
    return deco

# ─── Round ones ─────────────────────────────────────────────────────────────
@_sh_made('Buckler')
def _(S):
    """Planks, a steel rim, two crossed bands, a boss."""
    _sh_planks(S, 0.238); _sh_border(S, _sh_round(1.0), 0.042, 0.040, 3600, width=0.15)
    for k in (1, -1): S.flat('band', _sh_bar((-0.165, -0.165 * k), (0.165, 0.165 * k), 0.021), 0.046, 0.026, 1100, 'shRim')
    _sh_boss(S); S.studs(_sh_rim_studs(_sh_round(1.0), 0.925, 8), 0.045); S.studs([(a * s, a * t) for a in (0.085, 0.140) for s in (1, -1) for t in (1, -1)], 0.044, 0.008)
@_sh_made('Studded')
def _(S):
    """Planks set with studs, a broad boss (Rogue's Buckler)."""
    _sh_planks(S, 0.238); _sh_border(S, _sh_round(1.0), 0.042, 0.040, 3600, width=0.12); _sh_boss(S, 0.078, 0.112)
    S.studs(_sh_rim_studs(_sh_round(1.0), 0.94, 12), 0.045); S.studs(_sh_ngon(0.170, 8), 0.034, 0.013)
@_sh_made('Targe')
def _(S):
    """Planks under eight golden scrolls (Windveil Targe)."""
    _sh_planks(S, 0.238); _sh_border(S, _sh_round(1.0), 0.042, 0.040, 3400, width=0.12); _sh_boss(S, 0.052, 0.080)
    for q in range(4):
        a0 = math.pi / 2 * q
        for s in (1, -1):
            c = np.array([math.cos(a0 + s * 0.42), math.sin(a0 + s * 0.42)]) * 0.162
            pts = []
            for i in range(15):
                t = i / 14; ang = a0 + math.pi + s * (0.2 - 4.6 * t); rr = 0.050 * (1 - 0.72 * t); p = c + np.array([math.cos(ang), math.sin(ang)]) * rr
                pts.append((*S.at(float(p[0]), float(p[1]), 0.032), 0.0100 - 0.0025 * t))
            S.add('scroll', chain(pts, k=0.004), 420, _sh_OFFH, 'shMark', 0.0032, smooth=30)
@_sh_made('Rings')
def _(S):
    """Red with golden rings (Crimson Bulwark)."""
    _sh_board(S, _sh_ngon(0.240, 44), 4200); _sh_border(S, _sh_round(1.0), 0.044, 0.040, 3800, width=0.16)
    f = lambda r, w, x, name: S.add(name, cut(plate(_sh_ngon(r, 40), (-_sh_SO - x + 0.010, _sh_SC[0], _sh_SC[1]), (0, -1, 0), (0, 0, 1), 0.010, 0.005, _sh_bow(S.curve)), plate(_sh_ngon(r - w, 40), (-_sh_SO - x, _sh_SC[0], _sh_SC[1]), (0, -1, 0), (0, 0, 1), 0.05, 0.002, _sh_bow(S.curve)), k=0.003), 2100, _sh_OFFH, 'shRim', 0.0034, smooth=24)
    f(0.150, 0.020, 0.040, 'ring'); _sh_boss(S, 0.052, 0.082)
@_sh_made('Disc', 0.55)
def _(S):
    """Beaten metal, studs, a broad boss (the smiths' light shields)."""
    _sh_board(S, _sh_ngon(0.244, 44), 5600); _sh_border(S, _sh_round(1.0), 0.042, 0.038, 3600, width=0.12); _sh_boss(S, 0.072, 0.108)
    S.studs(_sh_rim_studs(_sh_round(1.0), 0.94, 8), 0.045); S.studs(_sh_ngon(0.172, 8), 0.034, 0.013)
@_sh_made('Banded', 0.55)
def _(S):
    """Beaten metal, four short bands from rim to boss."""
    _sh_board(S, _sh_ngon(0.244, 44), 5000); _sh_border(S, _sh_round(1.0), 0.044, 0.040, 3600, width=0.14); _sh_boss(S, 0.074, 0.106)
    for q in range(4):
        a = math.pi / 4 + math.pi / 2 * q; d = np.array([math.cos(a), math.sin(a)]); S.flat('band', _sh_bar(d * 0.100, d * 0.232, 0.021), 0.040, 0.018, 700, 'shMark')
@_sh_made('GemDisc', 0.55)
def _(S):
    """A master's round shield: four points on the rim and a stone in the boss."""
    _sh_board(S, _sh_ngon(0.240, 44), 4600); _sh_border(S, _sh_round(1.0), 0.044, 0.040, 3600, width=0.15)
    S.flat('bossRing', _sh_ngon(0.098, 28), 0.050, 0.030, 1700, 'shRim', 0.007); S.knob('gem', 0, 0, 0.044, 0.056, 1300, 'shGem', 0.62)
    for q in range(4):
        a = math.pi / 2 * q; d = np.array([math.cos(a), math.sin(a)]); n = np.array([-d[1], d[0]])
        S.flat('point', [tuple(d * 0.120), tuple(d * 0.185 + n * 0.030), tuple(d * 0.250), tuple(d * 0.185 - n * 0.030)], 0.050, 0.024, 900, 'shMark', 0.006, smooth=18)
@_sh_made('Prism', 0.55)
def _(S):
    """Polished steel in a golden rim, a six-sided crystal that splits the light into three bars (Beam Splitter)."""
    _sh_board(S, _sh_ngon(0.244, 44), 4600); _sh_border(S, _sh_round(1.0), 0.042, 0.038, 3600, width=0.11)
    for a, c in ((45, '#ff4a6a'), (215, '#5a7bff'), (325, '#58e06a')):
        d = np.array([math.cos(math.radians(a)), math.sin(math.radians(a))]); n = np.array([-d[1], d[0]])
        S.flat('ray', [tuple(d * 0.060 + n * 0.010), tuple(d * 0.060 - n * 0.010), tuple(d * 0.232 - n * 0.026), tuple(d * 0.232 + n * 0.026)], 0.038, 0.012, 700, 'fixed', 0.003, col=c, mat='glow')
    S.flat('bossRing', _sh_ngon(0.100, 6, math.pi / 6), 0.046, 0.026, 1100, 'shRim', 0.005, smooth=18)
    S.add('gem', U(*[both_of(cone(S.at(0, 0, 0.030), S.at(0, 0, 0.066), 0.074, 0.020), plate(_sh_ngon(0.070, 6, math.pi / 6), (-_sh_SO - 0.045, _sh_SC[0], _sh_SC[1]), (0, -1, 0), (0, 0, 1), 0.05, 0.004))]), 900, _sh_OFFH, 'shGem', 0.0030, smooth=16)

# ─── Knights' shields ───────────────────────────────────────────────────────
def _sh_knight(S, line=_sh_heater, board=4600, rim=4200, width=0.13, x=0.044, studs=12, facet=True, tone=None):
    _sh_board(S, line(0.955), board, tone=tone or (_sh_facet if facet else None)); _sh_border(S, line(1.0), x, 0.040, rim, width=width)
    if studs: S.studs(_sh_rim_studs(line(1.0), 1 - width / 2, studs), x + 0.003, 0.0085)
@_sh_made('Cross')
def _(S):
    """A broad cross from rim to rim (Iron Shield, the quartered ones)."""
    _sh_knight(S); S.flat('cross', _sh_cross(0.031, 0.212, 0.245, 0.200), 0.043, 0.020, 2800, 'shMark')
@_sh_made('Quarter')
def _(S):
    """Straight-topped, a cross of bands and a boss where they meet."""
    _sh_knight(S, _sh_tower); S.flat('cross', _sh_cross(0.026, 0.245, 0.262, 0.192, 0.0), 0.043, 0.020, 2400, 'shMark'); S.flat('bossRing', _sh_ngon(0.066, 24), 0.050, 0.022, 900, 'shRim', 0.006); S.knob('umbo', 0, 0, 0.048, 0.044, 1000, 'shGem', 0.62)
@_sh_made('Tower')
def _(S):
    """Straight-topped and tall, one deep rib down its middle (Aegis Tower Shield)."""
    _sh_knight(S, _sh_tower); S.flat('rib', [(-0.034, 0.244), (0.034, 0.244), (0.020, -0.05), (0.012, -0.262), (-0.012, -0.262), (-0.020, -0.05)], 0.048, 0.026, 2200, 'shFace', 0.009, tone=lambda p, n: 1.14)
    S.studs([(s * a, b) for s in (1, -1) for a, b in ((0.130, 0.170), (0.110, -0.110))], 0.036, 0.015)
@_sh_made('Fallen')
def _(S):
    """Broken: a corner gone, notches in the rim, cracks (Shield of the Fallen)."""
    notch = U(block(S.at(0.185, 0.215, 0.03), (0.08, 0.052, 0.034), 0.004, rot=(35, 0, 0)), block(S.at(0.222, 0.120, 0.03), (0.08, 0.020, 0.020), 0.003, rot=(20, 0, 0)), block(S.at(-0.225, 0.150, 0.03), (0.08, 0.022, 0.012), 0.003, rot=(-25, 0, 0)), block(S.at(-0.190, -0.150, 0.03), (0.08, 0.026, 0.012), 0.003, rot=(30, 0, 0)))
    o, u, v = lambda x, t: (-_sh_SO - x + t / 2, _sh_SC[0], _sh_SC[1]), (0, -1, 0), (0, 0, 1)
    L, b = _sh_heater(0.955), _sh_bow(S.curve)
    body = groove(cut(plate(L, o(0.032, 0.030), u, v, 0.015, 0.005, b), notch), [S.at(0.12, 0.17, 0.032), S.at(0.07, 0.10, 0.032), S.at(0.085, 0.06, 0.032)], 0.006, d=(1, 0, 0))
    S.add('board', body, 5200, _sh_OFFH, 'shFace', 0.0034, smooth=22, tone=_sh_facet)
    R = _sh_heater(1.0); S.add('rim', cut(plate(R, o(0.044, 0.040), u, v, 0.020, 0.006, b), plate([(a * 0.87, c * 0.87) for a, c in R], o(0.044, 0.040), u, v, 0.08, 0.002, b), notch, k=0.002), 5200, _sh_OFFH, 'shRim', 0.0034, smooth=22)
    S.flat('cross', _sh_cross(0.022, 0.205, 0.240, 0.190), 0.042, 0.018, 2600, 'shMark')
@_sh_made('Panels')
def _(S):
    """Four coloured fields round a great boss (Swiftguard Buckler, the adamant shields)."""
    _sh_knight(S)
    for s in (1, -1):
        S.flat('field', [(s * a, b) for a, b in ((0.050, 0.176), (0.178, 0.160), (0.178, 0.050), (0.110, 0.050), (0.050, 0.108))], 0.042, 0.016, 900, 'shMark')
        S.flat('field', [(s * a, b) for a, b in ((0.178, -0.004), (0.166, -0.080), (0.118, -0.160), (0.046, -0.214), (0.046, -0.096), (0.108, -0.004))], 0.042, 0.016, 900, 'shMark')
    _sh_boss(S, 0.070, 0.100)
@_sh_made('Moon')
def _(S):
    """Black, a golden crescent (Shadowdancer's Buckler)."""
    _sh_knight(S, width=0.15)
    f = plate(_sh_ngon(0.112, 32), (-_sh_SO - 0.047 + 0.012, _sh_SC[0], _sh_SC[1] + 0.01), (0, -1, 0), (0, 0, 1), 0.012, 0.006, _sh_bow(S.curve))
    c = plate([(a + 0.048, b + 0.012) for a, b in _sh_ngon(0.090, 32)], (-_sh_SO - 0.047, _sh_SC[0], _sh_SC[1] + 0.01), (0, -1, 0), (0, 0, 1), 0.06, 0.002)
    S.add('moon', cut(f, c, k=0.004), 3200, _sh_OFFH, 'shMark', 0.0032, smooth=22)
@_sh_made('Flared')
def _(S):
    """A cross that widens into the rim, a stone at each end (Ashwall Heater)."""
    _sh_knight(S, studs=0, width=0.10); w, e, y = 0.017, 0.044, 0.02
    S.flat('cross', [(-e, 0.225), (e, 0.225), (w, 0.150), (w, y + w), (0.140, y + w), (0.205, y + e), (0.205, y - e), (0.140, y - w), (w, y - w), (w, -0.170), (e * 0.7, -0.240), (-e * 0.7, -0.240), (-w, -0.170), (-w, y - w), (-0.140, y - w), (-0.205, y - e), (-0.205, y + e), (-0.140, y + w), (-w, y + w), (-w, 0.150)], 0.048, 0.024, 3600, 'shRim')
    for a, b in ((0, 0.205), (0.182, y), (-0.182, y), (0, -0.225)): _sh_gem(S, a, b, 0.020, 0.028, 0.060, 320)
    S.knob('umbo', 0, y, 0.046, 0.030, 700, 'shRim', 0.7)
@_sh_made('Scales')
def _(S):
    """Rows of dragon scales, a ridge down the middle, a boss (Wyrmhide Pavise)."""
    line = _sh_tower
    _sh_board(S, line(0.955), 2600, tone=lambda p, n: 0.78); _sh_border(S, line(1.0), 0.046, 0.040, 3600, width=0.09)
    inside = poly2(line(0.90))
    for row_ in range(9):
        b = 0.205 - 0.056 * row_
        for i in range(-4, 5):
            a = (i + 0.5 * (row_ % 2)) * 0.060
            if inside(np.array([[a, b]]))[0] < 0.004 and abs(a) > 0.025: S.add('scale', plate([(a - 0.0292, b + 0.030), (a + 0.0292, b + 0.030), (a + 0.0292, b - 0.018), (a, b - 0.050), (a - 0.0292, b - 0.018)], (-_sh_SO - 0.038 - 0.0009 * row_, _sh_SC[0], _sh_SC[1]), (0, -1, 0), (0, 0, 1), lambda uv, b=b: 0.004 + 0.10 * np.clip(b + 0.030 - uv[:, 1], 0, 0.07), 0.003, _sh_bow(S.curve)), 180, _sh_OFFH, 'shFace', 0.0032, smooth=18, tone=lambda p, n, k=0.96 + 0.06 * ((row_ * 7 + i * 5) % 3): k)
    S.flat('ridge', [(-0.050, 0.262), (0.050, 0.262), (0.026, 0.090), (0.026, -0.090), (0.040, -0.268), (0, -0.295), (-0.040, -0.268), (-0.026, -0.090), (-0.026, 0.090)], 0.056, 0.030, 2400, 'shMark', 0.007); S.flat('bossRing', _sh_ngon(0.060, 24), 0.062, 0.022, 800, 'shGem', 0.006); S.knob('umbo', 0, 0, 0.060, 0.042, 900, 'shGem', 0.62)
@_sh_made('Ember')
def _(S):
    """A bulwark of dark plates, fire in its cracks and in its heart (Emberwall Bastion)."""
    line = lambda k: _sh_heater(k, peak=0.024, wide=0.222, top=0.222, foot=0.285)
    _sh_board(S, line(0.955), 4200, tone=_sh_facet); _sh_border(S, line(1.0), 0.052, 0.050, 4200, width=0.17)
    for a, b in ((0.150, 0.150), (-0.150, 0.150), (0.172, -0.010), (-0.172, -0.010), (0.100, -0.170), (-0.100, -0.170)):
        d = np.array([a, b]); S.flat('crack', _sh_bar(d * 0.42, d, 0.0085), 0.037, 0.014, 360, 'shGem', 0.003, mat='glow')
    S.flat('bossRing', _sh_ngon(0.092, 8, math.pi / 8), 0.058, 0.036, 1500, 'shRim', 0.008, smooth=18); S.add('gem', ball(S.at(0, 0, 0.052), (0.040, 0.060, 0.060)), 1300, _sh_OFFH, 'shGem', 0.0030, smooth=30, mat='glow')
@_sh_made('Crest')
def _(S):
    """The smiths' heavy shield: a pointed cross on two planes."""
    _sh_knight(S); S.flat('cross', _sh_fleury(), 0.044, 0.022, 3600, 'shMark', 0.005)
@_sh_made('Jewel')
def _(S):
    """A master's: the pointed cross with a stone at its heart, golden corners."""
    _sh_knight(S, studs=0, width=0.15); S.flat('cross', _sh_fleury(0.024), 0.046, 0.024, 3400, 'shMark', 0.005); _sh_gem(S, 0, 0.03, 0.034, 0.048, 0.066, 620)
    for s in (1, -1): S.flat('corner', [(s * a, b) for a, b in ((0.196, 0.196), (0.110, 0.200), (0.150, 0.165), (0.165, 0.110), (0.196, 0.080))], 0.046, 0.020, 620, 'shRim')
@_sh_made('Star')
def _(S):
    """A master's in aetherite: a star of eight points."""
    _sh_knight(S, width=0.16); st = lambda n, r, q, a0: [(math.cos(a0 + math.pi * k / n) * (r if k % 2 == 0 else q), 0.01 + math.sin(a0 + math.pi * k / n) * (r if k % 2 == 0 else q)) for k in range(2 * n)]
    S.flat('starB', st(4, 0.105, 0.040, math.pi / 4), 0.042, 0.016, 1300, 'shMark', 0.003, smooth=18); S.flat('star', st(4, 0.158, 0.034, 0), 0.050, 0.022, 1700, 'shMark', 0.003, smooth=18); S.knob('gem', 0, 0.01, 0.046, 0.034, 700, 'shGem', 0.6)

SHIELDS = [k for k in FIGURES if k.startswith('kit:shield')]
for _k in SHIELDS:
    KIT['off_' + _k[4:]] = [(_k, ' '.join(sorted({q['name'] for q in FIGURES[_k]().pieces})), {})]
    LOW[_k] = dict(grip=12, board=(120, 26), rim=(260, 26), stud=8, back=36, plank=(18, 26), band=(14, 26), umbo=(60, 40), bossRing=(44, 30), scroll=34, ring=(120, 26), point=(14, 20), ray=(18, 20), gem=(34, 24), cross=(90, 26), rib=(36, 26), field=(18, 26), moon=(70, 26),
                  scale=(10, 20), ridge=(40, 26), crack=(10, 20), corner=(16, 26), star=(48, 20), starB=(36, 20))
    if _k.endswith('Fallen'): LOW[_k].update(board=(180, 22), rim=(320, 24))
    if _k.endswith('Buckler'): LOW[_k]['band'] = (24, 26)
    PAINT[_k] = dict(grad=(0.90, 1.08), sky=0.22, edge=0.45, facet=0.022)
