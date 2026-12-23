"""Text-only channel art: pixel lettering on a plain pixel-block background. Avatar 160 x 160 (x5), banner 640 x 360 (x4)."""
import numpy as np
from PIL import Image, ImageDraw
from px import *
GOLD = ['#fff6b0', '#ffd93b', '#ffb31a', '#f07a12']; WHITE = ['#ffffff', '#f1f3ff', '#c9d2f5', '#93a3e0']
def bg(W, H, t, calm):
    """Navy blocks, plain near the text and busier toward the edges. calm: half-size of the plain zone."""
    y, x = np.mgrid[0:H, 0:W] // t; d = np.maximum(np.abs((x + .5) * t - W / 2) / calm[0], np.abs((y + .5) * t - H / 2) / calm[1])
    r = rnd(x * 7.3 + y * 131.7 + 2); im = np.zeros((H, W, 4), np.uint8); paint(im, r > -1, '#171a45'); a = np.clip((d - .9) * .35, 0, .42)
    for lo, c in ((0, '#1f2560'), (.45, '#2a3380'), (.75, '#3a48a8'), (.93, '#5b6fe0')): paint(im, r / np.maximum(a, 1e-6) < 1 - lo, c)
    return im
def word(im, s, x, y, k, adv, pal, bold, deep, gap=0):
    H, W = im.shape[:2]; m = np.zeros((H, W), bool); cx = x
    for ch in s:
        if ch == ' ': cx += gap; continue
        m |= text((H, W), ch, round(cx), y, k); cx += adv
    for i in range(bold): m |= np.roll(m, 1, 1)
    ex = m.copy()
    for i in range(1, deep + 1): ex |= np.roll(m, i, 0)
    paint(im, grow(ex, 3, True), '#07081c'); paint(im, ex, '#c22a3e'); r = (np.mgrid[0:H, 0:W][0] - y) // k        # red block edge below each letter
    for (a, b), c in zip(((0, 1), (1, 3), (3, 5), (5, 7)), pal): paint(im, m & (r >= a) & (r < b), c)
    return np.argwhere(grow(ex, 3, True))
def avatar():
    im = bg(160, 160, 8, (40, 40)); word(im, '8', 53, 19, 10, 0, GOLD, 4, 6); word(im, 'BIT', 35, 100, 5, 31, WHITE, 3, 4); return im[..., :3]
def banner():
    im = bg(640, 360, 10, (190, 62)); a = word(im, '8 BIT ANIME', 145, 131, 6, 36, GOLD, 2, 3, 15); b = word(im, 'EXPLAINED', 145, 183, 6, 39.75, WHITE, 2, 3)
    e = np.concatenate([a, b]); print('text box x', e[:, 1].min(), e[:, 1].max(), 'y', e[:, 0].min(), e[:, 0].max(), '(safe 127-513, 127-233)'); return im[..., :3]
if __name__ == '__main__':
    A = Image.fromarray(avatar()).resize((800, 800), 0); A.save('profile-picture.png', optimize=True); B = Image.fromarray(banner()).resize((2560, 1440), 0); B.save('banner.png', optimize=True); print(A.size, B.size)
    S = Image.new('RGB', (1280, 1560), (15, 15, 15)); mk = Image.new('L', (800, 800), 0); ImageDraw.Draw(mk).ellipse((0, 0, 799, 799), fill=255); x = 0
    for z in (380, 98, 48, 36): S.paste(A.resize((z, z), 1), (x, 0), mk.resize((z, z), 1)); x += z + 30
    S.paste(B.resize((1280, 720), 0), (0, 390)); S.paste(B.crop((0, 508, 2560, 931)).resize((1280, 212), 1), (0, 1120)); S.paste(B.crop((507, 508, 2053, 931)).resize((773, 212), 1), (0, 1340)); S.save('src/_check.png')
