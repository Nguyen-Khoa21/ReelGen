// Every shot of "The Ghost Army", in script order. Times inside a shot come from the spoken words (q).
import * as E from './engine.js';
import { shot } from './timeline.js';
import { gi, painter, radioman, frenchA, frenchB, german, spy, waiter, students, officer, prop } from './cast.js';
const { put, camMove, fitShadow, sky, applyPreset, ease, easeIO, clamp01, lerp, d2r, PRESETS } = E;
PRESETS.norm = { ...PRESETS.day, skyTop: '#2F86E8', skyBot: '#D8F0FF', sun: '#FFF0CC', sunI: 3.1, hs: '#CFE6FF', hg: '#A8B060', hI: 0.95, fog: '#D6ECFF', fogN: 50, fogF: 300 };
PRESETS.dawn = { ...PRESETS.day, skyTop: '#4F78C8', skyBot: '#FFD9A8', sun: '#FFDCA8', sunI: 2.9, hs: '#D6DEFF', hg: '#B08A60', hI: 0.95, fog: '#FBDDB8', fogN: 45, fogF: 260, lift: '#3A3A80' };
PRESETS.night = { ...PRESETS.day, skyTop: '#0F1C4E', skyBot: '#3F5FA8', sun: '#BFD4FF', sunI: 1.9, hs: '#7F9CE8', hg: '#2E4A5A', hI: 0.95, fog: '#34508E', fogN: 16, fogF: 90, bloom: 0.26, tint: '#C6D4FF', lift: '#22306E', cOp: 0.15, cloud: '#7F96D8', discK: 0, rays: 0, vig: 0.3 };
PRESETS.tentp = { ...PRESETS.room, sun: '#FFE9BE', sunI: 2.5, hI: 1.1 };
const pre = (k) => applyPreset(0, k, k);
const pop = (t, a, d = 0.16) => { const k = clamp01((t - a) / d); return k <= 0 ? 0 : k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) - (1 - k) * (1 - k) : 1; };
const shake = (t, a, amp = 0.05) => (t > a ? amp * Math.sin((t - a) * 60) * Math.exp(-(t - a) * 9) : 0);
const hold = (m, arm, elbow, side, g = 0, extra = 0) => { const a = (side ? 1 : -1) * d2r(arm + elbow); m.visible = true; m.rotation.z = -a + d2r(extra); m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
const armR = (arm, el) => ({ armR: arm, elbowR: el }), armL = (arm, el) => ({ armL: arm, elbowL: el }), arms = (a, e) => ({ armR: a, elbowR: e, armL: a, elbowL: e });
const W = E.world, UP = arms(158, 6), smoke = (o, t) => W.dust.set({ box: [3, 2.4, 1], amount: 0.8, size: 0.9, wind: 0.5, fall: -0.8, color: '#F4F0E8', ...o }, t);
// four soldiers carrying a tank: centre (x, z), lifted by h, turned by a; walk = steps/s
const LIFT = 1.86, SPOT = [[-1.0, 0.98], [0.95, 0.98], [-1.05, -0.92], [1.0, -0.92]];
const carry = (t, x, z, h, a, pose = {}, one = (i) => ({})) => { SPOT.forEach(([dx, dz], i) => { const c = Math.cos(a), s = Math.sin(a); put(gi[i], x + dx * c + dz * s, 0, z - dx * s + dz * c, { expr: 'content', ...arms(lerp(96, 158, h), lerp(30, 6, h)), ...pose, ...one(i) }); }); };

export const shots = [
  // ---------- 1. the hook ----------
  shot('S1a four men lift a tank', (t, lt, dur, q) => {
    const F = W.field, u = ease(lt / dur), h = lerp(0.84, 1, easeIO(clamp01((t - q('picked up') + 0.25) / 0.6))); W.show('field'); pre('norm');
    F.set(t, { tank: [-0.25, lerp(0.95, LIFT, h) + 0.02 * Math.sin(t * 5), 0, -0.5, 0.02 * Math.sin(t * 3)] });
    camMove([0.5, 1.5, 9.4], [0.25, 1.35, 8.4], [0.1, 1.95, 0], [0.05, 2.0, 0], 52, 50, u);
    carry(t, 0, 0, h, -0.5, {}, (i) => ({ expr: ['smug', 'happy', 'content', 'cool'][i], blink: i !== 0 })); fitShadow(0, 1.5, 0, 7); sky.at = [90, 120, -300];
  }),
  shot('S1b turned round by hand', (t, lt, dur) => {
    const F = W.field, u = ease(lt / dur), a = -0.5 + Math.PI * easeIO(clamp01(lt / dur * 1.08)); W.show('field'); pre('norm');
    F.set(t, { tank: [0, LIFT + 0.05 * Math.abs(Math.sin(lt * 9)), 0, a, 0.03 * Math.sin(lt * 9)] });
    camMove([-1.1, 4.7, 8.4], [0.5, 4.3, 8.0], [0, 1.6, 0], [0, 1.65, 0], 54, 52, u);
    carry(t, 0, 0, 1, a, { walk: 3.2 }, (i) => ({ expr: i % 2 ? 'happy' : 'content' })); fitShadow(0, 1.5, 0, 7); sky.at = [90, 120, -300];
  }),
  shot('S1c two Frenchmen', (t, lt, dur, q) => {
    const F = W.field, u = ease(lt / dur), see = q('saw'); W.show('field'); pre('norm'); F.set(t, { tank: null, bikes: [[-0.95, 0.1], [1.0, -0.1]] });
    camMove([0.05, 1.25, 5.2], [0.03, 1.4, 4.3], [0, 1.4, -1], [0, 1.55, -1], 52, 50, u);
    put(frenchA, -0.5, 0, 0.55, { expr: t > see - 0.1 ? 'awe' : 'neutral', ...armR(28, 40), ...armL(24, 30), hitAt: see - 0.1, blink: t < see - 0.2 }); put(frenchB, 0.5, 0, 0.35, { expr: t > see ? 'awe' : 'neutral', ...armR(t > see ? 118 : 30, t > see ? 60 : 30), ...armL(26, 34), hitAt: see, blink: false });
    fitShadow(0, 1.2, 0, 5); sky.at = [90, 120, -300];
  }),
  // ---------- 2. who they were ----------
  shot('S2a the tank was rubber', (t, lt, dur, q) => {
    const F = W.field, u = ease(lt / dur), r = q('rubber'), k = easeIO(clamp01(lt / (r - (t - lt) + 0.1))); W.show('field'); pre('norm'); F.set(t, { tank: [0.1, 0, -0.7, -0.6] }); F.tank.fill(Math.min(1, 0.12 + 0.88 * k)); F.tank.wob(t, t > r ? Math.exp(-(t - r) * 1.2) : 0.6);
    camMove([-0.1, 1.5, 7.6], [0, 1.45, 6.8], [0, 1.3, 0], [0, 1.35, 0], 52, 50, u); put(gi[1], -1.0, 0, 1.15, { expr: 'smug', ...armR(74, 6), ...armL(24, -50), tilt: -3 }); fitShadow(0, 1.2, 0, 6); sky.at = [90, 120, -300];
  }),
  shot('S2b the soldiers were artists', (t, lt, dur) => {
    const S = W.school, u = ease(lt / dur), b = 10 * Math.sin(t * 9); W.show('school'); pre('room'); S.set(t, { close: true });
    camMove([0.12, 1.35, 6.3], [0.14, 1.4, 5.7], [0.24, 1.5, 0], [0.26, 1.55, 0], 50, 48, u); put(painter, -0.45, 0, 0.7, { expr: 'happy', ...armR(70 + b, 14), ...armL(34, 62), tilt: 4 }); hold(prop.brush, 70 + b, 14, 1, 0.1, 40); hold(prop.palette, 34, 62, 0, 0, 0); fitShadow(0, 1.4, 0, 5, E.ROOM_SUN);
  }),
  shot('S2c the art schools', (t, lt, dur, q) => {
    const S = W.school, u = ease(lt / dur), a = q('recruiting'); W.show('school'); pre('room'); S.set(t, { poster: pop(t, a) });
    camMove([0.2, 1.6, 6.4], [0.1, 1.6, 5.7], [0, 1.95, -1], [0, 2.0, -1], 52, 50, u); put(officer, 0.85, 0, 0.4, { expr: 'talk', talk: true, exprTalk: 'talk', ...armL(104, 14), ...armR(20, 14), lean: -2 });
    put(students[0], -1.05, 0, 0.1, { expr: 'happy', ...armR(20, 16), ...armL(t > a + 0.3 ? 150 : 24, 8) }); put(students[1], -0.28, 0, 0.35, { expr: 'awe', ...armR(t > a + 0.45 ? 152 : 24, 6), ...armL(20, 20) }); put(students[2], 1.55, 0, -1.2, { expr: 'happy', ...armR(20, 16), ...armL(22, 16) }); fitShadow(0, 1.4, 0, 6, E.ROOM_SUN);
  }),
  shot('S2d the secret unit', (t, lt, dur, q) => {
    const C = W.camp, u = ease(lt / dur); W.show('camp'); pre('norm'); C.set(t, { men: 0.2 + 1.1 * u, sign: pop(t, q('secret')) });
    camMove([0, 2.5, 6.6], [0, 3.2, 7.6], [0, 1.5, -2], [0, 1.55, -3], 54, 54, u); [[-1.15, 1.2], [0, 1.45], [1.15, 1.2]].forEach(([x, z], i) => put(gi[i], x, 0, z, { expr: ['stern', 'content', 'stern'][i], ...armR(i === 1 ? 126 : 20, i === 1 ? 74 : 12), ...armL(20, 12) })); fitShadow(0, 1.5, -2, 9); sky.at = [90, 120, -300];
  }),
  shot("S2e somebody else's army", (t, lt, dur, q) => {
    const C = W.camp, u = ease(lt / dur); W.show('camp'); pre('norm'); C.set(t, { tg: pop(t, q('somebody')) }); C.flat.rotation.x = -0.02 + 0.012 * Math.sin(t * 3);
    camMove([30.5, 1.55, 7.2], [30.2, 1.7, 6.3], [30, 2.3, -2], [30, 2.45, -2], 52, 50, u); put(gi[0], 28.95, 0, -0.6, { expr: 'smug', ...armR(24, 20), ...armL(76, 6), tilt: 3 }); put(gi[3], 31.0, 0, -0.5, { expr: 'worried', ...armR(120, 30), ...armL(24, 30), blink: false }); fitShadow(30, 1.5, -1, 7); sky.at = [330, 60, -200];
  }),
  // ---------- 3. how it worked ----------
  shot('S3a the enemy looks', (t, lt, dur) => {
    const R = W.rhine, u = ease(lt / dur); W.show('rhine'); pre('norm'); R.set(t, { ger: true });
    camMove([0.05, 1.1, 3.6], [0.05, 1.15, 3.0], [0, 1.6, -1], [0, 1.62, -1], 52, 50, u); put(german[0], 0, 0, 0.2, { expr: 'stern', ...arms(164, 84), blink: false }); const h = prop.binocs; hold(h, 164, 84, 1, 0, 0); h.position.z = 0.06; fitShadow(0, 1.2, -1, 6); sky.at = [90, 120, -300];
  }),
  shot('S3aa through the binoculars', (t, lt, dur) => {
    const I = W.insert, u = ease(lt / dur); W.show('insert'); pre('room'); I.set(t, {}); I.bt.fill(1); I.bt.wob(t, 0.8); const jx = 0.03 * Math.sin(t * 2.1), jy = 0.02 * Math.sin(t * 3.3); camMove([40 + jx, 1.75 + jy, 6.0], [40 + jx, 1.75 + jy, 5.4], [40, 1.72, 0], [40, 1.72, 0], 40, 40, u); fitShadow(40, 1, -1, 5);
  }),
  shot('S3b a balloon is silent', (t, lt, dur, q) => {
    const F = W.field, u = ease(lt / dur); W.show('field'); pre('norm'); F.set(t, { tank: [0.25, 0, -0.9, -0.75], sign: lt > 0.3 ? 1 : 0 }); F.sign.userData.tag.scale.setScalar(Math.max(0.01, pop(lt, 0.32))); F.tank.wob(t, 0.35);
    camMove([0.3, 1.5, 7.8], [0.2, 1.5, 7.1], [0.05, 1.7, 0], [0.05, 1.72, 0], 52, 50, u); put(gi[2], -1.0, 0, 1.0, { expr: 'worried', ...armR(24, 20), ...armL(82, 88), tilt: 6 }); fitShadow(0, 1.5, 0, 6); sky.at = [90, 120, -300];
  }),
  shot('S3c recording real tanks', (t, lt, dur) => {
    const F = W.field, u = lt / dur, x = lerp(2.4, 0.4, u); W.show('field'); pre('norm'); F.set(t, { tank: null, real: [x, 0.012 * Math.sin(t * 40), -1.5, Math.PI + 0.42], arcs: [0.1, 1.5, 0.2, Math.PI, 1.5] }); F.real.aim(0.04);
    camMove([0.1, 1.35, 4.8], [0.05, 1.4, 4.3], [0, 1.5, -1], [0, 1.52, -1], 52, 52, ease(u)); put(gi[0], -0.5, 0, 0.9, { expr: 'cool', ...armR(82, 6), ...armL(28, 100), lean: 3 }); hold(prop.mic, 82, 6, 1, -0.05, 62); W.dust.set({ c: [x + 1.2, 0.5, -1.2], box: [4.5, 1.4, 1.5], amount: 0.75, size: 0.9, wind: 1.2, fall: -0.2, color: '#E2C49A' }, t); fitShadow(0, 1.2, -1, 6); sky.at = [90, 120, -300];
  }),
  shot('S3d played through speakers', (t, lt, dur) => {
    const N = W.woods, u = ease(lt / dur); W.show('woods'); pre('night'); N.set(t, { at: [-0.1, 0, -1.0, -0.95], arcs: [0.55, 1.95, 0.9, -0.1, 1.5] }); camMove([0.35, 1.6, 7.6], [0.2, 1.6, 7.0], [0.2, 1.65, 0], [0.2, 1.68, 0], 52, 50, u);
    put(gi[4], -0.95, 0, 1.5, { expr: 'worried', ...arms(66, 112), blink: false, tilt: -4 }); fitShadow(0, 1.2, 0, 6); sky.at = [90, 160, -300];
  }),
  shot('S3e heard 15 miles away', (t, lt, dur, q) => {
    const M = W.map, u = ease(lt / dur); W.show('map'); pre('room'); M.set(t, { ring: easeIO(clamp01(lt / 0.55)), miles: pop(t, q('fifteen')) }); camMove([0, 5.6, 5.4], [0, 6.2, 5.9], [0, 0, 0.35], [0, 0, 0.35], 46, 46, u); fitShadow(0, 0, 0, 6, E.ROOM_SUN);
  }),
  shot('S3f no tracks', (t, lt, dur, q) => {
    const F = W.field, u = ease(lt / dur); W.show('field'); pre('norm'); F.set(t, { road: false, tank: [0.45, 0, -0.9, -0.55], sign: lt > 0.3 ? 2 : 0 }); F.sign2.userData.tag.scale.setScalar(Math.max(0.01, pop(lt, 0.32))); F.tank.wob(t, 0.3);
    camMove([-0.1, 1.9, 7.8], [0, 1.8, 7.1], [0.05, 1.6, 0], [0.05, 1.62, 0], 52, 50, u); put(gi[1], -1.0, 0, 1.0, { expr: 'worried', ...armR(24, 20), ...armL(120, 52), tilt: 8, lean: 4 }); fitShadow(0, 1.5, 0, 6); sky.at = [90, 120, -300];
  }),
  shot('S3g the bulldozer draws them', (t, lt, dur) => {
    const F = W.field, u = lt / dur, x = lerp(-0.6, 2.2, ease(u) * 0.4 + u * 0.6), a = 0.0; W.show('field'); pre('norm'); F.set(t, { road: false, tank: null, dozer: [x - 1.0, 0.015 * Math.sin(t * 45), 0, a], tr: [-9, x - 1.6, 0] }); F.g.updateMatrixWorld();
    camMove([2.0, 3.7, 7.4], [2.6, 3.3, 7.0], [0.2, 1.0, 0], [0.7, 1.1, 0], 52, 52, ease(u)); put(gi[3], x - 1.45, 0.72, 0.1, { expr: 'happy', ...armR(74, 20), ...armL(128, 30 + 20 * Math.sin(t * 10)) }); W.dust.set({ c: [x + 1.2, 0.35, 0.4], box: [1.6, 0.8, 2.2], amount: 0.45, size: 0.8, wind: 1, fall: -0.3, color: '#D9A868' }, t); fitShadow(0, 1, 0, 7); sky.at = [90, 120, -300];
  }),
  shot('S3h a balloon cannot talk', (t, lt, dur, q) => {
    const F = W.field, u = ease(lt / dur); W.show('field'); pre('norm'); F.set(t, { tank: [0.55, 0, -0.9, 2.45], bubble: 0 }); F.bubble.visible = true; F.bubble.scale.setScalar(Math.max(0.01, pop(t, q('talk') - 0.1))); F.bubble.position.set(0.55, 3.0, 0.1); F.tank.wob(t, 0.3);
    camMove([0, 1.15, 6.4], [0, 1.2, 5.8], [0.05, 1.75, 0], [0.05, 1.8, 0], 54, 52, u); put(gi[2], -0.85, 0, 0.9, { expr: 'neutral', ...armR(66, 108), ...armL(22, 20), tilt: 9, lean: 7 }); fitShadow(0, 1.5, 0, 6); sky.at = [90, 120, -300];
  }),
  shot('S3i the borrowed patch', (t, lt, dur) => {
    const I = W.insert, u = ease(lt / dur); W.show('insert'); pre('room'); I.set(t, { sew: lt / dur }); camMove([0.1, 1.75, 6.0], [0.1, 1.8, 5.5], [0.1, 1.7, 0], [0.1, 1.75, 0], 44, 44, u); fitShadow(0, 1.5, 0, 5);
  }),
  shot('S3j into the cafe', (t, lt, dur) => {
    const C = W.cafe, u = lt / dur; W.show('cafe'); pre('norm'); C.set(t, { table: false }); camMove([0.4, 1.6, 6.3], [0.15, 1.7, 5.6], [0, 1.9, -2], [0, 1.95, -2], 52, 50, ease(u));
    [0, 1, 3].forEach((k, i) => put(gi[k], lerp(-1.1 - i * 0.72, 0.45 - i * 0.72, u), 0, 0.5 - i * 0.12, { expr: ['smug', 'happy', 'cool'][i], ...armR(34, 24), ...armL(28, 20), walk: 3.4, lean: 3 })); put(waiter, 1.1, 0, -0.6, { expr: 'content', ...armR(24, 16), ...armL(72, 10) }); fitShadow(0, 1.5, -1, 7); sky.at = [90, 120, -300];
  }),
  shot('S3k talking too much', (t, lt, dur, q) => {
    const C = W.cafe, u = ease(lt / dur), a = q('far'), up = 100 + 6 * Math.sin(t * 7); W.show('cafe'); pre('norm'); C.set(t, { bub: [[-0.6, 2.5, 0.6, 0.85 * pop(t, a - 0.35)], null, [0.62, 2.95, 0.5, 0.85 * pop(t, a + 0.05)]] }); camMove([0, 1.4, 6.1], [0, 1.5, 5.6], [0, 1.65, 0], [0, 1.72, 0], 52, 50, u);
    put(gi[1], -0.82, 0, 0.7, { expr: 'talk', talk: true, exprTalk: 'talk', ...armL(28, 40), ...armR(58, 70) }); hold(prop.wine[0], 58, 70, 1, 0, 0); put(gi[3], 0.84, 0, 0.6, { expr: 'laugh', laugh: true, ...armR(up, 40), ...armL(50, 40) }); hold(prop.wine[1], up, 40, 1, 0, 0);
    put(spy, -0.2, 0, -0.7, { expr: 'stern', ...arms(44, 78), blink: false }); hold(prop.journal, 44, 78, 1, 0, 0); prop.journal.position.x -= 0.0; fitShadow(0, 1.5, 0, 5); sky.at = [90, 120, -300];
  }),
  // ---------- 4. the big one ----------
  shot('S4a the Rhine', (t, lt, dur, q) => {
    const R = W.rhine, u = ease(lt / dur); W.show('rhine'); pre('dawn'); R.set(t, { sign: pop(t, q('March') - 0.05) }); camMove([-0.4, 2.1, 8.4], [0.1, 2.0, 7.0], [0, 2.1, -4], [0, 2.15, -4], 54, 52, u);
    put(officer, -1.2, 0, 0.6, { expr: 'stern', ...armR(76, 4), ...armL(22, 14) }); put(gi[0], 1.25, 0, 0.5, { expr: 'worried', ...armR(22, 16), ...armL(24, 14) }); fitShadow(0, 1.5, -1, 8); sky.at = [-60, 60, -300];
  }),
  shot('S4b two divisions must cross', (t, lt, dur, q) => {
    const M = W.map, u = ease(lt / dur), a = q('had to cross'); W.show('map'); pre('room'); M.set(t, { arr: easeIO(clamp01((t - a) / 0.6)), de: pop(t, q('Rhine')) }); M.us.forEach((m, i) => { m.position.y = 0.4 * Math.max(0, 1 - lt / 0.22 + i * 0.4) ** 2; }); camMove([30.2, 6.8, 6.4], [30, 7.4, 6.8], [30, 0, 0.35], [30, 0, 0.25], 46, 46, u); fitShadow(30, 0, 0, 6, E.ROOM_SUN);
  }),
  shot('S4c the Germans wait', (t, lt, dur) => {
    const R = W.rhine, u = ease(lt / dur); W.show('rhine'); pre('dawn'); R.set(t, { ger: true }); camMove([0.2, 0.95, 6.2], [0.1, 0.9, 5.3], [0, 1.5, -1], [0, 1.6, -1], 54, 54, u);
    put(german[1], -0.02, 0, 0.9, { expr: 'stern', ...arms(28, 112) }); put(german[0], -1.0, 0, -0.1, { expr: 'stern', ...armR(24, 16), ...armL(24, 16) }); put(german[2], 1.0, 0, -0.1, { expr: 'stern', ...armR(24, 16), ...armL(24, 16) }); fitShadow(0, 1.5, -1, 7); sky.at = [-60, 60, -300];
  }),
  shot('S4d a thousand look like forty', (t, lt, dur, q) => {
    const C = W.camp, u = ease(lt / dur), a = q('to look like'), k = easeIO(clamp01((t - a) / 0.85)); W.show('camp'); pre('dawn'); C.set(t, { men: lerp(0.0, 1, k), sign: 0, num: lerp(1000, 40000, k) }); camMove([0, 1.5, 6.4], [0, 2.2, 6.9], [0, 2.2, -2], [0, 2.3, -2], 54, 54, u);
    [[-1.2, 1.0], [0.0, 1.35], [1.2, 1.0]].forEach(([x, z], i) => put(gi[i], x, 0, z, { expr: t > a ? ['smug', 'happy', 'cool'][i] : 'neutral', ...armR(t > a && i !== 0 ? 140 : 22, 14), ...armL(t > a && i !== 2 ? 140 : 22, 14), hitAt: a })); fitShadow(0, 1.5, -2, 9); sky.at = [-60, 60, -300];
  }),
  shot('S4e six hundred rubber tanks', (t, lt, dur, q) => {
    const B = W.big, u = ease(lt / dur); W.show('big'); pre('dawn'); B.set(t, { fill: clamp01(lt / (dur * 0.86)), sign: pop(t, q('six hundred')) }); camMove([-1.6, 5.2, 11.0], [0.6, 8.4, 12.6], [0, 2.4, -8], [0, 3.6, -14], 54, 54, u);
    fitShadow(0, 2, -8, 20); sky.at = [-60, 60, -300];
  }),
  shot('S4f fake orders on the air', (t, lt, dur) => {
    const R = W.radio, u = ease(lt / dur); W.show('radio'); pre('tentp'); R.set(t, lt); camMove([0.15, 1.5, 4.0], [0.05, 1.55, 3.4], [0, 1.6, -1], [0, 1.5, -1], 54, 52, u); put(radioman, 0, 0, -0.2, { expr: 'talk', talk: true, exprTalk: 'talk', ...armR(62, 46), ...armL(40, 80), tilt: 3 * Math.sin(t * 6) }); hold(prop.orders, 62, 46, 1, 0, 0); fitShadow(0, 1.5, -1, 5, E.ROOM_SUN);
  }),
  shot('S4g trucks that were not there', (t, lt, dur, q) => {
    const N = W.woods, u = ease(lt / dur); W.show('woods'); pre('night'); N.set(t, { at: [-1.5, 0, 0.6, 0.12], ghosts: 0.95 * clamp01((t - q('the sound')) / 0.4), arcs: [0.25, 1.9, 0.9, 0.15, 2.2] }); camMove([0.4, 3.3, 9.6], [0.4, 3.0, 8.6], [0, 1.5, -1], [0, 1.6, -1], 54, 52, u);
    put(gi[4], 1.0, 0, 2.2, { expr: 'smug', ...armR(60, 100), ...armL(26, 24), tilt: 5 * Math.sin(t * 6) }); fitShadow(0, 1.5, 0, 8); sky.at = [90, 160, -300];
  }),
  // ---------- 5. it works ----------
  shot('S5a the guns open fire', (t, lt, dur) => {
    const R = W.rhine, u = ease(lt / dur), f = (o) => { const k = (lt + o) % 0.62; return k < 0.3 ? 1 - k / 0.3 : 0; }; W.show('rhine'); pre('dawn'); R.set(t, { ger: true, fire: [f(0.55), f(0.22)] }); const s = 0.035 * (f(0.55) + f(0.22)) * Math.sin(t * 90);
    camMove([0.2 + s, 1.0 + s, 5.2], [0.1 + s, 1.0 + s, 4.6], [0, 1.6, -1], [0, 1.65, -1], 54, 54, u); put(german[1], -0.72, 0, 0.7, { expr: 'talk', talk: true, exprTalk: 'talk', ...armR(148, 6), ...armL(26, 20), blink: false }); smoke({ c: [0, 2.3, -0.4], box: [4.4, 2.2, 1], size: 0.8, amount: 0.42 }, t); fitShadow(0, 1.5, -1, 7); sky.at = [-60, 60, -300];
  }),
  shot('S5b on the balloons', (t, lt, dur) => {
    const F = W.field, u = lt / dur, hit = 0.03, k = clamp01((lt - hit) / 0.55); W.show('field'); pre('dawn'); F.set(t, { tank: [0.35, 0, -0.5, -0.55] }); F.tank.fill(1 - 0.86 * easeIO(k)); if (k > 0 && k < 1) F.tank.wob(t * 2, 1.4); const b = F.burst, pk = lt > hit && lt < 0.62 ? pop(lt, hit, 0.12) : 0; b.visible = pk > 0; b.scale.setScalar(Math.max(0.01, pk * 0.6)); b.position.set(0.32, 2.45, 0.9);
    const s = shake(lt, hit, 0.07); camMove([0.1 + s, 1.4 + s, 6.6], [0.1 + s, 1.35 + s, 6.1], [0, 1.45, 0], [0, 1.45, 0], 52, 52, u); put(gi[2], -1.0, 0, 0.9, { expr: lt > hit + 0.3 ? 'smug' : 'neutral', ...armR(lt > hit + 0.2 ? 60 : 24, lt > hit + 0.2 ? 70 : 20), ...armL(lt > hit + 0.2 ? 60 : 24, lt > hit + 0.2 ? 70 : 20) }); smoke({ c: [0.5, 1.0, -0.2], amount: 0.9 * k }, t); fitShadow(0, 1.5, 0, 6); sky.at = [-60, 60, -300];
  }),
  shot('S5c the real crossing', (t, lt, dur) => {
    const R = W.rhine, u = ease(lt / dur); W.show('rhine'); pre('dawn'); const B = [[-0.5 + lt * 0.35, -8.2, 0.28, 1.15], [3.0 + lt * 0.3, -13, 0.28, 1.2], [-4.4 + lt * 0.3, -14, 0.28, 1.2], [0.4 + lt * 0.3, -20, 0.28, 1.2]]; R.set(t, { boats: B }); camMove([-0.4, 2.5, -1.4], [0.1, 2.3, -2.2], [0, 1.4, -10], [0, 1.5, -10], 50, 50, u);
    [0, 1, 3].forEach((k, i) => put(gi[k], B[0][0] - 0.95 + i * 0.85, -0.3 + 0.05 * Math.sin(t * 2.4), B[0][1] + 0.1 - i * 0.24, { expr: ['stern', 'content', 'happy'][i], ...armR(i === 2 ? 84 : 26, 20), ...armL(26, 30) })); put(gi[2], B[1][0] - 0.3, -0.3, B[1][1], { expr: 'content', ...arms(30, 40) }); put(gi[4], B[2][0] + 0.3, -0.3, B[2][1], { expr: 'content', ...arms(30, 40) }); fitShadow(0, 1, -9, 9); sky.at = [-60, 60, -300];
  }),
  shot('S5d hardly anyone', (t, lt, dur, q) => {
    const R = W.rhine, u = ease(lt / dur); W.show('rhine'); pre('dawn'); R.set(t, { ger: true }); camMove([0.1, 1.9, 7.2], [0.05, 1.6, 5.6], [0, 1.5, -1], [0, 1.6, -1], 52, 50, u); put(german[2], 0.0, 0, 0.3, { expr: 'worried', ...arms(148 + 3 * Math.sin(t * 13), 12), blink: false, tilt: 2 * Math.sin(t * 13) }); W.dust.set({ c: [0, 0.4, 0.8], box: [6, 1, 2], amount: 0.4, size: 0.6, wind: 2.2, color: '#EAD0A0' }, t); fitShadow(0, 1.5, -1, 7); sky.at = [-60, 60, -300];
  }),
  // ---------- 6. the secret, and the two Frenchmen ----------
  shot('S6a secret for fifty years', (t, lt, dur, q) => {
    const I = W.insert, u = ease(lt / dur), a = q('secret'), b = q('fifty') + 0.1; W.show('insert'); pre('room'); I.set(t, { year: Math.round(lerp(1945, 1996, easeIO(clamp01((t - a) / (b - a - 0.1))))), stamp: t > b ? 1 + 0.5 * (1 - clamp01((t - b) / 0.1)) : 0 }); const s = shake(t, b + 0.08, 0.06); camMove([20 + s, 1.5 + s, 6.7], [20 + s, 1.5 + s, 6.1], [20, 1.22, 0], [20, 1.25, 0], 44, 44, u); fitShadow(20, 1.5, 0, 5);
  }),
  shot('S6b the two Frenchmen again', (t, lt, dur) => {
    const F = W.field, u = ease(lt / dur); W.show('field'); pre('norm'); F.set(t, { tank: null, bikes: [[-0.95, 0.1], [1.0, -0.1]] }); camMove([0.03, 1.45, 4.1], [0.02, 1.5, 3.8], [0, 1.45, -1], [0, 1.48, -1], 50, 50, u);
    put(frenchA, -0.5, 0, 0.55, { expr: 'awe', ...armR(28, 40), ...armL(24, 30), blink: false }); put(frenchB, 0.5, 0, 0.35, { expr: 'awe', ...armR(118, 60), ...armL(26, 34), blink: false }); fitShadow(0, 1.2, 0, 5); sky.at = [90, 120, -300];
  }),
  shot('S6c the guard thinks', (t, lt, dur, q) => {
    const F = W.field, u = ease(lt / dur); W.show('field'); pre('norm'); F.set(t, { tank: [0.9, LIFT - 0.05, -5.0, -0.5] }); carry(t, 0.9, -5.0, 1, -0.5, { expr: 'worried', blink: false }); camMove([0.1, 1.35, 3.9], [0.06, 1.45, 3.3], [0, 1.4, -1], [0, 1.35, -1], 52, 50, u);
    put(gi[4], -0.22, 0, 0.6, { expr: 'worried', ...armR(24, 20), ...armL(96, 74), tilt: 4 * Math.sin(t * 5), blink: false }); fitShadow(0, 1.5, -2, 7); sky.at = [90, 120, -300];
  }),
  shot('S6d so he said', (t, lt, dur) => {
    const F = W.field, u = ease(lt / dur); W.show('field'); pre('norm'); F.set(t, { tank: null }); camMove([0.02, 1.5, 2.9], [0.02, 1.52, 2.7], [0, 1.28, -1], [0, 1.28, -1], 46, 46, u); put(gi[4], 0, 0, 0.5, { expr: 'smug', ...armR(24, 16), ...armL(24, 16) }); fitShadow(0, 1.5, -1, 5); sky.at = [90, 120, -300];
  }),
  shot('S6e the Americans are very strong', (t, lt, dur, q) => {
    const F = W.field, u = ease(lt / dur), y = 1.93 + 0.03 * Math.sin(t * 4); W.show('field'); pre('norm'); F.set(t, { tank: [0.35, y, -1.6, -0.5, 0.05 * Math.sin(t * 2.2)] });
    camMove([-0.1, 0.85, 5.7], [0, 0.9, 5.0], [0.05, 1.95, -1], [0.05, 2.0, -1], 56, 56, u); put(gi[4], -0.78, 0, 0.8, { expr: 'smugTalk', talk: t < q.end('strong') - 0.04, exprTalk: 'smugTalk', ...armR(72, 8), ...armL(24, -46), tilt: -3 }); put(gi[3], 0.5, 0, -1.55, { expr: 'cool', ...armR(168, 2), ...armL(24, -50) }); fitShadow(0, 1.5, -1, 7); sky.at = [90, 120, -300];
  }),
];
