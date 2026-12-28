"""Tiếng động tập 5: (giờ, tên, mức dB, tuỳ chọn). q(cảnh, chữ) = lúc chữ đó được đọc."""
import numpy as np, sfx
L, SR = .07, sfx.SR
def _coi(d):                                           # còi báo động hai giọng, 2 nhịp mỗi giây
    t = np.arange(int(d * SR)) / SR; f = np.where((t * 4) % 2 < 1, 880., 660.); f = np.convolve(np.pad(f, 240, 'edge'), np.ones(481) / 481, 'valid')[:len(t)]
    p = 2 * np.pi * np.cumsum(f) / SR; return sfx.band(np.tanh(1.6 * np.sin(p) + .5 * np.sin(2 * p) + .25 * np.sin(3 * p)), 300, 4200)
def coi(): x = _coi(1.5); return x * np.minimum(1, np.arange(len(x)) / (.01 * SR)), 0.01
def zap():                                             # chạm trúng tia
    d = .34; t = np.arange(int(d * SR)) / SR; p = 2 * np.pi * np.cumsum(1900 * np.exp(-t * 7) + 170) / SR
    return sfx.band(np.sign(np.sin(p)) * np.exp(-t / .1) + .5 * sfx.noise(d)[:len(t)] * np.exp(-t / .04), 200, 7000), 0.004
def hien():                                            # tia hiện ra: ù lên nhẹ
    d = .55; t = np.arange(int(d * SR)) / SR; p = 2 * np.pi * np.cumsum(300 + 420 * t / d) / SR
    return sfx.band((np.sin(p) + .6 * np.sin(2.01 * p) + .4 * np.sin(3 * p)) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.2, 200, 5000), 0.2
def bed_ru(d): t = np.arange(int(d * SR)) / SR; return sfx.band(np.sin(2 * np.pi * 240 * t) + .7 * np.sin(2 * np.pi * 361 * t) + .4 * np.sin(2 * np.pi * 720 * t) * (1 + .4 * np.sin(2 * np.pi * 7 * t)), 150, 3000)
sfx.coi, sfx.zap, sfx.hien, sfx.bed_coi, sfx.bed_ru = coi, zap, hien, _coi, bed_ru

def EVENTS(q, S, E):
    buoc = lambda a, n, d, db=-9: [(a + d * i, 'cloth', db, {'rate': 1 + .05 * (i % 2)}) for i in range(n)]
    return [
        (S('1a') + .05, 'swish', -11), (q('1a', 'laser') - .1, 'hien', -8), (q('1b', 'rắc'), 'swish', -9),
        (S('2a') + .1, 'whoosh', -9), (S('2b') + .1, 'pop', -9), (q('2b', 'triệu') - .2, 'coins', -6),
        (q('3a', 'lộn') - .1, 'whoosh', -6), (q('3b', 'uốn') - .1, 'creak_rope', -7), (q('3c', 'né') - .05, 'whoosh_s', -10), (q('3c', 'phim') - .2, 'sparkle', -10), (q('3d', 'trúng'), 'whoosh_s', -8, {'rate': .85}), (q('3d', 'tia') + .1, 'zap', -2),
        (S('4a') + .02, 'coi', -6, {'stop': E('4a')}), (q('4b', 'sập') - .1, 'chain', -7), (q('4b', 'xuống') + .12, 'boom', -3), (q('4c', 'nữa'), 'gasp', -8),
        *[(S('5a') + .25 + .27 * i, 'tick', -5) for i in range(3)], (q('5b', 'giờ') + .1, 'ding', -9), (S('5c') + .1, 'pop', -7), (S('5d') + .1, 'whoosh', -8),
        (S('6a') + .1, 'whoosh_s', -9), (S('7a') + .1, 'cloth', -11), (q('7a', 'sáng') + .35, 'ding', -9),
        (S('8a') + .4, 'scratch', -9), (S('8a') + .9, 'cloth', -10), (q('8b', 'lên') - .1, 'swish', -6), (S('9a') + .3, 'sparkle', -9), (S('9b') + .15, 'hien', -5), (q('9b', 'đó') - .1, 'hien', -6, {'rate': 1.2}),
        (S('10a') + .1, 'sign', -8), (S('10a') + .7, 'zap', -11), (S('10b') + .1, 'sign', -8), (q('10b', 'thẳng'), 'whoosh', -8), (S('10c') + .1, 'pop', -9),
        (q('11a', 'bột') + .05, 'tick', -5), (q('11a', 'văng'), 'swish', -8), (q('11b', 'văng'), 'swish', -8, {'rate': 1.15}), (q('11b', 'thấy') + .05, 'ding', -8), (S('11c') + .15, 'whoosh_s', -11), (q('11c', 'khói'), 'sparkle', -11),
        *buoc(S('12a') + .2, 3, .38), (q('12b', 'chui') - .1, 'whoosh_s', -8), (q('12c', 'bước') - .05, 'swish', -8), (q('12c', 'qua') + .15, 'cloth', -9), *buoc(S('12d') + .2, 3, .36),
        *buoc(S('13a') + .15, 2, .3), (q('13a', 'rắc') - .05, 'swish', -6), (S('13b') + .1, 'hien', -5), (q('13b', 'mũi') - .05, 'gasp', -7),
        (q('15a', 'xuống') + .1, 'clink', -7), (q('15b', 'gập') + .05, 'creak_door', -7), (q('15b', 'lại'), 'cloth', -12), (q('15b', 'ghế'), 'snip' if hasattr(sfx, 'snip') else 'tick', -5), (q('15c', 'đẩy') + .05, 'scratch', -7), (q('15c', 'tuốt'), 'whoosh_big', -6),
        (S('16a') + .1, 'ding', -9), (q('16a', 'sôi') + .05, 'lid', -7), (S('17a') + .5, 'drip', -5), (S('17a') + 1.0, 'drip', -5, {'rate': 1.1}), (S('17a') + 1.5, 'drip', -6, {'rate': .92}), (S('17a') + 1.95, 'trombone', -9, {'stop': S('18a') + .4}),
        (q('18a', 'giỏ'), 'cloth', -8), (S('18b') + .1, 'whoosh_s', -9), (S('18b') + .6, 'pop', -7), (q('19a', 'được') + .32, 'ding', -9),
        *buoc(S('20a') + .1, 3, .28), (S('20a') + 1.6, 'clink', -8), (S('20a') + 2.2, 'swish', -8), (E('20a') - .55, 'hien', -8),
    ]
def BEDS(S, E):
    return [('bed_ru', 0, E('3d'), -21), ('bed_coi', S('4b'), E('4c'), -14), ('bed_coi', S('5a'), E('7a'), -23), ('bed_ru', S('8a'), E('9b'), -21), ('bed_ru', S('10a'), E('10a'), -17), ('bed_ru', S('10b'), E('15c'), -21),
            ('bed_boil', S('16a'), E('18a'), -17), ('bed_ru', S('18b'), E('18b'), -20), ('bed_boil', S('19a'), E('19a'), -17), ('bed_ru', S('20a'), E('20a'), -21)]
