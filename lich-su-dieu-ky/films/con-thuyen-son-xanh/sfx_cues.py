"""Sound effects of the blue-boat film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    return [
        (S('S1a') + .06, 'drum', -5), (S('S1a') + .75, 'drum', -6), (S('S1a') + 1.4, 'drum', -5), (S('S1b') + .15, 'clink', -7), (S('S1c') + .1, 'creak_rope', -8), (S('S1c') + .67, 'stamp', -6),
        (S('S1d') + .04, 'boom', -7), (S('S1d') + .13, 'boom', -8, {'pan': -.4, 'rate': 1.1}), (S('S1d') + .2, 'debris', -8), (S('S1e') + .25, 'cloth', -9), (S('S1e') + .7, 'sign', -9),
        (S('S2a') + .2, 'sign', -8), (S('S2b') + .1, 'creak_rope', -9), (S('S2b') + .5, 'splash_s', -10), (S('S2c') + .08, 'gong', -8),
        (S('S3a') + .1, 'scurry', -8), *[(S('S3b') + d, 'whoosh_s', -8, {'rate': r}) for d, r in ((.1, .9), (.55, 1), (1.0, 1.1), (1.4, 1.2))],
        *[(S('S3c') + .1 + i * .42, 'steps_e', -11) for i in range(2)], (S('S3d') + .08, 'gong', -9, {'rate': .85}),
        (S('S4a') + .08, 'whimper', -10), (S('S4a') + .3, 'scurry', -9), (S('S4b') + .25, 'coins', -7), (S('S4b') + .85, 'chain', -10), (S('S4c') + .08, 'drum', -5), (S('S4c') + .6, 'drum', -5),
        (S('S5a') + .25, 'paper', -7), (S('S5a') + .75, 'sign', -9), (S('S5b') + .55, 'drip', -6), (S('S5b') + 1.05, 'drip', -7), (S('S5c') + .15, 'whimper', -8), (S('S5c') + .6, 'drip', -6),
        (S('S6a') + .15, 'sign', -7), *[(S('S6b') + d, 'pop', -7, {'rate': r}) for d, r in ((.15, 1), (.4, 1.12), (.65, 1.25))], (S('S6c') + .3, 'whoosh', -8), (S('S6c') + .85, 'splash', -5),
        (S('S7a') + .1, 'drip', -7), (S('S7a') + .7, 'drip', -8), (q('S7a', 'Ba Lậu Kê') + L, 'sign', -8), (S('S7b') + .12, 'thud', -6), (S('S7b') + .75, 'whimper', -10), (S('S7c') + .05, 'steps_e', -8), (S('S7c') + .7, 'clink', -8),
        (S('S8a') + .06, 'pop', -6), (S('S8a') + .12, 'sparkle', -11), (S('S8b') + .08, 'whoosh', -7), (S('S8c') + .16, 'stamp', -5), (S('S8d') + .03, 'gong', -9),
        *[(S('S8e') + .05 + i * .11, 'boom', -6.5 - .7 * i, {'rate': 1 + .06 * i, 'pan': -.4 + .2 * i}) for i in range(5)], (S('S8f') + .1, 'bone', -4), (S('S8f') + .16, 'debris', -6), (S('S8f') + .35, 'splash', -8),
        (S('S9a') + .44, 'clink', -5), (S('S9a') + .72, 'clink', -8), (S('S9b') + .1, 'splash', -8), (S('S9b') + .45, 'creak_rope', -9),
        (S('S10a') + .1, 'steps_e', -8), (S('S10a') + .9, 'steps_e', -9), (S('S10b') + .42, 'boom', -7), (S('S10b') + .5, 'cloth', -7), (S('S10c') + .08, 'cloth', -8), (S('S10c') + .75, 'pop', -7),
        *[(S('S11a') + d, 'pop', -7, {'rate': r}) for d, r in ((.2, .9), (.45, 1.05), (.6, 1.2))], (S('S11b') + .15, 'cloth', -9), (q('S11b', 'một cây cột') + L, 'stamp', -6), (S('S11c') + .1, 'wood', -6), (S('S11d') + .12, 'bone', -4), (S('S11d') + .42, 'cloth', -10), (S('S11d') + .56, 'thud', -5),
        (S('S12a') + .75, 'pop', -7), (S('S12a') + .87, 'pop', -7, {'rate': 1.15}), *[(S('S12b') + .15 + i * .12, 'cloth', -8, {'pan': -.5 + .3 * i}) for i in range(4)], (S('S12b') + 1.1, 'ding', -9),
        (S('S13a') + .1, 'gong', -9, {'rate': .8}), (S('S13b') + .1, 'creak_rope', -10), (S('S14a') + .1, 'paper', -6), (S('S14a') + .5, 'scratch', -9), (S('S14b') + .1, 'clink', -8), (S('S14c') + .1, 'whoosh', -10),
        (S('S14d') + .06, 'pop', -4), (q('S14d', 'một ngón tay') + .1, 'gong', -11, {'stop': 99}), (E('S14d') - .5, 'sparkle', -11, {'stop': 99}),
    ]
def BEDS(S, E):
    return [('bed_river', 0, E('S2c'), -19), ('bed_birds', S('S3a'), E('S3a'), -21), ('bed_air', S('S3c'), E('S4b'), -20), ('bed_river', S('S4c'), E('S4c'), -18), ('bed_birds', S('S5a'), E('S5c'), -19), ('bed_river', S('S6a'), E('S9b'), -18),
            ('bed_cicada', S('S10a'), E('S10c'), -21), ('bed_river', S('S12a'), E('S12b'), -18), ('bed_river', S('S13a'), E('S13b'), -18), ('bed_river', S('S14b'), E('S14d'), -19, .5), ('bed_birds', S('S14b'), E('S14d'), -20, .5)]
