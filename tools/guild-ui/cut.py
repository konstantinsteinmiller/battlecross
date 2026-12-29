"""#307: cut the painted sheets of art-sheets/guild (tools/art-desk/ui-307.mjs) into the Guild Enamel interface's parts.

python tools/guild-ui/cut.py [sheet …]

Magenta becomes transparent (with its fringe taken out of the edge colours), each separate shape of a sheet is one part, in reading
order, named below. Parts for borders go to src/assets/guild/<name>.webp (the stylesheet's own), icons, portraits and backdrops to
public/images/guild/{icons,portraits,ui} (the game's drop-in names). `h` is the height a part is saved at: 3 px per CSS px it is
drawn with on a phone, no more.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SRC, PARTS, PUB = f'{ROOT}/art-sheets/guild', f'{ROOT}/src/assets/guild', f'{ROOT}/public/images/guild'

# sheet: (name, height) in reading order; None: not used
SHEETS = {
    'buttons': [('btn-gold', 205), ('btn-blue', 205), ('btn-red', 205), ('btn-green', 205)],
    'squares': [('sq-blue', 240), ('sq-red', 240), ('slot', 240), ('slot-on', 250), ('slot-round', 240), ('sq-gold', 240)],
    'window': [('window', 640)],
    'panels': [('card', 300), ('panel', 300), ('row', 300), ('tip', 300)],
    'titles': [('title-red', 240), ('title-blue', 240), ('ribbon', 240), ('tab-on', 170), ('tab', 170)],
    'badges': [('shield', 220), ('level', 240), ('alert', 160), ('medal', 220), ('coin', 200), ('mana', 100), ('heart', 100), ('corner', 160)],
    'strips': [('label', 180), ('select', 180), ('groove', 120)],
    'controls': [('thumb', 180), ('switch-on', 150), ('switch-off', 150), ('knob', 150), ('key', 180), ('stick', 300), ('pin', 240), ('seal', 200)],
    'avatar': [('avatar', 480)],
    'ornaments': [('scroll', 200), ('rule', 90), ('crest', 200), ('arrow', 200), ('stick-base', 420)],
}
ICONS = {
    'glyphs1': ['pause', 'play', 'close', 'help', 'info', 'sound', 'sound-off', 'back', 'forward', 'replay', 'settings', 'skip-forward', 'check', 'plus', 'range', 'lock', 'star', 'trophy', 'leaderboard', 'chat'],
    'glyphs3': ['@mouse-left', '@mouse-right', '@lesson-arrow', '@cup', 'heart', '=mark-cursor', '=mark-quest', '=mark-seek', '=slot-head', '=slot-main', '=slot-hands', '=slot-feet', '=slot-off', '=slot-body', '=slot-trinket',
                'steering', 'fast-forward', 'scroll', 'warning', 'pickaxe'],
    'glyphs2': ['bag', 'map', 'book', 'sword', 'shield', 'armor', 'boots', 'flask', '=mark-flask-mana', 'chest', 'coin', 'gem', 'gift', 'anvil', 'home', 'bolt', 'skull', '=mark-potion-health', '=mark-potion-mana', None],
}
PICTURES = {'portrait': 'hero-tunic', 'portrait-leather': 'hero-leather', 'portrait-plate': 'hero-plate', 'portrait-robe': 'hero-robe'}
SCENES = [f'arm-{i}' for i in range(1, 6)] + ['opening'] + [f'chapter-{c}' for c in ('1', '2', '3', '4', 'hollows', 'deal')] + [f'ending-{e}' for e in ('order', 'syndicate', 'circle', 'free', 'unbound')] + ['place-' + n for n in 'sunford oakhaven ironhold silverbridge bastion arena plains hollows woods outskirts crags mines tundra temple citadel peak fortress rift'.split()]
BACKDROPS = ['bg-inventory', 'bg-skills', 'bg-trade', 'bg-forge', 'bg-alchemy', 'bg-ore']


def keyed(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g
    alpha = np.clip(1 - (m - 24) / (232 - 24), 0, 1)
    al = np.maximum(alpha, 1e-3)[..., None]
    c = (a - (1 - alpha[..., None]) * np.array([255, 0, 255], np.float32)) / al
    # What is left of the pink on the edge: no part has any of its own.
    edge = (alpha < 1)
    spill = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0, None) * edge
    c[..., 0] -= spill; c[..., 2] -= spill
    alpha[alpha < 0.04] = 0
    return np.dstack([np.clip(c, 0, 255), alpha * 255]).astype(np.uint8)


def boxes(im, least=0.0012):
    """The separate shapes, in reading order (rows first)."""
    al = im[..., 3] > 60
    lab, n = ndimage.label(ndimage.binary_closing(al, iterations=3))
    out = []
    for i, s in enumerate(ndimage.find_objects(lab)):
        if (lab[s] == i + 1).sum() < least * al.size: continue
        out.append([s[1].start, s[0].start, s[1].stop, s[0].stop, i + 1])
    out.sort(key=lambda b: (b[1] + b[3]) / 2)
    rows = []
    for b in out:
        cy = (b[1] + b[3]) / 2
        if rows and cy < rows[-1][0][3] and cy > rows[-1][0][1]: rows[-1].append(b)
        else: rows.append([b])
    return [b for r in rows for b in sorted(r, key=lambda b: b[0])], lab


# Painted, but no rule of the stylesheet asks for them: not shipped (tests/ui/guildUi.test.ts watches it).
UNUSED = {'avatar', 'btn-off', 'btn-teal', 'coin', 'corner', 'crest', 'label', 'ribbon', 'scroll', 'shield-blue', 'slot-on', 'slot-round', 'switch-off', 'switch-on', 'knob', 'medal-teal', 'sq-teal'}


def save(im, path, h=0, q=90, aq=95):
    if os.path.dirname(path) == PARTS and os.path.basename(path)[:-5] in UNUSED: return 'unused'
    if h and im.height > h: im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, quality=q, method=6, alpha_quality=aq)
    return im.size


def square(im, size, fill=0.94):
    """An icon in the middle of a square cell."""
    k = size * fill / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    out = Image.new('RGBA', (size, size)); out.paste(im, ((size - im.width) // 2, (size - im.height) // 2)); return out


# The slots again with their dark inside taken out: a frame laid over what lies in the slot.
HOLLOW = {'slot': 'slot-hollow', 'slot-round': 'slot-round-hollow', 'slot-on': 'slot-on-hollow'}


# The blue enamel in other colours: (dark, middle, light) by its own brightness; the gold rim stays.
TONES = {
    'purple': ((44, 22, 78), (112, 68, 172), (188, 140, 232)), 'orange': ((92, 42, 8), (198, 108, 32), (246, 178, 92)),
    'navy': ((15, 25, 41), (38, 60, 92), (84, 116, 156)), 'off': ((46, 43, 38), (108, 103, 94), (160, 154, 142)),
    'teal': ((10, 60, 56), (34, 138, 126), (98, 204, 188)), 'green': ((10, 62, 42), (40, 142, 100), (104, 214, 160)),
    'red': ((78, 16, 14), (182, 48, 40), (236, 122, 100)), 'gold': ((122, 72, 12), (226, 160, 44), (255, 226, 130)), 'blue': ((16, 40, 88), (46, 104, 184), (124, 182, 240))
}


def toned(im, tone, gain=1.0):
    a = np.asarray(im).astype(np.float32).copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    k = np.clip((b - r) / 34, 0, 1)[..., None]                       # how blue: the enamel, not the rim
    l = np.clip((0.3 * r + 0.55 * g + 0.15 * b) * gain / 165, 0, 1)[..., None]
    lo, mid, hi = (np.array(c, np.float32) for c in TONES[tone])
    c = np.where(l < 0.55, lo + (mid - lo) * l / 0.55, mid + (hi - mid) * (l - 0.55) / 0.45)
    a[..., :3] = a[..., :3] * (1 - k) + c * k
    im = Image.fromarray(a.astype(np.uint8))
    return im if tone == 'gold' else deep(im, k)


def deep(im, k, least=4.7):
    """The enamel (`k`: where) as much darker as cream words on its middle need to read, `least` to 1."""
    a = np.asarray(im).astype(np.float32); h, w = a.shape[:2]
    lin = lambda c: np.where(c / 255 <= 0.04045, c / 255 / 12.92, ((c / 255 + 0.055) / 1.055) ** 2.4)
    lum = lambda c: float((lin(np.asarray(c, float)) * (0.2126, 0.7152, 0.0722)).sum())
    for f in np.arange(1, 0.5, -0.02):
        out = a.copy(); out[..., :3] *= 1 - k * (1 - f)
        if (lum((0xfd, 0xf4, 0xde)) + 0.05) / (lum(out[int(h * .3):int(h * .7), int(w * .3):int(w * .7), :3].reshape(-1, 3).mean(0)) + 0.05) >= least: break
    return Image.fromarray(out.astype(np.uint8))


# The bars, in the pieces `FBar` puts together: the plain bar, and what an elite, a champion and a boss wear over it.
# Boxes in 1344ths of the sheet's width; one unit of a bar's well is 70 of them.
BAR_PIECES = {'bar': (51, 56, 1293, 163), 'bar-mid': (300, 56, 420, 163), 'bar-skull': (47, 189, 236, 381), 'bar-wings': (542, 367, 802, 458),
              'bar-scroll': (452, 551, 892, 628), 'bar-end': (39, 571, 186, 719)}


def no_well(a):
    """An ornament without the bar's dark inside that shows under or beside it."""
    a = a.copy(); dark = (a[..., :3].max(-1) < 78) & (a[..., 3] > 200)
    lab, _ = ndimage.label(ndimage.binary_opening(dark, iterations=3)); edge = np.unique(np.concatenate([lab[-3], lab[:, -3]])); well = np.isin(lab, edge[edge > 0])
    a[..., 3] = (a[..., 3] * (1 - np.clip(ndimage.gaussian_filter(ndimage.binary_dilation(well, iterations=3).astype(np.float32), 1) * 1.1, 0, 1))).astype(np.uint8)
    return a


def hollow(im):
    a = np.asarray(im).copy(); rgb = a[..., :3].astype(int)
    dark = (rgb.max(-1) < 92) & (a[..., 3] > 200)
    lab, _ = ndimage.label(ndimage.binary_opening(dark, iterations=2))
    inside = ndimage.binary_fill_holes(ndimage.binary_closing(lab == lab[a.shape[0] // 2, a.shape[1] // 2], iterations=4))
    # The painted shadow under the rim stays: only a soft step inwards is cut.
    soft = ndimage.gaussian_filter(ndimage.binary_erosion(inside, iterations=3).astype(np.float32), 2)
    a[..., 3] = (a[..., 3] * (1 - np.clip(soft * 1.15, 0, 1))).astype(np.uint8)
    return Image.fromarray(a)


only = sys.argv[1:]
for sheet, names in SHEETS.items():
    p = f'{SRC}/{sheet}.png'
    if (only and sheet not in only) or not os.path.exists(p): continue
    im = keyed(p); bs, lab = boxes(im)
    if len(bs) != len(names): print(f'!! {sheet}: {len(bs)} shapes for {len(names)} names', [b[:4] for b in bs])
    for b, (name, h) in zip(bs, names):
        part = im[b[1]:b[3], b[0]:b[2]].copy()
        part[..., 3][(lab[b[1]:b[3], b[0]:b[2]] != b[4]) & (lab[b[1]:b[3], b[0]:b[2]] > 0)] = 0
        if name == 'btn-green':                                          # painted a mid tone: too pale for cream words
            c = part.astype(np.float32); part = np.array(deep(Image.fromarray(part), np.clip((c[..., 1] - c[..., 0] - 4) / 30, 0, 1)[..., None]))
        w = save(Image.fromarray(part), f'{PARTS}/{name}.webp', h)
        if name in ('btn-blue', 'sq-blue'):
            for tone in TONES:
                if tone in ('red', 'gold', 'blue') or (name == 'btn-blue' and tone == 'green'): continue
                save(toned(Image.fromarray(part), tone), f'{PARTS}/{name.split("-")[0]}-{tone}.webp', h)
        if name == 'medal':
            for tone in TONES:
                if tone != 'navy': save(toned(Image.fromarray(part), tone, 2.1 if tone == 'gold' else 1.75), f'{PARTS}/medal-{tone}.webp', h)
        if name == 'shield':
            for tone in ('red', 'green', 'blue', 'purple'): save(toned(Image.fromarray(part), tone, 1.75), f'{PARTS}/shield-{tone}.webp', h)
        if name in ('scroll', 'crest'):                                  # the ornaments of the old look, by their old names
            save(Image.fromarray(part), f'{PUB}/ui/orn-{"corner" if name == "scroll" else "crest"}.webp', h)
        if name == 'level': save(toned(Image.fromarray(part), 'blue', 1.15), f'{PARTS}/level.webp', h)
        if name in HOLLOW: save(hollow(Image.fromarray(part)), f'{PARTS}/{HOLLOW[name]}.webp', h)
        print(sheet, name, (b[2] - b[0], b[3] - b[1]), '->', w)
# The hero's badge: one painting. The stylesheet's `--b*` shares (`_hero.sass`) are measured on its box, 2513 x 1111.
if os.path.exists(f'{SRC}/statbadge.png') and (not only or 'statbadge' in only):
    im = keyed(f'{SRC}/statbadge.png'); ys, xs = np.where(im[..., 3] > 60); im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    print('statbadge', im.shape[1::-1], save(Image.fromarray(im), f'{PARTS}/badge.webp', 440, 92))
    # The enamel between the frame's rims alone, in ivory white (owner, 2026-12-27): the experience already won. Not the gems, not the shield.
    a = im[:, :928].astype(np.float32); yy, xx = np.mgrid[0:a.shape[0], 0:928]
    k = np.clip((a[..., 2] - a[..., 0] - 6) / 30, 0, 1) * (a[..., 3] / 255) * (yy > 90)
    for x, y in ((475, 95), (88, 526), (860, 526)): k *= np.abs(xx - x) + np.abs(yy - y) > 100
    k *= ~((yy > 740) & (np.abs(xx - 475) < 170))
    l = np.clip((0.3 * a[..., 0] + 0.55 * a[..., 1] + 0.15 * a[..., 2]) / 105, 0, 1)[..., None]
    c = np.array((176, 180, 190), np.float32) * (1 - l) + np.array((255, 253, 246), np.float32) * l
    save(Image.fromarray(np.concatenate([c, np.clip(k * 1.3, 0, 1)[..., None] * 255], -1).astype(np.uint8), 'RGBA'), f'{PARTS}/badge-xp.webp', 440)
if os.path.exists(f'{SRC}/bars.png') and (not only or 'bars' in only):
    im = keyed(f'{SRC}/bars.png'); k = im.shape[1] / 1344
    for name, b in BAR_PIECES.items():
        x0, y0, x1, y1 = (round(v * k) for v in b)
        print('bars', name, save(Image.fromarray(im[y0:y1, x0:x1] if name in ('bar', 'bar-mid') else no_well(im[y0:y1, x0:x1])), f'{PARTS}/{name}.webp', round((b[3] - b[1]) * 1.3), 92))
for sheet, names in ICONS.items():
    p = f'{SRC}/{sheet}.png'
    if (only and sheet not in only) or not os.path.exists(p): continue
    im = keyed(p); H, W = im.shape[:2]; lab, n = ndimage.label(im[..., 3] > 60)
    # Every shape belongs to the cell its middle lies in.
    cells = [[] for _ in range(20)]
    for i, s in enumerate(ndimage.find_objects(lab)):
        if (lab[s] == i + 1).sum() < 60: continue
        cy, cx = (s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2
        cells[min(3, int(cy / H * 4)) * 5 + min(4, int(cx / W * 5))].append(s)
    for name, c in zip(names, cells):
        if not name: continue
        if not c: print('!! empty cell', name); continue
        y0, y1, x0, x1 = min(s[0].start for s in c), max(s[0].stop for s in c), min(s[1].start for s in c), max(s[1].stop for s in c)
        if name[0] == '@':                                               # a picture of `images/ui`: the mice as tall as they are, the others square
            part = Image.fromarray(im[y0:y1, x0:x1])
            save(part if 'mouse' in name else square(part, 256), f'{PUB}/ui/{name[1:]}.webp', 260, 88); continue
        icon = square(Image.fromarray(im[y0:y1, x0:x1]), 192)
        if name == 'coin': save(icon, f'{PUB}/ui/coin.webp', q=88)
        save(icon, f'{PUB}/icons/{name[1:] if name[0] == "=" else "ui-" + name}.webp', q=88)
    print(sheet, len(names), 'icons')
for sheet, name in PICTURES.items():
    p = f'{SRC}/{sheet}.png'
    if (only and sheet not in only) or not os.path.exists(p): continue
    im = keyed(p); bs, _ = boxes(im, 0.01); b = max(bs, key=lambda b: (b[2] - b[0]) * (b[3] - b[1]))
    part = Image.fromarray(im[b[1]:b[3], b[0]:b[2]]); s = max(part.size)
    out = Image.new('RGBA', (s, s)); out.paste(part, ((s - part.width) // 2, s - part.height))
    # Closer to the face: head and shoulders, as large as the small frame of the HUD needs it.
    out = out.crop((round(s * .15), round(s * .05), round(s * .95), round(s * .85)))
    if sheet == 'portrait': save(out.resize((192, 192), Image.LANCZOS), f'{PUB}/icons/ui-hero.webp', q=88)
    print(sheet, save(out, f'{PUB}/portraits/{name}.webp', 384, 88))
# The speakers' faces: six to a sheet, three by two, in the order of faces.json. The inside of a figure stays whole (a purple coat is not
# the background): only what lies within a few pixels of the magenta is half seen through.
# A boss who also speaks has one face for both (`icons/boss-<kind>`: the results, the goal's badge).
BOSS = {'archDemon': 'archDemon', 'banditChief': 'banditChief', 'warlord': 'warlord', 'dragon': 'voidDragon', 'oracle': 'nagaOracle'}
def face(im, name):
    if not name.startswith('boss-'): save(im, f'{PUB}/portraits/{name}.webp', 320, 86)
    if name.startswith('boss-') or name in BOSS: save(im, f"{PUB}/icons/{name if name.startswith('boss-') else 'boss-' + BOSS[name]}.webp", 192, 88)


# Painted down to the belt, with a small face: the share of the height that is head and shoulders.
BUST = {'goblinKing': 0.74, 'trainerAegis': 0.66, 'trainerPyro': 0.8, 'sfShadow': 0.7, 'banditChief': 0.66, 'archDemon': 0.8, 'oracle': 0.7, 'sbMasterBeastcaller': 0.7, 'survivor': 0.68, 'trainerSovereign': 0.72,
        'warlord': 0.72, 'boss-centaurWarchief': 0.6, 'boss-cyclops': 0.6, 'boss-emberLord': 0.62, 'boss-ironColossus': 0.76, 'boss-leviathan': 0.74, 'boss-sphinx': 0.84, 'boss-voidLord': 0.7,
        'boss-voidWarden': 0.72, 'boss-highDemon': 0.84, 'sbMasterPyro': 0.86, 'boss-elderTreant': 0.94}


def figure(im):
    a = im.copy(); solid = ndimage.binary_fill_holes(a[..., 3] > 128); deep_in = ndimage.binary_erosion(solid, iterations=5)
    return a, deep_in


for i, names in enumerate(json.load(open(os.path.join(os.path.dirname(__file__), 'faces.json'), encoding='utf8')), 1):
    p = f'{SRC}/sculpts-{i}.png'
    if (only and f'sculpts-{i}' not in only) or not os.path.exists(p): continue
    raw = np.asarray(Image.open(p).convert('RGB')); im = keyed(p); H, W = im.shape[:2]; _, whole = figure(im)
    # Except where pure magenta shows through, between the hair and a shoulder.
    r, g, b = (raw[..., c].astype(int) for c in range(3)); gap = ndimage.binary_opening((r > 205) & (b > 205) & (g < 70), iterations=2)
    tiny, k = ndimage.label((r > 222) & (b > 222) & (g < 45)); gap |= np.isin(tiny, np.where(np.bincount(tiny.ravel()) > 8)[0][1:])
    whole &= ~ndimage.binary_dilation(gap, iterations=6)
    im[whole, :3] = raw[whole]; im[whole, 3] = 255
    lab, n = ndimage.label(im[..., 3] > 60); at = [None] * 6
    for q, s in enumerate(ndimage.find_objects(lab)):
        size = (lab[s] == q + 1).sum()
        cell = min(1, int((s[0].start + s[0].stop) / 2 / H * 2)) * 3 + min(2, int((s[1].start + s[1].stop) / 2 / W * 3))
        if size > 4000 and (at[cell] is None or size > at[cell][0]): at[cell] = (size, s, q + 1)
    for name, c in zip(names, at):
        if c is None: print('!! no face for', name); continue
        s = c[1]; part = im[s].copy(); part[..., 3][(lab[s] != c[2]) & (lab[s] > 0)] = 0; part = Image.fromarray(part)
        if name in BUST: part = part.crop((0, 0, part.width, round(part.height * BUST[name])))
        # Head and shoulders: as wide as high, the head's top near the upper edge, standing on the lower one.
        side = round(min(part.height * 1.04, max(part.size) * 1.04)); out = Image.new('RGBA', (side, side))
        solid = np.where((np.asarray(part)[:round(part.height * .6), :, 3] > 128).any(0))[0]; mid = (solid[0] + solid[-1]) / 2
        out.paste(part, (round(side / 2 - (mid + part.width / 2) / 2), side - part.height)); face(out, name)
    print(f'sculpts-{i}', names)
# The statuses, emblems, herbs, ores, skills and items: 28 to a sheet, seven by four, in the order of icons.json (`icon-sheets.py`).
def matte(raw, bg=(255, 0, 255)):
    """Cut from the magenta by what the icon's own colour is a few pixels further in, so violet and pink ones keep theirs."""
    a = raw.astype(np.float32); d = np.sqrt(((a - np.array(bg, np.float32)) ** 2).sum(-1)); back = d < 60
    inner = ~ndimage.binary_dilation(back, iterations=4)
    gap, at = ndimage.distance_transform_edt(~inner, return_indices=True)
    own = a[at[0], at[1]] - np.array(bg, np.float32); p = a - np.array(bg, np.float32)
    al = np.clip((p * own).sum(-1) / np.maximum((own ** 2).sum(-1), 1), 0, 1)
    # A line too thin to have an inside: by the pink in it alone.
    thin = gap > 9; al[thin] = np.clip(1 - (np.minimum(a[..., 0], a[..., 2]) - a[..., 1] - 24) / 208, 0, 1)[thin]
    al[inner] = 1; al[al < 0.06] = 0
    c = np.array(bg, np.float32) + p / np.maximum(al, 0.12)[..., None]
    mix = np.clip((al - 0.35) / 0.5, 0, 1)[..., None]; near = np.where(thin[..., None], c, a[at[0], at[1]]); c = near * (1 - mix) + c * mix
    # Its colour then has the ground's pink in it: out.
    spill = np.clip(np.minimum(c[..., 0], c[..., 2]) - c[..., 1], 0, None) * thin; c[..., 0] -= spill; c[..., 2] -= spill
    c[inner] = a[inner]
    return np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)


# Pink of their own next to pink of the ground: the old picture is no guide for these, the ground's is taken out all the same.
GLOWS = {'class-shadow', 'haloWard', 'retribution', 'droneSwarm', 'plasmaCannon', 'summonVanguard', 'orbitalBeam', 'elementalConvergence', 'spellweave', 'thunderStampede', 'risingDragon', 'oraclesHourglass', 'frostfireComet', 'pyroclasm'}


def pinkish(a, tight=1.0):
    """How much of the ground's pink is in a colour, 0 to 1: as much red as blue and far less green. Violet has less red, rose less blue."""
    r, g, b = (a[..., k].astype(np.float32) for k in range(3))
    return np.where((r > b * 0.92 * tight) & (b > r * 0.5) & (r > 150), np.clip(np.minimum(r, b) - g, 0, 255) / 255, 0)


def unglow(part, name):
    """A glow or a white speed line painted over the magenta is pink all through: seen through again, in its own colour. Only what hangs
    together with the outside, and not where the old picture is pink or violet itself."""
    short = name.split('/')[1]; old = f'{ROOT}/public/images/{name}.webp'
    if short not in GLOWS and os.path.exists(old):
        o = np.asarray(Image.open(old).convert('RGBA')); r, g, b = (o[..., k].astype(int) for k in range(3))
        if ((o[..., 3] > 128) & (b > g + 45) & (r > g + 30)).sum() > 0.012 * o.shape[0] * o.shape[1]: return part
    pad = np.pad(part, ((2, 2), (2, 2), (0, 0))); m = pinkish(pad[..., :3], 1.0); al = pad[..., 3] / 255
    hit = (m > 0.16) & (al > 0.05); lab, n = ndimage.label(hit | (al < 0.5)); hit &= np.isin(lab, np.unique(lab[al < 0.05]))
    if hit.sum() < 40: return part
    m = np.where(ndimage.binary_dilation(hit, iterations=3), m, 0); keep = np.clip(1 - m * 1.15, 0, 1); c = pad[..., :3].astype(np.float32)
    own = (c - (1 - keep[..., None]) * np.array((255, 0, 255), np.float32)) / np.maximum(keep, 0.15)[..., None]; own = np.clip(own, 0, 255)
    pad = pad.copy(); on = m > 0; pad[..., :3][on] = own[on]; pad[..., 3] = np.clip(al * keep * 255, 0, 255).astype(np.uint8)
    FIXED.append(short); return pad[2:-2, 2:-2]


FIXED = []


def lit(im):
    """Its lights up to full and its colours a little stronger: at 20 to 50 px on a tile of the same colour a painted icon is dim."""
    a = np.asarray(im).astype(np.float32); c = a[..., :3] / 255; on = a[..., 3] > 128
    if not on.any(): return im
    c = c * min(1.35, 0.98 / max(np.percentile(c.max(-1)[on], 92), 0.3)); grey = c.mean(-1, keepdims=True); c = np.clip(grey + (c - grey) * 1.12, 0, 1) ** 0.88
    return Image.fromarray(np.dstack([c * 255, a[..., 3:]]).astype(np.uint8))


def contour(im, width=5.0, ink=(28, 16, 14)):
    """A dark line round it, so gold stands off a gold tile: drawn small it is a good pixel wide."""
    a = np.asarray(im).astype(np.float32); al = a[..., 3] / 255
    line = np.clip(width + 0.5 - ndimage.distance_transform_edt(al < 0.5), 0, 1) * 0.94
    out = al + line * (1 - al); c = (a[..., :3] * al[..., None] + np.array(ink, np.float32) * (line * (1 - al))[..., None]) / np.maximum(out, 1e-3)[..., None]
    return Image.fromarray(np.dstack([np.clip(c, 0, 255), out * 255]).astype(np.uint8))


def icon(part, name):
    """In the middle of its square, as large as the old one was; a status lies in a round chip, so its corners stay inside it."""
    im = Image.fromarray(part); old = f'{ROOT}/public/images/{name}.webp'; fill = 0.92
    if os.path.exists(old):
        o = Image.open(old).convert('RGBA'); ys, xs = np.where(np.asarray(o)[..., 3] > 60); fill = min(0.96, max(0.84, max(np.ptp(xs), np.ptp(ys)) / o.width))
    if name.startswith('icons/'):
        ys, xs = np.where(part[..., 3] > 60); r = np.hypot(xs - part.shape[1] / 2, ys - part.shape[0] / 2).max() * 2 / max(im.size); fill = min(fill, 1 / r)
    return square(im, 192, fill) if name.startswith('items/') else contour(square(lit(im), 192, min(fill, 0.92)))


for i, names in enumerate(json.load(open(os.path.join(os.path.dirname(__file__), 'icons.json'), encoding='utf8')), 1):
    p = f'{SRC}/icons-{i}.png'
    if (only and f'icons-{i}' not in only and 'icons' not in only) or not os.path.exists(p): continue
    im = matte(np.asarray(Image.open(p).convert('RGB'))); H, W = im.shape[:2]; lab, n = ndimage.label(im[..., 3] > 60)
    cells = [[] for _ in range(28)]; wide = []
    for q, s in enumerate(ndimage.find_objects(lab)):
        if (lab[s] == q + 1).sum() < 60: continue
        cy, cx = (s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2; k = min(3, int(cy / H * 4)) * 7 + min(6, int(cx / W * 7)); cells[k].append((s, q + 1))
        if s[1].stop - s[1].start > W / 7 * 1.12 or s[0].stop - s[0].start > H / 4 * 1.12: wide.append(k + 1)
    if wide: print(f'!! icons-{i}: two have grown together near', wide)
    for name, c in zip(names, cells):
        if not c: print(f'!! icons-{i}: empty cell', name); continue
        y0, y1, x0, x1 = min(s[0].start for s, _ in c), max(s[0].stop for s, _ in c), min(s[1].start for s, _ in c), max(s[1].stop for s, _ in c)
        part = im[y0:y1, x0:x1].copy(); here = lab[y0:y1, x0:x1]; part[..., 3][(here > 0) & ~np.isin(here, [q for _, q in c])] = 0
        save(icon(unglow(part, name), name), f'{PUB}/{name}.webp', q=84)
    if any(cells[len(names):]): print(f'!! icons-{i}: something in an empty cell')
    print(f'icons-{i}', len(names), 'glow freed:' if FIXED else '', *FIXED); FIXED.clear()
# One icon painted again, in four designs: the chosen quarter (0 to 3, row by row), for both looks of the interface.
for sheet, quarter, names in (('icon-firecracker', 2, ('guild/skills/firecracker', 'skills/firecracker')),):
    p = f'{SRC}/{sheet}.png'
    if (only and sheet not in only) or not os.path.exists(p): continue
    im = matte(np.asarray(Image.open(p).convert('RGB'))); H, W = im.shape[0] // 2, im.shape[1] // 2
    part = im[quarter // 2 * H:quarter // 2 * H + H, quarter % 2 * W:quarter % 2 * W + W]; ys, xs = np.where(part[..., 3] > 60)
    part = unglow(part[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(), names[0])
    for n in names: save(contour(square(lit(Image.fromarray(part)), 192, 0.94)), f'{ROOT}/public/images/{n}.webp', q=84)
    print(sheet, *names)
# The poster, the arms on the table (one picture a stage), the chapters' pictures, the edges of the screen.
if os.path.exists(f'{SRC}/wanted.png') and (not only or 'wanted' in only):
    im = keyed(f'{SRC}/wanted.png'); ys, xs = np.where(im[..., 3] > 60)
    print('wanted', xs.max() - xs.min(), ys.max() - ys.min(), save(Image.fromarray(im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]), f'{PUB}/ui/wanted.webp', 760, 88))
def bent(im, dx, dy):
    """The clasped hands pushed aside, the arms bending after them (the painter changes the faces, but hardly the arms). Shares of the width
    and the height; elbows, faces and table stay."""
    a = np.asarray(im).astype(np.float32); h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = (0.49 + dx) * w, (0.42 + dy) * h
    g = np.exp(-(((x - cx) / (0.085 * w)) ** 2 + ((y - cy) / (0.17 * h)) ** 2) / 2)
    at = [y - g * dy * h, x - g * dx * w]
    return Image.fromarray(np.dstack([ndimage.map_coordinates(a[..., c], at, order=1, mode='nearest') for c in range(3)]).astype(np.uint8))


BEND = {'arm-1': (-0.085, 0.075), 'arm-5': (0.085, 0.075), 'arm-2': (-0.045, 0.025), 'arm-4': (0.045, 0.025)}
# Came back in a painted frame: the share cut off on every side.
FRAMED = {'chapter-3': 0.072, 'chapter-deal': 0.118}
for name in SCENES:
    p = f'{SRC}/{name}.png'
    if (only and name not in only) or not os.path.exists(p): continue
    im = Image.open(p).convert('RGB')
    if name in FRAMED: w, h = im.size; m = FRAMED[name]; im = im.crop((round(w * m), round(h * m), round(w * (1 - m)), round(h * (1 - m))))
    if name in BEND: im = bent(im, *BEND[name])
    # A chapter fills the whole screen: at 720 it was blurred on every phone.
    # Seen over the whole screen: made small first, then its edges drawn a little firmer (the sharpness probe called them blurred without).
    if name.startswith(('ending', 'place')):
        h = 1440 if name.startswith('ending') else 1080
        if im.height > h: im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(1.2, 90, 2))
    print(name, save(im, f'{PUB}/ui/{name}.webp', *((1440, 74) if name.startswith(('chapter', 'ending')) else (1080, 74) if name.startswith('place') else (675, 82) if name == 'opening' else (720, 82))))
# The painted edges of the screen (a life running out, frost, venom, fire): the painting on black, over a mist of its own colour that is
# thickest at the rim, or it was lost on bright grass. The middle is clear.
EDGES = {'danger': (0.66, 0.03, 0.06), 'frost': (0.42, 0.74, 0.95), 'venom': (0.16, 0.52, 0.08), 'fire': (0.86, 0.28, 0.02)}
for kind, mist in EDGES.items():
    name = f'edge-{kind}'
    p = f'{SRC}/{name}.png'
    if (only and name not in only) or not os.path.exists(p): continue
    im = Image.open(p).convert('RGB').resize((1280, 720), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255
    y, x = np.mgrid[0:720, 0:1280]
    dx, dy = np.minimum(x, 1279 - x) / 720, np.minimum(y, 719 - y) / 720
    # Round corners: how far in from the rim, the two sides taken together.
    off = 0.34 - np.hypot(np.clip(0.34 - dx, 0, 1), np.clip(0.34 - dy, 0, 1))
    clear = np.clip((0.33 - off) / 0.1, 0, 1)
    al = np.clip((a.max(axis=2) - 0.05) / 0.36, 0, 1) * clear
    c = np.clip(a / np.maximum(al, 0.12)[..., None] * 1.15, 0, 1)
    under = 0.86 * np.clip((0.26 - off) / 0.27, 0, 1) ** 1.5
    # The painting over the mist.
    out = al + under * (1 - al)
    rgb = (c * al[..., None] + np.array(mist, np.float32) * (under * (1 - al))[..., None]) / np.maximum(out, 1e-3)[..., None]
    # (A mist: a third of the size at 60, and nobody sees which is which, #315-3.)
    print(name, save(Image.fromarray((np.dstack([np.clip(rgb, 0, 1), out * 0.97]) * 255).astype(np.uint8), 'RGBA'), f'{PUB}/ui/{name}.webp', 720, 60, 60))
for name in BACKDROPS:
    p = f'{SRC}/{name}.png'
    if (only and name not in only) or not os.path.exists(p): continue
    print(name, save(Image.open(p).convert('RGB'), f'{PUB}/ui/{name}.webp', 1080, 80))
# The town's games (owner, 2026-12-28): pictures of `images/ui`, by the names the games ask for. (name, height) in reading order.
GAMES = {
    'fair-parts': [('ring', 0), ('ring-plate', 150), ('ring-arrow', 110), ('cups-gem', 220), ('whack-mallet', 300), ('whack-star', 260), ('sand-glass', 180), ('smith-hammer', 300)],
    'fair-gauges': [('gauge-sand', 110), ('gauge-power', 620), ('gauge-smith', 130)],
    'ring-heads': [('ring-head', 520), ('ring-head-hit', 520)],
    'whack-imps': [('whack-imp', 340), ('whack-imp-hit', 340), ('whack-gold', 340), ('whack-gold-hit', 340)],
    'cards': [('card-back', 420), ('card-face', 420)],
    # Six designs for the loading bar's marker; the winged one is taken. It is written into the page itself, so it lies beside `splash.css`.
    'loader-gem': [(None, 0), (None, 0), (None, 0), ('loader-gem', 126), (None, 0), (None, 0)],
}
for sheet, names in GAMES.items():
    p = f'{SRC}/{sheet}.png'
    if (only and sheet not in only) or not os.path.exists(p): continue
    im = keyed(p); bs, lab = boxes(im, 0.004); H, W = im.shape[:2]
    if sheet == 'fair-parts': bs.sort(key=lambda b: (int((b[1] + b[3]) / H), b[0] + b[2]))
    if len(bs) != len(names): print(f'!! {sheet}: {len(bs)} shapes for {len(names)} names', [b[:4] for b in bs])
    # Awake and beaten stand on the same spot: cut to one size, foot on foot, middle on middle.
    if sheet == 'ring-heads':
        foot = [((lab[b[3] - 60:b[3] - 20] == b[4]).any(0).nonzero()[0][[0, -1]]).mean() for b in bs]
        half = max(max(f - b[0], b[2] - f) for f, b in zip(foot, bs)); top = max(b[3] - b[1] for b in bs)
        bs = [[round(f - half), b[3] - top, round(f + half), b[3], b[4]] for f, b in zip(foot, bs)]
    for b, (name, h) in zip(bs, names):
        if not name: continue
        part = im[b[1]:b[3], b[0]:b[2]].copy(); here = lab[b[1]:b[3], b[0]:b[2]]; part[..., 3][(here != b[4]) & (here > 0)] = 0
        if name == 'ring':                                               # its far half goes behind the neck it is on, its near half before it
            for half, cutaway in (('ring-back', slice(part.shape[0] // 2, None)), ('ring-front', slice(None, part.shape[0] // 2))):
                a = part.copy(); a[cutaway, :, 3] = 0; print(half, save(Image.fromarray(a), f'{PUB}/ui/{half}.webp', 150, 88))
            continue
        print(sheet, name, save(Image.fromarray(part), 'src/assets/css/guild/loader-gem.webp' if name == 'loader-gem' else f'{PUB}/ui/{name}.webp', h, 70 if name == 'loader-gem' else 88))
for name in ('ring-stall', 'whack-yard', 'memory-table', 'cups-counter', 'battle-table', 'forge-anvil'):
    p = f'{SRC}/{name}.png'
    if (only and name not in only) or not os.path.exists(p): continue
    print(name, save(Image.open(p).convert('RGB'), f'{PUB}/ui/{name}.webp', 1080, 78))   # 720 was stretched on a phone's 3x screen
# The world map's places: each as large as its old picture and on the same foot, so the map's pins and names still fit.
LANDMARKS = {
    'landmarks-1': (4, 2, ['sunford', 'sunford-ruined', 'oakhaven', 'oakhaven-ruined', 'ironhold', 'ironhold-ruined', 'silverbridge', 'bastion']),
    'landmarks-2': (4, 2, ['arena', 'plains', 'hollows', 'woods', 'outskirts', 'crags', 'mines']),
    'landmarks-3': (3, 2, ['tundra', 'temple', 'citadel', 'peak', 'fortress', 'rift']),
}
for sheet, (cols, rows, names) in LANDMARKS.items():
    p = f'{SRC}/{sheet}.png'
    if (only and sheet not in only) or not os.path.exists(p): continue
    os.makedirs(f'{PUB}/landmarks', exist_ok=True)
    im = keyed(p); bs, lab = boxes(im, 0.00002); H, W = im.shape[:2]
    for i, name in enumerate(names):
        # Everything whose middle lies in the cell: a place may have a loose spark or rock.
        mine = [b for b in bs if int((b[0] + b[2]) / 2 / W * cols) == i % cols and int((b[1] + b[3]) / 2 / H * rows) == i // cols]
        x0, y0, x1, y1 = min(b[0] for b in mine), min(b[1] for b in mine), max(b[2] for b in mine), max(b[3] for b in mine)
        part = im[y0:y1, x0:x1].copy(); part[..., 3][~np.isin(lab[y0:y1, x0:x1], [b[4] for b in mine])] = 0
        ox0, oy0, ox1, oy1 = Image.open(f'public/images/landmarks/{name}.webp').convert('RGBA').getchannel('A').getbbox()
        k = min((ox1 - ox0) / (x1 - x0), (oy1 - oy0) / (y1 - y0))
        small = Image.fromarray(part).resize((round((x1 - x0) * k), round((y1 - y0) * k)), Image.LANCZOS)
        out = Image.new('RGBA', (384, 384)); out.paste(small, (round((ox0 + ox1 - small.width) / 2), oy1 - small.height))
        out.save(f'{PUB}/landmarks/{name}.webp', quality=86, method=6); print(sheet, name, small.size)
# The game's logo, as large in its square as the old one.
if (not only or 'wordmark' in only) and os.path.exists(f'{SRC}/wordmark.png'):
    os.makedirs(f'{PUB}/logo', exist_ok=True)
    part = Image.fromarray(keyed(f'{SRC}/wordmark.png')); part = part.crop(part.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    k = min(922 / part.width, 872 / part.height); part = part.resize((round(part.width * k), round(part.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', (1024, 1024)); out.paste(part, ((1024 - part.width) // 2, (1024 - part.height) // 2))
    out.save(f'{PUB}/logo/wordmark.webp', quality=86, method=6); print('wordmark', part.size)
# The world map's painting. It is a tracing of the old one: the ways, the water and the bridges baked from that one hold for it too.
if (not only or 'map' in only) and os.path.exists(f'{SRC}/map.png'):
    im = Image.open(f'{SRC}/map.png').convert('RGB').resize((2048, 1152), Image.LANCZOS); im.save(f'{PUB}/ui/map.webp', quality=80, method=6); print('map', im.size)
