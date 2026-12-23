// Tech shots of "The Pigeon Bomb". Actors come from cast.js; sets from sets_tech.js.
import * as E from './engine.js';
import { shot, find } from './timeline.js';
import { skinner, scientists, birds } from './cast.js';
import { peckTip } from './pigeon.js';
import { FLOOR } from './sets_tech.js';
const { put, camMove, fitShadow, ROOM_SUN, sky, applyPreset, ease, easeIO, clamp01, lerp, d2r, ws, PRESETS } = E;
PRESETS.dusk = { ...PRESETS.day, skyTop: '#3A4BB0', skyBot: '#FFB987', sun: '#FFCF96', sunI: 2.9, hs: '#C4C2FF', hg: '#B9705A', hI: 1.0, fog: '#F6BE9C', fogN: 40, fogF: 260, bloom: 0.26, tint: '#FFEBD8', cloud: '#FFD9C4', disc: '#FFD9A0', discK: 3 };
PRESETS.nose = { ...PRESETS.room, sunI: 2.4, hs: '#E2ECFF', hg: '#D9A877', hI: 1.25, bloom: 0.18 };
const pre = (k) => applyPreset(0, k, k), W = () => E.world, V3 = (o) => o.getWorldPosition(new E.camera.position.constructor());
const pop = (t, a, d = 0.16) => { const k = clamp01((t - a) / d); return k <= 0 ? 0 : k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) - (1 - k) * (1 - k) : 1; };
// one peck landing at time a: swings in over 0.09 s, back over 0.13 s
const jab = (t, a) => { const d = t - a; return d < -0.1 ? 0 : d < 0 ? 1 + d / 0.1 : d < 0.14 ? 1 - d / 0.14 : 0; }, jabs = (t, L) => Math.max(0, ...L.map((a) => jab(t, a)));
// steady pecking at f per second (peaks when phase wraps)
const beat = (t, f, ph = 0) => { const u = (t * f + ph) % 1; return u < 0.3 ? 1 - u / 0.3 : u > 0.72 ? (u - 0.72) / 0.28 : 0; };
const big = (B, s) => { B.size = s; }; // must come before B.set
// birds inside the bomb ride with it
function crew(bomb, t, list) { bomb.g.updateMatrixWorld(true); list.forEach(([B, x, z, o]) => { big(B, 0.96); const p = bomb.g.localToWorld(new E.camera.position.constructor(x, FLOOR, z)); B.set(p.x, p.y, p.z, { face: 1, ...o }, t); }); }
export const techShots = [
  shot('S1b bomb over the sea', (t, lt, dur, q) => {
    const S = W().glide, u = easeIO(lt / dur), b = S.bomb.g; W().show('glide'); pre('day'); S.set(t, { flow: 9, shipX: 0.3, shipZ: -12.5, shipS: 0.6 });
    b.position.set(-0.35 + 0.2 * u, 6 - 0.25 * u + 0.03 * Math.sin(t * 5), 0); b.rotation.set(0.05 * Math.sin(t * 2.2), -0.42, -0.16); S.bomb.steer(0.25 * Math.sin(t * 4));
    camMove([0.9, 6.35, 4.7], [0.6, 6.3, 4.6], [0.12, 5.05, 0], [0.12, 5.0, 0], 52, 52, u);
    crew(S.bomb, t, [[birds[2], -0.2, -0.08, { expr: 'happy' }], [birds[1], 0.14, 0.03, { expr: 'plain' }], [birds[0], 0.5, 0.0, { expr: 'proud', peck: 0.25 * beat(t, 1.8) }]]);
    E.world.dust2.set({ c: [0, 6, 0], box: [7, 4, 5], amount: 0.8, streak: 1.6, grain: 0.5, wind: -7, fall: 0, size: 0.03, color: '#FFFFFF', gcolor: '#FFFFFF', gsize: 0.015 }, t); fitShadow(0, 6, 0, 5); sky.at = [60, 110, -300]; }),
  shot('S2a stuffed missile', (t, lt, dur, q) => {
    const S = W().cutaway, u = easeIO(lt / dur); W().show('cutaway'); pre('room'); S.set(t);
    camMove([0.55, 1.35, 3.7], [0.25, 2.55, 5.6], [0, 1.45, 0], [0, 2.25, 0], 46, 52, u);
    put(scientists[1], 1.18, 0, -0.5, { expr: t > q('so stuffed') ? 'awe' : 'neutral', armL: 95, elbowL: 40, armR: 20, elbowR: 20, tilt: 4 }); put(scientists[3], -1.2, 0, -0.6, { expr: 'worried', armR: 140, elbowR: 60, armL: 20, elbowL: 10, tilt: -5 });
    fitShadow(0, 1.8, 0, 5, ROOM_SUN); }),
  shot('S2b no room', (t, lt, dur, q) => {
    const S = W().cutaway, a = q('no room'), hit = a - 0.02, u = easeIO(lt / dur), k = clamp01((t - q('there was')) / (hit - q('there was'))), b = Math.max(0, t - hit); W().show('cutaway'); pre('room');
    const sh = b > 0 ? Math.sin(b * 34) * Math.exp(-b * 7) : 0, x = lerp(1.35, 0.68, k * k) + (b > 0 ? 0.13 * (1 - Math.exp(-b * 9)) : 0) + 0.02 * sh + (t > q('for explosives') ? 0.04 * Math.sin((t - a) * 16) : 0);
    S.set(t, { tnt: true, no: pop(t, a + 0.06), jolt: 0.018 * sh, spring: b > 0 ? 1 : 0 }); S.tnt.position.set(x, 1.02, 0.42); S.tnt.rotation.z = 0.05 * sh; S.no.position.set(0.6, 2.3, 0.7); S.no.rotation.z = 0.05 + 0.03 * sh;
    S.spring.position.set(-0.12 - 0.7 * b, 1.75 + 2.6 * b - 3.4 * b * b, 0.5); S.spring.rotation.z = 0.5 + 7 * b;
    camMove([0.66, 1.5, 3.8], [0.66, 1.5, 3.62], [0.62, 1.36, 0], [0.62, 1.36, 0], 46, 46, u); put(scientists[0], x + 0.37, 0.24, 0.12, { expr: b > 0 ? 'worried' : 'stern', armL: 42, elbowL: -30, armR: 34, elbowR: -70, lean: b > 0 ? -2 : 5, walk: b > 0 ? 0 : 1.6, hitAt: hit }); fitShadow(0, 1.5, 0, 4.5, ROOM_SUN); }),
  shot('S3a flour mill', (t, lt, dur, q) => {
    const S = W().mill, u = easeIO(clamp01(lt / (dur * 0.94))); W().show('mill'); pre('dusk'); S.set(t);
    camMove([1.5, 1.5, 12.5], [0.9, 12.9, 10.6], [0, 3.4, 0], [0, 13.0, 0], 50, 58, u); put(skinner, -0.12, S.ledge, 0.62, { expr: 'happy', armR: 130 + 14 * Math.sin(t * 8), elbowR: 20, armL: 24, elbowL: 30 }); put(scientists[3], -0.6, 0, 2.4, { expr: 'awe', armL: 20, elbowL: 20, armR: 130, elbowR: 40, tilt: -6 });
    [0, 1, 3].forEach((i) => big(birds[i], 1.35)); birds[0].set(-1.05, 11.77, 0.24, { face: 1, expr: 'plain' }, t); birds[1].set(1.05, 11.77, 0.24, { face: -1, expr: 'happy' }, t); birds[3].set(2.2, 11.77, 0.24, { face: -1 }, t); fitShadow(0, lerp(3, 11, u), 0, 11); sky.at = [-90, 70, -300]; sky.size = 34; }),
  shot('S5c ten thousand', (t, lt, dur, q) => {
    const S = W().counter, u = ease(lt / dur), a = t - lt, n = 10000 * easeIO((t - a) / (q.end('thousand times') - a)), m = 45 * easeIO((t - a) / (q.end('minutes') - 0.15 - a)), p = beat(t, 7.5); W().show('counter'); pre('room'); S.set(t, { n, min: m, hit: p });
    camMove([0.12, 1.0, 2.75], [0.03, 0.95, 2.5], [0, 0.79, 0], [0, 0.79, 0], 44, 44, u); const B = birds[0]; big(B, 1.12); B.set(-0.13, 0.52, 0.1, { face: 1, peck: p, expr: 'plain', blink: false }, t); const [px, py] = peckTip(1, 1.12); S.star.position.set(-0.13 + px, 0.52 + py, 0.16); fitShadow(0, 0.8, 0, 2.6, ROOM_SUN); }),
  shot('S6b to the Capitol', (t, lt, dur, q) => {
    const S = W().capitol, u = lt / dur; W().show('capitol'); pre('day'); S.set(t); const x = lerp(-0.42, 0.22, u), z = 0.55, sw = 18 * Math.sin(t * Math.PI * 1.5) /* cancels the walk swing: the hand stays on the handle */, bob = 0.02 * Math.abs(Math.sin(t * 8)); camMove([0.1, 1.15, 5.3], [0.25, 1.2, 5.0], [0, 1.85, -2], [0.08, 1.85, -2], 52, 52, ease(u));
    put(skinner, x, 0, z, { expr: 'content', walk: 1.5, armR: 34 - sw, elbowR: 8, lean: -3 }); const f = Math.sin(t * 21) * 0.02 * (t > q('live pigeon') ? 1.6 : 0.5); S.box.position.set(x + 0.42, 0.44 + bob, z + 0.13); S.box.rotation.z = f; S.feather.position.set(x + 0.67, 0.40 + bob, z + 0.12); S.feather.rotation.z = -1.9 + 0.35 * Math.sin(t * 15); S.sign.position.set(-0.52, 2.35, -0.5); S.sign.rotation.z = -0.02;
    E.world.dust2.set({ c: [0, 2, 0], box: [6, 5, 6], amount: 0.6, streak: 0, grain: 1.2, wind: 0.5, fall: 0.5, size: 0.04, color: '#FFB6CE', gcolor: '#FFA0C0', gsize: 0.028 }, t); fitShadow(0, 2, -4, 13); sky.at = [90, 120, -300]; }),
  shot('S7a peck peck peck', (t, lt, dur, q) => {
    const S = W().peck, i = find('peck peck peck', 0), h = jabs(t, [0, 1, 2].map((k) => ws(i + k) + 0.05)), u = ease(lt / dur); W().show('peck'); pre('nose'); S.set(t, h); camMove([-0.12, 0.52, 1.85], [-0.02, 0.46, 1.5], [0.02, 0.26, 0], [0.03, 0.24, 0], 44, 44, u);
    const B = birds[0], s = 1.15, [px, py] = peckTip(1, s); big(B, s); B.set(-0.17, 0, 0.12, { face: 1, peck: h, expr: h > 0.3 ? 'proud' : 'plain', blink: false }, t); S.star.position.set(-0.17 + px - 0.02, py + 0.03, 0.2); fitShadow(0, 0.4, 0, 2, ROOM_SUN); }),
  shot('S8a how does it steer', (t, lt, dur, q) => {
    const S = W().glide, u = ease(lt / dur), b = S.bomb.g; W().show('glide'); pre('day'); S.set(t, { flow: 6, q: true, shipX: 30 }); b.position.set(-0.35, 6 + 0.02 * Math.sin(t * 4), 0); b.rotation.set(0.03 * Math.sin(t * 2), -0.62, 0); camMove([0.35, 6.25, 3.05], [0.25, 6.2, 2.75], [0.1, 6.08, 0], [0.08, 6.08, 0], 46, 46, u);
    crew(S.bomb, t, [[birds[4], -0.12, 0.0, { expr: 'plain' }], [birds[0], 0.42, 0.06, { expr: t > q('steer') ? 'confused' : 'plain' }]]); [[0.05, 6.78, 0.3, 'how'], [-0.31, 6.7, 0.3, 'pigeon'], [0.42, 6.72, 0.3, 'bomb']].forEach(([x, y, z, w], i) => { const m = S.q[i]; m.position.set(x, y + 0.02 * Math.sin(t * 3 + i), z); m.rotation.z = [0.05, 0.25, -0.22][i] + 0.05 * Math.sin(t * 4 + i); m.scale.setScalar(Math.max(0.01, pop(t, q(w)))); }); fitShadow(0, 6, 0, 4); sky.at = [60, 130, -300]; }),
  shot('S8b lens and screen', (t, lt, dur, q) => {
    const S = W().optics, u = easeIO((t - q('nose')) / (q('onto') + 0.1 - q('nose'))); W().show('optics'); pre('diagram'); S.set(t, { b1: easeIO((t - q('throws') + 0.1) / 0.45), b2: easeIO((t - q('picture')) / 0.55), lens: pop(t, q('lens')), screen: pop(t, q('screen')), ship: pop(t, q('the target') - 0.05) });
    camMove([1.62, 0.12, 4.6], [0.15, 0.1, 4.6], [1.62, -0.12, 0], [0.15, -0.12, 0], 46, 46, u); const B = birds[0]; big(B, 1.35); B.set(-0.78, S.floor, 0.12, { face: 1, expr: t > q('screen') ? 'happy' : 'plain' }, t); fitShadow(0.4, 0, 0, 3, ROOM_SUN); }),
  shot('S8c ship slides left', (t, lt, dur, q) => {
    const S = W().front, k = easeIO((t - q('slides') + 0.08) / 0.5), P = q('pecks') + 0.06, h = jabs(t, [P, P + 0.26, P + 0.5]), u = ease(lt / dur), ship = lerp(0.02, -0.3, k); W().show('front'); pre('nose'); S.set(t, { ship, hit: h }); camMove([0, 0.66, 2.2], [-0.05, 0.62, 2.0], [0, 0.42, 0], [-0.04, 0.42, 0], 44, 44, u);
    const B = birds[0], s = 1.15, [px, py] = peckTip(-1, s), x = lerp(0.24, -0.3 - px, easeIO((t - q('the bird')) / 0.3)); big(B, s); B.set(x, 0, 0.1, { face: -1, peck: h, blink: false, walk: Math.abs(t - q('the bird') - 0.15) < 0.16 ? 1 : 0 }, t); S.star.position.set(x + px, py, 0.16); fitShadow(0, 0.5, 0, 2.4, ROOM_SUN); }),
  shot('S8d air valve', (t, lt, dur, q) => {
    const S = W().front, o = easeIO((t - q('opens')) / 0.22), h = jabs(t, [q('that opens') + 0.06, q('air') + 0.02]), u = ease(lt / dur); W().show('front'); pre('nose'); S.set(t, { ship: -0.3, hit: h, open: o, air: clamp01((t - q('opens') - 0.1) / 0.15), label: pop(t, q('air valve')) }); S.label.position.set(-0.4, 1.0, 0.1);
    camMove([-0.34, 0.68, 2.2], [-0.48, 0.66, 1.95], [-0.36, 0.5, 0], [-0.49, 0.5, 0], 44, 44, u); const B = birds[0], s = 1.15, [px, py] = peckTip(-1, s); big(B, s); B.set(-0.3 - px, 0, 0.1, { face: -1, peck: h, blink: false }, t); S.star.position.set(-0.3, py, 0.16); fitShadow(-0.3, 0.5, 0, 2.4, ROOM_SUN); }),
  shot('S8e fins swing', (t, lt, dur, q) => {
    const S = W().glide, b = S.bomb.g, f = easeIO((t - q('fins')) / 0.3), k = easeIO((t - q('swing')) / 0.62), y = lerp(-0.42, 0.2, k); W().show('glide'); pre('day'); S.set(t, { flow: 8, path: true, shipX: -4.6, shipZ: -19 }); b.position.set(lerp(0.3, 0.12, k), 5, 0); b.rotation.order = 'YXZ'; b.rotation.set(0.32 * Math.sin(k * Math.PI), Math.PI / 2 + y, -0.06); S.bomb.steer(-0.75 * f * (1 - 0.7 * easeIO((t - q('back')) / 0.3)));
    S.turn.forEach((m, i) => { const v = (i + 1) / 8; m.position.set(lerp(0.1, -4.6, v), lerp(4.6, 0.6, v), lerp(-1.6, -17, v)); m.scale.setScalar(Math.max(0.01, (0.6 + 1.6 * v) * pop(t, q('swing') + 0.08 * i))); });
    camMove([0.5, 7.3, 4.6], [0.3, 7.1, 4.3], [-0.12, 4.4, -1.5], [-0.25, 4.4, -1.5], 52, 52, ease(lt / dur)); fitShadow(0, 4, -4, 12); sky.at = [80, 120, -300]; b.rotation.order = 'YXZ'; }),
  shot('S9a confused bird', (t, lt, dur, q) => {
    const S = W().front, h = beat(t, 3.4), u = ease(lt / dur); W().show('front'); pre('nose'); S.set(t, { ship: -0.28, hit: h, wrong: true, q: pop(t, q('confused') - 0.05) }); camMove([0.06, 0.62, 2.2], [0.08, 0.6, 2.1], [0.03, 0.42, 0], [0.05, 0.42, 0], 44, 44, u);
    const B = birds[1], s = 1.15, [px, py] = peckTip(1, s), x = 0.06; big(B, s); B.set(x, 0, 0.1, { face: 1, peck: h, expr: 'confused', tilt: 3 * Math.sin(t * 6) }, t); S.star.position.set(x + px, py, 0.16); S.q.position.set(0.2, 0.74, 0.14); S.q.rotation.z = 0.15 * Math.sin(t * 7); fitShadow(0, 0.5, 0, 2.4, ROOM_SUN); }),
  shot('S9b three birds vote', (t, lt, dur, q) => {
    const S = W().trio, u = ease(lt / dur), a = q('let them'), L = [[a, a + 0.34, a + 0.68], [a + 0.1, a + 0.44], [a + 0.2, a + 0.54]], h = L.map((l) => jabs(t, l)); W().show('trio'); pre('nose'); S.set(t, { hits: h, votes: [pop(t, a), pop(t, a + 0.1), pop(t, a + 0.2)], tally: pop(t, q('vote')) }); camMove([0, 0.78, 3.1], [0, 0.74, 2.85], [0, 0.56, 0], [0, 0.56, 0], 44, 44, u);
    [[birds[0], -1, 0.05], [birds[1], 1, -0.05], [birds[2], -1, 0.05]].forEach(([B, f, o], i) => { const k = pop(t, [q('Skinner put'), q('put in'), q('three')][i], 0.2), [px, py] = peckTip(f, 0.94), x = S.x[i] + o; if (k <= 0) return; big(B, 0.94 * Math.max(0.01, k)); B.set(x, 0, 0.08, { face: f, peck: h[i], expr: i === 1 ? 'confused' : t > q('vote') ? 'proud' : 'plain' }, t); S.star[i].position.set(x + px, py, 0.13); }); fitShadow(0, 0.6, 0, 2.6, ROOM_SUN); }),
];
