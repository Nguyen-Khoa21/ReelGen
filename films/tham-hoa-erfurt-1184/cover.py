"""Render the cover: python cover.py  ->  render/cover.jpg + render/cover_check.jpg"""
import base64, functools, http.server, io, os, sys, threading
from PIL import Image, ImageEnhance
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'render')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=HERE))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 300, 'height': 520}); logs = []
    pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
    pg.add_init_script("addEventListener('error', () => { window.failed = true; })")
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
    pg.wait_for_function('window.ready === true || window.failed', timeout=40000)
    if pg.evaluate('!!window.failed'): sys.exit('\n'.join(logs))
    im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate('window.renderCover()').split(',', 1)[1]))).convert('RGB'); b.close()
im = ImageEnhance.Brightness(im).enhance(1.28)      # the inside of the house is dim at phone size
path = os.path.join(OUT, 'cover.jpg')
for q in (90, 85, 80, 72, 64):
    im.save(path, quality=q)
    if os.path.getsize(path) < 2_000_000: break
sheet = Image.new('RGB', (1330, 1290), 'white')      # full, 3:4 crop, phone size, tiny
for pic, size, at in ((im, (720, 1280), (5, 5)), (im.crop((0, 480, 2160, 3360)), (480, 640), (740, 5)), (im, (210, 373), (740, 660)), (im, (110, 196), (970, 660))):
    sheet.paste(pic.resize(size, Image.LANCZOS), at)
sheet.save(os.path.join(OUT, 'cover_check.jpg'), quality=90)
print(im.size, os.path.getsize(path) // 1024, 'KB', 'quality', q)
