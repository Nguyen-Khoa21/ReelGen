// "The Pigeon Bomb": the people / lab shots. Cue times come from words.json through timeline.js.
import * as E from './engine.js';
import { shot } from './timeline.js';
import { animatePuppet, billboard } from './puppets.js';
import { THREE } from './kit.js';
import { skinner, skinnerOld, scientists, general, soldier, boss, birds, heroes, extras, prop } from './cast.js';
import { peckTip } from './pigeon.js';
import { HOLES } from './sets_lab.js';
const { put, camMove, fitShadow, sky, applyPreset, ease, easeIO, clamp01, lerp, d2r, PRESETS, camera } = E;
PRESETS.loft = { ...PRESETS.room, sun: '#FFE9C2', sunI: 2.8, hs: '#CFE8FF', hg: '#E0A060', hI: 1.1 };
PRESETS.warroom = { ...PRESETS.room, sunI: 2.6, hI: 1.05 };
PRESETS.garden = { ...PRESETS.day, skyTop: '#2F86E8', skyBot: '#FFE9C0', sun: '#FFE7B4', sunI: 3.3, hs: '#CFE6FF', hg: '#D8B060', hI: 0.95, fog: '#F6E6C4', fogN: 50, fogF: 260, tint: '#FFF8E8' };
PRESETS.archive = { ...PRESETS.tunnel, sunI: 2.2, hI: 1.0, fogN: 20 };
const pre = (k) => applyPreset(0, k, k);
const pop = (t, a, d = 0.16) => { const k = clamp01((t - a) / d); return k <= 0 ? 0 : k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) - (1 - k) * (1 - k) : 1; };
const shake = (t, a, amp = 0.05) => (t > a ? amp * Math.sin((t - a) * 60) * Math.exp(-(t - a) * 9) : 0);
const hold = (m, arm, elbow, side, g = 0, extra = 0) => { const a = (side ? 1 : -1) * d2r(arm + elbow); m.visible = true; m.rotation.z = -a + d2r(extra); m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
const armR = (arm, el) => ({ armR: arm, elbowR: el }), armL = (arm, el) => ({ armL: arm, elbowL: el }), arms = (a, b, c = a, d = b) => ({ ...armL(a, b), ...armR(c, d) });
const _h = new THREE.Vector3(), _d = new THREE.Vector3();
const handAt = (P, side, t) => { animatePuppet(P, t); billboard(P, camera); P.root.updateMatrixWorld(true); return P.arms[side].hand.getWorldPosition(_h); };
// both hands under a bird held at the chest; pull it a little toward the lens
const CUP = arms(36, -96);
const cradle = (P, B, t, o = {}, dy = 0) => { const a = handAt(P, 0, t).clone(), b = handAt(P, 1, t).clone(); a.add(b).multiplyScalar(0.5); _d.copy(camera.position).sub(a).setY(0).normalize().multiplyScalar(0.07); B.set(a.x + _d.x, a.y - 0.01 + dy, a.z + _d.z, o, t); };
// peck rhythm: hits at t0 + n/f. 1 exactly on the hit
const beat = (t, t0, f) => { const p = (((t - t0) * f) % 1 + 1) % 1, d = Math.min(p, 1 - p); return clamp01(1 - d * 3.1) ** 0.8; };
// bird on a station, beak on the bullseye. S = station group, face 1 = comes from the left
const peckAt = (S, B, t, k, o = {}, face = 1) => { const [dx, dy] = peckTip(face, B.scale), p = S.getWorldPosition(_h); S.hit.visible = k > 0.86; if (S.hit.visible) S.hit.scale.setScalar(0.7 + 0.5 * k); B.set(p.x - dx, p.y - dy, p.z + 0.12, { face, peck: k, ...o }, t); };
export const labShots = [
  shot('S1a poster', (t, lt, dur, q) => {
    const W = E.world.hangar, u = ease(lt / dur), a = q('this man'); E.world.show('hangar'); pre('loft'); W.set(t);
    camMove([0.28, 1.15, 3.5], [0.12, 1.2, 2.9], [0.05, 1.62, -1], [0.02, 1.52, -1], 52, 50, u);
    put(skinner, 0, 0, 0.55, { expr: t > a ? 'smug' : 'happy', ...CUP, hitAt: a, tilt: 3 * Math.sin(t * 1.4) }); cradle(skinner, birds[0], t, { expr: t > q('asked') ? 'proud' : 'plain' });
    put(soldier, -0.92, 0, -1.8, { expr: 'worried', ...arms(20, 20), lean: -4 }); put(general, 0.98, 0, -1.8, { expr: 'stern', ...armL(40, 80), ...armR(16, 20) });
    fitShadow(0, 1.5, -1.5, 6); }),
  shot('S3b little jackets', (t, lt, dur, q) => {
    const W = E.world.loft, u = ease(lt / dur), a = q('jackets') - 0.42, on = t > a; E.world.show('loft'); pre('loft'); W.set(t, { sign: false, hot: false });
    camMove([0.25, 1.2, 2.7], [0.15, 1.18, 2.35], [0.05, 1.28, -1], [0.03, 1.24, -1], 48, 47, u);
    put(skinner, 0, 0, 0.1, { expr: on ? 'happy' : 'content', ...(on ? CUP : { ...armL(36, -96), ...armR(62, 62) }), hitAt: a, tilt: on ? 5 : -3 }); if (!on) hold(prop.jacket, 62, 62, 1, -0.02, 6 * Math.sin(t * 8));
    const h = handAt(skinner, 0, t).clone(); birds[0].set(h.x + 0.08, h.y - 0.01 + (on ? 0.05 * Math.max(0, Math.sin(clamp01((t - a) / 0.22) * Math.PI)) : 0), h.z + 0.08, { jacket: on, expr: on ? 'proud' : 'confused', flap: on ? 0 : 0.5 }, t);
    [1, 4, 7, 9].forEach((k, i) => { extras[i].set(...HOLES[k], { face: i % 2 ? 1 : -1 }, t); }); fitShadow(0, 1.5, -1.5, 5); }),
  shot('S3c paid in grain', (t, lt, dur, q) => {
    const W = E.world.loft, u = ease(lt / dur), pk = q('to peck'); E.world.show('loft'); pre('loft'); W.set(t, { table: true, stations: 1, xs: [-0.2], dish: [0.33, 0.05, 0.14], sign: false, hot: false });
    camMove([-0.25, 1.4, 3.0], [0.05, 1.35, 2.7], [0.02, 1.32, -1], [0.05, 1.28, -1], 50, 50, u);
    const on = t < pk + 0.5, el = on ? 62 + 5 * Math.sin(t * 9) : 40; put(skinner, 0.68, 0.36, -1.0, { expr: 'happy', ...armR(20, 20), ...armL(36, el), lean: -3 }); hold(prop.scoopL, 36, el, 0, 0.1);
    peckAt(W.st[0], birds[1], t, t > pk ? beat(t, q('peck') + 0.12, 2.3) : 0, { expr: 'plain' });
    const h = handAt(skinner, 0, t); fitShadow(0, 1.2, -1, 4.5); W.setPour(t, new THREE.Vector3(0.33, h.y - 0.05, -0.41), 1.02, on); }),
  shot('S4a rejected twice', (t, lt, dur, q) => {
    const W = E.world.stampdesk, a = q('turned') + 0.1, b = q('twice') + 0.08; E.world.show('stampdesk'); pre('warroom'); W.set(t, a, b);
    const s = shake(t, a, 0.03) + shake(t, b, 0.045); camMove([0, 1.45 + s, 3.15], [0, 1.4 + s, 2.95], [0, 1.42 + s, 0], [0, 1.36 + s, 0], 42, 42, ease(lt / dur)); fitShadow(0, 1.4, 0, 3); }),
  shot('S4b in a bomb?', (t, lt, dur, q) => {
    const W = E.world.office, u = ease(lt / dur), talk = q.say(t, 'A pigeon', 'bomb'); E.world.show('office'); pre('warroom'); W.set(t, { desk: false, dept: false });
    camMove([0.05, 0.85, 2.35], [0.0, 0.8, 2.05], [0.05, 1.45, -1], [0.03, 1.5, -1], 56, 55, u);
    put(general, 0.02, 0, 0.35, { expr: 'smug', talk, exprTalk: 'smugTalk', ...armR(62, 70), ...armL(24, 60), lean: 5, hitAt: q('bomb') });
    put(scientists[0], -0.66, 0.08, -0.95, { expr: 'laugh', laugh: true, ...arms(22, 60), lean: 7 }); put(scientists[2], 0.7, 0.08, -0.95, { expr: 'laugh', laugh: true, ...armL(20, 70), ...armR(60, 40), lean: -6 }); fitShadow(0, 1.5, -1, 5); }),
  shot('S5a flour company', (t, lt, dur, q) => {
    const W = E.world.loft, u = ease(lt / dur), a = q('paid'); E.world.show('loft'); pre('loft'); W.set(t, { sign: false, hotX: 1.0 });
    camMove([0.55, 1.4, 3.9], [0.35, 1.4, 3.4], [0.3, 1.5, -1], [0.28, 1.45, -1], 50, 50, u); const k = ease(clamp01((t - a + 0.25) / 0.3)), aa = lerp(20, 72, k), ae = lerp(20, 12, k);
    put(boss, 0.76, 0, -0.2, { expr: 'happy', ...armL(aa, ae), ...armR(24, 40), lean: -3, hitAt: a }); hold(prop.bossBagL, aa, ae, 0, 0.14); prop.bossBagL.rotation.z += 0.12 * Math.sin(t * 6);
    put(skinner, -0.3, 0, -0.2, { expr: t > a ? 'awe' : 'content', ...armR(lerp(16, 58, k), lerp(20, 26, k)), ...armL(20, 30), lean: 3, hitAt: q('bills') }); [0, 2, 5, 6, 10, 11].forEach((n, i) => extras[i].set(...HOLES[n], { face: i % 2 ? 1 : -1, peck: i === 2 ? beat(t, 0, 1.3) : 0 }, t)); fitShadow(0.2, 1.5, -1.5, 6); }),
  shot('S5b the birds got good', (t, lt, dur, q) => {
    const W = E.world.loft, u = ease(lt / dur), g = q('good'); E.world.show('loft'); pre('loft'); W.set(t, { table: true, xs: [-0.4, 0.4], sign: false, hot: false });
    camMove([-0.4, 1.4, 2.95], [0.0, 1.4, 2.8], [-0.08, 1.35, -1], [0, 1.35, -1], 50, 50, u); put(skinner, 0, 0.62, -1.15, { expr: t > g ? 'happy' : 'awe', ...arms(24, 30), hitAt: g });
    [1, 0].forEach((b, i) => peckAt(W.st[i], birds[b], t, beat(t, g + 0.04, 4), { expr: 'plain' }, i ? -1 : 1)); fitShadow(0, 1.2, -1, 4.5); }),
  shot('S6a the cheque', (t, lt, dur, q) => {
    const W = E.world.office, u = ease(lt / dur), a = q('twenty-five') - 0.05, k = ease(clamp01((t - a + 0.12) / 0.2)); E.world.show('office'); pre('warroom'); W.set(t, { desk: false, dept: false });
    camMove([-0.2, 1.35, 4.35], [0.0, 1.35, 3.7], [0.0, 0.84, -1], [0.0, 0.74, -1], 50, 49, u);
    put(general, 0.68, 0, -0.5, { expr: 'stern', ...armR(16, 20), ...armL(30, 40), lean: -4, hitAt: a }); put(skinner, -0.6, 0, -0.5, { expr: t > a ? 'awe' : 'content', ...armR(lerp(20, 60, k), 20), ...armL(lerp(20, 128, k), 14), lean: 2, hitAt: a + 0.1 });
    if (k > 0) { W.cheque.visible = true; W.cheque.position.set(0.02, 0.72 + 0.012 * Math.sin(t * 5), 0.1); W.cheque.scale.setScalar(Math.max(0.01, 0.9 * pop(t, a - 0.1))); W.cheque.rotation.z = -0.05 + 0.02 * Math.sin(t * 3); } fitShadow(0, 1.5, -1, 5); }),
  shot('S6c opens the box', (t, lt, dur, q) => {
    const W = E.world.chamber, a = q('the box') - 0.12, k = ease(clamp01((t - a) / 0.24)); E.world.show('chamber'); pre('warroom'); W.set(t, { lid: k, signY: 3.72 }); W.sign.scale.setScalar(0.85);
    camMove([-0.05, 2.15, 4.1], [-0.12, 2.1, 3.6], [-0.14, 1.35, -1], [-0.14, 1.35, -1], 52, 51, ease(lt / dur));
    const up = pop(t, a + 0.06, 0.3); if (up > 0) birds[0].set(0.02, lerp(0.78, 1.2, Math.min(1, up)), 0.02, { expr: 'proud', flap: t < a + 0.7 ? 0.8 : 0 }, t);
    put(skinner, -0.8, 0, -0.1, { expr: t > a ? 'happy' : 'content', ...armR(lerp(56, 100, k), lerp(10, 20, k)), ...armL(20, 40), lean: 2, hitAt: a });
    [-1.45, -0.5, 0.42, 1.3].forEach((x, i) => put(scientists[i], x, 0.24, -3.0, { expr: t > a + 0.12 ? (i % 2 ? 'awe' : 'worried') : 'stern', ...arms(24, 40), hitAt: a + 0.1 + i * 0.05, lean: t > a ? (i < 2 ? 4 : -4) : 0 })); fitShadow(0, 1.5, -1.5, 5.5); }),
  shot('S7b tried not to laugh', (t, lt, dur, q) => {
    const W = E.world.chamber, a = q('laugh'), sh = 0.012 * Math.sin(t * 46) * clamp01((t - q('room')) / 0.5); E.world.show('chamber'); pre('warroom'); W.set(t, { table: false }); W.sign.scale.setScalar(0);
    camMove([-0.85, 1.35, 1.0], [0.85, 1.35, 1.0], [-0.78, 1.4, -3], [0.78, 1.4, -3], 50, 50, easeIO(lt / dur));
    [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => { const burst = t > a + 0.1 && i >= 2; put(scientists[i], x + sh * (i % 2 ? 1 : -1), 0.24 + Math.abs(sh), -2.95, { expr: burst ? 'laugh' : i % 2 ? 'worried' : 'content', laugh: burst, ...(i === 1 ? { ...armR(38, -150), ...armL(20, 40) } : arms(22, 50)), tilt: 4 * Math.sin(t * 9 + i), lean: (i - 1.5) * 2, hitAt: burst ? a : undefined }); }); fitShadow(0, 1.5, -2.6, 4.5); }),
  shot('S10a did their job', (t, lt, dur, q) => {
    const W = E.world.loft, u = ease(lt / dur), a = q('did'); E.world.show('loft'); pre('loft'); W.set(t, { table: true, sign: false, hot: false }); W.st.forEach((s) => (s.visible = false));
    camMove([0.3, 1.2, 2.95], [0.05, 1.2, 2.6], [0, 1.4, -1], [0, 1.4, -1], 50, 50, u);
    [[0, 0], [1, -0.47], [3, 0.47]].forEach(([b, x], i) => { const j = t > a + i * 0.09 ? Math.abs(Math.sin(clamp01((t - a - i * 0.09) / 0.26) * Math.PI)) * 0.09 : 0; birds[b].set(x - 0.02, 0.95 + j, -0.28, { expr: 'proud', face: x > 0 ? -1 : 1, flap: j > 0.01 ? 0.7 : 0 }, t); }); put(skinner, 0.0, 0.5, -1.15, { expr: 'happy', ...arms(128, 12), hitAt: a }); fitShadow(0, 1.2, -1, 4.5); }),
  shot('S10b cancelled anyway', (t, lt, dur, q) => {
    const W = E.world.office, a = q('cancelled') + 0.06, u = ease(lt / dur); E.world.show('office'); pre('warroom'); W.set(t, { desk: false, dept: false, board: 1, cancel: t > a ? lerp(1.9, 1, ease(clamp01((t - a) / 0.09))) : 0 }); const s = shake(t, a, 0.05); W.board.rotation.z = shake(t, a, 0.05);
    camMove([0.05, 1.45 + s, 4.1], [0.08, 1.45 + s, 3.75], [0.08, 1.5 + s, -1], [0.1, 1.48 + s, -1], 50, 50, u);
    put(general, -0.7, 0, -0.6, { expr: t > a ? 'smug' : 'stern', ...armR(t > a - 0.12 ? 92 : 130, t > a - 0.12 ? 4 : 40), ...armL(20, 50), lean: t > a - 0.1 ? 7 : 0, hitAt: a }); fitShadow(0, 1.5, -1, 4.5); }),
  shot('S10c a loft full of birds', (t, lt, dur, q) => {
    const W = E.world.loft, u = easeIO(lt / dur), n = q('nobody'); E.world.show('loft'); pre('loft'); W.set(t, { signX: -1.1, hotX: 1.35 });
    camMove([0.0, 1.35, 3.0], [0.0, 2.15, 5.7], [0, 1.4, -1], [0, 1.45, -1.4], 50, 58, u);
    put(skinner, 0, 0, 0, { expr: t > n ? 'worried' : 'content', ...arms(88, 4), hitAt: n }); const l = handAt(skinner, 0, t).clone(), r = handAt(skinner, 1, t).clone();
    birds[0].set(-0.02, 1.58, 0.1, { expr: 'proud' }, t); birds[1].set(l.x + 0.1, l.y + 0.01, l.z + 0.05, { face: 1 }, t); birds[2].set(r.x - 0.1, r.y + 0.01, r.z + 0.05, { face: -1 }, t);
    birds[3].set(-0.95, 0, 0.55, { peck: beat(t, 0.2, 1.6) }, t); birds[4].set(1.0, 0, 0.5, { face: -1, expr: 'confused' }, t); birds[5].set(0.5, 0, 1.25, { face: -1, peck: beat(t, 0.5, 1.9) }, t);
    HOLES.forEach((p, i) => extras[i].set(...p, { face: i % 3 ? 1 : -1, peck: i % 4 === 1 ? beat(t, i, 1.1) : 0 }, t));
    [[1.6, 1.45, -2.3], [2.35, 1.5, -2.35], [3.0, 1.52, -2.4], [-1.7, 0, -1.3], [1.75, 0, -1.2], [-0.45, 0, 1.45], [2.4, 0, -0.4], [-2.4, 0, -0.5]].forEach(([x, y, z], i) => extras[12 + i].set(x, y, z, { face: i % 2 ? 1 : -1, peck: i > 2 ? beat(t, i * 0.3, 1.2 + 0.2 * i) : 0 }, t)); fitShadow(0, 1.5, -0.8, 6); }),
  shot('S11a six years later', (t, lt, dur, q) => {
    const W = E.world.yard, u = ease(lt / dur), a = q('that target') - 0.1, k = ease(clamp01((t - q('showed')) / 0.35)); E.world.show('yard'); pre('garden'); W.set(t); sky.at = [-80, 90, -300];
    camMove([0.5, 1.5, 5.6], [0.25, 1.35, 4.1], [0.05, 1.7, -1], [0.05, 1.45, -1], 52, 50, u);
    put(skinnerOld, -0.25, 0, 0.3, { expr: t > a ? 'smug' : 'content', ...armR(lerp(20, 66, k), lerp(20, 40, k)), ...armL(20, 30), hitAt: a }); if (k > 0) { hold(prop.targetOld, lerp(20, 66, k), lerp(20, 40, k), 1, 0.02); prop.targetOld.scale.setScalar(Math.max(0.01, k)); }
    [[-0.78, -0.5], [-0.33, 1.25], [0.62, 1.25], [1.12, -0.4]].forEach(([x, z], i) => birds[i].set(x, 0, z, { face: i < 2 ? 1 : -1, tilt: t > a ? 7 : 0, walk: t < q('showed') }, t)); [-1.3, -0.62, 0.05, 0.7, 1.35].forEach((x, i) => extras[i].set(x, 1.13, -2.2, { face: i % 2 ? 1 : -1 }, t)); fitShadow(0, 1.5, -1, 6); }),
  shot('S11b the war was long over', (t, lt, dur, q) => {
    const W = E.world.archive, u = ease(lt / dur); E.world.show('archive'); pre('archive'); W.set(t, ease(clamp01((t - q('long')) / 0.7)));
    camMove([0.3, 1.74, 2.12], [0.0, 1.7, 1.93], [0.05, 1.72, -2], [0.02, 1.68, -2], 50, 48, u); E.world.dust.set({ c: [0, 1.8, -0.6], box: [3, 2.6, 0.8], amount: 0.35, streak: 1, grain: 0.5, wind: 0.1, fall: 0.15, size: 0.02, color: '#FFF3D0', gcolor: '#D9C9A0', gsize: 0.007 }, t); fitShadow(0, 1.6, -1.5, 4); }),
  shot("S11c the pigeons hadn't", (t, lt, dur, q) => {
    const W = E.world.yard, u = ease(lt / dur), a = q("hadn't"); E.world.show('yard'); pre('garden'); W.set(t, { table: true, xs: [0], sign: false }); W.st[0].scale.setScalar(1.35); sky.at = [-80, 90, -300];
    camMove([0.0, 0.98, 2.0], [0.03, 1.02, 2.5], [0.0, 1.1, -1], [0.0, 1.22, -1], 54, 54, u);
    [0, 1].forEach((i) => peckAt(W.st[0], heroes[i], t, beat(t, a + 0.02, 4), { expr: 'plain' }, i ? -1 : 1));
    put(skinnerOld, 0, 0.6, -0.75, { expr: t > a ? 'smug' : 'happy', ...arms(34, 78), hitAt: a }); [-1.3, 1.35].forEach((x, i) => extras[i].set(x, 1.13, -2.2, { face: i ? -1 : 1 }, t)); fitShadow(0, 1.2, -0.8, 5); }),
];
