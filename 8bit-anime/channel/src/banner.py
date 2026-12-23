"""Channel banner, native 640 x 360 (saved x4 = 2560 x 1440). Safe area for every device: x 127-513, y 127-233."""
import numpy as np
from PIL import Image
from px import *
W, H = 640, 360; Y, X = np.mgrid[0:H, 0:W]
sp = lambda n: np.array(Image.open(f'src/sprites/{n}.png').convert('RGBA'))
def hall():
    h = sp('hall')[80:]; bay = h[:, 134:230].copy(); bay[205:290, 82:] = bay[115:200, 82:]; bay[:66] = h[:66, 140:236]        # one door bay, its post cleared of the sword rack
    im = np.concatenate([bay] * 8, 1)[:, 60:60 + W]; im = np.concatenate([im, im[-1:].repeat(max(0, H - len(im)), 0)])[:H].copy()
    f = np.array([.40, .30, .46]); im[..., :3] = im[..., :3] * f; return im        # dusk: one flat tint, so the title stands out
def title(im, s, x, y, k, adv, pal, out):
    m = text((H, W), s, x, y, k, adv)
    if k > 2: m = m | np.roll(m, 1, 1) | np.roll(m, 2, 1)        # bolder strokes
    o = grow(m, out, True); paint(im, np.roll(o, 2, 0) | o, INK); r = (Y - y) / k
    for (lo, hi), c in zip([(0, 1), (1, 5), (5, 7)], pal): paint(im, m & (r >= lo) & (r < hi), c)
def banner():
    im = hall(); shape = (H, W); fx, fy = 494, 178
    rays = [(fx + 6, fy, 3.14, 430, 5, 3), (fx, fy - 8, 3.75, 300, 4, 21), (fx, fy - 20, 4.35, 230, 4, 8), (fx + 20, fy - 30, 5.1, 190, 3.4, 14), (fx, fy + 10, 2.75, 260, 3, 33), (fx + 60, fy - 40, 5.7, 150, 3, 41)]
    rim, core = bolts(shape, rays); paint(im, grow(rim, 1), '#4a0612'); paint(im, rim, '#e0101c'); paint(im, core, INK)
    q = np.maximum(np.abs(X - 320) / 172, np.abs(Y - 180) / 54) < 1; paint(im, rim & ~core & q, '#6a0a18')        # quieter behind the title
    over(im, sp('fistClean'), fx - 50, fy - 122)
    t = sp('tissueWell')[166:]; m = np.zeros((H, W, 4), np.uint8); over(m, np.concatenate([t[:, 570:700][:, ::-1], t[:, 570:1080]], 1), 0, 240)
    lum = m[..., :3].astype(int).sum(2) > 110; sky = np.cumsum(lum, 0) == 0; m[sky] = 0; s = m[..., 3] > 0; im[s] = m[s]; paint(im, grow(s) & ~s & (Y > 215), INK)
    over(im, sp('body'), -90, 42)        # in front of the tissue, so the shoulders show on TV
    title(im, '8 BIT ANIME', 156, 130, 5, 30, ['#ffffff', '#f4f4fb', '#c3c0dc'], 4)
    title(im, 'EXPLAINED', 156, 171, 5, 37, ['#ff6a5e', '#ff1a2a', '#b80a1c'], 4)
    title(im, 'ANIME POWERS - REAL ANATOMY', 159, 213, 2, 12, ['#ffe9a8', '#ffd24a', '#ffd24a'], 2)
    return im[..., :3]
if __name__ == '__main__':
    Image.fromarray(banner()).resize((2560, 1440), 0).save('banner.png', optimize=True)
    b = Image.open('banner.png'); S = Image.new('RGB', (1280, 1160), (60, 60, 60)); S.paste(b.resize((1280, 720), 0), (0, 0)); S.paste(b.crop((0, 508, 2560, 931)).resize((1280, 212), 1), (0, 730)); S.paste(b.crop((507, 508, 2053, 931)).resize((773, 212), 1), (0, 948)); S.save('src/_banner.png')
