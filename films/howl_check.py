"""Which sounds howl? Longest time a tone between 150 and 1800 Hz is held (gliding allowed), and share of energy in it.
python howl_check.py <film> [...]: ranks every sound that film uses; also draws old/new effects spectrograms."""
import re, sys, os, numpy as np, sfx
from PIL import Image
SR = 48000
def spec(x, n=4096, h=480):
    w = np.hanning(n); x = np.pad(x, n // 2); return np.abs(np.stack([np.fft.rfft(x[i:i + n] * w) for i in range(0, len(x) - n, h)])) ** 2
def howl(x):
    P = spec(x); f = np.fft.rfftfreq(4096, 1 / SR); lo, hi = np.searchsorted(f, [150, 1800]); tot = P.sum(1) + 1e-12; act = tot > tot.max() * 10 ** -2.5
    B = P[:, lo:hi]; k = B.argmax(1); near = np.array([B[i, max(0, j - 2):j + 3].sum() for i, j in enumerate(k)]) / tot
    best = run = 0
    for i in range(1, len(k)):
        ok = act[i] and near[i] > .22 and abs(k[i] - k[i - 1]) <= 1; run = run + 1 if ok else 0; best = max(best, run)
    return best * .01, float(np.median(near[act]))
names = set()
for film in sys.argv[1:]: names |= {n for n in re.findall(r"'(\w+)'", open(film + '/sfx_cues.py', encoding='utf8').read()) if hasattr(sfx, n)}
old = ['cheer', 'laugh', 'gasp', 'grumble', 'bed_crowd', 'bed_street', 'bed_wind', 'tension']; rows = []
for n in sorted(names) + old:
    r = getattr(sfx, n)(3.0) if n.startswith('bed_') else getattr(sfx, n)()[0]; rows.append((*howl(np.asarray(r)), n, 'OLD' if n in old else ''))
for r in sorted(rows, reverse=True): print('%5.2f s held  %4.0f%% of energy  %-13s %s' % (r[0], r[1] * 100, r[2], r[3]))
import subprocess
for film in sys.argv[1:]:
    ims = []
    for v in ('sfx_old', 'sfx'):
        x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{film}/render/vo/{v}.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32)
        P = 10 * np.log10(spec(x, h=1920)[:, :256].T[::-1] + 1e-6); ims.append(np.clip((P + 25) / 55, 0, 1) * 255)
    m = min(i.shape[1] for i in ims); Image.fromarray(np.vstack([ims[0][:, :m], np.full((8, m), 255), ims[1][:, :m]]).astype(np.uint8)).save(f'{film}/render/howl.png')
