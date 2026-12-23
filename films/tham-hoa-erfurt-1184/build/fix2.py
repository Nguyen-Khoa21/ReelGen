exec(open('build/fix1.py',encoding='utf8').read().split("sub('build/mk_sets.py'")[0])
sub('build/sets_body.js',[
 ("c.font = '900 92px \"Arial Black\", sans-serif'; c.textAlign = 'center'; c.lineWidth = 14; c.strokeStyle = '#FFFFFF'; c.strokeText('ĐỨC', 520, 800); c.fillStyle = '#1E4A1E'; c.fillText('ĐỨC', 520, 800);","c.font = '900 130px \"Segoe UI Black\", \"Arial Black\", sans-serif'; c.textAlign = 'center'; c.fillStyle = '#12301A'; c.fillText('ĐỨC', 510, 815);"),
])
sub('build/shots_body.js',[
 ("year: [0, 5.55, 0.2]","year: [0, 4.95, 0.2]"),("{ shift: 0.06, fg: [['torch', -0.9, 0.62, 2.4, 0.5]] }","{ shift: 0.06 }"),
 ("0.24 * ease(k)","0.2 * ease(k)"),("put(tong, -0.82 - back","put(tong, -0.76 - back"),("put(lanh, 0.82 + back","put(lanh, 0.76 + back"),("roll: -8 - 13 *","roll: -7 - 9 *"),("roll: 8 + 13 *","roll: 7 + 9 *"),("[0, 1.5, 5.7], [0, 1.5, 5.3]","[0, 1.5, 6.0], [0, 1.5, 5.6]"),
 ("ratAt: [0.55 + 0.05","ratAt: [0.22 + 0.05"),
 ("0.84 * pop(t, a, 0.2)","0.74 * pop(t, a, 0.2)"),
 ("camMove([0.4, 3.2, 9.3], [0, 3.2, 8.7], [0, 3.1, 0], [0, 3.1, 0]","camMove([0.4, 3.2, 9.8], [0.12, 3.2, 9.2], [0.12, 3.1, 0], [0.12, 3.1, 0]"),
 ("put(tong, -0.78, 0.02, 0.4","put(tong, -0.58, 0.02, 0.4"),("put(lanh, 0.78, 0.02, 0.4","put(lanh, 0.58, 0.02, 0.4"),
])
