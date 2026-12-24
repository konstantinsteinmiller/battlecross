"""Builds Battlecross for the scripts with too many characters to draw by hand:
Chinese (Simplified, Traditional), Japanese, Korean, Thai, Arabic, Devanagari.

The outlines are Noto Sans (SIL Open Font License 1.1, see OFL.txt beside the
fonts), set to Battlecross's weights and re-cut in its manner: upright strokes
end in a slanted, flared top, level strokes in a slanted end. Each file holds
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
                    if i[1]/li > .94: out[c][0] += .07*L; out[c][1] += .14*L; out[b][0] -= .05*L; n += 1
                    elif level and i[0]/li > .94: out[b][0] += .13*L; out[b][1] += .03*L; n += 1
            st = e+1
        for k, p in enumerate(out): co[k] = (round(p[0]), round(p[1]))
        g.coordinates = co; g.recalcBounds(glyf)
    return n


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
    upm = f['head'].unitsPerEm; cuts = recut(f, upm*(.112 if bold else .088), level)
    upm = f['head'].unitsPerEm = round(upm/SIZE.get(code, 1))        # same outlines on a larger em: smaller letters
    # the line box of the Latin face, so a language change moves nothing
    asc, desc = round(1921/2048*upm), -round(436/2048*upm); h, os2 = f['hhea'], f['OS/2']
    h.ascent, h.descent, h.lineGap = asc, desc, 0; os2.sTypoAscender, os2.sTypoDescender, os2.sTypoLineGap = asc, desc, 0
    os2.fsSelection = 0x80 | (0x20 if bold else 0x40); os2.version = max(os2.version, 4); os2.usWeightClass = 700 if bold else 400; f['head'].macStyle = int(bold)
    style = 'Bold' if bold else 'Regular'; nm = f['name']
    for i, v in ((1, family), (2, style), (3, f'{family} {style} 1.000'), (4, f'{family} {style}'), (5, 'Version 1.000'), (6, family.replace(' ', '')+'-'+style), (10, 'Adapted from Noto Sans for the game Battlecross.')): nm.setName(v, i, 3, 1, 0x409)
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
