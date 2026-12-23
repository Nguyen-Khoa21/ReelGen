"""Sound effects for the Erfurt film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken.
The pit where people died gets low, sober sounds; the comic ones belong to the two men arguing."""
L = 0.07
def EVENTS(q, S, E):
    return [
        (S('S1a') + .04, 'boom', -7), (S('S1a') + .16, 'debris', -9), (S('S1a') + .75, 'whoosh_big', -13),
        (S('S1b') + .12, 'splash', -8), (S('S1b') + .9, 'bubbles', -15),
        (S('S1c') + .34, 'splash_s', -9), (S('S1c') + .7, 'coin', -13),
        (S('S1d') + .3, 'whoosh', -12), (q('S1d', 'họ đang') + .1, 'bicker', -13),
        (q('S2a', 'Erfurt') + L, 'sign', -5), (S('S2b') + .26, 'pop', -6), (S('S2b') + .02, 'paper', -11),
        (S('S3a') + .15, 'bicker', -13, {'pan': -.4}), (S('S3a') + .8, 'cloth', -13, {'pan': .4}),
        (S('S3b') + .1, 'wood', -10, {'pan': -.2}), (S('S3c') + .12, 'clink', -8, {'pan': .2}),
        (q('S3d', 'mãi') + L, 'paper', -7), (q('S3d', 'mãi') + .3, 'bicker', -12, {'pan': .3}),
        (q('S4a', 'mười tám') + L, 'sign', -6), (S('S4b') + .1, 'steps_e', -9), (S('S4b') + .25, 'clink', -10, {'pan': -.4}),
        (S('S4c') + .3, 'thud', -9), (q('S4d', 'đây') + L, 'gong', -9), (S('S4e') + .1, 'wood', -9),
        (S('S5a') + .1, 'steps_e', -10, {'pan': .3}), (S('S5a') + 1.0, 'steps_e', -12, {'pan': -.3}),
        (S('S5b') + .2, 'wood', -10), (S('S5c') + .4, 'creak_rope', -11),
        (S('S5d') + .15, 'creak_rope', -8), (S('S5d') + .7, 'dust', -8), (S('S5e') + .05, 'squeak', -9, {'pan': .3}),
        (S('S6a') + L, 'snap_rope', -5), (q('S6a', 'Cả sàn') + .12, 'boom', -7), (q('S6a', 'Cả sàn') + .22, 'debris', -5),
        (S('S6b') + .3, 'whoosh_big', -8), (S('S6b') + .75, 'wood', -9),
        (S('S6c') + .1, 'whoosh', -13), (q('S6c', 'không phải') + L, 'stamp', -6),
        (q('S6d', 'hố phân') + L, 'splash', -6), (q('S6d', 'hố phân') + .55, 'bubbles', -14),
        (S('S7a') + .08, 'paper', -8), (S('S7b') + .1, 'creak_rope', -12), (S('S7b') + .7, 'drip', -11),
        (S('S7c') + .5, 'drip', -11, {'pan': -.3}), (q('S7d', 'sáu mươi') + L, 'drum', -8), (S('S7d') + .06, 'paper', -11),
        (S('S8a') + .3, 'debris', -14), (S('S8b') + .1, 'sparkle', -10), (S('S8c') + .1, 'debris', -9), (q('S8c', 'mà tường') + .1, 'thud', -9),
        (S('S8d') + .15, 'wood', -8), (S('S8d') + .75, 'steps_e', -12),
        (S('S9a') + .08, 'whoosh_s', -11), (q('S9a', 'cái hố') + L, 'pop', -6), (S('S9b') + .3, 'wood', -10), (S('S9b') + 1.2, 'wood', -12),
        (S('S9c') + .2, 'drip', -9), (S('S9c') + .7, 'splash_s', -10), (S('S9c') + 1.25, 'splash_s', -11),
        (S('S9d') + .2, 'bubbles', -11), (S('S9e') + .1, 'creak_rope', -9), (S('S9e') + .5, 'squeak2', -11, {'pan': -.3}),
        (S('S9f') + .15, 'bicker', -13, {'pan': -.3}), (S('S9f') + .9, 'scurry', -12, {'pan': .2}),
        (S('S10a') + .15, 'steps_e', -9), (S('S10a') + .8, 'whoosh_s', -12, {'pan': .3}),
        (S('S10b') + .55, 'bubbles', -11), (q('S10b', 'cãi nhau') - .1, 'splash_s', -8),
        (S('S10c') + .15, 'cloth', -10, {'pan': -.3}), (S('S10d') + .1, 'whoosh_big', -10), (S('S10d') + .9, 'debris', -11),
        (S('S10e') + .1, 'splash', -8), (S('S10e') + .4, 'sparkle', -12), (q('S10f', 'cãi tiếp') + L, 'bicker', -8, {'pan': .2}),
        (S('S11a') + .15, 'fanfare', -14), (q('S11a', 'dẹp') + L, 'sign', -5),
        (S('S11b') + L, 'boom', -8), (S('S11c') + L, 'boom', -8), (S('S11c') + .15, 'debris', -10),
        (S('S11d') + .1, 'whoosh_s', -13), (S('S11d') + 1.2, 'bicker', -10, {'pan': -.3}), (E('S11d') - .45, 'trombone', -11),
    ]
def BEDS(S, E):
    return [
        ('bed_sewer', S('S1b'), E('S1c'), -20, .3), ('bed_bustle', S('S1d'), E('S1d'), -22), ('bed_market', S('S2a'), E('S2a'), -20), ('bed_air', S('S2b'), E('S2b'), -28),
        ('bed_birds', S('S3a'), E('S3d'), -19), ('bed_market', S('S4a'), E('S4a'), -20), ('bed_air', S('S4b'), E('S4b'), -24), ('bed_market', S('S4c'), E('S4c'), -20),
        ('bed_bustle', S('S4d'), E('S4e'), -21), ('bed_market', S('S5a'), E('S5a'), -18), ('bed_bustle', S('S5b'), E('S5c'), -17), ('bed_bustle', S('S5d'), E('S5e'), -24),
        ('bed_air', S('S6b'), E('S6c'), -24), ('bed_sewer', S('S6d'), E('S6d'), -20), ('bed_air', S('S7a'), E('S7a'), -28), ('bed_sewer', S('S7b'), E('S7c'), -20, .3), ('bed_air', S('S7d'), E('S7d'), -27),
        ('bed_air', S('S8a'), E('S8d'), -23, .3), ('bed_sewer', S('S9a'), E('S9d'), -22), ('bed_bustle', S('S9e'), E('S9e'), -24), ('bed_bustle', S('S9f'), E('S9f'), -20),
        ('bed_market', S('S10a'), E('S10a'), -19), ('bed_sewer', S('S10b'), E('S10c'), -20), ('bed_air', S('S10d'), E('S10d'), -25), ('bed_sewer', S('S10e'), E('S10f'), -20),
        ('bed_bustle', S('S11a'), E('S11a'), -22), ('bed_air', S('S11b'), E('S11c'), -24), ('bed_sewer', S('S11d'), E('S11d'), -19),
    ]
