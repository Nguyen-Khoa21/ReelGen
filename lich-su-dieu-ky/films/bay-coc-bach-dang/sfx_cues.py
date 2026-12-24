"""Sound effects of the Bach Dang film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    teeth = q('S10', 'mọc')
    return [
        (S('S1a') + .06, 'boom', -5), (S('S1a') + .12, 'bone', -8), (S('S1a') + .5, 'creak_rope', -8, {'pan': .3}), (S('S1a') + 1.1, 'debris', -11),
        (q('S1b', 'hai lần') - .1, 'boom', -7, {'pan': .3}), (q('S1b', 'hai lần') + .05, 'debris', -10, {'pan': .3}), (q('S1b', 'năm mươi') + L, 'pop', -7), (q('S1c', 'dính'), 'trombone', -9),
        (q('S2a', 'chín trăm') + L, 'sign', -7), *[(q('S2b', w), 'wood', -5, {'rate': .85}) for w in ('cắm', 'sông')],
        (S('S2c') + .1, 'bubbles', -8), (q('S2c', 'biến'), 'splash_s', -9), (S('S2d') + .1, 'flush', -10), (q('S2d', 'mắc'), 'bone', -6), (q('S2d', 'mắc') + .08, 'thud', -6),
        (S('S3a') + .1, 'drum', -5), (S('S3a') + .75, 'drum', -6), (S('S3a') + 1.35, 'drum', -5), (q('S3a', 'Năm') + .1 + L, 'sign', -8), (S('S3b') + .1, 'rumble', -7), (q('S3c', 'run'), 'gong', -8),
        (q('S4a', 'đói') - .1, 'clink', -5), (S('S4b') + .2, 'splash', -8), (q('S4b', 'đánh'), 'boom', -7), (S('S4c') + .15, 'creak_rope', -9), (q('S4c', 'rút'), 'whimper', -10),
        (q('S5b', 'cắm'), 'wood', -6), (q('S5b', 'xuống'), 'wood', -7, {'pan': .4}), (q('S5b', 'sông'), 'wood', -7, {'pan': -.4}), (q('S5c', 'phủ'), 'cloth', -6), (q('S5c', 'lên'), 'cloth', -7),
        (q('S6a', 'thì'), 'wood', -8, {'rate': 1.2}), (q('S6b', 'là'), 'scratch', -9), (q('S6b', 'nước') - .1, 'drip', -6),
        (S('S7b') + .05, 'steps_e', -9), (q('S7b', 'tướng') - .1, 'cloth', -7), (q('S7c', 'bà') - .1, 'sparkle', -9), (q('S7d', 'nước') - .2, 'drip', -6),
        (S('S8a') + .1, 'drum', -8), (S('S8a') + .8, 'drum', -8), (S('S8b') + .1, 'bubbles', -9), (q('S8c', 'ra'), 'splash', -8), (q('S8c', 'rồi'), 'tick', -6), (q('S8d', 'quay'), 'whoosh', -7), (q('S8d', 'bỏ'), 'splash_s', -8),
        (q('S8e', 'theo') + .1, 'drum', -5), (S('S9a') + .05, 'splash', -8), (S('S9b') + .3, 'wood', -11), (q('S9b', 'rút') - .2, 'drip', -5), (q('S9b', 'nước'), 'flush', -11),
        (S('S10') + .05, 'flush', -8), (teeth - .02, 'bone', -4), (teeth + .12, 'bone', -5, {'pan': .4, 'rate': .9}), (teeth + .24, 'bone', -5, {'pan': -.4, 'rate': 1.1}), (S('S10') + .1, 'rumble', -6),
        (q('S11a', 'mắc'), 'boom', -4), (q('S11a', 'cọc'), 'debris', -7), (q('S11b', 'sầm'), 'boom', -5, {'pan': -.3}), (q('S11b', 'nhau'), 'thud', -6, {'pan': .4}),
        (q('S11c', 'hai') - .05, 'whoosh_big', -7), (q('S11c', 'đổ'), 'drum', -6), (q('S11d', 'bốn trăm') + L, 'stamp', -5), (q('S11e', 'bắt'), 'creak_rope', -7), (q('S11e', 'sống'), 'drip', -7),
        *[(q('S12', 'Sao') + d, 'pop', -7, {'rate': r}) for d, r in ((.1, 1), (.35, 1.12), (.6, 1.25))], (q('S13a', 'Vì') + .1, 'sign', -8), (q('S13a', 'không') + L, 'stamp', -6), (q('S13b', 'giờ') + L, 'sign', -10.5), (q('S13b', 'giờ') + .05, 'tick', -4), (q('S13b', 'giấc') + .1, 'tick', -4),
        (S('S13c') + .1, 'sign', -7), (S('S13c') + .45, 'splash_s', -7), (S('S13d') + .1, 'sign', -7), (E('S13d') - .22, 'bone', -7),
        (q('S13f', 'thấy') + .1, 'sparkle', -8), (q('S13f', 'đồng'), 'tick', -4), (q('S13f', 'hồ') + .12, 'tick', -5),
        (S('S14') + .3, 'creak_rope', -10), (q('S14', 'đánh'), 'splash_s', -7),
        (q('S15a', 'chín') + L, 'sign', -8), (q('S15a', 'đắp'), 'thud', -9), (q('S15b', 'trúng'), 'wood', -4), (q('S15b', 'cọc'), 'dust', -8),
        (q('S16a', 'miếu'), 'gong', -9, {'stop': 99}), (q('S16b', 'làm vua'), 'sparkle', -11), (q('S16c', 'bà hàng') - .3, 'clink', -8), (q('S16c', 'nước') + .1, 'drip', -8, {'stop': 99}),
    ]
def BEDS(S, E):
    return [('bed_river', 0, E('S2d'), -19), ('bed_river', S('S3a'), E('S4c'), -19), ('bed_river', S('S5a'), E('S6b'), -20), ('bed_cicada', S('S7a'), E('S7d'), -24), ('bed_birds', S('S7a'), E('S7d'), -20),
            ('bed_river', S('S8a'), E('S11e'), -18), ('bed_river', S('S13e'), E('S14'), -18), ('bed_birds', S('S15a'), E('S15b'), -18), ('bed_cicada', S('S16a'), E('S16c'), -23, .5)]
