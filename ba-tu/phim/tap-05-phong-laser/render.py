"""Vẽ khung hình. python render.py xem ten_canh[@giây] ... | python render.py phim [so_may] [f0 f1]"""
import base64, json, mimetypes, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__)); GOC = os.path.normpath(os.path.join(HERE, '..', '..')); HOST = 'http://batu.localhost/'; TRANG = 'phim/tap-05-phong-laser/'
def serve(route):
    u = route.request.url[len(HOST):].split('?')[0]; p = os.path.normpath(os.path.join(GOC, u + ('index.html' if u.endswith('/') else '')))
    if not p.startswith(GOC) or not os.path.isfile(p): return (print('404', u), route.fulfill(status=404))
    route.fulfill(status=200, content_type='text/javascript' if p.endswith('.js') else mimetypes.guess_type(p)[0], body=open(p, 'rb').read())
def mo(pw):
    b = pw.chromium.launch(args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']); pg = b.new_page(); logs = []
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}')); pg.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}')); pg.route(HOST + '**', serve); pg.goto(HOST + TRANG)
    try: pg.wait_for_function('window.ready === true', timeout=20000)
    except Exception: print('\n'.join(logs)); sys.exit(1)
    return b, pg, logs
def ve(pg, n, f, w=1080, h=1920, q=.95): open(f, 'wb').write(base64.b64decode(pg.evaluate('a => renderFrame(...a)', [n, w, h, q]).split(',', 1)[1]))
kieu, *arg = sys.argv[1:] or ['xem']; CANH = json.load(open(os.path.join(HERE, 'canh.json'), encoding='utf-8'))
if kieu == 'xem':  # mỗi cảnh 3 khung nhỏ: đầu, giữa, cuối; hoặc cảnh@giây cho một khung
    from PIL import Image, ImageDraw
    with sync_playwright() as pw:
        b, pg, logs = mo(pw); L = []
        for a in arg or [c['ten'] for c in CANH]:
            ten, _, g = a.partition('@'); c = next(c for c in CANH if c['ten'] == ten); n = c['f1'] - c['f0']
            for f in ([int(float(g) * 30)] if g else [int(n * k) for k in (.08, .5, .94)]):
                p = os.path.join(HERE, 'render', 'xem', f'{ten}_{f:03d}.jpg')
                try: ve(pg, c['f0'] + f, p, 540, 960); L.append((f'{ten} {f/30:.1f}s', p))
                except Exception as e: print(ten, f, str(e)[:400])
        print('\n'.join(l for l in logs if 'rror' in l or 'warn' in l and 'flatShading' not in l)[:1500]); b.close()
    for i in range(0, len(L), 12):
        S = Image.new('RGB', (6 * 324, 2 * 576), '#222'); d = ImageDraw.Draw(S)
        for j, (t, p) in enumerate(L[i:i + 12]): S.paste(Image.open(p).resize((320, 569)), (j % 6 * 324, j // 6 * 576)); y = j // 6 * 576 + int(1300 / 1920 * 569); d.line([(j % 6 * 324, y), (j % 6 * 324 + 12, y)], fill='red', width=3); d.text((j % 6 * 324 + 6, j // 6 * 576 + 4), t, fill='red')
        f = os.path.join(HERE, 'render', 'xem', f'_bang{os.environ.get("BANG", "")}{i // 12 + 1}.jpg'); S.save(f, quality=88); print(f)
elif kieu == 'phim':  # chia cho nhiều máy vẽ, mỗi máy một đoạn liền; khung đã có thì bỏ qua
    k = int(arg[0]) if arg else 3; f0, f1 = (int(arg[1]), int(arg[2])) if len(arg) > 2 else (0, CANH[-1]['f1']); m = [f0 + (f1 - f0) * i // k for i in range(k + 1)]
    m = [m[0]] + [min((c['f0'] for c in CANH), key=lambda x: abs(x - v)) for v in m[1:-1]] + [m[-1]]; t = time.time()
    P = [subprocess.Popen([sys.executable, __file__, 'doan', str(a), str(b)]) for a, b in zip(m, m[1:])]; r = [p.wait() for p in P]; print('xong', r, f'{time.time()-t:.0f}s'); sys.exit(any(r))
elif kieu == 'doan':
    a, z = map(int, arg)
    with sync_playwright() as pw:
        b, pg, logs = mo(pw); t = time.time(); d = 0
        for n in range(a, z):
            f = os.path.join(HERE, 'render', 'frames', f'{n:05d}.jpg')
            if os.path.exists(f): continue
            ve(pg, n, f); d += 1
            if d % 60 == 0: print(f'[{a}-{z}] {n} {(time.time()-t)/d:.2f}s/khung', flush=True)
        print('\n'.join(l for l in logs if 'rror' in l)[:800]); b.close()
