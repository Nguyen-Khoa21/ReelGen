"""Sound effects of the beetle-trial film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in sign lands this long after its cue
def EVENTS(q, S, E):
    return [
        (S('S1a') + .02, 'wood', -5), (S('S1a') + .22, 'wood', -7), (S('S1a') + .5, 'bicker', -12, {'stop': E('S1a')}), (S('S1b') + .03, 'whoosh_big', -8), (q('S1b', 'đàn bọ') + L, 'pop', -6), (q('S1b', 'đàn bọ') + .3, 'squeak', -12),
        (S('S2a') + .15, 'cloth', -7), (S('S2a') + .3, 'steps_e', -9), (q('S2a', 'luật sư') + .05, 'sparkle', -8), (S('S2b') + .05, 'pop', -7), (S('S2b') + .25, 'squeak2', -6),
        (S('S3a') + .02, 'snip', -7), (S('S3a') + .16 + L, 'stamp', -5), (S('S3a') + .62, 'snip', -8), (S('S3b') + .1, 'sparkle', -10), (q('S3b', 'nhỏ hơn') - .3, 'whoosh', -8), (q('S3b', 'nhỏ hơn') + .12, 'pop', -9),
        (S('S3c') + .05, 'scratch', -8), (q('S3c', 'phá nát'), 'scurry', -9),
        (q('S4a', 'Kinh Thánh') - .45, 'paper', -6), (q('S4a', 'Kinh Thánh') - .1, 'thud', -8), (S('S4b') + .02, 'whoosh_big', -10), (S('S4b') + .1, 'gong', -10),
        (q('S5a', 'ban cây cỏ') + .05, 'pop', -6), (q('S5a', 'ban cây cỏ') + .2, 'pop', -8, {'rate': 1.25}), *[(q('S5a', 'muôn loài') - .05 + .13 * i, 'pop', -9, {'rate': 1.4 + .15 * i}) for i in range(3)], (S('S5b') + .05, 'scratch', -9), (q('S5b', 'đúng luật') + L, 'sign', -5),
        (S('S6a') + .05, 'whoosh', -10), (q('S6a', 'năm một') + L, 'wood', -6), (q('S6a', 'năm một') + .32, 'pop', -9), (S('S6b') + .1, 'claps', -12), (S('S6b') + .5, 'giggle', -13), *[(S('S6c') + .1 + .3 * i, 'whoosh_s', -11, {'rate': 1 + .1 * i}) for i in range(3)], (S('S6c') + .3, 'squeaks', -13),
        (S('S7a') + .05, 'paper', -9), (S('S7b') + .03, 'boom', -8), (q('S7b', 'thông công') - .03, 'thud', -6),
        *[(S('S8a') + .06 + .16 * i, 'paper', -11, {'rate': 1 + .06 * i}) for i in range(5)], (S('S8b') + .05, 'bicker', -9, {'stop': E('S8b')}), (S('S8c') + .05, 'scratch', -9), (S('S8c') + .5, 'squeak2', -13),
        (S('S9a') + .05, 'steps_e', -9), (S('S9a') + .35, 'steps_e', -9), (S('S9b') + .1, 'gong', -6, {'rate': 1.25}), (S('S9b') + .75, 'gong', -9, {'rate': 1.25}), (q('S9c', 'chia đất') + .1, 'pop', -7), (q('S9c', 'chia đất') + .25, 'claps', -10),
        (S('S10a') + .02, 'thud', -7), (S('S10a') + .28, 'wood', -9), (q('S10a', 'Có cây') + .05, 'pop', -6), (q('S10a', 'có cỏ') + .05, 'pop', -7, {'rate': 1.2}), (q('S10a', 'suối'), 'splash_s', -8), (S('S10b') + .05, 'paper', -7), (q('S10b', 'mãi mãi') - .01, 'stamp', -3), (q('S10b', 'mãi mãi') + .02, 'thud', -8),
        (S('S11') + .1, 'claps', -9), (S('S11') + .3, 'fanfare', -12, {'stop': E('S11')}), (S('S12a') + .02, 'trombone', -11, {'rate': 1.15, 'stop': E('S12a')}),
        (S('S12b') + .05, 'dust', -8), (S('S12b') + .35, 'debris', -13), (S('S12c') + .02, 'whoosh_s', -8), (S('S12c') + .2, 'wood', -9),
        (S('S13a') + .1, 'paper', -7), (S('S13b') + .03, 'roll', -7), (q('S13b', 'án phí') + .02, 'coins', -6), (S('S14') + .1, 'whoosh_s', -11), (S('S14') + .45, 'pop', -8),
        (S('S15a') + .05, 'whoosh', -9), (S('S15a') + .35, 'sign', -7), (S('S15b') + .1, 'scratch', -9), (S('S15c') + .1, 'pop', -9), (S('S15c') + .25, 'sparkle', -11), (S('S15d') + .1, 'pop', -9), (S('S15e') + .08, 'squeaks', -11),
        (S('S16a') + .05, 'scurry', -10), (S('S16b') + .02, 'boom', -9), (S('S16c') + .1, 'creak_rope', -11), (q('S16c', 'là mang tội') + .05, 'cloth', -9), (q('S16c', 'là mang tội') + .35, 'thud', -10),
        (S('S17a') + .1, 'steps_e', -9), (S('S17a') + .6, 'dust', -11), *[(S('S17b') + (E('S17b') - S('S17b') - .25) / 8 * i, 'paper', -9, {'rate': 1.15}) for i in range(8)],
        (S('S18a') + .05, 'creak_rope', -8), (S('S18a') + .75, 'creak_rope', -11, {'rate': 1.2}), (q('S18b', 'trang cuối') - .1, 'paper', -5), (S('S18c') + .03, 'whoosh_s', -8), (S('S18c') + .12, 'snip', -7),
        (S('S19a') + .04, 'squeak', -5), (S('S19a') + .3, 'scratch', -10), (S('S19a') + .76, 'ding', -9), (S('S19b') + .05, 'scratch', -8), (S('S19b') + .72, 'whoosh_s', -7), (S('S19b') + .8, 'pop', -5), (S('S19b') + 1.1, 'giggle', -10, {'rate': 1.3})]
def BEDS(S, E):
    return [('bed_bustle', S('S1a'), E('S2a'), -19), ('bed_cicada', S('S3c'), E('S3c'), -22), ('bed_birds', S('S6a'), E('S6b'), -19), ('bed_cicada', S('S6c'), E('S6c'), -21), ('bed_bustle', S('S8a'), E('S8c'), -22), ('bed_birds', S('S9a'), E('S9a'), -22),
            ('bed_bustle', S('S9b'), E('S9c'), -20), ('bed_river', q0(S, E), E('S10a'), -20), ('bed_birds', S('S11'), E('S12a'), -21), ('bed_air', S('S12b'), E('S12c'), -20), ('bed_birds', S('S13a'), E('S13b'), -22), ('bed_birds', S('S15c'), E('S15e'), -20),
            ('bed_cicada', S('S16a'), E('S16a'), -21), ('bed_air', S('S16b'), E('S16c'), -20), ('bed_air', S('S17a'), E('S17a'), -20)]
def q0(S, E): return S('S10a') + 1.4         # the spring appears late in the shot
