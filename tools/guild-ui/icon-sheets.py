"""The reference sheets for the Guild Enamel icons (#307): statuses, class emblems, herbs, ores, skills and items, 28 to a sheet, seven by four.
Each cell shows the old painting (or, where that one was cut off, the drawing it was painted from); `icons-N-ref.txt` says in words what it
is, taken from art-sheets/PROMPTS-*.md. The order is kept in icons.json, so a new icon is added at its end:

python tools/guild-ui/icon-sheets.py [--new]        --new: put every icon that is in no sheet yet on new sheets"""
import glob, json, os, re, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(f'{HERE}/../..'); OUT = f'{ROOT}/art-sheets/guild'
COLS, ROWS, CELL = 7, 4, 256
LIST = f'{HERE}/icons.json'

# What each picture is, by its place in the old sheets.
index = {s['id']: s for s in json.load(open(f'{ROOT}/art-sheets/sheet-index.json', encoding='utf8'))['sheets']}
words, drawn = {}, {}
for md in glob.glob(f'{ROOT}/art-sheets/PROMPTS-*.md'):
    for part in re.split(r'^## ', open(md, encoding='utf8').read(), flags=re.M)[1:]:
        m = re.search(r'\((sheet-[\w-]+)\.png', part)
        if not m or m[1] not in index: continue
        cells = index[m[1]]['cells']
        for n, text in re.findall(r'^Panel (\d+) \(row[^)]*\): (.*)$', part, flags=re.M):
            if int(n) <= len(cells): words[cells[int(n) - 1]['target'][7:-5]] = text
for s in index.values():
    for c in s['cells']: drawn.setdefault(c['target'][7:-5], (s, c))


def short(text, most=190):
    """The description without the rules of the old painting style; its colour (a status's own, an item's rarity) and a masterwork's marks stay."""
    full = text; hue = re.search(r'(?:Main colour|where the reference shows one): ([^.]*?#\w{6}\))', text); master = 'masterwork' in text
    text = re.split(r'\.? (?:Main colour|Accent, where|Keep this one|Do NOT)|, finished as a masterwork', text)[0].strip(' .')
    infernal = 'Remade as its Infernal twin' in text
    if infernal: text = text.split('. Remade as its Infernal twin')[0]; most = 120
    if len(text) > most:
        cut = max(text.rfind(p, 60, most) for p in (', ', '; ', ' with ', ' and ')); text = text[:cut if cut > 60 else most]
    # Said in full, or the painter makes them silver and gold (it did, 2026-12-27).
    if infernal: text += ', as its Infernal twin forged by demons: ALL its metal, leather, wood and cloth is scorched to near-black charcoal iron with a dull red edge, never silver, never bright, with glowing red-orange cracks and a few small dark horns or spikes'
    return text + (', as a masterwork: an engraved border line along every edge and a small gem in the middle, trims and that gem clearly in the accent colour' if master else '') + (('; small accents only: ' if 'Accent, where' in full else '; its colour: ') + hue[1] if hue else '')


def picture(name):
    im = Image.open(f'{ROOT}/public/images/{name}.webp').convert('RGBA'); a = np.asarray(im)[..., 3] > 128
    cut = max(a[0].mean(), a[-1].mean(), a[:, 0].mean(), a[:, -1].mean()) > 0.02
    if cut and name in drawn:
        s, c = drawn[name]; p = f"{ROOT}/art-sheets/{s['files']['key']}"
        if os.path.exists(p):
            sheet = Image.open(p).convert('RGB'); k = sheet.width / s['width']
            return sheet.crop(tuple(round(v * k) for v in (c['x'], c['y'], c['x'] + c['w'], c['y'] + c['h']))), True
    return im, cut


if __name__ == '__main__':
    lists = json.load(open(LIST, encoding='utf8')) if os.path.exists(LIST) else []
    if '--new' in sys.argv:
        have = {n for l in lists for n in l}; order = ('status-', 'class-', 'herb-', 'ore-', 'head-')
        files = lambda d: sorted(f[:-5] for f in os.listdir(f'{ROOT}/public/images/{d}') if f.endswith('.webp'))
        names = [f'icons/{f}' for o in order for f in files('icons') if f.startswith(o)]
        # Skills by their class, items by their old sheets: relatives are painted together and look it.
        for d in ('skills', 'items'):
            at = {n: (list(index).index(drawn[n][0]['id']), drawn[n][0]['cells'].index(drawn[n][1])) if n in drawn else (9999, 0) for n in (f'{d}/{f}' for f in files(d))}
            names += sorted(at, key=lambda n: (at[n], n))
        new = [n for n in names if n not in have]
        lists += [new[i:i + COLS * ROWS] for i in range(0, len(new), COLS * ROWS)]
        open(LIST, 'w', encoding='utf8', newline='\n').write('[\n' + ',\n'.join('  ' + json.dumps(l) for l in lists) + '\n]\n')
    cuts, silent = [], []
    for i, l in enumerate(lists, 1):
        sheet = Image.new('RGB', (COLS * CELL, ROWS * CELL), (255, 0, 255)); lines = []
        for k, n in enumerate(l):
            im, cut = picture(n); x, y = k % COLS * CELL, k // COLS * CELL
            if cut: cuts.append(n)
            if n not in words: silent.append(n)
            im = im.resize((round(216 * im.width / max(im.size)), round(216 * im.height / max(im.size))), Image.LANCZOS)
            sheet.paste(im, (x + (CELL - im.width) // 2, y + (CELL - im.height) // 2), im if im.mode == 'RGBA' else None)
            said = words.get(n) or re.sub('([A-Z])', r' \1', n.split('/')[1].split('-')[-1]).lower()
            lines.append(f'row {k // COLS + 1}, column {k % COLS + 1}: {short(said)}')
        sheet.save(f'{OUT}/icons-{i}-ref.jpg', quality=78, subsampling=0)
        open(f'{OUT}/icons-{i}-ref.txt', 'w', encoding='utf8', newline='\n').write('\n'.join(lines))
    print(len(lists), 'sheets', sum(map(len, lists)), 'icons'); print('cut off before:', cuts); print('no words:', len(silent), silent[:40])
