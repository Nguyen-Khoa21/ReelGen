"""One still per shot, at a fraction of its length: python shotstills.py 0.7 [name-prefix ...] -> render/<STILLS>/ + sheet"""
import json, subprocess, sys, os, re, glob
frac = float(sys.argv[1]); only = sys.argv[2:]
os.environ['STILLS'] = d = os.environ.get('TAG', '') + 'st%02d' % round(frac * 100)      # TAG=a keeps two builders' stills apart
if not os.path.exists('shots.json') or not only:
    o = subprocess.run([sys.executable, 'render.py', '0'], capture_output=True, text=True, encoding='utf-8', errors='replace'); print(o.stderr[-1500:])
    m = re.search(r'^\[\{.*\]$', o.stdout, re.M); open('shots.json', 'w', encoding='utf-8').write(m.group(0))
S = json.load(open('shots.json', encoding='utf-8'))
fr = [int((s['start'] + (s['end'] - s['start']) * frac) * 30) for s in S if not only or any(s['name'].startswith(p) for p in only)]
r = subprocess.run([sys.executable, 'render.py', *map(str, fr)], capture_output=True, text=True, encoding='utf-8', errors='replace')
print(r.stdout[-300:], r.stderr[-1500:])
if r.returncode: sys.exit('RENDER FAILED')
files = [glob.glob(f'render/{d}/still_*{f}.jpg') for f in fr]; files = [sorted(x, key=len)[0] for x in files if x]
for i in range(0, len(files), 10): subprocess.run([sys.executable, 'sheet.py', f'render/{d}/sheet{i//10}.jpg', *files[i:i+10]])
print(fr)
