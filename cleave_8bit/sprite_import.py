"""python sprite_import.py <drawing.png> <name>  -> art/<name>_original.png (untouched copy) + art/<name>.png (1 px per drawn pixel, transparent) + ../refs/characters_8bit/<name>.png
For the owner's own pixel drawings exported at 600x1333 (90x200 drawn pixels). Nothing is redrawn: each drawn pixel keeps its colour."""
import os, shutil, sys
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); src, name = sys.argv[1], sys.argv[2]; ART = os.path.join(HERE, 'art'); os.makedirs(ART, exist_ok=True)
dst = os.path.join(ART, name + '_original.png')
if os.path.abspath(src) != dst: shutil.copyfile(src, dst)
im = Image.open(dst).convert('RGBA'); GW, GH = 90, 200; a = np.array(im); sx, sy = im.width / GW, im.height / GH
g = np.zeros((GH, GW, 4), np.uint8)
for y in range(GH):
    for x in range(GW):
        cx, cy = (x + .5) * sx, (y + .5) * sy; b = a[int(cy) - 1:int(cy) + 2, int(cx) - 1:int(cx) + 2].reshape(-1, 4); g[y, x] = np.median(b, axis=0)   # middle of the cell, clear of soft edges
clear = g[..., 3] < 128; white = clear | (g[..., :3].min(2) >= 250); bg = np.zeros((GH, GW), bool); q = deque()
for y in range(GH):
    for x in range(GW):
        if (x in (0, GW - 1) or y in (0, GH - 1)) and white[y, x]: bg[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for u, v in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if 0 <= u < GH and 0 <= v < GW and white[u, v] and not bg[u, v]: bg[u, v] = True; q.append((u, v))
bg |= clear; g[..., 3] = np.where(bg, 0, 255); g[bg] = 0
left = [(int(x), int(y)) for y, x in np.argwhere(white & ~bg)]; ys, xs = np.where(~bg); s = Image.fromarray(g[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
s.save(os.path.join(ART, name + '.png')); print('sprite', s.size, 'enclosed white cells kept', len(left), left[:40], 'transparent in source', int(clear.sum()))
F = ImageFont.truetype('arialbd.ttf', 24); S = Image.new('RGBA', (1400, 860), '#8f8aa0'); d = ImageDraw.Draw(S)
for k, x, t in ((8, 20, 'Close (8x)'), (4, 700, 'In the film at size 1'), (2, 1080, 'Half size, for checking the outline')): S.alpha_composite(s.resize((s.width * k, s.height * k), Image.NEAREST), (x, 80)); d.text((x, 30), t if k != 2 else 'Small', font=F, fill='#120a10')
S.convert('RGB').save(os.path.join(HERE, '..', 'refs', 'characters_8bit', name + '.png'))
