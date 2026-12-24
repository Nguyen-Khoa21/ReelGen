"""Capture deterministic frames: python render.py [frame ...]  (no args = every frame in timing.json)."""
import base64, json, sys, os, time
from playwright.sync_api import sync_playwright

import film_config
URL = f'http://localhost:{film_config.PORT}/index.html?m=' + os.environ.get('MOD', 'main')     # MOD=test_x renders src/test_x.js instead of the film
STILLS = os.environ.get('STILLS', '')                                           # sub-folder of render/ for stills
OUT = os.path.join(os.path.dirname(__file__), 'render', 'frames')
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'timing.json')))['frames']
rng = [a for a in sys.argv[1:] if '-' in a]     # "0-599" = render that chunk of the film (several can run side by side)
frames = [int(a) for a in sys.argv[1:] if '-' not in a] or list(range(N))
if rng: a, b = map(int, rng[0].split('-')); frames = list(range(a, min(b, N - 1) + 1))
stills = bool(sys.argv[1:]) and not rng
os.makedirs(OUT, exist_ok=True); SD = os.path.join(os.path.dirname(OUT), STILLS); os.makedirs(SD, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 300, 'height': 520})
    logs = []
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}'))
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
    for k in range(8):                          # several chunks starting together can overrun the small static server: reload the page
        logs.clear()
        try:
            pg.goto(URL); pg.wait_for_function('window.ready === true', timeout=25000 if k > 5 else 8000); break
        except Exception:
            if k == 7: print('\n'.join(logs)); raise
            time.sleep(1.5)
    print('renderer:', pg.evaluate("(() => { const gl = document.querySelector('canvas').getContext('webgl2'); const e = gl.getExtension('WEBGL_debug_renderer_info'); return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a'; })()"))
    print(pg.evaluate('JSON.stringify(window.shotsInfo)'))
    t0 = time.time()
    for n in frames:
        url = pg.evaluate(f'window.renderFrame({n})')
        name = f'still_{n:03d}.jpg' if stills else f'{n:05d}.jpg'
        with open(os.path.join(OUT if not stills else SD, name), 'wb') as f:
            f.write(base64.b64decode(url.split(',', 1)[1]))
        if not stills and n % 30 == 0: print(f'frame {n}  {time.time() - t0:.1f}s', flush=True)
    errs = [l for l in logs if 'error' in l.lower()]
    if errs: print('\n'.join(errs[:20]))
    print(f'done {len(frames)} frames in {time.time() - t0:.1f}s')
    b.close()
