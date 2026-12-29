"""python thu.py [i ...] -> render/xem/thu.jpg : xem thử phông và đồ vật, không cần giọng"""
import base64, io, os, runpy, sys
from PIL import Image
a = [int(x) for x in sys.argv[1:]] or None; sys.argv = ['render.py', 'khong']; H = os.path.dirname(os.path.abspath(__file__)); R = runpy.run_path(os.path.join(H, 'render.py'))
g = R['mo'].__globals__; g['TRANG'] = 'phim/tap-06-nha-ma/thu.html'
with R['sync_playwright']() as pw:
    b, pg, logs = R['mo'](pw); L = []
    for i in a or range(pg.evaluate('thu.length')): L.append(Image.open(io.BytesIO(base64.b64decode(pg.evaluate(f'veThu({i})').split(',', 1)[1]))))
    print('\n'.join(l for l in logs if 'rror' in l)[:1200]); b.close()
S = Image.new('RGB', (len(L) * 400, 711)); [S.paste(m.resize((396, 704)), (i * 400, 0)) for i, m in enumerate(L)]; S.save(os.path.join(H, 'render', 'xem', 'thu.jpg'), quality=88)
