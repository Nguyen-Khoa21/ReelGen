// The river shots. Yuan ships run left to right (bow +x), the Tran boats come from the right and lure them on.
import { E, W, put, camMove, shot, pop, day, fitShadow, ease, easeIO, lerp, clamp01, sky } from './shotkit.js';
import { waterY, HIGH, LOW } from './sets_a.js';
import { ngo, nh1, nh2, thd, t1, t2, t3, t4, g1, g2, omn, n1, n2, n3, n4, crab } from './cast.js';
export const river = (t, preset, o, sh = [0, 2, 0, 9]) => { day('song', preset); W.song.set(t, o); fitShadow(...sh); sky.at = [70, 92, -300]; sky.size = 30; };
// a man on the deck of a ship that sits at (X, Y, Z), tilted by a, dx along the deck
const DECK = { nguyen: 0.5, namhan: 0.45, tran: 0.12, luong: 0.4 };
export const onDeck = (P, kind, X, Y, Z, a, k, dx, pose = {}, flip = 1, extra = 0) => { const h = DECK[kind], x = X + k * flip * (dx * Math.cos(a) - h * Math.sin(a)), y = Y + k * (h * Math.cos(a) + dx * Math.sin(a)); put(P, x, y + extra, Z - 0.05 * k, pose); P.puppet.rotation.z = flip * a * 0.8; return [x, y]; };
export const lean = (P, a) => { P.puppet.rotation.z = a; };
export const shake = (t, t0, a = 0.09, d = 0.35) => { const u = (t - t0) / d; return u > 0 && u < 1 ? a * (1 - u) * Math.sin(t * 75) : 0; };
export const cam = (p0, p1, l0, l1, u, f = 52, s = 0) => camMove([p0[0] + s, p0[1] + s * 0.7, p0[2]], [p1[0] + s, p1[1] + s * 0.7, p1[2]], [l0[0] + s, l0[1], l0[2]], [l1[0] + s, l1[1], l1[2]], f, f, u);
export const row = (kind = 'linh', x = 0, top = 0.7, d = 4.6, s = 1) => [kind, x, top, d, s];
export const flail = (t, i = 0) => ({ armL: 105 + 30 * Math.sin(t * 13 + i), elbowL: 40, armR: 110 + 30 * Math.sin(t * 12 + i * 2), elbowR: 35 });

export const shots = [
  // ---------- hook ----------
  shot('S1a a warship hung on stakes', (t, lt, dur) => {
    river(t, 'dawn938', { level: 0 }, [0, 3, 0, 7]); const s = W.song, a = 0.3 + 0.025 * Math.sin(t * 5), X = 0, Y = 1.95;
    s.ship('nh', 0, X, Y, 0, { tilt: a, bob: 0, sail: 1, hole: 1, holeX: 0.1 }, t); s.poke(0, -0.35, 0.3, 0.16, { h: 3.0, k: 1.25, rz: -0.16 }); s.poke(1, 1.5, 0, 0.3, { h: 2.9, k: 1.2, rz: 0.1 });
    const sl = 0.5 * ease(lt / dur); onDeck(nh1, 'namhan', X, Y, 0, a, 1, 0.35 - sl, { dir: 1, expr: 'awe', ...flail(t) }); onDeck(nh2, 'namhan', X, Y, 0, a, 1, -0.75 - sl * 0.9, { dir: -1, expr: 'worried', ...flail(t, 2) });
    s.spray(t, -2.2, LOW, 0.6, 1.2); s.spray(t, 1.3, LOW, 0.7, 0.9, 0.5);
    cam([0.1, 2.6, 10.2], [0, 2.8, 8.9], [0, 2.7, 0], [0, 2.75, 0], ease(lt / dur));
  }, { fg: [row()] }),
  shot('S1b two ships, two centuries', (t, lt, dur, q) => {
    river(t, 'dawn938', { level: 0 }, [0, 3, 0, 9]); const s = W.song, hit = q.end('hai lần') - 0.45, k = clamp01((t - (hit - 0.5)) / 0.5), a = 0.3;
    s.ship('nh', 0, -1.75, 1.95, -0.6, { k: 0.66, tilt: a, bob: 0, hole: 1, holeX: 0.1 }, t); s.poke(0, -2.0, 0.3, -0.4, { h: 2.9, rz: -0.16 }); onDeck(nh1, 'namhan', -1.75, 1.95, -0.6, a, 0.66, 0.2, { expr: 'awe', ...flail(t) }); nh1.root.scale; 
    const X = lerp(7.5, 1.85, ease(k)), b = t > hit ? 0.3 + 0.12 * Math.exp(-(t - hit) * 6) * Math.cos(t * 40) : 0.04; s.ship('ng', 0, X, lerp(1.9, 1.95, k), 0.2, { k: 0.62, flip: true, tilt: b, bob: 0, hole: t > hit ? 1 : 0, holeX: 0.1 }, t); s.poke(1, 2.1, 0.3, 0.4, { h: 2.9, rz: 0.16 });
    onDeck(n1, 'nguyen', X, 1.95, 0.2, b, 0.62, 0.3, { dir: -1, expr: t > hit ? 'awe' : 'laugh', ...(t > hit ? flail(t) : { armR: 80, elbowR: 10 }) }, -1);
    s.burst(t, hit, 1.6, 2.1, 0.8, 12, 3.6, 2); s.splash(t, hit, 1.6, LOW, 0.9, 2.4);
    s.sign('938', -1.75, 6.55, 0.2, pop(t, t - lt + 0.12) * 1.15, -0.04); s.sign('1288', 1.75, 6.55, 0.4, pop(t, hit + 0.12) * 1.15, 0.05);
    cam([0, 3.2, 13.4], [0, 3.3, 12.6], [0, 3.7, 0], [0, 3.75, 0], ease(lt / dur), 52, shake(t, hit));
  }, { fg: [row()] }),
  shot('S1c O Ma Nhi and the stake in his deck', (t, lt, dur, q) => {
    river(t, 'riverLow', { level: 0 }, [0, 3, 0, 4]); const s = W.song, a = 0.16, see = q('dính') - 0.05; s.ship('ng', 0, 0.6, 1.95, 0, { tilt: a, bob: 0 }, t); s.ship('far', 0, -5, 0.6, -9, {}, t); s.ship('far', 1, 4.6, 0.6, -10, { tilt: 0.25 }, t);
    s.poke(0, 0.46, 1.4, -0.12, { h: 2.55, k: 1.15, rz: -0.12 }); const look = t < see;
    onDeck(omn, 'nguyen', 0.6, 1.95, 0, a, 1, -0.98, { dir: 1, expr: look ? 'worried' : 'awe', tilt: look ? 14 : -4, armR: look ? 62 : 25, elbowR: look ? 25 : 20, armL: look ? 20 : 95, elbowL: look ? 20 : 65, hitAt: see }); lean(omn, look ? -0.08 : 0.02);
    cam([0.05, 3.5, 4.3], [0.0, 3.5, 3.75], [0.0, 3.22, 0], [0.0, 3.25, 0], ease(lt / dur));
  }, { fg: [] }),
  // ---------- 938 ----------
  shot('S2a Ngo Quyen on the bank', (t, lt, dur) => {
    river(t, 'dawn938', { level: 0, shore: { z: 1.6, y: 0.9 } }, [0, 2, 3, 6]); const s = W.song, w = lt * 0.75;
    put(ngo, -0.42, 0.9, 4.3, { dir: 1, expr: 'content', armR: 78, elbowR: 6, armL: 28, elbowL: -62 });
    [[t1, 0.2], [t2, 1.75]].forEach(([P, dx], i) => put(P, 0.1 + dx - 0.9 + w, 0.9, 2.7, { dir: 1, walk: 2.4, expr: i ? 'content' : 'worried', armL: 150, elbowL: 20, armR: 150, elbowR: 20 })); s.poke(0, -0.75 + w, 2.62, 2.75, { h: 2.6, k: 0.9, rz: -Math.PI / 2 + 0.03 });
    s.gang(t, 1, -2.1, 0.25, -1.4, 1.25); s.gang(t, 0, 2.2, 0.25, -3.4, 1.15);
    cam([0.0, 2.35, 8.6], [0.12, 2.3, 7.9], [0.0, 1.98, 3], [0.08, 1.98, 3], ease(lt / dur));
  }, { fg: [row('dan', 0, 0.74)] }),
  shot('S2b the mallet', (t, lt, dur) => {
    river(t, 'dawn938', { level: 0, shore: { z: 1.6, y: 0.9 } }, [0, 2, 3, 4]); const s = W.song, T = 0.52, n = Math.floor(lt / T + 0.35), u = (lt / T + 0.35) % 1, h = 1.12 - 0.13 * (n + (u < 0.12 ? u / 0.12 : 1)), sw = u > 0.72 ? lerp(0, 1, ease((u - 0.72) / 0.28)) : u < 0.12 ? 1 : lerp(1, 0, easeIO((u - 0.12) / 0.6));
    s.poke(0, 0.62, 0.85, 3.4, { h, k: 1.5, rz: 0.04 }); put(t1, -0.62, 0.9, 3.35, { dir: 1, expr: sw > 0.8 ? 'laugh' : 'stern', armR: lerp(165, 82, sw), elbowR: lerp(25, 4, sw), armL: lerp(150, 60, sw), elbowL: 20 }); lean(t1, lerp(0.1, -0.16, sw));
    const m = s.place('mallet', lerp(-1.15, 0.36, sw), lerp(2.86, 0.85 + h + 0.1, sw), 3.5, 1.5, lerp(1.0, -1.45, sw)); m.position.z = 3.52;
    s.splash(t, t - lt + (n - 0.35) * T, 0.62, 0.95, 3.7, 0.7, 0.3); s.gang(t, 2, 1.6, 0.25, -1.6, 1.2);
    cam([0, 2.0, 7.0], [0.05, 1.98, 6.4], [-0.05, 1.72, 3.4], [-0.02, 1.7, 3.4], ease(lt / dur), 52, u < 0.15 ? 0.02 * Math.sin(t * 90) : 0);
  }, { fg: [['reeds', -0.95, 0.72, 2.2, 0.9], ['reeds', 0.95, 0.74, 2.2, 0.9]] }),
  shot('S2c the tide covers them', (t, lt, dur, q) => {
    const gone = q.end('biến mất') - (t - lt); const L = lerp(0.12, 1, easeIO(clamp01(lt / Math.max(0.6, Math.min(gone, dur - 0.15)))));
    river(t, 'dawn938', { level: L, cut: true, front: false }, [0, 2, 0, 8]); const s = W.song; s.ship('tr', 0, 3.4 - lt * 0.5, waterY(L), -4.2, { flip: true, row: 1 }, t); s.ship('far', 0, -4.6 + lt * 0.4, waterY(L), -9.6, {}, t);
    cam([0, 2.6, 9.6], [0, 2.7, 9.2], [0, 1.9, 0], [0, 2.05, 0], ease(lt / dur));
  }),
  shot('S2d the tide drops, the ship does not', (t, lt, dur, q) => {
    const hit = q('mắc') - 0.05, L = lerp(1, 0, easeIO(clamp01(lt / Math.max(0.5, hit - (t - lt) + 0.15)))); const st = clamp01((t - hit) / 0.16);
    river(t, 'dawn938', { level: L }, [0, 3, 0, 7]); const s = W.song, Y = Math.max(1.95, waterY(L)), a = st * 0.26 + (st ? 0.1 * Math.exp(-(t - hit) * 7) * Math.sin(t * 42) : 0.03 * Math.sin(t * 5)); s.ship('nh', 0, 0.1, Y, 0, { tilt: a, bob: st ? 0 : 1, hole: st, holeX: 0.1 }, t); if (st) { s.poke(0, -0.35, 0.3, 0.16, { h: 3.0, k: 1.25, rz: -0.16 }); s.poke(1, 1.55, 0, 0.3, { h: 2.9, k: 1.2, rz: 0.1 }); }
    onDeck(nh1, 'namhan', 0.1, Y, 0, a, 1, 0.5, st ? { expr: 'awe', ...flail(t) } : { expr: 'laugh', armR: 80 }); onDeck(nh2, 'namhan', 0.1, Y, 0, a, 1, -0.8, st ? { dir: -1, expr: 'worried', ...flail(t, 2) } : { expr: 'content' });
    s.burst(t, hit, 0.2, 2.1, 0.8, 16, 3.8, 3); s.splash(t, hit, -0.6, LOW, 1.0, 2.2); s.splash(t, hit + 0.06, 1.6, LOW, 1.0, 1.7);
    cam([0.1, 3.6, 11.0], [0, 2.9, 9.6], [0, 3.0, 0], [0, 2.8, 0], ease(lt / dur), 52, shake(t, hit));
  }, { fg: [row('dan', 0, 0.72)] }),
  // ---------- 1288, the trap is laid ----------
  shot('S5a Tran Hung Dao looks at the river', (t, lt, dur) => {
    river(t, 'riverLow', { level: 0.12, shore: { z: 1.6, y: 0.9 } }, [0, 2, 3, 5]); const s = W.song;
    put(thd, 0, 0.9, 4.1, { dir: 1, expr: 'content', armL: 26, elbowL: -58, armR: 26, elbowR: -58, tilt: 3 * Math.sin(t * 1.5) }); put(g1, -1.15, 0.9, 2.7, { dir: 1, expr: 'neutral', armR: 30, elbowR: 80 }); put(g2, 1.2, 0.9, 2.6, { dir: -1, expr: 'neutral', armL: 30, elbowL: 80 });
    s.ship('tr', 0, -2.4, 0.95, -3.5, { row: 0.3 }, t);
    cam([0.35, 2.4, 8.0], [0.1, 2.3, 7.2], [0.05, 1.95, 3.6], [0, 1.95, 3.6], ease(lt / dur));
  }, { fg: [row('linh', 0, 0.74)] }),
  shot('S5b planting the forest', (t, lt, dur) => {
    river(t, 'riverLow', { level: 0, grow: (k) => clamp01(0.25 + lt * 1.5 - (k.row * 0.16 + Math.abs(k.x) * 0.06)) }, [0, 2, 0, 9]); const s = W.song;
    s.gang(t, 1, -2.3, 0.3, 3.0, 1.25); s.gang(t, 0, 1.75, 0.3, 1.2, 1.2, -1); s.gang(t, 2, -1.6, 0.3, -1.2, 1.2); s.gang(t, 4, 3.0, 0.3, -3.4, 1.2, -1); s.gang(t, 3, -3.7, 0.3, -5.8, 1.2); s.gang(t, 5, 0.7, 0.3, -7.6, 1.2);
    cam([0.4, 6.0, 12.6], [-0.3, 6.6, 11.8], [0, 2.2, -0.6], [0, 2.1, -0.6], ease(lt / dur));
  }, { fg: [row('linh', 0, 0.74)] }),
  shot('S5c a lid of grass', (t, lt, dur) => {
    river(t, 'riverLow', { level: 0.45, shore: { z: 4.6, y: 1.4 }, front: false, stakes: true }, [0, 2, 2, 4]); const s = W.song, k = ease(clamp01((lt - 0.12) / 0.38)), y = waterY(0.45);
    s.poke(0, 0.38, 0.2, 3.1, { h: 2.3, k: 1.35 }); s.poke(1, -1.15, 0.2, 1.6, { h: 2.25, k: 1.2 }); s.poke(2, 1.6, 0.2, 1.0, { h: 2.2, k: 1.2 }); s.place('grass', -1.15, y + 0.4, 1.95, 1.25); s.place('grass', 1.6, y + 0.36, 1.4, 1.2);
    put(t1, -0.42, 1.0, 3.0, { dir: 1, expr: k > 0.95 ? 'smug' : 'content', armR: lerp(120, 66, k), elbowR: lerp(20, 10, k), armL: lerp(60, 32, k), elbowL: 60, tilt: 6 * k }); lean(t1, -0.12 * k); s.place('grass', 0.38, lerp(3.35, y + 0.4, k), 3.4, 1.4 + 0.1 * Math.sin(k * 3.14), 0.06 * Math.sin(t * 6));
    put(t2, 0.95, 1.0, 1.2, { dir: -1, expr: 'content', armL: 60, elbowL: 40, armR: 40, elbowR: 50 });
    cam([0.1, 3.2, 6.9], [0.08, 3.1, 6.3], [-0.02, 2.0, 2.9], [0, 1.98, 2.9], ease(lt / dur));
  }, { fg: [['reeds', -0.98, 0.7, 2.2, 1.0], ['reeds', 0.98, 0.72, 2.2, 1.0]] }),
  shot('S6a planting is easy', (t, lt, dur) => {
    river(t, 'riverLow', { level: 0, shore: { z: 1.6, y: 0.9 } }, [0, 2, 3, 4]); const s = W.song; s.poke(0, 0.5, 0.85, 3.5, { h: 1.85, k: 1.5, rz: 0.03 });
    put(t1, -0.18, 0.9, 3.6, { dir: 1, expr: 'cool', armR: 74, elbowR: 14, armL: 48, elbowL: 118 + 6 * Math.sin(t * 8), hitAt: t - lt + 0.1 }); lean(t1, -0.16); s.place('mallet', -0.98, 1.38, 3.3, 1.5, 0.12); s.gang(t, 1, -2.0, 0.3, -1.6, 1.2); s.gang(t, 0, 2.0, 0.3, -3.6, 1.2);
    cam([0.02, 2.1, 7.2], [0.02, 2.05, 6.6], [0, 1.75, 3.5], [0, 1.72, 3.5], ease(lt / dur));
  }, { fg: [['reeds', 0.95, 0.72, 2.2, 0.9]] }),
  shot('S6b the tide is the hard part', (t, lt, dur) => {
    const L = 0.18 + 0.12 * Math.sin(lt * 5); river(t, 'riverLow', { level: L, shore: { z: 1.4, y: 0.9 } }, [0, 2, 3, 4]); const s = W.song;
    s.place('stick', 0.62, 1.5, 3.7, 1.45, 0.02 * Math.sin(t * 4)); put(thd, -0.32, 0.72, 3.4, { dir: 1, expr: lt > dur * 0.55 ? 'worried' : 'neutral', armR: 70, elbowR: 20, armL: 40, elbowL: 125, tilt: 10 + 3 * Math.sin(t * 4) }); put(g1, -1.35, 0.9, 2.0, { dir: 1, expr: 'worried', armR: 40, elbowR: 100 });
    const c = clamp01(lt / dur); crab.put(t, 0.62, lerp(1.15, 2.12, ease(c)), 3.85, { s: 0.55, dir: -1, scuttle: 1 });
    cam([0.08, 2.0, 7.2], [0.1, 1.95, 6.5], [0.06, 1.66, 3.4], [0.08, 1.68, 3.4], ease(lt / dur));
  }, { fg: [['reeds', -0.95, 0.73, 2.2, 0.9]] }),
  // ---------- the fleet walks in ----------
  shot('S8a the fleet enters', (t, lt, dur) => {
    river(t, 'riverHigh', { level: 1, stakes: false, boats: false }, [0, 4, -2, 11]); const s = W.song, y = HIGH;
    [[0, 0.1, -1.6, 0.92], [1, -2.6, -5, 0.86], [2, 2.7, -5.6, 0.86], [3, 0.2, -9.4, 0.8]].forEach(([i, x, z, k]) => { const Z = z + lt * 1.0; s.ship('ngF', i, x, y, Z, { k }, t + i); s.spray(t, x - 0.7, y, Z + 0.35, 0.9, i * 0.3); s.spray(t, x + 0.8, y, Z + 0.35, 0.9, i * 0.3 + 0.5); });
    [[-5.4, -9.6], [5.6, -9.8], [-4.0, -11.4], [3.6, -11.6], [-1.6, -11.8], [1.7, -12]].forEach(([x, z], i) => s.ship('far', i, x, y, z + lt * 0.5, { k: 0.78, flip: x > 0 }, t));
    cam([0.6, 7.8, 10.2], [0.2, 7.4, 9.4], [0, 4.7, -3], [0, 4.7, -3], ease(lt / dur));
  }, { fg: [row('linh', 0, 0.74), ['reeds', -0.9, 0.62, 3.0, 1.2], ['reeds', 0.92, 0.62, 3.0, 1.2]] }),
  shot('S8b under the keel', (t, lt, dur) => {
    river(t, 'riverHigh', { level: 1, cut: true, front: false, grow: () => 0.62 }, [0, 3, 0, 8]); const s = W.song, X = -1.9 + lt * 2.2; s.ship('ng', 0, X, HIGH, 0.35, { k: 0.82, tilt: 0.02 * Math.sin(t * 3) }, t); onDeck(n1, 'nguyen', X, HIGH, 0.35, 0, 0.82, 0.9, { expr: 'laugh', laugh: true, armR: 80 }); onDeck(n2, 'nguyen', X, HIGH, 0.35, 0, 0.82, -0.6, { expr: 'content' }); s.spray(t, X + 2.6, HIGH, 0.6, 1.1); s.ship('ng', 1, X - 5.3, HIGH, -2.6, { k: 0.8 }, t + 1);
    cam([0, 3.5, 10.6], [0.3, 3.4, 9.9], [0, 2.9, 0], [0.3, 2.85, 0], ease(lt / dur));
  }),
  shot('S8c the Tran attack', (t, lt, dur, q) => {
    const stop = q('rồi'), T = Math.min(t, stop), L = T - (t - lt), fz = t > stop; river(T, 'riverHigh', { level: 1, stakes: false }, [0, 4, 0, 8]); const s = W.song, y = HIGH;
    [[0, 1.55 - L * 0.7, 1.6, [t1, t2]], [1, 2.3 - L * 0.7, -1.6, [t3]], [2, 0.5 - L * 0.6, -3.6, [t4]]].forEach(([i, x, z, men]) => { s.ship('tr', i, x, y, z, { flip: true, row: 2.2, k: 0.85 }, T + i); men.forEach((P, j) => { put(P, x - 0.75 + j * 1.25, y + 0.1, z - 0.05, { dir: -1, expr: fz ? 'awe' : 'talk', talk: !fz, exprTalk: 'laugh', armL: fz ? 60 : 140 + 25 * Math.sin(T * 11 + i + j), elbowL: 10, armR: 60, elbowR: 30 }); }); s.spray(T, x - 1.9, y, z + 0.3, 0.9, i * 0.4); });
    [[0, -4.0 + L * 0.5, -5.2], [1, -2.6 + L * 0.4, -9]].forEach(([i, x, z]) => s.ship('ng', i, x, y, z, { k: 0.95 }, T + i));
    for (let i = 0; i < 9; i++) { const u = (L * 1.1 + i * 0.29) % 1.25, x = 1.6 - u * 5.4, h = 4.6 + (i % 3) * 0.5 + Math.sin(Math.min(1, u) * 3.1) * 1.4; s.place('arrow', x, h, -1.2 - (i % 4) * 0.7, 0.85, Math.PI - Math.cos(Math.min(1, u) * 3.1) * -0.35); }
    cam([0.2, 5.0, 8.6], [0, 4.9, 8.0], [0.1, 4.25, -0.6], [0, 4.25, -0.6], ease(L / dur));
  }, { fg: [row('linh', 0, 0.76)] }),
  shot('S8d they turn tail', (t, lt, dur) => {
    river(t, 'riverHigh', { level: 1, stakes: false }, [0, 4, 0, 8]); const s = W.song, y = HIGH, k = clamp01((lt - 0.05) / 0.28), go = Math.max(0, lt - 0.3);
    [[0, 0.1, 1.6, [t1, t2]], [1, 1.0, -1.6, [t3]], [2, -0.9, -3.6, [t4]]].forEach(([i, x0, z, men]) => { const x = x0 + go * go * 5.5, f = Math.cos(k * Math.PI); s.ship('tr', i, x, y, z, { k: 0.85, ry: 0, flip: f > 0, row: 5, tilt: 0.1 * k }, t * 1.4 + i); s.ship('tr', i, x, y, z, { k: 0.85, flip: f > 0, row: 5, tilt: 0.09 * k }, t * 1.4 + i); men.forEach((P, j) => { put(P, x + (j ? 0.65 : -0.6), y + 0.14 + 0.06 * Math.abs(Math.sin(t * 16 + j)), z - 0.05, { dir: k < 0.5 ? -1 : 1, expr: 'awe', armL: 70 + 50 * Math.sin(t * 22 + j), elbowL: 30, armR: 70 - 50 * Math.sin(t * 22 + j), elbowR: 30 }); lean(P, -0.14 * k); }); s.spray(t, x - 1.8, y, z + 0.3, 1.5, i * 0.4); s.spray(t, x - 1.2, y, z + 0.35, 1.2, i * 0.4 + 0.5); });
    [[0, -4.2 + lt, -5.6], [1, -2.4 + lt, -9]].forEach(([i, x, z]) => s.ship('ng', i, x, y, z, { k: 0.95 }, t + i));
    cam([0, 5.0, 8.4], [0.5, 4.9, 8.2], [0.1, 4.2, -0.6], [0.6, 4.2, -0.6], ease(lt / dur));
  }, { fg: [row('linh', 0, 0.76)] }),
  shot('S8e after them', (t, lt, dur) => {
    river(t, 'riverHigh', { level: 1, stakes: false }, [0, 4, 0, 4]); const s = W.song, a = 0.03 * Math.sin(t * 4), Y = HIGH; s.ship('ng', 0, -0.5, Y, 0, { tilt: a }, t); s.ship('ng', 1, -3.4, Y, -5.4, { k: 0.9 }, t); s.ship('ng', 2, 3.6, Y, -7.4, { k: 0.9 }, t + 1); s.ship('tr', 0, 3.2 + lt, Y, -3.4, { k: 0.8, row: 4 }, t);
    onDeck(omn, 'nguyen', -0.5, Y, 0, a, 1, 0.42, { dir: 1, expr: 'stern', talk: true, exprTalk: 'laugh', armR: 92 + 6 * Math.sin(t * 20), elbowR: 2, armL: 35, elbowL: 70, hitAt: t - lt + 0.1 }); lean(omn, -0.1); onDeck(n1, 'nguyen', -0.5, Y, 0, a, 1, -0.55, { dir: 1, expr: 'laugh', armR: 150, elbowR: 10 });
    cam([0.1, 4.7, 4.4], [0.14, 4.65, 3.9], [0.1, 4.45, 0], [0.14, 4.45, 0], ease(lt / dur));
  }, { fg: [['reeds', -0.8, 0.66, 2.4, 1.2], ['reeds', 0.85, 0.7, 2.4, 1.1]] }),
  shot('S9a the whole fleet charges', (t, lt, dur) => {
    river(t, 'riverHigh', { level: 1, stakes: false, flow: -9 }, [0, 4, 0, 10]); const s = W.song, Y = HIGH;
    [[0, -1.5, 0.6, 1], [1, 1.3, -4.4, 0.95], [2, -4.6, -4.8, 0.95], [3, -1.4, -8.6, 0.9]].forEach(([i, x, z, k]) => { const X = x + lt * 0.7 + 0.12 * Math.sin(t * 5 + i), a = 0.07 + 0.05 * Math.sin(t * 7 + i); s.ship('ng', i, X, Y, z, { k, tilt: a, sail: 1 }, t * 1.3 + i); s.spray(t, X + 3.0 * k, Y, z + 0.3, 1.9, i * 0.3); s.spray(t, X + 2.4 * k, Y, z + 0.4, 1.5, i * 0.3 + 0.5); if (i === 0) { onDeck(n1, 'nguyen', X, Y, z, a, k, 1.0, { expr: 'laugh', laugh: true, armR: 150 + 15 * Math.sin(t * 12), elbowR: 8 }); onDeck(n2, 'nguyen', X, Y, z, a, k, -0.3, { expr: 'laugh', armR: 150 - 15 * Math.sin(t * 11), elbowR: 8 }); } });
    cam([-0.6, 5.0, 11.8], [0.4, 4.9, 11.2], [0, 5.0, 0], [0.6, 5.0, 0], ease(lt / dur), 52, 0.012 * Math.sin(t * 40));
  }, { fg: [row('dan', 0, 0.75), ['reeds', -0.95, 0.66, 2.6, 1.1]] }),
  // ---------- the trap closes ----------
  shot('S10 the river grows teeth', (t, lt, dur, q) => {
    const L = lerp(0.95, 0, easeIO(clamp01((lt - 0.2) / Math.max(0.5, dur - 0.5)))); river(t, 'dusk1288', { level: L, boats: false }, [0, 2, 0, 10]); const s = W.song, y = waterY(L);
    [[0, 0.1, -7.6, 0.95], [1, -3.1, -9.6, 0.86], [2, 3.2, -9.8, 0.86]].forEach(([i, x, z, k]) => { const Z = z + lt * 0.9; s.ship('ngF', i, x, Math.max(y, 1.95), Z, { k }, t + i); s.spray(t, x - 0.8, y, Z + 0.4, 1.1, i * 0.3); s.spray(t, x + 0.9, y, Z + 0.4, 1.1, i * 0.3 + 0.5); });
    cam([0.35, y + 1.35, 6.4], [-0.1, 1.95, 5.5], [0.1, 3.3, -4], [0, 2.75, -4], ease(lt / dur));
  }),
  shot('S11a a stake through the hull', (t, lt, dur) => {
    river(t, 'dusk1288', { level: 0 }, [0, 3, 0, 5]); const s = W.song, h0 = t - lt + 0.1, k = ease(clamp01((lt - 0.08) / 0.12)), a = lerp(0.02, 0.2, k), X = lerp(-1.4, -0.4, clamp01(lt / 0.12)); s.ship('ng', 0, X, 1.95, 0, { tilt: a, bob: 0, hole: k, holeX: 0.1 }, t); s.poke(0, 0.15, 0.9, 0.22, { h: 1.2 + 1.55 * k, k: 1.6, rz: -0.32 }); s.poke(1, 1.7, 0.2, 0.5, { h: 2.6, k: 1.4, rz: 0.12 });
    onDeck(n1, 'nguyen', X, 1.95, 0, a, 1, -0.25, { dir: 1, expr: 'awe', ...flail(t) }, 1, 0.45 * Math.sin(Math.min(1, lt / 0.45) * 3.14)); onDeck(n2, 'nguyen', X, 1.95, 0, a, 1, 1.35, { dir: -1, expr: 'awe', ...flail(t, 2) }, 1, 0.3 * Math.sin(Math.min(1, lt / 0.4) * 3.14)); s.burst(t, h0 - 0.02, 0.3, 2.3, 0.7, 18, 3.6, 5); s.splash(t, h0, -0.9, LOW, 0.9, 1.6); s.splash(t, h0, 1.3, LOW, 0.9, 1.6);
    cam([0.1, 2.9, 6.6], [0.1, 2.9, 6.2], [0.1, 2.75, 0], [0.1, 2.75, 0], ease(lt / dur), 52, shake(t, h0, 0.12, 0.4));
  }),
  shot('S11b dominoes', (t, lt, dur) => {
    river(t, 'dusk1288', { level: 0 }, [0, 3, 0, 9]); const s = W.song, t0 = t - lt;
    s.ship('ng', 0, 2.1, 1.95, 0.2, { k: 0.8, tilt: 0.34, bob: 0, hole: 1 }, t); s.poke(0, 2.2, 0.2, 0.5, { h: 3, k: 1.2, rz: -0.2 });
    [[1, -0.5, 1.0, 0.14, 0.3], [2, -2.7, -0.7, 0.42, 0.42], [3, 0.7, -3.2, 0.3, -0.26]].forEach(([i, x, z, at, a], j) => { const k = clamp01((lt - at + 0.3) / 0.3), b = lt > at ? a * (1 + 0.4 * Math.exp(-(lt - at) * 7) * Math.cos(lt * 40)) : 0.03, X = lerp(x - 5, x, k), P = [n1, n2, n3][j]; s.ship('ng', i, X, 1.95, z, { k: 0.8, tilt: b, bob: 0, hole: lt > at ? 1 : 0 }, t); onDeck(P, 'nguyen', X, 1.95, z, b, 0.8, 0.2, { expr: 'awe', ...flail(t, i) }, 1, lt > at ? Math.max(0, 1.3 * (lt - at) - 3.4 * (lt - at) ** 2) : 0); s.burst(t, t0 + at, x + 2, 2.2, z + 0.7, 8, 3.6, i + 7); s.splash(t, t0 + at, x + 1.6, LOW, z + 0.6, 2.2); });
    s.ship('ngF', 0, -3.8, 1.95, -7, { k: 0.9, tilt: 0.2 }, t); s.ship('ngF', 1, 3.6, 1.95, -7.4, { k: 0.9, tilt: -0.22 }, t);
    cam([0, 4.2, 12.6], [0, 4.0, 11.8], [0, 3.2, 0], [0, 3.2, 0], ease(lt / dur), 52, shake(t, t0 + 0.14, 0.08, 0.5));
  }, { fg: [row('linh', 0, 0.75)] }),
  shot('S11c the ambush', (t, lt, dur) => {
    river(t, 'dusk1288', { level: 0.1, crowd: true, boats: false, front: false }, [0, 3, 0, 9]); const s = W.song, y = waterY(0.1), go = ease(clamp01((lt - 0.12) / (dur - 0.1)));
    [[0, -2.9, 1.0, t1, 1], [1, 2.9, -0.4, t2, -1], [2, -3.6, -3.4, t3, 1], [3, 3.6, -5, t4, -1]].forEach(([i, x, z, P, d]) => { const X = x + d * go * 2.0; s.ship('tr', i, X, y, z, { k: 0.95, flip: d < 0, row: 3.4 }, t + i); put(P, X + d * 0.7, y + 0.12, z - 0.05, { dir: d, expr: 'talk', talk: true, exprTalk: 'laugh', armL: d < 0 ? 95 : 150, elbowL: 5, armR: d < 0 ? 150 : 95, elbowR: 5 }); put([g1, g2, nh1, nh2][i < 2 ? i : i], 0, -50, 0, {}); s.spray(t, X + d * 2, y, z + 0.4, 1.3, i * 0.3); });
    s.ship('ng', 0, 0.2, 1.95, -7.4, { k: 0.85, tilt: 0.28, bob: 0, hole: 1 }, t);
    for (let i = 0; i < 10; i++) { const u = (lt * 1.2 + i * 0.17) % 1, d = i % 2 ? 1 : -1; s.place('arrow', d * (5 - u * 5), 4.2 + 1.8 * Math.sin(u * 3.1) + (i % 3) * 0.3, -6.4, 1, (d > 0 ? Math.PI : 0) + d * -0.45 * Math.cos(u * 3.1)); }
    s.part(t, ease(clamp01((lt - 0.05) / 0.4)), y - 0.2, 4.6, 1.15);
    cam([0, 4.4, 10.4], [0, 4.1, 9.2], [0, 2.9, -1], [0, 2.8, -1], ease(lt / dur));
  }, { fg: [row('linh', 0, 0.77)] }),
  shot('S11d four hundred ships', (t, lt, dur) => {
    river(t, 'dusk1288', { level: 0.02, crowd: true, boats: false }, [0, 3, -2, 12]); const s = W.song; const w = [[0, -2.6, 2.6, 0.7, 0.32], [1, 2.3, 1.4, 0.7, -0.3], [2, -1.2, -1.2, 0.7, -0.24], [3, 3.6, -3.0, 0.7, 0.3], [4, -4.4, -3.4, 0.7, 0.26]]; w.forEach(([i, x, z, k, a]) => s.ship('ng', i, x, 1.8, z, { k, tilt: a, bob: 0, hole: 1, flip: i % 2 === 1, fire: i % 2 ? 0 : 1, sink: i * 0.05 }, t));
    for (let i = 0; i < 22; i++) { const x = -6.6 + (i % 6) * 2.6 + (i * 37 % 10) * 0.08, z = -4.6 - Math.floor(i / 6) * 1.9 - (i % 2) * 0.5; s.ship('far', i, x, 1.4, z, { k: 0.52, tilt: 0.45 * Math.sin(i * 2.4), flip: i % 3 === 0, sink: (i % 4) * 0.12 }, t); }
    [[0, 0.8, 4.4, t1, 1], [1, -0.6, -2.6, t2, -1]].forEach(([i, x, z, P, d]) => { s.ship('tr', i, x + d * lt * 0.6, LOW, z, { k: 0.75, flip: d < 0, row: 2 }, t); put(P, x + d * lt * 0.6, LOW + 0.1, z - 0.04, { dir: d, expr: 'laugh', armL: 160, armR: 160, elbowL: 5, elbowR: 5 }); });
    s.sign('400', 0, 7.6, -2.5, 1.55 * pop(t, t - lt + 0.18), 0.02 * Math.sin(t * 5)); cam([0.3, 8.6, 13.6], [0, 9.0, 14.4], [0, 3.6, -1.8], [0, 3.8, -1.8], ease(lt / dur));
  }, { fg: [row('linh', 0, 0.77)] }),
  shot('S11e parcel', (t, lt, dur) => {
    river(t, 'dusk1288', { level: 0, shore: { z: 1.6, y: 0.9 }, crowd: true }, [0, 2, 3, 4]); const s = W.song; s.poke(0, 0, 0.85, 3.35, { h: 2.75, k: 1.6 }); const w = 0.05 * Math.sin(t * 9);
    put(omn, 0, 0.95, 3.75, { dir: 1, expr: lt > dur * 0.5 ? 'sick' : 'worried', armL: 4, elbowL: 0, armR: 4, elbowR: 0, tilt: 13 + 3 * Math.sin(t * 9) }); lean(omn, w * 0.6); s.place('rope', 0, 1.72, 4.0, 1.05, w * 0.6); s.place('rope', 0, 1.36, 4.02, 0.9, w * 0.6);
    put(t1, -0.98, 0.9, 3.3, { dir: 1, expr: 'laugh', laugh: true, armR: 70, elbowR: 25, armL: 25, elbowL: 60 }); put(t2, 1.0, 0.9, 3.3, { dir: -1, expr: 'laugh', laugh: true, armL: 70, elbowL: 25, armR: 25, elbowR: 60 });
    for (let i = 0; i < 3; i++) s.spray(t, -0.35 + i * 0.35, 0.92, 4.1, 0.28, i * 0.3); s.ship('ng', 0, -2.4, 1.9, -4.5, { k: 0.8, tilt: 0.3, bob: 0, hole: 1 }, t); s.ship('ng', 1, 2.8, 1.9, -6.5, { k: 0.8, tilt: -0.25, bob: 0, hole: 1, fire: 1 }, t);
    cam([0, 2.3, 8.4], [0, 2.2, 7.7], [0, 1.95, 3.4], [0, 1.95, 3.4], ease(lt / dur));
  }, { fg: [row('linh', 0, 0.76)] }),
  shot('S13e only water', (t, lt, dur) => {
    river(t, 'riverHigh', { level: 1, stakes: false }, [0, 4, 0, 5]); const s = W.song, a = 0.03 * Math.sin(t * 2.5), look = Math.sin(lt * 2.6); s.ship('ng', 0, -0.4, HIGH, 0, { tilt: a }, t); s.ship('ng', 1, 4.4, HIGH, -7.6, { k: 0.85 }, t);
    onDeck(n2, 'nguyen', -0.4, HIGH, 0, a, 1, 0.5, { dir: look > 0 ? 1 : -1, expr: lt > dur * 0.6 ? 'content' : 'neutral', armR: 112, elbowR: 108, armL: 32, elbowL: -60, tilt: 5 * look }); onDeck(n3, 'nguyen', -0.4, HIGH, 0, a, 1, -0.65, { dir: 1, expr: 'content', armR: 25, elbowR: 100 });
    cam([0.05, 4.7, 5.0], [0.05, 4.7, 4.5], [0.0, 4.35, 0], [0.0, 4.35, 0], ease(lt / dur));
  }),
];
