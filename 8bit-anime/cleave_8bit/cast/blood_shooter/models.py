"""python models.py s|c -> render/model_<m>.png : model sheet of one character, 3 px per cell"""
import http.server,functools,threading,os,sys
from playwright.sync_api import sync_playwright
H=ROOT=os.path.dirname(os.path.abspath(__file__))
while not os.path.isdir(os.path.join(ROOT,'node_modules','three')):ROOT=os.path.dirname(ROOT)
os.makedirs(os.path.join(H,'render'),exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
Q.extensions_map={**Q.extensions_map,'.js':'text/javascript'}
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1070,'height':1030});g.on('pageerror',lambda e:print('ERR',e));g.on('console',lambda m:print(m.text))
    g.goto(f'http://127.0.0.1:{s.server_address[1]}/{os.path.relpath(H,ROOT).replace(os.sep,'/')}/models.html?m={sys.argv[1]}');g.wait_for_function('window.ready===true');g.screenshot(path=os.path.join(H,'render',f'model_{sys.argv[1]}.png'));b.close()
s.shutdown()
