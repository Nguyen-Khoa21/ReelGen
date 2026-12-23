"""Small pixel-art toolkit: hard pixels only, no anti-aliasing. Arrays are H x W x 4 uint8."""
import numpy as np, math
hx = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5)) + (255,)
def rnd(i):
    s = np.sin(np.asarray(i, float) * 127.1 + 311.7) * 43758.5453
    return s - np.floor(s)
R = lambda i: float(rnd(i))
def noise(x, y, s=0):
    i, j = np.floor(x), np.floor(y); f, h = x - i, y - j; r = lambda a, b: rnd(a * 37 + b * 91 + 5 + s)
    return (r(i, j) * (1 - f) + r(i + 1, j) * f) * (1 - h) + (r(i, j + 1) * (1 - f) + r(i + 1, j + 1) * f) * h
def spline(P, k=6):
    P = np.array(P, float); n = len(P); o = []
    for i in range(n):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
        for j in range(k):
            t = j / k; o.append(b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))))
    return o
def poly(P, X, Y):
    r = np.zeros(X.shape, bool); j = len(P) - 1
    for i in range(len(P)):
        (a, b), (c, d) = P[i], P[j]
        if b != d: r ^= ((b > Y) != (d > Y)) & (X < (c - a) * (Y - b) / (d - b) + a)
        j = i
    return r
def grow(m, n=1, diag=False):
    for _ in range(n):
        o = m.copy(); o[1:] |= m[:-1]; o[:-1] |= m[1:]; o[:, 1:] |= m[:, :-1]; o[:, :-1] |= m[:, 1:]
        if diag: o[1:, 1:] |= m[:-1, :-1]; o[:-1, :-1] |= m[1:, 1:]; o[1:, :-1] |= m[:-1, 1:]; o[:-1, 1:] |= m[1:, :-1]
        m = o
    return m
def paint(img, m, col): img[m] = hx(col) if isinstance(col, str) else col
def tones(img, m, v, pal):
    p = np.array([hx(c) for c in pal], np.uint8); q = np.clip(np.rint(v), 0, len(pal) - 1).astype(int); img[m] = p[q][m]
def over(img, s, x, y):
    H, W = img.shape[:2]; h, w = s.shape[:2]; x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, W), min(y + h, H)
    a = s[y0 - y:y1 - y, x0 - x:x1 - x]; m = a[..., 3] > 127; img[y0:y1, x0:x1][m] = a[m]
RED, INK = '#cc0000', '#0a0808'
def bolts(shape, items):
    """Same forking walk as the short's Black Flash. items: x, y, angle, length, width, seed. Returns (rim mask, core mask)."""
    seg = []
    def walk(x, y, a, L, w, s, dep):
        q = i = 0
        while q < L and i < 60:
            st = 7 + 19 * R(s + i * 3); b = a + (R(s + i * 7 + 1) - .5) * 1.7; nx, ny = x + math.cos(b) * st, y + math.sin(b) * st
            seg.append((x, y, nx, ny, max(.4, w * (.35 + .65 * (1 - q / L)))))
            if dep < 1 + (w > 3) and R(s + i * 11 + 2) > .7: walk(nx, ny, b + (1 if R(s + i * 13) > .5 else -1) * (.5 + .6 * R(s + i)), (L - q) * (.3 + .35 * R(s + i * 5)), w * .55, s * 1.7 + i * 17 + 5, dep + 1)
            x, y = nx, ny; q += st; i += 1
    for it in items: walk(*it, 0)
    return stroke(shape, seg)
def stroke(shape, seg, e=2):
    out = []
    for ex in (e, 0):
        m = np.zeros(shape, bool)
        for x0, y0, x1, y1, w in seg:
            n = max(1, math.ceil(max(abs(x1 - x0), abs(y1 - y0)))); r = w + ex
            for i in range(n + 1):
                x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
                m[max(0, round(y - r)):max(0, round(y - r) + max(1, round(2 * r))), max(0, round(x - r)):max(0, round(x - r) + max(1, round(2 * r)))] = True
        out.append(m)
    return out
FONT = dict(A='ehhvhhh', B='uhhuhhu', C='ehggghe', D='uhhhhhu', E='vgguggv', F='vgguggg', G='ehgnhhe', H='hhhvhhh', I='e44444e', J='11111he', K='hikokih', L='ggggggv', M='hrllhhh', N='hpljhhh', O='ehhhhhe', P='uhhuggg', Q='ehhhlid', R='uhhukih', S='fgge11u', T='v444444', U='hhhhhhe', V='hhhhha4', W='hhhllrh', X='hha4ahh', Y='hha4444', Z='v1248gv')
FONT |= {'0': 'ehjlphe', '1': '4c4444e', '2': 'eh1248v', '3': 'u11e11u', '4': 'hhhv111', '5': 'vggu11u', '6': 'egguhhe', '7': 'v124444', '8': 'ehhehhe', '9': 'ehhf11e', '-': '000v000'}
def text(shape, s, x, y, k=1, adv=None):
    m = np.zeros(shape, bool); adv = adv or 6 * k
    for i, ch in enumerate(s):
        for r, d in enumerate(FONT.get(ch, '')):
            b = int(d, 32)
            for q in range(5):
                if b >> (4 - q) & 1: m[y + r * k:y + r * k + k, x + i * adv + q * k:x + i * adv + q * k + k] = True
    return m
