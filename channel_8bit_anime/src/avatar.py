"""Profile picture: one anime face, split by a Black Flash. Left half is the character, right half is the skull underneath. Native 160 x 160."""
import numpy as np
from px import *
N = 160; K = 1.42; Y0_, X0_ = np.mgrid[0:N, 0:N] + .5; X = 80 + (X0_ - 80) / K; Y = 92 + (Y0_ - 80) / K        # K: how close the face is
SK = ['#9a5344', '#cc8268', '#e6a183', '#f5c09f', '#fdd9bd', '#fff0de']; HR = ['#5c4c8a', '#7a6aa8', '#a8a4b8', '#dcdae6', '#f8f8fc', '#ffffff']
BN = ['#4a2f3a', '#7d5a58', '#b08f78', '#d9c3a0', '#f2e6c8', '#fffaea']
FACE = [[46, 78], [45, 92], [47, 106], [51, 119], [60, 131], [71, 140], [80, 143], [89, 140], [100, 131], [109, 119], [113, 106], [115, 92], [114, 78], [104, 60], [80, 54], [56, 60]]
BACK = [[52, 98, 27, 113, 8, 3], [50, 90, 12, 98, 9, 3], [50, 80, 8, 74, 10, 4], [54, 70, 13, 47, 12, 5], [62, 63, 29, 23, 13, 5], [72, 59, 55, 9, 13, 4], [84, 58, 86, 5, 13, -2], [95, 60, 115, 13, 13, -5], [104, 66, 138, 32, 12, -5], [110, 76, 150, 58, 10, -4], [111, 86, 151, 84, 9, -3], [110, 94, 144, 104, 8, -3], [108, 100, 131, 117, 7, -3]]
FRONT = [[58, 76, 26, 62, 9, 3], [64, 69, 42, 33, 11, 4], [75, 66, 68, 20, 11, 2], [89, 66, 100, 22, 11, -3], [99, 70, 125, 42, 10, -4], [105, 78, 134, 68, 8, -3]]
BANG = [[53, 68, 44, 102, 8, 2], [60, 62, 52, 87, 8, 2], [70, 60, 65, 87, 8, 1], [80, 60, 75, 90, 8, 1], [97, 60, 102, 80, 8, -2], [107, 66, 116, 102, 8, -2]]
def spike(img, hair, S, i, front):
    bx, by, tx, ty, w0, b = S; dx, dy = tx - bx, ty - by; L = np.hypot(dx, dy); ux, uy = dx / L, dy / L
    s = ((X - bx) * ux + (Y - by) * uy) / L; off = -(X - bx) * uy + (Y - by) * ux - b * np.sin(np.pi * np.clip(s, 0, 1)); ww = w0 * np.maximum(1 - np.maximum(s, 0), 1e-6) ** .62
    n = off / ww; m = (s >= -.12) & (s <= 1) & (np.abs(n) <= 1)
    side = 1 if (-uy * -.6 + ux * -.8) > 0 else -1; q = n * side
    st = noise(n * 2.6 + i * 7, s * 2.2 + i * 3); v = 3.55 + q * 1.05 - (1 - s) * (.5 if front else 1.5) + np.where(st > .64, .9, np.where(st < .32, -1.1, 0))
    v = np.where(q < -.72, 1.2, v); v = np.where((ww * (1 - np.abs(n)) < 1.1) & (n * side < 0), .6 if front else 0, v); v = np.where((q > .45) & (q < .8) & (s > .15), v + .8, v); v = np.where(s > .88, v - 1.4, v)
    tones(img, m, v, HR); hair |= m
def eye(img, cx, cy, sx, clip):
    """sx=1: outer corner on the left"""
    x = (X - cx) * sx; y = Y - cy; top = -4.9 + .02 * (x + 4) ** 2 + np.maximum(0, x + 2) * .16; bot = 5.4 - .034 * (x + 1) ** 2 - np.maximum(0, x - 6) * .2
    inn = (np.abs(x) < 11.5) & (y > top) & (y < bot) & clip; paint(img, inn, '#ffffff'); paint(img, inn & (y < top + 1.8), '#b9b6d6')
    d = np.hypot((x - .6) / 6.3, (y - .1) / 7.2); ir = inn & (d < 1); v = 1.6 + (y + 5) * .26; tones(img, ir, v, ['#0b2f6e', '#0f5fae', '#1f96dc', '#43cdf2', '#9af4ff']); paint(img, ir & (d > .84), '#0b2f6e')
    paint(img, ir & (np.hypot((x - .6) / 2.4, (y + .2) / 3.2) < 1), '#081a3c')
    X0, Y0 = X - cx, Y - cy; paint(img, inn & (np.abs(X0 + 2.5) < 1.6) & (np.abs(Y0 + 3) < 1.6), '#ffffff'); paint(img, inn & (np.abs(X0 - 3.5) < 1) & (np.abs(Y0 - 3) < 1), '#dffcff')
    lash = (np.abs(x) < 12.5) & (y <= top + .4) & (y > top - 2.4 - (x < -3) * .7) & clip; paint(img, lash, '#1a1020'); paint(img, (x < -9.5) & (x > -13) & (np.abs(y - .3 + (x + 9.5) * .5) < 1.6) & clip, '#1a1020')
    paint(img, (np.abs(x + 1) < 8) & (y >= bot - .2) & (y < bot + .9) & clip, SK[0]); paint(img, (np.abs(x + 1) < 9) & (np.abs(y - top + 4.6) < .55) & clip, SK[1])
def face():
    img = np.zeros((N, N, 4), np.uint8); hair = np.zeros((N, N), bool); F = poly(spline(FACE), X, Y); nz = noise(X * .16, Y * .16) - .5
    crack = 80 + 0 * Y; xs = np.array([80, 86, 77, 84, 78, 82, 79, 82, 78, 82, 79.]); ys = np.linspace(20, 158, 11); crack = np.interp(Y[:, 0], ys, xs)[:, None] * np.ones((1, N)); L = X < crack; Rr = ~L
    # neck + collar
    nk = (np.abs(X - 80) < 15 + np.maximum(0, Y - 146) * .5) & (Y > 126); tones(img, nk & L, 1.2 - (Y > 138) * .3 + (X < 71) * .9 + nz, SK); tones(img, nk & Rr, 1.2 + nz, BN)
    vb = np.abs((Y - 143) % 7 - 3.5) < 1; paint(img, nk & Rr & vb & (Y > 138), BN[0])
    ax = np.abs(X - 80); col = np.where(ax < 21, Y > 138 + np.maximum(0, 17 - ax) * 1.0, Y > 144 + (ax - 21) * .22); tones(img, col, 1.4 + noise(X * .1, Y * .3) * 1.4 - (np.abs(X - 80) > 40) * .6, ['#0b1026', '#141c3d', '#1f2b58', '#2e3e78']); paint(img, grow(~col, 1) & col & (Y0_ < 158), INK); paint(img, col & (ax > 20.4) & (ax < 21.4), INK); paint(img, col & (ax < 21) & (np.abs(Y - 141.5 - np.maximum(0, 17 - ax)) < .8), '#4f64a6')
    # back hair, then face
    for i, S in enumerate(BACK): spike(img, hair, S, i, False)
    fur = np.hypot((X - 80) / 37, (Y - 72) / 25) < 1; tones(img, fur, 2 + noise(X * .4, Y * .12) * 2 - 1, HR); hair |= fur; hair &= ~(F & (Y > 74))
    v = 3.7 - np.abs(X - 72) * .022 + nz * .5 - np.maximum(0, Y - 124) * .05; v -= (X < 52 + np.maximum(0, Y - 112) * .55) * .9; v += .7 * (np.hypot((X - 60) / 8, (Y - 112) / 5) < 1); v -= .9 * (Y < 90) * (Y > 74) * (noise(X * .3, 1) > .45)
    fl = F & (Y > 66); tones(img, fl & L, v, SK)
    # skull half: brow ridge, socket, cheekbone, hollow, teeth, chin
    b = 3.7 - (X - 82) * .03 + nz * 1.1; b -= (X > 109) * 1.1; b += .8 * (np.hypot((X - 97) / 15, (Y - 84) / 3.4) < 1); tem = np.hypot((X - 115) / 7, (Y - 96) / 11) < 1; b -= 1.6 * tem
    ck = np.abs(Y - (111.5 + (X - 97) * -.12)) < 2.6; b += ck * (X > 87) * 1.0; tones(img, fl & Rr, b, BN)
    paint(img, fl & Rr & (np.hypot((X - 107) / 8.5, (Y - 121) / 6.5) < 1) & (Y > 114.5), BN[1]); paint(img, fl & Rr & (np.hypot((X - 107) / 6.5, (Y - 121) / 4.5) < 1) & (Y > 115.5), BN[0])
    so = np.hypot((X - 97.5) / 12.2, (Y - 98.5 - (X - 97) * .1) / 10.4); paint(img, fl & Rr & (so < 1.12), BN[1]); paint(img, fl & Rr & (so < 1), '#1c0f1c'); paint(img, fl & Rr & (so < .98) & (so > .8) & (Y > 101), '#3a1c30')
    g = np.hypot(X - 97, Y - 98.5); paint(img, Rr & (g < 5.2), '#8a0a18'); paint(img, Rr & (g < 4), '#ff1a2a'); paint(img, Rr & (np.hypot(X - 96, Y - 97.5) < 1.9), '#ffd9d0')
    no = (X - 82 < (Y - 103) * .55) & (Y > 103) & (Y < 116); paint(img, fl & Rr & no, '#1c0f1c')
    te = (Y > 120) & (Y < 132.5 - (X - 80) * .06) & (X < 101); paint(img, fl & Rr & te, BN[5]); paint(img, fl & Rr & te & (np.abs((X - 82) % 5) < 1), BN[1]); paint(img, fl & Rr & te & (np.abs(Y - 126) < 1), '#1c0f1c'); e = grow(te) & ~te; paint(img, fl & Rr & e, BN[2])
    # human half
    eye(img, 62.5, 100, 1, fl & L)
    nose = (np.abs(X - 77 + (Y - 112) * .15) < .7) & (Y > 107) & (Y < 114) | (np.abs(Y - 115) < .8) & (np.abs(X - 77.5) < 2.6); paint(img, fl & L & nose, SK[1])
    mo = np.abs(Y - (128 - .02 * (X - 82) ** 2)) < .9; paint(img, fl & L & mo & (X > 66), '#5a1f22'); paint(img, fl & L & (np.abs(X - 65.6) < .8) & (np.abs(Y - 122.6) < 1.6), SK[1]); paint(img, fl & L & (np.abs(Y - 131.5) < .6) & (X > 74), SK[1])
    out = grow(fl) & ~fl & (Y > 88); paint(img, out, '#120a10')
    # ears
    for i, S in enumerate(FRONT): spike(img, hair, S, i + 20, True)
    br = (np.abs(Y - (89 + (X - 62) * .22)) < 1.9 - (X < 55) * .7) & (X > 49) & (X < 77); paint(img, br & L & fl, '#3a2c62')
    for i, S in enumerate(BANG): spike(img, hair, S, i + 40, True)
    sol = img[..., 3] > 0; hair &= sol; rim = grow(sol, 2) & ~sol; paint(img, rim, '#120a10'); paint(img, rim & grow(hair), '#2a1f52'); ed = hair & grow(~sol) & ~grow(~(Y > 0)); paint(img, ed, HR[1])
    return img, list(zip(xs, ys))
def avatar(bg='red'):
    im = np.zeros((N, N, 4), np.uint8); a = np.arctan2(Y - 88, X - 80); k = np.floor(a / np.pi * 11 + .25).astype(int) % 2
    A, B = {'red': ('#d0142a', '#a80c22'), 'violet': ('#3a2a78', '#2b1d5c'), 'blue': ('#2f6fe0', '#2458c0')}[bg]
    paint(im, k == 0, A); paint(im, k == 1, B)
    f, cr = face(); m = f[..., 3] > 0; over(im, f, 0, 0)
    cr = [(80 + (x - 80) * K, 80 + (y - 92) * K) for x, y in cr]; seg = [(*cr[i], *cr[i + 1], (3.4, 3.2, 2.8, 2.2, 1.7, 1.3, 1.2, 1.4, 1.9, 2.4)[i]) for i in range(10)]
    for (i, dx, dy, w) in [(3, -20, 13, 1.1), (4, 19, -9, 1)]:
        x, y = cr[i]; mx, my = x + dx * .55, y + dy * .1; seg += [(x, y, mx, my, w), (mx, my, x + dx, y + dy, w * .6)]
    rim, core = stroke((N, N), seg, 1.5); paint(im, rim, '#ff1a2a'); paint(im, core, INK)
    return im
if __name__ == '__main__':
    from PIL import Image, ImageDraw
    S = Image.new('RGB', (1640, 860), (15, 15, 15))
    for j, b in enumerate(['red', 'violet', 'blue']):
        i = Image.fromarray(avatar(b)).convert('RGB').resize((800, 800), 0); mk = Image.new('L', (800, 800), 0); ImageDraw.Draw(mk).ellipse((0, 0, 799, 799), fill=255)
        if j == 0: S.paste(i, (10, 10), mk)
        for sz, x, y in ((320, 830 + (j > 0) * 0, 10), (98, 1200, 20), (48, 1320, 20), (36, 1400, 20)): S.paste(i.resize((sz, sz), 1), (x + (400 * (j - 1) if j and sz == 320 else 0), y + (400 if j and sz == 320 else j * 110)), mk.resize((sz, sz), 1))
    S.save('src/_avatar.png'); Image.fromarray(avatar('red')).convert('RGB').resize((800, 800), 0).save('profile-picture.png', optimize=True)
