"""Render the channel art: python render.py [avatar] [banner] [senateCover]. Serves the ReelGen folder itself on a free local port."""
import base64, functools, http.server, io, os, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(); logs = []
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}')); pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
    pg.add_init_script("addEventListener('error', () => { window.failed = true; })")
    pg.goto(f'http://127.0.0.1:{srv.server_port}/channel/index.html')
    try: pg.wait_for_function('window.ready === true || window.failed', timeout=40000)
    except Exception: print('\n'.join(logs)); raise
    if pg.evaluate('window.failed'): sys.exit('\n'.join(logs))
    for name in sys.argv[1:] or ['avatar', 'banner']:
        im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate(f'window.art.{name}()').split(',', 1)[1]))).convert('RGB')
        if name == 'avatar': im.resize((800, 800), Image.LANCZOS).save(os.path.join(HERE, 'profile-picture.png'), optimize=True)
        elif name == 'senateCover': im.save(os.path.join(ROOT, 'videos', 'short-stories', 'senate-wait', 'cover.jpg'), quality=88)
        else: im.save(os.path.join(HERE, 'banner.jpg'), quality=94, subsampling=0)
    print('\n'.join(l for l in logs if 'error' in l.lower()) or 'ok'); b.close()
