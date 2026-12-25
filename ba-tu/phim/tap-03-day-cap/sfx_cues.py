"""Tiếng động tập 3: (giờ, tên, mức dB, tuỳ chọn). q(cảnh, chữ) = lúc chữ đó được đọc."""
L = .07
def EVENTS(q, S, E):
    roi, oan, thoi = q('3b', 'treo'), q('6b', 'cong'), q('7b', 'thổi')
    keo, dau2 = q('11a', 'kéo'), q('12b', 'đầu')
    return [
        (S('1a') + .06, 'whoosh_s', -9), (S('1a') + .75, 'creak_rope', -7), (S('1b') + .05, 'whoosh_big', -8), (q('1b', 'ba') + L, 'sign', -8), (q('1c', 'treo') + .2, 'creak_rope', -7, {'rate': .85}), (q('1c', 'treo') + .4, 'thud', -7), (q('1c', 'treo') + .42, 'boom', -12),
        (S('2a') + .1, 'steps_e', -10, {'stop': S('2a') + 1.5}), (S('2b') + .1, 'squelch', -9), (q('2b', 'bốn') + L, 'coins', -6),
        (q('3a', 'trái'), 'whoosh_s', -8), (q('3a', 'phải'), 'whoosh_s', -8, {'rate': 1.15}), (q('3a', 'phải') + .25, 'gasp', -9), (S('3b') + .1, 'whoosh', -8), (roi, 'creak_rope', -5), (q('3b', 'áo'), 'cloth', -9),
        (S('4a') + .15, 'cloth', -11), *[(S('4b') + .08 + .25 * i, 'tick', -5) for i in range(3)], (q('4c', 'năm') + L, 'ding', -8), (q('4c', 'canh') + L, 'pop', -7), (q('4d', 'bếp') + L, 'pop', -7),
        (q('5a', 'la'), 'pop', -8), (q('5a', 'xuống') + L, 'pop', -9, {'rate': 1.25}),
        (q('6a', 'rút'), 'swish', -6), (q('6a', 'rút') + .15, 'cloth', -8), (q('6a', 'dài'), 'whoosh_s', -9), (q('6b', 'thúng'), 'wood', -8), (oan, 'creak_rope', -4, {'rate': .8}), (oan + .3, 'thud', -8),
        (S('7a') + .15, 'creak_rope', -8), (thoi - .15, 'whoosh_big', -4), (q('7b', 'nhắm'), 'gasp', -9),
        (q('8a', 'nghiêng'), 'creak_rope', -6), (q('8a', 'đứng') + .1, 'ding', -9),
        (S('9a') + .1, 'pop', -9), (q('9a', 'xô') - .1, 'whoosh', -7), (q('9a', 'lộn'), 'whoosh_big', -5), (q('9a', 'vèo') + .1, 'trombone', -11),
        (S('9b') + .1, 'pop', -9, {'rate': 1.2}), (q('9b', 'dài') + L, 'swish', -8), (q('9b', 'nặng') + L, 'thud', -7), (q('9b', 'nghiêng'), 'creak_rope', -8, {'rate': .7}),
        (S('10a') + .15, 'whoosh_s', -12), (q('10a', 'cong') + L, 'sign', -7), (q('10b', 'thấp') + L, 'thud', -8), (q('10b', 'thấp') + .17, 'thud', -9, {'rate': 1.1}),
        (keo, 'whoosh', -8), (keo + .5, 'ding', -9), (q('11b', 'chuồn'), 'pop', -8), (q('11b', 'đậu'), 'sparkle', -10), (q('11b', 'mỏ') + L, 'tick', -5), (q('11b', 'rớt'), 'swish', -11),
        (q('12a', 'gỡ'), 'creak_rope', -7), (q('12a', 'bí'), 'wood', -7), (q('12a', 'bí') + .17, 'wood', -8, {'rate': .9}), (dau2, 'creak_rope', -5, {'rate': .85}), (dau2 + .1, 'grumble', -10), (q('12b', 'ba'), 'thud', -6), (q('12b', 'ba') + .05, 'chain', -12),
        (S('13a') + .1, 'creak_rope', -9), (q('13a', 'vững') + L, 'fanfare', -11),
        (S('14a') + .1, 'ding', -9), (q('14a', 'sôi') + .05, 'lid', -7), (S('14c') + .5, 'pop', -8),
        (q('15a', 'khựng'), 'stamp', -8), (q('15b', 'được') + .32, 'ding', -9),
        (S('15c') + .15, 'creak_rope', -8), (S('15c') + 1.7, 'creak_rope', -9, {'rate': .9}),
    ]
def BEDS(S, E):
    K = .08
    return [('bed_wind', 0, E('3b'), -18), ('bed_street', 0, E('3b'), -23), ('bed_wind', S('4a'), E('8a'), -20), ('bed_street', S('4a'), E('8a'), -23),
            ('bed_air', S('9a'), E('11b'), -19), ('bed_wind', S('12a'), E('13a'), -18), ('bed_street', S('12a'), E('13a'), -23), ('bed_boil', S('14a'), E('15b'), -17), ('bed_wind', S('15c'), E('15c'), -18, K), ('bed_street', S('15c'), E('15c'), -23, K)]
