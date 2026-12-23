// Every shot, in script order. setup(t, lt, dur, q): q('từ') is when that phrase is spoken.
import * as E from './engine.js';
import { shot as rawShot } from './timeline.js';
import * as THREE from 'three';
import { vua, linh1, linh2, linh3, xanh, luc, nau, ba, trai, khach1, khach2, mine, voi, voicai, ho, hoyeu } from './cast.js';
import { paw, cutter, sparkle, fg, life } from './sets.js';
const { put, camMove: rawCam, fitShadow, applyPreset, ease, easeIO, lerp, step, sky, ROOM_SUN, clamp01 } = E;
const W = E.world; W.life = life;
// foreground layer: [kind, x (-1..1 of the frame), top (0..1 from the top), distance, scale, turn], fixed in the world at o.at of the camera move
let cam = null; const camMove = (...a) => { cam = a; rawCam(...a); };
const TALL = { linh: 2.5, dan: 2.5, drum: 1.75, rack: 2.2, parasol: 3.3, torch: 2.2, flag: 4.2, guard: 3.1, reeds: 1, lantern: 0 };
const fore = (t, o) => { const [p0, p1, l0, l1, f0, f1, now] = cam, rows = o.fg.some((e) => e[0] === 'linh' || e[0] === 'dan'), u = o.at === 'follow' ? now : rows ? lerp(o.at ?? 0.6, now, 0.85) : o.at ?? 0.6, mix = (a, b) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), u), p = mix(p0, p1), f = mix(l0, l1).sub(p).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(r, f), T = Math.tan(E.d2r(lerp(f0, f1, u) / 2));
  fg(o.fg.map(([k, x, top, d, s = 1, ry = 0]) => { const v = p.clone().addScaledVector(f, d).addScaledVector(r, x * T * d * 9 / 16).addScaledVector(up, (1 - 2 * (top + (o.shift || 0))) * T * d), row = k === 'linh' || k === 'dan'; if (row) v.addScaledVector(up, 0.2 * T * d); return [k, v.x, v.y - TALL[k] * s * (row ? 0.5 : 1) + (row ? 0.035 * s * Math.abs(Math.sin(t * 6.2 + d)) : 0), v.z, s, ry - Math.atan2(f.x, -f.z)]; })); };
const shot = (name, fn, o = {}) => rawShot(name, (t, lt, dur, q) => { fn(t, lt, dur, q); if (o.fg) fore(t, o); }, o);
const hold = (m, arm, elbow, side, g, extra = 0) => { const a = (side ? 1 : -1) * E.d2r(arm + elbow); m.visible = true; m.rotation.z = -a + E.d2r(extra); m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
const pop = (t, a, d = 0.16) => { const k = clamp01((t - a) / d); return k <= 0 ? 0 : k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) - (1 - k) * (1 - k) : 1; };
const P = {
  sao: mine(vua, 'sao', 1, 0.13, 3.1), plan: mine(vua, 'plan', 0, 0.62, 0.46), hankyV: mine(vua, 'hanky', 1, 0.24, 0.24),
  sp1: mine(linh1, 'spear', 1, 0.2, 2.1), sp2: mine(linh2, 'spear', 1, 0.2, 2.1), sp3: mine(linh3, 'spear', 1, 0.2, 2.1), hk1: mine(linh1, 'hanky', 1, 0.26, 0.26), hkX: mine(xanh, 'hanky', 1, 0.24, 0.24),
};
const day = (name, preset = 'day') => { W.show(name); applyPreset(0, preset, preset); sky.at = [80, 92, -300]; sky.size = 26; };
const arena = (o = {}, preset = 'day', sh = [0, 1.5, 0, 9]) => { day('arena', preset); W.arena.set(o); fitShadow(...sh); if (preset === 'dusk') { sky.at = [-70, 60, -300]; sky.size = 30; } };
const river = (t, o = {}, sh = [0, 1, 0, 9]) => { day('river'); W.river.set(t, o); fitShadow(...sh); sky.at = [44, 96, -300]; };
const cage = (o = {}) => { day('cage', 'cage'); W.cage.set(o); fitShadow(0, 1, 0, 5, ROOM_SUN); };
const court = (o = {}, preset = 'court') => { day('court', preset); W.court.set(o); fitShadow(0, 1, -1, 7, ROOM_SUN); };
const stage = (o = {}) => { day('stage'); W.stage.set(o); fitShadow(0, 1.5, 0, 6); };
// the mahout rides with his legs behind the elephant
const rider = (Q, x, y, z, s, dir, o = {}) => put(Q, x - 0.12 * s * dir, y + 2.35 * s, z - 0.12, { expr: 'stern', armL: 34, elbowL: 40, armR: 34, elbowR: 40, ...o });
const DECK = 0.62, WY = -0.35;
const splash = (m, t, a, x, z, s) => { const k = clamp01((t - a) / 0.75); m.visible = t > a && k < 1; m.scale.setScalar(s * (0.35 + 0.65 * Math.sin(Math.min(1, k * 1.7) * Math.PI / 2)) ); m.scale.y *= 1 - Math.max(0, k - 0.45) * 1.5; m.position.set(x, WY + 0.8 * m.scale.y, z); };
const ripples = (t, x, z, s) => W.river.rings.forEach((m, i) => { const k = (t * 0.9 + i / 3) % 1; m.visible = true; m.position.set(x, WY + 0.012 + i * 0.002, z); m.scale.setScalar(s * (0.5 + k)); m.material.opacity = 0.75 * (1 - k); });
const puff = (t, x, z, amount, size = 0.8, w = 0.8) => W.dust.set({ c: [x, 0.5, z], box: [3.4, 1.1, 1.4], amount, size, wind: w, color: '#E9C38C' }, t);

export const shots = [
  // ---------- hook ----------
  shot('S1a poster: elephant against tiger under the royal stand', (t, lt, dur) => {
    arena({}, 'day', [0, 1.5, -14, 9]); const u = ease(lt / dur);
    voi.put(t, -0.75, 0, -16.6, { trunk: 'up', face: 'angry', lean: 0.03 }); rider(linh1, -0.75, 0, -16.6, 1, 1); ho.put(t, 1.05, 0, -14.1, { dir: -1, face: 'roar', nod: 0.06, shout: clamp01((t - 0.12) * 6) });
    puff(t, 0.2, -14.6, 0.22); put(vua, 0, 6.68, -21.6, { expr: 'smug', armR: 30, elbowR: 60 });
    camMove([0.15, 1.5, -5.2], [0.15, 1.4, -6.3], [0.05, 2.9, -16], [0.05, 2.6, -16], 52, 52, u);
  }, { shift: 0.07, fg: [['linh', 0.1, 0.8, 3, 0.62]] }),
  shot('S1b charge', (t, lt, dur, q) => {
    arena({}, 'day', [0, 1.5, -14, 8]); const h = q('hổ') + 0.04, k = ease(clamp01(lt / dur));
    voi.put(t, lerp(-2.4, -1.6, k), 0, -14.6, { trunk: 'push', face: 'angry', walk: 2.2 }); ho.put(t, lerp(2.0, 1.35, k), t > h ? 0.55 : 0, -14, { dir: -1, face: 'roar', walk: t > h ? 0 : 2.6, shout: t > h ? 1 : 0, leap: t > h, rot: t > h ? 0.28 : 0 });
    puff(t, 0, -13.6, 0.38, 0.8, 2); camMove([0.2, 1.0, -8.2], [0.1, 1.05, -9.2], [0.05, 1.75, -14], [0.05, 1.8, -14], 54, 54, k);
  }, { shift: 0.08, fg: [['linh', -0.2, 0.82, 3, 0.6]] }),
  shot('S1c an elephant that may not lose', (t, lt, dur, q) => {
    arena({}, 'day', [0, 1.5, -14, 7]); const n = q('không bao giờ');
    voi.put(t, -1.95, 0, -16, { trunk: 'down', face: t > n ? 'calm' : 'happy', nod: t > n ? -0.06 : 0.04 }); put(vua, 0.55, 0.02, -12.2, { expr: t > n ? 'stern' : 'smug', armR: 12, elbowR: 10, armL: t > n ? 70 : 20, elbowL: t > n ? 88 : 30, hitAt: n, lean: t > n ? -6 : 0 });
    camMove([0.05, 1.35, -8.0], [0.08, 1.35, -8.5], [0.05, 1.3, -12.2], [0.08, 1.3, -12.2], 50, 50, ease(lt / dur));
  }, { shift: 0.02 }),
  // ---------- before the arena ----------
  shot('S2a the king and his pastime', (t, lt, dur, q) => {
    river(t, { boat: [0.8, -7], bank: false }, [0, 1.5, -7, 6]); const g = q('tiêu khiển');
    put(vua, 0, WY + 0.35 + DECK, -6.9, { expr: t > g ? 'happy' : 'smug', armL: t > g ? 62 : 24, elbowL: t > g ? 86 : 40, armR: t > g ? 62 : 24, elbowR: t > g ? 86 : 40, hitAt: g }); put(luc, -1.0, WY + 0.35 + DECK, -7.4, { expr: 'content', armR: 30, elbowR: 60 }); put(xanh, 1.05, WY + 0.35 + DECK, -7.4, { expr: 'content', armL: 40, elbowL: 80 + 10 * Math.sin(t * 6) });
    camMove([0.2, 1.75, -1.1], [0.05, 1.75, -1.7], [0.05, 1.9, -7], [0.05, 1.85, -7], 50, 50, ease(lt / dur));
  }, { shift: 0.06, fg: [['reeds', -0.95, 0.8, 2.4, 0.7], ['reeds', 0.95, 0.83, 2.4, 0.7]] }),
  shot('S2b no fence at all', (t, lt, dur) => {
    river(t, { boat: [1.5, -13], stake: [2.9, 0, 1.0] }, [0, 1, 0, 12]); const u = ease(lt / dur);
    voi.put(t, -1.6, 0, -0.6, { trunk: 'up', face: 'happy' }); ho.put(t, 1.6, 0, 0.6, { dir: -1, face: 'roar', shout: 1 }); W.river.link(W.river.ropes[0], [1.35, 1.15, 0.65], [2.9, 0.95, 1.0], 0.035);
    [[nau, -1.75, 4.2], [ba, -0.75, 4.7], [trai, 0.75, 4.6], [linh2, 1.75, 4.1]].forEach(([p, x, z], i) => put(p, x, 0.02, z, { expr: ['awe', 'worried', 'awe', 'stern'][i], armL: 30 + 10 * i, elbowL: 90, armR: 40, elbowR: 90 }));
    put(vua, 0.7, WY + 0.35 + DECK, -12.8, { expr: 'smug' }); camMove([0.1, 3.6, 13.4], [0.1, 3.1, 11.8], [0.1, 1.4, 0], [0.1, 1.4, 0], 54, 54, u);
  }, { shift: 0.08, fg: [['dan', 0.1, 0.8, 3.2, 0.68]] }),
  shot('S2c tied to a stake', (t, lt, dur) => {
    river(t, { stake: [1.65, 0, -0.2] }, [0, 1, 0, 5]); const k = 0.06 * Math.sin(t * 9); ho.put(t, 0.42 + k, 0, 0, { dir: -1, face: 'roar', walk: 1.6, shout: 1 });
    W.river.link(W.river.ropes[0], [0.17 + k, 1.2, 0.09], [1.65, 0.95, 0], 0.05); puff(t, -0.5, 0.2, 0.25, 0.5);
    camMove([0.15, 1.2, 6.9], [0.05, 1.15, 6.3], [0.05, 0.95, 0], [0.0, 0.95, 0], 48, 48, ease(lt / dur));
  }, { shift: 0.1, fg: [['dan', -0.1, 0.83, 2.6, 0.55]] }),
  shot('S2d on the open bank', (t, lt, dur) => {
    river(t, { stake: [2.3, 0, 0.2], boat: [-1.4, -12] }, [0, 1, 0, 8]); voi.put(t, -1.7, 0, -0.6, { trunk: 'push', face: 'angry', walk: 1.6 }); rider(linh1, -1.7, 0, -0.6, 1, 1); ho.put(t, 1.45, 0, 0.3, { dir: -1, face: 'roar', nod: 0.05, shout: 1 }); W.river.link(W.river.ropes[0], [1.1, 1.2, 0.36], [2.3, 0.95, 0.2], 0.045); puff(t, 0, 0.4, 0.35, 0.7, 1.4);
    camMove([-0.6, 0.85, 9.8], [0.1, 0.85, 9.2], [0, 1.95, 0], [0.05, 1.95, 0], 54, 54, ease(lt / dur));
  }, { shift: 0.09, fg: [['dan', 0.2, 0.82, 3, 0.62]] }),
  // ---------- 1829 ----------
  shot('S3a the king on his boat', (t, lt, dur, q) => {
    river(t, { boat: [0.35, -7.2], bank: true }, [0, 1.5, -5, 8]); const x = q('xem đấu');
    put(vua, -0.45, WY + 0.35 + DECK, -7.0, { expr: t > x ? 'happy' : 'smug', armR: 60, elbowR: t > x ? 96 : 60, armL: 24, elbowL: 40 }); put(luc, 1.35, WY + 0.35 + DECK, -7.4, { expr: 'smugTalk', armL: 30, elbowL: 66 }); put(linh3, -2.0, WY + 0.35 + DECK, -7.4, { expr: 'stern', armR: 20, elbowR: 24 });
    camMove([0.9, 2.5, 6.8], [0.2, 2.0, 1.6], [0.2, 1.75, -7], [0.0, 1.75, -7], 50, 50, easeIO(lt / dur));
  }, { shift: 0.06, fg: [['reeds', -0.9, 0.74, 2.6, 1.1], ['reeds', 0.95, 0.78, 2.4, 1.0], ['dan', 0.0, 0.84, 2.4, 0.5]], at: 'follow' }),
  shot('S3b the rope snaps', (t, lt, dur, q) => {
    river(t, { stake: [1.0, 0, 0] }, [0, 0.8, 0, 3]); const b = q('đứt') + 0.02, R = W.river, k = t > b ? ease(clamp01((t - b) / 0.35)) : 0, w = 0.05 * Math.sin(t * 60) * (1 - k);
    if (t < b) { R.link(R.ropes[0], [-0.95, 1.1 + w * 0.3, -1.9], [1.0, 0.95, 0.1], 0.06); } else { R.link(R.ropes[0], [-0.9 + 0.6 * k, 1.1, -1.9], [-0.1 - k * 0.24, 1.0 + 0.3 * k, 0.1], 0.06); R.link(R.ropes[1], [0.1 + k * 0.2, 1.0 + 0.36 * k, 0.1], [1.0, 0.95, 0.1], 0.06); }
    R.fray.visible = R.fray2.visible = true; R.fray.scale.setScalar(t < b ? 0.26 : 0.45); R.fray2.scale.set(t < b ? -0.26 : -0.45, t < b ? 0.26 : 0.45, 1); R.fray.position.set(t < b ? -0.02 : 0.05 - k * 0.29, 0.98 + 0.32 * k, 0.18); R.fray2.position.set(t < b ? 0.02 : -0.05 + k * 0.25, 0.98 + 0.38 * k, 0.18); R.fray.rotation.z = t < b ? 0.7 : 0.2; R.fray2.rotation.z = t < b ? -0.7 : -0.4;
    R.burst.visible = t > b && t < b + 0.2; R.burst.scale.setScalar(0.62); R.burst.position.set(0, 1.05, 0.3); ho.put(t, -0.75 + 1.1 * k, 0.25 * k, -2.0, { dir: 1, face: 'roar', shout: k, nod: 0.06 });
    camMove([0.05, 1.12, 2.9], [0.0, 1.12, 2.5], [0, 0.98, 0], [0, 0.98, 0], 44, 44, ease(lt / dur));
  }, { shift: 0.02, fg: [['dan', 0.1, 0.84, 1.6, 0.34]] }),
  shot('S4a leap into the river', (t, lt, dur) => {
    river(t, { boat: [2.4, -15] }, [0, 1, -3, 9]); const k = clamp01(lt / (dur * 0.62)), hit = t - lt + dur * 0.62; const x = lerp(-2.1, 0.55, k), y = 0.2 + 2.1 * Math.sin(k * Math.PI * 0.82) - 1.1 * k * k;
    if (k < 1) ho.put(t, x, y, lerp(-1.6, -5, k), { dir: 1, face: 'roar', leap: true, shout: 1, rot: lerp(0.45, -0.7, k) }); else ho.put(t, 0.75, -1.35, -5, { dir: 1, face: 'roar' }); splash(W.river.splash, t, hit, 0.7, -4.8, 1.5);
    put(linh1, 1.05, 0.02, -0.4, { expr: 'awe', armL: 72, elbowL: 80, armR: 72, elbowR: 80 }); put(nau, -1.35, 0.02, -0.2, { expr: 'worried', armL: 36, elbowL: 172, armR: 36, elbowR: 172 }); put(vua, 1.6, WY + 0.35 + DECK, -14.8, { expr: 'awe' });
    camMove([0.0, 1.9, 5.2], [0.1, 1.9, 4.4], [0, 1.35, -4], [0.1, 1.25, -4], 54, 54, ease(lt / dur));
  }, { shift: 0.07, fg: [['dan', -0.1, 0.84, 2.8, 0.56]] }),
  shot('S4b swimming straight at the king', (t, lt, dur, q) => {
    river(t, { boat: [0.9, -9.6], bank: false }, [0, 1, -6, 8]); const v = q('thuyền vua'), k = ease(lt / dur), x = lerp(-1.9, -0.55, k), z = lerp(-2.8, -4.6, k);
    ho.put(t, x, -1.42 + 0.05 * Math.sin(t * 7), z, { dir: 1, face: 'roar', nod: 0.08, shout: 1 }); ripples(t, x + 0.3, z, 1.5); put(vua, 0.3, WY + 0.35 + DECK, -9.4, { expr: t > v ? 'awe' : 'worried', armL: 70, elbowL: 84, armR: 70, elbowR: 84, hitAt: v, lean: -6 }); put(luc, 1.7, WY + 0.35 + DECK, -9.8, { expr: 'awe', armL: 36, elbowL: 172, armR: 36, elbowR: 172 }); put(xanh, -1.1, WY + 0.35 + DECK, -9.9, { expr: 'worried', armL: 70, elbowL: 90, armR: 40, elbowR: 90 });
    camMove([-0.5, 1.3, 1.8], [-0.1, 1.15, 0.0], [0.1, 1.15, -8], [0.2, 1.2, -8], 50, 50, k);
  }, { shift: 0.2, fg: [['linh', 0.1, 0.85, 2.4, 0.5]], at: 0.9 }),
  shot('S5a the king takes a pole', (t, lt, dur, q) => {
    river(t, { boat: [0.9, -7], bank: false }, [0, 1.5, -7, 5]); const c = q('cầm sào'), k = pop(t, c, 0.2); const a = lerp(20, 58, clamp01(k)), e = lerp(20, 84, clamp01(k));
    put(vua, 0, WY + 0.35 + DECK, -6.4, { expr: k ? 'stern' : 'worried', armR: a, elbowR: e, armL: lerp(66, 20, clamp01(k)), elbowL: lerp(90, 30, clamp01(k)), hitAt: c }); if (k) hold(P.sao, a, e, 1, 0.15, 6 * Math.sin(t * 3)); put(luc, -0.95, WY + 0.35 + DECK, -7.6, { expr: 'awe', armL: 36, elbowL: 172, armR: 36, elbowR: 172 }); put(xanh, 1.0, WY + 0.35 + DECK, -7.6, { expr: 'worried', armL: 60, elbowL: 90 });
    camMove([0.15, 1.75, -2.6], [0.1, 1.75, -3.1], [0.05, 1.65, -6.4], [0.05, 1.62, -6.4], 48, 48, ease(lt / dur));
  }, { shift: 0.04 }),
  shot('S5b poke', (t, lt, dur, q) => {
    river(t, { boat: [-1.9, -5.4], cab: true, bank: false, flip: true, tilt: 0.02 }, [0, 1, -5, 5]); const p = q('đẩy'), k = 0.16 * Math.max(0, Math.sin((t - p) * 11)); const y0 = WY + 0.35 + DECK;
    put(vua, -0.85, y0, -5.1, { expr: 'stern', armR: 58, elbowR: 22, armL: 44, elbowL: 70, lean: 7 + k * 30, hitAt: p }); ho.put(t, 1.55 + k * 1.2, -1.2, -3.3, { dir: -1, face: k > 0.08 ? 'pain' : 'roar', rot: 0.18 + k * 0.6 }); ripples(t, 1.2, -3.3, 1.2); splash(W.river.splash, (t - p) % 0.55 + p, p, 1.5, -3.0, 0.5);
    W.river.link(W.river.pole, [-0.95 + k, 1.42, -4.9], [0.62 + k * 1.2, 0.28, -3.2], 0.045);
    camMove([0.3, 1.5, 1.9], [0.25, 1.45, 1.3], [0.15, 1.05, -4.5], [0.15, 1.05, -4.5], 50, 50, ease(lt / dur));
  }, { shift: 0.06 }),
  shot('S5c soldiers finish it midstream', (t, lt, dur, q) => {
    const g = q('giữa dòng'), u = ease(clamp01(lt / dur * 1.3)), sx = lerp(3.6, 0.3, u); river(t, { boat: [-2.4, -13], sam: [sx, -6.2], bank: false }, [0, 1, -6, 7]);
    [[linh1, -0.9, P.sp1], [linh2, 0.0, P.sp2], [linh3, 0.9, P.sp3]].forEach(([p, dx, s], i) => { const a = 48, e = 84 - (t > g ? 0 : 14 * Math.abs(Math.sin(t * 8 + i))); put(p, sx + dx, WY + 0.32, -6.2, { expr: t > g ? 'stern' : 'worried', armR: a, elbowR: e, lean: -8, armL: 40, elbowL: 40 }); hold(s, a, e, 1, 0.1, 28); });
    if (t < g + 0.1) { ho.put(t, lerp(-1.9, -1.1, u), -1.2 - 0.25 * step(t, g - 0.4, g + 0.1, 0, 1), -4.7, { dir: 1, face: 'pain' }); } ripples(t, -0.6, -4.7, 1.6); splash(W.river.splash, t, g - 0.05, -0.7, -4.5, 1.0); splash(W.river.splash2, t, t - lt + dur * 0.35, -0.5, -4.4, 0.8); put(vua, -2.6, WY + 0.35 + DECK, -12.8, { expr: 'worried' });
    camMove([-0.2, 2.0, 1.6], [-0.1, 1.9, 0.6], [-0.1, 1.0, -6], [-0.1, 1.0, -6], 52, 52, ease(lt / dur));
  }, { shift: 0.07, fg: [['linh', 0, 0.86, 2.6, 0.52]] }),
  // ---------- build it ----------
  shot('S6a anyone else would quit', (t, lt, dur, q) => {
    court(); const b = q('bỏ luôn'); put(luc, -0.5, 0.02, 0.2, { expr: 'sick', armL: 36, elbowL: 172, armR: 36, elbowR: 172, tilt: 5 * Math.sin(t * 22) * 0.4, lean: 5 }); put(xanh, 0.52, 0.02, 0.0, { expr: t > b ? 'worried' : 'sick', armL: 70, elbowL: t > b ? 90 + 24 * Math.sin(t * 16) : 60, armR: 70, elbowR: t > b ? 90 - 24 * Math.sin(t * 16) : 60, hitAt: b });
    camMove([0.05, 1.3, 4.3], [0.0, 1.3, 3.9], [0, 1.08, 0], [0, 1.08, 0], 48, 48, ease(lt / dur));
  }, { shift: 0.03 }),
  shot('S6b not Minh Mang', (t, lt, dur, q) => {
    court(); const k = q('thì không'); put(vua, 0, 0.68, -1.9, { expr: t > k ? 'smug' : 'neutral', armL: 34, elbowL: 96, armR: 34, elbowR: 96, lean: t > k ? -5 : 0, tilt: t > k ? -5 : 0, hitAt: k });
    camMove([0.05, 1.75, 1.2], [0.03, 1.85, 0.2], [0, 1.82, -1.9], [0, 1.85, -1.9], 50, 50, ease(lt / dur));
  }, { shift: 0.02 }),
  shot('S6c build me an arena', (t, lt, dur, q) => {
    court(); const d = q('đấu trường'); put(vua, 0, 0.68, -1.6, { talk: 'talk', exprTalk: 'talk', expr: 'stern', armR: t > d ? 72 : 60, elbowR: t > d ? 78 : 40, armL: 56, elbowL: 40, hitAt: d, lean: 4 }); hold(P.plan, 56, 40, 0, -0.1, 12);
    put(luc, -0.95, 0.02, 0.0, { expr: 'awe', armL: 30, elbowL: 40, armR: 60, elbowR: 90 }); put(xanh, 1.0, 0.02, 0.0, { expr: 'awe', armL: 60, elbowL: 90 });
    camMove([0.1, 1.25, 4.9], [0.05, 1.25, 4.2], [0, 1.6, -1], [0, 1.62, -1], 52, 52, ease(lt / dur));
  }, { shift: 0.05, fg: [['linh', 0.0, 0.86, 2.4, 0.5]] }),
  shot('S7a the arena rises', (t, lt, dur, q) => {
    const k = ease(clamp01((t - q('mọc lên') + 0.55) / 0.8)); arena({ crowd: k > 0.98 }, 'day', [0, 2, 0, 34]); W.arena.ring.position.y = lerp(-8.6, 0, k); W.arena.sand.position.y = lerp(8.6, 0, k); W.dust.set({ c: [0, 1.5, 24], box: [52, 4, 8], amount: 0.9 * Math.sin(clamp01(k) * Math.PI), size: 5, wind: 3, color: '#E9C38C' }, t);
    camMove([4, 36, 84], [0, 46, 74], [0, 3, 0], [0, 2, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S7b six metres', (t, lt, dur, q) => {
    arena({ ruler: true, rot: 0.62 }, 'day', [0, 3, -18, 8]); const R = W.arena, s = pop(t, q('sáu mét')); R.ruler.position.set(Math.sin(0.62) * 21.6 * -1, 0, -Math.cos(0.62) * 21.6); R.ruler.rotation.y = 0.62; R.six.position.set(0, 4.55, 0.25); R.six.scale.setScalar(Math.max(0.001, s));
    ho.put(t, -1.3, 0, -19.4, { face: 'calm', nod: 0.32, s: 0.95 }); put(linh1, 1.55, 0.02, -19.3, { expr: 'awe', armL: 60, elbowL: 80, tilt: 8 }); R.ruler.position.set(0.25, 0, -21.4); R.ruler.rotation.y = 0; R.ruler.position.applyAxisAngle({ x: 0, y: 1, z: 0 }, -0.62); R.ruler.rotation.y = -0.62;
    camMove([0.3, 1.0, -8.4], [0.2, 1.4, -9.0], [0.1, 3.0, -21], [0.1, 3.1, -21], 56, 56, ease(lt / dur));
  }, { shift: 0.05, fg: [['drum', -0.72, 0.77, 3.2, 0.62, 0.4], ['rack', 0.75, 0.78, 3.4, 0.5, -0.3]] }),
  shot('S7c forty-four metres', (t, lt, dur, q) => {
    arena({ wide: Math.max(0.001, pop(t, q('bốn mươi bốn'))) }, 'day', [0, 1, 0, 34]); voi.put(t, -6, 0, -8, { s: 2.6, trunk: 'up', face: 'happy' }); ho.put(t, 6.5, 0, -8, { s: 2.6, dir: -1, face: 'roar' });
    camMove([0, 82, 40], [0, 86, 32], [0, 0, 1], [0, 0, 1], 56, 56, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S7d the royal stand', (t, lt, dur, q) => {
    arena({ crowd: false }, 'day', [0, 7, -21, 8]); const v = q('vua'); put(vua, 0, 6.68, -21.4, { expr: 'smug', armL: 34, elbowL: 96, armR: t > v ? 66 : 34, elbowR: t > v ? 88 + 14 * Math.sin(t * 10) : 96, hitAt: v }); put(luc, -1.35, 6.68, -21.8, { expr: 'content' }); put(xanh, 1.35, 6.68, -21.8, { expr: 'content' }); put(linh2, -2.6, 6.68, -21.5, { expr: 'stern' }); put(linh3, 2.6, 6.68, -21.5, { expr: 'stern' });
    camMove([-0.5, 7.0, -12.6], [0, 7.4, -14.6], [0, 8.1, -21.5], [0, 8.05, -21.5], 52, 52, ease(lt / dur));
  }, { shift: 0.02 }),
  shot('S7e the five cages', (t, lt, dur, q) => {
    const a = q('năm') - 0.05, nums = [0, 1, 2, 3, 4].map((i) => pop(t, a + (4 - i) * 0.11)); arena({ turn: true, nums }, 'day', [0, 1.5, -20, 9]);
    put(linh1, -4.0, 0.02, -18.4, { expr: 'worried', armL: 20, armR: 40, elbowR: 70 }); hold(P.sp1, 40, 70, 1, 0.1); camMove([0, 1.7, 2.6], [0, 1.8, -0.6], [0, 2.9, -21.5], [0, 2.9, -21.5], 56, 56, ease(lt / dur));
  }, { shift: 0.05, fg: [['linh', 0.0, 0.79, 3.2, 0.68]], at: 0.9 }),
  // ---------- the con ----------
  shot('S8a looks fair', (t, lt, dur, q) => {
    arena({}, 'day', [0, 1.5, -12, 9]); const c = q('công bằng'); voi.put(t, -2.05, 0, -13.2, { trunk: 'down', face: 'calm' }); hoyeu.put(t, 1.9, 0, -13.0, { dir: -1, face: 'calm' }); put(linh2, 0.0, 0.02, -10.2, { expr: t > c ? 'smug' : 'content', armL: lerp(20, 78, pop(t, c)), elbowL: 10, armR: lerp(20, 78, pop(t, c)), elbowR: 10, hitAt: c });
    camMove([0.05, 1.9, -1.2], [0.05, 1.85, -2.0], [0.05, 1.7, -12.5], [0.05, 1.7, -12.5], 52, 52, ease(lt / dur));
  }, { shift: 0.09, fg: [['dan', 0.1, 0.84, 3, 0.6]] }),
  shot('S8b look closer', (t, lt, dur) => {
    arena({}, 'day', [0, 1, -12, 5]); hoyeu.put(t, 0.62, 0, -12.6, { dir: -1, face: lt > dur * 0.6 ? 'sad' : 'calm' }); camMove([0.5, 1.4, -6.2], [-0.15, 1.42, -10.6], [0.35, 1.1, -12.6], [-0.3, 1.34, -12.6], 48, 48, easeIO(lt / dur));
  }, { shift: 0.05 }),
  shot('S9a starved', (t, lt, dur, q) => {
    cage({ bowl: [-0.85, 0, 0.75] }); hoyeu.put(t, 0.35, 0, 0, { dir: -1, face: 'sad', nod: 0.22 }); camMove([0.1, 1.35, 5.5], [0.0, 1.2, 4.9], [0.05, 0.95, 0], [0.05, 0.95, 0], 48, 48, ease(lt / dur));
  }, { shift: 0.1 }),
  shot('S9b broken fangs', (t, lt, dur, q) => {
    cage({}); const b = q('bẻ'); hoyeu.put(t, 1.05, 0, 0, { dir: -1, face: 'pain', nod: t > b ? 0.05 * Math.sin(t * 40) * Math.exp(-(t - b) * 5) : 0 });
    camMove([0.05, 1.45, 1.95], [0.05, 1.42, 1.6], [0.03, 1.36, 0], [0.03, 1.34, 0], 46, 46, ease(lt / dur));
  }, { shift: 0.02 }),
  shot('S9c clipped claws', (t, lt, dur, q) => {
    cage({ win: false }); const c = q('cắt') + 0.02, cut = t > c, p = cut ? paw.cut : paw.long; p.visible = true; p.position.set(-0.2, 1.5, 0.3); const cl = cut && t < c + 0.18 ? cutter.shut : cutter.open; cl.visible = true; const k = ease(clamp01(lt / Math.max(0.2, c - (t - lt)))); cl.position.set(lerp(1.5, 0.66, k), 0.98, 0.42); cl.rotation.z = 0.12;
    camMove([0.1, 1.42, 3.1], [0.05, 1.36, 2.8], [0.08, 1.3, 0.3], [0.06, 1.28, 0.3], 44, 44, ease(lt / dur));
  }, { shift: 0.11 }),
  shot('S10a and the elephant?', (t, lt, dur) => {
    arena({}, 'day', [0, 1.5, -14, 7]); voi.put(t, -0.7, 0, -14.4, { trunk: 'up', face: 'happy' }); put(linh1, 1.5, 0.02, -13.6, { expr: 'smug', armL: 60, elbowL: 84 + 12 * Math.sin(t * 12) }); camMove([0.2, 1.3, -6.4], [0.2, 1.4, -6.9], [0.1, 1.95, -14], [0.1, 1.95, -14], 50, 50, ease(lt / dur));
  }, { shift: 0.08, fg: [['rack', -0.75, 0.8, 3, 0.5, 0.3], ['drum', 0.8, 0.8, 3, 0.55, -0.4]] }),
  shot('S10b untouched', (t, lt, dur, q) => {
    arena({}, 'day', [0, 1.5, -14, 7]); voi.put(t, -1.6, 0, -14.4, { trunk: 'up', face: 'happy', nod: 0.05 }); const k = clamp01(lt / 0.55); sparkle.visible = true; sparkle.scale.setScalar(0.85 * Math.sin(k * Math.PI * 0.86) + 0.001); sparkle.rotation.z = t * 1.2; sparkle.position.set(0.42, 2.16, -14.1); camMove([0.1, 2.2, -9.8], [0.15, 2.25, -10.4], [-0.05, 2.45, -14.4], [0.0, 2.45, -14.4], 48, 48, ease(lt / dur));
  }, { shift: 0.04 }),
  shot('S11 why rig it?', (t, lt, dur, q) => {
    arena({}, 'day', [0, 1, -12, 5]); const g = q('gian lận'); put(nau, -0.46, 0.02, -12, { talk: 'talk', exprTalk: 'talk', expr: 'worried', armL: 66, elbowL: 86, armR: 58, elbowR: 90, tilt: 6, hitAt: g }); put(trai, 0.5, 0.02, -12.3, { expr: 'neutral', armR: 36, elbowR: 150, tilt: -7 });
    camMove([0.02, 1.3, -8.2], [0.02, 1.3, -8.6], [0.03, 1.06, -12], [0.03, 1.06, -12], 48, 48, ease(lt / dur));
  }, { shift: 0.03 }),
  shot('S12a it was never a fight', (t, lt, dur, q) => {
    const x = q('chưa bao giờ'); stage({ tran: [0.05, 4.1, -0.3], x: pop(t, x) || 0.001 }); if (t < x) W.stage.x.visible = false; voi.put(t, -1.55, 0, -0.6, { trunk: 'down', face: 'calm' }); ho.put(t, 1.6, 0, 0, { dir: -1, face: 'roar' }); camMove([0.05, 1.9, 10.4], [0.05, 1.9, 9.9], [0.05, 2.3, 0], [0.05, 2.3, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.08, fg: [['dan', 0.1, 0.8, 3.4, 0.72]] }),
  shot('S12b elephant = the court', (t, lt, dur, q) => {
    const k = pop(t, q('triều đình') - 0.05, 0.22); stage({ trieu: [0.1, lerp(7, 4.75, Math.min(1, k)), -0.4] }); voi.put(t, -0.25, 0, 0, { trunk: 'up', face: 'happy' }); rider(vua, -0.25, 0, 0, 1, 1, { expr: 'smug', y: 0 }); camMove([0.1, 1.5, 9.0], [0.1, 1.55, 8.5], [0.15, 2.45, 0], [0.15, 2.45, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.07, fg: [['dan', -0.2, 0.82, 3.2, 0.68]] }),
  shot('S12c tiger = the enemy', (t, lt, dur, q) => {
    const k = pop(t, q('kẻ thù') - 0.05, 0.22); stage({ thu: [0, lerp(5, 2.55, Math.min(1, k)), -0.3] }); ho.put(t, -0.62, 0, 0, { dir: 1, face: 'roar', nod: 0.04, shout: 1 }); camMove([0.05, 0.8, 5.9], [0.05, 0.8, 5.5], [0, 1.45, 0], [0, 1.45, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.08, fg: [['dan', 0.15, 0.83, 2.4, 0.52]] }),
  shot('S12d if the elephant lost', (t, lt, dur, q) => {
    arena({ crowd: false }, 'day', [0, 7, -21, 6]); const k = q('thua'); put(vua, 0, 6.68, -21.4, { expr: t > k ? 'awe' : 'worried', armL: 36, elbowL: t > k ? 172 : 120, armR: 36, elbowR: t > k ? 172 : 120, hitAt: k }); camMove([0.05, 7.95, -18.6], [0.05, 7.95, -19.1], [0, 7.92, -21.4], [0, 7.92, -21.4], 48, 48, ease(lt / dur));
  }, { shift: 0.03 }),
  shot('S12e what would people think', (t, lt, dur) => {
    arena({}, 'day', [0, 1, -12, 5]); put(trai, 0.02, 0.02, -11.6, { expr: 'laugh', laugh: 1, armR: 72, elbowR: 60, lean: 6 }); put(nau, -0.85, 0.02, -12.2, { expr: 'smugTalk', armR: 34, elbowR: 150, lean: 9, tilt: 5 }); put(ba, 0.85, 0.02, -12.2, { expr: 'laugh', laugh: 1, armL: 34, elbowL: 165, lean: -8, tilt: -5 });
    camMove([0.05, 1.05, -7.7], [0.03, 1.05, -8.2], [0, 1.12, -12], [0, 1.12, -12], 50, 50, ease(lt / dur));
  }, { shift: 0.04 }),
  shot('S13a the result was ready', (t, lt, dur, q) => {
    const k = pop(t, q('có sẵn') - 0.05, 0.2); arena({ res: [0, lerp(4.6, 2.35, Math.min(1, k)), -12.2], resRot: 0.02 * Math.sin(t * 5) }, 'day', [0, 1.5, -12, 6]); put(linh1, -0.95, 0.02, -11.9, { expr: 'smug', armL: 20, elbowL: 20, armR: 40, elbowR: 150, tilt: -4 }); put(linh2, 0.95, 0.02, -11.9, { expr: 'smug', armR: 20, elbowR: 20, armL: 40, elbowL: 150, tilt: 4 }); put(xanh, 0, 0.02, -11.6, { expr: k ? 'happy' : 'content', armL: 64, elbowL: 92, armR: 64, elbowR: 92, hitAt: q('có sẵn') });
    camMove([0.05, 1.45, -5.4], [0.05, 1.5, -6.0], [0, 1.7, -12], [0, 1.7, -12], 50, 50, ease(lt / dur));
  }, { shift: 0.07 }),
  shot('S13b before the door opens', (t, lt, dur, q) => {
    const m = q('mở') - 0.3, op = 0.12 * step(t, t - lt, m, 0, 1) + 0.88 * ease(clamp01((t - m) / 0.3)); arena({ turn: true, open: [0, 0, op, 0, 0] }, 'day', [0, 1.5, -20, 6]); if (t > m + 0.12) fg([['eyes', 0.0, 0.95 + 0.02 * Math.sin(t * 3), -21.45, 1.25]]); put(linh3, -1.75, 0.02, -19.6, { expr: 'worried', armR: 40, elbowR: 60, armL: 30, elbowL: 40, lean: -5 }); hold(P.sp3, 40, 60, 1, 0.1, -8);
    camMove([0.15, 1.35, -14.6], [0.1, 1.3, -15.4], [-0.15, 1.5, -21.6], [-0.1, 1.45, -21.6], 50, 50, ease(lt / dur));
  }, { shift: 0.05, fg: [['linh', 0.1, 0.84, 2.6, 0.52]] }),
  shot('S14a the elephant always wins', (t, lt, dur, q) => {
    const L = q('luôn thắng'), t0 = t - lt, n = Math.min(4, Math.floor(clamp01((t - t0) / (L - t0 + 0.1)) * 4.99)); arena({ board: n, posts: false }, 'day', [0, 1.5, -12, 7]); const B = W.arena.boards; B.position.set(1.0, 5.15 + 0.05 * Math.abs(Math.sin(t * 9)), -15.6); voi.put(t, -1.15, 0.12 * Math.abs(Math.sin(t * 8)), -13, { trunk: 'down', face: 'happy' }); rider(linh1, -1.15, 0, -13, 1, 1, { expr: 'happy', armL: 74, elbowL: 86, armR: 74, elbowR: 86 });
    if (t > L - 0.5) hoyeu.put(t, lerp(5.2, 2.0, ease(clamp01((t - L + 0.5) / 0.5))), 0, -11.6, { dir: -1, face: 'sad', nod: -0.2, s: 0.85, walk: t < L ? 1.4 : 0 }); camMove([0.2, 1.5, -3.6], [0.2, 1.6, -4.2], [0.15, 2.55, -13], [0.15, 2.6, -13], 52, 52, ease(lt / dur));
  }, { shift: 0.08, fg: [['dan', 0.0, 0.86, 3, 0.6]] }),
  shot('S14b 1904, the last fight', (t, lt, dur) => {
    arena({}, 'dusk', [0, 2, -10, 12]); const k = ease(lt / dur); voicai.put(t, lerp(-3.4, -1.7, k), 0, -11, { trunk: 'push', face: 'angry', walk: 1.3 }); rider(linh2, lerp(-3.4, -1.7, k), 0, -11, 1, 1); hoyeu.put(t, 2.0, 0, -10.4, { dir: -1, face: 'roar', walk: 0.8, shout: 0.8 }); puff(t, -1, -10.4, 0.25); put(vua, 0, 6.68, -21.4, { expr: 'stern' });
    camMove([0.1, 2.5, 1.4], [0.1, 1.9, -0.6], [0, 3.3, -13], [0, 2.7, -13], 54, 54, k);
  }, { shift: 0.08, fg: [['linh', 0.1, 0.83, 3, 0.62]], at: 0.8 }),
  shot('S14c pinned to the wall', (t, lt, dur, q) => {
    const e = q('ép chặt'), k = ease(clamp01((t - e + 0.3) / 0.4)), x = lerp(-3.0, -2.2, k); arena({ pier: [2.75, -12] }, 'dusk', [0, 1.5, -12, 6]); voicai.put(t, x, 0, -12, { trunk: 'push', face: 'angry', walk: k < 1 ? 2 : 0, lean: -0.03 * k }); hoyeu.put(t, lerp(0.9, 0.98, k), lerp(0, 0.25, k), -11.8, { dir: -1, face: 'pain', rot: 0.42 * k, s: 0.92 }); puff(t, 1, -11.4, 0.45 * k, 0.8);
    camMove([0.1, 1.35, -4.2], [0.2, 1.4, -4.8], [0.1, 1.8, -12], [0.15, 1.8, -12], 52, 52, ease(lt / dur));
  }, { shift: 0.08, fg: [['linh', -0.1, 0.84, 2.8, 0.58]] }),
  // ---------- after ----------
  shot('S15a the court falls', (t, lt, dur, q) => {
    const f = q('sụp đổ'), k = clamp01((t - f + 0.15) / 0.4), b = Math.abs(Math.cos(Math.min(1, k) * Math.PI * 1.5)) * (1 - k); court({ crown: true, fall: 0.16 * ease(k) }, 'court'); applyPreset(ease(clamp01((t - f + 0.3) / 0.8)) * 0.8, 'court', 'gloom'); const C = W.court.cr; C.position.set(lerp(0, 0.35, k), k <= 0 ? 1.47 : 0.1 + b * 1.35, lerp(-2.8, 0.7, k)); C.rotation.z = -1.25 * k; C.scale.setScalar(1.15);
    camMove([0.2, 1.15, 5.0], [0.2, 0.95, 4.2], [0.05, 1.35, -1], [0.15, 1.0, -0.6], 50, 50, ease(lt / dur));
  }, { shift: 0.06 }),
  shot('S15b the arena is left to the weeds', (t, lt, dur) => {
    arena({ mode: 'ruin' }, 'ruin', [0, 2, -6, 16]); camMove([-1.6, 2.6, 9.5], [-0.6, 1.7, 7.2], [0, 3.1, -12], [0, 2.7, -12], 58, 58, ease(lt / dur));
  }, { shift: 0.04 }),
  shot('S16a still there today', (t, lt, dur) => {
    arena({ mode: 'now', plaque: [1.0, 0, -13.2] }, 'day', [0, 2, -12, 9]); put(khach1, -1.0, 0.02, -11.9, { expr: 'happy', armR: 62, elbowR: 80 }); put(khach2, -2.0, 0.02, -12.6, { expr: 'content', armL: 24, elbowL: 40 }); camMove([-0.2, 2.6, -1.0], [-0.1, 1.9, -4.2], [-0.05, 2.4, -14], [-0.05, 1.75, -14], 54, 54, ease(lt / dur));
  }, { shift: 0.06, fg: [['reeds', -0.9, 0.8, 2.6, 0.8], ['reeds', 0.95, 0.83, 2.4, 0.7]], at: 0.9 }),
  shot('S16b the old score', (t, lt, dur) => {
    arena({ mode: 'now', board: 5 }, 'day', [0, 1.5, -12, 5]); W.arena.boards.position.set(0.42, 1.62, -12.4); W.arena.boards.rotation.z = -0.07; camMove([-0.25, 1.25, -5.2], [0.0, 1.3, -5.7], [0.03, 1.4, -12.4], [0.04, 1.45, -12.4], 48, 48, ease(lt / dur)); put(khach1, -1.14, 0.02, -11.5, { expr: 'smug', armR: 50, elbowR: 60 });
  }, { shift: 0.05, fg: [['reeds', 0.9, 0.8, 2.6, 0.8], ['reeds', -0.95, 0.84, 2.4, 0.7]] }),
  shot('S16c something on the wall', (t, lt, dur, q) => {
    cage({ straw: false }); const k = q('hằn'); put(khach1, -0.45, 0.02, -0.2, { expr: t > k ? 'awe' : 'neutral', armR: 30, elbowR: t > k ? 150 : 30, tilt: 5, hitAt: k }); put(khach2, 0.62, 0.02, -0.7, { expr: t > k ? 'awe' : 'content', armL: 30, elbowL: 40 }); camMove([0.1, 1.3, 3.8], [0.05, 1.3, 3.2], [0.05, 1.12, -0.3], [0.03, 1.14, -0.3], 48, 48, ease(lt / dur));
  }, { shift: 0.03 }),
  shot('S16d claw marks', (t, lt, dur, q) => {
    cage({ claw: true, straw: false, win: false }); W.cage.claw.position.set(0.05, 1.7, -1.96); W.cage.claw.scale.setScalar(0.72); camMove([-0.1, 1.55, 1.7], [0, 1.6, 0.9], [0, 1.6, -2], [0, 1.6, -2], 46, 46, ease(lt / dur));
  }, { shift: 0.02 }),
];
