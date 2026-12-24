"""Sound effects of the Wojtek film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    paw = q('S1e', 'móng')
    return [
        (S('S1a') + .06, 'drum', -5), (S('S1a') + .7, 'drum', -6), (S('S1a') + 1.15, 'pant', -11), *[(S('S1b') + .25 + .42 * i, 'steps_e', -9) for i in range(3)], (q('S1b', 'lạ'), 'growl', -12, {'rate': 1.2}),
        (S('S1c') + .05, 'paper', -8.5), (q('S1d', 'bậc') - .05, 'stamp', -5), (paw, 'thud', -3), (paw + .04, 'wood', -13), (paw + .25, 'clink', -9),
        (q('S2', 'một') - .1, 'drum', -6), (q('S2', 'gấu') + .1, 'growl', -7),
        (S('S3a') + .1, 'rumble', -8), (q('S3b', 'gặp'), 'steps_e', -10), (q('S3c', 'gấu') - .1, 'cloth', -7), (q('S3c', 'gấu') + .05, 'pup', -5), (q('S3d', 'chết') + .1, 'whimper', -8), (q('S3e', 'mua'), 'coins', -6),
        (q('S3f', 'cho'), 'bubbles', -10), (q('S3f', 'chai'), 'clink', -7), (q('S4', 'Wojtek'), 'pup', -7), (S('S4') + .15, 'wood', -9),
        *[(S('S5a') + .3 + .35 * i, 'pop', -6, {'rate': 1.1 - .15 * i}) for i in range(3)], (q('S5b', 'nhau') - .1, 'thud', -5), (S('S5b') + .1, 'claps', -10), (q('S5c', 'uống'), 'clink', -6), (q('S5c', 'bia'), 'bubbles', -8),
        (q('S5d', 'nhai'), 'snip', -6), (q('S5d', 'luôn'), 'snip', -7, {'rate': .85}),
        (S('S6a') + .2, 'rumble', -9), (q('S6a', 'lên'), 'steps_e', -10), (q('S6b', 'cấm') + L, 'sign', -4), (q('S6c', 'bỏ') + .3, 'whimper', -6), (q('S6d', 'không') - .05, 'cloth', -8), (q('S6e', 'nhập'), 'ding', -7),
        (S('S7a') + .1, 'paper', -7), (q('S7a', 'tờ'), 'paper', -8), (q('S7a', 'hẳn'), 'stamp', -4), (q('S7b', 'hai trăm'), 'pop', -5), (q('S7b', 'năm mươi'), 'pop', -5, {'rate': 1.1}), (q('S7b', 'ba'), 'pop', -5, {'rate': 1.2}),
        (q('S7c', 'không') + .05, 'scratch', -4), (q('S7d', 'binh') + L, 'sign', -6), (q('S7d', 'Wojtek'), 'fanfare', -10),
        (S('S8a') + .15, 'boom', -5, {'pan': -.4}), (q('S8a', 'Cassino'), 'boom', -7, {'pan': .5}), (q('S8b', 'đứng'), 'growl', -10), (S('S8c') + .1, 'steps_e', -8), (q('S8c', 'từng'), 'steps_e', -8), (q('S8c', 'đạn'), 'wood', -6),
        (q('S8d', 'luôn'), 'scratch', -8), (q('S8d', 'huy') + .05, 'ding', -8), (S('S9') + .3, 'pant', -12, {'rate': .7}),
        (S('S10a') + .15, 'chain', -10), (S('S10a') + .6, 'chain', -11), (q('S10b', 'đày'), 'steps_e', -11), (q('S10c', 'mất'), 'paper', -9), (q('S10d', 'mẹ') + .1, 'whimper', -8, {'rate': 1.15}), (q('S10e', 'nhận') + .05, 'cloth', -7),
        (q('S11a', 'kết'), 'clink', -6), (S('S11b') + .15, 'steps_e', -11), (S('S11c') + .1, 'drip', -9), (q('S11d', 'đi'), 'steps_e', -10), (q('S11e', 'nổi') - .1, 'wood', -7), (q('S11e', 'gấu'), 'clink', -8.5),
        (q('S12a', 'bốn mươi') + L, 'sign', -8), (E('S12b') - .25, 'chain', -9), (q('S12c', 'mười'), 'drip', -10),
        (q('S13a', 'rào') - .1, 'creak_rope', -8), (q('S13a', 'vào'), 'clink', -6), (q('S13b', 'nhau'), 'thud', -6), (q('S13b', 'ngày'), 'growl', -9, {'rate': 1.15}),
        (q('S14b', 'kể') + .02, 'tick', -10), (q('S14d', 'giơ') - .1, 'cloth', -8), (q('S14d', 'chào') + .2, 'growl', -10, {'rate': 1.1, 'stop': 99}),
    ]
def BEDS(S, E):
    return [('bed_air', 0, E('S2'), -20), ('bed_cicada', S('S3a'), E('S3c'), -25), ('bed_air', S('S3d'), E('S3f'), -20), ('bed_birds', S('S4'), E('S5d'), -20), ('bed_river', S('S6a'), E('S6e'), -20), ('bed_air', S('S8a'), E('S8d'), -19),
            ('bed_cicada', S('S9'), E('S9'), -24), ('bed_air', S('S10a'), E('S10d'), -18), ('bed_river', S('S11b'), E('S11b'), -20), ('bed_birds', S('S11c'), E('S11d'), -20), ('bed_birds', S('S12a'), E('S14d'), -19, .5)]
