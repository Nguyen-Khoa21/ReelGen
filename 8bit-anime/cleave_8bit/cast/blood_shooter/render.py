"""python render.py [seconds ...]  -> stills + contact sheet;  no args -> every frame to render/frames.
Starts and stops its own static server (serves the 8bit-anime folder so /node_modules resolves)."""
import base64, functools, http.server, json, os, sys, threading, time
from playwright.sync_api import sync_playwright
def iter_up(p):                                                      # 8bit-anime folder = nearest folder above that holds node_modules/three, so this kit runs at any depth
    while p != os.path.dirname(p): p = os.path.dirname(p); yield p
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = next(p for p in iter_up(HERE) if os.path.isdir(os.path.join(p, 'node_modules', 'three')))
URL = os.path.relpath(HERE, ROOT).replace(os.sep, '/')
TL = json.load(open(os.path.join(HERE, 'timeline.json')))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Q.extensions_map = {**Q.extensions_map, '.js': 'text/javascript'}
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
shard = [int(v) for v in os.environ.get('SHARD', '0/1').split('/')]   # SHARD=1/3 renders every third frame, starting at the second: run shards side by side
secs = [float(a) for a in sys.argv[1:]]; stills = bool(secs)
frames = [min(TL['frames'] - 1, round(s * TL['fps'])) for s in secs] or list(range(int(os.environ.get('FROM', 0)), TL['frames']))[shard[0]::shard[1]]   # FROM=805 re-renders the end only
TAG = os.environ.get('TAG', '')                                       # TAG=ext keeps this run's stills in render/stills_ext + render/sheet_ext.png
ONLY = os.environ.get('ONLY', '')                                     # ONLY=ext or ONLY=ana loads just that half of the film
out = os.path.join(HERE, 'render', ('stills' + ('_' + TAG if TAG else '')) if stills else 'frames'); os.makedirs(out, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 300, 'height': 520}); logs = []
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text[:600]}')); pg.on('pageerror', lambda e: logs.append(f'PAGEERROR error: {e}'))
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/{URL}/index.html?only={ONLY}')
    for _ in range(300):                                              # stop at the first page error instead of waiting for the timeout
        if pg.evaluate('window.ready === true'): break
        if any('error' in l.lower() for l in logs): break
        pg.wait_for_timeout(100)
    if not pg.evaluate('window.ready === true'): print('\n'.join(logs)); b.close(); srv.shutdown(); sys.exit(1)
    t0 = time.time()
    for i, n in enumerate(frames):
        d = pg.evaluate(f'window.renderFrame({n})')
        open(os.path.join(out, f's_{i:02d}.jpg' if stills else f'{n:05d}.jpg'), 'wb').write(base64.b64decode(d.split(',', 1)[1]))
    bad = [l for l in logs if 'error' in l.lower()]
    print('\n'.join(bad[:8]) or 'no console errors'); print(f'{len(frames)} frames in {time.time()-t0:.1f}s'); b.close()
srv.shutdown()
if stills:
    from PIL import Image
    c = min(8, len(frames)); r = -(-len(frames) // c); s = Image.new('RGB', (c * 270, r * 480))
    for i in range(len(frames)): s.paste(Image.open(os.path.join(out, f's_{i:02d}.jpg')).resize((270, 480), Image.BOX), (i % c * 270, i // c * 480))
    s.save(os.path.join(HERE, 'render', 'sheet' + ('_' + TAG if TAG else '') + '.png'))
