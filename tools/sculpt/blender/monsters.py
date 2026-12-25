"""
What the monsters share (roadmap #300, the owner, 2026-12-25: "finish the rest of the sculpting"): hounds.py, serpents.py, trees.py,
golems.py, spirits.py, drakes.py, bigbeasts.py and machines.py build on this. Each figure stands on its drawn rig's own bones; +X is its
own right; its colours are its palette's (`fine.json`), by role.

    A = maker(F)                      A(name, form, high, low, bones, role, h, ...): one piece with both its budgets
    CREATURE_FILE[char] = 'trees.py'  which file a change of builds it anew (low.py keeps the high poly)
"""
CREATURE_FILE = {}
GUM, TONGUE_F, ROOF = (0.10, 0.020, 0.022), (0.42, 0.075, 0.085), (0.16, 0.030, 0.034)

def maker(F):
    LOW[F.char] = {}
    def A(name, f, tris, low_, w, role, h, **kw):
        LOW[F.char][name] = low_
        F.add(name, f, tris, bone(w) if isinstance(w, str) else w, role, h=h, **kw)
    return A

def creature(char, file, make, cap=10000, low=1.0, **paint):
    """Register a monster: its maker, its file, its light; `cap`: the owner's most for the high poly (15,000 for a boss), `low`: its weak-device pieces by so much."""
    CREATURES.add(char)
    def made():
        F = make(char); n = sum(q['tris'] * (2 if q['mirror'] else 1) for q in F.pieces)
        if n > cap:
            for q in F.pieces: q['tris'] = max(12, int(q['tris'] * cap / n * 0.985))
        if low != 1.0:
            for k, v in LOW[char].items(): LOW[char][k] = (int(v[0] * low), *v[1:]) if isinstance(v, tuple) else int(v * low) if isinstance(v, int) else v
        return F
    FIGURES[char] = made
    CREATURE_FILE[char] = file
    PAINT[char] = dict(dict(grad=(0.76, 1.12), sky=0.40, edge=0.38, facet=0.024), **paint)

def unit_(v): v = np.array(v, float); return v / np.linalg.norm(v)
def spike(a, b, r, end=0.06, bend=(0, 0, 0)):
    """A pointed cone from a to b, r wide at its foot, bowed by `bend`; four faces."""
    a, b = np.array(a, float), np.array(b, float); d = unit_(b - a)
    n = np.cross(d, (0, 0, 1) if abs(d[2]) < 0.8 else (1, 0, 0))
    return lock(a, a + (b - a) * 0.38 + np.array(bend, float), b, r, r * 0.94, n, end=end)
def shard(a, b, r, k=0.36):
    """A crystal: thickest at `k` of its length, a point at either end."""
    a, b = np.array(a, float), np.array(b, float); m = a + (b - a) * k; d = unit_(b - a); n = unit_(np.cross(d, (0.3, 0.1, 1)))
    s = np.cross(d, n)
    def fn(P):
        v = P - a; t = v @ d; L = np.linalg.norm(b - a)
        w = np.where(t < L * k, r * np.clip(t / (L * k), 0, 1), r * np.clip((L - t) / (L * (1 - k)), 0, 1))
        u1, u2 = v @ n, v @ s
        q = np.max([np.abs(u1), np.abs(0.5 * u1 + 0.866 * u2), np.abs(0.5 * u1 - 0.866 * u2)], axis=0)
        return np.maximum((q - w) * 0.8, np.maximum(-t, t - L))
    return Field(fn, np.minimum(a, b) - r, np.maximum(a, b) + r)
def boulder(c, r, seed=1, cuts=14, rot=None, deep=0.80):
    """A stone: an ellipsoid with flat faces struck off all round."""
    c = np.array(c, float); r = np.array([r] * 3 if np.isscalar(r) else r, float); g = np.random.RandomState(seed)
    N = g.normal(size=(cuts, 3)); N /= np.linalg.norm(N, axis=1)[:, None]; D = deep + (0.97 - deep) * g.rand(cuts)
    R = rotm(rot) if rot else np.eye(3)
    def fn(P):
        q = ((P - c) @ R) / r
        return (np.maximum(np.linalg.norm(q, axis=1) - 1, (q @ N.T - D).max(axis=1))) * r.min()
    return Field(fn, c - r.max(), c + r.max())
def hoop(c, axis, R, r, flat=1.0):
    """A ring round `axis` at c, R wide (or (Rx, Ry) across it), r thick."""
    c, d = np.array(c, float), unit_(axis); u = unit_(np.cross(d, (0, 1, 0) if abs(d[1]) < 0.9 else (0, 0, 1))); v = np.cross(d, u)
    Ru, Rv = (R, R) if np.isscalar(R) else R
    def fn(P):
        q = P - c; a, b, t = q @ u, q @ v, q @ d
        e = np.hypot(a / Ru, b / Rv); g = (e - 1) * min(Ru, Rv)
        return np.hypot(g, t / flat) - r
    m = max(Ru, Rv) + r * max(1, flat)
    return Field(fn, c - m, c + m)
def cracks(form, lines, r=0.006, sink=0.35, to=None):
    """Glowing seams: polylines dropped onto a form, each point along its own (point, direction)."""
    out = []
    for L in lines:
        q = [np.array(touch(form, p, d, 1.3, quiet=True)) for p, d in L]             # (one that met nothing stays where it began)
        q = [a + unit_(d) * r * sink for a, (p, d) in zip(q, L) if np.linalg.norm(a - np.array(p, float)) > 1e-6]
        if len(q) > 1: out.append(chain([(*a, r * (0.55 if i in (0, len(q) - 1) else 1.0)) for i, a in enumerate(q)]))
    return U(*out)
def row_of(form, pts, d, tall, r, lean=(0, 0, 0), sink=0.012, make=spike):
    """A crest: spikes standing on a form where the points, sent along d, meet it; tall and r by index or alike."""
    out, n = [], unit_(-np.array(d, float))
    for i, p in enumerate(pts):
        a = np.array(touch(form, p, d, 1.6, quiet=True)); t = tall[i] if hasattr(tall, '__len__') else tall; q = r[i] if hasattr(r, '__len__') else r
        out.append(make(a - n * sink, a + (n + np.array(lean, float)) * t, q))
    return U(*out)
ALMOND = [(-0.027, -0.0075), (-0.012, 0.0085), (0.010, 0.0115), (0.029, 0.0080), (0.016, -0.0060), (-0.006, -0.0115)]
def slit_eye(A, skull, ex, ey, n, size=1.0, turn=14, role='gold', mat='flat', poly=ALMOND, pupil=True, w='head', high=1.2, far=1.2):
    """A slanting eye laid on the skull at (ex, ey): a dark rim, the eye, its pupil and glint; `mat` 'glow' for one that shines."""
    n = unit_(n); u = unit_(np.cross((0, 1, 0), n)); v = np.cross(n, u)
    o = np.array([ex, ey, touch(skull, (ex, ey, high), (0, 0, -1), far)[2]])
    a = math.radians(turn); u, v = u * math.cos(a) + v * math.sin(a), v * math.cos(a) - u * math.sin(a)
    A('rim', plate(scaled(poly, 1.45 * size), o - n * 0.002 * size, u, v, 0.0065 * size, 0.003), 50, 14, w, 'fixed', 0.0027 * size, col=EYE_DARK, mirror=True, smooth=30, mat='flat')
    A('eye', plate(scaled(poly, size), o + n * 0.0040 * size, u, v, 0.0045 * size, 0.002), 40, (10, 80), w, role, 0.0023 * size, mirror=True, smooth=30, mat=mat)
    if pupil:
        A('pupil', ball(o + n * 0.0072 * size + u * 0.001, (0.0060 * size, 0.0085 * size, 0.0044 * size)), 24, 8, w, 'fixed', 0.0021 * size, col=EYE_DARK, mirror=True, smooth=40, mat='flat')
        A('glint', ball(o + n * 0.0106 * size + u * 0.0045 * size + v * 0.0045 * size, 0.0029 * size), 12, 4, w, 'fixed', 0.0014 * size, col=(1, 1, 1), mirror=True, smooth=60, mat='flat')
def mix3(p, a, b, axis, lo, hi): return mix(bone(a), bone(b), smooth01(ramp(p[axis], lo, hi)))
def ground(f, y=0.002): return where(f, lambda P: y - P[:, 1])

def beam(a, b, w, t, side=(1, 0, 0), r=0.006, tip=1.0):
    """A squared bar from a to b, 2w wide along `side` and 2t thick, narrowing to `tip` of that at b."""
    a, b = np.array(a, float), np.array(b, float); d = unit_(b - a); s = np.array(side, float); s = unit_(s - d * (s @ d)); n = np.cross(d, s); L = np.linalg.norm(b - a)
    def fn(P):
        v = P - a; z = v @ d; k = 1 + (tip - 1) * np.clip(z / L, 0, 1)
        q = np.stack([np.abs(v @ s) - w * k + r, np.abs(v @ n) - t * k + r, np.abs(z - L / 2) - L / 2 + r], axis=1)
        return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(axis=1), 0) - r
    m = math.hypot(w, t) * max(1, tip) + 0.002
    return Field(fn, np.minimum(a, b) - m, np.maximum(a, b) + m)
def rod_(a, b, ra, rb=None, r=0.004, sides=0):
    """A round (or `sides`-sided) bar with flat ends."""
    a, b = np.array(a, float), np.array(b, float); d = unit_(b - a); L = np.linalg.norm(b - a); rb = ra if rb is None else rb
    u = unit_(np.cross(d, (0, 1, 0) if abs(d[1]) < 0.9 else (0, 0, 1))); v_ = np.cross(d, u)
    def fn(P):
        v = P - a; z = v @ d; x, y = v @ u, v @ v_
        q = np.hypot(x, y) if not sides else np.max([x * math.cos(2 * math.pi * i / sides) + y * math.sin(2 * math.pi * i / sides) for i in range(sides)], axis=0)
        return smax(q - (ra + (rb - ra) * np.clip(z / L, 0, 1)), np.maximum(-z, z - L), r)
    m = max(ra, rb) * (1.2 if sides else 1) + 0.002
    return Field(fn, np.minimum(a, b) - m, np.maximum(a, b) + m)
def band(f, g, a=-0.004, b=0.010):
    """A strap round a form where g(P) < 0."""
    return where(shell(f, a, b), g, k=0.003)

def web(root, tips, t=0.0045, ray=0.0085, dip=0.28, sag=None):
    """A fin or a wing's skin: rays from a root (one point, or one per ray) to the tips, skin between them scooped at its edge."""
    tips = [np.array(q, float) for q in tips]; roots = [np.array(q, float) for q in root] if np.ndim(root) == 2 else [np.array(root, float)] * len(tips)
    out = []
    for i in range(len(tips) - 1):
        a, b, r0, r1 = tips[i], tips[i + 1], roots[i], roots[i + 1]
        o = (r0 + r1) / 2; n = np.cross(a - r0, b - r1); n = n / max(np.linalg.norm(n), 1e-9); u = unit_(a + b - r0 - r1); v = np.cross(n, u)
        m = (a + b) / 2 + (o - (a + b) / 2) * dip
        P = [r0, a, a + (m - a) * 0.55 + (a - o) * -0.02, m, b + (m - b) * 0.55, b] + ([r1] if np.linalg.norm(r1 - r0) > 1e-6 else [])
        poly = [((q - o) @ u, (q - o) @ v) for q in P]
        out.append(plate(poly, o, u, v, t, t * 0.7))
    if ray: out += [cone(r0, a, ray, ray * 0.42) for r0, a in zip(roots, tips)]
    return U(*out, k=ray * 0.6 if ray else 0.0)
def saw(x): return np.mod(x, 1.0)
def scutes(f, axis, step, deep=0.005, mask=None):
    """Belly plates: each a little proud at one end, so it overlaps the next."""
    def g(P):
        d = deep * (saw(axis(P) / step) - 0.5) * 2 * (1 - np.clip((saw(axis(P) / step) - 0.86) / 0.14, 0, 1) * 1.6)
        return d * (mask(P) if mask else 1.0)
    return bent(f, g, deep * 2)
def studs(c, axis, R, n, r, phase=0.0, up=None):
    """Rivets round a band."""
    d = unit_(axis); u = unit_(np.cross(d, (0, 0, 1) if abs(d[2]) < 0.9 else (0, 1, 0))); v = np.cross(d, u)
    return U(*[ball(np.array(c, float) + (u * math.cos(a) + v * math.sin(a)) * R, r) for a in 2 * np.pi * (np.arange(n) + phase) / n])
def monster_fist(bone_name, char, k=1.0, turn=0.0, off=(0, 0, 0)):
    """A fist round what the hand's bone holds."""
    M = ref_of(char).bone_m(bone_name) @ Matrix.Rotation(math.radians(turn), 4, 'X')
    M = Matrix.Translation(Vector(off)) @ M
    return placed(fist_solid(), M, k)

def _plates(form, n, seed):
    """The middles of n plates scattered over a form, as directions, and the box they are stretched to."""
    g = np.random.RandomState(seed); lo, hi = np.array(form.lo), np.array(form.hi)
    i = np.arange(n) + 0.5; ph = np.arccos(1 - 2 * i / n); th = math.pi * (1 + 5 ** 0.5) * i
    D = np.stack([np.cos(th) * np.sin(ph), np.cos(ph), np.sin(th) * np.sin(ph)], 1) + g.normal(0, 0.5 / math.sqrt(n), (n, 3))
    return D / np.linalg.norm(D, axis=1)[:, None], (lo + hi) / 2, (hi - lo) / 2
def plates_gap(form, n, w, seed=0):
    """Cracks as in cooled lava: g(P) < 0 along the borders between n plates scattered over a form."""
    D, m, h = _plates(form, n, seed)
    def f(P):
        q = (np.atleast_2d(np.asarray(P, float)) - m) / h; q = q / np.maximum(np.linalg.norm(q, axis=1), 1e-6)[:, None]
        d = np.linalg.norm(q[:, None] - D[None], axis=2); s = np.argsort(d, axis=1)[:, :2]; r = np.arange(len(q)); a, b = d[r, s[:, 0]], d[r, s[:, 1]]
        u = D[s[:, 1]] - D[s[:, 0]]; L = np.maximum(np.linalg.norm(u, axis=1), 1e-6)
        return (b * b - a * a) / (2 * L) * np.linalg.norm(u / L[:, None] * h, axis=1) - w                    # how far to the border, less half its width
    return f
def plates_low(form, n, w, seed=0, cracks_=False, lift=0.004):
    """The same plates for weak devices, laid out corner by corner: (corners, triangles) of the plates, or of the seams between them."""
    import bmesh
    D, m, h = _plates(form, n, seed)
    def on(q, up=0.0):
        d = unit_(q) * h; u = unit_(d); p = np.array(touch(form, m + unit_(q) * h * 2.2, -u, 1.6, quiet=True)); return p + u * up
    bm = bmesh.new(); [bm.verts.new(d) for d in D]; bm.verts.index_update(); bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.triangulate(bm, faces=bm.faces); bm.normal_update(); bm.verts.index_update(); bm.faces.index_update()
    N = [unit_(f.normal) for f in bm.faces]; N = [c if c @ D[f.verts[0].index] > 0 else -c for c, f in zip(N, bm.faces)]
    V, T, at = [], [], {}
    def corner(f, s):
        if (f, s) not in at:
            u = D[s] - N[f]; k = min(0.45, 1.75 * w / max(np.linalg.norm(u * h), 1e-6)); at[f, s] = len(V); V.append(on(N[f] + u * k))
        return at[f, s]
    def tri(a, b, c):
        M = (V[a] + V[b] + V[c]) / 3 - m
        T.append((a, b, c) if np.cross(V[b] - V[a], V[c] - V[a]) @ (M / h ** 2) > 0 else (a, c, b))
    if cracks_:
        for f in bm.faces: tri(*[corner(f.index, v.index) for v in f.verts])
        for e in bm.edges:
            if len(e.link_faces) != 2: continue
            f, g = (x.index for x in e.link_faces); a, b = (v.index for v in e.verts); q = [corner(f, a), corner(g, a), corner(g, b), corner(f, b)]
            tri(q[0], q[1], q[2]); tri(q[0], q[2], q[3])
    else:
        for v in bm.verts:
            c = len(V); V.append(on(D[v.index], lift))
            for e in v.link_edges:
                if len(e.link_faces) == 2: a, b = (corner(x.index, v.index) for x in e.link_faces); tri(c, a, b)
    bm.free()
    return np.array(V), np.array(T)

def even(f):
    """A form alike on both sides: its right half (x > 0) on both. For a head whose eyes are mirrored."""
    hi = max(abs(float(f.lo[0])), abs(float(f.hi[0]))); return Field(lambda P: f(np.abs(P) * np.array([1.0, 0, 0]) + P * np.array([0, 1.0, 1.0])), (-hi, *f.lo[1:]), (hi, *f.hi[1:]))
