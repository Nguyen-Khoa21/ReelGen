"""python src/sprites.py -> src/sprites/*.png : native-size sprites from the Black Flash short, used by art.py."""
import base64, functools, http.server, os, threading
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Q.extensions_map = {**Q.extensions_map, '.js': 'text/javascript'}
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
    pg = b.new_page(); logs = []
    pg.on('console', lambda m: logs.append(m.text[:500])); pg.on('pageerror', lambda e: logs.append(f'PAGEERROR {e}'))
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/channel_8bit_anime/src/sprites.html')
    try: pg.wait_for_function('window.ready === true', timeout=40000)
    except Exception: print('\n'.join(logs)); raise
    for k in pg.evaluate('Object.keys(window.out)'):
        open(os.path.join(HERE, 'sprites', k + '.png'), 'wb').write(base64.b64decode(pg.evaluate(f'window.out.{k}()').split(',', 1)[1]))
    print('\n'.join(l for l in logs if 'rror' in l) or 'ok'); b.close()
