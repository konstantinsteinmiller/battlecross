"""Builds the game's own typeface, Battlecross (Regular + Bold).

Latin, Cyrillic and Greek (the other scripts: build_world.py).

Every letter is drawn here as strokes and curves with a weight parameter; no
outline comes from another font file. Run it from any folder:

    python -m venv .venv && .venv/Scripts/pip install fonttools skia-pathops
    .venv/Scripts/python tools/font/build.py [out-dir]

The default out-dir is src/assets/css/font. Regular serves weights up to 500, Bold the rest (fonts.sass).

Design units: baseline 0, capitals 700, x-height 534. SCALE maps them to the em.
"""
import math, os, sys, unicodedata
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
import pathops

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '../../src/assets/css/font')
UPM, CAP, XH, ASC, DESC = 2048, 700, 534, 752, -180
SCALE = 1.0 * UPM / 1000          # design units -> font units
ASCENT, DESCENT = 1921, -436      # line box in font units (same as the face it replaced: no layout shift)
VERSION = '2.000'
SOFT = {}                          # glyphs with their own rounding: name -> (outer, inner)


# ---------------------------------------------------------------- geometry
def _fix(p):
    """Overlap-free, outer contours one way, holes the other."""
    q = pathops.Path(p); q.simplify(fix_winding=True, keep_starting_points=False); return q

def svg(d):
    p = pathops.Path(); parse_path(d, p.getPen(glyphSet=None)); return _fix(p)

def U(*ps):
    r = pathops.Path()
    for p in ps:
        if p is not None: r = pathops.op(r, p, pathops.PathOp.UNION)
    return r

def SUB(a, *bs):
    for b in bs: a = pathops.op(a, b, pathops.PathOp.DIFFERENCE)
    return a

def T(p, a=1, b=0, c=0, d=1, e=0, f=0):
    r = pathops.Path(); p.draw(TransformPen(r.getPen(glyphSet=None), (a, b, c, d, e, f))); return _fix(r)

def _grow(p, r):
    """p made fatter by r all round, new corners round (r < 0: thinner)."""
    q = pathops.Path(p); q.stroke(abs(r)*2, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4); q.convertConicsToQuads(.2); q.simplify(fix_winding=True)
    return pathops.op(p, q, pathops.PathOp.UNION if r > 0 else pathops.PathOp.DIFFERENCE)

def soften(p, out=24, inn=10):
    """Rounds every corner: the outer ones by `out`, the inner ones by `inn`. Nothing on this face is sharp."""
    if out: p = _grow(_grow(p, -out), out)
    if inn: p = _grow(_grow(p, inn), -inn)
    return p

def mv(p, x=0, y=0): return T(p, e=x, f=y)
def rot180(p, w, h): return T(p, a=-1, d=-1, e=w, f=h)
def poly(*pts): return svg('M' + ' L'.join(f'{x:.2f},{y:.2f}' for x, y in pts) + 'Z')
def rect(x0, y0, x1, y1): return poly((x0, y0), (x1, y0), (x1, y1), (x0, y1))

def ell(x0, y0, x1, y1, k=.59):
    cx, cy, rx, ry = (x0+x1)/2, (y0+y1)/2, (x1-x0)/2, (y1-y0)/2
    a, b = rx*k, ry*k
    return svg(f'M{x0},{cy} C{x0},{cy+b} {cx-a},{y1} {cx},{y1} C{cx+a},{y1} {x1},{cy+b} {x1},{cy}'
               f' C{x1},{cy-b} {cx+a},{y0} {cx},{y0} C{cx-a},{y0} {x0},{cy-b} {x0},{cy}Z')

def ring(x0, y0, x1, y1, v, h, k=.59): return SUB(ell(x0, y0, x1, y1, k), ell(x0+v, y0+h, x1-v, y1-h, k-.01))

def leg(a, b, bow=0):
    """A straight-cut stroke from row a=(xl, xr, y) to row b, its edges bowed sideways."""
    (al, ar, ay), (bl, br, by) = a, b; my = (ay+by)/2
    return svg(f'M{al},{ay} Q{(al+bl)/2+bow},{my} {bl},{by} L{br},{by} Q{(ar+br)/2+bow},{my} {ar},{ay}Z')

def stroke(nodes, cut0=None, cut1=None, k=.58, n=4):
    """A pen stroke through nodes (x, y, heading in degrees, width). cut0/cut1: angle of the end's edge."""
    L, R = [], []
    def d(p, a, s): r = math.radians(a); return (p[0]+math.cos(r)*s, p[1]+math.sin(r)*s)
    for i in range(len(nodes)-1):
        (x0, y0, a0, w0), (x1, y1, a1, w1) = nodes[i], nodes[i+1]
        dx, dy = x1-x0, y1-y0; dist = math.hypot(dx, dy)
        h0 = max(abs(dx*math.cos(math.radians(a0))+dy*math.sin(math.radians(a0)))*k, dist*.3)
        h1 = max(abs(dx*math.cos(math.radians(a1))+dy*math.sin(math.radians(a1)))*k, dist*.3)
        p0, p3 = (x0, y0), (x1, y1); p1, p2 = d(p0, a0, h0), d(p3, a1, -h1)
        def off(t, s):
            u = 1-t
            x = u**3*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t**3*p3[0]; y = u**3*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t**3*p3[1]
            ex = 3*u*u*(p1[0]-p0[0])+6*u*t*(p2[0]-p1[0])+3*t*t*(p3[0]-p2[0]); ey = 3*u*u*(p1[1]-p0[1])+6*u*t*(p2[1]-p1[1])+3*t*t*(p3[1]-p2[1])
            m = math.hypot(ex, ey) or 1; w = (w0+(w1-w0)*(t*t*(3-2*t)))/2*s
            return (x-ey/m*w, y+ex/m*w)
        def tan(t, s):
            a, b = off(max(0, t-1e-4), s), off(min(1, t+1e-4), s); m = math.hypot(b[0]-a[0], b[1]-a[1]) or 1
            return ((b[0]-a[0])/m, (b[1]-a[1])/m)
        for side, s in ((L, 1), (R, -1)):
            for j in range(n):
                a, b, ta, tb = off(j/n, s), off((j+1)/n, s), tan(j/n, s), tan((j+1)/n, s)
                ch = math.hypot(b[0]-a[0], b[1]-a[1])
                th = math.acos(max(-1, min(1, ta[0]*tb[0]+ta[1]*tb[1])))
                hl = ch/3 if th < 1e-3 else min(4/3*math.tan(th/4)*ch/(2*math.sin(th/2)), ch)
                side.append((a, (a[0]+ta[0]*hl, a[1]+ta[1]*hl), (b[0]-tb[0]*hl, b[1]-tb[1]*hl), b))
    def slide(cut, node, l, r):
        """Moves the two end points along the stroke so the end's edge has the angle `cut`."""
        a = math.radians(node[2]); t = (math.cos(a), math.sin(a)); c = math.radians(cut); q = (math.cos(c), math.sin(c))
        den = t[0]*q[1]-t[1]*q[0]
        def pr(p):
            wx, wy = node[0]-p[0], node[1]-p[1]; s = (wx*q[1]-wy*q[0])/den; return (p[0]+t[0]*s, p[1]+t[1]*s)
        return pr(l), pr(r)
    l0, r0, l1, r1 = L[0][0], R[0][0], L[-1][3], R[-1][3]
    if cut0 is not None: l0, r0 = slide(cut0, nodes[0], l0, r0)
    if cut1 is not None: l1, r1 = slide(cut1, nodes[-1], l1, r1)
    f = lambda p: f'{p[0]:.2f},{p[1]:.2f}'
    s = f'M{f(l0)} L{f(L[0][0])} ' + ' '.join(f'C{f(c[1])} {f(c[2])} {f(c[3])}' for c in L) + f' L{f(l1)} L{f(r1)} L{f(R[-1][3])} '
    s += ' '.join(f'C{f(c[2])} {f(c[1])} {f(c[0])}' for c in reversed(R)) + f' L{f(r0)}Z'
    return svg(s)


# ---------------------------------------------------------------- letters
class Face:
    """One weight. V: upright stems, H: level strokes, G: how much wider letters get."""
    def __init__(self, name, weight, V, H, G, sb, sr):
        self.name, self.weight, self.V, self.H, self.G, self.sb, self.sr = name, weight, V, H, G, sb, sr
        self.g = {}       # name -> (path, advance)
        self.box = {}
        self.cmap = {}
        self.comp = {}    # name -> ([(base, dx, dy)], advance)
        self.draw()

    # -- parts
    def asc(s, x, y0=0, y1=ASC, w=None):
        """A tall stem: its top is cut on a slant and flares."""
        w = w or s.V
        return svg(f'M{x+2},{y0} C{x+3},{y0+(y1-y0)*.45} {x-1},{y0+(y1-y0)*.75} {x-9},{y1-36} L{x+w+12},{y1}'
                   f' C{x+w+2},{y0+(y1-y0)*.72} {x+w-6},{y0+(y1-y0)*.42} {x+w-s.V*.12},{y0}Z')

    def xs(s, x, y0=0, y1=XH, w=None):
        """A short stem: level top, a small spur to the left."""
        w = w or s.V
        return svg(f'M{x+4},{y0} C{x+4},{y0+(y1-y0)*.5} {x},{y0+(y1-y0)*.75} {x-8},{y1-3} L{x+w+3},{y1}'
                   f' C{x+w+1},{y0+(y1-y0)*.72} {x+w-(5 if y0 == 0 else 0)},{y0+(y1-y0)*.4} {x+w-s.V*(.10 if y0 == 0 and y1 == XH else 0)},{y0}Z')

    def cs(s, x, y0=0, y1=CAP, w=None):
        w = w or s.V
        return svg(f'M{x+4},{y0} C{x+4},{y0+(y1-y0)*.5} {x},{y0+(y1-y0)*.75} {x-4},{y1} L{x+w+4},{y1}'
                   f' C{x+w},{y0+(y1-y0)*.72} {x+w-6},{y0+(y1-y0)*.42} {x+w-s.V*.11},{y0}Z')

    def arch(s, x, xr, inner=False):
        """The shoulder and right leg of n, m, h. x: the left stem's left edge, xr: the leg's left edge."""
        V, H = s.V, s.H; top = XH+9; r = xr+V; ix = x+V-8; span = xr-ix
        foot = f'C{r},{XH*.4} {r+3},{XH*.2} {r+9},0 L{xr+20},0 C{xr+12},{XH*.2} {xr+2},{XH*.38} {xr},{XH*.55}'
        go = (f'M{ix-30},{XH-120} C{ix+4},{XH-40} {ix+span*.22},{top} {ix+span*.62},{top}' if inner else f'M{ix-30},{XH-22} C{ix+span*.15},{XH-6} {ix+span*.3},{top} {ix+span*.62},{top}')
        return svg(go +
                   f' C{r-V*.32},{top} {r},{top-78} {r},{XH*.58} {foot}'
                   f' C{xr},{top-H-38} {xr-span*.2},{top-H} {xr-span*.44},{top-H} C{ix+span*.3},{top-H} {ix+span*.1},{top-H-14} {ix-8},{top-H-52}Z')

    def kick(s, x, xr):
        """The arch of h: its leg swings in under itself and ends a little below the line."""
        V, H = s.V, s.H; top = XH+9; r = xr+V; ix = x+V-8; span = xr-ix
        return svg(f'M{ix-30},{XH-22} C{ix+span*.15},{XH-6} {ix+span*.3},{top} {ix+span*.62},{top} C{r-V*.32},{top} {r+2},{top-78} {r+2},{XH*.56}'
                   f' C{r+2},{XH*.30} {r-8},{XH*.10} {r-44},-34 L{xr+2},-50 C{xr+16},{XH*.10} {xr+4},{XH*.36} {xr},{XH*.55}'
                   f' C{xr},{top-H-38} {xr-span*.2},{top-H} {xr-span*.44},{top-H} C{ix+span*.3},{top-H} {ix+span*.1},{top-H-14} {ix-8},{top-H-52}Z')

    def bowl_l(s, w, y0=-10, y1=XH+8, notch=True):
        """The round left part of a, d, q, g; its right side meets a stem whose right edge is w."""
        V, H = s.V, s.H; r = w-V*.55; c = w*.52; m = (y0+y1)/2-4
        end = f'C{c+w*.14},{y0} {r-10},{y0+22} {r+10},{y0+72}' if notch else f'L{r},{y0} L{r},{y0+72}'
        out = svg(f'M{r},{XH} C{r-40},{XH+1} {c+60},{y1} {c+10},{y1} C{c-w*.32},{y1} 0,{m+(y1-m)*.62} 0,{m}'
                  f' C0,{m-(m-y0)*.62} {c-w*.28},{y0} {c-6},{y0} {end}Z')
        i, j = w-V+4, V*.98; ic = j+(i-j)*.6; a, b = y0+H, y1-H
        inn = svg(f'M{i},{b-4} C{i-20},{b} {ic+20},{b} {ic+6},{b} C{j+(i-j)*.18},{b} {j},{m+(b-m)*.55} {j},{m}'
                  f' C{j},{m-(m-a)*.6} {j+(i-j)*.22},{a} {ic-8},{a} C{ic+(i-ic)*.5},{a} {i-6},{a+14} {i},{a+34}Z')
        return out, inn

    def bowl_r(s, w, y0=-8, y1=XH+9, foot=True):
        """The round right part of b and p, from a stem whose left edge is 0."""
        V, H = s.V, s.H; c = w*.5; m = (y0+y1)/2+20
        lo = f'C{c-60},{y0} 70,{y0} 58,{y0+4} C20,{y0+12} 2,{y0+34} 2,{y0+70}' if foot else f'C{c-50},{y0} {V},{y0} {V*.5},{y0+16}'
        out = svg(f'M{V*.5},{y1-26} C{V+30},{y1-8} {c-50},{y1} {c},{y1} C{c+w*.33},{y1} {w},{m+(y1-m)*.62} {w},{m}'
                  f' C{w},{m-(m-y0)*.62} {c+w*.26},{y0} {c-20},{y0} {lo}Z')
        i, j = V-3, w-V; ic = i+(j-i)*.4; a, b = y0+H, y1-H
        inn = svg(f'M{i},{b-22} C{i+20},{b-4} {ic-20},{b} {ic+4},{b} C{i+(j-i)*.84},{b} {j},{m+(b-m)*.6} {j},{m}'
                  f' C{j},{m-(m-a)*.58} {i+(j-i)*.74},{a} {ic-4},{a} C{ic-16},{a} {i+10},{a} {i},{a+8}Z')
        return out, inn

    def caps_bowl(s, w, y0, y1, x=0):
        """A D-shaped bowl on a stem at x (B, D, P, R): square to the left, round to the right."""
        V, H = s.V, s.H; h = y1-y0; r = min(w*.62, h*.62); m = (y0+y1)/2+h*.035; c = w-r; k = .42
        out = svg(f'M{x+V*.5},{y0} L{x+c},{y0} C{x+c+r*(1-k)},{y0} {x+w},{m-(m-y0)*.58} {x+w},{m} C{x+w},{m+(y1-m)*.62} {x+c+r*(1-k)},{y1} {x+c},{y1} L{x+V*.5},{y1}Z')
        j = w-V*1.02; a, b = y0+H, y1-H; r2 = max(min((j-V)*.8, r), 10); c2 = j-r2; q = (b-a)/2; qa, qb = m-a, b-m
        inn = svg(f'M{x+V-2},{a} L{x+c2},{a} C{x+c2+r2*.6},{a} {x+j},{m-qa*.56} {x+j},{m} C{x+j},{m+qb*.6} {x+c2+r2*.6},{b} {x+c2},{b} L{x+V-2},{b}Z')
        return SUB(out, inn)

    def dot(s, x, y, w=None, h=None):
        w = w or s.V*1.3; h = h or s.V*1.24
        return poly((x+3, y), (x+w-3, y), (x+w, y+h), (x, y+h-3))

    def petal(s, x, foot, k=1.0, flip=False):
        """The dot of i, j and the two over ä, ö, ü: a petal flicked up to the right, over a stem whose middle is x."""
        W, h = (62+s.V*1.06)*k, (92+s.V*.62)*k; f = -1 if flip else 1
        P = lambda a, b: f'{x+a*W*f:.2f},{foot+b*h:.2f}'
        return svg(f'M{P(-.50, .74)} Q{P(.02, .86)} {P(.60, 1.02)} C{P(.58, .52)} {P(.26, .0)} {P(-.06, 0)} C{P(-.32, 0)} {P(-.48, .32)} {P(-.50, .74)}Z')

    def nick(s, x):
        """The small cut at the line where the bowl of a, u runs into the stem (its left edge at x)."""
        return svg(f'M{x-20},-30 L{x+34},-30 C{x+26},0 {x+18},24 {x+12},{34+s.V*.12} C{x+4},22 {x-8},4 {x-20},-2Z')

    # -- registry
    def add(s, ch, path, l=None, r=None, w=None, adv=None, name=None):
        """ch: the character; l/r: side bearings; w: ink width used for the advance; adv: fixed advance (ink centred)."""
        name = name or (GN.get(ch) or (ch if ch.isascii() and ch.isalpha() else f'uni{ord(ch):04X}'))
        l = s.sb if l is None else l; r = s.sb if r is None else r
        if path is None: s.g[name] = (None, adv)
        else:
            x0, y0, x1, y1 = path.bounds
            if adv: path = mv(path, (adv-(x1-x0))/2-x0)
            else:
                w = w if w is not None else x1; adv = l+w+r; path = mv(path, l)
            s.g[name] = (path, adv); s.box[name] = path.bounds
        if ch: s.cmap[ord(ch)] = name
        return name

    def draw(s):
        V, H, G, sb, sr = s.V, s.H, s.G, s.sb, s.sr
        B = V-138                                   # how much heavier than Regular
        L_ = lambda ch, p, l=None, r=None, w=None, **k: s.add(ch, p, l, r, w, **k)
        S = stroke; dv = V*.97                      # thickness of diagonals, measured level
        sv = V*.92-B*.34                            # upright strokes inside tight curves: thinner, or the inside kinks
        clip = lambda p, y=0: SUB(p, rect(-300, -900, 2000, y))

        # ---- lower case
        w = 492+G
        L_('n', U(s.xs(0), s.arch(0, w-V)), sb, sb-4, w)
        L_('h', U(s.asc(0), s.kick(0, w-V)), sb, sb-4, w)
        wm = 796+G*1.5; mid = (wm-V)/2
        L_('m', U(s.xs(0), s.arch(0, mid), s.arch(mid, wm-V, inner=True)), sb, sb-4, wm)
        L_('u', SUB(U(rot180(s.arch(0, w-V), w, XH), s.xs(w-V, w=V)), s.nick(w-V)), sb-4, sb, w)
        L_('r', U(s.xs(0), S([(V-H*.62, 330, 74, H*.8), (V+84, XH-H*.5-14, 17, H*.98), (V+196+G*.4, XH-H*.5+20, 14, H*1.08)], cut1=80)), sb, 2, V+192+G*.4)
        idot = s.xs(0); L_('ı', idot, sb, sb, V); L_('i', U(idot, s.petal(V/2, XH+58)), sb+4, sb+4, V)
        L_('l', s.asc(0), sb+2, sb, V)
        jb = U(s.xs(0, 150), S([(V/2+2, 152, -90, V-4), (V/2, -20, -92, V-8), (V*.1-60, -138, 190, H*.86), (-V*.55-40, -134, 172, H*.82)], cut1=80))
        L_('ȷ', jb, sb, sb, V); L_('j', U(jb, s.petal(V/2, XH+58)), sb, sb, V)
        a, c = s.bowl_l(w); st = s.xs(w-V)
        L_('a', SUB(U(a, st), c, s.nick(w-V)), sr, sb, w)
        L_('q', SUB(U(a, s.xs(w-V, DESC)), c), sr, sb, w)
        hook = S([(w-V/2+2, 152, -90, V-4), (w-V/2+1.5, 0, -91, V-4), (w*.47, -140, 181, H*.86), (w*.13, -130, 170, H*.84)], cut1=78)
        L_('g', SUB(U(a, s.xs(w-V, 150), hook), c), sr, sb-4, w)
        wd = 506+G; a, c = s.bowl_l(wd, notch=False)
        dst = svg(f'M{wd-V+4},-10 L{wd-V+4},300 C{wd-V+4},420 {wd-V+2},560 {wd-V-6},{ASC-18} L{wd+12},{ASC} C{wd+3},560 {wd},340 {wd-2},62 C{wd-10},30 {wd-44},0 {wd-96},-10Z')
        L_('d', SUB(U(a, dst), c), sr, sb, wd)
        wb = 512+G; a, c = s.bowl_r(wb); L_('b', SUB(U(a, s.asc(0, 60)), c), sb, sr, wb)
        a, c = s.bowl_r(wb, foot=False); L_('p', SUB(U(a, s.xs(0, DESC)), c), sb, sr, wb)
        wo = 528+G; L_('o', ring(0, -11, wo, XH+11, V*1.02, H), sr, sr, wo)
        wc = 452+G; c_ = [(wc-H*.05, XH-H/2-6, 172, H), (wc*.60, XH+9-H/2, 180, H), (V/2, XH/2, -90, V*1.02), (wc*.60, -9+H/2, 0, H), (wc, H/2+1, 5, H)]
        L_('c', S(c_, cut0=82, cut1=98), sr, 8, wc)
        we = 500+G
        def eee(w, h, by, bh, t=H):
            """e; the capital schwa is the same shape at capital height, turned round."""
            l, r_ = by-9, by+11; sl = math.degrees(math.atan2(20, w-V*.94)); x = w-V*.44
            eye = S([(x, r_-bh/2, 90, V*.88), (x, by+(h-by)*.27, 90, V*.88), (w*.51, h+11-t/2, 180, t), (V/2, h/2, -90, V*1.02), (w*.60, -9+t/2, 0, t), (w*.93, t/2+3, 7, t)], cut0=sl, cut1=98)
            return U(eye, leg_h(V*.5, l, x, r_, bh))
        L_('e', eee(we, XH, 210, H*.82), sr, sr-4, we)
        ws = 412+G*.9
        L_('s', S([(ws*.93, XH-H/2-6, 172, H), (ws*.56, XH+9-H/2, 181, H), (sv*.5, XH*.722, -90, sv), (ws*.5, XH*.5, -26, V*.9), (ws-sv*.5, XH*.268, -90, sv), (ws*.44, -8+H/2, 180, H), (0, H/2-4, 178, H)], cut0=80, cut1=84), sr+4, sr, ws)
        yk = V*.5+108                                # where a Greek stem starts to curve into its foot
        wt = V+196+G*.3; tx = 90+G*.1; tb = XH-H*.92   # a plain cross: no foot
        tst = svg(f'M{tx+5},0 C{tx+4},300 {tx+1},520 {tx-7},{CAP-34} L{tx+V+9},{CAP-6} C{tx+V+1},520 {tx+V-3},300 {tx+V-6},0Z')
        L_('t', U(tst, poly((-4, tb-4), (wt-4, tb+2), (wt+4, XH+2), (16, XH-3))), 4, 2, wt)
        fx = 72
        L_('f', U(S([(fx+V/2, 0, 90, V-6), (fx+V/2, 470, 90, V-4), (fx+V+70+G*.4, ASC-H/2+4, 4, H), (fx+V+150+G*.5, ASC-H/2+1, -6, H)], cut0=0, cut1=78), poly((0, XH-H-2), (fx+V+118, XH-H+2), (fx+V+121, XH), (4, XH-4))), 4, -14, fx+V+140+G*.5)
        wk = 486+G; L_('k', U(s.asc(0), leg_s([(V-20, 226), (wk-dv*1.16, XH), (wk+8, XH), (V+48, 196+B*.2), (V-20, 140)]),
            svg(f'M{V-10},{212} L{V+76},{300} C{wk-V*.92},{284} {wk-V*.3},{130} {wk+6},0 L{wk-V*1.08},0 C{wk-V*1.3},{110} {V+70},{190} {V-10},{206}Z')), sb, 0, wk)
        wv = 520+G; f = 70+B*.42
        vl = leg((0, dv*1.07, XH), (wv/2-f, wv/2+f*.55, 0), -26); vr = leg((wv-dv*1.03, wv+6, XH), (wv/2-f*.55, wv/2+f, 0), 24)
        L_('v', U(vl, vr), 2, 2, wv)
        yj = wv*.40; yt = wv*.15
        L_('y', U(leg((0, dv*1.07, XH), (yj-20, yj+dv*.42, 40), -58), leg((wv-dv*1.02, wv+5, XH), (yt, yt+dv*.92, DESC+8), 34)), 2, 2, wv)
        ww = 790+G*1.6; q = ww*.3; f = 66+B*.42; m0, m1 = ww*.5-dv*.52, ww*.5+dv*.5
        L_('w', U(leg((0, dv*1.05, XH), (q-f, q+f*.5, 0), -26), leg((m0, m1, XH), (q-f*.55, q+f, 0), 2), leg((m0, m1, XH), (ww-q-f, ww-q+f*.55, 0), -2), leg((ww-dv, ww+6, XH), (ww-q-f*.5, ww-q+f, 0), 26)), 2, 2, ww)
        wx = 502+G; e = dv*1.14; L_('x', U(leg((4, 4+e, XH), (wx-e, wx, 0)), leg((wx-e-2, wx-2, XH), (0, e, 0))), 4, 4, wx)
        wz = 446+G; L_('z', U(rect(18, XH-H, wz-6, XH), rect(0, 0, wz, H), leg((wz-6-dv*1.3, wz-6, XH-H*.7), (0, dv*1.35, H*.7))), sr, sr, wz)

        # ---- capitals
        wA = 610+G; ap = 104+B*.35; hw = dv*1.02; cx = wA/2
        L_('A', U(leg((0, hw, 0), (cx-ap, cx+ap*.3, CAP), 6), leg((wA-hw, wA, 0), (cx-ap*.3, cx+ap, CAP), -6), rect(cx-150, 178, cx+150, 178+H*.92)), 0, 0, wA)
        wB = 520+G
        L_('B', U(s.caps_bowl(wB, 0, 382+H*.1), s.caps_bowl(wB-26, 382-H*.9+4, CAP), s.cs(0)), sb+6, sr, wB)
        wC = 556+G; c_ = [(wC-10, CAP-H/2-18, 164, H), (wC*.60, CAP+9-H/2, 180, H*1.02), (V/2, CAP/2, -90, V*1.05), (wC*.60, -9+H/2, 0, H*1.02), (wC, H/2+8, 10, H)]
        L_('C', S(c_, cut0=78, cut1=100), sr+6, 8, wC)
        wD = 592+G; tl = svg(f'M-20,{CAP-46} C-14,{CAP-18} 8,{CAP+2} 40,{CAP+2} L-20,{CAP+20}Z')
        L_('D', SUB(U(s.caps_bowl(wD, 0, CAP), s.cs(0)), tl, svg('M-20,-20 L60,-20 L60,0 C26,2 4,18 4,46 L-20,46Z')), sb+6, sr+4, wD)
        wE = 460+G*.8
        E0 = U(s.cs(0), rect(V*.5, CAP-H, wE-8, CAP)); E1 = rect(V*.5, 322, wE-46, 322+H*.94)
        L_('E', SUB(U(E0, E1, rect(V*.5, 0, wE, H)), tl), sb+6, 18, wE)
        wF = 436+G*.8; L_('F', SUB(U(s.cs(0), rect(V*.5, CAP-H, wF, CAP), rect(V*.5, 290, wF-44, 290+H*.94)), tl), sb+6, 4, wF)
        wG = 594+G
        L_('G', U(S([(wG-34, CAP-H/2-22, 163, H), (wG*.56, CAP+9-H/2, 180, H*1.02), (V/2, CAP/2, -90, V*1.05), (wG*.56, -9+H/2, 0, H*1.02), (wG, H*.5+34, 20, H)], cut0=78, cut1=90), rect(wG-V, 40, wG, 356), rect(wG-V-86, 356-H*.94, wG, 356)), sr+6, sb, wG)
        wH = 588+G; L_('H', U(s.cs(0), s.cs(wH-V), rect(V*.5, 306, wH-V*.5, 306+H)), sb+6, sb+6, wH)
        wi = V*1.16; I = svg(f'M6,0 C8,330 2,560 -10,{CAP+2} L{wi+14},{CAP+22} C{wi+2},560 {wi-4},330 {wi-3},0Z'); L_('I', I, sb+4, sb+4, wi)
        wJ = 356+G; L_('J', S([(wJ-V/2, CAP, -90, V+4), (wJ-V/2, 230, -90, V), (wJ*.38, -9+H/2, 180, H*1.02), (0, H/2+18, 164, H)], cut0=0, cut1=78), 10, sb+4, wJ)
        wK = 570+G; L_('K', U(s.cs(0), leg_s([(V-20, 292), (wK-dv*1.3, CAP), (wK+2, CAP), (V+66, 262), (V-20, 180)]),
            svg(f'M{V-10},280 L{V+96},376 C{wK-V*1.0},370 {wK-V*.34},176 {wK+10},0 L{wK-V*1.16},0 C{wK-V*1.4},150 {V+76},262 {V-10},284Z')), sb+6, 0, wK)
        wL = 430+G*.8; L_('L', SUB(U(s.cs(0), rect(V*.5, 0, wL, H)), svg('M-20,-20 L50,-20 L50,0 C22,2 4,14 4,38 L-20,38Z')), sb+6, 8, wL)
        wM = 752+G*1.5; mv_ = wM/2
        L_('M', U(leg((12, 12+dv*.98, 0), (36, 36+dv*.95, CAP), 0), leg((wM-12-dv*.98, wM-12, 0), (wM-36-dv*.95, wM-36, CAP), 0),
            leg((36, 36+dv*1.02, CAP), (mv_-dv*.56, mv_+dv*.3, 130), 0), leg((wM-36-dv*1.02, wM-36, CAP), (mv_-dv*.3, mv_+dv*.56, 130), 0)), sb-8, sb-8, wM)
        wN = 606+G; n1 = svg(f'M{wN-V*.94},0 L{wN-V*.98},{CAP-14} L{wN+8},{CAP+2} C{wN},560 {wN-2},330 {wN-2},0Z')
        L_('N', U(s.cs(0, w=V*.94), n1, poly((0, CAP), (dv*1.22, CAP), (wN-4, 0), (wN-dv*1.22, 0))), sb+6, sb+6, wN)
        wO = 648+G; O = ring(0, -11, wO, CAP+11, V*1.05, H*1.03); L_('O', O, sr+6, sr+6, wO)
        L_('Q', U(O, poly((wO*.47, 128), (wO*.47+dv*1.25, 176), (wO+40, -52), (wO+40-dv*1.32, -66))), sr+6, sr-4, wO)
        wP = 506+G; L_('P', SUB(U(s.caps_bowl(wP, 238, CAP), s.cs(0)), tl), sb+6, sr-4, wP)
        wR = 520+G; L_('R', SUB(U(s.caps_bowl(wR-8, 262, CAP), s.cs(0), svg(f'M{V+20},300 L{V+150},340 C{wR-V*.72},240 {wR-V*.2},130 {wR+30},0 L{wR+30-V*1.14},0 C{wR-V*1.2},130 {V+110},236 {V+20},286Z')), tl), sb+6, 0, wR+26)
        wS = 482+G; Sv = V-B*.3
        L_('S', S([(wS*.94, CAP-H/2-14, 166, H), (wS*.55, CAP+9-H/2, 181, H), (Sv*.5, CAP*.733, -90, Sv), (wS*.5, CAP*.502, -30, V*.95), (wS-Sv*.5, CAP*.264, -90, Sv), (wS*.44, -9+H/2, 180, H), (0, H/2+8, 170, H)], cut0=78, cut1=82), sr+4, sr+2, wS)
        wT = 540+G*.8; L_('T', U(poly((0, CAP-H), (wT, CAP-H), (wT+4, CAP), (-2, CAP-2)), svg(f'M{(wT-V)/2+2},0 C{(wT-V)/2+2},400 {(wT-V)/2-2},560 {(wT-V)/2-2},{CAP-20} L{(wT+V)/2+2},{CAP-20} C{(wT+V)/2+2},560 {(wT+V)/2-2},400 {(wT+V)/2-2},0Z')), 2, 2, wT)
        wU = 572+G; ut = lambda x: svg(f'M{x},{CAP*.36} C{x},520 {x-2},600 {x-6},{CAP-8} L{x+V+6},{CAP+2} C{x+V+2},600 {x+V},520 {x+V},{CAP*.36}Z')
        L_('U', U(S([(V/2, CAP*.4, -90, V), (wU/2, -10+H/2, 0, H*1.04), (wU-V/2, CAP*.4, 90, V)], k=.66), ut(0), ut(wU-V)), sb, sb, wU)
        wV = 596+G; f = 76+B*.42; V_ = U(leg((0, dv*1.08, CAP), (wV/2-f, wV/2+f*.5, 0), -8), leg((wV-dv*1.06, wV+4, CAP), (wV/2-f*.5, wV/2+f, 0), 8)); L_('V', V_, 0, 0, wV)
        wW = 866+G*1.6; q = wW*.285; f = 72+B*.42; m0, m1 = wW*.5-dv*.52, wW*.5+dv*.52; mt = CAP*.915
        L_('W', U(leg((0, dv*1.06, CAP), (q-f, q+f*.5, 0), -8), leg((m0, m1, mt), (q-f*.5, q+f, 0), 0), leg((m0, m1, mt), (wW-q-f, wW-q+f*.5, 0), 0), svg(f'M{wW-dv*1.06},{CAP-16} L{wW+4},{CAP+4} Q{(wW+4+wW-q+f)/2+16},{CAP/2} {wW-q+f},0 L{wW-q-f*.5},0 Q{(wW-dv*1.06+wW-q-f*.5)/2+14},{CAP/2} {wW-dv*1.06},{CAP-16}Z')), 0, 0, wW)
        wX = 580+G; e = dv*1.2; L_('X', U(leg((6, 6+e, CAP), (wX-e, wX, 0)), leg((wX-e-4, wX-4, CAP), (0, e, 0))), 2, 2, wX)
        wY = 566+G; c = wY/2; L_('Y', U(leg((0, dv*1.14, CAP), (c-V*.5, c+V*.42, 250), -4), leg((wY-dv*1.12, wY+2, CAP), (c-V*.42, c+V*.5, 250), 4), rect(c-V*.5+1, 0, c+V*.5-1, 290)), 0, 0, wY)
        wZ = 520+G; L_('Z', U(rect(20, CAP-H, wZ-6, CAP), rect(0, 0, wZ, H), leg((wZ-6-dv*1.34, wZ-6, CAP-H*.7), (0, dv*1.36, H*.7))), sr, sr, wZ)

        # ---- figures: one width, so counters never jitter
        N = 552+G*.7; wn = 474+G*.7; figs = {}
        figs['0'] = ring(0, -10, wn+6, CAP+10, V, H, .6)
        figs['1'] = U(s.cs(170, w=V), leg_s([(168, 700), (180+V*.6, 700), (180+V*.4, 700-H*1.35), (20, 545-H*.35), (20, 545+H*.42)]))
        b2 = wn-20
        figs['2'] = U(SUB(clip(S([(18, CAP-H*.5-46, 34, H), (b2*.46, CAP+9-H/2, 0, H), (b2-sv*.5-2, CAP*.71, -90, sv), (V*.40, H*.35, -137, V*.95)], cut0=100, k=.55), 10), rect(-300, -10, 0, 300)), rect(0, 0, b2+6, H))
        b3 = wn-30
        figs['3'] = U(S([(14, CAP-H/2-20, 18, H), (b3*.46, CAP+9-H/2, 0, H), (b3-V*.56, CAP*.745, -90, sv), (b3*.42, 366, 180, H*.9)], cut0=98), S([(b3*.30, 368, 0, H*.9), (b3*.46, 368, 0, H*.9), (b3-V*.5, 198, -90, V), (b3*.42, -9+H/2, 180, H), (0, H/2+12, 168, H)], cut1=80))
        b4 = wn+16; x4 = b4-V-72
        figs['4'] = U(rect(0, 150, b4, 150+H), poly((0, 150+H*.6), (0, 150+H), (x4-V*.36, CAP), (x4+V*.5, CAP), (dv*1.12, 150+H*.8)), s.cs(x4, w=V))
        b5 = wn-24
        y5 = 440-H*.45; figs['5'] = U(rect(48, CAP-H, b5-14, CAP), poly((48, CAP), (48+V*.9, CAP), (38+V*.9, y5), (36, y5-H*.3), (36, y5-20)), S([(36, y5-20, 12, H*.9), (b5*.46, y5, 0, H*.98), (b5-V*.5, 212, -90, V), (b5*.42, -9+H/2, 180, H), (0, H/2+10, 170, H)], cut0=90, cut1=80))
        b6 = wn-4
        s6 = U(ring(0, -10, b6, 436, V, H), S([(V/2, 213, 90, V), (b6*.84, CAP-H*.5-4, 24, H*1.02)], cut1=104, k=.66))
        figs['6'] = s6; figs['9'] = rot180(s6, b6, CAP)
        b7 = wn-34; figs['7'] = U(rect(0, CAP-H, b7, CAP), leg((b7-dv*1.12, b7, CAP-H*.6), (92, 92+dv*1.12, 0), -22))
        figs['8'] = U(ring(0, -10, wn, 392, V, H*.98), ring(24, 392-H*.86, wn-24, CAP+10, V*.94, H*.94))
        for ch, p in figs.items(): L_(ch, p, adv=N)

        # ---- punctuation
        dw, dh = V*1.32, V*1.26; dt = s.dot(0, 0, dw, dh)
        com = poly((28, 142+B), (28+dw*.98, 160+B), (28+dw*.42, -146), (-28, -146))
        sd = s.dot(0, 0, V*1.22, V*1.04); hi = XH-V*1.04
        L_('.', dt, sb-8, sb-8, dw); L_(',', com, sb-14, sb-18, dw+24)
        L_('…', U(dt, mv(dt, dw+76), mv(dt, 2*dw+152)), sb-8, sb-8, 3*dw+152)
        L_(':', U(sd, mv(sd, 0, hi)), sb-2, sb-2, V*1.22); L_(';', U(mv(com, 6), mv(sd, 24, hi)), sb-8, sb-14, dw+24)
        L_('·', mv(dt, 0, 230), sb-10, sb-10, dw); L_('•', ell(0, 150, 220+B, 370+B, .56), sb, sb, 220+B)
        ex = lambda: svg(f'M{dw*.5-V*.44},{236} C{dw*.5-V*.5},430 {dw*.5-V*.62},600 {-6},{CAP+4} L{dw+14},{CAP+22} C{dw*.5+V*.66},600 {dw*.5+V*.52},430 {dw*.5+V*.46},236Z')
        sq = lambda x: s.dot(x-V*.6, 0, V*1.2, V*1.02); exc = U(ex(), sq(dw*.5)); L_('!', exc, sb-2, sb-2, dw); L_('¡', rot180(exc, dw, XH), sb-2, sb-2, dw)
        wq = 398+G; qx = wq*.36
        qm = U(S([(0, CAP-H*.5-22, 22, H), (wq*.42, CAP+16-H/2, 0, H), (wq-sv*.5, CAP*.765, -90, sv), (wq*.50, 232, -114, V*.84)], cut0=98, cut1=4, k=.6), sq(wq*.44))
        L_('?', qm, sr, sr, wq); L_('¿', rot180(qm, wq, XH), sr, sr, wq)
        tick = lambda x: svg(f'M{x-6},{ASC-20} L{x+V*.98},{ASC} L{x+V*.72},{ASC-240} L{x+V*.2},{ASC-240}Z')
        L_("'", tick(0), sb-4, sb-4, V); L_('"', U(tick(0), tick(V+66)), sb-4, sb-4, 2*V+66)
        qr = poly((26, ASC-22), (26+V*1.02, ASC), (V*.52, ASC-248), (-14, ASC-248)); ql = rot180(qr, V*1.1, 2*ASC-248)
        qg = V*1.1+46; low = lambda p: mv(p, 0, -ASC+V*.95)
        L_('’', qr, sb-22, sb-26, V*1.1); L_('‘', ql, sb-22, sb-26, V*1.1); L_('‚', low(qr), sb-14, sb-22, V*1.1)
        L_('”', U(qr, mv(qr, qg)), sb-22, sb-26, V*1.1+qg); L_('“', U(ql, mv(ql, qg)), sb-22, sb-26, V*1.1+qg); L_('„', low(U(qr, mv(qr, qg))), sb-14, sb-22, V*1.1+qg)
        L_('ʼ', qr, sb-22, sb-26, V*1.1); L_('ʻ', ql, sb-22, sb-26, V*1.1)
        hy = 276
        for ch, wd_ in (('-', 326), ('\u2010', 326), ('\u2011', 326), ('–', 460), ('—', 780)): L_(ch, rect(0, hy-H*.58, wd_, hy+H*.58), sr, sr, wd_)
        L_('─', rect(0, hy-H*.4, 1000, hy+H*.4), 0, 0, 1000); L_('_', rect(0, -130-H*.6, 500, -130), 0, 0, 500)
        def gil(x): t = H*.98; return leg_s([(x+0, 262), (x+150, 440), (x+150+t*1.2, 440), (x+t*1.25, 262), (x+150+t*1.2, 84), (x+150, 84)])
        gw = 150+H*1.2; gs = gw*.86
        L_('‹', gil(0), sr, sr+6, gw); L_('«', U(gil(0), gil_(gil, gs)), sr, sr+6, gw+gs)
        fl = lambda p, w_: T(p, a=-1, e=w_)
        L_('›', fl(gil(0), gw), sr+6, sr, gw); L_('»', fl(U(gil(0), gil(gs)), gw+gs), sr+6, sr, gw+gs)
        py = 298; pv = V*.92; par = svg(f'M{236-H*1.05},{ASC+20} C{44},{ASC-120} 0,{py+190} 0,{py} C0,{py-190} {44},{-24-20} {236-H*1.05},{-170} L236,{-150} C{pv+46},{-30} {pv},{py-170} {pv},{py} C{pv},{py+170} {pv+46},{ASC-122} 236,{ASC}Z')
        L_('(', par, sb-12, 6, 236); L_(')', fl(par, 236), 6, sb-12, 236)
        br = U(rect(0, -160, V*.86, ASC), rect(0, ASC-H*.86, 212, ASC), rect(0, -160, 212, -160+H*.86)); L_('[', br, sb, 14, 212); L_(']', fl(br, 212), 14, sb, 212)
        cv = min(V*.8, 122)
        cb = U(S([(250, ASC-H*.43, 180, H*.86), (V*.42+72, 610, -90, V*.84), (V*.42+72, 400, -90, V*.84), (0, 296, 180, H*.8)]), S([(250, -160+H*.43, 180, H*.86), (V*.42+72, -18, 90, V*.84), (V*.42+72, 192, 90, V*.84), (0, 296, 180, H*.8)]))
        L_('{', cb, 14, 14, 250); L_('}', fl(cb, 250), 14, 14, 250)
        L_('/', leg((0, dv*.86, -90), (250, 250+dv*.86, ASC)), 6, 6, 250+dv*.86); L_('\\', leg((250, 250+dv*.86, -90), (0, dv*.86, ASC)), 6, 6, 250+dv*.86)
        L_('|', rect(0, -160, V*.7, ASC+20), sb, sb, V*.7); L_('¦', U(rect(0, -160, V*.7, 230), rect(0, 370, V*.7, ASC+20)), sb, sb, V*.7)
        mp = 300; mh = H*.94; ms = 440+G; pl = lambda y=mp: U(rect(0, y-mh/2, ms, y+mh/2), rect(ms/2-mh/2, y-ms/2, ms/2+mh/2, y+ms/2))
        MA = 540+G; m_ = lambda ch, p: L_(ch, p, adv=MA)
        m_('+', pl()); m_('−', rect(0, mp-mh/2, ms, mp+mh/2)); m_('±', U(mv(pl(), 0, 56), rect(0, 0, ms, mh)))
        m_('=', U(rect(0, mp+52, ms, mp+52+mh), rect(0, mp-52-mh, ms, mp-52)))
        r45 = lambda p: T(p, .7071, .7071, -.7071, .7071, ms/2*(1-.7071)+mp*.7071, mp-ms/2*.7071-mp*.7071)
        m_('×', T(r45(pl()), .96, 0, 0, .96, 0, 12)); d9 = V*.98
        m_('÷', U(rect(0, mp-mh/2, ms, mp+mh/2), rect(ms/2-d9/2, mp+118, ms/2+d9/2, mp+118+d9), rect(ms/2-d9/2, mp-118-d9, ms/2+d9/2, mp-118)))
        lt = leg_s([(0, 345), (ms, 566), (ms, 566-mh*1.18), (mh*1.7, 300), (ms, 34+mh*1.18), (ms, 34), (0, 255)]); gt = fl(lt, ms)
        m_('<', lt); m_('>', gt); m_('≤', U(mv(lt, 0, 90), rect(0, -4, ms, mh-4))); m_('≥', U(mv(gt, 0, 90), rect(0, -4, ms, mh-4)))
        til = lambda y: S([(14, y-26, 48, mh*.92), (ms*.28, y+30, 0, mh*.92), (ms*.72, y-30, 0, mh*.92), (ms-14, y+26, 48, mh*.92)])
        m_('~', til(mp)); m_('≈', U(til(mp+112), til(mp-112))); m_('≠', U(rect(0, mp+48, ms, mp+48+mh), rect(0, mp-48-mh, ms, mp-48), leg((ms*.2, ms*.2+mh, 20), (ms*.8-mh, ms*.8, 580))))
        m_('^', leg_s([(0, 400), (ms/2-mh*.6, CAP), (ms/2+mh*.6, CAP), (ms, 400), (ms-mh*1.3, 400), (ms/2, 590-B*.4), (mh*1.3, 400)]))
        iw = 760; L_('∞', U(ring(0, 90, 420, 510, V*.86, H*.94), ring(iw-420, 90, iw, 510, V*.86, H*.94)), sr, sr, iw)
        L_('#', U(leg((60, 60+V*.74, 0), (130, 130+V*.74, CAP)), leg((300, 300+V*.74, 0), (370, 370+V*.74, CAP)), rect(0, 180, 540, 180+H*.84), rect(20, 430, 560, 430+H*.84)), sr, sr, 560)
        # per cent
        o_ = lambda x, y, r=250, h_=330: ring(x, y, x+r+B*.6, y+h_, V*.72, H*.74); pw = 740+B
        pc = U(o_(0, CAP-330), o_(pw-250-B*.6, 0), leg((pw*.22, pw*.22+V*.68, 0), (pw*.78-V*.68, pw*.78, CAP)))
        L_('%', pc, sr, sr, pw); L_('‰', U(pc, o_(pw+26, 0)), sr, sr, pw+276+B*.6)
        sg, sa = s.g['S']; bx = sa/2; vb = V*.66
        L_('$', U(mv(sg, -sr-4), rect(bx-sr-4-vb/2, CAP-40, bx-sr-4+vb/2, CAP+88), rect(bx-sr-4-vb/2, -88, bx-sr-4+vb/2, 40)), adv=N)
        cg, ca = s.g['c']; L_('¢', U(mv(cg, -sr), rect(wc*.56-vb/2, XH-30, wc*.56+vb/2, XH+96), rect(wc*.56-vb/2, -96, wc*.56+vb/2, 30)), adv=N)
        eu = 520+G; L_('€', U(S([(eu-8, CAP-H/2-20, 162, H), (eu*.64, CAP+9-H/2, 180, H), (72+V/2, CAP/2, -90, V), (eu*.64, -9+H/2, 0, H), (eu, H/2+10, 12, H)], cut0=78, cut1=100), rect(0, 380, eu*.74, 380+H*.72), rect(0, 320-H*.72, eu*.70, 320)), adv=N+20)
        L_('£', U(S([(wn-26, CAP-H/2-26, 158, H), (wn*.62, CAP+9-H/2, 180, H), (96+V/2, 500, -90, V), (96+V/2, 230, -92, V), (40+V/2, 40, -116, V*.9)], cut0=78, cut1=0), rect(0, 0, wn, H), rect(16, 306, wn*.72, 306+H*.84)), adv=N)
        yg, ya = s.g['Y']; L_('¥', U(yg, rect(c-190, 196, c+190, 196+H*.66), rect(c-190, 60, c+190, 60+H*.66)), adv=N+10)
        L_('¤', U(ring(50, 110, 450, 510, V*.8, H*.8), *[mv(rect(-40, -40, 40, 40), x, y) for x in (70, 430) for y in (130, 490)]), adv=N)
        wa = 610+G; av = V*.86-B*.3
        L_('&', clip(S([(wa+40, -40, 137, V*.94), (av*.5+58, 545, 90, av), (wa*.40, CAP+10-H/2, 0, H*.92), (wa*.40+av*1.06, 565, -90, av), (wa*.34, 372, 208, V*.76), (V*.5, 190, -90, V*.96), (wa*.40, -9+H/2, 0, H), (wa-V*.42, 330, 84, V*.8)], cut1=6)), sr+4, 6, wa+30)
        wat = 860+G; ai = s.g['a'][0]
        L_('@', U(S([(wat*.80, -120, 200, H*.8), (wat*.5, -168+H*.4, 180, H*.8), (V*.4, 280, 90, V*.8), (wat*.5, CAP+18-H*.4, 0, H*.8), (wat-V*.4, 300, -90, V*.8), (wat*.80, 92, 180, H*.76), (wat*.69, 170, 100, V*.6)], cut0=80), T(ai, .78, 0, 0, .78, wat*.2, 72)), sr, sr, wat)
        L_('*', U(*[T(poly((-V*.30, 0), (V*.30, 0), (V*.40, 190), (-V*.40, 190)), math.cos(q), math.sin(q), -math.sin(q), math.cos(q), 190, 545) for q in [math.radians(x) for x in range(0, 360, 72)]]), adv=460)
        L_('°', ring(0, 430, 290+B*.6, CAP+20, V*.68, H*.72), sr+8, sr+8, 290+B*.6)
        gv = min(V*.8, 118); gh = min(H*.84, 98)
        stl = S([(400, CAP-gh*.5-6, 168, gh), (220, CAP+10-gh*.5, 180, gh), (gv*.5+16, 545, -90, gv), (228, 404, -28, gv), (440-gv*.5, 262, -90, gv), (290, 152, 200, gh*.8)], cut0=78)
        L_('§', U(stl, rot180(stl, 456, 560)), sr+6, sr+6, 456)
        L_('¶', U(rect(250, -120, 250+V*.7, CAP), rect(420, -120, 420+V*.7, CAP), ell(0, 300, 420, CAP, .6), rect(210, CAP-H*.8, 420+V*.7, CAP)), sr, sb, 420+V*.7)
        dg = U(rect(170-V*.4, -120, 170+V*.4, CAP), rect(0, 430, 340, 430+H*.9)); L_('†', dg, sr, sr, 340); L_('‡', U(dg, rect(0, 90, 340, 90+H*.9)), sr, sr, 340)
        L_('µ', U(s.g['u'][0], rect(sb-4, DESC, sb-4+V, 200)), 0, 0, s.g['u'][1])
        up = lambda p, f_=.56, y=0: T(p, f_, 0, 0, f_, 0, y)
        L_('©', U(ring(0, -10, 720, CAP+10, V*.62, H*.7), up(S(c_, cut0=78, cut1=100), .56, 154).__class__(T(S(c_, cut0=78, cut1=100), .58, 0, 0, .58, 360-wC*.29, 147))), sr, sr, 720)
        L_('®', U(ring(0, 300, 420, CAP+20, V*.44, H*.5), T(s.g['R'][0], .34, 0, 0, .34, 105, 391)), sr, sr, 420)
        L_('™', U(T(s.g['T'][0], .46, 0, 0, .46, 0, 378), T(s.g['M'][0], .46, 0, 0, .46, 262, 378)), sr, sr, 262+s.g['M'][1]*.46)
        for ch, d_ in (('²', '2'), ('³', '3'), ('¹', '1')): L_(ch, up(figs[d_], .58, 300), adv=N*.62)
        for ch, a_, b_ in (('½', '1', '2'), ('¼', '1', '4'), ('¾', '3', '4')): L_(ch, U(up(figs[a_], .55, 315), mv(up(figs[b_], .55), 440), leg((210, 210+V*.6, 0), (470, 470+V*.6, CAP))), sr, sr, 740+G*.6)
        L_('ª', T(s.g['a'][0], .6, 0, 0, .6, 0, 380), adv=s.g['a'][1]*.6); L_('º', T(s.g['o'][0], .6, 0, 0, .6, 0, 380), adv=s.g['o'][1]*.6)
        # arrows, marks the game's texts use
        ar = U(rect(0, 300-H*.46, 560, 300+H*.46), leg_s([(360, 540), (360+H*1.35, 540), (680, 300), (360+H*1.35, 60), (360, 60), (600-H*1.1, 300)]))
        L_('→', ar, sr, sr, 680); L_('←', fl(ar, 680), sr, sr, 680)
        L_('↑', T(ar, 0, 1, -1, 0, 540, -20), sr, sr, 480+60); L_('↓', T(ar, 0, -1, 1, 0, -60, 640), sr, sr, 480)
        tri = lambda i=0: poly((0+i*1.8, 0+i), (640-i*1.8, 0+i), (320, 620-i*2.1)); L_('▲', tri(), sr, sr, 640); L_('△', SUB(tri(), tri(H*.7)), sr, sr, 640); L_('▼', T(tri(), 1, 0, 0, -1, 0, 620), sr, sr, 640)
        def star(n, R, r_, cx, cy, a0=90): return poly(*[(cx+math.cos(math.radians(a0+i*180/n))*(R if i % 2 == 0 else r_), cy+math.sin(math.radians(a0+i*180/n))*(R if i % 2 == 0 else r_)) for i in range(2*n)])
        L_('★', star(5, 380, 168, 361, 310), sr, sr, 722); L_('✦', star(4, 370, 130, 370, 310), sr, sr, 740)
        L_('✓', leg_s([(0, 290), (H*.95, 372), (228, 214), (520, 640), (620, 560), (240, 0)]), sr, sr, 620)
        for ch, a_ in ((' ', 260), ('\u00a0', 260), ('\u202f', 130), ('\u2009', 130), ('\u200b', 0)): L_(ch, None, adv=a_)

        # ---- letters that are their own drawing
        bar_ = lambda x0, y, x1, t=H*.7: rect(x0, y-t/2, x1, y+t/2)
        def over(ch, base, p):
            g_, ad = s.g[base]; s.add(ch, U(g_, p), 0, 0, ad); s.g[s.cmap[ord(ch)]] = (U(g_, p), ad)
        dA = s.g['d'][1]; over('đ', 'd', bar_(dA-sb-V-110, 640, dA-6)); over('ħ', 'h', bar_(2, 630, sb+V+130)); over('ŧ', 't', bar_(6, 262, wt+2, H*.72))
        over('Ħ', 'H', bar_(4, 556, s.g['H'][1]-4)); over('Ŧ', 'T', bar_(wT*.5-170, 330, wT*.5+174))
        D0, DA = s.g['D']; pD = U(mv(D0, 34), bar_(0, 352, sb+V+150)); s.add('Đ', pD, 0, 0, DA+34); s.add('Ð', pD, 0, 0, DA+34)
        l0, lA = s.g['l']; s.add('ł', U(mv(l0, 26), poly((0, 266), (0, 266+H), (lA+52, 460), (lA+52, 460-H))), 0, 0, lA+52)
        LL, LA = s.g['L']; s.add('Ł', U(mv(LL, 22), poly((0, 216), (0, 216+H), (sb+V+158, 460), (sb+V+158, 460-H))), 0, 0, LA+22)
        slash = lambda w_, h_: leg((-2, V*.62, -44), (w_-V*.62, w_+2, h_+44))
        over('ø', 'o', mv(slash(wo, XH), sr)); over('Ø', 'O', mv(slash(wO, CAP), sr+6))
        e0 = s.g['e'][0]; ae = wd*.82; a0 = SUB(U(s.bowl_l(w)[0], s.xs(w-V)), s.bowl_l(w)[1])   # the a of æ keeps its foot whole
        s.add('æ', U(mv(a0, -sr), mv(e0, w-V-sr+5)), sr, sr-4, w-V+we+5); s.add('œ', U(ring(0, -11, wo, XH+11, V*1.02, H), mv(e0, wo-V*1.02-sr)), sr, sr-4, wo-V*1.02+we)
        eo = 452
        s.add('Æ', U(leg((0, hw, 0), (eo-ap*.9, eo+20, CAP), 6), rect(eo-V*.5, 0, eo+V*.5, CAP), rect(eo-ap*.9, CAP-H, eo+wE-60, CAP), rect(eo, 322, eo+wE-96, 322+H*.94), rect(eo, 0, eo+wE-50, H), rect(190, 160, eo, 160+H*.92)), 0, 18, eo+wE-50)
        s.add('Œ', U(SUB(ring(0, -11, wO, CAP+11, V*1.05, H*1.03), rect(wO*.62, -40, wO+20, 800)), rect(wO*.62-V*.5, 0, wO*.62+V*.5, CAP), rect(wO*.45, CAP-H, wO*.62+wE-60, CAP), rect(wO*.62, 322, wO*.62+wE-96, 322+H*.94), rect(wO*.45, 0, wO*.62+wE-50, H)), sr+6, 18, wO*.62+wE-50)
        s.add('ß', U(S([(V/2, 0, 90, V-4), (V/2, 520, 90, V-2), (250+G*.4, ASC+8-H/2, 0, H), (440+G*.7-sv*.5, 588, -90, sv), (290, 410, 180, H*.82)], cut0=0),
            S([(272, 410, 0, H*.82), (306, 410, 0, H*.82), (wb+6-V*.5, 206, -90, V*.94), (318+G*.5, -8+H/2, 180, H), (214+G*.3, H/2-2, 176, H)], cut1=86)), sb, sr, wb+6)
        a, c = s.bowl_r(wb, foot=False); s.add('þ', SUB(U(a, s.asc(0, DESC)), c), sb, sr, wb)
        P0 = U(s.cs(0), s.caps_bowl(wP, 118, 580)); s.add('Þ', P0, sb+6, sr-4, wP)
        s.add('ð', U(ring(0, -11, wo, 460, V, H), S([(wo-V*.5, 220, 90, V), (wo-V*.62, 430, 104, V*.94), (150, 730, 146, H)], cut1=70), leg_s([(170, 520), (150, 520+H*.7), (wo-30, 700), (wo-10, 700-H*.7)])), sr, sr, wo)
        s.add('ə', rot180(eee(we, XH, 210, H*.82), we, XH), sr-4, sr, we); s.add('Ə', rot180(eee(wO*.96, CAP, 290, H*.86), wO*.96, CAP), sr+2, sr+6, wO*.96)
        s.add('ŋ', U(s.xs(0), s.arch(0, w-V), S([(w-V/2+3, 60, -90, V-3), (w-V/2+1, -20, -92, V-6), (w*.52, -140, 182, H*.86), (w*.36, -132, 168, H*.84)], cut1=78)), sb, sb-4, w)
        s.add('Ŋ', U(s.cs(0, w=V*.94), n1, poly((0, CAP), (dv*1.22, CAP), (wN-4, 0), (wN-dv*1.22, 0)), S([(wN-V*.47, 60, -90, V*.92), (wN-V*.5, -40, -92, V*.9), (wN*.62, -150, 182, H*.86), (wN*.46, -140, 168, H*.84)], cut1=78)), sb+6, sb+6, wN)
        s.add('ĸ', SUB(s.g['k'][0], rect(-50, XH, sb+V+20, 900)), 0, 0, s.g['k'][1])
        ht = min(H*.8, 92); horn = lambda x, y: S([(x-44, y-44, 4, ht), (x+66, y+76, 84, ht*.92)], cut1=8, k=.62)
        over('ơ', 'o', horn(sr+wo-52, XH-22)); over('Ơ', 'O', horn(sr+6+wO-70, CAP-38))
        over('ư', 'u', horn(sb-4+w-4, XH-18)); over('Ư', 'U', horn(sb+wU-4, CAP-30))
        for k_, extra in (('ư', 40), ('Ư', 40), ('ơ', 14), ('Ơ', 10)): n_ = s.cmap[ord(k_)]; s.g[n_] = (s.g[n_][0], s.g[n_][1]+extra)
        ap_ = lambda: poly((20, ASC), (20+V*.86, ASC+4), (V*.42, ASC-214), (-8, ASC-214))
        for ch, b_, gap in (('ď', 'd', 26), ('ľ', 'l', 24), ('ť', 't', 0), ('Ľ', 'L', -90)):
            g_, ad = s.g[b_]; x = ad-14+(gap if ch != 'ť' else -46); s.add(ch, U(g_, mv(ap_(), x)), 0, 0, max(ad, x+V*.9+6))
        for ch, b_ in (('ŀ', 'l'), ('Ŀ', 'L')): g_, ad = s.g[b_]; s.add(ch, U(g_, mv(s.dot(0, 0, V*.94, V*.94), sb+V+44, 262)), 0, 0, max(ad, sb+V*2+60))
        s.add('ŉ', U(T(qr, .9, 0, 0, .9, 0, 60), mv(s.g['n'][0], V*.86)), 0, 0, s.g['n'][1]+V*.86)

        ii, iA = s.g['i']; s.add('ĳ', U(ii, mv(s.g['j'][0], iA+22)), 0, 0, iA+22+s.g['j'][1]); Ii, IA = s.g['I']; s.add('Ĳ', U(Ii, mv(s.g['J'][0], IA)), 0, 0, IA+s.g['J'][1])
        # ---- Cyrillic and Greek. Letters that look like a Latin one share its glyph.
        same = lambda pairs: [s.cmap.__setitem__(ord(a), s.cmap[ord(b)]) for a, b in pairs.split()]
        same('АA ВB ЕE КK МM НH ОO РP СC ТT ХX ІI ЈJ ЅS ҮY ӘƏ аa еe оo рp сc уy хx іi јj ѕs һh әə')
        same('ΑA ΒB ΕE ΖZ ΗH ΙI ΚK ΜM ΝN ΟO ΡP ΤT ΥY ΧX οo νv μµ ;; ··')

        def thin(k, f):
            """Draws f with thinner level strokes: three bars have to fit into the x-height."""
            H0 = s.H; s.H = H0*k
            try: return f()
            finally: s.H = H0

        def karm(x, w, h):
            """The two arms of K, from a stem whose right edge is x."""
            return U(leg_s([(x-20, h*.417), (w-dv*1.24, h), (w+4, h), (x+58, h*.37), (x-20, h*.257)]),
                     svg(f'M{x-10},{h*.4} L{x+84},{h*.54} C{w-V*.95},{h*.52} {w-V*.32},{h*.25} {w+8},0 L{w-V*1.12},0 C{w-V*1.35},{h*.21} {x+72},{h*.36} {x-10},{h*.4}Z'))

        def pair(up, lo, make, l=None, r=None):
            """One drawing for a capital and its small letter: make(up, height, width, stem, bar) -> (path, ink width)."""
            for ch, big in ((up, True), (lo, False)):
                if not ch: continue
                p, w_ = make(big, CAP if big else XH, s.cs if big else s.xs, H if big else H*.96)
                e_ = 6 if big else 0
                f_ = lambda v: sb+e_ if v is None else v
                s.add(ch, p, f_(l), f_(r), w_)

        dsc = lambda big: -128 if big else -112
        def m_I(b, h, st, t): w_ = (596 if b else 508)+G; return U(st(0), st(w_-V), poly((4, 0), (dv*1.08, 0), (w_-4, h), (w_-dv*1.08, h))), w_
        def m_P(b, h, st, t): w_ = (584 if b else 492)+G; return U(st(0), st(w_-V), rect(V*.5, h-t, w_-V*.5, h)), w_
        def m_G(b, h, st, t): w_ = (424 if b else 366)+G*.8; return U(st(0), rect(V*.5, h-t, w_, h)), w_
        def m_Gu(b, h, st, t): p, w_ = m_G(b, h, st, t); return U(p, rect(w_-V*.8, h-t, w_, h+(118 if b else 104))), w_
        def m_Gb(b, h, st, t): p, w_ = m_G(b, h, st, t); return U(mv(p, 46), rect(0, h*.44-t*.4, V+196, h*.44+t*.4)), w_+46
        def m_L(b, h, st, t):
            w_ = (586 if b else 500)+G; x = w_*.27
            return U(st(w_-V), rect(x, h-t, w_-V*.5, h), S([(x+V*.5, h-t*.4, -91, V*.94), (x+V*.44, h*.46, -94, V*.94), (0, t*.5-3, 186, t)], cut1=84, k=.62)), w_
        def m_D(b, h, st, t):
            w_ = (640 if b else 548)+G; x = w_*.27; e_ = 34; r_ = w_-e_-6; d_ = dsc(b)
            leg_ = leg((e_+22, e_+22+V*.95, t*.4), (x, x+V*.96, h), 16)
            return U(leg_, rect(x, h-t, r_-V*.4, h), rect(r_-V, 0, r_, h), rect(0, 0, w_, t), rect(0, d_, V*.82, t*.6), rect(w_-V*.82, d_, w_, t*.6)), w_
        def m_CE(b, h, st, t): w_ = (606 if b else 510)+G; return U(st(0), st(w_-V), rect(V*.5, 0, w_-V*.5, t), rect(w_-V*.4, 0, w_+62, t), rect(w_+62-V*.8, dsc(b), w_+62, t*.6)), w_+62
        def sha(b, h, st, t): w_ = (838 if b else 734)+G*1.5; return U(st(0), st((w_-V)/2), st(w_-V), rect(V*.5, 0, w_-V*.5, t)), w_
        def shcha(b, h, st, t): p, w_ = sha(b, h, st, t); return U(p, rect(w_-V*.4, 0, w_+62, t), rect(w_+62-V*.8, dsc(b), w_+62, t*.6)), w_+62
        def m_CH(b, h, st, t): w_ = (548 if b else 474)+G; return U(st(w_-V), S([(V/2, h, -90, V+4), (V/2, h*.70, -90, V), (w_*.54, h*.355+t/2, 0, t), (w_-V*.6, h*.40+t/2, 10, t)], cut0=0, k=.62)), w_
        def soft(w_, h, st, t, x=0): return U(st(x), thin(t/H, lambda: s.caps_bowl(w_, 0, h*.585, x)))
        def m_SF(b, h, st, t): w_ = (504 if b else 446)+G; return soft(w_, h, st, t), w_
        def m_HD(b, h, st, t): w_ = (504 if b else 446)+G; q_ = 128 if b else 104; return U(soft(w_, h, st, t, q_), rect(0, h-t, q_+V*.5, h)), w_+q_
        def m_BE(b, h, st, t): w_ = 512+G; return U(soft(w_, h, st, t), rect(V*.5, h-t, w_-34, h)), w_
        def m_Y(b, h, st, t): w_ = (496 if b else 436)+G; g_ = w_+(74 if b else 60); return U(soft(w_, h, st, t), st(g_)), g_+V
        def m_ZH(b, h, st, t):
            w_ = (846 if b else 742)+G*1.7; c = w_/2; a_ = karm(c+V/2, w_, h); return U(st(c-V/2), a_, fl(a_, w_)), w_
        def m_K(b, h, st, t): w_ = 474+G; return U(st(0), karm(V, w_, h)), w_
        def zed(b, h, t, w_):
            m = h*.525; v_ = V*(1 if b else .92)-B*.2; g_ = t*.9
            return U(S([(8, h-t/2-h*.03, 16, t), (w_*.46, h+9-t/2, 0, t), (w_-v_*.62, h*.755, -90, v_*.94), (w_*.42, m, 180, g_)], cut0=98),
                     S([(w_*.28, m, 0, g_), (w_*.46, m, 0, g_), (w_-v_*.5, h*.272, -90, v_), (w_*.42, -9+t/2, 180, t), (0, t/2+h*.016, 170, t)], cut1=80))
        def m_Z(b, h, st, t): w_ = (474 if b else 408)+G; return zed(b, h, t*(1 if b else .9), w_), w_
        def m_EE(b, h, st, t): p, w_ = m_JE(b, h, st, t); return fl(p, w_), w_
        def m_JE(b, h, st, t): w_ = (wC if b else wc); return U(S(CC if b else c_l, cut0=78 if b else 82, cut1=100 if b else 98), rect(V*.5, h*.5-t*.42, w_*.80, h*.5+t*.42)), w_
        def m_JU(b, h, st, t):
            w_ = (842 if b else 728)+G*1.6; x = w_-((594 if b else 490)+G)
            return U(st(0), rect(V*.5, h*.5-t/2, x+V*.5, h*.5+t/2), ring(x, -11, w_, h+11, V*1.02, t)), w_
        def m_JA(b, h, st, t):
            w_ = (536 if b else 466)+G; bw = thin(t/H*(1 if b else .92), lambda: s.caps_bowl(w_, h*.37, h))
            return U(fl(bw, w_), st(w_-V), svg(f'M{w_-V-14},{h*.43} L{w_-V-150},{h*.48} C{V*.72},{h*.34} {V*.2},{h*.18} -26,0 L{V*1.14-26},0 C{V*1.2},{h*.19} {w_-V-104},{h*.34} {w_-V-14},{h*.40}Z')), w_
        CC = [(wC-10, CAP-H/2-18, 164, H), (wC*.60, CAP+9-H/2, 180, H*1.02), (V/2, CAP/2, -90, V*1.05), (wC*.60, -9+H/2, 0, H*1.02), (wC, H/2+8, 10, H)]
        c_l = [(wc-H*.05, XH-H/2-6, 172, H), (wc*.60, XH+9-H/2, 180, H), (V/2, XH/2, -90, V*1.02), (wc*.60, -9+H/2, 0, H), (wc, H/2+1, 5, H)]
        pair('И', 'и', m_I); pair('П', 'п', m_P); pair('Г', 'г', m_G, r=2); pair('Ґ', 'ґ', m_Gu, r=6); pair('Ғ', 'ғ', m_Gb, l=4, r=2)
        pair('Л', 'л', m_L, l=6); pair('Д', 'д', m_D, l=6, r=8); pair('Ц', 'ц', m_CE, r=8); pair('Ш', 'ш', sha); pair('Щ', 'щ', shcha, r=8); pair('Ч', 'ч', m_CH, l=sb-6)
        pair('Б', None, m_BE, r=sr); pair('Ь', 'ь', m_SF, r=sr); pair('Ъ', 'ъ', m_HD, l=4, r=sr); pair('Ы', 'ы', m_Y); pair('Ж', 'ж', m_ZH, l=0, r=0); pair(None, 'к', m_K, r=0)
        pair('З', 'з', m_Z, l=sr, r=sr); pair('Э', 'э', m_EE, l=8, r=sr+4); pair('Є', 'є', m_JE, l=sr+4, r=8); pair('Ю', 'ю', m_JU, r=sr+2); pair('Я', 'я', m_JA, l=14)
        s.add('н', U(s.xs(0), s.xs(w-V), rect(V*.5, 214, w-V*.5, 214+H*.94)), sb, sb, w)
        wm2 = 620+G*1.4; s.add('м', U(s.xs(0, w=V*.95), s.xs(wm2-V*.95, w=V*.95), leg((0, dv*1.0, XH), (wm2/2-dv*.52, wm2/2+dv*.32, 78), 0), leg((wm2-dv*1.0, wm2, XH), (wm2/2-dv*.32, wm2/2+dv*.52, 78), 0)), sb-2, sb-2, wm2)
        wt2 = 444+G*.8; tl_ = U(rect(0, XH-H, wt2, XH), rect((wt2-V)/2+1, 0, (wt2+V)/2-1, XH-20)); s.add('т', tl_, 4, 4, wt2)
        wb2 = 470+G; vv = thin(.84, lambda: U(s.caps_bowl(wb2, 0, 298), s.caps_bowl(wb2-24, 236, XH))); s.add('в', U(vv, s.xs(0)), sb, sr-2, wb2)
        w6 = 516+G; s.add('б', U(ring(0, -10, w6, 438, V, H), S([(V/2, 214, 90, V), (w6*.52, 612, 20, H*.94), (w6-26, ASC-34, 32, H*.9)], cut1=96, k=.66)), sr, sr, w6)
        wf = 752+G*1.7; s.add('ф', U(ring(0, -11, wf, XH+11, V*.98, H*.96), rect((wf-V)/2, DESC, (wf+V)/2, ASC-14)), sr, sr, wf)
        wF2 = 800+G*1.7; s.add('Ф', U(ring(0, 74, wF2, CAP-58, V, H), rect((wF2-V)/2, -14, (wF2+V)/2, CAP+14)), sr+4, sr+4, wF2)
        wu = 566+G; s.add('У', U(leg((0, dv*1.12, CAP), (wu*.47-26, wu*.47+dv*.5, 196), -14), leg((wu-dv*1.1, wu+4, CAP), (wu*.31-dv*.62, wu*.31+dv*.5, 60), 10), S([(wu*.31+8, 92, -118, dv*.98), (wu*.04, H*.5-8, 182, H*.96)], cut1=84)), 0, 0, wu)
        # descender on the right foot
        def tail(ch, b, x, big): g_, ad = s.g[s.cmap[ord(b)]]; s.add(ch, U(g_, rect(x-V*.5, 0, x+46, H*.96), rect(x+46-V*.8, dsc(big), x+46, H*.5)), 0, 0, max(ad, x+54))
        tail('Қ', 'К', s.g['K'][1]-4, True); tail('қ', 'к', s.g[s.cmap[ord('к')]][1]-4, False); tail('Ң', 'Н', s.g['H'][1]-sb-6, True); tail('ң', 'н', s.g[s.cmap[ord('н')]][1]-sb, False); tail('Ҳ', 'Х', s.g['X'][1]-4, True); tail('ҳ', 'х', s.g['x'][1]-4, False)
        over('Ө', 'O', bar_(sr+6+V*.5, CAP/2, sr+6+wO-V*.5, H*.84)); over('ө', 'o', bar_(sr+V*.5, XH/2, sr+wo-V*.5, H*.78))
        wy = 520+G; c = wy/2; yy = U(leg((0, dv*1.1, XH), (c-V*.5, c+V*.42, 96), -6), leg((wy-dv*1.08, wy+4, XH), (c-V*.42, c+V*.5, 96), 6), rect(c-V*.5+1, DESC, c+V*.5-1, 130)); s.add('ү', yy, 2, 2, wy)
        s.add('ұ', U(yy, bar_(c-176, -4, c+176, H*.72)), 2, 2, wy); over('Ұ', 'Y', bar_(wY/2-186, 214, wY/2+186, H*.74))
        chp, chw = m_CH(True, CAP, s.cs, H); s.add('Һ', rot180(chp, chw, CAP), sb+6, sb, chw)

        # Greek
        same('ΓГ ΠП ΦФ κк')
        lam = lambda h, w_: U(leg((0, hw, 0), (w_/2-ap, w_/2+ap*.3, h), 6), leg((w_-hw, w_, 0), (w_/2-ap*.3, w_/2+ap, h), -6))
        s.add('Λ', lam(CAP, wA), 0, 0, wA); s.add('Δ', U(lam(CAP, wA+16), rect(hw*.4, 0, wA+16-hw*.4, H)), 2, 2, wA+16)
        s.add('Θ', U(O, rect(wO*.30, CAP/2-H*.46, wO*.70, CAP/2+H*.46)), sr+6, sr+6, wO)
        wX3 = 500+G; s.add('Ξ', U(rect(8, CAP-H, wX3-8, CAP), rect(46, CAP/2-H*.47, wX3-46, CAP/2+H*.47), rect(0, 0, wX3, H)), sr+6, sr+6, wX3)
        wsg = 500+G; s.add('Σ', U(rect(10, CAP-H, wsg-10, CAP), rect(0, 0, wsg, H), leg_s([(8, CAP-H*.5), (dv*1.36, CAP-H*.5), (wsg*.64, CAP*.5), (dv*1.36, H*.5), (0, H*.5), (0, H*.9), (wsg*.64-dv*1.24, CAP*.5), (8, CAP-H*.9)])), sr+4, sr, wsg)
        wps = 736+G*1.7; cup = lambda w_, h, y, t, lowest: S([(V/2, h, -90, V), (V/2, y, -90, V), (w_/2, lowest+t/2, 0, t), (w_-V/2, y, 90, V), (w_-V/2, h, 90, V)], cut0=0, cut1=0, k=.62)
        s.add('Ψ', U(cup(wps, CAP, CAP*.56, H, 150), rect((wps-V)/2, 0, (wps+V)/2, CAP)), sb-4, sb-4, wps)
        wom = 672+G; om = S([(wom*.30, H*.55, 116, V*.86), (V/2+4, 390, 90, V*1.02), (wom/2, CAP+10-H/2, 0, H*1.02), (wom-V/2-4, 390, -90, V*1.02), (wom*.70, H*.55, -116, V*.86)], cut0=0, cut1=0, k=.62)
        s.add('Ω', U(om, rect(4, 0, wom*.40, H), rect(wom*.60, 0, wom-4, H)), sr, sr, wom)
        a, c = s.bowl_l(w); s.add('α', SUB(U(a, s.xs(w-V, yk+20), S([(w-V/2+1.5, yk+26, -90, V-5), (w-V/2+3, yk, -89, V-5), (w+60, H*.44, 4, H*.88)], cut1=96, k=.66)), c), sr, 8, w+62)
        s.add('β', U(rect(1, DESC, V-1, 520), S([(V/2, 500, 90, V-2), (250+G*.4, ASC+8-H/2, 0, H), (440+G*.7-sv*.5, 588, -90, sv), (290, 410, 180, H*.82)]), S([(230, 410, 0, H*.82), (306, 410, 0, H*.82), (wb+6-V*.5, 206, -90, V*.94), (300+G*.5, -8+H/2, 180, H), (V*.6, H/2+4, 178, H)])), sb, sr, wb+6)
        c = wv/2; s.add('γ', U(leg((0, dv*1.07, XH), (c-V*.46, c+V*.40, 40), -14), leg((wv-dv*1.03, wv+6, XH), (c-V*.40, c+V*.46, 40), 12), leg((c-V*.46, c+V*.46, 60), (c-V*.44, c+V*.44, DESC), 0)), 2, 2, wv)
        s.add('δ', U(ring(0, -11, wo, 452, V, H), S([(wo*.87, ASC-H/2-16, 168, H*.92), (wo*.48, ASC-H/2+4, 181, H*.92), (wo*.17+sv*.42, 622, -90, sv*.92), (wo*.58, 452, -34, V*.86), (wo-V*.5, 220, -90, V)], cut0=80)), sr, sr, wo)
        p, we3 = m_Z(False, XH, s.xs, H*.96); s.add('ε', fl(p, we3), sr, sr-2, we3)
        end = lambda w_: (w_-V*.48, -84, -98, V*.8)
        wzt = 440+G; s.add('ζ', U(rect(16, ASC-H*.94, wzt-6, ASC), S([(wzt*.74, ASC-H*.6, -136, V*.9), (V/2, 236, -90, V), (wzt*.56, H*.5-4, 0, H), end(wzt)], cut1=6)), sr, 10, wzt)
        s.add('η', U(s.xs(0), s.arch(0, w-V), rect(w-V+5, DESC, w+3, 30)), sb, sb-4, w)
        wth = 506+G; s.add('θ', U(ring(0, -11, wth, ASC+8, V, H, .6), rect(V*.5, 370-H*.42, wth-V*.5, 370+H*.42)), sr, sr, wth)
        io = U(s.xs(0, yk+20), S([(V/2+1.5, yk+26, -90, V-5), (V/2+3, yk, -89, V-5), (V+66, H*.44, 4, H*.88)], cut1=96, k=.66)); s.add('ι', io, sb, 4, V+66)
        wla = 512+G; s.add('λ', U(leg((18, 18+dv*1.02, ASC), (wla-dv*1.04, wla+4, 0), -10), leg((wla*.47-dv*.62, wla*.47+dv*.2, 430), (0, dv*1.02, 0), 0)), 2, 2, wla)
        wxi = 430+G; s.add('ξ', U(S([(wxi*.92, ASC-H/2, 180, H*.92), (wxi*.56, ASC-H/2, 180, H*.92), (sv*.5+10, 594, -90, sv*.92), (wxi*.60, 432, 0, H*.84)]), S([(wxi*.84, 432, 180, H*.84), (wxi*.58, 432, 180, H*.84), (V/2, 226, -90, V), (wxi*.56, H*.5-4, 0, H), end(wxi)], cut1=6)), sr, 10, wxi)
        wpi = 566+G; s.add('π', U(rect(0, XH-H, wpi, XH), rect(62, 0, 62+V, XH-20), rect(wpi-62-V, 0, wpi-62, XH-20)), 6, 6, wpi)
        s.add('ρ', U(ring(0, -11, wo, XH+11, V*1.02, H), rect(0, DESC, V, XH*.5)), sb-10, sr, wo)
        s.add('σ', U(ring(0, -11, wo, XH-1, V*1.02, H), rect(wo*.46, XH-H*.96, wo+62, XH)), sr, 4, wo+62)
        s.add('ς', S(c_l[:3]+[(wc*.60, H*.5-4, 0, H), end(wc)], cut0=82, cut1=6), sr, 10, wc)
        wta = 404+G*.8; s.add('τ', U(rect(0, XH-H, wta, XH), mv(io, (wta-V)/2-14)), 4, 4, wta)
        s.add('υ', cup(w+6, XH, 236, H, -10), sb-4, sr+10, w+6)
        same('φф'); s.add('χ', U(leg((4, 4+dv*1.12, XH), (wx-dv*1.12, wx+4, DESC)), leg((wx-dv*1.12, wx, XH), (0, dv*1.12, DESC))), 2, 2, wx)
        wp2 = 704+G*1.7; s.add('ψ', U(cup(wp2, XH, 236, H, -10), rect((wp2-V)/2, DESC, (wp2+V)/2, ASC-14)), sb-4, sb-4, wp2)
        wo2 = 744+G*1.6; hc = (wo2+V)/2; cu = S([(V/2+10, XH, -92, V*.96), (V/2, 236, -90, V), (hc/2, -10+H/2, 0, H), (hc-V/2, 210, 90, V*.94), (hc-V/2, 372, 90, V*.94)], cut0=0, cut1=0, k=.62)
        s.add('ω', U(cu, fl(cu, wo2)), sr, sr, wo2)

        s.marks()

    # -- accents: drawn over x=0 with their foot at y=0, then placed as components
    def marks(s):
        V, H = s.V, s.H; t = H*.86; th = min(H*.64, 76); k = 1+(V-138)/400; S = stroke; hb = V*.92
        M = {
            'grave': poly((-138*k, 194), (-138*k+t*1.2, 206), (62*k, 0), (62*k-t*.72, 0)),
            'acute': poly((138*k, 206), (138*k-t*1.2, 194), (-62*k, 0), (-62*k+t*.72, 0)),
            'circumflex': leg_s([(-160*k, 0), (-t*.56, 172), (t*.56, 172), (160*k, 0), (160*k-t*1.16, 0), (0, 84), (-160*k+t*1.16, 0)]),
            'caron': leg_s([(-160*k, 172), (-t*.56, 0), (t*.56, 0), (160*k, 172), (160*k-t*1.16, 172), (0, 88), (-160*k+t*1.16, 172)]),
            'tilde': S([(-150*k, 44, 48, t*.9), (-72*k, 104, 0, t*.9), (72*k, 62, 0, t*.9), (150*k, 122, 48, t*.9)]),
            'dieresis': U(s.petal(-hb*.62-34, 12, .74, True), s.petal(hb*.62+34, 12, .74)),
            'macron': rect(-150*k, 48, 150*k, 48+t*.86),
            'breve': S([(-126*k, 168, -84, t*.9), (0, 44, 0, t*.94), (126*k, 168, 84, t*.9)], cut0=0, cut1=0, k=.62),
            'ring': ring(-112*k, -12, 112*k, 204*k, t*.74, t*.68),
            'dotaccent': ell(-hb*.60, 10, hb*.60, 18+hb*1.04, .62),       # round, not a petal: ż must not read as ź
            'hungarumlaut': U(*[poly((x+100*k, 182), (x+100*k-t*1.12, 176), (x-36*k, 0), (x-36*k+t*.8, 0)) for x in (-82*k, 82*k)]),
            'hook': S([(-58*k, 168, 34, th), (0, 200, 0, th), (60*k, 146, -90, th*1.06), (0, 0, -90, th)], cut0=100, cut1=0),
            'cedilla': S([(6, 20, -90, t*.8), (4, -34, -80, t*.7), (74*k, -112, -90, t*.92), (-10, -178, 182, t*.74), (-92*k, -168, 168, t*.72)], cut0=0, cut1=78),
            'ogonek': S([(36, 24, 236, t*.76), (-44*k, -104, -90, t*.96), (24, -172, 4, t*.74), (92*k, -158, 14, t*.72)], cut0=0, cut1=100),
            'commabelow': poly((-20, -66), (-20+V*.86, -60), (4, -226), (-66, -226)),
            'dotbelow': poly((-hb*.52, -70-hb), (hb*.52, -70-hb), (hb*.55, -70), (-hb*.55, -74)),
            'commaabove': rot180(poly((-20, -66), (-20+V*.86, -60), (4, -226), (-66, -226)), 0, -40),
        }
        for n, p in M.items(): s.g['_'+n] = (p, 0); s.box['_'+n] = p.bounds
        MARK = {0x300: 'grave', 0x301: 'acute', 0x302: 'circumflex', 0x303: 'tilde', 0x304: 'macron', 0x306: 'breve', 0x307: 'dotaccent', 0x308: 'dieresis',
                0x309: 'hook', 0x30a: 'ring', 0x30b: 'hungarumlaut', 0x30c: 'caron', 0x323: 'dotbelow', 0x326: 'commabelow', 0x327: 'cedilla', 0x328: 'ogonek'}
        BELOW = {'dotbelow', 'cedilla', 'ogonek', 'commabelow'}
        comma_l = set('ĢģĶķĻļŅņŖŗ')            # Latvian letters: Unicode says cedilla, readers expect a comma
        todo = [c for c in list(range(0xC0, 0x180))+[0x1CD, 0x1CE, 0x1E6, 0x1E7, 0x1E8, 0x1E9, 0x218, 0x219, 0x21A, 0x21B, 0x1E80, 0x1E81, 0x1E82, 0x1E83, 0x1E84, 0x1E85, 0x1E9E]+list(range(0x1EA0, 0x1EFA))+list(range(0x386, 0x3CF))+list(range(0x400, 0x460)) if c not in s.cmap]
        for c in todo:
            d_ = unicodedata.normalize('NFD', chr(c))
            if len(d_) < 2 or any(ord(m) not in MARK and ord(m) != 0x31b for m in d_[1:]): continue
            b, ms_ = d_[0], [ord(m) for m in d_[1:]]
            if 0x31b in ms_: b = unicodedata.normalize('NFC', b+'\u031b'); ms_.remove(0x31b)
            cap = b.isupper(); names = [MARK[m] for m in ms_]
            if b == 'і': b = 'i'
            if b in 'ij' and any(n not in BELOW for n in names): b = {'i': 'ı', 'j': 'ȷ'}[b]
            bn = s.cmap[ord(b)]; adv = s.g[bn][1]; x0, y0, x1, y1 = s.box[bn]
            if cap and 0x370 <= c < 0x400 and names == ['acute']:      # Greek capitals carry the tonos in front
                n2 = f'uni{c:04X}'; s.cmap[c] = n2; s.comp[n2] = ([(bn, 152, 0), ('_acute', 50, CAP-176)], adv+152); continue
            core = {'ơ': 'o', 'Ơ': 'O', 'ư': 'u', 'Ư': 'U'}.get(b)
            if core: x0, _, x1, _ = s.box[core]
            if b == 'ȷ': x0 = s.sb
            if b == 'I': top_extra = 22
            else: top_extra = 0
            cx = (x0+x1)/2 + {'L': -100, 'd': 40, 'k': 0, 'h': -40, 't': -6, 'r': 10}.get(b, 0)
            if b in 'hl' and not cap: cx = s.sb+s.V/2+6
            parts = [(bn, 0, 0)]; top = (CAP if cap else ASC if b in 'bdhkl' else XH)+(40 if cap else 52)+top_extra; stack = []
            for n in names:
                if n == 'cedilla' and chr(c) in comma_l:
                    if chr(c) == 'ģ': stack.append('commaabove'); continue
                    n = 'commabelow'
                if n == 'ogonek': parts.append(('_'+n, {'a': x1-V*.55, 'A': x1-V*.6, 'u': x1-V*.5, 'U': cx+20, 'i': cx, 'ı': cx, 'I': cx, 'E': x1-V*.8}.get(b, cx+50), 0))
                elif n in BELOW: parts.append(('_'+n, cx+(6 if n != 'commabelow' else 0), (DESC*.0 if b not in 'yg' else 0)))
                else: stack.append(n)
            if 'dotbelow' in names and b == 'y': parts[-1] = ('_dotbelow', x1-V*.9, 0)
            if len(stack) == 2:                      # Vietnamese: the tone sits beside or on top of the circumflex / breve / horn
                a_, t_ = stack; parts.append(('_'+a_, cx, top-10))
                if a_ == 'dieresis': parts.append(('_'+t_, cx+6, top+112))
                elif a_ == 'circumflex' and t_ in ('acute', 'grave', 'hook'): parts.append(('_'+t_, cx+(176*k if t_ != 'grave' else 190*k), top+(92 if not cap else 70)))
                else: parts.append(('_'+t_, cx, top+(176 if a_ == 'circumflex' else 176)))
            elif stack:
                dx = {'acute': 14, 'grave': -14, 'hungarumlaut': 10}.get(stack[0], 0)
                if core: dx -= 10
                parts.append(('_'+stack[0], cx+dx, top-((8 if stack[0] in ('dieresis', 'dotaccent') else 34) if stack[0] in ('dieresis', 'dotaccent', 'macron') and not cap else 14)))
            pad = max([0]+[-(s.box[n][0]+x)+8 for n, x, _ in parts[1:] if x0+x1 < 420]+[s.box[n][2]+x-adv+8 for n, x, _ in parts[1:] if x0+x1 < 420 and n not in ('_ogonek',)])
            if pad: parts = [(n, x+pad, y) for n, x, y in parts]; adv += 2*pad      # wide accents on i, I, l
            nm = f'uni{c:04X}'; s.cmap[c] = nm; s.comp[nm] = (parts, adv)
        # capital sharp s borrows B's structure
        if 0x1E9E not in s.cmap: s.cmap[0x1E9E] = s.cmap[0xDF]


def leg_s(pts): return poly(*pts)
def leg_h(x0, y0, x1, y1, t): return poly((x0, y0-t/2), (x1, y1-t/2), (x1, y1+t/2), (x0, y0+t/2))
def gil_(f, x): return f(x)

GN = {str(i): n for i, n in enumerate('zero one two three four five six seven eight nine'.split())}
GN.update({' ': 'space', '.': 'period', ',': 'comma', '-': 'hyphen'})


# ---------------------------------------------------------------- kerning (design units, both weights)
def kerning(face):
    have = {chr(c): n for c, n in face.cmap.items()}
    def fam(chars):
        """The letters plus every accented form of them."""
        o = []
        for c, n in have.items():
            b = unicodedata.normalize('NFD', c)[0]
            if (c in chars or (b in chars and c.isalpha())) and n not in o: o.append(n)
        return o
    left = {'T': 'TГҐΓ', 'V': 'VУ', 'W': 'W', 'Y': 'YҮ', 'A': 'AΛ', 'L': 'L', 'P': 'P', 'F': 'F', 'K': 'KX', 'R': 'R', 'O': 'ODQ', 'r': 'r', 'v': 'vwy', 'k': 'kx', 'f': 'f', 'o': 'obpeюьбρσ', 'a': 'ahnmли', 'dot': '.,…', 'q': '’”', 'dash': '-–', 'i': 'iјj'}
    right = {'A': 'AДЛΛΔ', 'T': 'T', 'V': 'VУ', 'W': 'W', 'Y': 'Y', 'O': 'OCGQФΘ', 'o': 'oceadqgдлфασω', 'u': 'umnprsивкмнпцшщыьюягηικμπρ', 'v': 'vwy', 'dot': '.,…', 'J': 'J', 't': 't', 'q': '’”', 'dash': '-–', 'x': 'xz', 'i': 'ij'}
    K = '''T A -56;T o -78;T u -62;T v -56;T dot -92;T J -70;T dash -64;T O -14;T x -56
V A -56;V o -38;V u -26;V dot -86;V J -48;V dash -28;V O -12;W A -40;W o -28;W u -18;W dot -62;W J -34;W dash -18
Y A -66;Y o -64;Y u -46;Y v -26;Y dot -92;Y J -62;Y dash -56;Y O -24;Y x -40
A T -56;A V -56;A W -40;A Y -66;A O -14;A v -26;A t -12;A q -70;A o -6
L T -72;L V -62;L W -46;L Y -82;L O -22;L v -38;L q -90;L dash -30;P A -52;P dot -110;P J -62;P o -14
F A -48;F dot -96;F J -58;F o -22;F u -14;K O -26;K o -20;K v -28;K dash -30;R T -14;R V -12;R Y -20;R o -8
O A -14;O T -14;O V -12;O Y -24;O dot -20;O x -6;r dot -72;r o -16;r dash -20;r v 6;v dot -56;v o -10;v dash -8;k o -14;k dash -20;f dot -40;f o -10;f q 26
o T -76;o V -36;o W -26;o Y -62;o v -8;o x -8;o q -14;a T -64;a V -28;a Y -52;a q -16;dot T -80;dot V -80;dot W -60;dot Y -90;dot v -46;dot q -30;q A -60;q o -30;q u -14
dash T -64;dash V -28;dash Y -56;dash v -8;dash x -14
T i 18;V i 16;W i 14;Y i 18;F i 6;f i 40;r i 4;q i 24;i i 22'''   # the petal of i needs air
    f = lambda v: round(v*SCALE)
    out = [f'@L_{k} = [{" ".join(fam(v))}];' for k, v in left.items()]+[f'@R_{k} = [{" ".join(fam(v))}];' for k, v in right.items()]
    pairs = [p.split() for ln in K.split('\n') for p in ln.split(';')]; pairs.sort(key=lambda p: p[0])
    # each letter may sit in one class only per side
    seen = {}
    for k, v in left.items():
        for g in fam(v): assert seen.setdefault(g, k) == k, (g, k)
    return '\n'.join(out)+'\nfeature kern {\n'+'\n'.join(f'  pos @L_{a} @R_{b} {f(int(v))};' for a, b, v in pairs)+'\n} kern;\n'


def build(face, file):
    order = ['.notdef']+[n for n in face.g if n != '.notdef']+list(face.comp)
    glyphs, metrics = {}, {}
    def tt(path, mx=1.4):
        pen = TTGlyphPen(None); q = Cu2QuPen(pen, mx, reverse_direction=True)
        path.draw(TransformPen(q, (SCALE, 0, 0, SCALE, 0, 0))); return pen.glyph()
    nd = SUB(rect(60, 0, 460, CAP), rect(130, 70, 390, CAP-70))
    glyphs['.notdef'] = tt(nd); metrics['.notdef'] = (round(520*SCALE), round(60*SCALE))
    for n, (p, adv) in face.g.items():
        glyphs[n] = tt(soften(_fix(p), *SOFT.get(n, ()))) if p is not None else TTGlyphPen(None).glyph(); metrics[n] = (round(adv*SCALE), 0)
    for n, (parts, adv) in face.comp.items():
        pen = TTGlyphPen(dict.fromkeys(glyphs))
        for b, x, y in parts: pen.addComponent(b, (1, 0, 0, 1, round(x*SCALE), round(y*SCALE)))
        glyphs[n] = pen.glyph(); metrics[n] = (round(adv*SCALE), 0)
    fb = FontBuilder(UPM, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(face.cmap); fb.setupGlyf(glyphs)
    gt = fb.font['glyf']; fb.setupHorizontalMetrics({n: (a, getattr(gt[n], 'xMin', 0) or 0) for n, (a, _) in metrics.items()})
    bold = face.weight >= 700
    fb.setupHorizontalHeader(ascent=ASCENT, descent=DESCENT, lineGap=0)
    fb.setupNameTable({'familyName': 'Battlecross', 'styleName': face.name, 'uniqueFontIdentifier': f'Battlecross-{face.name}-{VERSION}', 'fullName': f'Battlecross {face.name}',
                       'psName': f'Battlecross-{face.name}', 'version': f'Version {VERSION}', 'description': 'The typeface of the game Battlecross.'})
    fb.setupOS2(version=4, sTypoAscender=ASCENT, sTypoDescender=DESCENT, sTypoLineGap=0, usWinAscent=round(1040*SCALE), usWinDescent=round(240*SCALE), sxHeight=round(XH*SCALE), sCapHeight=round(CAP*SCALE),
                usWeightClass=face.weight, fsSelection=0x80 | (0x20 if bold else 0x40), achVendID='BTLX', fsType=0)
    fb.font['head'].macStyle = 1 if bold else 0
    fb.setupPost(keepGlyphNames=False)
    addOpenTypeFeaturesFromString(fb.font, kerning(face))
    fb.font['head'].created = fb.font['head'].modified = 3849984000   # fixed, so a rebuild gives the same bytes
    fb.font.recalcTimestamp = False
    fb.save(file); print(f'{os.path.basename(file)}: {len(face.cmap)} characters, {os.path.getsize(file)/1024:.1f} KB')


if __name__ == '__main__':
    build(Face('Regular', 400, V=144, H=112, G=2, sb=56, sr=26), os.path.join(OUT, 'battlecross-regular.ttf'))
    build(Face('Bold', 700, V=163, H=122, G=15, sb=48, sr=20), os.path.join(OUT, 'battlecross-bold.ttf'))
