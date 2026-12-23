"""python characters.py  -> ../refs/characters_8bit/fighter.png + caster.png: clean model sheets of the two recurring characters, drawn by the film's own code."""
import base64, functools, http.server, io, os, threading
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); OUT = os.path.join(ROOT, 'refs', 'characters_8bit'); os.makedirs(OUT, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
Q.extensions_map = {**Q.extensions_map, '.js': 'text/javascript'}
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = """async()=>{const d='/%s/src/',T=await import('three'),{makeExterior}=await import(d+'exterior.js'),{headArt}=await import(d+'head.js'),{drawCaster,CW,CH}=await import(d+'caster.js');
const TL=await(await fetch('/%s/timeline.json')).json(),out={};
const W=430,H=480,R=new T.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:true});R.outputColorSpace=T.LinearSRGBColorSpace;R.setPixelRatio(1);R.setSize(W,H,false);R.setClearColor(0,0);
const e=makeExterior(TL);e.update(.2);const body=e.scene.children.find(c=>c.isGroup&&c.children.length>10);for(const c of e.scene.children)c.visible=c===body;   // t=.2: before the hit, so no cut and no blood
e.cam.left=-107.5;e.cam.right=107.5;e.cam.position.x=-22;e.cam.updateProjectionMatrix();R.render(e.scene,e.cam);out.body=R.domElement.toDataURL();out.head=headArt().toDataURL();
const cast=(n,...a)=>{const q=a[3]||1,c=document.createElement('canvas');c.width=Math.ceil(CW*q);c.height=Math.ceil(CH*q);drawCaster(c.getContext('2d'),...a);out[n]=c.toDataURL();};
cast('rest',0,0,0);cast('raise',1,0,0);cast('flick',1,1,0);return out;}""" % ((os.path.basename(HERE),) * 2)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 300, 'height': 520}); logs = []
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text[:300]}')); pg.on('pageerror', lambda e: logs.append(f'error: {e}'))
    pg.goto(f'http://127.0.0.1:{srv.server_address[1]}/{os.path.basename(HERE)}/index.html'); pg.wait_for_function('window.ready === true', timeout=60000)
    im = {k: Image.open(io.BytesIO(base64.b64decode(v.split(',', 1)[1]))).convert('RGBA') for k, v in pg.evaluate(JS).items()}; b.close()
srv.shutdown(); print('\n'.join(l for l in logs if 'error' in l.lower()) or 'no console errors')
cover = Image.open(os.path.join(HERE, 'render', 'cover.jpg')).convert('RGBA').resize((270, 480), Image.BOX)
F = ImageFont.truetype('arialbd.ttf', 24); f = ImageFont.truetype('consola.ttf', 19); BG = '#8f8aa0'
def sheet(name, size, pics, pal, at):
    s = Image.new('RGBA', size, BG); d = ImageDraw.Draw(s)
    for pic, k, x, y, label in pics:
        q = pic.resize((pic.width * k, pic.height * k), Image.NEAREST); s.alpha_composite(q, (x, y + 34)); d.text((x + 4, y + 4), label, font=F, fill='#120a10')
    x, y = at
    for part, hexes in pal:
        d.text((x, y), part, font=F, fill='#120a10')
        for i, h in enumerate(hexes): d.rectangle((x + i * 92, y + 32, x + i * 92 + 84, y + 72), fill=h); d.text((x + i * 92 + 3, y + 76), h, font=f, fill='#120a10')
        y += 108
    s.convert('RGB').save(os.path.join(OUT, name)); print(name, size)
sheet('fighter.png', (1960, 1520), [(im['body'], 3, 10, 10, 'Film pose, guard up'), (im['head'], 4, 1320, 10, 'Head, profile'), (cover.crop((0, 40, 100, 165)), 3, 960, 10, 'Hurt (cover)')],
      [('Hair', ['#5c4c8a', '#7a6aa8', '#a8a4b8', '#dcdae6', '#f8f8fc', '#ffffff']), ('Skin', ['#a5574a', '#d08468', '#e6a183', '#f5c09f', '#fdd9bd']), ('Eye', ['#0b4f86', '#22b4dc', '#4fe0f0', '#8ff6ff']),
       ('Black tee', ['#08080a', '#19191c', '#303032', '#474747', '#62625f']), ('White trousers', ['#5a5a88', '#8a8fb8', '#c3c7e0', '#f1f2fa', '#ffffff']), ('Sash', ['#050507', '#0e0e12', '#1a1a20', '#2a2a32', '#4c4c58']), ('Shoe', ['#08070d', '#14121b', '#23202c', '#3b3746', '#77728a'])], (1320, 740))
sheet('caster.png', (1960, 1400), [(im['rest'], 4, 0, 10, 'Rest: up 0'), (im['raise'], 4, 640, 10, 'Ready: up 1, flick 0'), (im['flick'], 4, 1290, 10, 'Attack: up 1, flick 1'), (cover.crop((190, 130, 270, 235)), 4, 1500, 920, 'Glare and grin (cover)')],
      [('Hair', ['#3a1019', '#5e1f2c', '#9c3f48', '#c96f72', '#e39a96']), ('Skin', ['#4a2018', '#7c3f28', '#b0664a', '#d58a68', '#ecc79a', '#ecdcb4', '#fbf1d2']), ('Trousers', ['#4a4c6c', '#666a86', '#a8a8ac', '#d8d2dc', '#f4eef4', '#ffffff']), ('Eyes, markings, outline', ['#e8202c', '#f4e8e4', '#241a20', '#161016', '#0c0808'])], (20, 940))
