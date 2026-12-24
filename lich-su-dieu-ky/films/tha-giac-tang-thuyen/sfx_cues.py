"""Sound effects of the gift-boats film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    throw = q('S10c', 'nhấn') - .1            # the sword leaves his hand
    return [
        (S('S1a') + .06, 'fanfare', -8), (S('S1a') + .7, 'creak_rope', -9), (S('S1b') + .1, 'claps', -9), (S('S1c') + .3, 'whoosh_big', -7), (S('S1c') + .85, 'stamp', -6), (S('S1d') + .15, 'pop', -6), (S('S1d') + .5, 'scurry', -9),
        (S('S1e') + .08, 'cloth', -8), (q('S1e', 'năm trăm chiếc') + L, 'sign', -7),
        (S('S2a') + .06, 'drum', -6), (S('S2a') + .5, 'drum', -7), (q('S2b', 'Hai mươi năm') + L, 'sign', -8), (S('S2b') + .6, 'whimper', -11), (S('S2c') + .15, 'clink', -5), (S('S2c') + .5, 'wood', -6), (S('S2c') + .85, 'clink', -6, {'rate': 1.1}), (S('S2c') + 1.25, 'clink', -7, {'rate': .92}),
        (S('S2d') + .1, 'sign', -8), (S('S2e') + .12, 'gong', -8), (S('S2e') + .8, 'drum', -7), (S('S2e') + 1.3, 'drum', -7),
        (S('S3a') + .25, 'tick', -8), (S('S3a') + .6, 'tick', -8), (S('S3a') + .95, 'tick', -8), *[(S('S3b') + .05 + i * .4, 'steps_e', -8) for i in range(2)], (S('S3c') + .12, 'whoosh', -8), (q('S3c', 'Chi Lăng') + .05, 'snap_rope', -5), (q('S3c', 'Chi Lăng') + .22, 'thud', -7),
        (S('S4a') + .12, 'cloth', -7), (S('S4a') + .8, 'cloth', -9), (S('S4b') + .1, 'gong', -9, {'rate': 1.15}), *[(S('S4c') + .08 + i * .42, 'steps_e', -9) for i in range(2)],
        (S('S5a') + .1, 'bicker', -9), (S('S5b') + .5, 'gong', -14, {'rate': .7}), (S('S5b') + 1.4, 'drip', -10), (S('S5c') + .08, 'steps_e', -9), (S('S5d') + .05, 'stamp', -6), (S('S5d') + .3, 'clink', -7),
        (S('S5f') + .15, 'dust', -10), *[(S('S5g') + .1 + i * .7, 'creak_door', -10, {'rate': .9}) for i in range(2)], (S('S5h') + .1, 'sign', -7), (S('S5i') + .1, 'cloth', -8), (S('S5i') + .55, 'creak_rope', -8),
        (S('S6a') + .3, 'whoosh_s', -8), (S('S6b') + .3, 'wood', -7), (S('S6c') + .16, 'scratch', -6), (S('S6d') + .08, 'thud', -6), (S('S6d') + .3, 'thud', -5), *[(S('S6e') + .05 + i * .45, 'scurry', -7, {'rate': .85}) for i in range(2)],
        (S('S7a') + .2, 'pop', -9), (S('S7b') + .1, 'creak_rope', -8), (S('S7b') + .7, 'splash_s', -9), (S('S7c') + .1, 'sign', -7), (S('S7d') + .05, 'splash', -7), *[(S('S7d') + .2 + i * .42, 'scratch', -7, {'rate': 1.1}) for i in range(3)], (S('S7d') + .5, 'bubbles', -7), (S('S7d') + 1.1, 'bubbles', -8, {'rate': 1.15}),
        (S('S7e') + .3, 'giggle', -10), (S('S7e') + .9, 'scratch', -9, {'rate': 1.2}), (q('S7f', 'không') - .05, 'whoosh', -7), (q('S7f', 'không') + .1, 'stamp', -7),
        (S('S8a') + .05, 'pop', -7), (S('S8a') + .15, 'pop', -8, {'rate': 1.15}), (S('S8b') + .1, 'sign', -6), (S('S8b') + .55, 'pop', -9, {'rate': 1.25}),
        (S('S9a') + .1, 'claps', -9), (S('S9a') + 1.3, 'trombone', -10), *[(S('S9b') + .2 + i * .3, 'whoosh_s', -7, {'rate': .9 + .1 * i}) for i in range(3)], (S('S9b') + 1.15, 'stamp', -5),
        (q('S9c', 'đống lửa') - .15, 'whoosh_big', -8, {'rate': .85}), (S('S9c') + .52, 'wood', -7), (S('S9d') + .15, 'wood', -8), (S('S9d') + .7, 'wood', -8, {'rate': 1.1}), (S('S9e') + .3, 'thud', -5), (S('S9e') + .45, 'dust', -8),
        (S('S9f') + .3, 'creak_rope', -11), (S('S9g') + .05, 'giggle', -8), (S('S9h') + .1, 'whoosh', -10), *[(S('S9h') + .15 + i * .2, 'tick', -9) for i in range(5)], (q('S9h', 'sụp') + .02, 'debris', -5), (q('S9h', 'sụp') + .12, 'rumble', -8), (S('S9i') + .4, 'creak_door', -13),
        (S('S10a') + .1, 'cloth', -8), (S('S10a') + .5, 'creak_rope', -9), (S('S10b') + .08, 'bubbles', -9), (S('S10b') + .35, 'ding', -9), (S('S10c') + .3, 'clink', -9), (throw + .02, 'whoosh', -6), (throw + .55, 'splash', -4),
        (S('S10d') + .05, 'bubbles', -8), (q('S10d', 'cuộc chiến') + .05, 'gong', -10, {'stop': 99}), (E('S10d') - .5, 'sparkle', -12, {'stop': 99}),
    ]
def BEDS(S, E):
    return [('bed_river', 0, E('S1b'), -19), ('bed_river', S('S1e'), E('S1e'), -19), ('bed_birds', S('S2a'), E('S2b'), -21), ('bed_air', S('S2c'), E('S3a'), -20), ('bed_birds', S('S3b'), E('S3b'), -21), ('bed_air', S('S3c'), E('S4b'), -21), ('bed_birds', S('S4c'), E('S4c'), -20),
            ('bed_market', S('S5a'), E('S5a'), -22), ('bed_cicada', S('S5b'), E('S5b'), -22), ('bed_air', S('S5c'), E('S5e'), -21), ('bed_birds', S('S5f'), E('S5g'), -23), ('bed_river', S('S5h'), E('S5i'), -19), ('bed_birds', S('S6a'), E('S6e'), -20), ('bed_cicada', S('S7a'), E('S7a'), -20),
            ('bed_river', S('S7b'), E('S7d'), -18), ('bed_cicada', S('S7e'), E('S7f'), -20), ('bed_air', S('S8a'), E('S9e'), -21), ('bed_river', S('S9f'), E('S9f'), -19), ('bed_birds', S('S9g'), E('S9i'), -20), ('bed_river', S('S10a'), E('S10d'), -18, .5), ('bed_birds', S('S10c'), E('S10d'), -22, .5)]
