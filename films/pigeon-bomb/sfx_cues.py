"""Sound effects of the pigeon bomb film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    jacket, r1, r2 = q('S3b', 'jackets') - .42, q('S4a', 'turned') + .1, q('S4a', 'twice') + .08
    pk, vote, cancel = q('S3c', 'to peck'), q('S9b', 'let them'), q('S10b', 'cancelled'); hit = q('S11c', "hadn't") + .02
    three = q('S7a', 'peck peck peck')
    return [
        (S('S1a') + .05, 'drum', -8), (q('S1a', 'this man') + .02, 'cloth', -9), (S('S1b') + .03, 'whoosh_big', -8), (q('S1b', 'bombs') - .05, 'splash_s', -11),
        (S('S2a') + .05, 'whoosh', -11), *[(S('S2a') + .35 + .3 * i, 'tick', -9, {'rate': .9 + .08 * i}) for i in range(6)],
        (q('S2b', 'no room') - .05 + L, 'sign', -4), (S('S2b') + .1, 'steps_e', -11), (E('S2b') - .55, 'wood', -7),
        (S('S3a') + .1, 'whoosh', -11), (q('S3a', 'flour mill') - .05, 'creak_rope', -9), (jacket + .02, 'whoosh_s', -9), (jacket + .1, 'cloth', -6), (jacket + .24, 'pop', -9),
        (pk + .02, 'wood', -9, {'rate': 1.7}), (pk + .3, 'wood', -10, {'rate': 1.8}), (S('S3c') + .3, 'debris', -13, {'rate': 1.5}),
        (r1, 'stamp', -6), (r2, 'stamp', -5), (S('S4b') + .1, 'laugh', -9),
        (S('S5a') + .15, 'steps_e', -11), (q('S5a', 'bills') - .12, 'coins', -6), *[(S('S5b') + .25 + .16 * i, 'wood', -10, {'rate': 1.6 + .1 * (i % 2), 'pan': (-.3, .3)[i % 2]}) for i in range(6)],
        *[(S('S5c') + .1 + .1334 * i, 'tick', -8, {'rate': 1.2 + .02 * i}) for i in range(16)], (q('S5c', 'minutes') + .3, 'ding', -5),
        (q('S6a', 'twenty-five') - .1, 'whoosh_s', -8), (q('S6a', 'twenty-five') + .02, 'thud', -7), (q('S6a', 'dollars') + .05, 'coins', -7),
        (S('S6b') + .15, 'steps_e', -10), (q('S6b', 'live pigeon') + .05, 'scurry', -11), (q('S6c', 'opened') + .05, 'creak_door', -7), (q('S6c', 'opened') + .5, 'gasp', -18),
        *[(three + .05 + d, 'wood', -5, {'rate': 1.6}) for d in (0, .38, .76)], (S('S7b') + .15, 'cough', -10), (q('S7b', 'laugh') - .1, 'laugh', -7),
        (q('S8a', 'pigeon') - .02, 'pop', -8), (q('S8a', 'steer') + .02, 'pop', -9, {'rate': .85}), (q('S8a', 'bomb') - .02, 'pop', -8, {'rate': 1.15}),
        (q('S8b', 'lens') + .02, 'pop', -7), (q('S8b', 'throws') - .08, 'whoosh', -10), (q('S8b', 'screen') + .02, 'ding', -7),
        (q('S8c', 'slides') - .05, 'splash_s', -9), (q('S8c', 'pecks') + .06, 'wood', -6, {'rate': 1.6}), (q('S8c', 'pecks') + .32, 'wood', -7, {'rate': 1.7}),
        (q('S8d', 'opens') + .02, 'creak_door', -10, {'rate': 1.5}), (q('S8d', 'opens') + .15, 'whoosh', -8), (q('S8d', 'air valve') + L - .05, 'sign', -8),
        (q('S8e', 'fins') + .02, 'wood', -7), (q('S8e', 'swing') + .02, 'whoosh_big', -7), (q('S9a', 'confused') + .02, 'pop', -8, {'rate': .7}),
        *[(q('S9b', w) + .05, 'pop', -7, {'rate': 1 + .15 * i, 'pan': (-.4, 0, .4)[i]}) for i, w in enumerate(('Skinner put', 'put in', 'three'))],
        *[(vote + .1 * i, 'wood', -10, {'rate': 1.5 + .1 * i}) for i in range(3)], (q('S9b', 'vote') + L - .05, 'ding', -5),
        (S('S10a') + .1, 'claps', -9), (cancel + .02, 'stamp', -3), (cancel + .4, 'trombone', -9), (S('S10c') + .1, 'whoosh_s', -12), (q('S10c', 'loft') + .1, 'scurry', -11), (E('S10c') - .5, 'cough', -12),
        (q('S11a', 'showed') + .05, 'paper', -8), (q('S11a', 'target') - .05, 'sparkle', -10), (S('S11b') + .05, 'thud', -9), (S('S11b') + .2, 'chain', -13),
        *[(hit + .25 * i, 'wood', -13, {'rate': 1.6}) for i in range(8) if hit + .25 * i < E('S11c') - .2],
    ]
def BEDS(S, E):
    return [('bed_crowd', 0, E('S1a'), -26), ('bed_wind', S('S1b'), E('S1b'), -19), ('bed_air', S('S2a'), E('S2b'), -24), ('bed_street', S('S3a'), E('S3a'), -21), ('bed_birds', S('S3b'), E('S3c'), -22),
            ('bed_air', S('S4a'), E('S4a'), -26), ('bed_crowd', S('S4b'), E('S4b'), -23), ('bed_birds', S('S5a'), E('S5c'), -22), ('bed_air', S('S6a'), E('S6a'), -26), ('bed_birds', S('S6b'), E('S6b'), -18),
            ('bed_crowd', S('S6c'), E('S6c'), -23), ('bed_air', S('S7a'), E('S7a'), -26), ('bed_crowd', S('S7b'), E('S7b'), -23), ('bed_wind', S('S8a'), E('S8a'), -20), ('bed_air', S('S8b'), E('S8d'), -25),
            ('bed_river', S('S8e'), E('S8e'), -20), ('bed_air', S('S9a'), E('S9b'), -25), ('bed_birds', S('S10a'), E('S10a'), -20), ('bed_air', S('S10b'), E('S10b'), -25), ('bed_birds', S('S10c'), E('S11a'), -18),
            ('bed_sewer', S('S11b'), E('S11b'), -24), ('bed_birds', S('S11c'), E('S11c'), -19, .4)]
