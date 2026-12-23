"""python cover.py  -> render/cover.jpg (2160x3840) + render/cover_check.jpg. Settings: "cover" in timeline.json."""
import base64, functools, http.server, io, os, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
def iter_up(p):                                                      # 8bit-anime folder = nearest folder above that holds node_modules/three, so this kit runs at any depth
    while p != os.path.dirname(p): p = os.path.dirname(p); yield p
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = next(p for p in iter_up(HERE) if os.path.isdir(os.path.join(p, 'node_modules', 'three'))); OUT = os.path.join(HERE, 'render'); os.makedirs(OUT, exist_ok=True)
URL = os.path.relpath(HERE, ROOT).replace(os.sep, '/')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Q.extensions_map = {**Q.extensions_map, '.js': 'text/javascript'}
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 300, 'height': 520}); logs = []
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text[:600]}')); pg.on('pageerror', lambda e: logs.append(f'PAGEERROR error: {e}'))
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/{URL}/index.html')
    try: pg.wait_for_function('window.ready === true', timeout=60000)
    except Exception: print('\n'.join(logs)); raise
    im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate('window.renderCover()').split(',', 1)[1]))).convert('RGB'); b.close()
srv.shutdown()
bad = [l for l in logs if 'error' in l.lower()]; print('\n'.join(bad[:8]) or 'no console errors')
big = im.resize((2160, 3840), Image.NEAREST); path = os.path.join(OUT, 'cover.jpg')   # whole 8 px blocks, no smoothing
for q in (92, 88, 82, 76, 70, 62):
    big.save(path, quality=q, subsampling=0)
    if os.path.getsize(path) < 1_950_000: break
s = Image.new('RGB', (1330, 970), 'white')                       # full, 3:4 crop, phone grid, tiny
for pic, size, at in ((big, (540, 960), (5, 5)), (big.crop((0, 480, 2160, 3360)), (480, 640), (560, 5)), (big, (210, 373), (1060, 5)), (big, (110, 196), (1060, 400))):
    s.paste(pic.resize(size, Image.LANCZOS), at)
s.save(os.path.join(OUT, 'cover_check.jpg'), quality=92)
print(big.size, os.path.getsize(path) // 1024, 'KB, quality', q)
