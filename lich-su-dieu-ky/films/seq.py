"""Frame sequence at large size: python ../seq.py out.jpg W step t0 t1 [t0 t1 ...]  (rows of 6)"""
import sys
from PIL import Image, ImageDraw
out, W, st = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); T = list(map(float, sys.argv[4:])); F = []
for a, b in zip(T[::2], T[1::2]): F += list(range(int(a * 30), int(b * 30), st))
H = W * 16 // 9; R = (len(F) + 5) // 6; S = Image.new('RGB', (6 * W, R * H))
for i, f in enumerate(F):
    im = Image.open(f'render/frames/{f:05d}.jpg').resize((W, H)); ImageDraw.Draw(im).text((4, 4), f'{f/30:.2f}', fill='red'); S.paste(im, (i % 6 * W, i // 6 * H))
S.save(out, quality=82); print(len(F), S.size)
