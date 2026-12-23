exec(open('build/fix1.py',encoding='utf8').read().split("sub('build/mk_sets.py'")[0])
sub('build/sets_body.js',[("{ a += (r() - 0.5) * 1.1; x += Math.cos(a) * 62; y += Math.sin(a) * 30;","{ const b = a + (r() - 0.5) * 2.0; x += Math.cos(b) * 62; y += Math.sin(b) * 30;")])
sub('build/mk_cover.py',[("'#FFD25A'","'#FFA446'")])
