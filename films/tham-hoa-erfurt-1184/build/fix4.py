import re
exec(open('build/fix1.py',encoding='utf8').read().split("sub('build/mk_sets.py'")[0])
sub('build/shots_body.js',[
 ("W.pho.set({ name: [0, y, -1.5] })","W.pho.set({ name: [0.3, y, -0.9] })"),
 ("[0, 2.25, 6.5], [0, 2.1, 6.0], [0, 2.15, -0.5], [0, 1.9, -0.5]","[0, 2.5, 6.6], [0, 2.5, 6.1], [0, 2.5, -0.5], [0, 2.5, -0.5]"),
])
s=open('build/shots_body.js',encoding='utf8').read(); a=s.index("shot('S6d"); b=s.index("shot('S7a"); s=s[:a]+s[a:b].replace("'gag'","'worried'").replace("'sick'","'worried'")+s[b:]; open('build/shots_body.js','w',encoding='utf8').write(s)
sub('build/mk_cover.py',[
 ("fall(tong, -0.72, 0.42, 0.7, 24","fall(tong, -0.5, 0.55, 0.7, 16"),
 ("fall(lanh, 0.78, 0.12, 0.95, -28, { expr: 'gag'","fall(lanh, 0.56, 0.22, 0.8, -18, { expr: 'awe'"),
 ("fallT: 0.62","fallT: 0.5"),("'evening', 'evening'","'stone', 'stone'"),
])
