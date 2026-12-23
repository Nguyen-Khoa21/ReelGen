// "The Ice King": 30 shots. Cue times come from words.json through timeline.js.
import * as E from './engine.js';
import { shot } from './timeline.js';
import { animatePuppet, billboard } from './puppets.js';
import { tudor, editor, sheriff, cutters, kid, sailors, island, india, boston, miller, prop } from './cast.js';
const { put, counter, camMove, fitShadow, sky, applyPreset, ease, easeIO, clamp01, lerp, d2r, PRESETS } = E;
PRESETS.winter = { ...PRESETS.day, skyTop: '#3F86E8', skyBot: '#DDF0FF', sun: '#FFF1DC', sunI: 2.9, hs: '#CFE4FF', hg: '#A9C0E8', hI: 1.0, fog: '#DCEEFF', fogN: 40, fogF: 260, bloom: 0.2, lift: '#33448A' };
PRESETS.tropics = { ...PRESETS.day, skyTop: '#1E8FE0', skyBot: '#FFE9B8', sun: '#FFE7B0', sunI: 3.4, hs: '#D6EEFF', hg: '#E8A860', hI: 0.95, fog: '#FFE6BC', fogN: 60, fogF: 340, tint: '#FFF6E4', gain: 0.88 };
PRESETS.hold = { ...PRESETS.tunnel, sunI: 2.7, hI: 1.15, fogN: 20 };
const pre = (k) => applyPreset(0, k, k);
const pop = (t, a, d = 0.16) => { const k = clamp01((t - a) / d); return k <= 0 ? 0 : k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) - (1 - k) * (1 - k) : 1; };
const shout = (t, a) => (t > a ? 4 * Math.sin((t - a) * 22) * Math.exp(-(t - a) * 5) : 0), shake = (t, a, amp = 0.05) => (t > a ? amp * Math.sin((t - a) * 60) * Math.exp(-(t - a) * 9) : 0);
// hold a prop upright (or turned by extra) in the hand of arm/elbow, g below the grip
const hold = (m, arm, elbow, side, g = 0, extra = 0) => { const a = (side ? 1 : -1) * d2r(arm + elbow); m.visible = true; m.rotation.z = -a + d2r(extra); m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
const armR = (arm, el) => ({ armR: arm, elbowR: el }), armL = (arm, el) => ({ armL: arm, elbowL: el });
const snow = (t, cx = 0, cz = -1) => { E.world.dust2.set({ c: [cx, 2.4, cz], box: [7, 6, 9], amount: 0.8, streak: 1.1, grain: 1.6, wind: 0.5, fall: 0.9, size: 0.05, color: '#FFFFFF', gcolor: '#FFFFFF', gsize: 0.022 }, t); };
export const shots = [
  // ---------- 1. the odd act ----------
  shot('S1a wharf hero', (t, lt, dur, q) => {
    const W = E.world.wharf, u = ease(lt / dur); E.world.show('wharf'); pre('winter'); W.set(t, { pile: false });
    camMove([0.35, 1.25, 4.6], [0.2, 1.3, 3.75], [0.1, 1.62, -1], [0.05, 1.5, -1], 52, 50, u);
    put(tudor, 0.02, 0, 0.35, { expr: 'smug', ...armR(48, 72), ...armL(18, 14), tilt: 3, hitAt: q('man') }); hold(prop.block, 48, 72, 1, -0.12, 4);
    put(cutters[0], -1.2, 0, -2.0, { expr: 'worried', walk: 1.7, ...armR(30, 40), ...armL(25, 40), lean: -4 }); put(cutters[1], 1.32, 0, -2.0, { expr: 'awe', ...armR(20, 10), ...armL(130, 20) });
    snow(t); fitShadow(0, 1.5, -2, 7); sky.at = [70, 90, -300]; }),
  shot('S1b ship to the tropics', (t, lt, dur, q) => {
    const W = E.world.sea, u = easeIO(lt / dur); E.world.show('sea'); pre('tropics'); W.set(t, lerp(-1.9, 0.7, u), [2, -30]);
    camMove([0.6, 2.4, 19.4], [0.45, 2.9, 17.8], [0.45, 3.6, 0], [0.4, 3.8, 0], 50, 50, u); put(tudor, W.ship.g.position.x + 1.0, 0.86, 0.72, { expr: 'happy', ...armR(140, 10), ...armL(20, 20) });
    fitShadow(0, 2, 0, 11); sky.at = [-60, 110, -300]; }),
  // ---------- 2. free ice ----------
  shot('S2a pond', (t, lt, dur, q) => {
    const W = E.world.pond, u = ease(lt / dur); E.world.show('pond'); pre('winter'); W.set(t);
    camMove([-0.6, 2.3, 7.8], [-0.1, 1.8, 6.3], [-0.2, 0.9, -3], [-0.1, 1.05, -3], 54, 52, u); const s = Math.sin(t * 9);
    put(cutters[0], -0.25, 0.05, -1.6, { expr: 'content', ...armR(34 + 10 * s, 30), ...armL(-10 + 8 * s, 60), lean: 6 }); hold(prop.saws[0], 34 + 10 * s, 30, 1, 0.34); put(cutters[1], 3.45, 0.05, -3.4, { expr: 'happy', ...armL(52, 24 + 6 * s), ...armR(20, 10) }); put(cutters[2], -1.6, 0.05, -3.5, { expr: 'content', ...armR(40, 30 + 8 * s), ...armL(30, 40) }); put(kid, -0.9, 0.05, 1.4 - 0.5 * u, { expr: 'laugh', laugh: true, ...armR(120, 10), ...armL(110, 10), tilt: 8 * Math.sin(t * 3) });
    snow(t, 0, 1); fitShadow(0, 1, -2, 9); sky.at = [90, 80, -300]; }),
  shot('S2b free sign', (t, lt, dur, q) => {
    const W = E.world.pond, u = ease(lt / dur), k = pop(t, q('that ice')); E.world.show('pond'); pre('winter'); W.set(t, { free: true, pile: false }); W.free.scale.setScalar(1);
    camMove([-1.4, 1.3, 3.1], [-1.45, 1.35, 2.6], [-1.45, 1.75, -2], [-1.48, 1.8, -2], 46, 46, u);
    put(tudor, -1.85 + 0.2 * u, 0, -0.6, { expr: t > q('free') ? 'awe' : 'content', ...armR(t > q('that ice') ? 78 : 20, 30), ...armL(20, 20), hitAt: q('free'), tilt: 4 }); if (t > q('that ice')) { hold(prop.chunk, 78, 30, 1, -0.14); prop.chunk.scale.setScalar(k); }
    snow(t, -1.5, -1); fitShadow(-1.5, 1, -1.5, 5); sky.at = [90, 80, -300]; }),
  shot('S2c the idea', (t, lt, dur, q) => {
    const W = E.world.pond, u = ease(lt / dur), a = q('somebody in'); E.world.show('pond'); pre('winter'); W.set(t, { think: pop(t, a - 0.35, 0.22), pile: false }); W.think.position.set(-0.35, 2.62 + 0.03 * Math.sin(t * 2.4), 0.9); W.think.rotation.z = 0.02 * Math.sin(t * 2);
    camMove([0.1, 1.35, 6.2], [0.0, 1.55, 5.7], [0, 1.45, 0.7], [0, 1.72, 0.7], 50, 50, u);
    put(tudor, 0.55, 0, 0.95, { expr: t > a ? 'smug' : 'content', ...armR(46, 96), ...armL(12, 12), tilt: t > a ? -7 : 2, hitAt: q('hot') }); hold(prop.chunk, 46, 96, 1, -0.12); put(cutters[1], -1.9, 0, -4.2, { expr: 'content', walk: 1.5, ...armR(30, 30) });
    snow(t); fitShadow(0, 1, 0, 6); sky.at = [90, 80, -300]; }),
  // ---------- 3. the first cargo ----------
  shot('S3a sold', (t, lt, dur, q) => {
    const W = E.world.wharf, u = ease(lt / dur); E.world.show('wharf'); pre('winter'); W.set(t, { sale: true, sold: pop(t, q('ship') + 0.05, 0.14), sign: false, pile: false }); W.forSale.position.set(0.5, 0.35, -0.7); W.forSale.rotation.z = 0.02 * shout(t, q('ship'));
    camMove([0.05, 1.25, 4.9], [0.1, 1.3, 4.5], [0.0, 1.45, -1], [0.05, 1.45, -1], 50, 50, u); put(tudor, -0.88, 0, -0.1, { expr: 'happy', ...armR(t > q('ship') ? 74 : 30, 24), ...armL(26, 40), lean: 3 }); hold(prop.bag, 26, 40, 0, 0.16);
    snow(t); fitShadow(0, 1, -1.5, 5); sky.at = [70, 90, -300]; }),
  shot('S3b stacking', (t, lt, dur, q) => {
    const W = E.world.hold, u = easeIO(lt / dur); E.world.show('hold'); pre('hold'); W.set(t, { fill: clamp01(0.08 + 1.0 * u), hay: 0, sign: pop(t, q('thirty tons')) });
    camMove([-0.4, 1.0, 5.6], [0.2, 2.0, 5.1], [0, 1.0, -2], [0, 1.85, -2], 56, 56, u); const s = Math.sin(t * 8);
    put(cutters[0], -1.3, 0, -0.35, { expr: 'worried', ...armR(80 + 12 * s, 30), ...armL(70, 40), lean: -4 }); put(cutters[1], 1.3, 0, -0.35, { expr: 'content', ...armL(84 - 12 * s, 30), ...armR(66, 40), lean: 4 }); put(tudor, 0.0, 0, 0.9, { expr: 'happy', ...armR(120, 16), ...armL(118, 14), hitAt: q('hundred and') });
    fitShadow(0, 1.5, -1.5, 6); }),
  shot('S3c hay', (t, lt, dur, q) => {
    const W = E.world.hold, u = lt / dur; E.world.show('hold'); pre('hold'); W.set(t, { hay: clamp01((t - q('covered') + 0.1) / 0.75) });
    camMove([0.5, 1.4, 3.5], [0.4, 1.45, 3.2], [0.1, 1.5, -1.5], [0.1, 1.55, -1.5], 50, 50, ease(u)); const k = Math.sin(t * 13);
    put(tudor, -0.35, 0, -0.1, { expr: 'happy', ...armR(72 + 22 * k, 30), ...armL(40 + 14 * k, 60), lean: 4 * k }); hold(prop.fork, 72 + 22 * k, 30, 1, -0.1, -22 - 14 * k);
    E.world.dust.set({ c: [0.4, 2.0, -0.6], box: [3, 2.6, 2], amount: 1, streak: 1.4, grain: 2, wind: 1.6, fall: 1.4, size: 0.06, color: '#F6D26A', gcolor: '#FFE89A', gsize: 0.02 }, t); fitShadow(0, 1.5, -1.5, 5); }),
  // ---------- 4. the paper laughs ----------
  shot('S4a no joke', (t, lt, dur, q) => {
    const W = E.world.press, u = ease(lt / dur); E.world.show('press'); pre('room'); W.set(t);
    camMove([0.05, 0.85, 2.55], [0.02, 0.85, 2.25], [0.0, 1.68, -1], [0.0, 1.68, -1], 56, 55, u);
    put(editor, -0.36, 0, 0.0, { expr: 'smugTalk', talk: q.say(t, 'No joke', 'joke'), exprTalk: 'talk', ...armR(76, 40), ...armL(28, 40), lean: 5 + 0.4 * shout(t, q('joke')), tilt: -5, hitAt: q('joke') }); hold(prop.gazette, 76, 40, 1, -0.02, -5); prop.gazette.scale.setScalar(0.86);
    put(boston[0], -1.25, 0, -1.5, { expr: 'laugh', laugh: true, ...armR(30, 60) }); put(boston[1], 1.2, 0, -1.7, { expr: 'laugh', laugh: true, ...armL(30, 60) }); fitShadow(0, 1, -1, 5); }),
  shot('S4b slippery', (t, lt, dur, q) => {
    const W = E.world.press, u = ease(lt / dur); E.world.show('press'); pre('room'); W.set(t);
    camMove([0.1, 1.3, 4.2], [0, 1.45, 3.75], [0, 1.72, -1], [0, 1.78, -1], 50, 50, u);
    const on = t > q('slippery'); put(editor, -0.25, 0, -0.1, { expr: on ? 'laugh' : 'smugTalk', laugh: t > q.end('speculation') - 0.05, talk: q.say(t, 'We hope', 'speculation'), exprTalk: 'talk', ...armR(70, 50 + 4 * Math.sin(t * 9)), ...armL(on ? 70 : 24, 30), lean: 3 * Math.sin(t * 4), hitAt: q('slippery') }); prop.gazette.scale.setScalar(0.9); hold(prop.gazette, 70, 50, 1, 0.0, 6);
    put(boston[0], -1.15, 0, -1.2, { expr: 'laugh', laugh: true, ...armR(30, 60), ...armL(20, 60) }); put(boston[1], 1.2, 0, -1.3, { expr: 'laugh', laugh: true, ...armL(30, 60) }); fitShadow(0, 1, -1, 5); }),
  // ---------- 5. it survives ----------
  shot('S5a arrival', (t, lt, dur, q) => {
    const W = E.world.sea, u = easeIO(lt / dur); E.world.show('sea'); pre('tropics'); W.set(t, lerp(-2.6, 0.2, u), [2.4, -19], 1);
    camMove([-2.0, 1.8, 16.6], [0.8, 3.6, 16.0], [-0.4, 3.4, -2], [0.6, 3.5, -4], 54, 54, u); put(tudor, W.ship.g.position.x + 1.3, 0.86, 0.72, { expr: 'awe', ...armR(76, 6), ...armL(120, 60) }); put(sailors[0], W.ship.g.position.x - 1.4, 0.86, 0.72, { expr: 'content', ...armL(130, 10) });
    fitShadow(0, 2, 0, 12); sky.at = [-60, 110, -300]; }),
  shot('S5b still ice', (t, lt, dur, q) => {
    const W = E.world.hold, u = ease(lt / dur); E.world.show('hold'); pre('hold'); W.set(t, { hay: 1 });
    camMove([0.35, 1.3, 3.7], [0.15, 1.3, 2.9], [0.1, 1.45, -1.5], [0.05, 1.42, -1.5], 50, 50, u);
    put(tudor, -0.35, 0, -0.15, { expr: t > q('still ice') ? 'happy' : 'awe', ...armR(66, 66), ...armL(t > q('still ice') ? 120 : 24, 20), hitAt: q('still ice') }); hold(prop.block, 66, 66, 1, -0.14, 5 * Math.sin(t * 3)); put(sailors[1], 1.35, 0, -0.75, { expr: 'awe', ...armL(110, 60), ...armR(110, 60) }); fitShadow(0, 1.5, -1.5, 5); }),
  // ---------- 6. no icehouse ----------
  shot('S6a no icehouse', (t, lt, dur, q) => {
    const W = E.world.island, u = ease(lt / dur); E.world.show('island'); pre('tropics'); W.set(t, { stall: false, plot: 0.6 + 0.4 * Math.sin(t * 5) ** 2, melt: 0.2 });
    camMove([10.5, 1.45, 5.6], [10.75, 1.5, 5.0], [10.75, 1.6, -2], [10.85, 1.6, -2], 52, 52, u);
    put(tudor, 10.35, 0, -0.35, { expr: t > q('no icehouse') ? 'worried' : 'content', ...armR(66, 20), ...armL(t > q('no icehouse') ? 120 : 20, 60), tilt: 4, hitAt: q('no icehouse') }); fitShadow(10.7, 1, -1.5, 7); sky.at = [-70, 120, -300]; }),
  shot('S6b by the pound', (t, lt, dur, q) => {
    const W = E.world.island, u = ease(lt / dur); E.world.show('island'); pre('tropics'); W.set(t, { melt: 0.3 + 0.2 * u, puddle: 0.5 + 0.5 * u });
    camMove([-0.35, 1.6, 6.0], [0.1, 1.7, 5.4], [0, 1.95, -1.4], [0, 2.0, -1.4], 50, 50, u); put(tudor, 0.15, 0.3, -1.95, { expr: 'worried', ...armR(80, 40 + 14 * Math.sin(t * 8)), ...armL(60, 40) });
    const L = [[-1.05, 0.1, 'happy'], [1.12, 0.0, 'awe'], [-0.5, -9, 'happy']]; island.slice(0, 2).forEach((P, i) => { const [x, z, e] = L[i], a = 64 + 8 * Math.sin(t * 6 + i); put(P, x, 0, z, { expr: e, ...armR(a, 60), ...armL(i === 2 ? 62 : 30, i === 2 ? 90 : 30), tilt: 4 * Math.sin(t * 3 + i) }); hold(prop.isl[i], a, 60, 1, -0.1); }); fitShadow(0, 1.5, -1, 7); sky.at = [-70, 120, -300]; }),
  shot('S6c through the floor', (t, lt, dur, q) => {
    const W = E.world.under, u = easeIO(clamp01(lt / dur)); E.world.show('under'); pre('room'); W.set(t, clamp01(lt / dur)); W.tag.position.y = 2.35 - 0.3 * u; W.tag.rotation.z = -0.15 * u;
    camMove([0, 2.3, 6.3], [0, 1.5, 6.3], [0, 2.0, -0.5], [0, 1.25, -0.5], 52, 52, u); put(tudor, -1.02, 1.8, -0.2, { expr: 'worried', ...armR(70, 50 + 20 * Math.sin(t * 9)), ...armL(120, 70), lean: 4 }); fitShadow(0, 1, -0.5, 6); }),
  shot('S6d lost', (t, lt, dur, q) => {
    const W = E.world.ledger, u = ease(lt / dur), k = pop(t, q('four thousand')); E.world.show('ledger'); pre('room'); W.set(t, { lost: k });
    camMove([0.1, 1.35, 3.8], [0, 1.4, 3.35], [0, 1.72, -1], [0, 1.75, -1], 52, 52, u); const a = 34 + 12 * pop(t, q('lost'));
    put(tudor, 0.0, 0, -0.35, { expr: t > q('four thousand') ? 'worried' : 'awe', ...armR(a, -22), ...armL(a, -22), tilt: 6 * Math.sin(t * 2.4), hitAt: q('four thousand') }); hold(prop.pocketL, a, -22, 0, 0.1); hold(prop.pocketR, a, -22, 1, 0.1); fitShadow(0, 1, -1, 5); }),
  // ---------- 7. he keeps going ----------
  shot('S7a broke', (t, lt, dur, q) => {
    const W = E.world.ledger, u = ease(lt / dur), k = clamp01((t - q('broke') + 0.1) / 0.12); E.world.show('ledger'); pre('room'); W.set(t, { stamp: k });
    const s = shake(t, q('broke') + 0.03, 0.05); camMove([20.05 + s, 1.4, 6.0], [20 + s, 1.4, 5.5], [20, 1.35, 0], [20, 1.35, 0], 44, 44, u); fitShadow(20, 1.5, 0, 4); }),
  shot('S7b prison', (t, lt, dur, q) => {
    const W = E.world.jail, u = ease(lt / dur), k = clamp01((t - q('debtors') + 0.18) / 0.2); E.world.show('jail'); pre('hold'); W.set(t, k * k); const s = shake(t, q('debtors') + 0.02, 0.05);
    camMove([0.0, 1.4, 6.6], [s, 1.45, 6.1], [0, 1.85, 0], [0, 1.9, 0], 50, 50, u); put(tudor, 0, 0, 0.05, { expr: t > q('debtors') ? 'worried' : 'content', ...armR(58, 88), ...armL(58, 88), hitAt: q('debtors') + 0.02 }); fitShadow(0, 1.5, -0.5, 5); }),
  shot('S7c the chase', (t, lt, dur, q) => {
    const W = E.world.summer, u = lt / dur; E.world.show('summer'); pre('day'); W.set(t, { sign: false, pile: false }); const x = lerp(-1.5, 0.95, u);
    camMove([-0.95, 1.05, 4.9], [0.6, 1.1, 4.7], [-0.6, 1.4, -1], [0.5, 1.4, -1], 52, 52, u);
    put(tudor, x + 0.35, 0, -0.2, { expr: 'worried', walk: 3.4, ...armR(70, 60), ...armL(60, 60), lean: 12 }); hold(prop.block, 70, 60, 1, -0.1, 8 * Math.sin(t * 16));
    put(sheriff, x - 1.05 + 0.25 * u, 0, -0.45, { expr: 'talk', walk: 3.1, ...armR(100, 14), ...armL(110, 30), lean: 14, hitAt: q('sheriff') }); hold(prop.warrant, 100, 14, 1, -0.12, 6 * Math.sin(t * 14)); put(boston[0], 1.55, 0, -2.0, { expr: 'awe', ...armL(110, 60), ...armR(20, 10) }); put(boston[1], -1.7, 0, -2.1, { expr: 'awe', ...armR(110, 60) }); fitShadow(0, 1.5, -1.5, 6); sky.at = [80, 92, -300]; }),
  shot('S7d sailed again', (t, lt, dur, q) => {
    const W = E.world.summer, u = easeIO(lt / dur); E.world.show('summer'); pre('day'); W.set(t, { sign: false, pile: false }); W.ship.g.position.x = lerp(0.6, 2.7, u);
    camMove([0.0, 1.55, 6.0], [0.2, 1.75, 6.4], [0.1, 2.1, -4], [0.3, 2.3, -4], 56, 56, u); put(tudor, W.ship.g.position.x - 1.55, -0.95 + 0.86 + 0.02, -4.62, { expr: 'cool', ...armR(150, 6 + 12 * Math.sin(t * 9)), ...armL(26, 60) });
    put(sheriff, -1.02, 0, 1.0, { expr: 'talk', ...armR(150, 20 + 20 * Math.sin(t * 13)), ...armL(120, 20), lean: 3 * Math.sin(t * 9) }); hold(prop.warrant, 150, 20 + 20 * Math.sin(t * 13), 1, 0.1); fitShadow(0, 1.5, -3, 8); sky.at = [80, 92, -300]; }),
  // ---------- 8. how it works ----------
  shot('S8a melting', (t, lt, dur, q) => {
    const W = E.world.heat, u = ease(lt / dur); E.world.show('heat'); pre('tropics'); W.set(t, clamp01(lt / dur));
    camMove([0.2, 1.5, 7.6], [0.1, 1.6, 6.9], [0.1, 1.95, -1], [0.1, 1.95, -1], 50, 50, u); put(tudor, 0.6, 0, -0.55, { expr: t > q('tropics') ? 'worried' : 'awe', ...armL(66, 28), ...armR(120, 70), tilt: -5, hitAt: q('frozen') }); fitShadow(0, 1, -1.5, 7); }),
  shot('S8b sawdust', (t, lt, dur, q) => {
    const W = E.world.mill, u = easeIO(lt / dur); E.world.show('mill'); pre('day'); W.set(t);
    camMove([-0.4, 1.15, 4.4], [0.0, 1.7, 6.2], [-0.4, 1.4, -1.5], [0.0, 1.95, -2.5], 50, 54, u); const k = 0.5 + 0.5 * Math.sin(t * 7);
    put(miller, 1.0, 0, -0.35, { expr: 'content', ...armR(50 + 50 * k, 30), ...armL(30 + 30 * k, 60), lean: -5 + 8 * k }); hold(prop.shovel, 50 + 50 * k, 30, 1, 0.05, 40 - 60 * k); if (t > q('Sawmills')) put(tudor, -1.35, 0, 0.2, { expr: 'smug', ...armR(70, 20), ...armL(40, 90), tilt: -4 });
    E.world.dust.set({ c: [1.2, 1.7, -1.6], box: [4, 3, 3], amount: 1, streak: 1.2, grain: 2.4, wind: -1.4, fall: 1.1, size: 0.05, color: '#F6D08A', gcolor: '#FFE2A8', gsize: 0.018 }, t); fitShadow(0, 1.5, -2, 7); sky.at = [80, 100, -300]; }),
  shot('S8c how it insulates', (t, lt, dur, q) => {
    const W = E.world.section, u = ease(lt / dur), a = q('Pack it'), b = q('traps'), h = q('so the heat'); E.world.show('section'); pre('diagram'); W.set(t, { tight: 0, saw: clamp01((t - a) / 0.8), air: clamp01((t - b) / 0.6), heat: pop(t, h - 0.05, 0.25), label: pop(t, a + 0.15) });
    camMove([0.3, 2.0, 11.2], [0, 1.95, 10.4], [0, 1.95, 0], [0, 2.0, 0], 46, 46, u); fitShadow(0, 1.8, 0, 6); }),
  shot('S8d one giant cube', (t, lt, dur, q) => {
    const W = E.world.section, u = ease(lt / dur), a = q('stack it'), g = q('giant'), k = clamp01((t - a) / 0.35), s = shake(t, a + 0.35, 0.04) + shake(t, g, 0.04); E.world.show('section'); pre('diagram'); W.set(t, { tight: k * k, big: clamp01((t - g) / 0.2), saw: 1, air: 0, heat: 1, label: 0, lb: pop(t, g + 0.06) });
    camMove([0.0, 1.6, 8.0], [s, 1.7, 8.8], [0, 1.6, 0], [0, 1.65, 0], 44, 44, u); fitShadow(0, 1.8, 0, 6); }),
  // ---------- 9. India ----------
  shot('S9a chart', (t, lt, dur, q) => {
    const W = E.world.map, u = easeIO(lt / dur), r = 0.02 + 0.3 * u; E.world.show('map'); pre('room'); W.set(t, r); const p = W.curve.getPointAt(r), x = lerp(-3.75, p.x, clamp01(u * 1.3)), z = lerp(-2.3, p.z - 0.2, clamp01(u * 1.3));
    camMove([x, lerp(3.6, 5.6, u), z + lerp(2.6, 3.6, u)], [x, lerp(3.6, 5.6, u), z + lerp(2.6, 3.6, u)], [x, 0, z], [x, 0, z], 50, 50, u); fitShadow(x, 0, z, 9); }),
  shot('S9b across the line twice', (t, lt, dur, q) => {
    const W = E.world.map, u = easeIO(lt / dur), r = 0.32 + 0.675 * u; E.world.show('map'); pre('room'); W.set(t, r); const p = W.curve.getPointAt(Math.min(1, r)), x = lerp(p.x, 4.75, u * 0.5), z = lerp(p.z - 0.2, -0.9, u * 0.6);
    camMove([x, lerp(5.6, 5.0, u), z + 3.6], [x, lerp(5.6, 5.0, u), z + 3.6], [x, 0, z], [x, 0, z], 50, 50, u); fitShadow(x, 0, z, 9); }),
  // ---------- 10. the hatch ----------
  shot('S10a the hatch', (t, lt, dur, q) => {
    const W = E.world.calcutta, u = ease(lt / dur), o = clamp01((t - q('opened') + 0.1) / 0.45); E.world.show('calcutta'); pre('tropics'); W.set(t, { open: o * o * (3 - 2 * o), pile: 0 });
    camMove([24.1, 2.7, 4.9], [24.0, 2.5, 4.3], [24, 1.15, -0.6], [24, 1.15, -0.6], 52, 50, u); const e = t > q('opened') + 0.15 ? 'awe' : 'content', arm = e === 'awe' ? 112 : 30;
    put(india[0], 23.05, 0, -1.75, { expr: e, ...armR(arm, 40), ...armL(30, 30), hitAt: q('hold') }); put(india[1], 24.0, 0, -2.05, { expr: e, ...armR(arm - 60, 60), ...armL(arm, 40) }); put(india[2], 24.95, 0, -1.75, { expr: e, ...armL(arm, 40), ...armR(30, 30) });
    if (o > 0) E.world.dust.set({ c: [24, 0.9 + 0.5 * o, 0], box: [3.0, 1.6, 1.8], amount: 0.9 * o, streak: 0.2, grain: 0.4, wind: 0.3, fall: -0.9, size: 0.2, color: '#EAF8FF', gcolor: '#FFFFFF', gsize: 0.02 }, t); fitShadow(24, 1, -1, 6); }),
  shot('S10b a hundred tons', (t, lt, dur, q) => {
    const W = E.world.calcutta, u = easeIO(lt / dur); E.world.show('calcutta'); pre('tropics'); W.set(t, { pile: clamp01(0.55 + (t - q('hundred tons')) * 0.9), tons: pop(t, q('tons')) });
    camMove([0.2, 1.3, 5.4], [0, 2.4, 7.6], [0, 1.6, -2.5], [0, 2.35, -2.5], 56, 56, u); const L = [[-1.45, 0.1, 'happy'], [1.6, -0.1, 'awe'], [0.75, 1.0, 'happy']]; india.forEach((P, i) => { const [x, z, e] = L[i], a = 80 + 10 * Math.sin(t * 7 + i); put(P, x, 0, z, { expr: t > q('still frozen') ? 'happy' : e, ...armR(a, 40), ...armL(i === 1 ? 120 : 30, 40), hitAt: q('frozen') }); hold(prop.ind[i], a, 40, 1, -0.1); });
    put(sailors[0], -2.5, 0, -0.9, { expr: 'happy', ...armL(130, 14 + 14 * Math.sin(t * 8)), ...armR(50, 20) }); fitShadow(0, 1.5, -1.5, 9); sky.at = [70, 120, -300]; }),
  // ---------- 11. the payoff ----------
  shot('S11a the editor again', (t, lt, dur, q) => {
    const W = E.world.press, u = ease(lt / dur); E.world.show('press'); pre('room'); W.set(t);
    camMove([0.0, 1.25, 3.1], [0.0, 1.3, 2.75], [0.0, 1.52, -1], [0.0, 1.5, -1], 48, 47, u); put(editor, -0.36, 0, 0.0, { expr: t > q('one thing') ? 'worried' : 'awe', ...armR(70, 44), ...armL(30, 100), tilt: 5, hitAt: q('right') }); prop.gazette.scale.setScalar(0.86); hold(prop.gazette, 70, 44, 1, -0.02, 4 + 1.5 * Math.sin(t * 22)); fitShadow(0, 1, -1, 5); }),
  shot('S11b no joke', (t, lt, dur, q) => {
    const W = E.world.wharf, u = ease(lt / dur); E.world.show('wharf'); pre('winter'); W.set(t, { sign: true }); W.pile.position.set(1.75, 0, -1.6);
    camMove([0.1, 0.95, 3.0], [0.05, 0.95, 3.35], [0.05, 1.62, -1], [0.05, 1.62, -1], 54, 54, u); put(tudor, 0.0, 0, 0.25, { expr: 'cool', ...armR(54, 88), ...armL(34, -60), tilt: -4, hitAt: q('joke') }); hold(prop.drink, 54, 88, 1, -0.12, -6);
    put(cutters[0], -1.55, 0, -1.6, { expr: 'happy', walk: 1.6, ...armR(110, 40), ...armL(110, 40) }); put(cutters[1], 1.0, 0, -1.9, { expr: 'happy', ...armR(80, 40), ...armL(40, 40) }); snow(t); fitShadow(0, 1.5, -2, 7); sky.at = [70, 90, -300]; }),
].flat();
