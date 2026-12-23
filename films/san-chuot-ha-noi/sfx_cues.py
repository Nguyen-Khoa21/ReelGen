"""Sound effects of the Hanoi rat-hunt film: (time, sound, level dB, options). q(shot, phrase) = when it is spoken."""
L = 0.07                                     # a popped-in object lands this long after its cue
def count(c, n, name='tick'):                # a counter running up to its number
    return [(c - .42 + .42 * (i / n) ** .8, name, -8 + i * .5, {'rate': .85 + .05 * i}) for i in range(n)]
def EVENTS(q, S, E):
    fl, up, mock, bank, nua = q('S3c', 'giật nước'), q('S4d', 'chui lên'), q('S14d', 'mọc sẵn'), q('S14c', 'gửi tiết kiệm') - .18, S('S12c')
    n7 = [q('S7a', 'tám nghìn'), q('S7b', 'mười lăm nghìn'), q('S7c', 'hai mươi')]; lit = q('S14b', 'bảy tám con'); con2 = q('S12c', 'Rồi con nữa') + .9
    return [
        (.1, 'squeak', -5, {'pan': .4}), (q('S1a', 'Hà Nội') - .16, 'squeak2', -8, {'pan': .4}), (q('S1b', 'đổi được') + L, 'coin', -5),
        (S('S2a') + .06, 'scurry', -5, {'pan': -.4}), (S('S2a') + .72, 'squeak', -8), (q('S2b', 'cụt đuôi') + .22, 'pop', -4, {'rate': .7}),
        (S('S3a') + .04, 'whoosh_big', -10), (q('S3b', 'Sạch sẽ'), 'sparkle', -7), (fl + .05, 'chain', -4), (fl + .16, 'flush', -6, {'stop': E('S3c') + .3}),
        (S('S4a') + .5, 'squeaks', -9), (S('S4b') + .5, 'squeak2', -8), (S('S4c') + .05, 'scurry', -5, {'pan': -.2, 'rate': 1.1}), (E('S4c') - .1, 'whoosh_s', -8),
        (up + .04, 'splash', -3), (up + .3, 'squeak', -8), (q('S4d', 'quan Tây') + .1, 'gasp', -7, {'pan': .3}),
        (S('S5') + .04, 'drum', -5), (q('S5', 'hạch') - .5, 'cough', -6), (S('S6a') + .1, 'paper', -10),
        (S('S6b') + .05, 'scurry', -6), (S('S6b') + .28, 'splash_s', -7, {'pan': -.3}), (S('S6b') + .72, 'squeak2', -8, {'pan': .3}), (q('S6c', 'từng con') + L, 'coin', -6),
        *[e for i, c in enumerate(n7) for e in [*count(c, 5 + i), (c + L, 'thud', -5 + i), (c + .1, 'squeaks', -9 + i, {'stop': c + .8})]],
        (S('S8a') + .1, 'squeak', -7), (q('S8b', 'đình công') + .02, 'grumble', -6), (q('S8b', 'đình công') + .04, 'drum', -8), (q('S8b', 'đình công') + .3, 'drum', -9),
        (S('S9a') + .5, 'ding', -9), (q('S9a', 'Ai cũng') - .05, 'paper', -10), (q('S9a', 'Ai cũng') + .08, 'stamp', -9), (S('S9b') + .12, 'cloth', -9), (q('S9b', 'có tiền') + .02, 'coin', -4),
        *[(q('S10', 'xác chuột') + a, 'thud', d, {'rate': r, 'pan': p}) for a, d, r, p in [(0, -8, 1.2, -.4), (.2, -7, 1.1, .3), (.42, -6, 1, -.1), (.7, -5, .9, .2)]], (E('S10') - .22, 'gasp', -9),
        *[(S('S11a') + a, 'cloth', d, {'pan': p}) for a, d, p in [(.12, -8, -.4), (.36, -7, .3), (.6, -6, 0), (.84, -6, .4)]],
        (q('S11b', 'Thành công') - .02, 'fanfare', -8), (E('S11b') - .22, 'sparkle', -9),
        (q('S12a', 'chạy') - .25, 'scurry', -4, {'pan': -.3}), (q('S12a', 'chạy') + .5, 'squeak', -7, {'pan': .4}), (q('S12b', 'đuôi') + .06, 'trombone', -5, {'stop': E('S12b') + .25}),
        (nua + .05, 'scurry', -7, {'pan': -.3}), (nua + .62, 'squeak2', -8), (con2, 'scurry', -5, {'pan': .2}), (con2 + .08, 'squeaks', -7),
        (q('S14a', 'chỉ đổi được') + .1 + L, 'clink', -5), (S('S14b') + .05, 'scurry', -8), (q('S14b', 'vẫn đẻ') + .05, 'squeak', -7), (q('S14b', 'Mỗi lứa') + L, 'pop', -7),
        *[(lit + .04 + i * .09, 'pup', -7, {'rate': 1 + .05 * (i % 4), 'pan': -.6 + .17 * i}) for i in range(8)],
        (mock + L, 'pop', -6), (mock + .3, 'coins', -7), *[(bank + i * .36, 'clink', -6, {'rate': 1 + .05 * i}) for i in range(1, 5) if bank + i * .36 < E('S14c') - .05],
        (q('S15b', 'không ai ngờ') - .02, 'tension', -8), (q('S15b', 'không ai ngờ') + .05, 'drum', -5), (S('S15c') + .08, 'squeaks', -6),
        (q('S16', 'bị cắt') + .09, 'stamp', -6), (q('S16', 'bị cắt') + .1, 'boom', -8), (q('S17a', 'sạch chuột'), 'sparkle', -9), (q('S17b', 'trả tiền'), 'coin', -8),
        (q('S17c', 'đuôi') + .3, 'squeak2', -10, {'stop': 99}),       # one small squeak in the last silence
    ]
def BEDS(S, E):
    return [('bed_street', 0, E('S2b'), -21), ('bed_sewer', S('S3a'), E('S3b'), -21), ('bed_sewer', S('S4a'), E('S4c'), -19), ('bed_sewer', S('S6b'), E('S6b'), -20),
            ('bed_street', S('S12a'), E('S13'), -21), ('bed_birds', S('S15a'), E('S15a'), -16), ('bed_cicada', S('S15a'), E('S15c'), -24)]
