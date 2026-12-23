// Every shot, in script order. setup(t, lt, dur, q): q('từ') is when that phrase is spoken.
import * as E from './engine.js';
import { shot as rawShot } from './timeline.js';
import * as THREE from 'three';
import { ho, ho2, vuaT, lam, luc, quanD, linh1, linh2, linh3, nau, ba, trai, xanh, nong, gia, cai, kc1, kc2, mine } from './cast.js';
import { sparkle, fg, life, paperWind } from './sets.js';
const { put, camMove: rawCam, fitShadow, applyPreset, ease, easeIO, lerp, step, sky, ROOM_SUN, clamp01 } = E;
const W = E.world; W.life = life;
// foreground layer: [kind, x (-1..1 of the frame), top (0..1 from the top), distance, scale, turn], fixed in the world at o.at of the camera move
let cam = null; const camMove = (...a) => { cam = a; rawCam(...a); };
const TALL = { linh: 2.5, dan: 2.5, drum: 1.75, rack: 2.2, parasol: 3.3, torch: 2.2, flag: 4.2, guard: 3.1, reeds: 1, lantern: 0 };
const fore = (t, o) => { const [p0, p1, l0, l1, f0, f1, now] = cam, rows = o.fg.some((e) => e[0] === 'linh' || e[0] === 'dan'), u = o.at === 'follow' ? now : rows ? lerp(o.at ?? 0.6, now, 0.85) : o.at ?? 0.6, mix = (a, b) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), u), p = mix(p0, p1), f = mix(l0, l1).sub(p).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(r, f), T = Math.tan(E.d2r(lerp(f0, f1, u) / 2));
  fg(o.fg.map(([k, x, top, d, s = 1, ry = 0]) => { const v = p.clone().addScaledVector(f, d).addScaledVector(r, x * T * d * 9 / 16).addScaledVector(up, (1 - 2 * (top + (o.shift || 0))) * T * d), row = k === 'linh' || k === 'dan'; if (row) v.addScaledVector(up, 0.2 * T * d); return [k, v.x, v.y - TALL[k] * s * (row ? 0.5 : 1) + (row ? 0.035 * s * Math.abs(Math.sin(t * 6.2 + d)) : 0), v.z, s, ry - Math.atan2(f.x, -f.z)]; })); };
const shot = (name, fn, o = {}) => rawShot(name, (t, lt, dur, q) => { fn(t, lt, dur, q); if (o.fg) fore(t, o); }, o);
const hold = (m, arm, elbow, side, g, extra = 0) => { const a = (side ? 1 : -1) * E.d2r(arm + elbow); m.visible = true; m.rotation.z = -a + E.d2r(extra); m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
const pop = (t, a, d = 0.16) => { const k = clamp01((t - a) / d); return k <= 0 ? 0 : k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) - (1 - k) * (1 - k) : 1; };const P = {
  xauN: mine(nau, 'xau', 1, 0.3, 0.9), toN: mine(nau, 'to', 1, 0.42, 0.56), xapL: mine(lam, 'xap', 0, 0.62, 0.62), anH: mine(ho, 'an', 1, 0.4, 0.4), toH: mine(ho, 'to', 0, 0.45, 0.6), xauT: mine(trai, 'xau', 1, 0.3, 0.9), dxT: mine(trai, 'dongxu', 1, 0.42, 0.42),
  toC: mine(cai, 'to', 0, 0.42, 0.56), mocC: mine(cai, 'moc', 1, 0.42, 0.49), xapC: mine(cai, 'xap', 1, 0.6, 0.6), toG: mine(gia, 'to', 0, 0.42, 0.56), chieu: mine(ho2, 'chieu', 0, 0.62, 0.7086), toD: mine(quanD, 'xap', 0, 0.62, 0.62), toX: mine(xanh, 'to', 1, 0.42, 0.56), xauB: mine(ba, 'xau', 0, 0.3, 0.9),
  sp1: mine(linh1, 'spear', 1, 0.2, 2.1), sp2: mine(linh2, 'spear', 1, 0.2, 2.1), sp3: mine(linh3, 'spear', 1, 0.2, 2.1), dxK: mine(kc1, 'dongxu', 1, 0.34, 0.34), toLx: mine(luc, 'xap', 1, 0.55, 0.55),
};
const day = (name, preset = 'day') => { W.show(name); applyPreset(0, preset, preset); sky.at = [80, 92, -300]; sky.size = 26; };
const doi = (o = {}, preset = 'day') => { day('doi', preset); W.doi.set(o); fitShadow(0, 1.5, -1, 6); };
const kho = (o = {}) => { day('kho', 'kho'); W.kho.set(o); fitShadow(0, 1.5, -1.5, 7); };
const nguc = (o = {}) => { day('nguc', 'ngu'); W.nguc.set(o); fitShadow(0, 1, -1, 5, ROOM_SUN); };
const nui = (o = {}, sh = [0, 1.5, -3, 10]) => { day('nui', 'nui'); W.nui.set(o); fitShadow(...sh); };
const cho = (o = {}, preset = 'day') => { day('cho', preset); W.cho.set(o); fitShadow(0, 1.3, -1, 6); };
const ban = (t, o = {}) => { day('ban', 'court'); W.ban.set(t, o); fitShadow(0, 1, 0, 4, ROOM_SUN); };
const dat = (o = {}, sh = [0, 1, 0, 6]) => { day('dat'); W.dat.set(o); fitShadow(...sh); };
const court = (o = {}, preset = 'court') => { day('court', preset); W.court.set(o); fitShadow(0, 1, -1, 7, ROOM_SUN); };
const stage = (o = {}) => { day('stage'); W.stage.set(o); fitShadow(0, 1.5, 0, 6); };
const shout = (t, a) => 4 * Math.sin((t - a) * 22) * Math.exp(-(t - a) * 5) * (t > a);
const shake = (t, a, amp = 0.05) => t > a ? amp * Math.sin((t - a) * 60) * Math.exp(-(t - a) * 9) : 0;
const drop = (t, a, hi, lo, d = 0.2) => { const k = clamp01((t - a) / d); return k < 1 ? lerp(hi, lo, k * k) : lo + 0.09 * Math.abs(Math.sin((t - a - d) * 16)) * Math.exp(-(t - a - d) * 9); };
const no = (t, i = 0) => 7 * Math.sin(t * 9 + i);          // a head shaken "no"
const X = (o = {}) => ({ armL: 70, elbowL: 88, armR: 70, elbowR: 88, ...o });

export const shots = [
  // ---------- hook: twenty per cent up, and nobody wants it ----------
  shot('S1a a string of real coins at the exchange counter', (t, lt, dur) => {
    doi({ stack: [0.32, 0.89, 0.1], pile: [-0.3, 0.88, 0.1] }); const u = ease(lt / dur);
    put(nau, -1.02, 0.03, 0.15, { expr: 'worried', armR: 74, elbowR: 74 + 6 * Math.sin(t * 5), armL: 24, elbowL: 20, lean: 3 }); hold(P.xauN, 74, 74, 1, 0.38, 5 * Math.sin(t * 5)); put(lam, 1.02, 0.03, 0.1, { expr: 'happy', armR: 30, elbowR: 30, armL: 66 + 6 * Math.sin(t * 6), elbowL: 80 }); hold(P.xapL, 66, 80, 0, -0.18);
    camMove([0.25, 1.55, 5.3], [0.05, 1.5, 4.7], [0, 1.62, 0], [0, 1.55, 0], 53, 53, u);
  }, { shift: 0.05, fg: [['dan', 0.05, 0.83, 3, 0.62]] }),
  shot('S1b the string lands on the table', (t, lt, dur) => {
    const a = t - lt + 0.2, y = drop(t, a - 0.16, 2.2, 1.27, 0.2); doi({ xau: [-0.16, y + 0.02, 0.22], xr: 0.12 + shout(t, a) * 0.015, pile: t > a ? [-0.55, 0.88, 0.2] : null }); put(lam, 0.52, 0.03, -0.75, { expr: t > a ? 'awe' : 'smug', armL: 54, elbowL: 60, armR: 54, elbowR: 60, lean: shout(t, a) * 0.6 }); put(nau, -1.15, 0.03, 0.3, { expr: 'worried', armR: 62, elbowR: 40, lean: 6 });
    camMove([0.35, 1.75, 3.2 + shake(t, a)], [0.2, 1.65, 2.95], [0, 1.28 + shake(t, a, 0.03), 0], [0, 1.25, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.04 }),
  shot('S1c a bigger stack of paper slides back', (t, lt, dur, q) => {
    const a = q('một quan hai') - 0.1, k = ease(clamp01((t - a + 0.45) / 0.5)); doi({ stack: [lerp(0.45, -0.25, k), 0.89, 0.18], pile: [0.52, 0.88, 0.0] }); put(lam, 0.72, 0.03, -0.72, { expr: 'smug', armL: lerp(40, 66, k), elbowL: 30, armR: 34, elbowR: 96, lean: -6 * k }); put(nau, -0.98, 0.03, 0.05, { expr: k > 0.7 ? 'awe' : 'neutral', armR: 44, elbowR: 60, armL: 24, elbowL: 24 });
    camMove([-0.3, 1.85, 3.9], [-0.1, 1.75, 3.55], [-0.05, 1.3, 0], [-0.05, 1.27, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S1d PROFIT 20%', (t, lt, dur, q) => {
    const a = q('hai mươi') - 0.05, s = pop(t, a, 0.2); doi({ stack: [0, 0.89, 0.16], lai: s > 0 ? [0, 2.12 + 0.03 * Math.sin(t * 5), 0.95] : null }); W.doi.lai.scale.setScalar(Math.max(0.01, s)); W.doi.lai.children[0].rotation.z = t * 0.8; put(nau, -0.98, 0.03, 0.15, { expr: 'awe', armL: 60, elbowL: 100, armR: 60, elbowR: 100 }); put(lam, 0.98, 0.03, 0.1, { expr: 'laugh', laugh: true, armL: 80, elbowL: 50, armR: 34, elbowR: 90 });
    camMove([0, 1.5, 5.5], [0, 1.55, 4.9], [0, 1.72, 0], [0, 1.72, 0], 52, 52, ease(lt / dur));
  }, { shift: 0.04, fg: [['dan', -0.05, 0.84, 3, 0.62]] }),
  shot('S1e and the crowd backs away', (t, lt, dur, q) => {
    const k = ease(clamp01((lt - 0.25) / 0.7)), w = t > q('vẫn chê'); doi({ stack: [0.35, 0.89, 0.12] }); put(lam, 0.95, 0.03, -0.55, { expr: w ? 'worried' : 'happy', armL: 60, elbowL: 30, armR: 60, elbowR: 30 }); hold(P.xapL, 60, 30, 0, -0.1);
    put(nau, lerp(-0.1, -0.35, k), 0.03, lerp(0.9, 1.5, k), { expr: 'stern', tilt: w ? no(t) : 0, walk: k < 1 ? t * 9 : undefined, ...X() }); put(ba, lerp(-0.75, -1.05, k), 0.03, lerp(0.5, 1.0, k), { expr: 'sick', tilt: w ? no(t, 1) : 0, armR: 60, elbowR: 100, armL: 30, elbowL: 30 }); put(nong, lerp(0.55, 0.42, k), 0.03, lerp(1.1, 1.8, k), { expr: 'stern', tilt: w ? no(t, 2) : 0, armR: 40, elbowR: 60, armL: 60, elbowL: 90 });
    camMove([-0.5, 1.7, 6.0], [-0.3, 1.65, 6.3], [0, 1.5, 0], [0, 1.5, 0], 50, 50, k);
  }, { shift: 0.06 }),
  shot('S1f because it is only paper', (t, lt, dur, q) => {
    const a = q('là giấy'), k = ease(clamp01((t - a) / 0.3)); doi({ table: false }); put(nau, 0, 0.03, 0.8, { expr: k > 0.4 ? 'worried' : 'neutral', armR: 78, elbowR: 78, armL: 40, elbowL: 110 * k, lean: -2 - 4 * k }); hold(P.toN, 78, 78, 1, -0.18, -62 * k + 4 * Math.sin(t * 7)); put(ba, -1.15, 0.03, -0.5, { expr: 'sick', armL: 30, elbowL: 40, armR: 40, elbowR: 130 }); put(xanh, 1.25, 0.03, -0.6, { expr: 'smug', ...X() });
    camMove([0.35, 1.4, 4.4], [0.2, 1.42, 3.75], [0.08, 1.32, 0.8], [0.08, 1.34, 0.8], 50, 50, ease(lt / dur));
  }, { shift: 0.045 }),
  // ---------- who runs the country ----------
  shot('S2a the Tran throne room', (t, lt, dur) => {
    court(); put(vuaT, 0, 0.74, -2.2, { expr: 'worried', armL: 30, elbowL: 40, armR: 30, elbowR: 40 }); put(lam, -1.6, 0, -0.9, { expr: 'neutral', armL: 40, elbowL: 90, armR: 40, elbowR: 90, lean: 5 }); put(luc, 1.6, 0, -0.9, { expr: 'neutral', armL: 40, elbowL: 90, armR: 40, elbowR: 90, lean: -5 });
    camMove([0, 2.0, 7.0], [0, 1.9, 6.0], [0, 2.1, -2.5], [0, 1.95, -2.5], 54, 54, ease(lt / dur));
  }, { shift: 0.06, fg: [['linh', 0.05, 0.84, 3, 0.62]] }),
  shot('S2b the little king is still sitting there', (t, lt, dur) => {
    court(); put(vuaT, 0, 0.74, -2.2, { expr: 'worried', armL: 34, elbowL: 60, armR: 34, elbowR: 60, tilt: 3 * Math.sin(t * 4) }); camMove([0.1, 1.9, 1.5], [0, 1.9, 1.05], [0, 1.78, -2.2], [0, 1.78, -2.2], 48, 48, ease(lt / dur));
  }, { shift: 0.05, fg: [['lantern', -0.8, 0.34, 2.2, 0.55]] }),
  shot('S2c Ho Quy Ly steps in front of him', (t, lt, dur, q) => {
    const a = q('Hồ Quý Ly'), k = ease(clamp01((t - (t - lt) - 0.1) / Math.max(0.4, a - (t - lt) - 0.05))); court(); put(vuaT, 0, 0.74, -2.2, { expr: k > 0.7 ? 'awe' : 'worried', armL: 34, elbowL: 60, armR: 34, elbowR: 60, lean: -10 * k }); put(ho, lerp(2.4, 0.12, k), 0, 0.2, { expr: 'smug', walk: k < 1 ? t * 8 : undefined, ...X() }); put(lam, -1.7, 0, -1.0, { expr: 'worried', armL: 40, elbowL: 90, armR: 40, elbowR: 90, lean: 10 });
    camMove([0, 1.35, 5.4], [0, 1.3, 4.3], [0, 1.6, -1], [0, 1.5, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S2d he stamps the new notes', (t, lt, dur, q) => {
    const b = 0.42, ph = (lt % b) / b, h = ph < 0.45 ? 1 - Math.pow(ph / 0.45, 2) : Math.pow((ph - 0.45) / 0.55, 0.7), n = Math.floor(lt / b); ban(t, { bg: 'all', notes: {} }); W.ban.N.rua.visible = false; put(ho, 0.05, -1.05, -0.5, { expr: 'smug', armR: lerp(34, 62, h), elbowR: lerp(62, 96, h), armL: 58, elbowL: 62, lean: 2 - 4 * (1 - h) }); hold(P.anH, lerp(34, 62, h), lerp(62, 96, h), 1, 0.12); hold(P.toH, 58, 62, 0, -0.05, 4 * Math.sin(t * 3));
    paperWind(lt + 2, { c: [0, 1.4, -1.5], box: [4.6, 3.0, 0.9], n: 12, s: 1.0, v: 2.2, fall: -0.7 }); camMove([0.25, 0.75, 3.7 + shake(lt, n * b + 0.19, 0.03)], [0.1, 0.72, 3.4], [0, 0.5, 0], [0, 0.48, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S2e the first paper money rains on the market', (t, lt, dur) => {
    cho({}); paperWind(lt + 3, { c: [0, 2.4, -1.2], box: [5.4, 3.6, 2.2], n: 26, s: 1.05, v: 0.7, fall: 1.5 }); put(trai, -0.95, 0, 0.3, { expr: 'awe', armL: 120, elbowL: 20, armR: 120, elbowR: 20 }); put(ba, 0.1, 0, 0.75, { expr: 'awe', armL: 50, elbowL: 100, armR: 50, elbowR: 100 }); put(gia, 1.05, 0, 0.2, { expr: 'worried', armL: 110, elbowL: 30, armR: 30, elbowR: 30 });
    camMove([0.2, 1.2, 6.0], [0, 1.3, 5.4], [0, 2.2, 0], [0, 1.75, 0], 53, 53, ease(lt / dur));
  }, { shift: 0.05, fg: [['dan', 0.0, 0.85, 3, 0.62]] }),
  // ---------- three notes ----------
  shot('S3a the notes side by side', (t, lt, dur) => {
    const u = ease(clamp01(lt / 0.35)); ban(t, { bg: 'all', notes: { long: [0, 1.0, 0.1, 0], rua: [-0.95 * u, 1.0, -0.08, 0.2 * u], rong: [0.95 * u, 1.0, -0.16, -0.2 * u] } }); camMove([0, 1.0, 5.1], [0, 1.0, 4.7], [0, 0.85, 0], [0, 0.85, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.06 }),
  shot('S3b ten dong: waterweed', (t, lt, dur) => { ban(t, { bg: 'rong', notes: { rong: [0, 1.05, 0, 0.02 * Math.sin(t * 2), 0.16 * Math.cos(t * 1.5)] } }); camMove([-0.4, 1.0, 3.9], [0.1, 1.0, 3.6], [0, 0.82, 0], [0, 0.84, 0], 48, 48, ease(lt / dur)); }, { shift: 0.05 }),
  shot('S3c two tien: a turtle', (t, lt, dur) => { ban(t, { bg: 'rua', notes: { rua: [0, 1.05, 0, -0.02 * Math.sin(t * 2), -0.16 * Math.cos(t * 1.5)] } }); camMove([0.4, 1.0, 3.6], [0, 1.0, 3.9], [0, 0.84, 0], [0, 0.82, 0], 48, 48, ease(lt / dur)); }, { shift: 0.05 }),
  shot('S3d one quan: a dragon', (t, lt, dur) => { const s = 1 + 0.06 * ease(lt / dur); ban(t, { bg: 'long', notes: { long: [0, 1.05, 0, 0.03 * Math.sin(t * 2), 0, s] } }); camMove([0, 0.75, 4.3], [0, 0.95, 3.85], [0, 0.78, 0], [0, 0.76, 0], 48, 48, ease(lt / dur)); }, { shift: 0.05 }),
  // ---------- copper is banned ----------
  shot('S4a and what about the copper?', (t, lt, dur) => {
    kho({ heap: true }); put(trai, 0.1, 0, 1.15, { expr: 'worried', armR: 58, elbowR: 96, armL: 58, elbowL: 100, tilt: 4 * Math.sin(t * 7) }); hold(P.xauT, 58, 96, 1, 0.2, 4); put(ba, -1.2, 0, 0.7, { expr: 'worried', armL: 40, elbowL: 130, armR: 40, elbowR: 40 }); put(nong, 1.3, 0, 0.65, { expr: 'worried', armL: 40, elbowL: 40, armR: 40, elbowR: 130 }); camMove([0.1, 1.35, 5.3], [0.1, 1.4, 4.8], [0.05, 1.35, 0.6], [0.05, 1.38, 0.6], 50, 50, ease(lt / dur));
  }, { shift: 0.045 }),
  shot('S4b no spending, no hiding', (t, lt, dur, q) => {
    const a = q('tiêu') - 0.08, b = q('Cấm giấu') + 0.12; kho({ tieu: t > a - 0.18 ? [-0.1, drop(t, a - 0.16, 5.5, 2.72, 0.16), 0.55, 0.05] : null, giau: t > b - 0.18 ? [0.1, drop(t, b - 0.16, 5.5, 1.96, 0.16), 0.62, -0.05] : null }); put(linh1, -1.35, 0, 0.35, { expr: 'stern', armR: 44, elbowR: 70, armL: 30, elbowL: 30 }); hold(P.sp1, 44, 70, 1, 0.1); put(linh2, 1.35, 0, 0.35, { expr: 'stern', armR: 44, elbowR: 70, armL: 30, elbowL: 30 }); hold(P.sp2, 44, 70, 1, 0.1); put(quanD, 0, 0, 0.0, { expr: 'talk', armL: 60, elbowL: 90, armR: 60, elbowR: 90 });
    camMove([0, 1.5, 6.0 + shake(t, a) + shake(t, b)], [0, 1.5, 5.6], [0, 1.9, 0], [0, 1.88, 0], 51, 51, ease(lt / dur));
  }, { shift: 0.05, fg: [['dan', 0.05, 0.85, 3, 0.62]] }),
  shot('S4c everything into the treasury, and the doors slam', (t, lt, dur, q) => {
    const a = q('vào kho') + 0.05, k = clamp01((t - a) / 0.22), pour = []; if (t < a + 0.1) for (let i = 0; i < 20; i++) { const u = ((lt * 1.6 + i / 20) % 1), s = i % 2 ? 1 : -1; pour.push([lerp(s * 1.1, s * 0.2, u), 1.3 + 2.0 * u * (1 - u) * 2 - 0.5 * u, lerp(-0.6, -4, u), i + t * 9]); }
    kho({ shut: k * k, pour }); put(nau, -1.15, 0, -0.35, { expr: 'worried', armR: 90, elbowR: 30, armL: 60, elbowL: 40, lean: 8 }); put(ba, 1.15, 0, -0.35, { expr: 'worried', armL: 90, elbowL: 30, armR: 60, elbowR: 40, lean: -8 }); if (t > a + 0.2) W.dust.set({ c: [0, 1.2, -2.2], box: [3.4, 2.4, 0.6], amount: 0.3, size: 0.8, color: '#E9C38C' }, t);
    camMove([0, 1.5, 4.2 + shake(t, a + 0.22, 0.09)], [0, 1.55, 3.3], [0, 1.9, -3], [0, 1.95, -3], 53, 53, ease(lt / dur));
  }, { shift: 0.05 }),
  // ---------- the same crime ----------
  shot('S5a forgers die', (t, lt, dur, q) => {
    const a = q('tội chết') + 0.05; nguc({ gong: [[0, 0.885, 0.34, 0.02 * Math.sin(t * 3)]], toi: t > a - 0.18 ? [0, drop(t, a - 0.16, 5, 2.55, 0.16), 0.2] : null }); put(gia, 0, 0, 0.3, { expr: 'worried', armL: 60, elbowL: 100, armR: 60, elbowR: 100, tilt: 3 * Math.sin(t * 12) }); put(linh1, -1.3, 0, -0.3, { expr: 'stern', armL: 44, elbowL: 40, armR: 44, elbowR: 70 }); hold(P.sp1, 44, 70, 1, 0.1); put(linh2, 1.35, 0, -0.3, { expr: 'stern', armL: 30, elbowL: 40, armR: 44, elbowR: 70 }); hold(P.sp2, 44, 70, 1, 0.1);
    camMove([0.2, 1.4, 5.3 + shake(t, a)], [0, 1.45, 4.8], [0, 1.6, 0], [0, 1.62, 0], 51, 51, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S5b hiding a string of coins at dusk', (t, lt, dur) => {
    const k = lt / dur; cho({ shut: [1, 0, 1, 0, 1], empty: true }, 'dusk'); put(trai, lerp(-0.55, 0.15, k), 0, 0.5, { expr: Math.sin(t * 6) > 0 ? 'worried' : 'awe', walk: t * 7, armR: 50, elbowR: 100, armL: 50, elbowL: 100, lean: 8 }); hold(P.xauT, 50, 100, 1, 0.16, 4 * Math.sin(t * 9)); put(linh3, 1.75, 0, -1.0, { expr: 'stern', armR: 44, elbowR: 70, armL: 34, elbowL: 90 }); hold(P.sp3, 44, 70, 1, 0.1);
    camMove([-0.6, 1.4, 5.0], [0.1, 1.4, 4.8], [-0.2, 1.35, 0], [0.3, 1.35, 0], 50, 50, k);
  }, { shift: 0.045 }),
  shot('S5c punished exactly alike', (t, lt, dur, q) => {
    const a = q('y như') - 0.05, k = pop(t, a, 0.16); nguc({ gong: [[-0.68, 0.885, 0.34], [0.68, 0.885, 0.34]] }); put(gia, -0.68, 0, 0.3, { expr: 'worried', armL: 60, elbowL: 100, armR: 60, elbowR: 100, tilt: k ? 8 : 0 }); hold(P.toG, 60, 100, 0, -0.12); put(trai, 0.68, 0, 0.3, { expr: k ? 'awe' : 'worried', armL: 60, elbowL: 100, armR: 60, elbowR: 100, tilt: k ? -8 : 0 }); hold(P.dxT, 60, 100, 1, -0.1); put(luc, 0, 0, -0.9, { expr: 'smug', armL: 100, elbowL: 10, armR: 100, elbowR: 10 });
    camMove([0, 1.45, 5.2], [0, 1.45, 4.75], [0, 1.4, 0], [0, 1.4, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.045 }),
  shot('S5d he looks at his honest coin', (t, lt, dur) => {
    nguc({}); put(trai, 0, 0, 0.7, { expr: lt < 0.7 ? 'neutral' : 'worried', armR: 66, elbowR: 88, armL: 30, elbowL: 110, tilt: -5 }); hold(P.dxT, 66, 88, 1, -0.14, 6 * Math.sin(t * 3)); camMove([0.2, 1.4, 4.0], [0.15, 1.42, 3.45], [0.08, 1.32, 0.7], [0.08, 1.35, 0.7], 49, 49, ease(lt / dur));
  }, { shift: 0.045, fg: [['torch', -0.86, 0.66, 2.2, 0.5]] }),
  shot('S5e and becomes a criminal', (t, lt, dur, q) => {
    const a = q('tội phạm') - 0.02, y = drop(t, a - 0.12, 3.2, 0.885, 0.13); nguc({ gong: [[0, y, 0.75]] }); put(trai, 0, 0, 0.7, { expr: t > a ? 'gag' : 'awe', armL: 60, elbowL: 100, armR: 60, elbowR: 100, lean: shout(t, a) }); put(linh1, 1.3, 0, -0.1, { expr: 'smug', ...X() }); put(linh2, -1.3, 0, -0.1, { expr: 'stern', ...X() }); camMove([0, 1.4, 4.9 + shake(t, a)], [0, 1.4, 4.6], [0, 1.42, 0.5], [0, 1.42, 0.5], 50, 50, ease(lt / dur));
  }, { shift: 0.045 }),
  // ---------- the forger in the mountains ----------
  shot('S6a fake notes blow out of the mountains', (t, lt, dur) => {
    nui({}, [0, 1.5, -3, 11]); paperWind(lt + 2, { c: [0.4, 3.0, -1.5], box: [6, 4.4, 4], n: 26, s: 1.4, v: 1.6, fall: -0.3 }); put(nong, -0.9, 0, 0.6, { expr: 'awe', armR: 110, elbowR: 30, armL: 30, elbowL: 30 }); put(xanh, 0.85, 0, 0.9, { expr: 'worried', armL: 60, elbowL: 100, armR: 30, elbowR: 30 });
    camMove([0.4, 1.4, 7.6], [0, 1.6, 6.6], [0, 3.1, -4], [0, 2.7, -4], 54, 54, ease(lt / dur));
  }, { shift: 0.05, fg: [['dan', 0.05, 0.87, 3, 0.62]] }),
  shot('S6b Nguyen Nhu Cai slips away uphill', (t, lt, dur) => {
    const k = lt / dur; nui({ line: false }); put(cai, lerp(0.9, -0.1, k), 0, lerp(1.6, 0.4, k), { expr: Math.sin(t * 5) > 0.2 ? 'worried' : 'smug', walk: t * 11, armR: 60, elbowR: 90, armL: 50, elbowL: 40, lean: -9 }); hold(P.xapC, 60, 90, 1, -0.14); paperWind(lt, { c: [lerp(2.3, 1.3, k), 1.1, 0.0], box: [2.0, 1.3, 0.6], n: 8, s: 1, v: -2, fall: 1.4 });
    camMove([0.9, 1.45, 6.1], [0.3, 1.5, 5.3], [0.4, 1.7, 0], [0, 1.6, -0.4], 51, 51, k);
  }, { shift: 0.05 }),
  shot('S6c printing his own', (t, lt, dur) => {
    const h = Math.abs(Math.sin(lt * 7)); nui({}, [0, 1, -3, 5]); put(cai, -0.15, 0, -2.35, { expr: 'laugh', laugh: true, armR: lerp(40, 70, h), elbowR: lerp(50, 80, h), armL: 62, elbowL: 80 }); hold(P.mocC, lerp(40, 70, h), lerp(50, 80, h), 1, -0.05); hold(P.toC, 62, 80, 0, -0.18, 5 * Math.sin(t * 5)); put(nong, 1.25, 0, -2.6, { expr: 'happy', armL: 50, elbowL: 60, armR: 50, elbowR: 60 });
    camMove([0.1, 1.4, 1.9], [0, 1.4, 1.5], [0, 1.55, -3], [0, 1.52, -3], 51, 51, ease(lt / dur));
  }, { shift: 0.045 }),
  shot('S6d more than ten thousand gather', (t, lt, dur) => {
    nui({ mob: true, cave: false }, [0, 2, -4, 11]); put(cai, 0, 0.0, 0.5, { expr: 'talk', armR: 150, elbowR: 10, armL: 70, elbowL: 88 }); camMove([0, 1.5, 5.8], [0, 2.4, 7.6], [0, 1.9, -1], [0, 2.7, -4], 52, 54, ease(lt / dur));
  }, { shift: 0.055, fg: [['dan', 0.0, 0.86, 3, 0.62]] }),
  shot('S6e the court sends its army', (t, lt, dur) => {
    const k = lt / dur; nui({ army: [0, 0, lerp(-2.0, 0.4, k)], cave: false }, [0, 1.5, -2, 9]); put(linh1, -0.62, 0, lerp(0.2, 1.8, k), { expr: 'stern', walk: t * 9, armR: 44, elbowR: 70, armL: 34, elbowL: 40 }); hold(P.sp1, 44, 70, 1, 0.1); put(linh2, 0.62, 0, lerp(0.2, 1.8, k), { expr: 'stern', walk: t * 9 + 1.5, armR: 44, elbowR: 70, armL: 34, elbowL: 40 }); hold(P.sp2, 44, 70, 1, 0.1); W.dust.set({ c: [0, 0.4, 1], box: [5, 0.9, 3], amount: 0.35, size: 0.8, wind: 0.6, color: '#E9D0A0' }, t);
    camMove([0.5, 1.2, 6.6], [0.2, 1.25, 6.5], [0, 1.9, -1], [0, 1.8, -1], 52, 52, k);
  }, { shift: 0.05, fg: [['linh', 0.05, 0.86, 3, 0.6]] }),
  shot('S6f the mountain is quiet', (t, lt, dur) => {
    nui({ line: false, fire: false }, [0, 1, -3, 5]); put(linh1, 0, 0, -2.1, { expr: 'smug', armR: 44, elbowR: 70, armL: 70, elbowL: 88 }); hold(P.sp1, 44, 70, 1, 0.1); put(linh3, -1.15, 0, -2.6, { expr: 'happy', armL: 130, elbowL: 10, armR: 44, elbowR: 70 }); hold(P.sp3, 44, 70, 1, 0.1); put(linh2, 1.2, 0, -2.6, { expr: 'happy', armL: 34, elbowL: 40, armR: 130, elbowR: 10 }); fg([['flag', 1.7, 0, -3, 0.8]]);
    paperWind(lt + 1, { c: [0, 0.8, -1.8], box: [4, 1.6, 1.4], n: 10, s: 0.9, v: 0.8, fall: 0.5 }); camMove([0, 1.35, 2.7], [0, 1.4, 2.3], [0, 1.55, -2.6], [0, 1.52, -2.6], 51, 51, ease(lt / dur));
  }, { shift: 0.045 }),
  // ---------- the market says no ----------
  shot('S7a but the market is another matter', (t, lt, dur) => {
    cho({}); put(nau, -1.6, 0, -1.75, { expr: 'stern', ...X() }); put(ba, 0, 0, -2.05, { expr: 'stern', ...X() }); put(xanh, 1.6, 0, -1.75, { expr: 'stern', ...X() }); put(linh1, 0.42, 0, 0.7, { expr: 'worried', armR: 44, elbowR: 70, armL: 40, elbowL: 130 }); hold(P.sp1, 44, 70, 1, 0.1); camMove([0.3, 1.9, 6.4], [0, 1.75, 5.4], [0, 1.65, -1], [0, 1.55, -1], 53, 53, ease(lt / dur));
  }, { shift: 0.055, fg: [['dan', 0.05, 0.85, 3, 0.62]] }),
  shot('S7b every trader shakes his head', (t, lt, dur, q) => {
    const w = t > q('lắc đầu') - 0.3; cho({}); put(ba, 0, 0, -0.3, { expr: 'stern', tilt: w ? no(t) * 1.4 : 0, armL: 70, elbowL: 88, armR: w ? 80 : 70, elbowR: w ? 80 + 20 * Math.sin(t * 14) : 88 }); put(nong, -1.02, 0, -0.55, { expr: 'sick', tilt: w ? no(t, 1) : 0, ...X() }); put(xanh, 1.05, 0, -0.55, { expr: 'stern', tilt: w ? no(t, 2.4) : 0, ...X() }); put(gia, -0.55, 0, 1.1, { expr: 'worried', armL: 60, elbowL: 70, armR: 24, elbowR: 24, lean: -4 }); hold(P.toG, 60, 70, 0, -0.16, 5 * Math.sin(t * 8));
    camMove([0.45, 1.5, 5.1], [0.35, 1.5, 4.5], [0.05, 1.45, 0], [0.1, 1.45, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S7c 1403: Ho is on the throne now', (t, lt, dur) => {
    court(); put(ho2, 0, 0.74, -2.0, { expr: 'stern', armL: 34, elbowL: 40, armR: 60, elbowR: 90 }); put(lam, -1.55, 0, -0.6, { expr: 'worried', armL: 40, elbowL: 90, armR: 40, elbowR: 90, lean: 14 }); put(luc, 1.55, 0, -0.6, { expr: 'worried', armL: 40, elbowL: 90, armR: 40, elbowR: 90, lean: -14 }); camMove([0, 1.5, 5.2], [0, 1.6, 4.0], [0, 2.0, -2.2], [0, 2.0, -2.2], 52, 52, ease(lt / dur));
  }, { shift: 0.055, fg: [['linh', 0.0, 0.86, 3, 0.6]] }),
  shot('S7d a new law', (t, lt, dur, q) => {
    const a = q('luật mới') - 0.05; court(); put(ho2, 0, 0, 0.6, { expr: t > a ? 'talk' : 'stern', armL: 62, elbowL: 76, armR: t > a ? 100 : 40, elbowR: t > a ? 40 : 60, hitAt: a }); hold(P.chieu, 62, 76, 0, -0.12, 3 * Math.sin(t * 4)); camMove([-0.2, 1.4, 4.7], [-0.15, 1.42, 4.1], [-0.05, 1.42, 0.6], [-0.05, 1.42, 0.6], 50, 50, ease(lt / dur));
  }, { shift: 0.045, fg: [['lantern', 0.82, 0.3, 2.2, 0.5]] }),
  shot('S8a refusing paper: a crime', (t, lt, dur, q) => {
    const a = q('có tội') - 0.02; cho({ law: t > a - 0.3 ? { che: [-0.35, drop(t, a - 0.16, 5.4, 2.3, 0.16), 0.1, 0.06] } : {} }); put(nau, -0.95, 0, 0.1, { expr: t > a ? 'awe' : 'stern', armL: 50, elbowL: 90, armR: 80, elbowR: 70 + 20 * Math.sin(t * 14) * (t < a), lean: -4 }); put(quanD, 0.85, 0, 0.3, { expr: 'talk', armL: 92, elbowL: 4, armR: 70, elbowR: 88, lean: -5 });
    camMove([0.2, 1.45, 5.3 + shake(t, a)], [0.05, 1.5, 4.8], [0, 1.62, 0], [-0.05, 1.62, 0], 51, 51, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S8b raising prices: a crime', (t, lt, dur, q) => {
    const a = q('có tội') - 0.02; cho({ law: t > a - 0.3 ? { gia: [0.35, drop(t, a - 0.16, 5.4, 2.3, 0.16), 0.1, -0.06] } : {} }, 'dusk'); put(ba, 0.95, 0, 0.1, { expr: t > a ? 'awe' : 'smug', armR: t > a ? 50 : 130, elbowR: t > a ? 90 : 10, armL: 40, elbowL: 50, lean: 4 }); put(quanD, -0.85, 0, 0.3, { expr: 'talk', armR: 92, elbowR: 4, armL: 70, elbowL: 88, lean: 5 });
    camMove([-0.3, 1.45, 4.8 + shake(t, a)], [-0.05, 1.5, 5.0], [0, 1.62, 0], [0.05, 1.62, 0], 51, 51, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S8c closing up: also a crime', (t, lt, dur, q) => {
    const a = q('cửa hàng') - 0.25, b = q('có tội') - 0.02, k = (i) => ease(clamp01((t - a - i * 0.09) / 0.18)); cho({ shut: [k(0), k(1), k(2), k(3), k(4)], law: t > b - 0.3 ? { dong: [0, drop(t, b - 0.16, 5.4, 2.25, 0.16), 0.0, 0.04, 1.2] } : {} }); put(xanh, -1.05, 0, 0.2, { expr: t > b ? 'awe' : 'worried', armL: 60, elbowL: 100, armR: 60, elbowR: 100 }); put(nong, 1.05, 0, 0.2, { expr: t > b ? 'awe' : 'worried', armL: 60, elbowL: 100, armR: 60, elbowR: 100 });
    camMove([0, 1.7, 6.2 + shake(t, b, 0.08)], [0, 1.65, 5.7], [0, 1.6, -0.5], [0, 1.6, -0.5], 53, 53, ease(lt / dur));
  }, { shift: 0.055, fg: [['linh', 0.05, 0.86, 3, 0.6]] }),
  shot('S8d "do not want to sell? you will sell!"', (t, lt, dur, q) => {
    const b = q('cũng phải bán'), k = ease(clamp01((t - b + 0.1) / 0.15)); cho({ shut: [1, 1, 1, 1, 1] }); put(quanD, 0.5, 0, 0.7, { talk: 'talk', exprTalk: 'talk', expr: 'stern', armL: lerp(50, 84, k), elbowL: lerp(70, 34, k), armR: 70, elbowR: 88, lean: -10 * k }); hold(P.toD, lerp(50, 84, k), lerp(70, 34, k), 0, -0.12); put(nau, -0.78, 0, 0.35, { expr: k > 0.5 ? 'awe' : 'stern', armL: 40, elbowL: 60, armR: 50, elbowR: 100, lean: -12 * k }); put(linh2, 1.5, 0, -0.2, { expr: 'stern', armL: 34, elbowL: 40, armR: 44, elbowR: 70 }); hold(P.sp2, 44, 70, 1, 0.1);
    camMove([0.1, 1.4, 4.9 + shake(t, b)], [0, 1.4, 4.2], [-0.05, 1.42, 0.4], [-0.1, 1.42, 0.4], 50, 50, ease(lt / dur));
  }, { shift: 0.045 }),
  // ---------- why ----------
  shot('S9a why force them?', (t, lt, dur) => {
    cho({ shut: [1, 1, 1, 1, 1], empty: true }, 'dusk'); put(gia, 0, 0, 0.8, { expr: 'worried', armL: 76, elbowL: 60, armR: 76, elbowR: 60, tilt: 6 * Math.sin(t * 4) }); hold(P.toG, 76, 60, 0, -0.14, 6 * Math.sin(t * 5)); camMove([0, 1.4, 4.4], [0, 1.42, 3.8], [0, 1.34, 0.8], [0, 1.36, 0.8], 50, 50, ease(lt / dur));
  }, { shift: 0.045, fg: [['lantern', 0.82, 0.3, 2.2, 0.55]] }),
  shot('S9b melt a coin and it is still copper', (t, lt, dur, q) => {
    const a = q('vẫn còn') - 0.05, s = t - lt, k = ease(clamp01((t - a) / 0.35)), coins = []; for (let i = 0; i < 5; i++) { const u = clamp01((lt - 0.08 - i * 0.17) / 0.38); coins.push(u < 1 ? [lerp((i - 2) * 0.32, (i - 2) * 0.1, u), lerp(4.6, 1.4, u * u), 0.1, u * 9 + i] : null); }
    stage({ pot: [0, 0.0, 0], coins, ingot: k > 0 ? [0, lerp(1.35, 2.35, k) + 0.04 * Math.sin(t * 4), 0.3, 1.15 * k] : null, dong: k > 0 ? [0, drop(t, a, 7, 3.7, 0.22), 0] : null }); put(trai, -1.42, 0, 0.3, { expr: k ? 'happy' : 'neutral', armR: 90, elbowR: 30, armL: 30, elbowL: 30 }); put(xanh, 1.42, 0, 0.3, { expr: k ? 'awe' : 'neutral', armL: 90, elbowL: 30, armR: 30, elbowR: 30 });
    camMove([0, 1.9, 8.0], [0, 1.95, 7.3], [0, 2.05, 0], [0, 2.05, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.07 }),
  shot('S9c paper is worth only trust', (t, lt, dur, q) => {
    const a = q('đáng giá') - 0.1, l = q('lòng tin') - 0.08; const b = clamp01((t - a) / 0.8); stage({ note: b < 1 ? [0, 1.55 - 0.45 * b, 0.1, 0.05 * Math.sin(t * 4), 1 - 0.85 * b, 1 - 0.75 * b] : null, fire: t > a - 0.35 ? [0, -0.75, 0.35, 1.0 * Math.min(1, (t - a + 0.35) * 4) * (1 - 0.7 * clamp01((t - a - 0.8) / 0.4))] : null, ash: b > 0.75 ? [0, 0.42, 0.2, 1.1] : null, tin: t > l - 0.05 ? [0, drop(t, l, 7, 3.55, 0.2), 0] : null }); put(ba, -1.35, 0, 0.3, { expr: b > 0.2 ? 'awe' : 'neutral', armL: 40, elbowL: 40, armR: 60, elbowR: 100 }); put(nau, 1.35, 0, 0.3, { expr: b > 0.2 ? 'worried' : 'neutral', armL: 60, elbowL: 100, armR: 40, elbowR: 40 });
    camMove([0.2, 1.8, 7.6], [0, 1.9, 7.0], [0, 1.95, 0], [0, 1.95, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.07 }),
  shot('S9d trust cannot be ordered', (t, lt, dur, q) => {
    const a = q('không ra lệnh'), k = clamp01((t - a) / 0.42); stage({ tin: [0.3 * k, lerp(3.35, 0.95, k * k) + (k >= 1 ? 0.06 * Math.abs(Math.sin((t - a - 0.42) * 16)) * Math.exp(-(t - a - 0.42) * 7) : 0), 0.0, -0.3 * k], crack: k >= 1 }); W.stage.g.visible = true; put(ho2, lerp(-0.55, -1.2, k), 0, 0.5, { expr: k > 0.5 ? 'awe' : 'talk', armR: k > 0.5 ? 50 : 135, elbowR: k > 0.5 ? 100 : 6, armL: k > 0.5 ? 50 : 70, elbowL: k > 0.5 ? 100 : 88, hitAt: t - lt + 0.3 });
    camMove([0, 1.6, 6.7 + shake(t, a + 0.42, 0.08)], [0, 1.6, 6.1], [0, 1.95, 0], [0, 1.75, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.06 }),
  // ---------- the end of the Ho ----------
  shot('S10a the dynasty falls', (t, lt, dur, q) => {
    const f = q('sụp đổ') - 0.1, k = clamp01((t - f) / 0.4), b = Math.abs(Math.cos(Math.min(1, k) * Math.PI * 1.5)) * (1 - k); court({ crown: true, fall: 0.2 * ease(k) }); W.court.cr.position.set(lerp(0, 0.75, k), k < 1 ? lerp(1.9, 0.02, k * k) + 0.35 * b * (k > 0.7) : 0.02, lerp(-1.6, 0.9, k)); W.court.cr.rotation.z = -1.35 * ease(k); W.court.cr.scale.setScalar(1.3); put(lam, -1.5, 0, 0.1, { expr: 'awe', armL: 60, elbowL: 100, armR: 60, elbowR: 100, lean: -10 * k }); put(luc, 1.6, 0, -0.2, { expr: 'awe', armL: 60, elbowL: 100, armR: 60, elbowR: 100, lean: 10 * k, walk: k > 0 ? t * 10 : undefined });
    if (k > 0.4) W.dust.set({ c: [0, 1, -2], box: [5, 2, 2], amount: 0.4, size: 0.9, color: '#D9A070' }, t); paperWind(lt + 1, { c: [0, 1.6, 0], box: [5, 3, 2], n: 14, s: 1, v: 0.7, fall: 1 }); camMove([0, 1.8, 5.6 + shake(t, f + 0.35, 0.09)], [0, 1.6, 5.0], [0, 1.9, -1.6], [0, 1.65, -1.6], 53, 53, ease(lt / dur));
  }, { shift: 0.055 }),
  shot('S10b the notes are litter', (t, lt, dur) => {
    cho({ shut: [1, 1, 1, 0, 1], empty: true, trash: true }, 'ruin'); paperWind(lt + 4, { c: [0, 1.1, -0.85], box: [5.4, 2.2, 0.7], n: 16, s: 1.0, v: 2.4, fall: 0.2 }); put(gia, -0.35, 0, 0.2, { expr: 'worried', armL: 40, elbowL: 40, armR: 80, elbowR: 60 + 20 * Math.sin(t * 8), lean: 5 }); put(ba, 0.95, 0, -0.4, { expr: 'sick', armL: 30, elbowL: 40, armR: 60, elbowR: 100 });
    camMove([0.8, 1.25, 5.3], [0.2, 1.3, 5.1], [0, 1.4, 0], [0, 1.4, 0], 52, 52, ease(lt / dur));
  }, { shift: 0.05 }),
  // ---------- today ----------
  shot('S11a today: an empty case', (t, lt, dur, q) => {
    const a = q('một tờ nào'); dat({ kinh: [0, 0, -1.4] }); put(kc1, -1.08, 0, -1.0, { expr: t > a ? 'worried' : 'neutral', armL: t > a ? 76 : 30, elbowL: t > a ? 60 : 30, armR: t > a ? 76 : 60, elbowR: t > a ? 60 : 60, tilt: t > a ? 6 * Math.sin(t * 5) : 0 }); put(kc2, 1.08, 0, -1.0, { expr: 'awe', armL: 60, elbowL: 100, armR: 30, elbowR: 30, lean: -5 });
    camMove([0.3, 1.6, 4.6], [0, 1.6, 3.7], [0, 1.45, -1.5], [0, 1.38, -1.5], 52, 52, ease(lt / dur));
  }, { shift: 0.055, fg: [['reeds', -0.8, 0.86, 2.6, 1.0], ['reeds', 0.85, 0.88, 2.6, 1.0]] }),
  shot('S11b down through the soil', (t, lt, dur) => {
    const u = easeIO(clamp01(lt / dur)), y = lerp(0.6, -3.7, u); dat({ kinh: [0, 0, -1.4], glow: 0.4 }, [0, y, 0, 6]); put(kc1, -1.25, 0, -1.1, { expr: 'awe', armL: 40, elbowL: 40, armR: 40, elbowR: 40 }); camMove([0, y, 5.4], [0, y, 5.4], [0, y - 0.1, 0], [0, y - 0.1, 0], 53, 53, 0);
  }, { shift: 0.05 }),
  shot('S11c jars of old coins come up', (t, lt, dur, q) => {
    const a = q('những hũ') - 0.05, k = ease(clamp01((t - a) / 0.35)); dat({ open: k, glow: 0.4 * k }, [0, -4, 0.5, 4]); put(kc1, -1.22, -5.2, 0.7, { expr: k > 0.4 ? 'awe' : 'neutral', armR: k > 0.4 ? 60 : 50, elbowR: k > 0.4 ? 100 : 20 + 20 * Math.sin(t * 12), armL: 30, elbowL: 50, lean: 7 }); put(kc2, 1.28, -5.2, 0.55, { expr: k > 0.4 ? 'happy' : 'neutral', armL: 60, elbowL: 30, armR: 40, elbowR: 40, lean: -7 });
    camMove([0.3, -3.7, 5.8], [0.05, -3.75, 5.1], [0, -3.85, 0.6], [0, -3.85, 0.6], 52, 52, ease(lt / dur));
  }, { shift: 0.05 }),
  shot('S11d not one note is left', (t, lt, dur, q) => {
    const a = q('không còn') - 0.1; dat({ glow: 0.5 }, [0, -2, 0, 4]); const sh = W.dat.shreds; sh.forEach((m, i) => { const k = clamp01((t - a - i * 0.05) / 0.45); m.scale.setScalar(Math.max(0.001, 1 - k)); m.rotation.z = ((i * 47 % 11) - 5) * 0.16 + k * 0.8; }); camMove([0.15, -1.6, 4.1], [0, -1.75, 3.6], [0, -2.05, 0], [0, -2.05, 0], 50, 50, ease(lt / dur));
  }, { shift: 0.04 }),
  shot('S11e but the thing they banned hiding', (t, lt, dur) => {
    dat({ glow: 0.25, side: false, gone: true }, [0, -4, 0.5, 4]); put(kc1, 0.95, -5.2, 0.2, { expr: 'cool', armL: 66, elbowL: 40, armR: 70, elbowR: 88 }); camMove([-0.3, -4.0, 4.6], [-0.05, -4.05, 3.9], [0.15, -4.05, 0.7], [0.08, -4.12, 0.7], 50, 50, ease(lt / dur));
  }, { shift: 0.045 }),
  shot('S11f is still a jar full', (t, lt, dur) => {
    const k = ease(clamp01(lt / 0.22)); dat({ open: k < 1 ? k : 2, glow: k * 0.5, side: true, gone: true }, [0, -4, 0.5, 4]); camMove([0, -3.45, 3.7], [0, -3.5, 3.1], [0, -4.1, 0.7], [0, -4.1, 0.7], 50, 50, ease(lt / dur));
  }, { shift: 0.06 }),
];
