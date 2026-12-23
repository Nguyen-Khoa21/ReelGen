"""Frame-to-frame difference over render/frames. Lists spikes that are not cuts.
usage (from the film folder): python flicker.py"""
import json, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(HERE, "render", "frames")
N = json.load(open(os.path.join(HERE, "timing.json")))
N = N.get("frames", 1835) if isinstance(N, dict) else 1835
CUTS = [f / 30 for f in (101, 157, 279, 342, 430, 465, 526, 649, 691, 756, 809, 843, 905, 945, 999, 1067, 1126, 1206, 1245, 1314, 1390, 1548, 1617, 1738)]

missing = [i for i in range(N) if not os.path.exists(os.path.join(F, f"{i:05d}.jpg"))]
print("frames expected", N, "missing", missing[:10], len(missing))

def load(i):
    im = Image.open(os.path.join(F, f"{i:05d}.jpg"))
    im.draft("RGB", (270, 480))
    return np.asarray(im.convert("RGB").resize((270, 480)), dtype=np.int16)

idx = [i for i in range(N) if i not in set(missing)]
with ThreadPoolExecutor(6) as ex:
    a = np.stack(list(ex.map(load, idx)))
d = np.abs(a[1:] - a[:-1]).mean(axis=(1, 2, 3))
luma = a.mean(axis=(1, 2, 3))
print("mean diff %.2f  median %.2f" % (d.mean(), np.median(d)))
for i in range(len(d)):
    f = idx[i + 1]
    w = np.r_[d[max(0, i - 6):i], d[i + 1:i + 7]]
    m = np.median(w)
    near = any(abs(f - c * 30) <= 10 for c in CUTS)
    if d[i] > 1.2 and d[i] > 2.0 * m:
        print(f"frame {f} t={f/30:.2f} diff {d[i]:.2f} local {m:.2f}", "cut" if near else "<-- NOT A CUT")
fr = np.where(d < 0.05)[0]
print("near-identical neighbours:", len(fr), [idx[i + 1] for i in fr[:20]])
print("luma min/max", luma.min().round(1), luma.max().round(1))
