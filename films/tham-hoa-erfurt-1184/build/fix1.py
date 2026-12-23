import re
def sub(f, L):
    s=open(f,encoding='utf8').read()
    for a,b in L:
        n=s.count(a)
        if n<1: print('MISSING',f,a[:70]); continue
        s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s)
sub('build/mk_sets.py',[
 ("open('src/sets.js','w'","assert 'signTexture(lines, {' in hdr\nhdr=hdr.replace('signTexture(lines, {','signTexture(lines.map(([a, b, c, d]) => [a, b, c <= 1 ? c * 1024 * h / w : c, d]), {')\nopen('src/sets.js','w'"),
 ("hI: 1.05, fog","hI: 1.6, fog"),
 ("sun: '#F4F0B8', sunI: 2.6, hs: '#B8C88A', hg: '#4A4424', hI: 0.85, tint: '#EFF2CE', vig: 0.4","sun: '#FFF6D8', sunI: 2.7, hs: '#E2E6CC', hg: '#6A6040', hI: 1.2, tint: '#FAFAEC', vig: 0.32"),
])
sub('build/mk_shots.py',[
 ("330, 0.36, '#FFF6DC'","330, 250, '#FFF6DC'"),("190, 0.78,","190, 540,"),
 ("box: [3, 1.6, 0.6], amount: a, size: 0.7","box: [3, 1.6, 0.6], amount: a * 0.3, size: 0.35"),
 ("amount: 0.4, size: 1, color: '#D8DCE4'","amount: 0.16, size: 0.8, color: '#D8DCE4'"),
 ("put(hau, -0.15, J(8), 0.75, { expr: 'sick'","put(hau, -0.15, J(8), 0.75, { expr: 'worried'"),
])
sub('build/sets_body.js',[
 ("const stones = (g, n","const wallL = (col, seed, rep, mortar) => lit(brickTexture(col, seed, rep, mortar), 0.36);\nconst stones = (g, n"),
 ("back(2.35, 0, wallM('#B09A7C'","back(2.35, 0, wallL('#B09A7C'"),("back(2.9, F2 - 0.15, wallM(","back(2.9, F2 - 0.15, wallL("),
 ("dark = wallM('#7A6A58'","dark = wallL('#7A6A58'"),
 (" g.add(D.grime(1, 3, 0, 0.012, -1));",""),
 ("TorusGeometry(0.5, 0.045, 8, 36)","TorusGeometry(0.5, 0.013, 8, 48)"),
 ("SphereGeometry(0.05 + 0.05 * R(), 10, 8), C(i % 3","SphereGeometry(0.022 + 0.026 * R(), 10, 8), C(i % 3"),
 ("0.03, 6, 24), C('#A88638')","0.016, 6, 24), C('#A88638')"),
 ("[[10, 10], [64, 60], [14, 100], [74, 150], [18, 196], [54, 246]]","[[64, 10], [10, 60], [60, 100], [0, 150], [56, 196], [20, 246]]"),
 ("T.position.set(-s * 2.1, 0, 0.24)","T.position.set(-s * 2.1 - (s > 0 ? 0.3035 : 0), 0, 0.24)"),
 ("const rat = ratCard(0.9); g.add(rat); const lan","const rat = ratCard(0.9); g.add(rat, box(6, 0.22, 0.6, wallM('#8FB0A0', 35, [4, 0.3], '#4A6E64'), 0, 0.04, 0.72, 0.03)); const lan"),
 ("lad.position.set(1.75, -0.2, -1.4)","lad.position.set(1.3, -0.2, -1.4)"),
 ("hatsAt = [[-1.5, 0.6], [1.2, 1.3], [0.4, -0.7], [-0.7, 1.9]]","hatsAt = [[-0.85, 0.2], [0.8, 0.7], [0.25, -1.0], [-0.35, 1.4]]"),
])
sub('build/shots_body.js',[
 ("camMove([0, 1.9, 9.1], [0, 1.6, 8.2], [0, 2.05, 0], [0, 1.75, 0]","camMove([0, 2.3, 10.9], [0, 2.1, 9.9], [0, 2.3, 0], [0, 2.1, 0]"),
 ("put(xanhM, -1.35, -0.62","put(xanhM, -1.02, -0.62"),("put(nau, 1.45, -0.5, -1.3","put(nau, 1.1, -0.5, -1.3"),
 ("map: [0, 2.75, -0.7, pop(lt, -0.1, 0.2) || 0.01]","map: [0, 2.7, -0.7, 0.76 * pop(lt, -0.1, 0.2) || 0.01]"),("put(hau, -1.45, 0.02, 0.9","put(hau, -0.95, 0.02, 0.9"),
 ("put(tong, -1.12 + s, bob(0)","put(tong, -0.86 + s, bob(0)"),("put(lanh, 1.12 + s, bob(1)","put(lanh, 0.86 + s, bob(1)"),
 ("camMove([0, 1.6, 6.4], [0, 1.6, 5.4], [0, 1.7, -0.4], [0, 1.6, -0.2]","camMove([0, 1.6, 6.6], [0, 1.6, 5.7], [0, 1.7, -0.4], [0, 1.6, -0.2]"),
 ("0.42 * ease(k)","0.24 * ease(k)"),("put(tong, -0.98 - back","put(tong, -0.82 - back"),("put(lanh, 0.98 + back","put(lanh, 0.82 + back"),("[0, 1.5, 4.9], [0, 1.5, 4.6]","[0, 1.5, 5.7], [0, 1.5, 5.3]"),
 ("hold(P.swd, 95, 62, 1, 0.12)","hold(P.swd, 95, 62, 1, -0.45)"),("hold(P.swK, 118, 10, 1, 0.12)","hold(P.swK, 118, 10, 1, -0.45)"),("hold(P.scep, 118, 30, 1, 0.1)","hold(P.scep, 118, 30, 1, -0.35)"),
 ("tuoi(s, 1.12, 2.5, 0.3)","tuoi(s, 0, 2.95, 0.3)"),("put(linh, -1.45, 0.02, -0.9","put(linh, -1.12, 0.02, -0.9"),("put(linh2, 1.45, 0.02, -0.9","put(linh2, 1.12, 0.02, -0.9"),("put(vua, -0.1, 0.02, 0.5","put(vua, 0, 0.02, 0.5"),
 ("[0, 1.2, 4.7], [0, 1.35, 4.1], [0, 1.6, 0], [0, 1.6, 0]","[0, 1.4, 5.0], [0, 1.55, 4.5], [0, 1.75, 0], [0, 1.75, 0]"),
 ("-1.12 - 0.08 * k","-0.95 - 0.08 * k"),("1.12 + 0.08 * k","0.95 + 0.08 * k"),
 ("put(tong, -1.6, 0.02, -0.3","put(tong, -1.0, 0.02, -0.3"),("put(lanh, 1.6, 0.02, -0.3","put(lanh, 1.0, 0.02, -0.3"),
 ("[xanh, -1.95, -0.5], [tim, 1.95, -0.5]","[xanh, -1.55, -0.5], [tim, 1.55, -0.5]"),("[xam, -1.5, 0.35], [lam, 1.5, 0.35]","[xam, -1.15, 0.35], [lam, 1.15, 0.35]"),("'worried', 'talk', 'sick', 'worried'","'worried', 'talk', 'worried', 'worried'"),
 ("camMove([0.6, 3.2, 7.9], [0, 3.2, 7.0]","camMove([0.4, 3.2, 9.3], [0, 3.2, 8.7]"),
 ("amount: d > 0 ? 0.6 : 0.2, size: 1.1","amount: d > 0 ? 0.26 : 0.1, size: 0.8"),
 (" put(vua, 0, 0.36, -2.75, { expr: 'awe', armL: 60, elbowL: 100, armR: 60, elbowR: 100 }); if (d > 0) vua.root.visible = false;",""),
 ("[[tong, -1.1, -0.9], [lanh, 1.1, -0.9], [xanh, -1.95, -0.4], [tim, 1.95, -0.4]","[[tong, -0.98, -0.9], [lanh, 0.98, -0.9], [xanh, -1.45, -0.4], [tim, 1.45, -0.4]"),
 ("[0, 0.6 + s, 5.2], [0, 0.35 + s, 4.6]","[0, 0.6 + s, 6.7], [0, 0.4 + s, 6.1]"),
 ("[[nau, -1.35, -0.7], [tim, 0.05, -0.1], [vang, 1.4, -0.8]]","[[nau, -1.05, -0.7], [tim, 0.03, -0.1], [vang, 1.08, -0.8]]"),
 ("book: [0, 2.45, -0.4, 1,","book: [0, 2.45, -0.4, 0.78,"),
 ("put(hau, -1.5, 0.12, -1.3","put(hau, -1.12, 0.12, -1.3"),("put(linh, 1.7, 1.55, -1.15","put(linh, 1.28, 1.55, -1.15"),
 ("count: [0, 3.55, -0.2, pop(t, a, 0.2) || 0.001]","count: [0, 3.55, -0.2, 0.84 * pop(t, a, 0.2) || 0.001]"),
 ("[0, 2.3, 8.6], [1.6, 4.0, 4.9], [0, 2.3, 0], [1.75, 3.95, 0]","[0, 2.3, 10.2], [1.8, 4.0, 4.9], [0, 2.3, 0], [2.0, 3.9, 0]"),
 ("put(hau, 1.55, 0.05, 0.3","put(hau, 1.0, 0.05, 0.3"),("put(linh, -1.55, 0.05, 0.3","put(linh, -1.0, 0.05, 0.3"),
 ("camMove([0, 1.5, 4.7], [0, 1.6, 4.3], [0, 1.35, -0.5], [0, 1.4, -0.5]","camMove([0, 2.0, 6.0], [0, 2.0, 5.5], [0, 1.9, -0.5], [0, 1.9, -0.5]"),
 ("crackK: 0.28 }",  "}"),
 ("put(tong, -1.45, 0.02, -0.2","put(tong, -1.0, 0.02, -0.2"),("put(lanh, 1.45, 0.02, -0.2","put(lanh, 1.0, 0.02, -0.2"),
 ("[0, 1.5, 3.7], [0, 1.5, 3.4]","[0, 1.5, 4.5], [0, 1.5, 4.1]"),
 ("camMove([0, 3.9, 5.6], [0, 0.4, 5.4], [0, 3.6, 0], [0, 0.35, 0], 52, 52, easeIO(lt / dur))","const cy = Math.max(0.35, y + 0.45); camMove([0, cy + 0.2, 5.5], [0, cy + 0.2, 5.5], [0, cy, 0], [0, cy, 0], 52, 52, 0)"),
 ("amount: 0.6, size: 1.1","amount: 0.26, size: 0.9"),("amount: 0.5, size: 1.2","amount: 0.2, size: 1"),
 ("[0, 1.9 + s, 9.4], [0, 1.9 + s, 9.0]","[0, 1.9 + s, 10.8], [0, 1.9 + s, 10.4]"),
])
