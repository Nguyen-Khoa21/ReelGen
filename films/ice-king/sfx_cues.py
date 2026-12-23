"""Sound effects of The Ice King: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    sold, thirty, hay = q('S3a', 'ship') + .05 + L, q('S3b', 'thirty tons') + L, q('S3c', 'covered')
    broke, jail = q('S7a', 'broke') + .02, q('S7b', 'debtors') + .02
    tight, giant = q('S8d', 'stack it') + .35, q('S8d', 'giant')
    hatch, tons = q('S10a', 'opened') - .1, q('S10b', 'tons') + L
    n = int((thirty - S('S3b') - .1) / .3)
    return [
        # 1 the hook
        (S('S1a') + .1, 'steps_e', -11, {'pan': -.3}), (q('S1a', 'ice') - .05, 'sparkle', -8), (S('S1b') + .1, 'splash', -8), (S('S1b') + .55, 'creak_rope', -10),
        # 2 free ice: sawing, a skating kid, the idea
        *[(S('S2a') + .3 + .7 * i, 'scratch', -10, {'rate': .85 + .1 * (i % 2)}) for i in range(4)], (S('S2a') + 1.6, 'giggle', -12, {'pan': .2}),
        (q('S2b', 'that ice') + L, 'clink', -8), (q('S2b', 'free') + .05, 'ding', -6), (q('S2c', 'somebody in') - .3, 'pop', -7), (q('S2c', 'hot') + .05, 'drip', -8),
        # 3 the ship, the ice, the hay
        (S('S3a') + .1, 'coins', -8), (sold, 'stamp', -7), *[(S('S3b') + .15 + .3 * i, 'wood', -9 - i % 2, {'rate': .85 + .06 * (i % 5), 'pan': -.35 if i % 2 else .35}) for i in range(n)], (thirty, 'sign', -6),
        *[(hay - .05 + .3 * i, 'whoosh_s', -8 - i, {'rate': .9 + .1 * i}) for i in range(3)],
        # 4 the paper laughs
        (S('S4a') + .1, 'paper', -7), (S('S4b') + .08, 'paper', -6, {'rate': 1.15}), (q('S4b', 'speculation') + .6, 'laugh', -7),
        # 5 it survives
        (S('S5a') + .15, 'splash', -9), (S('S5a') + .8, 'creak_rope', -10), (S('S5b') + .05, 'scurry', -10), (q('S5b', 'still ice') + .05, 'sparkle', -6),
        # 6 no icehouse
        (q('S6a', 'no icehouse') + .05, 'trombone', -9), (S('S6b') + .1, 'coin', -7), (S('S6b') + .5, 'coin', -8, {'rate': 1.15}), (S('S6b') + .85, 'coins', -10),
        *[(S('S6c') + .1 + .24 * i, 'drip', -6 - i % 2, {'rate': .85 + .08 * (i % 4), 'pan': (-.4, .3, 0)[i % 3]}) for i in range(6)], (S('S6c') + .75, 'splash_s', -10),
        (q('S6d', 'lost') + .05, 'cloth', -8), (q('S6d', 'four thousand') + L, 'sign', -5),
        # 7 he keeps going
        (S('S7a') + .1, 'paper', -9), (broke, 'stamp', -4), (broke + .02, 'thud', -8), (jail - .14, 'whoosh', -10), (jail, 'chain', -5), (jail + .03, 'boom', -9),
        (S('S7c') + .1, 'steps_e', -7), (S('S7c') + .8, 'steps_e', -7, {'rate': 1.1}), (q('S7c', 'sheriff') + .05, 'grumble', -9, {'pan': -.3}), (S('S7c') + 1.7, 'steps_e', -7, {'rate': 1.05}), (S('S7d') + .1, 'splash', -8), (S('S7d') + .35, 'creak_rope', -9),
        # 8 how it works
        *[(S('S8a') + .4 + .5 * i, 'drip', -8, {'rate': .9 + .08 * (i % 3)}) for i in range(4)], (S('S8b') + .12, 'whoosh_s', -9), (q('S8b', 'Sawmills') + .05, 'scratch', -9, {'rate': .7}), (q('S8b', 'Sawmills') + .9, 'dust', -8), (q('S8b', 'Sawmills') + 1.4, 'scratch', -10, {'rate': .75}),
        (q('S8c', 'Pack it') + .1, 'dust', -7), (q('S8c', 'traps') + .05, 'pop', -8), (q('S8c', 'traps') + .25, 'pop', -9, {'rate': 1.15}), (q('S8c', 'so the heat') + .03, 'whoosh', -9), (q('S8c', 'so the heat') + .5, 'thud', -10, {'rate': 1.2}),
        (S('S8d') + .15, 'snip', -8), (tight, 'wood', -7), (tight + .03, 'thud', -8), (giant + L, 'boom', -8), (giant + .12, 'sparkle', -8),
        # 9 the chart
        (S('S9a') + .1, 'paper', -7), (S('S9a') + .7, 'splash_s', -10), (S('S9b') + .3, 'splash_s', -7, {'rate': .9}), (q('S9b', 'across the equator') + .1, 'tick', -7), (q('S9b', 'twice') + .05, 'tick', -7, {'rate': 1.1}),
        # 10 the hatch
        (hatch, 'creak_door', -6), (hatch + .5, 'gasp', -9), (S('S10b') + .1, 'wood', -7), (S('S10b') + .3, 'wood', -7, {'rate': .9}), (tons, 'sign', -5), (q('S10b', 'still frozen') + .1, 'cheer', -10),
        # 11 quiet before the payoff: nothing sounds once "It was no joke" starts
        (S('S11a') + .08, 'paper', -8), (q('S11a', 'one thing') - .05, 'cough', -10, {'stop': S('S11b') - .22}),
    ]
def BEDS(S, E):
    return [('bed_wind', 0, E('S1a'), -22), ('bed_river', S('S1b'), E('S1b'), -20), ('bed_wind', S('S2a'), E('S2c'), -24), ('bed_bustle', S('S3a'), E('S3a'), -21), ('bed_sewer', S('S3b'), E('S3c'), -25),
            ('bed_street', S('S4a'), E('S4b'), -25), ('bed_river', S('S5a'), E('S5a'), -20), ('bed_sewer', S('S5b'), E('S5b'), -24), ('bed_birds', S('S6a'), E('S6a'), -20), ('bed_market', S('S6b'), E('S6b'), -20), ('bed_sewer', S('S6c'), E('S6c'), -22), ('bed_air', S('S6d'), E('S7a'), -26), ('bed_sewer', S('S7b'), E('S7b'), -22),
            ('bed_bustle', S('S7c'), E('S7d'), -20), ('bed_cicada', S('S8a'), E('S8a'), -22), ('bed_birds', S('S8b'), E('S8b'), -21), ('bed_air', S('S8c'), E('S8d'), -27), ('bed_river', S('S9a'), E('S9b'), -24),
            ('bed_market', S('S10a'), E('S10b'), -21), ('bed_street', S('S11a'), S('S11b') - .15, -25, .2)]
