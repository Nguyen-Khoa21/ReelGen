// Every shot, in script order. setup(t, lt, dur, q): q('từ') is when that phrase is spoken.
import * as E from './engine.js';
import { shot as rawShot } from './timeline.js';
import * as THREE from 'three';
import { tong, lanh, vua, vuaX, xanh, tim, lam, nau, xam, vang, hau, linh, linh2, tongM, lanhM, xanhM, mine, props } from './cast.js';
import { fg, life, F2 } from './sets.js';
import { signTexture, std, plane } from './kit.js';
const { put: rawPut, camMove: rawCam, fitShadow, applyPreset, ease, easeIO, lerp, step, sky, ROOM_SUN, clamp01 } = E;
const put = (p, x, y, z, o = {}) => { rawPut(p, x, y, z, o); p.root.rotation.z = -E.d2r(o.roll || 0); };   // roll: lean sideways, + = to the right
const W = E.world; W.life = life;
// foreground layer: [kind, x (-1..1 of the frame), top (0..1 from the top), distance, scale, turn], fixed in the world at o.at of the camera move
let cam = null; const camMove = (...a) => { cam = a; rawCam(...a); };
const TALL = { linh: 2.5, dan: 2.5, torch: 2.2, flag: 4.2, guard: 3.1, reeds: 1, lantern: 0 };
const fore = (t, o) => { const [p0, p1, l0, l1, f0, f1, now] = cam, rows = o.fg.some((e) => e[0] === 'linh' || e[0] === 'dan'), u = o.at === 'follow' ? now : rows ? lerp(o.at ?? 0.6, now, 0.85) : o.at ?? 0.6, mix = (a, b) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), u), p = mix(p0, p1), f = mix(l0, l1).sub(p).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(r, f), T = Math.tan(E.d2r(lerp(f0, f1, u) / 2));
  fg(o.fg.map(([k, x, top, d, s = 1, ry = 0]) => { const v = p.clone().addScaledVector(f, d).addScaledVector(r, x * T * d * 9 / 16).addScaledVector(up, (1 - 2 * (top + (o.shift || 0))) * T * d), row = k === 'linh' || k === 'dan'; if (row) v.addScaledVector(up, 0.2 * T * d); return [k, v.x, v.y - TALL[k] * s * (row ? 0.5 : 1) + (row ? 0.035 * s * Math.abs(Math.sin(t * 6.2 + d)) : 0), v.z, s, ry - Math.atan2(f.x, -f.z)]; })); };
const shot = (name, fn, o = {}) => rawShot(name, (t, lt, dur, q) => { fn(t, lt, dur, q); if (o.fg) fore(t, o); }, o);
const hold = (m, arm, elbow, side, g, extra = 0) => { const a = (side ? 1 : -1) * E.d2r(arm + elbow); m.visible = true; m.rotation.z = -a + E.d2r(extra); m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
const pop = (t, a, d = 0.16) => { const k = clamp01((t - a) / d); return k <= 0 ? 0 : k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) - (1 - k) * (1 - k) : 1; };
const P = {
  croz: mine(tong, 'crozier', 0, 0.42, 1.95), swd: mine(lanh, 'sword', 1, 0.24, 1.2), swK: mine(vua, 'sword', 1, 0.24, 1.2), scep: mine(vua, 'sceptre', 1, 0.2, 1.0), scr: mine(vang, 'scroll', 1, 0.36, 0.47),
  sp1: mine(linh, 'spear', 0, 0.2, 2.1), sp1r: mine(linh, 'spear', 1, 0.2, 2.1), sp2: mine(linh2, 'spear', 1, 0.2, 2.1),
};
// the disputed map, held by nobody in particular: one whole sheet and its two halves
for (const [k, kind, w] of [['mapw', 'mapwhole', 1.2], ['mpL', 'mapL', 0.64], ['mpR', 'mapR', 0.64]]) { const m = mine(hau, kind, 0, w, 0.72); m.parent.remove(m); E.scene.add(m); m.rotation.set(0, 0, 0); P[k] = m; }
const age = plane(1.25, 0.86, std({ map: signTexture([['18', 330, 0.36, '#FFF6DC'], ['TUỔI', 190, 0.78, '#F2BE3A']], { w: 1024, h: 704, bg: '#A8322C', fg: '#FFF6DC', border: '#F2BE3A' }) }), 0, 0, 0); age.visible = false; E.scene.add(age); props.push(age);
const tuoi = (s, x, y, z) => { age.visible = s > 0; age.scale.setScalar(Math.max(0.01, s)); age.position.set(x, y, z); };
const day = (name, preset = 'day') => { W.show(name); applyPreset(0, preset, preset); sky.at = [80, 92, -300]; sky.size = 26; };
const cat = (o = {}) => { day('cat', 'evening'); W.cat.set(o); fitShadow(0, 1.8, 0, 7); };
const hall = (o = {}) => { day('hall', 'court'); W.hall.set(o); fitShadow(0, 1, -1, 7, ROOM_SUN); };
const xa = (o = {}) => { day('xa', 'beam'); W.xa.set(o); fitShadow(0, 1.4, 0, 5, ROOM_SUN); };
const ho = (o = {}) => { day('ho', 'pit'); W.ho.set(o); fitShadow(0, 1, -0.5, 6, ROOM_SUN); };
const hoc = (o = {}) => { day('hoc', 'stone'); W.hoc.set(o); fitShadow(0, 1, 0, 6, ROOM_SUN); };
const pho = (o = {}) => { day('pho'); W.pho.set(o); fitShadow(0, 1.5, -1, 6); };
const dong = (o = {}) => { day('dong'); W.dong.set(o); fitShadow(0, 1.3, -1, 6); };
const stage = (o = {}) => { day('stage'); W.stage.set(o); fitShadow(0, 1.5, 0, 6); };
const shout = (t, a) => 4 * Math.sin((t - a) * 22) * Math.exp(-(t - a) * 5) * (t > a);
const shake = (t, a, amp = 0.05) => t > a ? amp * Math.sin((t - a) * 60) * Math.exp(-(t - a) * 9) : 0;
const drop = (t, a, hi, lo, d = 0.2) => { const k = clamp01((t - a) / d); return k < 1 ? lerp(hi, lo, k * k) : lo + 0.09 * Math.abs(Math.sin((t - a - d) * 16)) * Math.exp(-(t - a - d) * 9); };
const no = (t, i = 0) => 7 * Math.sin(t * 9 + i);          // a head shaken "no"
const X = (o = {}) => ({ armL: 70, elbowL: 88, armR: 70, elbowR: 88, ...o });

const hoDust = (t, a = 0.45) => W.dust.set({ c: [0, 2.2, -1.2], box: [3.6, 3, 1.6], amount: a, size: 0.8, color: '#D8D08A' }, t);
const xaDust = (t, a) => W.dust.set({ c: [0, 0.6, 0.7], box: [3, 1.6, 0.6], amount: a, size: 0.7, color: '#E9C38C' }, t);
const hocDust = (t) => W.dust.set({ c: [0, -0.6, 0.4], box: [4, 1.6, 1.4], amount: 0.4, size: 1, color: '#D8DCE4' }, t);
const fgFlag = (t) => {};
// a body in the air, spinning about its middle
const spin = (p, x, y, z, deg) => { const a = E.d2r(deg), c = 0.8; p.root.rotation.z = a; p.root.position.set(x + c * Math.sin(a), y + c - c * Math.cos(a), z); };
const fly = (p, x, y, z, deg, i, t, expr = 'awe') => { put(p, x, y, z, { expr, armL: 130 + 20 * Math.sin(t * 17 + i * 2), elbowL: 22, armR: 130 - 20 * Math.sin(t * 17 + i * 2), elbowR: 22 }); spin(p, x, y, z, deg); };
const falling = (L, lt) => L.forEach(([p, x, y, z, r, v], i) => fly(p, x, y + 0.25 - v * (0.55 * lt + 0.55 * lt * lt), z, r + 34 * lt * (i % 2 ? 1 : -1), i, lt));
const catSit = (t, pose) => put(vua, 2.28, F2 + 0.5, 0.35, pose);
const meeting = (t, more = 0) => { catSit(t, { expr: 'content', armL: 60, elbowL: 100, armR: 60, elbowR: 100 }); const y = F2 + 0.02, J = (i) => y + 0.03 * Math.abs(Math.sin(t * 5 + i)); put(tong, -0.85, J(0), 0.45, { expr: 'stern', exprTalk: 'talk', talk: true, armR: 95 + 14 * Math.sin(t * 8), elbowR: 35, armL: 62, elbowL: 92 }); put(lanh, 0.55, J(1), 0.45, { expr: 'stern', exprTalk: 'talk', talk: true, armL: 95 - 14 * Math.sin(t * 8), elbowL: 35, armR: 70, elbowR: 88 });
  put(xanh, -2.2, J(2), 0.2, { expr: 'worried', ...X() }); put(tim, -1.55, J(3), -0.25, { expr: 'content', armL: 30, elbowL: 40, armR: 30, elbowR: 40 }); put(nau, -0.15, J(4), -0.3, { expr: 'worried', armL: 60, elbowL: 100, armR: 60, elbowR: 100 }); put(lam, 1.3, J(5), -0.2, { expr: 'smug', armL: 30, elbowL: 40, armR: 30, elbowR: 40 });
  if (more) { put(xam, -2.45, J(6), 0.62, { expr: 'worried', armL: 26, elbowL: 60, armR: 26, elbowR: 60 }); put(vang, 1.45, J(7), 0.7, { expr: 'worried', armL: 26, elbowL: 60, armR: 26, elbowR: 60 }); put(hau, -0.15, J(8), 0.75, { expr: 'sick', armL: 26, elbowL: 60, armR: 26, elbowR: 60 }); put(linh, -1.6, J(9), 0.8, { expr: 'stern', armL: 26, elbowL: 60, armR: 26, elbowR: 60 }); } };
// little people inside the cutaway diagram
const onDia = (t, o) => { const y = 3.23, z = -0.72; if (o.seat) put(hau, 0, y + 0.1, z + 0.32, { expr: 'content', armL: 60, elbowL: 100, armR: 60, elbowR: 100, tilt: 4 * Math.sin(t * 3) }); put(xanh, -1.18, y, z + 0.1, { expr: o.l, armL: 30, elbowL: 40, armR: 60, elbowR: 95 }); put(tim, 1.18, y, z + 0.1, { expr: o.r, armL: 60, elbowL: 100, armR: 30, elbowR: 40 }); };
// two muddy men, still at it
const quarrel = (t, k, z) => { const a = Math.sin(t * 9), b = Math.sin(t * 9 + 2.2); put(tongM, -0.72, -0.12 + 0.03 * Math.abs(a) * k, z, { expr: 'stern', exprTalk: 'talk', talk: k > 0, armR: k ? 92 + 12 * a : 30, elbowR: k ? 24 : 40, armL: 70, elbowL: 88, roll: k * (5 + 3 * a), tilt: 3 * b }); put(lanhM, 0.72, -0.12 + 0.03 * Math.abs(b) * k, z, { expr: 'stern', exprTalk: 'talk', talk: k > 0, armL: k ? 92 + 12 * b : 30, elbowL: k ? 24 : 40, armR: 70, elbowR: 88, roll: k * (-5 + 3 * b), tilt: 3 * a }); };

export const shots = [
// ---------- 1. the absurd picture ----------
shot('S1a CAT everyone comes down', (t, lt, dur) => {
  cat({ f1: 1, f2: 1, fallT: lt * 0.5 + 0.12, year: [0, 5.55, 0.2], hat: [-0.4 + lt * 0.1, 3.4 - lt * 1.2, lt * 3] });
  falling([[xanh, -1.7, 2.5, 0.35, -70, 1.1], [tim, 0.95, 3.0, 0.2, 120, 0.9], [nau, -0.55, 1.2, 0.5, 165, 1.0], [lam, 1.75, 0.95, 0.3, -140, 1.0], [vang, 0.2, 3.9, 0.1, 35, 0.8], [xam, -2.0, 0.55, 0.3, 80, 1.2]], lt);
  catSit(lt, { expr: 'awe', armL: 60, elbowL: 100, armR: 60, elbowR: 100 });
  camMove([0, 1.9, 9.1], [0, 1.6, 8.2], [0, 2.05, 0], [0, 1.75, 0], 52, 52, ease(lt / dur));
}, { shift: 0.06, fg: [['torch', -0.9, 0.62, 2.4, 0.5]] }),
shot('S1b PIT splash', (t, lt, dur) => {
  ho({ splash: { x: 0.1, z: 0.2, t: lt - 0.12 }, pit: [0, 3.05, -2.6], t: lt, hatsAt: [null, [-1.5, 0.9], null, [1.6, 0.4]] }); hoDust(t);
  put(tim, 0.1, lt < 0.12 ? 2.4 - lt * 20 : -0.55 + 0.05 * Math.sin(t * 9), 0.05, { expr: 'awe', armL: 150 + 18 * Math.sin(t * 13), elbowL: 20, armR: 150 - 18 * Math.sin(t * 13), elbowR: 20 }); put(xanhM, -1.35, -0.62, -1.0, { expr: 'worried', armL: 140, elbowL: 30, armR: 60, elbowR: 100 }); put(nau, 1.45, -0.5, -1.3, { expr: 'awe', armL: 60, elbowL: 100, armR: 145, elbowR: 25 });
  camMove([0, 1.9, 5.0], [0, 1.7, 4.5], [0, 1.15, -0.5], [0, 1.1, -0.5], 52, 52, ease(lt / dur));
}, { shift: 0.05 }),
shot('S1c COUNT circlet floats', (t, lt, dur) => {
  const k = drop(lt, 0.0, 2.3, 0.0, 0.34); ho({ hatsAt: [[0, 0.7, k, (1 - Math.min(1, lt / 0.34)) * 2]], splash: { x: 0, z: 0.7, t: (lt - 0.34) * 1.1 }, t: lt }); hoDust(t);
  camMove([0, 1.25, 3.3], [0, 1.0, 2.7], [0, 0.5, 0.4], [0, 0.42, 0.5], 52, 52, ease(lt / dur));
}, { shift: 0.12 }),
shot('S1d CAT rise from the pit to the meeting', (t, lt, dur) => {
  cat({ pit: -0.75 }); meeting(t); const k = easeIO(clamp01((lt - 0.25) / (dur - 0.7)));
  camMove([0, -0.6, 5.0], [0, 3.8, 5.6], [0, -0.65, 0], [0, 3.65, 0], 52, 52, k);
}, { shift: 0.07 }),
// ---------- 2. where ----------
shot('S2a ERFURT street', (t, lt, dur, q) => {
  const a = q('Erfurt') - 0.06; pho({ name: lt + 0 > -1 ? [0, 0, -50] : null }); const y = drop(t, a, 5.4, 3.05, 0.2); W.pho.set({ name: [0, y, -1.5] });
  put(hau, -1.35 + lt * 0.35, 0.02 + 0.03 * Math.abs(Math.sin(t * 9)), -0.1, { expr: 'content', walk: t * 1.6, armL: 40, elbowL: 100, armR: 60, elbowR: 95 }); put(vang, 0.15, 0.02, -0.7, { expr: 'talk', talk: true, armL: 70, elbowL: 88, armR: 80 + 20 * Math.sin(t * 7), elbowR: 60 }); put(xam, 1.2, 0.02, -0.4, { expr: 'happy', ...X() });
  camMove([-0.4, 1.7, 6.9], [0.3, 1.7, 6.0], [0, 1.95, -1], [0, 1.95, -1], 53, 53, ease(lt / dur));
}, { shift: 0.05, inFrames: 8, fg: [['dan', 0.05, 0.86, 3, 0.6]] }),
shot('S2b MAP Germany', (t, lt, dur) => {
  stage({ map: [0, 2.75, -0.7, pop(lt, -0.1, 0.2) || 0.01], pin: 1.6 * (1 - clamp01((lt - 0.1) / 0.16)) ** 2 }); put(hau, -1.45, 0.02, 0.9, { expr: 'happy', armL: 30, elbowL: 20, armR: 120, elbowR: 15 });
  camMove([0, 2.2, 6.9], [0, 2.4, 6.1], [0, 2.25, 0], [0, 2.35, 0], 52, 52, ease(lt / dur));
}, { shift: 0.07 }),
// ---------- 3. the quarrel ----------
shot('S3a FIELD tug of the map', (t, lt, dur) => {
  dong(); const s = 0.13 * Math.sin(t * 6.5), bob = (p) => 0.02 + 0.03 * Math.abs(Math.sin(t * 6.5 + p));
  put(tong, -1.12 + s, bob(0), 0.1, { expr: 'stern', armR: 78, elbowR: 14, armL: 60, elbowL: 95, roll: -9 }); put(lanh, 1.12 + s, bob(1), 0.1, { expr: 'stern', armL: 78, elbowL: 14, armR: 60, elbowR: 95, roll: 9 });
  P.mapw.visible = true; P.mapw.position.set(s, 1.02, 0.28); P.mapw.rotation.z = 0.06 * Math.sin(t * 6.5);
  camMove([0, 1.6, 6.4], [0, 1.6, 5.4], [0, 1.7, -0.4], [0, 1.6, -0.2], 52, 52, ease(lt / dur));
}, { shift: 0.05, fg: [['dan', 0.05, 0.86, 3, 0.6]] }),
shot('S3b ARCHBISHOP', (t, lt, dur) => {
  dong(); put(tong, 0, 0.02, 0.5, { expr: 'smugTalk', talk: true, armL: 62, elbowL: 92, armR: 110 + 12 * Math.sin(t * 9), elbowR: 40, roll: 3 * Math.sin(t * 5) }); hold(P.croz, 62, 92, 0, 0.0); put(xam, -1.35, 0.02, -0.7, { expr: 'stern', ...X() }); put(linh, 1.4, 0.02, -0.9, { expr: 'stern', armL: 40, elbowL: 90, armR: 62, elbowR: 92 });
  camMove([-0.5, 1.5, 3.9], [-0.25, 1.55, 3.5], [0, 1.45, 0], [0, 1.45, 0], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
shot('S3c LANDGRAVE', (t, lt, dur) => {
  dong(); put(lanh, 0, 0.02, 0.5, { expr: 'stern', exprTalk: 'talk', talk: true, armR: 95, elbowR: 62, ...{ armL: 70, elbowL: 88 }, roll: -3 + 3 * Math.sin(t * 6) }); hold(P.swd, 95, 62, 1, 0.12); put(linh2, -1.4, 0.02, -0.8, { expr: 'stern', armL: 62, elbowL: 92, armR: 40, elbowR: 90 }); put(nau, 1.35, 0.02, -0.7, { expr: 'smug', ...X() });
  camMove([0.5, 1.45, 4.0], [0.25, 1.5, 3.6], [0, 1.45, 0], [0, 1.45, 0], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
shot('S3d FIELD the map tears', (t, lt, dur, q) => {
  const a = q('mãi'), k = clamp01((t - a) / 0.12); dong(); const back = 0.42 * ease(k);
  put(tong, -0.98 - back, 0.02 + 0.12 * Math.sin(Math.PI * k), 0.1, { expr: k > 0 ? 'awe' : 'stern', armR: 80, elbowR: 12, armL: 62, elbowL: 95, roll: -8 - 13 * k * Math.exp(-(t - a) * 2) }); put(lanh, 0.98 + back, 0.02 + 0.12 * Math.sin(Math.PI * k), 0.1, { expr: k > 0 ? 'awe' : 'stern', armL: 80, elbowL: 12, armR: 62, elbowR: 95, roll: 8 + 13 * k * Math.exp(-(t - a) * 2) });
  if (k <= 0) { P.mapw.visible = true; P.mapw.position.set(0, 1.02, 0.28); } else { P.mpL.visible = P.mpR.visible = true; P.mpL.position.set(-0.3 - back, 1.02, 0.28); P.mpR.position.set(0.3 + back, 1.02, 0.28); P.mpL.rotation.z = 0.25 * k + 0.08 * Math.sin(t * 8); P.mpR.rotation.z = -0.25 * k - 0.08 * Math.sin(t * 8); }
  camMove([0, 1.5, 4.9], [0, 1.5, 4.6], [0, 1.5, 0], [0, 1.5, 0], 52, 52, ease(lt / dur));
}, { shift: 0.05, fg: [['dan', -0.05, 0.86, 3, 0.62]] }),
// ---------- 4. the king ----------
shot('S4a KING 18', (t, lt, dur, q) => {
  const a = q('mười tám') - 0.05; pho(); const s = pop(t, a, 0.2); tuoi(s, 1.12, 2.5, 0.3); put(vua, -0.1, 0.02, 0.5, { expr: 'smug', armL: 70, elbowL: 88, armR: 70, elbowR: 88, tilt: 4 * Math.sin(t * 2.4) }); put(linh, -1.45, 0.02, -0.9, { expr: 'stern', armL: 62, elbowL: 92, armR: 30, elbowR: 60 }); hold(P.sp1, 62, 92, 0, 0.2); put(linh2, 1.45, 0.02, -0.9, { expr: 'stern', armR: 62, elbowR: 92, armL: 30, elbowL: 60 }); hold(P.sp2, 62, 92, 1, 0.2);
  camMove([0, 1.2, 4.7], [0, 1.35, 4.1], [0, 1.6, 0], [0, 1.6, 0], 52, 52, ease(lt / dur));
}, { shift: 0.04, inFrames: 6 }),
shot('S4b ARMY marching', (t, lt, dur) => {
  dong({ army: true }); const m = [linh, linh2], w = lt * 1.1; put(vua, -0.35 + w * 0.5, 0.05 + 0.05 * Math.abs(Math.sin(t * 8)), 0.6, { expr: 'stern', walk: t * 1.5, armR: 118, elbowR: 10, armL: 40, elbowL: 90 }); hold(P.swK, 118, 10, 1, 0.12);
  put(linh, -1.35 + w * 0.5, 0.05 + 0.05 * Math.abs(Math.sin(t * 8 + 1)), -0.2, { expr: 'stern', walk: t * 1.5, armR: 62, elbowR: 92, armL: 30, elbowL: 60 }); hold(P.sp1r, 62, 92, 1, 0.2); put(linh2, 0.75 + w * 0.5, 0.05 + 0.05 * Math.abs(Math.sin(t * 8 + 2)), -0.5, { expr: 'stern', walk: t * 1.5, armR: 62, elbowR: 92, armL: 30, elbowL: 60 }); hold(P.sp2, 62, 92, 1, 0.2);
  fgFlag(t); camMove([-0.7, 1.5, 6.4], [0.3, 1.5, 6.2], [-0.2, 1.75, 0], [0.4, 1.75, 0], 52, 52, lt / dur);
}, { shift: 0.05, fg: [['linh', 0.05, 0.85, 3, 0.62]] }),
shot('S4c KING steps in between', (t, lt, dur) => {
  pho(); const k = ease(clamp01(lt / 0.3)); put(tong, -1.12 - 0.08 * k, 0.02, 0.0, { expr: k > 0.7 ? 'worried' : 'stern', talk: k < 0.7, armR: 80, elbowR: 30, armL: 62, elbowL: 92 }); put(lanh, 1.12 + 0.08 * k, 0.02, 0.0, { expr: k > 0.7 ? 'worried' : 'stern', talk: k < 0.7, armL: 80, elbowL: 30, armR: 62, elbowR: 92 });
  put(vua, 0, 0.02 + 1.5 * (1 - k), 0.5, { expr: 'stern', armL: 88, elbowL: 4, armR: 88, elbowR: 4 });
  camMove([0, 1.55, 5.4], [0, 1.55, 4.9], [0, 1.6, 0], [0, 1.6, 0], 52, 52, ease(lt / dur));
}, { shift: 0.04, fg: [['dan', 0.05, 0.85, 3, 0.6]] }),
shot('S4d HALL the king slams the table', (t, lt, dur, q) => {
  hall(); const a = q('đây') - 0.02, u = t - a, up = u < 0 ? clamp01(lt / 0.2) : 1 - clamp01(u / 0.07); put(vua, 0, 0.36, -1.95, { expr: 'talk', talk: true, armL: 60 + 90 * up, elbowL: 50 - 30 * up, armR: 60 + 90 * up, elbowR: 50 - 30 * up, roll: 0 }); put(tong, -1.6, 0.02, -0.3, { expr: 'worried', armL: 60, elbowL: 95, armR: 60, elbowR: 95 }); put(lanh, 1.6, 0.02, -0.3, { expr: 'worried', armL: 60, elbowL: 95, armR: 60, elbowR: 95 });
  const s = shake(t, a, 0.05); camMove([0, 1.75 + s, 5.2], [0, 1.75 + s, 4.6], [0, 1.75 + s, -1], [0, 1.7 + s, -1], 52, 52, ease(lt / dur));
}, { shift: 0.04, fg: [['dan', -0.04, 0.87, 3, 0.6]] }),
shot('S4e KING close', (t, lt, dur) => {
  hall({ table: false }); put(vua, 0, 0.36, -1.8, { expr: 'stern', exprTalk: 'talk', talk: true, armR: 118 + shout(t, t - lt) * 2, elbowR: 30, armL: 70, elbowL: 88, roll: 3 * Math.sin(t * 8) }); hold(P.scep, 118, 30, 1, 0.1);
  camMove([0.3, 1.75, 1.8], [0.1, 1.75, 1.35], [0, 1.72, -1.8], [0, 1.72, -1.8], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
// ---------- 5. too many people, rotten beams ----------
shot('S5a STREET they all come', (t, lt, dur) => {
  pho(); const L = [[xanh, -2.5, 0.4], [tim, -1.55, -0.2], [lam, -0.7, 0.5], [nau, 0.1, -0.25], [vang, 0.95, 0.35], [xam, 1.75, -0.3], [hau, -3.3, 0.1]]; L.forEach(([p, x, z], i) => put(p, x + lt * 0.85, 0.02 + 0.05 * Math.abs(Math.sin(t * 8.5 + i * 1.3)), z, { expr: ['happy', 'smug', 'content', 'happy', 'smugTalk', 'stern', 'worried'][i], walk: t * 1.6 + i, armL: 34 + 10 * Math.sin(t * 8 + i), elbowL: 40, armR: i === 4 ? 120 : 50, elbowR: i === 4 ? 20 : 60 }));
  hold(P.scr, 120, 20, 1, 0.06); camMove([-0.8, 1.6, 6.3], [0.8, 1.6, 5.9], [-0.5, 1.75, 0], [0.7, 1.75, 0], 52, 52, lt / dur);
}, { shift: 0.05, fg: [['dan', 0.06, 0.86, 3, 0.6]] }),
shot('S5b HALL fills up', (t, lt, dur) => {
  hall({ table: false }); const inn = (i) => 1 - ease(clamp01((lt - i * 0.09) / 0.22)); put(vua, 0, 0.36, -2.0, { expr: 'content', ...X() });
  [[tong, -1.05, -1.0], [lanh, 1.05, -1.0], [xanh, -1.95, -0.5], [tim, 1.95, -0.5], [nau, -0.55, -0.1], [vang, 0.6, -0.1], [xam, -1.5, 0.35], [lam, 1.5, 0.35]].forEach(([p, x, z], i) => put(p, x + Math.sign(x) * 3 * inn(i), 0.02 + 0.03 * Math.abs(Math.sin(t * 5 + i)), z, { expr: ['stern', 'stern', 'worried', 'content', 'worried', 'talk', 'sick', 'worried'][i], talk: i === 5, armL: 26, elbowL: 60, armR: 26, elbowR: 60, tilt: 5 * Math.sin(t * 3 + i) }));
  camMove([0, 1.9, 5.2], [0, 1.9, 5.7], [0, 1.7, -0.6], [0, 1.7, -0.6], 52, 52, ease(lt / dur));
}, { shift: 0.04, fg: [['dan', 0.05, 0.86, 3, 0.62]] }),
shot('S5c CAT crowded', (t, lt, dur) => {
  cat(); meeting(t, 1); camMove([0.6, 3.2, 7.9], [0, 3.2, 7.0], [0, 3.1, 0], [0, 3.1, 0], 52, 52, ease(lt / dur));
}, { shift: 0.02 }),
shot('S5d BEAMS under their feet', (t, lt, dur) => {
  xa({ bend: 0.05 + 0.045 * lt / dur + 0.008 * Math.sin(t * 13), jig: t }); xaDust(t, 0.45); camMove([-0.5, 1.5, 6.6], [0.2, 1.4, 5.5], [0, 1.75, 0], [0, 1.6, 0], 52, 52, ease(lt / dur));
}, { shift: 0.05 }),
shot('S5e ROT', (t, lt, dur) => {
  xa({ bend: 0.1, jig: t, ratAt: [0.55 + 0.05 * Math.sin(t * 5), 0.45, 0.8, 1] }); xaDust(t, 0.5); camMove([0.15, 0.95, 3.2], [0, 1.0, 2.6], [0, 1.0, 0.4], [0, 1.0, 0.4], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
// ---------- 6. down ----------
shot('S6a HALL crack, then the floor goes', (t, lt, dur, q) => {
  const a = q('Cả sàn') + 0.12, d = t - a; hall({ table: false, crackK: ease(clamp01(lt / 0.1)), dropT: d }); W.dust.set({ c: [0, 0.3, -0.6], box: [5, 1.4, 2.4], amount: d > 0 ? 0.6 : 0.2, size: 1.1, color: '#E9C38C' }, t); put(vua, 0, 0.36, -2.75, { expr: 'awe', armL: 60, elbowL: 100, armR: 60, elbowR: 100 }); if (d > 0) vua.root.visible = false;
  [[tong, -1.1, -0.9], [lanh, 1.1, -0.9], [xanh, -1.95, -0.4], [tim, 1.95, -0.4], [nau, -0.5, 0.0], [vang, 0.55, 0.0]].forEach(([p, x, z], i) => { const f = Math.max(0, d - 0.03 - Math.abs(x) * 0.09), e = d > 0; put(p, x, 0.02 - 0.5 * 9.5 * f * f, z, { expr: e ? 'awe' : 'worried', armL: e ? 145 + 14 * Math.sin(t * 22 + i) : 24, elbowL: 20, armR: e ? 145 - 14 * Math.sin(t * 22 + i) : 24, elbowR: 20, tilt: e ? 0 : (x < 0 ? 9 : -9) }); });
  const s = shake(t, t - lt, 0.03) + shake(t, a, 0.09); camMove([0, 1.8 + s, 5.2], [0, 1.9 + s, 4.8], [0, 1.5 + s, -0.4], [0, 1.0 + s, -0.4], 52, 52, d > 0 ? ease(clamp01(d / 0.7)) : 0);
}, { shift: 0.05 }),
shot('S6b CAT through the floor below', (t, lt, dur) => {
  cat({ f2: 1, f1: clamp01((lt - 0.28) / 0.1), fallT: lt + 0.25 }); const y = (y0, v) => y0 - 1.2 * lt - 2.6 * lt * lt * v;
  [[xanh, -1.6, 2.9, 0.4, -50, 1.0], [tim, 1.0, 3.2, 0.2, 100, 0.95], [nau, -0.5, 2.2, 0.5, 150, 1.05], [lam, 1.7, 2.3, 0.3, -120, 1.0], [lanh, 0.25, 3.5, 0.1, 20, 0.9], [tong, -1.0, 3.8, 0.0, -20, 0.9]].forEach(([p, x, y0, z, r, v], i) => fly(p, x, Math.max(-1.75, y(y0, v)), z, r + lt * 90 * (i % 2 ? 1 : -1), i, t)); catSit(t, { expr: 'awe', armL: 60, elbowL: 100, armR: 60, elbowR: 100 });
  const s = shake(t, t - lt + 0.3, 0.07); camMove([0, 3.0 + s, 6.6], [0, -0.1 + s, 6.2], [0, 2.8 + s, 0], [0, 0.35 + s, 0], 52, 52, easeIO(clamp01(lt / dur)));
}, { shift: 0.04 }),
shot('S6c CAT not the ground', (t, lt, dur, q) => {
  const a = q('không phải') - 0.02; cat({ f1: 1, f2: 1, earthS: -0.05, cross: t > a }); [[nau, -1.0, 1.45, 0.4, 170, 1], [tim, 1.05, 1.5, 0.3, 195, 1]].forEach(([p, x, y, z, r], i) => fly(p, x, y + 0.1 * Math.sin(t * 3 + i), z, r + 5 * Math.sin(t * 4 + i), i, t, 'worried')); const s = shake(t, a, 0.05);
  camMove([0, 0.6 + s, 5.2], [0, 0.35 + s, 4.6], [0, 0.35 + s, 0], [0, 0.15 + s, 0], 52, 52, ease(lt / dur));
}, { shift: 0.05 }),
shot('S6d PIT', (t, lt, dur, q) => {
  const a = q('hố phân') - 0.05; ho({ splash: { x: 0, z: 0, t: t - a }, pit: [0, drop(t, a, 5.4, 2.75, 0.18), -1.7], t: lt, hatsAt: [null, [-1.7, 0.9], null, null] }); hoDust(t); [[nau, -1.35, -0.7], [tim, 0.05, -0.1], [vang, 1.4, -0.8]].forEach(([p, x, z], i) => { const k = clamp01((lt - i * 0.08) / 0.3); put(p, x, lerp(1.6, -0.6, k * k) + (k >= 1 ? 0.03 * Math.sin(t * 7 + i) : 0), z, { expr: k < 1 ? 'awe' : ['sick', 'gag', 'sick'][i], armL: k < 1 ? 150 : 60, elbowL: k < 1 ? 20 : 100, armR: k < 1 ? 150 : 60, elbowR: k < 1 ? 20 : 100 }); });
  camMove([0, 1.75, 5.2], [0, 1.6, 4.4], [0, 1.45, -0.5], [0, 1.4, -0.5], 52, 52, ease(lt / dur));
}, { shift: 0.05 }),
// ---------- 7. what the chronicle says ----------
shot('S7a CHRONICLE', (t, lt, dur) => {
  stage({ book: [0, 2.45, -0.4, 1, 0.015 * Math.sin(t * 2)] }); camMove([0, 2.4, 5.6], [0, 2.4, 4.9], [0, 2.3, 0], [0, 2.35, 0], 52, 52, ease(lt / dur));
}, { shift: 0.05, inFrames: 8 }),
shot('S7b RESCUE by rope', (t, lt, dur) => {
  const y = -0.35 + 0.85 * ease(clamp01(lt / dur)) + 0.03 * Math.sin(t * 9); ho({ ropeAt: [0.1, y + 0.98, 0.02], lad: true, t: lt, hatsAt: [null, [-1.6, 0.9], [1.3, 1.5]] }); hoDust(t); put(xanhM, 0.1, y, 0.05, { expr: 'worried', armL: 162, elbowL: 10, armR: 162, elbowR: 10, roll: 4 * Math.sin(t * 5) });
  put(hau, -1.5, 0.12, -1.3, { expr: 'worried', armR: 100 + 12 * Math.sin(t * 6), elbowR: 30, armL: 62, elbowL: 92, roll: -7 }); put(linh, 1.7, 1.55, -1.15, { expr: 'stern', armL: 95, elbowL: 20, armR: 150, elbowR: 20 });
  camMove([-0.4, 1.7, 5.1], [0.1, 1.8, 4.6], [0, 1.4, -0.4], [0, 1.65, -0.4], 52, 52, ease(lt / dur));
}, { shift: 0.05 }),
shot('S7c QUIET pit', (t, lt, dur) => {
  ho({ t: lt * 0.7 }); hoDust(t, 0.35); camMove([0, 2.3, 5.8], [0, 1.9, 5.0], [0, 1.1, -0.4], [0, 0.95, -0.4], 52, 52, lt / dur);
}, { shift: 0.07, inFrames: 8 }),
shot('S7d ABOUT 60', (t, lt, dur, q) => {
  const a = q('sáu mươi') - 0.05; stage({ book: [0, 1.75, -0.7, 0.86], count: [0, 3.55, -0.2, pop(t, a, 0.2) || 0.001] }); camMove([0, 2.5, 6.4], [0, 2.5, 5.7], [0, 2.45, 0], [0, 2.45, 0], 52, 52, ease(lt / dur));
}, { shift: 0.05, inFrames: 6 }),
// ---------- 8. the king in the window ----------
shot('S8a CAT there he is', (t, lt, dur) => {
  cat({ f1: 1, f2: 1 }); catSit(t, { expr: 'worried', armL: 24, elbowL: 40, armR: 24, elbowR: 40 }); camMove([0, 2.3, 8.6], [1.6, 4.0, 4.9], [0, 2.3, 0], [1.75, 3.95, 0], 52, 52, easeIO(clamp01((lt - 0.15) / (dur - 0.25))));
}, { shift: 0.03, inFrames: 6 }),
shot('S8b KING in the stone niche', (t, lt, dur) => {
  hoc(); put(vua, 0, 0.52, -0.62, { expr: 'content', armL: 60, elbowL: 100, armR: 60, elbowR: 100, tilt: 5 * Math.sin(t * 2.2) }); const s = 0; put(hau, 1.55, 0.05, 0.3, { expr: 'content', armL: 88, elbowL: 40, armR: 30, elbowR: 40 }); put(linh, -1.55, 0.05, 0.3, { expr: 'stern', armL: 62, elbowL: 92, armR: 30, elbowR: 40 }); hold(P.sp1, 62, 92, 0, 0.2);
  camMove([-0.4, 1.8, 4.9], [0.1, 1.8, 4.2], [0, 1.85, -0.5], [0, 1.85, -0.5], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
shot('S8c KING no floor', (t, lt, dur, q) => {
  const a = q('mà tường'); hoc({ hole: true }); hocDust(t); put(vua, 0, 0.52, -0.62, { expr: t < a ? 'awe' : 'worried', armL: t < a ? 36 : 88, elbowL: t < a ? 172 : 8, armR: t < a ? 36 : 88, elbowR: t < a ? 172 : 8, tilt: 8 * Math.sin(t * 3) }); const s = shake(t, t - lt, 0.06);
  camMove([0, 2.4 + s, 5.2], [0, 2.7 + s, 7.4], [0, 1.4 + s, -0.6], [0, 0.55 + s, -0.6], 52, 52, ease(lt / dur));
}, { shift: 0.02 }),
shot('S8d KING ladder', (t, lt, dur, q) => {
  const L = lerp(-7, -4.3, ease(clamp01(lt / 0.35))); hoc({ hole: true, ladY: L }); hocDust(t); const k = clamp01((lt - 0.4) / (dur - 0.4)), hop = Math.floor(k * 5) / 5 + 0.2 * ease(k * 5 % 1); put(vuaX, lerp(0.05, 0.75, clamp01(k * 3)), lerp(0.52, -0.5, hop), lerp(-0.5, 0.18, clamp01(k * 3)), { expr: k > 0.01 ? 'worried' : 'happy', armL: 120 + 30 * Math.sin(t * 9), elbowL: 60, armR: 120 - 30 * Math.sin(t * 9), elbowR: 60, roll: 5 * Math.sin(t * 9) });
  camMove([0.9, 1.6, 5.2], [0.5, 1.2, 5.0], [0.3, 1.3, -0.4], [0.35, 0.8, -0.4], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
// ---------- 9. why was there a pit ----------
shot('S9a STAGE question', (t, lt, dur, q) => {
  const a = q('cái hố') - 0.05; stage({ dia: { level: 0.75, q: pop(t, a, 0.22), at: [0, 0.05, -0.5] } }); onDia(t, { l: 'worried', r: 'content' }); camMove([0, 2.7, 7.6], [0, 2.5, 6.7], [0, 2.75, 0], [0, 2.5, 0], 52, 52, ease(lt / dur));
}, { shift: 0.07, inFrames: 6 }),
shot('S9b STAGE the latrine is upstairs', (t, lt, dur) => {
  stage({ dia: { level: 0.75, at: [0, 0.05, -0.5] } }); onDia(t, { seat: true, l: 'content', r: 'gag' }); camMove([0.3, 4.2, 4.3], [0, 4.2, 3.7], [0, 4.15, -0.5], [0, 4.15, -0.5], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
shot('S9c STAGE straight down', (t, lt, dur) => {
  stage({ dia: { level: 0.85, arr: lt, drop: lt, at: [0, 0.05, -0.5] } }); onDia(t, { seat: true, l: 'content', r: 'gag' }); camMove([0, 3.8, 5.0], [0, 1.6, 5.2], [0, 3.6, -0.5], [0, 1.65, -0.5], 52, 52, easeIO(lt / dur));
}, { shift: 0.05 }),
shot('S9d STAGE it fills', (t, lt, dur) => {
  stage({ dia: { level: lerp(0.8, 1.42, ease(lt / dur)), drop: lt * 1.4, at: [0, 0.05, -0.5] } }); onDia(t, { l: 'content', r: 'content' }); camMove([0, 1.5, 4.7], [0, 1.6, 4.3], [0, 1.35, -0.5], [0, 1.4, -0.5], 52, 52, ease(lt / dur));
}, { shift: 0.05 }),
shot('S9e BEAMS rot', (t, lt, dur) => {
  xa({ bend: 0.02 + 0.06 * lt / dur, jig: t * 0.3, mushK: 0.35 + 1.0 * ease(lt / dur), ratAt: [-0.7 + lt * 0.5, 0.42, 0.9, -1] }); xaDust(t, 0.3); camMove([0, 1.1, 4.4], [0, 1.1, 3.7], [0, 1.2, 0], [0, 1.15, 0], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
shot('S9f HALL nobody looks down', (t, lt, dur, q) => {
  hall({ ratAt: [0.1, 0.2, 0.75, Math.sin(t * 2.4) > 0 ? 1 : -1], crackK: 0.28 }); put(vua, 0, 0.36, -1.95, { expr: 'smug', ...X() }); put(tong, -1.45, 0.02, -0.2, { expr: 'smugTalk', talk: true, armR: 100 + 14 * Math.sin(t * 7), elbowR: 40, armL: 62, elbowL: 92, tilt: -6 }); put(lanh, 1.45, 0.02, -0.2, { expr: 'stern', exprTalk: 'talk', talk: true, armL: 100 - 14 * Math.sin(t * 7), elbowL: 40, ...{ armR: 70, elbowR: 88 }, tilt: 6 });
  camMove([0, 1.8, 5.6], [0, 1.35, 4.6], [0, 1.75, -0.6], [0, 1.45, -0.2], 52, 52, ease(lt / dur));
}, { shift: 0.05 }),
// ---------- 10. who walked away ----------
shot('S10a KING leaves', (t, lt, dur) => {
  pho(); put(vuaX, -0.9 + lt * 1.15, 0.02 + 0.07 * Math.abs(Math.sin(t * 13)), 0.7, { expr: 'worried', walk: t * 2.6, armL: 60 + 30 * Math.sin(t * 13), elbowL: 70, armR: 60 - 30 * Math.sin(t * 13), elbowR: 70, roll: 9 }); put(linh, -2.1 + lt * 1.0, 0.02 + 0.06 * Math.abs(Math.sin(t * 12 + 1)), -0.1, { expr: 'worried', walk: t * 2.4, armR: 62, elbowR: 92, armL: 40, elbowL: 60, roll: 7 }); hold(P.sp1r, 62, 92, 1, 0.2); put(vang, 1.5, 0.02, -0.6, { expr: 'awe', armL: 60, elbowL: 100, armR: 60, elbowR: 100 });
  camMove([-0.6, 1.55, 5.4], [0.5, 1.55, 5.2], [-0.4, 1.65, 0], [0.45, 1.65, 0], 52, 52, lt / dur);
}, { shift: 0.04, inFrames: 6, fg: [['dan', 0.05, 0.86, 3, 0.6]] }),
shot('S10b PIT two shapes rise', (t, lt, dur) => {
  const k = ease(clamp01((lt - 0.35) / 0.6)); ho({ t: lt, hatsAt: [null, [-1.9, 1.2], [1.8, 1.4]], splash: { x: 0, z: 0.2, t: lt - 0.4 } }); hoDust(t); put(tongM, -0.75, lerp(-1.75, -0.18, k), 0.1, { expr: 'blink', armL: 20, elbowL: 20, armR: 20, elbowR: 20 }); put(lanhM, 0.75, lerp(-1.75, -0.18, k), 0.1, { expr: 'blink', armL: 20, elbowL: 20, armR: 20, elbowR: 20 });
  camMove([0, 1.6, 5.0], [0, 1.6, 4.5], [0, 1.3, -0.2], [0, 1.4, -0.2], 52, 52, ease(lt / dur));
}, { shift: 0.05 }),
shot('S10c PIT both alive', (t, lt, dur) => {
  ho({ t: lt, hatsAt: [] }); hoDust(t); put(tongM, -0.68, -0.12, 0.4, { expr: lt < 0.3 ? 'awe' : 'stern', armL: 60, elbowL: 100, armR: 60, elbowR: 100, tilt: -9 }); put(lanhM, 0.68, -0.12, 0.4, { expr: lt < 0.3 ? 'awe' : 'stern', armL: 60, elbowL: 100, armR: 60, elbowR: 100, tilt: 9 });
  camMove([0, 1.5, 3.7], [0, 1.5, 3.4], [0, 1.4, 0], [0, 1.4, 0], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
shot('S10d CAT the landgrave falls again', (t, lt, dur) => {
  cat({ f1: 1, f2: 1, fallT: lt * 0.8 }); const y = 3.9 - 1.0 * lt - 1.35 * lt * lt; fly(lanh, 0.0, Math.max(-1.5, y), 0.55, lt * 260, 0, t); fly(tim, -1.6, Math.max(-1.7, y - 0.6), 0.2, -lt * 160 + 30, 1, t); fly(nau, 1.45, Math.max(-1.7, y + 0.6), 0.2, lt * 140 - 60, 2, t);
  camMove([0, 3.9, 5.6], [0, 0.4, 5.4], [0, 3.6, 0], [0, 0.35, 0], 52, 52, easeIO(lt / dur));
}, { shift: 0.04 }),
shot('S10e PIT he pops out', (t, lt, dur) => {
  const k = clamp01(lt / 0.28), y = k < 1 ? lerp(-1.7, 0.55, ease(k)) : lerp(0.55, -0.1, clamp01((lt - 0.28) / 0.2) ** 2); ho({ t: lt, hatsAt: [null, [-1.6, 0.9]], splash: { x: 0, z: 0.2, t: lt } }); hoDust(t); put(lanhM, 0, y, 0.3, { expr: 'happy', armL: 150, elbowL: 15, armR: 150, elbowR: 15 });
  camMove([0, 1.5, 4.4], [0, 1.5, 4.0], [0, 1.4, 0], [0, 1.4, 0], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
shot('S10f PIT and they start again', (t, lt, dur, q) => {
  const a = q('cãi tiếp') - 0.05; ho({ t: lt, hatsAt: [null, null, [1.9, 1.4]] }); hoDust(t); quarrel(t, t > a ? 1 : 0, 0.3); camMove([0, 1.55, 4.9], [0, 1.5, 4.0], [0, 1.4, 0], [0, 1.4, 0], 52, 52, ease(lt / dur));
}, { shift: 0.04 }),
// ---------- 11. the payoff ----------
shot('S11a STAGE the handshake', (t, lt, dur, q) => {
  const a = q('dẹp') - 0.06; stage({ thu: [0, drop(t, a, 6.6, 3.45, 0.2), -0.5] }); const s = 0.05 * Math.sin(t * 8); put(tong, -0.78, 0.02, 0.4, { expr: 'happy', armR: 64 + s * 80, elbowR: 26, armL: 62, elbowL: 92 }); put(lanh, 0.78, 0.02, 0.4, { expr: 'happy', armL: 64 + s * 80, elbowL: 26, armR: 70, elbowR: 88 }); put(vua, 0, 0.35, -0.5, { expr: 'smug', ...X() });
  camMove([0, 2.0, 6.2], [0, 1.95, 5.3], [0, 2.05, 0], [0, 2.0, 0], 52, 52, ease(lt / dur));
}, { shift: 0.06, inFrames: 8 }),
shot('S11b HALL floor gone', (t, lt, dur) => {
  hall({ table: true, dropT: lt + 0.1 }); W.dust.set({ c: [0, 0.3, -0.6], box: [5, 1.4, 2.4], amount: 0.6, size: 1.1, color: '#E9C38C' }, t); const s = shake(t, t - lt, 0.09); camMove([0, 2.3 + s, 6.2], [0, 2.3 + s, 5.8], [0, 1.4 + s, -1], [0, 1.2 + s, -1], 52, 52, ease(lt / dur));
}, { shift: 0.02 }),
shot('S11c CAT everything gone', (t, lt, dur) => {
  cat({ f1: 1, f2: 1, fallT: lt + 0.2 }); catSit(t, { expr: 'worried', armL: 36, elbowL: 172, armR: 36, elbowR: 172 }); W.dust.set({ c: [0, 1.2, 0.5], box: [5, 3, 0.6], amount: 0.5, size: 1.2, color: '#D9C4A0' }, t); const s = shake(t, t - lt, 0.1); camMove([0, 1.9 + s, 9.4], [0, 1.9 + s, 9.0], [0, 2.0 + s, 0], [0, 2.0 + s, 0], 52, 52, ease(lt / dur));
}, { shift: 0.05 }),
shot('S11d PIT the feud stands', (t, lt, dur, q) => {
  ho({ t: lt, hatsAt: [null, [-1.9, 1.3], [1.9, 1.5]] }); hoDust(t); quarrel(t, 1, 0.3); camMove([0, 1.8, 6.0], [0, 1.5, 3.9], [0, 1.5, -0.2], [0, 1.42, 0], 52, 52, easeIO(clamp01(lt / (dur * 0.8))));
}, { shift: 0.05 }),
];
