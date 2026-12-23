"""Sound effects of the Ho Quyen film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    dut, day, ep, sup = q('S3b', 'đứt'), q('S5b', 'đẩy'), q('S14c', 'ép chặt'), q('S15a', 'sụp đổ')
    t0, win = S('S14a'), q('S14a', 'luôn thắng'); five = q('S7e', 'năm') - .05; door = q('S13b', 'mở') - .3
    return [
        (S('S1a') + .16, 'roar', -6, {'pan': .5}), (S('S1b') + .1, 'trumpet', -9, {'pan': -.5}), (q('S1b', 'hổ') + .12, 'roar_short', -5, {'pan': .3}),
        (q('S1c', 'không bao giờ'), 'drum', -6),
        (S('S2a') + .25, 'splash_s', -8), (S('S2b') + .3, 'growl', -9, {'pan': .3}), (E('S2c') - .06, 'creak_rope', -9), (S('S2d') + .3, 'trumpet', -11, {'pan': -.4}),
        (dut, 'creak_rope', -8), (dut + .02, 'snap_rope', -5), (S('S4a') + .12, 'roar_short', -8), (q('S4a', 'nhảy') + .1, 'whoosh', -11), (q('S4a', 'sông') - .05, 'splash', -3),
        (S('S4b') + .1, 'splash_s', -10, {'pan': -.4}), (S('S4b') + .55, 'splash_s', -10, {'pan': -.2}), (q('S4b', 'vua') + .1, 'gasp', -8, {'pan': .4}),
        (q('S5a', 'cầm sào') + .05, 'whoosh_s', -8), (day + .14, 'thud', -6), (day + .16, 'splash_s', -8), (day + .5, 'growl', -9, {'rate': 1.25}),
        (S('S5c') + .3, 'cheer', -11, {'pan': .3}), (q('S5c', 'giữa dòng') + .03, 'splash', -5),
        (q('S6a', 'bỏ luôn') - .05, 'cough', -5, {'pan': -.3}), (q('S6b', 'thì không'), 'drum', -5), (S('S6c') + .02, 'paper', -11), (q('S6c', 'trường') + .1, 'gong', -9),
        (q('S7a', 'mọc lên') - .55, 'rumble', -4), (q('S7b', 'sáu mét') + L, 'pop', -4), (q('S7c', 'bốn mươi bốn') + L, 'pop', -4, {'rate': .9}), (q('S7d', 'vua') + .1, 'cheer', -11),
        *[(five + i * .11 + L, 'pop', -5, {'rate': 1 + .1 * i, 'pan': .6 - .3 * i}) for i in range(5)],
        (q('S8a', 'công bằng') + .05, 'ding', -10), (E('S8b') - .05, 'tension', -8),
        (q('S9a', 'đói') + .2, 'whimper', -6), (q('S9b', 'bẻ') + .02, 'bone', -4), (q('S9b', 'bẻ') + .16, 'whimper', -9, {'rate': 1.15}), (q('S9c', 'cắt') + .02, 'snip', -2),
        (q('S10a', 'voi') + .2, 'trumpet_happy', -7), (q('S10b', 'nguyên') + .05, 'sparkle', -7),
        (q('S12a', 'chưa bao giờ') + L, 'stamp', -5), (q('S12b', 'triều đình') - .05 + L, 'sign', -4), (q('S12c', 'kẻ thù') - .05 + L, 'sign', -4), (q('S12c', 'đình') + .1, 'roar_short', -7),
        (q('S12d', 'thua') + .02, 'drum', -5), (S('S12e') + .35, 'laugh', -9), (q('S13a', 'có sẵn') - .05 + L, 'sign', -4),
        (door, 'creak_door', -10), (door + .22, 'growl', -8),
        *[(t0 + k / 4.99 * (win - t0 + .1), 'wood', -8, {'rate': .9 + .08 * k}) for k in (1, 2, 3, 4)], (win + .28, 'trumpet_happy', -8, {'pan': -.4}),
        (S('S14b') + .04, 'drum', -6), (q('S14b', 'trận cuối') - .22, 'roar_short', -7, {'pan': .4}), (q('S14b', 'ghi lại') - .1, 'trumpet', -11, {'pan': -.4}),
        (ep, 'boom', -5), (ep + .05, 'debris', -9), (q('S14c', 'tường') - .1, 'whimper', -9),
        (sup, 'boom', -9), (sup + .05, 'debris', -9), (sup - .015, 'clink', -13), (sup + .25, 'clink', -10, {'rate': 1.15}),
        (q('S16c', 'hằn') + .06, 'gasp', -7),
        (S('S16d') + .05, 'scratch', -9), (q('S16d', 'hổ') + .36, 'growl', -11, {'stop': 99, 'rate': 1.1}),       # far away, under the last word's tail
    ]
def BEDS(S, E):
    return [('bed_crowd', 0, E('S1b'), -20), ('bed_river', S('S2a'), E('S5c'), -21), ('bed_crowd', S('S2b'), E('S2d'), -21), ('bed_crowd', S('S7d'), E('S7d'), -20),
            ('bed_crowd', S('S14a'), E('S14c'), -20), ('bed_wind', S('S15b'), E('S15b'), -13), ('bed_birds', S('S16a'), E('S16a'), -16), ('bed_cicada', S('S16a'), E('S16b'), -25, .4)]
