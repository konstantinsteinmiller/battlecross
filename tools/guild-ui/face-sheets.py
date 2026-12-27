"""The portraits' reference sheets (owner, 2026-12-27: every avatar after its sculpt): six figures to a sheet, in the order of faces.json. Who was
sculpted from a painted sheet of its own (`art-3d/sculpt/concepts`) is shown from that sheet, everybody else as the finished sculpt
(`face-refs.mjs`):  python tools/guild-ui/face-sheets.py <folder of face-refs.mjs>"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '../..'); SHEETS = os.path.join(ROOT, 'art-3d/sculpt/concepts'); REFS = sys.argv[1]
# Where head and shoulders are on the figure's own sheet, on a sheet 400 wide. (A person's front view stands on the left.)
PERSON = (24, 12, 140, 128)
AT = {'boss-centaurWarchief': (155, 18, 255, 118), 'boss-chimera': (165, 30, 290, 155), 'boss-cyclops': (152, 38, 252, 138), 'boss-elderTreant': (145, 15, 260, 130), 'boss-emberLord': (147, 25, 257, 135),
      'boss-hydra': (142, 38, 262, 158), 'boss-ironColossus': (125, 32, 250, 157), 'boss-leviathan': (145, 15, 265, 135), 'boss-sphinx': (170, 40, 276, 146), 'boss-tusker': (180, 60, 300, 180), 'boss-voidLord': (145, 12, 265, 132),
      'boss-voidWarden': (20, 12, 144, 136), 'oracle': (148, 12, 258, 122), 'dragon': (0, 50, 110, 160)}
SHEET = {'boss-voidWarden': 'look-warden', 'oracle': 'enemy-nagaOracle', 'dragon': 'enemy-voidDragon'}


def head(name):
    kind = name.replace('boss-', '')
    for stem in ([SHEET[name]] if name in SHEET else [f'enemy-{kind}' if name in AT else f'look-{name}']):
        p = f'{SHEETS}/{stem}.png'
        if os.path.exists(p):
            im = Image.open(p).convert('RGB'); k = im.width / 400
            return im.crop(tuple(round(v * k) for v in AT.get(name, PERSON)))
    for stem in ('hero-f' if name.startswith('hero-f') else f'look-{kind}', f'enemy-{kind}'):
        p = f'{REFS}/{stem}.png'
        if os.path.exists(p): return Image.open(p).convert('RGB')
    raise SystemExit(f'no sculpt for {name}')


for i, names in enumerate(json.load(open(f'{HERE}/faces.json', encoding='utf8')), 1):
    out = Image.new('RGB', (1920, 1080), '#ffffff')
    for k, n in enumerate(names):
        out.paste(head(n).resize((520, 520), Image.LANCZOS), (640 * (k % 3) + 60, 540 * (k // 3) + 10))
    out.save(f'{ROOT}/art-sheets/guild/sculpts-{i}-ref.jpg', quality=90)
    # For the before-and-after report: each figure's old portrait, its sculpt and the new one.
    os.makedirs(f'{ROOT}/reports/ui-guild/faces', exist_ok=True)
    for n in names:
        head(n).resize((240, 240), Image.LANCZOS).save(f'{ROOT}/reports/ui-guild/faces/{n}-sculpt.jpg', quality=88)
        for look, folder in (('old', 'images'), ('new', 'images/guild')):
            p = f"{ROOT}/public/{folder}/{'icons' if n.startswith('boss-') else 'portraits'}/{n}.webp"
            if os.path.exists(p): Image.open(p).convert('RGBA').resize((240, 240), Image.LANCZOS).save(f'{ROOT}/reports/ui-guild/faces/{n}-{look}.webp', quality=88)
print('sheets written')
