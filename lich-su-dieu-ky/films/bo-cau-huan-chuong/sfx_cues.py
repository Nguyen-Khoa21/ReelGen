"""Sound effects of the pigeon film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    return [
        (S('S1a') + .05, 'clink', -8), (S('S1a') + .25, 'thud', -8), (S('S1b') + .03, 'whoosh_big', -8), (S('S1b') + .3, 'tick', -8), (S('S1c') + .02, 'clink', -7), (S('S1c') + .3, 'giggle', -10),
        (S('S1d') + .02, 'static', -9, {'stop': E('S1d')}), (S('S1e') + .05, 'cloth', -8), (S('S1e') + .2, 'whoosh_s', -8), (q('S1f', 'bồ câu') - .02, 'coo', -4),
        (q('S2a', 'Gi Ai') - .05 + L, 'sign', -6), (S('S2a') + .7, 'coo', -9, {'rate': 1.1}), (S('S2b') + .05, 'wood', -7), (q('S2b', 'nửa ký') + L, 'ding', -7), *[(S('S2c') + .08 + .1 * i, 'tick', -7) for i in range(10)],
        (S('S3a') + .15, 'paper', -7), (S('S3a') + .55, 'pop', -8), (S('S3b') + .1, 'wood', -9), (S('S3c') + .1, 'thud', -8), (S('S3d') + .05, 'clink', -8), (S('S3e') + .2, 'whoosh', -8), (S('S3e') + .66, 'boom', -10, {'rate': 1.3}),
        *[(S('S4a') + .1 + .19 * i, 'steps_e', -10, {'rate': 1.3}) for i in (0, 4)], (S('S4a') + .9, 'squeak', -12), (S('S4b') + .05, 'steps_e', -7), (S('S4b') + .5, 'claps', -11),
        (q('S5a', 'sực nhớ'), 'gong', -9), (q('S5a', 'sực nhớ') + .1, 'clink', -8), (S('S5b') + .05, 'drum', -5), (S('S5b') + .55, 'drum', -6), (S('S5c') + .05, 'static', -10, {'stop': q('S5c', 'Im lặng')}), (q('S5c', 'Im lặng'), 'tick', -9),
        *[(S('S5d') + .08 + .11 * i, 'tick', -7, {'rate': .8}) for i in range(4)], (q('S5d', 'Vẫn im') + .1, 'trombone', -10), (q('S5e', 'nghiêng') + .1, 'coo', -6), (S('S5e') + .15, 'creak_rope', -14),
        (S('S6a') + .05, 'scratch', -7), (S('S6a') + .5, 'scratch', -8, {'rate': 1.1}), (S('S6b') + .1, 'paper', -7), (q('S6b', 'nhét') + .1, 'pop', -7), (q('S6b', 'nhét') + .72, 'snip', -7), (S('S6c') + .2, 'coo', -9, {'rate': 1.15}), (q('S6d', 'thả'), 'flaps', -5),
        (S('S7a') + .05, 'whoosh', -8), (S('S7a') + .4, 'flaps', -9), (S('S7a') + 1.1, 'flaps', -10), (S('S7b') + .2, 'steps_e', -10), (S('S7c') + .1, 'wood', -7), (S('S7c') + .45, 'wood', -7, {'rate': 1.1}), (S('S7c') + .8, 'wood', -7, {'rate': 1.2}), (S('S7d') + .05, 'jamclick', -8), (S('S7d') + .3, 'roll', -9),
        (S('S7e') + .02, 'whoosh_big', -7), (S('S7e') + .3, 'flaps', -6), (S('S7f') + .1, 'flaps', -8), (q('S7f', 'một giờ') - .05, 'ding', -7),
        (S('S8a') + .1, 'cloth', -8), (S('S8a') + .4, 'cloth', -9), (q('S8b', 'đáp') - .4, 'flaps', -6), (q('S8b', 'đáp'), 'ding', -4), (S('S8c') + .1, 'pop', -7), (S('S8c') + .35, 'paper', -7), (S('S8d') + .02, 'steps_e', -5, {'rate': 1.4}), (S('S8d') + .4, 'whoosh_s', -9),
        (S('S8e') + .03, 'boom', -8), (S('S8e') + .12, 'creak_door', -8), (S('S8e') + .1, 'dust', -10),
        (S('S9a') + .1, 'claps', -8), (S('S9a') + .15, 'fanfare', -12), (S('S9b') + .1, 'claps', -9, {'rate': 1.1}), (S('S9b') + .3, 'giggle', -12),
        (S('S10a') + .22, 'pop', -7), (S('S10a') + .75, 'coo', -8), (S('S10b') + .1, 'creak_rope', -8), (S('S10b') + .5, 'wood', -9), (q('S10c', 'không biết') - .05, 'flaps', -8, {'rate': 1.2}), (q('S10c', 'không biết') + .15, 'pop', -8),
        *[(S('S11a') + .12 + .1 * i, 'tick', -7, {'rate': 1 + .04 * i}) for i in range(13)], (S('S11b') + .15, 'coo', -6), *[(S('S11c') + .2 + .3 * i, 'coin', -13) for i in range(3)], (S('S11c') + .6, 'coo', -9, {'rate': 1.15}), (S('S11d') + .08, 'steps_e', -8), (S('S11d') + .5, 'creak_rope', -10),
        (S('S11e') + .05, 'flaps', -6), (S('S11e') + .6, 'flaps', -8, {'rate': 1.1}), (S('S11e') + 1.1, 'ding', -9),
        (S('S12a') + .1, 'gong', -8), (S('S12a') + .4, 'steps_e', -10), (q('S12b', 'đeo') + .25, 'clink', -5), (q('S12b', 'đeo') + .4, 'claps', -9), (S('S12c') + .1, 'sparkle', -8), (S('S12c') + .9, 'stamp', -8),
        (59.0, 'cloth', -9), (59.95, 'coo', -5), (S('S13b') + .1, 'flaps', -7), (S('S13b') + .8, 'flaps', -9, {'rate': .9}), (S('S13c') + .06, 'dust', -9), (S('S13c') + .35, 'coo', -5, {'rate': .9, 'stop': 99}),
    ]
def BEDS(S, E):
    return [('bed_plane', 0, E('S1b'), -17), ('bed_birds', S('S1c'), E('S1c'), -22), ('bed_air', S('S2a'), E('S2a'), -21), ('bed_birds', S('S3b'), E('S3b'), -21), ('bed_plane', S('S3e'), E('S3e'), -18),
            ('bed_cicada', S('S4a'), E('S4a'), -23), ('bed_bustle', S('S4b'), E('S5a'), -20), ('bed_static', S('S5c'), E('S5d'), -23), ('bed_birds', S('S6d'), E('S6d'), -21), ('bed_air', S('S7a'), E('S7a'), -18),
            ('bed_plane', S('S7d'), E('S7d'), -16), ('bed_air', S('S7e'), E('S7e'), -17), ('bed_truck', S('S7f'), E('S7f'), -17), ('bed_plane', S('S8a'), E('S8a'), -14), ('bed_plane', S('S8b'), E('S8c'), -21), ('bed_plane', S('S8d'), E('S8d'), -15),
            ('bed_bustle', S('S9a'), E('S9b'), -18), ('bed_birds', S('S11b'), E('S11c'), -21), ('bed_cicada', S('S11d'), E('S11d'), -24), ('bed_air', S('S11e'), E('S11e'), -20), ('bed_bustle', S('S12a'), E('S12b'), -20), ('bed_birds', S('S13b'), E('S13c'), -20, .5)]
