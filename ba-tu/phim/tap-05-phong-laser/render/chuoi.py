# ghép khung render thành dải: python render/chuoi.py ten f0 f1 buoc
import sys; from PIL import Image, ImageDraw
n, a, b, s = sys.argv[1], *map(int, sys.argv[2:5]); F = list(range(a, b, s)); W, H, C = 300, 533, 8
im = Image.new('RGB', (W * C, H * -(-len(F) // C)))
for i, f in enumerate(F):
    p = Image.open(f'render/frames/{f:05d}.jpg').resize((W, H)); ImageDraw.Draw(p).text((4, 4), str(f), fill='red'); im.paste(p, (i % C * W, i // C * H))
im.save(f'render/xem/_ch_{n}.jpg', quality=85)
