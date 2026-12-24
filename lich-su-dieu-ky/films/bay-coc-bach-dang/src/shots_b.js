// The fleet at sea, and the paper stage that explains the tide.
import { E, W, put, shot, pop, day, fitShadow, ease, easeIO, lerp, clamp01, sky } from './shotkit.js';
import { HIGH } from './sets_a.js';
import { river, onDeck, lean, cam, row } from './shots_a.js';
import { tkd, t1, t2, omn, n1, n2, n3, nh1, ngo } from './cast.js';
const Y = HIGH, sea = (t, preset, o = {}, sh = [0, 4, 0, 9]) => river(t, preset, { level: 1, sea: true, flow: -1, ...o }, sh);
const stage = (o) => { day('stage'); W.stage.set(o); fitShadow(0, 2, 0, 6); };
const PROUD = { armL: 38, elbowL: 100, armR: 38, elbowR: 100 };
const audience = row('linh', 0, 0.86, 4.6, 0.8);
export const shots = [
  shot('S3a the fleet comes', (t, lt, dur, q) => {
    sea(t, 'riverHigh', { fleet: [0, -16, 1, 0] }); const s = W.song, z = lerp(-1.2, 1.6, ease(lt / dur));
    [[0, 0, 0, 1.15], [1, -4.0, -5.4, 1.1], [2, 4.1, -6, 1.1], [3, 0.4, -10.5, 1.1]].forEach(([i, x, dz, k]) => { s.ship('ngF', i, x, Y, z + dz, { k, sail: 1, crew: true }, t + i); s.spray(t, x - 1.0 * k, Y, z + dz + 0.4, 1.5, i * 0.3); s.spray(t, x + 1.3 * k, Y, z + dz + 0.4, 1.5, i * 0.3 + 0.5); });
    const k = pop(t, q('Năm') + 0.1, 0.22); s.sign('1288', 0, Y + 1.55, 4.4, 1.0 * k, -0.04 + 0.03 * Math.sin(t * 3));
    cam([0.5, 5.4, 12.6], [0.1, 5.0, 11.8], [0, 5.5, 0], [0, 5.6, 0], ease(lt / dur), 52);
  }),
  shot('S3b hundreds of ships', (t, lt, dur) => {
    sea(t, 'riverHigh', { fleet: [0, 3, 0.92, 0.5] }); const s = W.song; s.place('rock', -9.5, Y, -17, 2.4); s.place('rock', 11, Y, -24, 2.8);
    cam([-1.5, 12.5, 19], [1.2, 13.2, 19], [-0.6, 3.6, -4], [0.6, 3.8, -4], lt / dur, 52);
  }),
  shot('S3c the proud admiral', (t, lt, dur) => {
    sea(t, 'riverHigh', { fleet: [2, -13, 0.9, 0.3] }); const s = W.song, a = 0.05 + 0.02 * Math.sin(t * 3); s.ship('ng', 0, -1.7, Y, 0, { k: 1.6, tilt: a, sail: 1 }, t); s.ship('ngF', 1, 3.6, Y, -6, { k: 1.1, sail: 1 }, t);
    onDeck(omn, 'nguyen', -1.7, Y, 0, a, 1.6, 1.12, { dir: 1, expr: 'smug', ...PROUD, tilt: -4 + 2 * Math.sin(t * 2), blink: false }, 1, 0.05); lean(omn, 0.06); s.spray(t, 2.6, Y, 0.8, 2.2, 0); s.spray(t, 2.0, Y, 0.9, 1.7, 0.5);
    cam([0.9, 4.2, 5.2], [0.65, 4.25, 4.6], [0.15, 4.95, 0], [0.1, 5.0, 0], ease(lt / dur), 52);
  }),
  shot('S4a starving', (t, lt, dur, q) => {
    sea(t, 'riverHigh', { fleet: [0, -14, 0.9, 0.1] }); const s = W.song, a = 0.02 * Math.sin(t * 2), h = q('đang đói'); s.ship('ng', 1, 0.3, Y, 0, { k: 1.6, tilt: a, sail: 0.35 }, t);
    onDeck(n1, 'nguyen', 0.3, Y, 0, a, 1.6, -0.66, { dir: 1, expr: 'sick', armL: 24, elbowL: 118, armR: 24, elbowR: 118, tilt: 12 + 2 * Math.sin(t * 2) }); lean(n1, 0.1);
    const u = easeIO(clamp01((lt - 0.12) / 0.5)), sh = t > h - 0.25 ? 0.06 * Math.sin(t * 38) * clamp01(1.4 - (t - h + 0.25) * 2) : 0; onDeck(n2, 'nguyen', 0.3, Y, 0, a, 1.6, -0.12, { dir: 1, expr: t > h ? 'worried' : 'stern', armL: 62, elbowL: 52, armR: lerp(60, 100, u), elbowR: lerp(48, 22, u), tilt: 7 });
    onDeck(n3, 'nguyen', 0.3, Y, 0, a, 1.6, 0.74, { dir: -1, expr: 'sick', armL: 18, elbowL: 10, armR: 24, elbowR: 122, tilt: -12 }); lean(n3, -0.08);
    s.place('pot', 0.66, 5.02 + sh, 0.45, 1.05, lerp(0, 2.75, u) + sh); const f = t - h, fy = f < 0 ? 4.95 : Math.max(4.6, 4.95 - 4.2 * f * f + (f > 0.29 ? 0.16 * Math.abs(Math.sin((f - 0.29) * 9)) * Math.exp(-(f - 0.29) * 4) : 0)); if (f > -0.03) s.place('grain', 0.62, fy, 0.75, 1.1, Math.min(f, 0.29) * 5 + 0.3);
    cam([0.35, 5.1, 6.9], [0.35, 4.95, 6.0], [0.33, 4.75, 0], [0.38, 4.72, 0], ease(lt / dur), 52);
  }),
  shot('S4b the grain is gone', (t, lt, dur) => {
    sea(t, 'dusk1288', { fleet: null }); const s = W.song, k = clamp01(lt / dur);
    [[0, -2.3, -4.6, 1.25, 0.24, 0.5, 1], [1, 3.4, -7, 1.2, -0.2, 0.8, -1], [2, -0.4, -12, 1.2, 0.14, 0.3, 1]].forEach(([i, x, z, kk, ti, si]) => s.ship('lu', i, x, Y, z, { k: kk, tilt: ti, sink: si + 0.35 * k, fire: 1, sail: 0.8 }, t)); s.place('rock', -12, Y, -26, 2.6); s.place('rock', 13, Y, -28, 3);
    [[-2.1, 1.2], [1.9, -0.9], [-0.7, -2.0], [2.4, 1.9], [-1.5, 2.7], [0.7, -3.4]].forEach(([x, z], i) => s.place('sack', x + 0.1 * Math.sin(t + i), Y + 0.12 + 0.06 * Math.sin(t * 2.4 + i * 2), z, 1.05, 0.14 * Math.sin(t * 1.8 + i)));
    const X = 0.2, a = 0.025 * Math.sin(t * 2.6); s.ship('tr', 0, X, Y, 1.6, { k: 1.35, tilt: a, row: 0 }, t); s.ship('tr', 1, -4.4, Y, -2, { k: 1, row: 0.4 }, t); const c = Math.sin(t * 15) * (lt < 1.05 ? 1 : 0);
    onDeck(tkd, 'tran', X, Y, 1.6, a, 1.35, 0.1, { dir: -1, expr: 'smug', armL: 44 + 5 * c, elbowL: 84 - 12 * c, armR: 44 - 5 * c, elbowR: 84 + 12 * c, tilt: 4 }, 1, 0.1); onDeck(t1, 'tran', X, Y, 1.6, a, 1.35, -0.72, { dir: 1, expr: 'laugh', laugh: true, armR: 150 + 14 * Math.sin(t * 10), elbowR: 8 }, 1, 0.05); onDeck(t2, 'tran', X, Y, 1.6, a, 1.35, 0.9, { dir: -1, expr: 'happy', armL: 150 - 14 * Math.sin(t * 11), elbowL: 8 }, 1, 0.05);
    cam([0.4, 4.9, 8.2], [0.15, 4.8, 7.4], [0.1, 4.75, 1], [0.1, 4.75, 1], ease(lt / dur), 52);
  }),
  shot('S4c only one way home', (t, lt, dur, q) => {
    sea(t, 'dusk1288', { fleet: [-3, -20, 0.9, 0.3] }); const s = W.song, a = 0.02 * Math.sin(t * 2), X = -2.75; s.place('rock', -9, Y, -15, 2.6); s.place('rock', 8.6, Y, -17, 3); s.place('rock', 3.3, Y - 0.5, 0.4, 0.36);
    s.ship('ng', 2, X, Y, 0, { k: 1.6, tilt: a, sail: 0.5 }, t); const u = easeIO(clamp01((lt - 0.25) / 0.35)); onDeck(omn, 'nguyen', X, Y, 0, a, 1.6, 0.98, { dir: 1, expr: 'sick', armR: lerp(20, 84, u), elbowR: lerp(20, 2, u), armL: 16, elbowL: 14, tilt: 6 + 3 * Math.sin(t * 2) }, 1, 0.05);
    s.home(0.86, Y, 1.4, 0.92, 0.03 * Math.sin(t * 2.2));
    cam([-0.05, 4.8, 8.6], [0.1, 4.75, 8.0], [0.0, 4.75, 0], [0.12, 4.7, 0], ease(lt / dur), 52);
  }),
  shot('S12 the same trap', (t, lt, dur, q) => {
    const w = 0.03 * Math.sin(t * 9), P = [0.05, 0.3, 0.55].map((d) => pop(t, q('Sao') + d, 0.2)); stage({ stakes: [[0, -1.12, -0.95, 0, 1.0, w], [1, 1.12, -0.7, 0, 1.0, -w]], ask: [[-1.55, 4.85, 0.3, P[0], 0.2], [0.05, 5.15, 0.3, P[1] * 1.35, -0.05], [1.6, 5.1, 0.3, P[2], -0.2]] });
    put(nh1, -1.12 - w * 2, 1.92, 0.15, { dir: 1, expr: 'worried', armL: 60 + 20 * Math.sin(t * 12), elbowL: 30, armR: 60 - 20 * Math.sin(t * 12), elbowR: 30, tilt: 6 }); put(omn, 1.12 + w * 2, 2.1, 0.15, { dir: -1, expr: lt > 0.55 ? 'awe' : 'worried', armL: 70 + 18 * Math.sin(t * 11), elbowL: 26, armR: 70 - 18 * Math.sin(t * 11), elbowR: 26, tilt: -6 });
    cam([0, 2.9, 7.9], [0, 2.95, 7.3], [0, 2.95, 0], [0, 3.0, 0], ease(lt / dur), 52);
  }, { fg: [audience] }),
  shot('S13a not the stakes', (t, lt, dur, q) => {
    const c = q('không phải'), k = pop(t, c, 0.2), sh = t > c ? 0.05 * Math.sin(t * 60) * clamp01(1 - (t - c) * 4) : 0; stage({ stakes: [[2, 0.62 + sh, -0.35, 0, 1.0]], x: [0.68, 2.1, 0.4, k * 0.74], signs: { coc: [0, lerp(7, 4.75, Math.min(1, pop(t, q('Vì') + 0.02, 0.25))), 0.1] } });
    put(ngo, -1.1, 0.95, 0.5, { dir: 1, expr: 'smugTalk', talk: true, armR: t > c ? 62 : 40, elbowR: t > c ? 40 + 30 * Math.sin(t * 13) : 90, armL: 30, elbowL: 100, tilt: 3 * Math.sin(t * 7) }); W.stage.podium(-1.1, 0.95, 0.4);
    cam([0.02, 2.75, 7.9], [0.02, 2.75, 7.4], [0, 2.8, 0], [0, 2.8, 0], ease(lt / dur), 52);
  }, { fg: [audience] }),
  shot('S13b it is the hour', (t, lt, dur, q) => {
    const u = easeIO(clamp01(lt / (dur - 0.15))); stage({ clock: [t, u * 6.283 * 1.75 + 0.3, 0.5 - 0.42 * Math.cos(u * 6.283)], signs: { gio: [0, lerp(8, 5.15, Math.min(1, pop(t, q('giờ giấc') - 0.05, 0.24))), 0.2] } });
    cam([0, 3.05, 7.0], [0, 3.25, 7.6], [0, 3.05, 0], [0, 3.3, 0], ease(lt / dur), 52);
  }, { fg: [audience] }),
  shot('S13c two tides a day', (t, lt, dur, q) => {
    stage({ tide: [t, clamp01(0.04 + 0.96 * easeIO(clamp01(lt / (dur - 0.35)))), 2, false], signs: { hai: [0, lerp(8, 5.2, Math.min(1, pop(t, t - lt + 0.02, 0.25))), 0.1] } });
    cam([0, 3.2, 7.9], [0, 3.25, 7.5], [0, 3.25, 0], [0, 3.3, 0], ease(lt / dur), 52);
  }, { fg: [audience] }),
  shot('S13d one tide a day', (t, lt, dur, q) => {
    stage({ tide: [t, clamp01(0.08 + 0.9 * easeIO(clamp01(lt / (dur - 0.3)))), 1, true], signs: { mot: [0, lerp(8, 5.2, Math.min(1, pop(t, t - lt + 0.02, 0.2))), 0.1] } });
    cam([0, 3.3, 7.5], [0, 3.3, 7.2], [0, 3.3, 0], [0, 3.3, 0], ease(lt / dur), 52);
  }, { fg: [audience] }),
  shot('S14 the sea is empty', (t, lt, dur) => {
    sea(t, 'dusk1288', { fleet: null }, [0, 4, 3, 7]); const s = W.song, k = lt / dur; s.place('rock', -11, Y, -26, 3); s.place('rock', 12, Y, -30, 3.2); s.place('rock', 6.4, Y, -38, 2.2);
    s.ship('far', 3, 1.0 + k * 0.5, Y, -30, { k: 0.75 }, t); s.place('wreck', -0.45 + 0.35 * k, Y + 1.05 + 0.08 * Math.sin(t * 1.9), 2.2, 0.95, 0.06 * Math.sin(t * 1.5)); s.place('plank', 1.6 + 0.2 * k, Y + 0.08, 3.6, 1.2, 0.1); s.place('plank', -1.9, Y + 0.06, 0.6, 1.2, -0.15); s.place('sack', 2.2, Y + 0.05 + 0.04 * Math.sin(t * 2), -1.4, 0.9, 0.2);
    cam([0.2, 4.9, 9.6], [0.1, 5.2, 10.6], [0.1, 4.9, 0], [0.1, 5.0, 0], lt / dur, 52);
  }),
];
