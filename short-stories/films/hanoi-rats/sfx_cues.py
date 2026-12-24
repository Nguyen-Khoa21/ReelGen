"""Sound effects of Hanoi Rats: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    pay = S('S9d'); n4c, n4d = q('S4c', 'killed') - .2, q('S4d', 'it was')
    run = lambda k, step, db, first=.05, **o: [(S(k) + first + step * i, 'scurry', db, {'rate': .92 + .07 * (i % 3), 'pan': (-.4, .3, 0)[i % 3], **o}) for i in range(max(1, int((E(k) - S(k) - first - .1) / step)))]
    return [
        # 1 the hook: a dead rat for a coin, then a live one with a plaster on its rump
        (S('S1a') + .12, 'pup', -10), (q('S1a', 'paid') + .1, 'coin', -6), (q('S1a', 'dead') + .1, 'squeak2', -13, {'rate': .8}),
        (q('S1b', 'live') - .55, 'scurry', -6, {'pan': -.4}), (q('S1b', 'live') + .3, 'squeak', -7), (q('S1b', 'live') + .45, 'gasp', -10), (q('S1b', 'tails') + .32, 'scurry', -8, {'pan': .4}),
        # 2 the sewer, a rat's private highway
        (S('S2a') + .1, 'steps_e', -11, {'pan': -.2}), *[(q('S2b', 'built') + .1 + .28 * i, 'wood', -7, {'rate': .9 + .1 * i, 'pan': -.35 + .35 * i}) for i in range(3)], (q('S2b', 'modern') + L, 'sign', -6), (q('S2b', 'modern') + .5, 'flush', -12),
        *run('S2c', .7, -8), (q('S2c', 'sewer') + L, 'sign', -7), (S('S2c') + 1.3, 'drip', -9),
        *[(q('S2d', 'exit') + L + .24 * i, 'pop', -9, {'rate': .9 + .12 * i, 'pan': -.35 + .35 * i}) for i in range(3)], (S('S2d') + .1, 'scurry', -9), (q('S2d', 'exit') + .8, 'squeaks', -11),
        (q('S3a', 'plague') + .02, 'paper', -10), (q('S3a', 'plague') + .22, 'gasp', -11), (q('S3b', 'carry') + .02, 'whoosh_s', -8), (q('S3b', 'fleas') + L, 'sign', -6.5),
        # 3 the catchers go to work
        *[(q('S4a', 'rat catchers') - .28 + .12 * i, 'thud', -8, {'rate': .95 + .1 * i, 'pan': -.35 + .35 * i}) for i in range(3)],
        *[(S('S4b') + .12 + .24 * i, 'bone', -10, {'rate': 1 + .1 * (i % 2), 'pan': (-.2, .3)[i % 2]}) for i in range(4)], (S('S4b') + .1, 'squeaks', -8), (S('S4b') + .35, 'splash_s', -10),
        (n4c, 'debris', -9), (n4c + .5, 'thud', -9), (q('S4c', 'eight thousand') + .45, 'ding', -7),
        (n4d, 'debris', -7, {'rate': .85}), (n4d + .3, 'rumble', -10), (q('S4d', 'twenty') + .1, 'gasp', -10), (q('S4d', 'twenty') + .65, 'boom', -8),
        *run('S4e', .5, -9), (S('S4e') + .3, 'squeaks', -9),
        # 4 the bounty
        (q('S5a', 'opened') + L, 'sign', -6), (q('S5a', 'everybody') + .12, 'cheer', -9), (S('S5b') + .06, 'squeak2', -10, {'rate': .85}), (q('S5b', 'cent') + .1, 'coin', -6),
        (q('S5c', 'mountain') - .2, 'debris', -7), (q('S5c', 'mountain') + .15, 'thud', -7), (q('S5c', 'mountain') + .45, 'cough', -10), (q('S5d', 'only') + .05, 'stamp', -7), (q('S5d', 'tail') + .02, 'pop', -7),
        # 5 it works, until it does not
        (S('S6a') + .08, 'cloth', -9), (S('S6a') + .45, 'bubbles', -10, {'rate': 1.2}), (S('S6a') + .8, 'cloth', -8, {'rate': 1.15}), (S('S6b') + .12, 'clink', -8), (S('S6b') + .4, 'laugh', -10),
        *run('S6c', .6, -7), (q('S6c', 'noticed') + .08, 'gasp', -7), (q('S6c', 'rats') + .1, 'squeak', -9),
        # 6 the arithmetic
        (S('S7a') + .15, 'snip', -7), (S('S7a') + .5, 'snip', -8, {'rate': 1.1}), (q('S7a', 'go') + .2, 'squeak', -9), (q('S7b', 'do') + .08, 'scratch', -8),
        (q('S7c', 'worth') + .05, 'tick', -7), (q('S7c', 'one cent') + .06, 'coin', -7), (q('S7c', 'once') + .1, 'stamp', -8),
        (q('S7d', 'off') - .02, 'snip', -4), (q('S7d', 'off') + .1, 'squeak2', -10), (q('S7d', 'off') + .36, 'coin', -7), (q('S7d', 'let') + .15, 'scurry', -8, {'pan': .3}),
        *[(q('S7e', 'has') + .06 + .09 * i, 'pop', -8, {'rate': .95 + .08 * i, 'pan': -.4 + .16 * i}) for i in range(6)], (q('S7e', 'has') + .4, 'squeaks', -8),
        *[(q('S7f', 'every') + .05 + .13 * i, 'coin' if i % 2 == 0 else 'clink', -10, {'rate': .95 + .05 * i, 'pan': -.3 + .1 * i}) for i in range(7)], (q('S7f', 'with a tail') + .22, 'sign', -7),
        # 7 the farms
        (S('S8a') + .1, 'steps_e', -9), (S('S8a') + .55, 'creak_rope', -11), (S('S8a') + 1.0, 'steps_e', -9), (S('S8a') + 1.45, 'squeak', -9), (S('S8b') + .1, 'steps_e', -9, {'pan': -.2}), (S('S8b') + .55, 'steps_e', -9, {'pan': .2}), (q('S8b', 'edge') + .1, 'squeaks', -8),
        (q('S8c', 'farms') + L, 'sign', -7), (q('S8c', 'farms') + .2, 'tension', -13), (S('S8d') + .2, 'squeaks', -10), (q('S8d', 'for the tails') + .1, 'whoosh_s', -10), (q('S8d', 'for the tails') + .45, 'giggle', -12),
        # 8 quiet before the payoff: nothing sounds once the last line starts
        (q('S9a', 'cancelled') + .1, 'stamp', -4.5), (q('S9a', 'cancelled') + .12, 'thud', -9), (S('S9b') + .2, 'grumble', -13), (q('S9c', 'paid') + .15, 'coin', -7, {'stop': pay - .22}),
    ]
def BEDS(S, E):
    return [('bed_street', 0, E('S1b'), -23), ('bed_birds', S('S2a'), E('S2a'), -22), ('bed_birds', S('S2b'), E('S2b'), -25), ('bed_sewer', S('S2c'), E('S2c'), -20), ('bed_sewer', S('S2d'), E('S2d'), -25), ('bed_air', S('S3a'), E('S3b'), -26),
            ('bed_birds', S('S4a'), E('S4a'), -23), ('bed_sewer', S('S4b'), E('S4b'), -20), ('bed_air', S('S4c'), E('S4d'), -26), ('bed_street', S('S4e'), E('S4e'), -23), ('bed_market', S('S5a'), E('S5a'), -20), ('bed_air', S('S5b'), E('S5d'), -26),
            ('bed_bustle', S('S6a'), E('S6a'), -22), ('bed_birds', S('S6b'), E('S6b'), -22), ('bed_street', S('S6c'), E('S7a'), -22), ('bed_air', S('S7b'), E('S7f'), -26), ('bed_cicada', S('S8a'), E('S8d'), -23), ('bed_market', S('S9a'), E('S9a'), -23), ('bed_birds', S('S9b'), E('S9b'), -24), ('bed_air', S('S9c'), S('S9d') - .15, -27, .2)]
