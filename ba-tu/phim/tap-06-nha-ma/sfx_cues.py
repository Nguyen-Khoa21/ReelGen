"""Tiếng động tập 6: (giờ, tên, mức dB, tuỳ chọn). q(cảnh, chữ) = lúc chữ đó được đọc."""
import numpy as np, sfx
SR = sfx.SR
def tit(f=1750.):                                      # máy dò ma kêu tít
    d = .13; t = np.arange(int(d * SR)) / SR; return sfx.band(np.tanh(2 * np.sin(2 * np.pi * f * t)) * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .02), 500, 7000), 0.003
def ma():                                              # con ma lướt tới: tiếng ú u
    d = 1.3; t = np.arange(int(d * SR)) / SR; f = 330 + 170 * np.sin(np.pi * t / d) + 9 * np.sin(2 * np.pi * 5.5 * t); p = 2 * np.pi * np.cumsum(f) / SR
    return sfx.band((np.sin(p) + .35 * np.sin(2 * p) + .12 * np.sin(3 * p)) * np.sin(np.pi * t / d) ** 1.3, 200, 5000), 0.3
def chach():                                           # khẽ tay
    d = .16; t = np.arange(int(d * SR)) / SR; return sfx.band(sfx.noise(d)[:len(t)] * np.exp(-t / .018) + .6 * np.sin(2 * np.pi * 420 * t) * np.exp(-t / .03), 300, 8000), 0.002
sfx.tit, sfx.ma, sfx.chach = tit, ma, chach

def EVENTS(q, S, E):
    buoc = lambda a, n, d, db=-9: [(a + d * i, 'cloth', db, {'rate': 1 + .05 * (i % 2)}) for i in range(n)]
    return [
        (S('1a') + .02, 'boom', -7), (S('1a') + .1, 'creak_door', -9), (q('1b', 'trải') - .1, 'paper', -5), (q('1b', 'cửa') + .1, 'ma', -12),
        (S('2a') + .05, 'whoosh_s', -9), (S('2b') + .1, 'pop', -8), (q('2b', 'triệu') - .15, 'coins', -6),
        *[(q('3a', 'tít') + .16 * i, 'tit', -5) for i in range(4)], (q('3b', 'trắng') - .1, 'ma', -5), (q('3b', 'phơ') - .1, 'cloth', -8),
        (S('4a') + .02, 'gasp', -6), *buoc(q('4a', 'giò'), 3, .15), (q('4b', 'vô') + .12, 'thud', -2), (q('4b', 'ba') - .04, 'thud', -2, {'rate': .95}), (q('4b', 'ba') + .16, 'thud', -5, {'rate': 1.05}), (q('4b', 'cái') + .26, 'boom', -4), (q('4b', 'cái') + .4, 'debris', -9),
        (S('5a') + .05, 'whoosh_s', -9), (q('5a', 'mở'), 'creak_door', -6), *[(S('5b') + h, 'wood', -5) for h in (.15, .62, 1.09)], (q('5b', 'ép') + .1, 'thud', -5),
        (q('6a', 'gãy') - .05, 'snap_rope', -4), (q('6a', 'gãy') + .25, 'grumble', -11), (q('6b', 'cắm') - .1, 'sparkle', -8), (q('6b', 'ổ'), 'clink', -7), (S('6c') + .05, 'whoosh', -7), (q('6c', 'kia'), 'trombone', -11, {'stop': S('7a') + .35}),
        *[(S('7a') + .2 + .27 * i, 'tick', -5) for i in range(4)], (q('7b', 'bốn') + .05, 'ding', -4), (q('7c', 'thịt') - .1, 'pop', -7),
        (q('8a', 'bay') - .2, 'ma', -8), (q('8b', 'lấy'), 'cloth', -9), (q('8b', 'tờ') - .05, 'paper', -4),
        (q('10a', 'luồn'), 'paper', -4), (q('10a', 'khe') - .1, 'scratch', -9), (q('10b', 'xiên') - .1, 'swish', -6), (q('10c', 'vô') + .05, 'clink', -5), (q('11a', 'đẩy') + .05, 'scratch', -7),
        (q('11b', 'keng') + .04, 'clink', 0), (q('11b', 'keng') + .06, 'ding', -5), (q('11b', 'trúng'), 'paper', -6),
        *buoc(S('12a') + .1, 3, .16), (q('12a', 'nhào') - .05, 'whoosh', -6), (q('12b', 'khẽ') + .12, 'chach', -1), (q('12b', 'khẽ') + .5, 'gasp', -9),
        (q('13a', 'chạy') - .12, 'whoosh', -4), (q('13a', 'chạy') - .05, 'paper', -5, {'rate': 1.2}), (q('13a', 'nằm') + .05, 'clink', -7), (S('13b') + .25, 'scratch', -9), (q('13b', 'ma'), 'pop', -7), (q('13b', 'giữ'), 'ding', -10),
        (q('14a', 'kéo'), 'scratch', -8), (q('14a', 'nữa') - .2, 'scratch', -8, {'rate': 1.1}), (S('14b') + .1, 'paper', -7), (S('14c') + .15, 'clink', -6), (q('14c', 'bà'), 'fanfare', -8, {'stop': S('15a') + .3}),
        (S('15a') + .5, 'whoosh_s', -9), (q('15a', 'con') - .05, 'ma', -4), (q('15b', 'xỉu') - .1, 'whistle' if hasattr(sfx, 'whistle') else 'whoosh', -7), (q('15b', 'đùng') - .02, 'boom', -5), (q('15b', 'đùng') + .35, 'dust', -10),
        (S('16a') + .3, 'cloth', -7), (q('16a', 'thảm') + .05, 'thud', -9), (S('16b') + .1, 'scratch', -8, {'rate': .85}), (q('16b', 'kéo'), 'scratch', -8, {'rate': .8}),
        (S('17a') + .1, 'ding', -8), (S('17b') + .1, 'whoosh_s', -10), (q('18a', 'màn') - .05, 'cloth', -8), (q('18a', 'cửa') - .05, 'pop', -8),
        (q('19b', 'mở') - .05, 'creak_door', -7), (q('19b', 'toang') + .05, 'thud', -7), (S('19b') + 1.1, 'trombone', -10, {'stop': E('19b') + .3}),
        (S('20a') + .05, 'whoosh', -9), (q('20a', 'nón') - .05, 'ding', -9), *buoc(S('20b') + .1, 3, .22), (S('20b') + 1.05, 'creak_door', -6), (E('20b') - .75, 'boom', -4), (E('20b') - .4, 'paper', -7),
    ]
def BEDS(S, E):
    return [('bed_wind', 0, E('6c'), -21), ('bed_wind', S('8a'), E('16b'), -23), ('bed_boil', S('17a'), E('18a'), -18), ('bed_wind', S('19b'), E('20b'), -18)]
