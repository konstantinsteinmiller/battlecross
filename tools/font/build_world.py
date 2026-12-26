"""Builds Battlecross for the scripts with too many characters to draw by hand:
Chinese (Simplified, Traditional), Japanese, Korean, Thai, Arabic, Devanagari.

The outlines are Noto Sans (SIL Open Font License 1.1, see OFL.txt beside the
fonts), set to Battlecross's weights and re-cut in its manner: upright strokes
end in a slanted, flared top, level strokes in a slanted end, every corner is
soft and the dots are round pebbles. Each file holds
only the characters that language's texts use, so a page loads one language.

    python -m venv .venv && .venv/Scripts/pip install fonttools skia-pathops brotli
    .venv/Scripts/python tools/font/build_world.py [out-dir] [code ...]

Run it again when a text brings a new character (tests/ui/fontCoverage.test.ts
says so). The base fonts are downloaded once into the system's temp folder.
"""
import math, os, re, sys, tempfile, urllib.request
from concurrent.futures import ProcessPoolExecutor
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options
from fontTools.varLib import instancer
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../..')
FONTS = os.path.join(ROOT, 'src/assets/css/font')
CACHE = os.path.join(tempfile.gettempdir(), 'battlecross-font-base')
URL = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
R = lambda a, b: ''.join(map(chr, range(a, b+1)))

# code: base font, family, locale file, weights (Regular, Bold), always-in characters, cut level ends, shaped script
SCRIPTS = {
    'zh': ('notosanssc/NotoSansSC%5Bwght%5D.ttf', 'Battlecross SC', 'zh', (620, 820), '年月日上午下时分秒，。！？：；、（）《》“”…', True, False),
    'zh-hant': ('notosanstc/NotoSansTC%5Bwght%5D.ttf', 'Battlecross TC', 'zh-TW', (620, 820), '年月日上午下時分秒，。！？：；、（）「」『』…', True, False),
    'ja': ('notosansjp/NotoSansJP%5Bwght%5D.ttf', 'Battlecross JP', 'ja', (620, 820), R(0x3041, 0x3096)+R(0x30A1, 0x30FC)+'年月日時分秒午前後、。「」『』（）！？：・～…', True, False),
    'ko': ('notosanskr/NotoSansKR%5Bwght%5D.ttf', 'Battlecross KR', 'ko', (640, 850), '년월일시분초오전후「」『』', True, False),
    'th': ('notosansthai/NotoSansThai%5Bwdth,wght%5D.ttf', 'Battlecross TH', 'th', (660, 860), R(0x0E01, 0x0E3A)+R(0x0E3F, 0x0E5B), False, True),
    'ar': ('notosansarabic/NotoSansArabic%5Bwdth,wght%5D.ttf', 'Battlecross AR', 'ar', (640, 840), R(0x0621, 0x063A)+R(0x0640, 0x0652)+R(0x0660, 0x066C)+'،؛؟\u200c\u200d\u200e\u200f', False, True),
    'hi': ('notosansdevanagari/NotoSansDevanagari%5Bwdth,wght%5D.ttf', 'Battlecross HI', 'hi', (640, 840), R(0x0901, 0x0939)+R(0x093C, 0x094D)+R(0x0958, 0x096F)+'\u200c\u200d\u25cc', False, True),
}
SIZE = {'ar': .94, 'hi': .92}         # drawn a little smaller, so its words are no wider than the badges they sit in
# The language picker names every language in its own script: tiny files, so that list never loads a whole language.
NAMES = {'zh': '简体中文繁體日本語', 'ko': '한국어', 'th': 'ไทย', 'ar': 'العربية', 'hi': 'हिन्दी'}


def fetch(path):
    os.makedirs(CACHE, exist_ok=True); f = os.path.join(CACHE, re.sub(r'%5B.*?%5D', '', path.split('/')[-1]))
    if not os.path.exists(f):
        with urllib.request.urlopen(URL+path, timeout=90) as r, open(f+'.part', 'wb') as o: o.write(r.read())
        os.replace(f+'.part', f)
    return f


def locale_chars(code):
    """Every character of a locale file's texts (its comments left out)."""
    raw = open(os.path.join(ROOT, f'src/i18n/locales/{code}.ts'), encoding='utf8').read()
    raw = re.sub(r'/\*.*?\*/', '', raw, flags=re.S); raw = re.sub(r'(?m)^\s*//.*$', '', raw)
    return set(raw)


def recut(font, stem, level):
    """Slants and flares the ends of strokes. An end: a short straight edge between two parallel sides."""
    n = 0; glyf = font['glyf']
    for name in font.getGlyphOrder():
        g = glyf[name]
        if g.numberOfContours <= 0: continue
        co, ends, fl = g.getCoordinates(glyf); src = [tuple(p) for p in co]; out = [list(p) for p in src]; st = 0
        for e in ends:
            m = e-st+1
            if m >= 4:
                P = lambda k: st+k % m
                for k in range(m):
                    a, b, c, d = P(k-1), P(k), P(k+1), P(k+2)
                    if not (fl[b] & 1 and fl[c] & 1): continue
                    v = lambda p, q: (src[q][0]-src[p][0], src[q][1]-src[p][1])
                    i, t, o = v(a, b), v(b, c), v(c, d); li, L, lo = math.hypot(*i), math.hypot(*t), math.hypot(*o)
                    if not (.45*stem < L < 1.45*stem) or li < .3*L or lo < .3*L: continue
                    dot = lambda p, q, x, y: (p[0]*q[0]+p[1]*q[1])/(x*y)
                    if abs(dot(i, t, li, L)) > .3 or abs(dot(t, o, L, lo)) > .3 or dot(i, o, li, lo) > -.9: continue
                    if i[0]*t[1]-i[1]*t[0] >= 0: continue                    # ink lies on the right: only outward ends
                    if i[1]/li > .94: out[c][0] += .09*L; out[c][1] += .20*L; out[b][0] -= .06*L; n += 1
                    elif level and i[0]/li > .94: out[b][0] += .16*L; out[b][1] += .04*L; n += 1
            st = e+1
        for k, p in enumerate(out): co[k] = (round(p[0]), round(p[1]))
        g.coordinates = co; g.recalcBounds(glyf)
    return n


def round_off(font, stem):
    """Softens every corner like the Latin letters': one curve per corner. A dot turns into a pebble."""
    glyf = font['glyf']; hyp = lambda p: math.hypot(*p)
    for name in font.getGlyphOrder():
        g = glyf[name]
        if g.numberOfContours <= 0: continue
        co, ends, fl = g.getCoordinates(glyf); new, nf, ne, st = [], [], [], 0
        for e in ends:
            pts = []                                                    # the contour with its implied points written out
            for k in range(st, e+1):
                a, b = k, st+(k-st+1) % (e-st+1); pts.append((co[a][0], co[a][1], fl[a] & 1))
                if not fl[a] & 1 and not fl[b] & 1: pts.append(((co[a][0]+co[b][0])/2, (co[a][1]+co[b][1])/2, 1))
            st = e+1; m = len(pts); xs, ys = [p[0] for p in pts], [p[1] for p in pts]; w, h = max(xs)-min(xs), max(ys)-min(ys)
            area = sum(xs[k-1]*ys[k]-xs[k]*ys[k-1] for k in range(m))/2
            dot = area < 0 and max(w, h) < 1.8*stem and .68 < w/max(h, 1) < 1.47    # small and about as wide as high
            r0 = stem*(.52 if dot else .24)
            cut = {}
            for k in range(m):
                (px, py, pf), (x, y, f), (nx, ny, nf_) = pts[k-1], pts[k], pts[(k+1) % m]
                if not f: continue
                i, o = (x-px, y-py), (nx-x, ny-y); li, lo = hyp(i), hyp(o)
                if min(li, lo) < 2: continue
                turn = math.degrees(math.atan2(i[0]*o[1]-i[1]*o[0], i[0]*o[0]+i[1]*o[1]))
                if abs(turn) < 32: continue
                r = r0*(1 if turn < 0 else .4)*min(1, math.tan(math.radians(min(abs(turn), 120))/2)**.5)   # ink on the right: a turn to the right sticks out
                # along a line up to its middle; along a curve up to a share of its handle
                cut[k] = (min(r/li, .48 if pf else .42), min(r/lo, .48 if nf_ else .42))
            def lerp(p, q, t): return (p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t)
            out = []
            for k in range(m):
                p, n1, n2 = pts[k], pts[(k+1) % m], pts[(k+2) % m]
                if not p[2]: continue
                t0 = cut[k][1] if k in cut else 0
                if n1[2]:                                               # a line
                    out.append((*lerp(p, n1, t0), 1))
                    if (k+1) % m in cut: out += [(*lerp(n1, p, cut[(k+1) % m][0]), 1), (n1[0], n1[1], 0)]
                else:                                                   # a curve p, n1, n2: keep the part between the two cuts
                    e_ = (k+2) % m; ta, tb = t0/2, 1-(cut[e_][0]/2 if e_ in cut else 0)
                    at = lambda t: lerp(lerp(p, n1, t), lerp(n1, n2, t), t)
                    out += [(*at(ta), 1), (*lerp(lerp(p, n1, ta), lerp(n1, n2, ta), tb), 0)]
                    if e_ in cut: out += [(*at(tb), 1), (n2[0], n2[1], 0)]
            q = [(round(x), round(y), f) for x, y, f in out]; q = [a for a, b in zip(q, q[-1:]+q[:-1]) if a[:2] != b[:2] or a[2] != b[2]]
            # a point half-way between two handles need not be stored
            z = len(q); q = [a for k, a in enumerate(q) if not (a[2] and not q[k-1][2] and not q[(k+1) % z][2] and abs(q[k-1][0]+q[(k+1) % z][0]-2*a[0]) <= 1 and abs(q[k-1][1]+q[(k+1) % z][1]-2*a[1]) <= 1)]
            new += [(x, y) for x, y, _ in q]; nf += [f for *_, f in q]; ne.append(len(new)-1)
        g.coordinates = GlyphCoordinates(new); g.flags = bytearray(nf); g.endPtsOfContours = ne; g.recalcBounds(glyf)
        font['hmtx'][name] = (font['hmtx'][name][0], g.xMin)


def make(code, bold, out, names=False):
    path, family, loc, wghts, extra, level, shaped = SCRIPTS[code]
    latin = set(TTFont(os.path.join(out, 'battlecross-regular.ttf'), lazy=True).getBestCmap())
    want = {ord(c) for c in NAMES[code]} if names else {ord(c) for c in (locale_chars(loc) | set(extra)) if ord(c) not in latin and ord(c) > 32}
    f = TTFont(fetch(path)); have = set(f.getBestCmap()); missing = want-have
    o = Options(); o.layout_features = ['*'] if shaped else []; o.name_IDs = [0, 13, 14]; o.notdef_outline = True; o.hinting = False; o.glyph_names = False
    o.drop_tables += ['vhea', 'vmtx', 'VORG', 'BASE', 'DSIG', 'MVAR']
    s = Subsetter(o); s.populate(unicodes=want & have); s.subset(f)
    w = wghts[bold]; loc_ = {a.axisTag: (w if a.axisTag == 'wght' else 100) for a in f['fvar'].axes}
    f = instancer.instantiateVariableFont(f, loc_, overlap=instancer.OverlapMode.REMOVE)
    upm = f['head'].unitsPerEm; stem = upm*(.112 if bold else .088); cuts = recut(f, stem, level); round_off(f, stem)
    upm = f['head'].unitsPerEm = round(upm/SIZE.get(code, 1))        # same outlines on a larger em: smaller letters
    # the line box of the Latin face, so a language change moves nothing
    asc, desc = round(1921/2048*upm), -round(436/2048*upm); h, os2 = f['hhea'], f['OS/2']
    h.ascent, h.descent, h.lineGap = asc, desc, 0; os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = asc, desc, 0
    os2.fsSelection = 0x80 | (0x20 if bold else 0x40); os2.version = max(os2.version, 4); os2.usWeightClass = 700 if bold else 400; f['head'].macStyle = int(bold)
    style = 'Bold' if bold else 'Regular'; nm = f['name']
    for i, v in ((1, family), (2, style), (3, f'{family} {style} 2.000'), (4, f'{family} {style}'), (5, 'Version 2.000'), (6, family.replace(' ', '')+'-'+style), (10, 'Adapted from Noto Sans for the game Battlecross.')): nm.setName(v, i, 3, 1, 0x409)
    if 'STAT' in f: del f['STAT']
    f['head'].created = f['head'].modified = 3849984000; f.recalcTimestamp = False; f.flavor = 'woff2'
    file = os.path.join(out, f'battlecross-names-{code}.woff2' if names else f'battlecross-{code}-{style.lower()}.woff2'); f.save(file)
    return f'{os.path.basename(file)}: {len(want & have)} characters, {cuts} ends cut, {os.path.getsize(file)/1024:.0f} KB' + (f', NOT IN BASE: {"".join(map(chr, sorted(missing)))}' if missing else '')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); args = sys.argv[1:]
    out = args.pop(0) if args and args[0] not in SCRIPTS else FONTS; codes = args or list(SCRIPTS)
    for c in codes: fetch(SCRIPTS[c][0])
    jobs = [(c, b, out) for c in codes for b in (0, 1)]+[(c, 1, out, True) for c in codes if c in NAMES]
    with ProcessPoolExecutor(6) as ex:
        for f in [ex.submit(make, *j) for j in jobs]: print(f.result())
