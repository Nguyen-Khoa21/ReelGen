"""Sound effects of the emu war film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    return [
        (S('S1a') + .02, 'gun12', -6), (S('S1a') + 1.3, 'gun3', -8), (S('S1b') + .1, 'emudrum', -2), (S('S1b') + .75, 'cloth', -8), (S('S1c') + .03, 'run_e', -4), (S('S1c') + .1, 'dust', -9),
        (S('S2a') + .15, 'run_e', -10, {'rate': .7}), (q('S2a', 'emu') + .05, 'emudrum', -4), (S('S2b') + .1, 'wood', -7), (S('S2c') + .1, 'flaps', -5), (S('S2d') + .1, 'run_e', -6), (q('S2d', 'năm mươi') + L, 'ding', -9),
        (S('S3a') + .5, 'rumble', -12), (S('S3b') + .05, 'run_e', -5), (S('S3b') + .9, 'run_e', -6, {'rate': .9}),
        (S('S4a') + .1, 'snip', -8), (S('S4a') + .38, 'snip', -9, {'rate': .85}), (S('S4b') + .05, 'scratch', -9), (S('S4b') + .2, 'thud', -8), (q('S4c', 'đổ') + .18, 'thud', -6), (q('S4c', 'đổ') + .2, 'debris', -7),
        (S('S5a') + .15, 'clink', -11), (S('S5b') + .15, 'paper', -7), (S('S5b') + .9, 'creak_door', -11), (q('S5c', 'súng máy') - .02, 'gun3', -10), (q('S5d', 'gật') + .1, 'stamp', -3),
        *[(S('S6a') + .16 + .13 * i, 'thud', -7, {'pan': -.4 + .4 * i}) for i in range(3)], (S('S6b') + .08, 'jamclick', -6), *[(S('S6c') + .12 + .07 * i, 'wood', -7, {'rate': 1 + .05 * i}) for i in range(5)], *[(S('S6d') + .15 + .11 * i, 'tick', -9) for i in range(6)], (q('S6d', 'để ghi') + .3, 'emudrum', -5),
        (q('S7a', 'súng vừa nổ'), 'gun6', -5), (q('S7a', 'súng vừa nổ') + .15, 'flaps', -10), (S('S7b') + .03, 'run_e', -4), (S('S7b') + .75, 'run_e', -6, {'rate': 1.1}), (S('S7b') + .1, 'dust', -15),
        (S('S8a') + .5, 'emudrum', -8, {'rate': .9}), (q('S8a', 'đập'), 'splash_s', -10), (S('S8b') + .1, 'run_e', -9, {'rate': .7}), (S('S8b') + .8, 'emudrum', -9, {'pan': .4}), (S('S8c') + .06, 'whoosh_s', -8), (S('S8d') + .01, 'gun12', -6), (S('S8d') + .15, 'flaps', -10),
        (S('S8e') + .02, 'gun6', -9, {'stop': q('S8e', 'kẹt') - .2}), (q('S8e', 'kẹt') - .01, 'jamclick', -4), (q('S8e', 'kẹt') + .22, 'tick', -6),
        (q('S9a', 'gắn') + .1, 'chain', -7), (S('S9b') + .05, 'run_e', -7), (S('S9c') + .12, 'thud', -5), (S('S9c') + .5, 'wood', -6), (S('S9c') + .75, 'thud', -6), (S('S9d') + .15, 'run_e', -8, {'rate': .85}), (S('S9d') + .85, 'emudrum', -4),
        (S('S10a') + .35, 'sign', -7), (S('S10a') + .75, 'trombone', -8), (S('S10b') + .15, 'wood', -6), (S('S10b') + .7, 'paper', -10), (S('S10c') + .2, 'cloth', -9), (S('S10d') + .08, 'cloth', -8), (q('S10e', 'đà điểu') + .03, 'ding', -5), (q('S10e', 'đà điểu') + .1, 'claps', -9),
        (S('S11a') + .1, 'steps_e', -10), (S('S11a') + .7, 'emudrum', -9), (S('S11b') + .2, 'stamp', -6), *[(S('S11c') + .05 * i, 'tick', -7, {'rate': 1 + .04 * i}) for i in range(0, 10)], (q('S11c', 'một con') - .02, 'pop', -10), (q('S11c', 'một con') + .15, 'emudrum', -7),
        (S('S12a') + .12, 'pop', -6), (S('S12b') + .15, 'pop', -8), (q('S12b', 'bắn') + .02, 'gun6', -9), (S('S12c') + .15, 'emudrum', -8), (S('S12d') + .1, 'run_e', -6),
        (S('S13a') + .08, 'snip', -12), (S('S13b') + .1, 'emudrum', -8), (S('S13c') + .05, 'cloth', -9), (S('S13c') + .48, 'whoosh_s', -8),
        *[(S('S14a') + .2 + .45 * i, 'paper', -7) for i in range(3)], *[(S('S14b') + .25 + .33 * i, 'stamp', -5) for i in range(3)],
        (S('S15a') + .1, 'wood', -7), (S('S15a') + .5, 'emudrum', -6), (S('S15b') + .12, 'cloth', -10), (S('S15c') + .1, 'whoosh_big', -10), (q('S15c', 'huy') + .28, 'clink', -5, {'stop': 99}), (q('S15c', 'huy') + .45, 'emudrum', -4, {'stop': 99}),
    ]
def BEDS(S, E):
    return [('bed_air', 0, E('S2c'), -21), ('bed_truck', S('S2d'), E('S2d'), -15), ('bed_cicada', S('S3a'), E('S4c'), -25), ('bed_bustle', S('S5a'), E('S5d'), -20), ('bed_birds', S('S6a'), E('S6d'), -21), ('bed_air', S('S7a'), E('S7b'), -20),
            ('bed_river', S('S8a'), E('S8c'), -21), ('bed_truck', S('S9a'), E('S9d'), -14), ('bed_air', S('S10a'), E('S10a'), -20), ('bed_bustle', S('S10b'), E('S10e'), -19), ('bed_cicada', S('S11a'), E('S11a'), -24),
            ('bed_cicada', S('S13a'), E('S13a'), -23), ('bed_birds', S('S13b'), E('S13c'), -21), ('bed_birds', S('S15a'), E('S15c'), -20, .5)]
