"""Shared sound effects for the Lich Su Dieu Ky films, synthesised with numpy (no samples, no licences).

Every sound returns (mono float array, hit): `hit` is the second inside the sound that must land on the
picture (the splash itself, not the air before it). sfx_mix.py levels each sound, so amplitudes here are free.
A real recording can replace any sound: put it at films/sfx_real/<name>.wav and it is used instead.
"""
import numpy as np
SR = 48000
_r = np.random.default_rng(7)

def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return _r.standard_normal(int(d * SR))
def sm(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def pts(t, *p): return np.interp(t, [a for a, _ in p], [b for _, b in p])
def phase(f): return 2 * np.pi * np.cumsum(f) / SR
def wob(d, hz, seed=0):
    """Slow random curve, about unit size, changing `hz` times a second."""
    k = max(4, int(d * hz) + 3); v = np.random.default_rng(seed + 11).standard_normal(k)
    x = np.linspace(0, k - 1, int(d * SR)); i = np.minimum(x.astype(int), k - 2)
    return v[i] + (v[i + 1] - v[i]) * sm(x - i)

def eq(x, fn):
    n = len(x); m = 2 ** int(np.ceil(np.log2(n + SR // 4)))
    return np.fft.irfft(np.fft.rfft(x, m) * fn(np.fft.rfftfreq(m, 1 / SR)), m)[:n]
def band(x, lo=0, hi=0, o=4):
    def f(q):
        g = np.ones_like(q)
        if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(q, 1e-3)) ** (2 * o))
        if hi: g *= 1 / np.sqrt(1 + (q / hi) ** (2 * o))
        return g
    return eq(x, f)
def formants(x, F):
    return eq(x, lambda q: sum(g / (1 + ((q - f) / (b / 2)) ** 2) for f, b, g in F))
def moving(x, gain, win=2048):
    """Time-varying filter: gain(seconds, freqs) -> magnitude."""
    h = win // 4; w = np.hanning(win + 1)[:win]; X = np.pad(x, (win, win)); out = np.zeros_like(X); q = np.fft.rfftfreq(win, 1 / SR)
    for s in range(0, len(X) - win, h):
        out[s:s + win] += np.fft.irfft(np.fft.rfft(X[s:s + win] * w) * gain((s + win / 2 - win) / SR, q), win) * w
    return out[win:win + len(x)] / 1.5
def room(x, size=0.5, wet=0.2, lo=200, hi=5000):
    d = T(size); ir = band(np.random.default_rng(3).standard_normal(len(d)) * np.exp(-6.9 * d / size), lo, hi, 2); ir /= np.sqrt((ir ** 2).sum())
    n = len(x) + len(ir); m = 2 ** int(np.ceil(np.log2(n)))
    y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:n]; y[:len(x)] += x / wet if wet else x; return y * (wet or 1)
def lay(d, *parts):
    y = np.zeros(int(d * SR))
    for at, x, g in parts:
        i = int(at * SR); e = min(len(y), i + len(x))
        if e > i: y[i:e] += x[:e - i] * g
    return y
def nrm(x): return x / (np.abs(x).max() + 1e-9)
def ping(f, d, dec, up=0): t = T(d); return np.sin(phase(f * (1 + up * t))) * np.exp(-t / dec) * sm(t / 0.0015)

# ---------- animals ----------
def _roar(d, f0, open_, env, seed, rough=1.0):
    t = T(d); f = pts(t, *f0) * (1 + 0.05 * wob(d, 14, seed) + 0.03 * wob(d, 60, seed + 1)); p = phase(f)
    pulse = np.exp(-((p / (2 * np.pi)) % 1) * 7) - 0.14                       # vocal-fold pulses
    sub = 1 + 0.45 * rough * np.sin(p / 2 + 0.4) + 0.3 * rough * np.sin(p / 3)  # period doubling = growl
    br = noise(d) * (0.35 + 0.65 * np.exp(-((p / (2 * np.pi)) % 1) * 4))        # breath gated by the folds
    src = pulse * sub * (1 + 0.25 * wob(d, 30, seed + 2)) + 0.38 * rough * br
    o = lambda s: float(np.interp(s, [a for a, _ in open_], [b for _, b in open_]))
    def g(s, q):                                                               # mouth opens: formants rise
        k = o(s); y = 0.02
        for fr, bw, a in [(210 + 330 * k, 170, 1), (620 + 640 * k, 260, 0.85 * (0.4 + k)), (1700 + 700 * k, 600, 0.55 * k), (3300, 1500, 0.24 * k)]:
            y = y + a / (1 + ((q - fr) / (bw / 2)) ** 2)
        return y * (q > 55)
    x = moving(src, g); x = x / np.sqrt((x ** 2).mean()) * 0.5
    return np.tanh(2.2 * x * pts(t, *env)) * sm(pts(t, *env) * 4)
def roar():
    x = _roar(1.35, [(0, 82), (0.22, 142), (0.5, 128), (1.35, 58)], [(0, 0.1), (0.18, 0.95), (0.55, 0.85), (1.1, 0.15)],
              [(0, 0), (0.1, 0.75), (0.24, 1), (0.6, 0.85), (1.0, 0.32), (1.35, 0)], 1); return room(x, 0.9, 0.16), 0.14
def roar_short():
    x = _roar(0.72, [(0, 96), (0.12, 165), (0.72, 70)], [(0, 0.2), (0.1, 1), (0.6, 0.2)], [(0, 0), (0.05, 0.9), (0.12, 1), (0.4, 0.55), (0.72, 0)], 5)
    return room(x, 0.6, 0.14), 0.07
def growl():
    x = _roar(1.25, [(0, 44), (0.5, 52), (1.25, 40)], [(0, 0.15), (0.6, 0.38), (1.25, 0.1)], [(0, 0), (0.25, 0.8), (0.8, 1), (1.25, 0)], 9, 1.3)
    return room(x, 1.1, 0.25), 0.25
def whimper():                                                                 # a hungry, weak tiger
    x = _roar(0.75, [(0, 150), (0.2, 235), (0.75, 120)], [(0, 0.1), (0.25, 0.45), (0.75, 0)], [(0, 0), (0.12, 0.8), (0.4, 0.6), (0.75, 0)], 13, 0.45); return x, 0.12
def _trump(d, f0, env, seed):
    t = T(d); f = pts(t, *f0) * (1 + 0.012 * np.sin(2 * np.pi * 27 * t) + 0.02 * wob(d, 22, seed)); p = phase(f)
    lip = np.tanh(3.2 * (np.sin(p) + 0.35 * np.sin(2 * p + 0.6)) + 0.5) + 0.22 * np.sin(p / 2)   # brassy lip buzz
    src = lip * (1 + 0.28 * np.sin(2 * np.pi * 54 * t + 1.5 * wob(d, 9, seed))) + 0.16 * noise(d) * (1 + lip)
    x = formants(src, [(620, 420, 0.8), (1250, 600, 1), (2300, 900, 0.75), (3900, 1500, 0.28)]); e = pts(t, *env)
    return np.tanh(1.6 * x / np.abs(x).max() * 1.6) * e * e
def trumpet():
    x = _trump(1.1, [(0, 330), (0.1, 560), (0.3, 690), (0.62, 640), (0.85, 760), (1.1, 430)], [(0, 0), (0.05, 0.85), (0.3, 1), (0.6, 0.86), (0.85, 0.95), (1.1, 0)], 2); return room(x, 1.0, 0.18), 0.06
def trumpet_happy():
    a = _trump(0.26, [(0, 420), (0.1, 640), (0.26, 560)], [(0, 0), (0.04, 0.9), (0.18, 0.9), (0.26, 0)], 4)
    b = _trump(0.55, [(0, 470), (0.12, 820), (0.35, 860), (0.55, 560)], [(0, 0), (0.05, 1), (0.35, 0.9), (0.55, 0)], 6); return room(lay(0.9, (0, a, 0.8), (0.27, b, 1)), 0.8, 0.16), 0.05
def _sq(d, a, b, seed):
    t = T(d); u = t / d; f = (a + (b - a) * np.sin(np.pi * np.minimum(1, u * 1.15)) ** 0.8) * (1 + 0.02 * wob(d, 90, seed)); p = phase(f)
    return (np.sin(p) + 0.32 * np.sin(2 * p) + 0.12 * np.sin(3 * p) + 0.05 * noise(d)) * np.sin(np.pi * u) ** 0.6
def squeak(): return lay(0.34, (0, _sq(0.09, 2300, 3300, 1), 0.8), (0.15, _sq(0.12, 2500, 3900, 2), 1)), 0.03
def squeak2(): return lay(0.2, (0, _sq(0.14, 2100, 2950, 5), 1)), 0.04
def squeaks():                                                                 # a whole colony
    q = np.random.default_rng(21); y = [(a, _sq(q.uniform(0.05, 0.13), q.uniform(1900, 2600), q.uniform(2700, 4300), i), q.uniform(0.25, 1)) for i, a in enumerate(np.sort(q.uniform(0, 1.15, 17)))]
    return room(lay(1.35, *y), 0.5, 0.2), 0.05
def pup(): return lay(0.16, (0, _sq(0.09, 3100, 4600, 8), 1)), 0.03
def pant():                                                                    # effort of a running animal
    e = lambda: nrm(formants(noise(0.16), [(700, 500, 1), (1700, 900, 0.5)])) * np.sin(np.pi * T(0.16) / 0.16) ** 2
    return lay(0.7, (0, e(), 1), (0.25, e(), 0.8), (0.48, e(), 0.9)), 0.05

# ---------- hits ----------
def phone(x, g=1.0):
    """Phone speakers play nothing under ~250 Hz: thin the sub and add its overtones so the hit is still heard."""
    x = nrm(x); hi = band(np.tanh(7 * band(x, 0, 260)), 260, 1500, 2); return nrm(eq(x, lambda q: 1 / (1 + (130 / np.maximum(q, 1)) ** 2)) + g * 1.1 * hi)
def thud():
    t = T(0.55); b = np.sin(phase(48 + 95 * np.exp(-t / 0.045))) * np.exp(-t / 0.13); k = band(noise(0.55), 180, 1500, 2) * np.exp(-t / 0.035)
    return room(phone(np.tanh(2.4 * b) * 0.9 + 1.6 * k), 0.4, 0.12), 0.006
def boom():
    t = T(1.3); b = np.sin(phase(42 + 80 * np.exp(-t / 0.07))) * np.exp(-t / 0.36); k = band(noise(1.3), 120, 1100, 2) * np.exp(-t / 0.09)
    d = band(noise(1.3), 300, 3500, 2) * np.exp(-t / 0.35) * 0.16; return room(phone(np.tanh(3 * b) + 1.7 * k + 2 * d), 1.2, 0.2), 0.008
def drum():                                                                    # big court drum
    t = T(1.0); f = 84 * (1 + 0.5 * np.exp(-t / 0.03)); y = np.sin(phase(f)) * np.exp(-t / 0.3) + 0.55 * np.sin(phase(f * 1.59)) * np.exp(-t / 0.16) + 0.4 * np.sin(phase(f * 2.3)) * np.exp(-t / 0.09)
    return room(phone(np.tanh(1.8 * y) + 0.8 * band(noise(1.0), 500, 2600, 2) * np.exp(-t / 0.012)), 0.9, 0.18), 0.005
def gong():
    t = T(2.4); y = sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t / d) for i, (f, a, d) in enumerate([(148, .3, 1.0), (207, .45, .8), (311, .8, .7), (446, .5, .55), (612, .42, .42), (873, .3, .33), (1260, .22, .24), (1790, .14, .16)]))
    return room(y * (1 - 0.35 * np.exp(-t / 0.05)) + 0.2 * band(noise(2.4), 900, 4000) * np.exp(-t / 0.05), 1.2, 0.12), 0.006
def wood():                                                                    # a sign board landing
    t = T(0.3); y = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in [(196, 1, .05), (415, .8, .04), (780, .55, .024), (1390, .3, .014)])
    return room(np.tanh(1.8 * y) + 0.7 * band(noise(0.3), 700, 5000, 2) * np.exp(-t / 0.007), 0.35, 0.14), 0.003
def sign():
    w, _ = whoosh_s(); k, _ = wood(); r = nrm(k) * 0.35
    return lay(0.75, (0, nrm(w), 0.4), (0.16, nrm(k), 1), (0.255, r, 1)), 0.163
def stamp():
    k, _ = wood(); t, _ = thud(); return lay(0.6, (0, nrm(t), 1), (0.002, nrm(k), 0.55)), 0.008
def bone():
    y = lay(0.22, *[(a, band(noise(0.03), 1100, 7500, 2) * np.exp(-T(0.03) / d), g) for a, d, g in [(0, .003, .5), (.018, .006, 1), (.041, .003, .55), (.066, .004, .35)]])
    return room(y + lay(0.22, (0.018, ping(620, 0.1, 0.014), 1.4)), 0.25, 0.12), 0.02
def snip():
    m = lambda f: ping(f, 0.09, 0.016) + 0.7 * ping(f * 1.47, 0.09, 0.012) + band(noise(0.09), 2800, 9000) * np.exp(-T(0.09) / 0.006) * 0.8
    sl = band(noise(0.09), 3200, 9500) * np.sin(np.pi * T(0.09) / 0.09) ** 2 * 0.25; return lay(0.25, (0, sl, 1), (0.085, m(3150), 1)), 0.088
def snap_rope():
    t = T(0.5); c = band(noise(0.5), 500, 8000, 2) * np.exp(-t / 0.009) * 1.6; tw = np.sin(phase(210 + 240 * np.exp(-t / 0.05))) * np.exp(-t / 0.07) * 0.8
    return room(np.tanh(c + tw), 0.5, 0.16), 0.003
def creak_rope():
    d = 0.55; t = T(d); f = 34 + 48 * (t / d) ** 2 + 5 * wob(d, 25, 3); tick = np.exp(-((phase(f) / (2 * np.pi)) % 1) * 22)
    return formants(tick * (1 + 0.4 * noise(d)), [(560, 160, 1), (1150, 260, .8), (2300, 500, .4)]) * pts(t, (0, 0), (0.1, .5), (0.5, 1), (d, .2)), 0.5
def creak_door():
    d = 0.75; t = T(d); f = pts(t, (0, 26), (0.25, 58), (0.5, 88), (d, 48)) + 7 * wob(d, 22, 8); tick = np.exp(-((phase(f) / (2 * np.pi)) % 1) * 16)
    y = formants(tick * (1 + 0.5 * noise(d)), [(410, 90, 1), (830, 130, 1), (1560, 260, .7), (2600, 500, .3)]) * pts(t, (0, 0), (.06, .7), (.5, 1), (d, 0)); return room(y, 0.9, 0.2), 0.04
def scratch():
    y = [(i * 0.012, band(noise(0.42), 1500 + 500 * i, 5200 + 700 * i, 2) * (0.5 + 0.5 * np.clip(wob(0.42, 90, i), -1, 1)) * np.sin(np.pi * np.sqrt(T(0.42) / 0.42)), 0.6) for i in range(4)]
    return room(lay(0.5, *y), 1.0, 0.25), 0.05

# ---------- air, water, dust ----------
def _wh(d, a, b, pk):
    t = T(d); o = lambda s: a * (b / a) ** np.sin(np.pi * np.clip(s / d, 0, 1) * 0.9)
    return moving(noise(d), lambda s, q: np.exp(-(np.log2(np.maximum(q, 20) / o(s)) / 0.75) ** 2), 1024) * (sm(t / pk) * sm((d - t) / (d - pk))) ** 1.3
def whoosh(): return _wh(0.42, 420, 2100, 0.2), 0.2
def whoosh_s(): return _wh(0.24, 700, 2900, 0.13), 0.13
def whoosh_big(): return _wh(0.7, 220, 1300, 0.42), 0.42
def splash():
    d = 1.15; t = T(d); q = np.random.default_rng(5)
    b = moving(noise(d), lambda s, f: 1 / (1 + (f / (5200 * np.exp(-max(0, s) / 0.5) + 500)) ** 4) * (f > 220), 1024) * (sm(t / 0.012) * np.exp(-t / 0.24))
    dr = [(a, ping(q.uniform(600, 1900), 0.07, 0.013, 6), q.uniform(.1, .32)) for a in 0.1 + 0.9 * q.random(30) ** 1.5]
    th = np.sin(phase(70 + 120 * np.exp(-t / 0.05))) * np.exp(-t / 0.09); return room(b * 1.3 + lay(d, *dr) + 0.7 * th, 0.5, 0.1), 0.012
def splash_s():
    x, _ = splash(); x = band(x[:int(.55 * SR)], 450); return x * np.exp(-T(len(x) / SR + 1)[:len(x)] / 0.2), 0.012
def bubbles():
    q = np.random.default_rng(9); return lay(0.8, *[(a, ping(q.uniform(260, 780), 0.12, 0.025, 5), q.uniform(.3, 1)) for a in np.sort(q.uniform(0, .65, 15))]), 0.05
def flush():
    d = 1.5; t = T(d); n = noise(d); y = moving(n, lambda s, f: np.exp(-(np.log2(np.maximum(f, 20) / (1500 * np.exp(-max(0, s) / 0.9) + 280)) / 1.1) ** 2), 1024) * pts(t, (0, 0), (.08, 1), (.7, .85), (1.2, .4), (d, 0))
    g = lay(d, *[(a, ping(230 + 160 * (i % 3), 0.16, 0.035, 3), .25) for i, a in enumerate(np.arange(.25, 1.3, .075))]); return room(nrm(y) * (1 + .25 * np.sin(2 * np.pi * 9 * t)) + g, 0.5, 0.15), 0.05
def chain(): return lay(0.3, *[(i * .028, ping(2700 + 640 * (i * 7 % 5), .06, .009), 1 - .12 * i) for i in range(6)], (0.14, nrm(wood()[0]), .5)), 0.01
def drip(): return room(lay(0.3, (0, ping(980, 0.12, .02, 7), 1), (0.09, ping(1420, 0.1, .015, 6), .35)), 1.3, 0.35, 400), 0.004
def rumble():
    d = 1.15; t = T(d); q = np.random.default_rng(17); g = band(noise(d), 45, 420, 2) * (1 + .5 * wob(d, 28, 4))
    st = lay(d, *[(a, band(noise(.09), 300, 2200, 2) * np.exp(-T(.09) / .018), q.uniform(.2, .7)) for a in np.sort(q.uniform(.02, .8, 20))])
    th, _ = boom(); return (nrm(g) + .8 * nrm(st)) * pts(t, (0, 0), (.1, .8), (.72, 1), (d, 0)) + lay(d, (.74, nrm(th), .9)), 0.05
def dust(): d = .6; return band(noise(d), 350, 3000, 2) * sm(T(d) / .04) * np.exp(-T(d) / .16), 0.04
def debris():
    q = np.random.default_rng(31); return lay(.8, *[(a, band(noise(.07), 350, 3200, 2) * np.exp(-T(.07) / .012), q.uniform(.2, 1) * (1 - a)) for a in np.sort(.75 * q.random(26) ** 1.4)]), 0.01
def steps_e():                                                                 # heavy elephant steps
    a = nrm(thud()[0]); return lay(1.2, (0, a, 1), (.27, a, .75), (.55, a, .95), (.82, a, .7)), 0.006
def scurry():                                                                  # rat feet
    q = np.random.default_rng(41); return lay(.8, *[(i * .043 + q.uniform(0, .012), band(noise(.02), 1700, 7000, 2) * np.exp(-T(.02) / .0035), q.uniform(.4, 1)) for i in range(17)]), 0.01
def cloth(): d = .3; return band(noise(d), 700, 5000, 2) * np.sin(np.pi * T(d) / d) ** 2 * (1 + .6 * np.clip(wob(d, 40, 6), -1, 1)), 0.13
def paper(): d = .32; return band(noise(d) * (np.abs(wob(d, 150, 2)) > .7), 1400, 9000, 2) * np.sin(np.pi * T(d) / d), 0.1
def pop(): t = T(.11); return np.sin(phase(330 + 620 * sm(t / .05))) * np.exp(-t / .026) * sm(t / .002), 0.012
def tick(): return ping(1850, .05, .006) + .4 * band(noise(.05), 2500, 8000) * np.exp(-T(.05) / .002), 0.002

# ---------- bright ----------
def ding(): return room(ping(1568, .8, .19) + .5 * ping(3136, .8, .1) + .28 * ping(4720, .8, .05), .6, .1, 600, 9000), 0.003
def sparkle(): return room(lay(.8, *[(i * .048, ping(f, .4, .09), .9 - .08 * i) for i, f in enumerate([2093, 2637, 3136, 4186, 5274])]), .7, .16, 900, 9500), 0.04
def _coin(f): return sum(a * ping(f * r, .5, d) for r, a, d in [(1, 1, .13), (1.51, .7, .09), (2.27, .5, .06), (3.1, .3, .035)]) + .3 * band(noise(.5), 4000, 11000) * np.exp(-T(.5) / .002)
def coin(): return lay(.6, (0, _coin(2350), .75), (.075, _coin(2980), 1)), 0.075
def clink(): return _coin(2650), 0.003
def coins(): q = np.random.default_rng(51); return lay(.95, *[(a, _coin(q.uniform(2100, 3500)), q.uniform(.3, 1)) for a in np.sort(q.uniform(0, .5, 9))]), 0.02
def _brass(f, d): t = T(d); p = phase(np.full(len(t), float(f)) * (1 + .004 * np.sin(2 * np.pi * 5.5 * t))); return band(np.tanh(2.2 * np.sin(p) + .5 * np.sin(2 * p)), 200, 3600, 2) * sm(t / .018) * sm((d - t) / .05)
def fanfare(): return room(lay(.85, *[(a, _brass(f, d) + .6 * _brass(f * 1.25, d) + .6 * _brass(f * 1.5, d), 1) for a, f, d in [(0, 392, .1), (.12, 392, .1), (.24, 523.25, .5)]]), .7, .14), 0.01
def trombone():                                                                # wah-wah, a small defeat
    d = .8; t = T(d); f = pts(t, (0, 247), (.3, 233), (.34, 208), (d, 178)) * (1 + .01 * np.sin(2 * np.pi * 6 * t)); s = np.tanh(2 * np.sin(phase(f))) + .3 * np.sin(phase(2 * f))
    return moving(s, lambda a, q: (q > 200) / (1 + ((q - (750 + 420 * np.sin(2 * np.pi * 3 * a))) / 420) ** 2), 1024) * pts(t, (0, 0), (.04, 1), (.28, .8), (.33, .3), (.39, 1), (.6, .8), (d, 0)), 0.03
def tension():                                                                 # low bed under the reveal
    d = 1.6; t = T(d); y = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate([196, 207.6, 293.6, 392, 415.3])); return band(np.tanh(.9 * y), 170, 1800, 2) * pts(t, (0, 0), (1.3, 1), (d, 0)) * (1 + .3 * np.sin(2 * np.pi * 7 * t)), 1.3

# ---------- people ----------
# cheer, laugh, gasp, grumble, bed_crowd, bed_street, bed_wind, tension: DO NOT USE in new films. The user said they sound like
# ghosts howling (synthetic voices holding vowels; wind whistling in a narrow band). Use the "no ghosts" set at the end of this file.
def _voices(d, n, seed, f, syl, hi=1.0):
    q = np.random.default_rng(seed); y = np.zeros(int(d * SR)); t = T(d)
    for i in range(n):
        f0 = f(q, t) * (1 + .03 * wob(d, 5, seed + i)); p = phase(f0); s = np.exp(-((p / (2 * np.pi)) % 1) * 9) - .11 + .05 * noise(d)
        F = q.choice(len(_VOW)); a, b, c = _VOW[F]; k = q.uniform(.9, 1.2)
        y += formants(s, [(a * k, 110, 1), (b * k, 150, .6 * hi), (c * k, 260, .3 * hi)]) * syl(q, t) * q.uniform(.5, 1)
    return y
_VOW = [(730, 1190, 2440), (570, 860, 2400), (520, 1750, 2480), (640, 1100, 2500), (440, 1020, 2240)]
def cheer():
    d = 1.5; e = lambda q, t: pts(t, (0, 0), (q.uniform(.05, .22), 1), (.8, .8), (d, 0)); y = _voices(d, 14, 61, lambda q, t: q.uniform(150, 340) * (1 + .25 * np.sin(np.pi * np.clip(t / d, 0, 1))), e)
    return room(nrm(y) + .1 * band(noise(d), 800, 5000) * pts(T(d), (0, 0), (.15, 1), (d, 0)), .8, .2), 0.12
def laugh():
    d = 1.2
    def ha(q, t): r = q.uniform(5.2, 7.2); o = q.uniform(0, .15); return np.maximum(0, np.sin(2 * np.pi * r * (t - o))) ** 1.5 * (t > o) * np.exp(-t / .75)
    return room(nrm(_voices(d, 7, 71, lambda q, t: q.uniform(140, 310) * (1 + .18 * np.exp(-t / .4)), ha)), .6, .16), 0.08
def gasp():
    d = .5; t = T(d); return room(nrm(formants(noise(d), [(900, 500, 1), (2100, 800, .8), (3600, 1200, .4)])) * pts(t, (0, 0), (.2, 1), (.28, .5), (d, 0)), .5, .15), 0.12
def grumble():
    def sy(q, t): return np.clip(.45 + .8 * np.interp(t, np.arange(0, 1.4, .13), q.standard_normal(11)), 0, 1.4) * pts(t, (0, 0), (.12, 1), (.95, 1), (1.2, 0))
    return room(nrm(_voices(1.2, 8, 81, lambda q, t: q.uniform(95, 190) * np.ones_like(t), sy, .8)), .5, .14), 0.08
def cough():
    e = nrm(formants(noise(.2), [(500, 350, 1), (1400, 600, .8), (2700, 1000, .4)])) * np.exp(-T(.2) / .055) * sm(T(.2) / .006); return room(lay(.5, (0, e, 1), (.24, e, .75)), .4, .12), 0.008

# ---------- beds: fn(seconds) -> array ----------
def bed_river(d):
    q = np.random.default_rng(91); n = band(noise(d), 260, 2600, 2) * (1 + .35 * np.clip(wob(d, 1.6, 7), -1.5, 1.5)); lap = lay(d, *[(a, ping(q.uniform(420, 1100), .1, .02, 5), q.uniform(.4, 1.3)) for a in q.uniform(0, max(.1, d - .1), int(d * 7))]); return n / n.std() + lap * 1.4
def bed_crowd(d):
    def sy(q, t): k = int(d / .16) + 3; return np.clip(.4 + .7 * np.interp(t, np.arange(k) * .16, q.standard_normal(k)), 0, 1.5)
    x = band(_voices(d, 16, 95, lambda q, t: q.uniform(100, 270) * (1 + .06 * wob(d, 2, int(q.integers(999)))), sy, .7), 200, 2600, 2); return x / x.std()
def bed_wind(d):
    a = wob(d, .9, 13); x = moving(noise(d), lambda s, q: np.exp(-(np.log2(np.maximum(q, 20) / (430 + 150 * a[min(len(a) - 1, max(0, int(s * SR)))])) / .55) ** 2)) * (1 + .3 * np.clip(a, -1.5, 1.5)); return x / x.std()
def bed_birds(d):
    q = np.random.default_rng(97); L = []
    a = .12
    while a < d - .3:
        f = q.uniform(2600, 4200)
        for k in range(q.integers(2, 5)): L.append((a + k * .095, nrm(_sq(.065, f, f * q.uniform(1.1, 1.35), int(k))), q.uniform(.5, 1)))
        a += q.uniform(.6, 1.0)
    x = room(lay(d, *L), .8, .25)[:int(d * SR)]; return x / (x.std() + 1e-9)
def bed_cicada(d):
    t = T(d); x = band(noise(d), 4200, 6400, 4) * (.6 + .4 * np.sin(2 * np.pi * 21 * t)) * (1 + .3 * np.sin(2 * np.pi * .7 * t)); return x / x.std()
def bed_sewer(d):
    q = np.random.default_rng(99); n = band(noise(d), 130, 700, 2); dr = nrm(drip()[0]); x = n / n.std() * .5 + lay(d, *[(a, dr, q.uniform(4, 9)) for a in np.arange(.15, d, .47) + .1 * q.random(len(np.arange(.15, d, .47)))]); return x
def bed_street(d):
    x = bed_crowd(d) * .8; q = np.random.default_rng(101); return x + lay(d, *[(a, ping(1900, .5, .1) + .5 * ping(2870, .5, .07), 3) for a in np.arange(.5, d, 2.1)])

# ---------- no ghosts: life without synthetic voices, nothing holds a note ----------
def _step(q): d = .09; return band(noise(d), q.uniform(180, 300), q.uniform(900, 1700), 2) * np.exp(-T(d) / q.uniform(.012, .024)) * sm(T(d) / .003)
def _pluck(f, d=.3): t = T(d); return sum(np.sin(2 * np.pi * f * k * t) / k ** 1.2 * np.exp(-t * k ** .7 / .07) for k in range(1, 7)) * sm(t / .002)
def bed_bustle(d):                                                             # a busy room: feet, clothes, small things put down
    q = np.random.default_rng(111); L = [(a, nrm(_step(q)), q.uniform(.35, 1)) for a in np.sort(q.uniform(0, max(.1, d - .1), int(d * 11)))]
    L += [(a, nrm(cloth()[0]), q.uniform(.15, .35)) for a in np.arange(.1, max(.2, d - .3), .55)]
    L += [(a, nrm(wood()[0]), q.uniform(.15, .3)) for a in np.arange(.45, max(.5, d - .3), 1.3)]
    x = lay(d, *L)[:int(d * SR)]; n = band(noise(len(x) / SR + .01), 300, 2500, 1)[:len(x)]; x = x / x.std() + .3 * n / n.std(); return x / x.std()
def bed_market(d):                                                             # the same outdoors: birds and a few coins
    x = bed_bustle(d); q = np.random.default_rng(113); b = bed_birds(d)[:len(x)]; x[:len(b)] += .45 * b
    return x + lay(d, *[(a, nrm(clink()[0]), 1.6) for a in np.arange(.6, max(.7, d - .3), 2.3)])[:len(x)]
def bed_air(d):                                                                # soft open air, wide band, no whistle
    x = eq(noise(d), lambda f: (f > 200) / np.sqrt(np.maximum(f, 200)) / (1 + (f / 1500) ** 2)) * (1 + .12 * np.clip(wob(d, .8, 17), -1.5, 1.5)); return x / x.std()
def claps():                                                                   # applause instead of cheering
    q = np.random.default_rng(121); L = []
    for _ in range(70):
        lo = q.uniform(700, 1300); L.append((float(np.clip(q.beta(1.5, 2.2) * 1.3, 0, 1.3)), nrm(band(noise(.05), lo, lo * 2.6, 2) * np.exp(-T(.05) / .007)), q.uniform(.3, 1)))
    return room(lay(1.5, *L), .3, .15), .15
def giggle():                                                                  # xylophone giggle instead of laughing
    return lay(.9, *[(i * .085, ping(f, .25, .045) + .3 * ping(f * 3, .25, .015), 1 - .06 * i) for i, f in enumerate([1047, 1319, 1047, 1319, 988, 1175, 784])]), .003
def bicker():                                                                  # two plucked strings arguing instead of grumbling
    return lay(1.2, *[(a, _pluck(f), g) for a, f, g in [(0, 196, 1), (.1, 208, .8), (.2, 185, .9), (.36, 294, 1), (.45, 277, .8), (.54, 311, .9), (.7, 196, 1), (.79, 185, .9), (.88, 294, 1)]]), .003
def roll():                                                                    # light drum roll before a reveal
    q = np.random.default_rng(131); n = 26; h = lambda: nrm(band(noise(.07), 250, 3200, 2) * np.exp(-T(.07) / .012))
    return lay(1.6, *[(1.35 * (i / n) ** .85, h(), (.25 + .75 * i / n) * q.uniform(.85, 1)) for i in range(n + 1)]), 1.35

# ---------- guns, engines, birds (emu war + pigeon films) ----------
def _shot(q):                                                                  # one round: crack, chest, dry tail
    d = .16; t = T(d); return nrm(np.tanh(2.2 * band(noise(d), 350, 5200, 2) * np.exp(-t / .014)) + .8 * np.sin(phase(95 + 150 * np.exp(-t / .012))) * np.exp(-t / .035) + .22 * band(noise(d), 300, 1800, 2) * np.exp(-t / .06)) * q.uniform(.8, 1)
def _burst(n, gap=.105):
    q = np.random.default_rng(141); return room(lay(n * gap + .3, *[(i * gap + q.uniform(0, .006), _shot(q), 1) for i in range(n)]), .5, .12, 300, 3500)
def gun3(): return _burst(3), .004
def gun6(): return _burst(6), .004
def gun12(): return _burst(12), .004
def jamclick():                                                                # bolt stops: clack, then two empty clicks
    c = nrm(clink()[0]); w = nrm(wood()[0]); return lay(.7, (0, w, 1), (.012, c, .45), (.2, nrm(tick()[0]), .8), (.36, nrm(tick()[0]), .7)), .004
def emudrum():                                                                 # the emu's real voice: hollow double thump from the throat
    a = lambda f: ((lambda t: np.sin(phase(f * (1 + .25 * np.exp(-t / .02)))) * np.exp(-t / .075) * sm(t / .004) + .5 * np.sin(phase(2.02 * f * np.ones(len(t)))) * np.exp(-t / .045) + .22 * np.sin(phase(3.4 * f * np.ones(len(t)))) * np.exp(-t / .02))(T(.3)))
    return room(phone(lay(.6, (0, a(104), 1), (.17, a(92), .85)), .8), .35, .15), .006
def run_e():                                                                   # two-toed feet drumming on dry ground
    q = np.random.default_rng(143); s = lambda: nrm(band(noise(.09), 160, 1500, 2) * np.exp(-T(.09) / .016) + .5 * np.sin(phase(pts(T(.09), (0, 130), (.09, 70)))) * np.exp(-T(.09) / .013))
    return lay(1.0, *[(i * .092 + q.uniform(0, .012), s(), q.uniform(.6, 1) * (1 - .05 * i)) for i in range(10)]), .006
def flaps():                                                                   # wing beats, fast then easing
    return lay(.75, *[(a, band(noise(.1), 320, 2600, 2) * np.sin(np.pi * T(.1) / .1) ** 2, 1 - .09 * i) for i, a in enumerate([0, .095, .19, .29, .395, .51])]), .05
def coo():                                                                     # short rolling pigeon coo, breathy
    t = T(.42); f = pts(t, (0, 330), (.08, 400), (.3, 420), (.42, 350)); e = pts(t, (0, 0), (.04, 1), (.3, .8), (.42, 0)); am = .62 + .38 * np.sin(2 * np.pi * 27 * t)
    x = (np.sin(phase(f)) + .35 * np.sin(2 * phase(f)) + .14 * np.sin(3 * phase(f))) * e * am + .16 * band(noise(.42), 300, 1400, 2) * e; return room(lay(.62, (0, x, .7), (.2, x[:int(.36 * SR)] * pts(T(.36), (0, 1), (.3, 1), (.36, 0)), 1)), .3, .12), .05
def static():                                                                  # dead radio: crackle and hiss
    d = .7; h = band(noise(d), 700, 3800, 2) * (.35 + .65 * (np.abs(wob(d, 38, 21)) > .75)); return nrm(h) * pts(T(d), (0, 0), (.01, 1), (.62, .8), (d, 0)), .01
def _motor(d, hz, seed, lo, hi):                                               # piston pulses, uneven, plus air: a machine, never a held note
    t = T(d); p = (np.cumsum(hz * (1 + .03 * wob(d, 5, seed))) / SR) % 1; k = np.exp(-p * 6); j = 1 + .35 * np.clip(wob(d, hz / 2, seed + 1), -1.5, 1.5)
    x = band((k * j - (k * j).mean()) + .75 * k * noise(d), lo, hi, 2); return x / x.std()
def bed_truck(d): x = _motor(d, 27, 151, 140, 1700); r = band(noise(d), 200, 1200, 2) * (1 + .5 * np.clip(wob(d, 9, 153), -1, 1.5)); return x + .5 * r / r.std()
def bed_plane(d): x = _motor(d, 46, 155, 130, 1500); r = band(noise(d), 300, 2600, 2) * (1 + .4 * np.sin(2 * np.pi * 15.3 * T(d))); return x + .55 * r / r.std()
def bed_static(d): x = band(noise(d), 700, 3600, 2) * (.5 + .5 * (np.abs(wob(d, 30, 157)) > .8)); return x / x.std()
