import re
L=open('../tien-giay-ho-quy-ly/src/shots.js',encoding='utf8').read().split('\n')
n=[i for i,l in enumerate(L) if l.startswith('export const shots')][0]; h=L[:n]
out=[]; skip=False
for l in h:
    if l.startswith('import { ho,'): out.append("import { tong, lanh, vua, vuaX, xanh, tim, lam, nau, xam, vang, hau, linh, linh2, tongM, lanhM, xanhM, mine, props } from './cast.js';"); continue
    if 'import { sparkle, fg' in l: out.append("import { fg, life, F2 } from './sets.js';\nimport { signTexture, std, plane } from './kit.js';"); continue
    if l.startswith('const TALL'): out.append(l.replace('drum: 1.75, rack: 2.2, parasol: 3.3, ','')); continue
    if ';const P = {' in l or l.startswith('const P = {'):
        out.append(l.split('const P = {')[0]); skip=True
        out.append("""const P = {
  croz: mine(tong, 'crozier', 0, 0.42, 1.95), swd: mine(lanh, 'sword', 1, 0.24, 1.2), swK: mine(vua, 'sword', 1, 0.24, 1.2), scep: mine(vua, 'sceptre', 1, 0.2, 1.0), scr: mine(vang, 'scroll', 1, 0.36, 0.47),
  sp1: mine(linh, 'spear', 0, 0.2, 2.1), sp1r: mine(linh, 'spear', 1, 0.2, 2.1), sp2: mine(linh2, 'spear', 1, 0.2, 2.1),
};
// the disputed map, held by nobody in particular: one whole sheet and its two halves
for (const [k, kind, w] of [['mapw', 'mapwhole', 1.2], ['mpL', 'mapL', 0.64], ['mpR', 'mapR', 0.64]]) { const m = mine(hau, kind, 0, w, 0.72); m.parent.remove(m); E.scene.add(m); m.rotation.set(0, 0, 0); P[k] = m; }
const age = plane(1.25, 0.86, std({ map: signTexture([['18', 330, 250, '#FFF6DC'], ['TUỔI', 190, 540, '#F2BE3A']], { w: 1024, h: 704, bg: '#A8322C', fg: '#FFF6DC', border: '#F2BE3A' }) }), 0, 0, 0); age.visible = false; E.scene.add(age); props.push(age);
const tuoi = (s, x, y, z) => { age.visible = s > 0; age.scale.setScalar(Math.max(0.01, s)); age.position.set(x, y, z); };"""); continue
    if skip:
        if l.startswith('};'): skip=False
        continue
    if re.match(r'const (doi|kho|nguc|nui|cho|ban|dat|court) =',l): continue
    if l.startswith('const stage ='):
        out.append("""const cat = (o = {}) => { day('cat', 'evening'); W.cat.set(o); fitShadow(0, 1.8, 0, 7); };
const hall = (o = {}) => { day('hall', 'court'); W.hall.set(o); fitShadow(0, 1, -1, 7, ROOM_SUN); };
const xa = (o = {}) => { day('xa', 'beam'); W.xa.set(o); fitShadow(0, 1.4, 0, 5, ROOM_SUN); };
const ho = (o = {}) => { day('ho', 'pit'); W.ho.set(o); fitShadow(0, 1, -0.5, 6, ROOM_SUN); };
const hoc = (o = {}) => { day('hoc', 'stone'); W.hoc.set(o); fitShadow(0, 1, 0, 6, ROOM_SUN); };
const pho = (o = {}) => { day('pho'); W.pho.set(o); fitShadow(0, 1.5, -1, 6); };
const dong = (o = {}) => { day('dong'); W.dong.set(o); fitShadow(0, 1.3, -1, 6); };"""); 
    out.append(l)
s='\n'.join(out)
assert 'const { put, camMove: rawCam' in s
s=s.replace('const { put, camMove: rawCam','const { put: rawPut, camMove: rawCam').replace('const W = E.world;','const put = (p, x, y, z, o = {}) => { rawPut(p, x, y, z, o); p.root.rotation.z = -E.d2r(o.roll || 0); };   // roll: lean sideways, + = to the right\nconst W = E.world;')
s+="""
const hoDust = (t, a = 0.45) => W.dust.set({ c: [0, 2.2, -1.2], box: [3.6, 3, 1.6], amount: a, size: 0.8, color: '#D8D08A' }, t);
const xaDust = (t, a) => W.dust.set({ c: [0, 0.6, 0.7], box: [3, 1.6, 0.6], amount: a * 0.3, size: 0.35, color: '#E9C38C' }, t);
const hocDust = (t) => W.dust.set({ c: [0, -0.6, 0.4], box: [4, 1.6, 1.4], amount: 0.16, size: 0.8, color: '#D8DCE4' }, t);
const fgFlag = (t) => {};
// a body in the air, spinning about its middle
const spin = (p, x, y, z, deg) => { const a = E.d2r(deg), c = 0.8; p.root.rotation.z = a; p.root.position.set(x + c * Math.sin(a), y + c - c * Math.cos(a), z); };
const fly = (p, x, y, z, deg, i, t, expr = 'awe') => { put(p, x, y, z, { expr, armL: 130 + 20 * Math.sin(t * 17 + i * 2), elbowL: 22, armR: 130 - 20 * Math.sin(t * 17 + i * 2), elbowR: 22 }); spin(p, x, y, z, deg); };
const falling = (L, lt) => L.forEach(([p, x, y, z, r, v], i) => fly(p, x, y + 0.25 - v * (0.55 * lt + 0.55 * lt * lt), z, r + 34 * lt * (i % 2 ? 1 : -1), i, lt));
const catSit = (t, pose) => put(vua, 2.28, F2 + 0.5, 0.35, pose);
const meeting = (t, more = 0) => { catSit(t, { expr: 'content', armL: 60, elbowL: 100, armR: 60, elbowR: 100 }); const y = F2 + 0.02, J = (i) => y + 0.03 * Math.abs(Math.sin(t * 5 + i)); put(tong, -0.85, J(0), 0.45, { expr: 'stern', exprTalk: 'talk', talk: true, armR: 95 + 14 * Math.sin(t * 8), elbowR: 35, armL: 62, elbowL: 92 }); put(lanh, 0.55, J(1), 0.45, { expr: 'stern', exprTalk: 'talk', talk: true, armL: 95 - 14 * Math.sin(t * 8), elbowL: 35, armR: 70, elbowR: 88 });
  put(xanh, -2.2, J(2), 0.2, { expr: 'worried', ...X() }); put(tim, -1.55, J(3), -0.25, { expr: 'content', armL: 30, elbowL: 40, armR: 30, elbowR: 40 }); put(nau, -0.15, J(4), -0.3, { expr: 'worried', armL: 60, elbowL: 100, armR: 60, elbowR: 100 }); put(lam, 1.3, J(5), -0.2, { expr: 'smug', armL: 30, elbowL: 40, armR: 30, elbowR: 40 });
  if (more) { put(xam, -2.45, J(6), 0.62, { expr: 'worried', armL: 26, elbowL: 60, armR: 26, elbowR: 60 }); put(vang, 1.45, J(7), 0.7, { expr: 'worried', armL: 26, elbowL: 60, armR: 26, elbowR: 60 }); put(hau, -0.15, J(8), 0.75, { expr: 'worried', armL: 26, elbowL: 60, armR: 26, elbowR: 60 }); put(linh, -1.6, J(9), 0.8, { expr: 'stern', armL: 26, elbowL: 60, armR: 26, elbowR: 60 }); } };
// little people inside the cutaway diagram
const onDia = (t, o) => { const y = 3.23, z = -0.72; if (o.seat) put(hau, 0, y + 0.1, z + 0.32, { expr: 'content', armL: 60, elbowL: 100, armR: 60, elbowR: 100, tilt: 4 * Math.sin(t * 3) }); put(xanh, -1.18, y, z + 0.1, { expr: o.l, armL: 30, elbowL: 40, armR: 60, elbowR: 95 }); put(tim, 1.18, y, z + 0.1, { expr: o.r, armL: 60, elbowL: 100, armR: 30, elbowR: 40 }); };
// two muddy men, still at it
const quarrel = (t, k, z) => { const a = Math.sin(t * 9), b = Math.sin(t * 9 + 2.2); put(tongM, -0.72, -0.12 + 0.03 * Math.abs(a) * k, z, { expr: 'stern', exprTalk: 'talk', talk: k > 0, armR: k ? 92 + 12 * a : 30, elbowR: k ? 24 : 40, armL: 70, elbowL: 88, roll: k * (5 + 3 * a), tilt: 3 * b }); put(lanhM, 0.72, -0.12 + 0.03 * Math.abs(b) * k, z, { expr: 'stern', exprTalk: 'talk', talk: k > 0, armL: k ? 92 + 12 * b : 30, elbowL: k ? 24 : 40, armR: 70, elbowR: 88, roll: k * (-5 + 3 * b), tilt: 3 * a }); };
"""
open('src/shots.js','w',encoding='utf8').write(s+'\n'+open('build/shots_body.js',encoding='utf8').read())
