"""Tiếng động tập 4: (giờ, tên, mức dB, tuỳ chọn). q(cảnh, chữ) = lúc chữ đó được đọc."""
L = .07
def EVENTS(q, S, E):
    nem1, nem6, dap = q('1b', 'ném'), q('6a', 'ném') + .28, q('12a', 'đạp') + .05
    nem = [S('10b') + .55, S('10b') + 1.15] + [S('10c') + .28 + i * .185 for i in range(11)]
    return [
        (S('1a') + .05, 'whoosh_s', -11), (S('1a') + 1.0, 'cloth', -11), (nem1, 'swish', -7), (nem1 + .45, 'swish', -8, {'rate': 1.1}),
        (S('2a') + .1, 'whoosh', -10), (q('2a', 'phượt'), 'gasp', -9), (q('2b', 'trăm') + L, 'coins', -6),
        (S('3a') + .2, 'whoosh_s', -9), (S('3a') + .75, 'whoosh_s', -9, {'rate': 1.15}), (S('3a') + 1.35, 'whoosh_s', -9), (S('3b') + .15, 'swish', -9), (S('3b') + .55, 'swish', -9, {'rate': 1.12}), (S('3b') + .95, 'swish', -9, {'rate': 1.2}), (q('3b', 'chỗ') + .1, 'trombone', -11),
        (S('4a') + .1, 'cloth', -11), *[(S('4a') + .3 + .27 * i, 'tick', -5) for i in range(3)], (S('4b') + .1, 'ding', -9), (S('4c') + .05, 'pop', -7), (q('4d', 'hai') + L, 'sign', -8),
        (S('5a') + .1, 'pop', -9), (q('5a', 'bơi'), 'sign', -9),
        (S('6a') + .3, 'cloth', -9), (nem6 - .3, 'cloth', -10), (nem6, 'whoosh', -5), (S('7a') + .1, 'whoosh_s', -8), (q('7b', 'lui') - .05, 'ding', -8),
        (q('8a', 'nước') + L, 'drip', -5), (q('8a', 'nước') + .2, 'tick', -5), (q('8a', 'gió') + L, 'whoosh_s', -9), (q('8a', 'gió') + .2, 'tick', -5), (S('8a') + 2.2, 'swish', -11), (q('8b', 'đẩy'), 'sparkle', -10),
        (S('9a') + .1, 'pop', -9), (S('9a') + .75, 'whoosh_s', -8), (S('9a') + 1.7, 'whoosh_s', -8, {'rate': .85}), (S('9b') + .05, 'whoosh_big', -8), (S('9b') + .2, 'rumble', -12, {'stop': E('9b')}),
        (S('10a') + .15, 'pop', -9), *[(T, 'swish', -10 + .15 * i, {'rate': 1 + .03 * i}) for i, T in enumerate(nem)], (nem[-1] + .15, 'ding', -8),
        (q('11a', 'nắm') + .1, 'stamp', -8), (q('11a', 'kéo'), 'whoosh_s', -9), (S('11b') + .1, 'cloth', -9), (q('11b', 'hết') + L, 'pop', -7), (S('11c') + .45, 'cloth', -8),
        (q('12a', 'hai') + L, 'sign', -8), (dap, 'thud', -9), (dap + .03, 'whoosh_big', -5), (S('12b') + .1, 'pop', -9), (q('12b', 'mạnh') - .1, 'whoosh', -7),
        (S('12c') + .1, 'whoosh_big', -6), (S('12c') + 1.4, 'thud', -4), (S('12c') + 1.52, 'ding', -10),
        (S('13a') + .15, 'ding', -9), (q('13a', 'sôi') + .05, 'lid', -7), (q('13c', 'khoai') + L, 'pop', -8),
        (q('14b', 'được') + .32, 'ding', -9), (S('14c') + .1, 'whoosh_s', -9), *[(S('14c') + .45 + .3 * i, 'pop', -9, {'rate': 1 + .06 * i}) for i in range(7)],
    ]
def BEDS(S, E):
    return [('bed_air', 0, E('4d'), -20), ('bed_boil', S('5a'), E('5a'), -20), ('bed_air', S('5b'), E('8b'), -20), ('bed_air', S('10a'), E('12c'), -20),
            ('bed_boil', S('13a'), E('14b'), -17), ('bed_air', S('14c'), E('14c'), -20)]
