"""How well cream and ink words read on each plate of src/assets/guild (its middle): python tools/guild-ui/contrast.py [part …]"""
import glob, os, sys
import numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '../../src/assets/guild')
lin = lambda c: np.where(c / 255 <= 0.04045, c / 255 / 12.92, ((c / 255 + 0.055) / 1.055) ** 2.4)
lum = lambda c: float((lin(np.array(c, float)) * (0.2126, 0.7152, 0.0722)).sum())
con = lambda a, b: (max(a, b) + 0.05) / (min(a, b) + 0.05)
CREAM, INK = lum((0xfd, 0xf4, 0xde)), lum((0x2a, 0x1a, 0x10))
for f in sorted(glob.glob(f'{D}/*.webp')):
    n = os.path.basename(f)[:-5]
    if (sys.argv[1:] and n not in sys.argv[1:]) or (not sys.argv[1:] and not n.startswith(('btn-', 'sq-', 'medal', 'shield'))): continue
    a = np.asarray(Image.open(f).convert('RGB')); h, w = a.shape[:2]
    m = lum(a[int(h * .3):int(h * .7), int(w * .3):int(w * .7)].reshape(-1, 3).mean(0))
    print(f'{n:16} cream {con(m, CREAM):5.2f}  ink {con(m, INK):5.2f}')
