"""Sound effects of The Ghost Army: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    far, stamp = q('S3k', 'far'), q('S6a', 'fifty') + .1
    each = lambda k, step, first=.1: [S(k) + first + step * i for i in range(max(0, int((E(k) - S(k) - first - .05) / step) + 1))]
    return [
        # 1 the hook: four men lift a tank and turn it
        (S('S1a') + .1, 'steps_e', -11, {'pan': -.3}), (q('S1a', 'picked up') - .2, 'grumble', -11), (q('S1a', 'picked up') + .15, 'whoosh', -8),
        *[(t, 'steps_e', -8, {'rate': .95 + .08 * (i % 2), 'pan': -.3 if i % 2 else .3}) for i, t in enumerate(each('S1b', .5))], (S('S1b') + .35, 'whoosh_big', -10), (q('S1c', 'saw') - .05, 'gasp', -7),
        # 2 who they were
        *[(t, 'creak_rope', -10, {'rate': 1.5 + .12 * i}) for i, t in enumerate(each('S2a', .3)[:2])], (q('S2a', 'rubber') + .05, 'boom', -11, {'rate': 1.5}), (q('S2a', 'rubber') + .1, 'pop', -7), (S('S2b') + .15, 'scratch', -11, {'rate': 1.2}), (S('S2b') + .75, 'scratch', -11, {'rate': 1.35}),
        (q('S2c', 'recruiting') + L, 'sign', -6), (q('S2c', 'recruiting') + .4, 'cheer', -13), (S('S2d') + .1, 'drum', -8), (S('S2d') + .5, 'drum', -8, {'rate': 1.1}), (q('S2d', 'secret') + L, 'sign', -7.5), (q('S2e', 'somebody') + L, 'pop', -7.5), (q('S2e', 'somebody') + .6, 'creak_rope', -11),
        # 3 the problems and the answers
        (S('S3a') + .1, 'whoosh_s', -9), (S('S3aa') + .02, 'tick', -7), (S('S3aa') + .25, 'creak_rope', -11, {'rate': 1.5}), (S('S3b') + .32 + L, 'sign', -7), (q('S3b', 'silent') + .5, 'cough', -13),
        (S('S3c') + .05, 'rumble', -7), (S('S3c') + .4, 'chain', -10), (S('S3c') + 1.0, 'chain', -10, {'rate': .9}), (S('S3d') + .05, 'rumble', -4, {'rate': 1.1}), (S('S3d') + .45, 'chain', -11), (S('S3e') + .1, 'whoosh', -8), (q('S3e', 'fifteen') + L, 'sign', -6),
        (S('S3f') + .32 + L, 'sign', -7), (S('S3g') + .05, 'rumble', -5, {'rate': 1.25}), (S('S3g') + .3, 'chain', -8), (S('S3g') + .9, 'dust', -8), (q('S3h', 'talk') - .05, 'pop', -7), (q('S3h', 'talk') + .45, 'trombone', -14),
        (S('S3i') + .2, 'cloth', -7), (S('S3i') + .7, 'snap_rope', -4, {'rate': 1.4}), (S('S3i') + 1.2, 'cloth', -8, {'rate': 1.2}), *[(t, 'steps_e', -8, {'pan': -.3 + .2 * i}) for i, t in enumerate(each('S3j', .45))], (S('S3j') + .3, 'ding', -9),
        (far - .3, 'pop', -7, {'pan': -.3}), (far + .1, 'pop', -7, {'rate': 1.15, 'pan': .3}), (S('S3k') + .1, 'clink', -7), (far + .4, 'laugh', -9),
        # 4 the big one
        (S('S4a') + .1, 'boom', -4), (q('S4a', 'March') + .02, 'sign', -6), (S('S4b') + .1, 'wood', -4, {'pan': -.2}), (S('S4b') + .24, 'wood', -7, {'rate': .9, 'pan': .2}), (q('S4b', 'had to cross') + .1, 'whoosh', -8), (q('S4b', 'Rhine') + L, 'stamp', -8),
        (S('S4c') + .1, 'drum', -8, {'rate': .85}), (S('S4c') + .7, 'grumble', -11), (q('S4d', 'to look like') + .05, 'whoosh_big', -7), (q('S4d', 'to look like') + .85, 'ding', -8),
        *[(S('S4e') + .1 + .24 * i, 'pop', -7.5, {'rate': .8 + .07 * i, 'pan': (-.4, .3, 0)[i % 3]}) for i in range(7)], (q('S4e', 'six hundred') + L, 'sign', -6), (S('S4f') + .1, 'tick', -7), (S('S4f') + .28, 'tick', -7), (S('S4f') + .5, 'paper', -8), (S('S4f') + 1.0, 'tick', -8), (S('S4f') + 1.15, 'tick', -8),
        (q('S4g', 'the sound') - .1, 'rumble', -5, {'rate': 1.15}), (q('S4g', 'the sound') + .5, 'chain', -11, {'pan': .3}),
        # 5 it works
        (S('S5a') + .07, 'boom', -4, {'pan': -.3}), (S('S5a') + .4, 'boom', -4, {'rate': .9, 'pan': .3}), (S('S5a') + .69, 'boom', -5, {'pan': -.3}), (S('S5a') + 1.02, 'boom', -6, {'rate': .9, 'pan': .3}),
        (S('S5b') + .02, 'pop', -4, {'rate': .75}), (S('S5b') + .16, 'thud', -11), (S('S5b') + .3, 'whoosh', -10), (S('S5c') + .15, 'splash', -8), (S('S5c') + .85, 'splash_s', -8), (q('S5d', 'anyone') + .1, 'gasp', -10),
        # 6 quiet before the payoff: nothing sounds once the last line starts
        (S('S6a') + .1, 'paper', -8), *[(q('S6a', 'secret') + .1 + .1 * i, 'tick', -10) for i in range(max(1, int((stamp - q('S6a', 'secret') - .15) / .1)))], (stamp + .08, 'stamp', -4), (stamp + .1, 'thud', -9),
        (S('S6b') + .1, 'whoosh_s', -11), (S('S6c') + .5, 'cough', -10, {'stop': S('S6e') - .22}),
    ]
def BEDS(S, E):
    return [('bed_birds', 0, E('S2a'), -22), ('bed_air', S('S2b'), E('S2c'), -26), ('bed_wind', S('S2d'), E('S2e'), -23), ('bed_river', S('S3a'), E('S3a'), -23), ('bed_birds', S('S3b'), E('S3c'), -23), ('bed_cicada', S('S3d'), E('S3d'), -22), ('bed_birds', S('S3f'), E('S3h'), -23),
            ('bed_street', S('S3j'), E('S3j'), -22), ('bed_crowd', S('S3k'), E('S3k'), -20), ('bed_river', S('S4a'), E('S4a'), -20), ('bed_river', S('S4c'), E('S4c'), -22), ('bed_wind', S('S4d'), E('S4e'), -22), ('bed_air', S('S4f'), E('S4f'), -25), ('bed_cicada', S('S4g'), E('S4g'), -21),
            ('bed_wind', S('S5a'), E('S5b'), -22), ('bed_river', S('S5c'), E('S5c'), -18), ('bed_wind', S('S5d'), E('S5d'), -18), ('bed_air', S('S6a'), E('S6a'), -27), ('bed_birds', S('S6b'), S('S6e') - .15, -23, .2)]
