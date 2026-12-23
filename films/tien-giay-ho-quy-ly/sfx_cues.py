"""Sound effects of the paper money film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    kho, tan, chay, vo, het = q('S4c', 'vào kho') + .27, q('S5e', 'tội phạm'), q('S9c', 'đáng giá') - .45, q('S9d', 'không ra lệnh') + .42, q('S11d', 'không còn')
    dong = q('S8c', 'cửa hàng') - .25; do = q('S10a', 'sụp đổ'); con = q('S9b', 'vẫn còn'); hu = q('S11c', 'những hũ')
    return [
        (S('S1a') + .05, 'coins', -7), (S('S1b') + .2, 'coin', -5), (S('S1b') + .26, 'thud', -9), (S('S1c') + .25, 'paper', -6), (S('S1c') + .7, 'paper', -8, {'rate': 1.15}),
        (q('S1d', 'hai mươi') - .05 + L, 'ding', -5), (q('S1d', 'hai mươi') + .05, 'claps', -11), (S('S1e') + .35, 'bicker', -7), (q('S1e', 'vẫn chê') + .1, 'trombone', -9),
        (q('S1f', 'là giấy') + .05, 'paper', -10),
        (S('S2a') + .03, 'gong', -9), (S('S2c') + .2, 'steps_e', -10), (q('S2c', 'Hồ Quý Ly') - .02, 'drum', -5),
        *[(S('S2d') + .19 + .42 * i, 'stamp', -6 - i % 2) for i in range(int((E('S2d') - S('S2d') - .15) / .42))], (S('S2e') + .1, 'whoosh', -10), (S('S2e') + .6, 'paper', -9),
        (S('S3a') + .12, 'sparkle', -7), (S('S3b') + .05, 'paper', -7), (S('S3b') + .5, 'bubbles', -10), (S('S3c') + .05, 'paper', -7), (S('S3c') + .55, 'splash_s', -11), (S('S3d') + .05, 'paper', -7), (q('S3d', 'vẽ rồng') + .1, 'whoosh', -10),
        (S('S4a') + .1, 'coins', -9), (q('S4b', 'tiêu') - .05 + L, 'sign', -4), (q('S4b', 'Cấm giấu') - .05 + L, 'sign', -4), (S('S4c') + .1, 'coins', -6), (kho, 'boom', -8), (kho + .04, 'wood', -10), (kho + .1, 'dust', -10),
        (S('S5a') + .1, 'chain', -8), (q('S5a', 'tội chết') - .05 + L, 'sign', -6), (q('S5a', 'tội chết') + .06, 'drum', -5), (S('S5b') + .3, 'clink', -8), (S('S5b') + .75, 'clink', -9, {'rate': 1.15}), (S('S5c') + .15, 'chain', -9), (S('S5d') + .25, 'coin', -7), (tan, 'wood', -7), (tan + .03, 'thud', -8), (tan + .3, 'giggle', -11, {'pan': .4}),
        (S('S6a') + .1, 'whoosh', -10), (S('S6a') + .4, 'paper', -7), (S('S6b') + .1, 'scurry', -9), (S('S6c') + .15, 'stamp', -7), (S('S6c') + .5, 'giggle', -10), (S('S6d') + .1, 'claps', -8),
        *[(S('S6e') + .05 + .36 * i, 'drum', -7 - i % 2 * 2) for i in range(4)], (S('S6f') + .15, 'claps', -11, {'pan': -.3}),
        (S('S7a') + .2, 'bicker', -9), (q('S7b', 'lắc đầu') + .02, 'whoosh_s', -8), (q('S7b', 'lắc đầu') + .3, 'whoosh_s', -9, {'rate': 1.15}), (S('S7c') + .03, 'gong', -8), (q('S7d', 'luật mới') - .1, 'paper', -5),
        (q('S8a', 'có tội') - .05 + L, 'sign', -4), (q('S8b', 'có tội') - .05 + L, 'sign', -4), (dong + .1, 'wood', -7), (dong + .22, 'wood', -6, {'rate': .9}), (dong + .34, 'wood', -6, {'rate': 1.1}), (q('S8c', 'có tội') - .05 + L, 'sign', -4), (q('S8d', 'cũng phải bán') + .05, 'thud', -6),
        *[(S('S9b') + .46 + .17 * i, 'clink', -8, {'rate': .92 + .07 * i}) for i in range(5)], (con + .02, 'sparkle', -7), (con + .1, 'sign', -6), (chay + .05, 'whoosh', -8), (q('S9c', 'lòng tin') - .08 + L, 'sign', -4),
        (q('S9d', 'không ra lệnh') + .02, 'snap_rope', -5), (vo, 'boom', -7), (vo + .04, 'debris', -7),
        (do - .1, 'creak_rope', -11), (do + .3, 'boom', -5), (do + .4, 'clink', -7, {'rate': .85}), (S('S10b') + .15, 'paper', -7), (S('S10b') + .7, 'paper', -9, {'rate': .9}),
        (q('S11a', 'chưa ai') + .1, 'pop', -9), (S('S11b') + .15, 'whoosh_big', -9), (S('S11c') + .15, 'scratch', -9), (S('S11c') + .5, 'scratch', -10, {'rate': 1.1}), (hu + .02, 'wood', -10, {'rate': .8}), (hu + .42, 'sparkle', -9),
        *[(het - .05 + .11 * i, 'pop', -9, {'rate': .8 + .08 * i}) for i in range(5)], (S('S11e') + .2, 'roll', -11), (S('S11f') + .05, 'coins', -10), (E('S11f') - .62, 'coins', -5), (E('S11f') - .55, 'sparkle', -7),
    ]
def BEDS(S, E):
    return [('bed_bustle', 0, E('S1f'), -21), ('bed_air', S('S2a'), E('S2d'), -26), ('bed_bustle', S('S2e'), E('S2e'), -19), ('bed_air', S('S3a'), E('S3d'), -28), ('bed_bustle', S('S4a'), E('S4c'), -23),
            ('bed_sewer', S('S5a'), E('S5a'), -21), ('bed_cicada', S('S5b'), E('S5b'), -22), ('bed_sewer', S('S5c'), E('S5e'), -21), ('bed_birds', S('S6a'), E('S6c'), -19), ('bed_bustle', S('S6d'), E('S6f'), -18),
            ('bed_market', S('S7a'), E('S7b'), -20), ('bed_air', S('S7c'), E('S7d'), -26), ('bed_market', S('S8a'), E('S9a'), -21), ('bed_bustle', S('S9b'), E('S9d'), -24),
            ('bed_air', S('S10a'), E('S10b'), -24), ('bed_birds', S('S11a'), E('S11a'), -16), ('bed_sewer', S('S11b'), E('S11f'), -22, .4)]
