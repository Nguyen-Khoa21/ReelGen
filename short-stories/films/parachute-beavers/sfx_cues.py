"""Sound effects of The Parachute Beavers: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    each = lambda k, step, first=.1: [S(k) + first + step * i for i in range(max(0, int((E(k) - S(k) - first - .05) / step) + 1))]
    walk = lambda k, step, db, r=1, first=.1: [(t, 'steps_e', db, {'rate': r + .08 * (i % 2), 'pan': -.25 if i % 2 else .25}) for i, t in enumerate(each(k, step, first))]
    gnaw = lambda k, n, db, first=.1, gap=.2: [(S(k) + first + gap * i, 'scratch', db, {'rate': 1.5 + .12 * (i % 3)}) for i in range(n)]
    thud, popw, land = q('S4g', 'ground') + .1, q('S4h', 'popped') - .03, S('S5h') + .12
    box, last, stamp = q('S5j', 'box') - .12, q('S7c', 'popped') - .03, S('S5c') + .35
    return [
        # 1 the hook: a crate goes out of the door, a chute opens
        (S('S1a') + .3, 'wood', -7), (S('S1a') + .5, 'whoosh', -7), (S('S1a') + .9, 'cloth', -5, {'rate': 1.1}), (S('S1a') + .95, 'snap_rope', -9, {'rate': 1.2}),
        (S('S1b') + .1, 'whoosh_big', -8), *[(S('S1b') + .3 + .22 * i, 'cloth', (-9, -10, -11, -9, -9)[i], {'rate': .9 + .08 * i, 'pan': (-.4, .3, 0, .4, -.2)[i]}) for i in range(5)],
        (S('S1c') + .2, 'creak_rope', -10, {'rate': 1.3}), (S('S1c') + 1.0, 'creak_rope', -10, {'rate': 1.1}),
        # 2 pests below, builders above
        *gnaw('S2a', 6, -7.5), (q('S2a', 'chewing') + .15, 'creak_door', -9, {'rate': .8}), (q('S2a', 'orchards') + .2, 'thud', -8),
        (S('S2b') + .1, 'splash_s', -11), (S('S2b') + .6, 'grumble', -10), (S('S2c') + .3, 'steps_e', -13), (q('S2d', 'dams') - .05, 'wood', -7, {'rate': 1.2}), (q('S2d', 'dams') + .2, 'splash_s', -11),
        (S('S2e') + .15, 'splash', -11, {'rate': .8}), (S('S2f') + .2, 'splash_s', -8), (q('S2f', 'fish') + .1, 'splash_s', -8, {'rate': 1.2}), (q('S2f', 'ducks') + .1, 'splash', -9),
        # 3 the mules
        (S('S3a') + .1, 'steps_e', -11), (q('S3a', 'no') + L, 'sign', -7), *walk('S3b', .3, -9, .9), (S('S3b') + .2, 'creak_rope', -12), *walk('S3c', .42, -10, .85),
        (S('S3d') + .1, 'cloth', -10), (S('S3d') + .4, 'wood', -8.5, {'rate': .8}), (S('S3e') + .1, 'paper', -8), (S('S3e') + 1.0, 'grumble', -11, {'rate': .85}),
        (q('S3f', 'spooky') + .02, 'creak_door', -7.5, {'rate': 1.9}), (q('S3f', 'spooky') + .32, 'thud', -6), (q('S3f', 'spooky') + .35, 'whoosh', -8), (q('S3f', 'quarrelsome'), 'creak_door', -8, {'rate': 1.6}), (q('S3f', 'quarrelsome') + .35, 'dust', -11),
        # 4 the flying box
        (S('S4a') + .15, 'cloth', -8), (S('S4a') + .32 + L, 'sign', -7), (q('S4a', 'parachutes') + .05, 'cloth', -8.5, {'rate': 1.2}), (S('S4b') + .2, 'wood', -9), (S('S4b') + .55, 'wood', -9, {'rate': 1.1}), (q('S4b', 'Elmo') + L, 'sign', -7),
        (S('S4c') + .1, 'creak_rope', -11, {'rate': 1.4}), (q('S4c', 'two') - .05, 'pop', -6), (q('S4c', 'two') + .1, 'pop', -7, {'rate': 1.2}), (S('S4d') + .3, 'tick', -9), *gnaw('S4e', 4, -8.5, .05, .17),
        (q('S4f', 'shut') + .1, 'wood', -5), (q('S4f', 'suitcase') + .1, 'clink', -8), (S('S4g') + .05, 'whoosh_s', -9), (thud, 'thud', -3), (thud + .03, 'wood', -7, {'rate': .8}), (thud + .2, 'cloth', -9, {'rate': .8}),
        (popw, 'pop', -4, {'rate': .8}), (popw + .02, 'wood', -6), (popw + .5, 'ding', -9),
        # 5 Geronimo
        (q('S5a', 'somebody') + .1, 'squeak', -12), (S('S5b') + .15, 'whoosh_s', -9), (q('S5b', 'old') + .1, 'grumble', -9, {'rate': 1.3}), (stamp, 'stamp', -5),
        (S('S5d') + .02, 'whoosh', -7), (q('S5e', 'climbed') + .3, 'thud', -10), (q('S5e', 'picked') + .1, 'pop', -8), (S('S5f') + .02, 'whoosh', -6, {'rate': 1.1}), (S('S5g') + .02, 'whoosh', -5, {'rate': 1.25}), (land, 'thud', -8), (land + .06, 'pop', -11, {'rate': .85}),
        *walk('S5i', .3, -10, 1), (q('S5i', 'Geronimo') + .2, 'cough', -14), (S('S5j') + .15, 'steps_e', -10, {'rate': 1.4}), (S('S5j') + .4, 'steps_e', -10, {'rate': 1.5}), (box + .28, 'wood', -5), (box + .36, 'clink', -10),
        # 6 for real
        (S('S6a') + .25, 'wood', -9), (S('S6a') + .8, 'wood', -9, {'rate': .9}), *[(S('S6b') + .08 + .3 * i, 'whoosh_s', -8, {'rate': 1 + .06 * i, 'pan': (.3, 0, -.3, .2)[i]}) for i in range(4)], *[(S('S6b') + .3 + .3 * i, 'cloth', -10, {'rate': 1 + .06 * i}) for i in range(3)],
        *[(S('S6c') + .12 + .2 * i, 'pop', -8 - .5 * i, {'rate': .85 + .08 * i, 'pan': (-.4, .3, 0, .4)[i]}) for i in range(4)], (q('S6d', 'dams') + .05, 'splash_s', -9), (q('S6d', 'houses') + .05, 'wood', -10, {'rate': .8}), (S('S6e') + .2, 'wood', -10, {'rate': 1.3}), *gnaw('S6e', 3, -11, .6),
        # 7 the payoff: nothing sounds once the last line starts
        (q('S7a', 'He got') + .1, 'ding', -9), (S('S7b') + .15, 'squeak', -12), (S('S7b') + .6, 'giggle', -12), (last, 'pop', -5, {'rate': .85}), (last + .09, 'pop', -6, {'rate': 1.05}), (S('S7d') + .1, 'scurry', -8), (S('S7d') + .5, 'giggle', -12, {'stop': S('S7e') - .22}),
    ]
def BEDS(S, E):
    return [('bed_wind', 0, E('S1c'), -20), ('bed_birds', S('S2a'), E('S2b'), -23), ('bed_river', S('S2c'), E('S2f'), -22), ('bed_birds', S('S3a'), E('S3b'), -23), ('bed_cicada', S('S3c'), E('S3c'), -20), ('bed_wind', S('S3d'), E('S3d'), -24), ('bed_birds', S('S3e'), E('S3f'), -24),
            ('bed_air', S('S4a'), E('S4f'), -26), ('bed_birds', S('S4g'), E('S4h'), -23), ('bed_birds', S('S5a'), E('S5c'), -23), ('bed_wind', S('S5d'), E('S5d'), -21), ('bed_birds', S('S5e'), E('S5e'), -23), ('bed_wind', S('S5f'), E('S5g'), -21), ('bed_birds', S('S5h'), E('S5j'), -23),
            ('bed_birds', S('S6a'), E('S6a'), -24), ('bed_wind', S('S6b'), E('S6b'), -18), ('bed_birds', S('S6c'), E('S6c'), -22), ('bed_river', S('S6d'), E('S6e'), -21), ('bed_wind', S('S7a'), E('S7b'), -22), ('bed_birds', S('S7c'), S('S7e') - .15, -22, .2)]
