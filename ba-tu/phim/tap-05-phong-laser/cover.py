"""python cover.py -> ../../videos/tap-05-phong-laser/cover.jpg + render/xem/bia.jpg"""
import base64, io, os, runpy, sys
from PIL import Image
sys.argv = ['render.py', 'khong']; R = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render.py')); HERE = R['HERE']
with R['sync_playwright']() as pw:
    b, pg, logs = R['mo'](pw); pg.evaluate("import('./src/bia.js')")
    im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate('veBia()').split(',', 1)[1]))).convert('RGB'); print('\n'.join(l for l in logs if 'rror' in l)[:800]); b.close()
f = os.path.join(R['GOC'], 'videos', 'tap-05-phong-laser', 'cover.jpg')
for q in (92, 88, 84, 78, 70):
    im.save(f, quality=q)
    if os.path.getsize(f) < 1_950_000: break
S = Image.new('RGB', (1330, 1290), 'white')
for p, z, at in ((im, (720, 1280), (5, 5)), (im.crop((0, 480, 2160, 3360)), (480, 640), (740, 5)), (im, (210, 373), (740, 660)), (im, (110, 196), (970, 660))): S.paste(p.resize(z, Image.LANCZOS), at)
S.save(os.path.join(HERE, 'render', 'xem', 'bia.jpg'), quality=90); print(im.size, os.path.getsize(f) // 1024, 'KB', q)
