"""Caption check on stills, before the full render: python capstills.py 0-809 [1206-1244 ...]
Renders one still at the middle of each caption card, burns the caption in, writes render/capcheck/sheet_N.jpg"""
import glob, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, 'render', 'capcheck'); shutil.rmtree(D, ignore_errors=True)
rg = [tuple(map(int, a.split('-'))) for a in sys.argv[1:]]
s = lambda t: sum(float(x) * m for x, m in zip(t.split(':'), (3600, 60, 1)))
ev = [l.split(',', 9) for l in open(os.path.join(H, 'render', 'captions.ass'), encoding='utf-8') if l.startswith('Dialogue')]
fr = [f for f in (int((s(e[1]) + s(e[2])) / 2 * 30) for e in ev) if any(a <= f <= b for a, b in rg)]
r = subprocess.run([sys.executable, os.path.join(H, 'render.py'), *map(str, fr)], env={**os.environ, 'STILLS': 'capcheck'}, capture_output=True, text=True); print(r.stdout[-300:], r.stderr[-800:])
def burn(f):
    subprocess.run(['ffmpeg', '-y', '-nostdin', '-loglevel', 'error', '-i', f'capcheck/still_{f:03d}.jpg', '-vf', f'setpts=PTS+{f/30:.4f}/TB,ass=captions.ass:fontsdir=fonts,scale=360:640', '-frames:v', '1', f'capcheck/c_{f:05d}.jpg'], cwd=os.path.join(H, 'render'), check=True)
with ThreadPoolExecutor(5) as ex: list(ex.map(burn, fr))
fs = sorted(glob.glob(os.path.join(D, 'c_*.jpg')))
for k in range(0, len(fs), 20):
    g = fs[k:k + 20]; im = Image.new('RGB', (1800, 640 * ((len(g) + 4) // 5))); d = ImageDraw.Draw(im)
    for i, f in enumerate(g): im.paste(Image.open(f), (i % 5 * 360, i // 5 * 640)); d.text((i % 5 * 360 + 6, i // 5 * 640 + 6), f[-9:-4], fill='yellow')
    im.save(os.path.join(D, f'sheet_{k // 20}.jpg'), quality=88)
print(len(fs), 'cards')
