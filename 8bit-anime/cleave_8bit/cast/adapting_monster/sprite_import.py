"""python sprite_import.py <drawing> <name>  -> art/<name>_original.png (untouched copy of the pixels) + art/<name>.png (1 px per drawn pixel, transparent).
For the owner's own drawings of any export size: finds the drawn pixel grid by itself (lines follow the strongest edges). Nothing is redrawn."""
import os, sys
from collections import deque
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); src, name = sys.argv[1], sys.argv[2]; ART = os.path.join(HERE, 'art'); os.makedirs(ART, exist_ok=True)
im = Image.open(src).convert('RGB'); im.save(os.path.join(ART, name + '_original.png')); a = np.array(im).astype(float)
def lines(ax, lo=9, hi=14):                                           # grid lines: best chain of edges with lo..hi px steps
    d = np.abs(np.diff(a, axis=ax)).sum(2).sum(1 - ax); d = d / d.mean(); n = len(d)
    k = np.arange(8, 16, .01); p = k[np.argmax([abs((d * np.exp(2j * np.pi * np.arange(n) / q)).sum()) for q in k])]
    s = np.full(n, -1e9); prev = np.full(n, -1); s[:hi] = d[:hi]
    for i in range(lo, n):
        for st in range(lo, hi + 1):
            j = i - st
            if j >= 0 and s[j] + d[i] - .6 * (st - p) ** 2 > s[i]: s[i] = s[j] + d[i] - .6 * (st - p) ** 2; prev[i] = j
    i = n - hi + int(np.argmax(s[n - hi:])); L = [i]
    while prev[i] >= 0: i = prev[i]; L.append(i)
    L = [v + 1 for v in L[::-1]]; print('axis', ax, 'pitch', round(p, 2), 'cells', len(L) - 1); return L
X, Y = lines(1), lines(0); g = np.zeros((len(Y) - 1, len(X) - 1, 4), np.uint8); g[..., 3] = 255
for y in range(len(Y) - 1):
    for x in range(len(X) - 1): g[y, x, :3] = np.median(a[Y[y] + 3:Y[y + 1] - 3, X[x] + 3:X[x + 1] - 3].reshape(-1, 3), axis=0)
GH, GW = g.shape[:2]; white = g[..., :3].min(2) >= 243; bg = np.zeros((GH, GW), bool); q = deque()
for y in range(GH):
    for x in range(GW):
        if (x in (0, GW - 1) or y in (0, GH - 1)) and white[y, x]: bg[y, x] = True; q.append((y, x))
while q:
    y, x = q.popleft()
    for u, v in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
        if 0 <= u < GH and 0 <= v < GW and white[u, v] and not bg[u, v]: bg[u, v] = True; q.append((u, v))
# enclosed white holes: listed, so the ones that are background can be named on the command line as x,y seeds
seen = bg.copy()
for y in range(GH):
    for x in range(GW):
        if white[y, x] and not seen[y, x]:
            c = [(y, x)]; seen[y, x] = True
            for (r, s_) in c:
                for u, v in ((r + 1, s_), (r - 1, s_), (r, s_ + 1), (r, s_ - 1)):
                    if 0 <= u < GH and 0 <= v < GW and white[u, v] and not seen[u, v]: seen[u, v] = True; c.append((u, v))
            hole = any(f'{s_},{r}' in sys.argv[3:] for r, s_ in c)
            if hole:
                for r, s_ in c: bg[r, s_] = True
            if len(c) > 3: print('enclosed white', len(c), 'cells, seed', f'{x},{y}', 'REMOVED' if hole else 'kept')
edge = np.zeros_like(bg)                                             # pale smear just outside the black outline (export blur): one pass, 1 cell deep
edge[1:] |= bg[:-1]; edge[:-1] |= bg[1:]; edge[:, 1:] |= bg[:, :-1]; edge[:, :-1] |= bg[:, 1:]
smear = edge & ~bg & (g[..., :3].min(2) > 70); print('smear cells cleared', int(smear.sum())); bg |= smear
g[bg] = 0; ys, xs = np.where(~bg); 
s = Image.fromarray(g[ys.min():ys.max() + 1, xs.min():xs.max() + 1]); s.save(os.path.join(ART, name + '.png')); print('sprite', s.size, 'offset', xs.min(), ys.min())
