// The tea stall, the 1953 dyke and the shrine. The old lady (cu) is the heart of the film: her close-ups are S7c and S16c.
import { E, W, put, camMove, shot, pop, day, fitShadow, ease, easeIO, lerp, clamp01, sky, ROOM_SUN } from './shotkit.js';
import { thd, t1, t3, g1, g2, g3, cu, v1, v2, v3 } from './cast.js';
const rad = (a) => a * Math.PI / 180, cam = (p0, p1, l0, l1, u, f = 52) => camMove(p0, p1, l0, l1, f, f, u);
// where a hand is in the world: scale, foot (x, y), side (1 = right of picture), arm and elbow in degrees
const hand = (s, x, y, side, a, e) => { const A = rad(a), B = rad(a + e); return [x + side * s * (0.14 + 0.22 * Math.sin(A) + 0.21 * Math.sin(B)), y + s * (1.0 - 0.22 * Math.cos(A) - 0.21 * Math.cos(B))]; };
const quan = (o, t, sh = [0, 1.2, 0, 5]) => { day('quan', 'quanGold'); W.quan.set(t, o); fitShadow(...sh); sky.at = [78, 104, -300]; sky.size = 28; };
const FY = 0, CZ = -0.32;   // the old lady stands behind her table
const row = (kind = 'dan', x = 0, top = 0.76, d = 4.4, s = 1) => [kind, x, top, d, s];

export const shots = [
  shot('S7a the tea stall under the banyan', (t, lt, dur) => {
    const a = 62, e = 60, [hx, hy] = hand(0.85, -0.35, 0.12, 1, a, e); quan({ post: [1.45, -1.9], pot: [[-0.86, 0.95, 0.14, 0]], bowl: [[-0.1, 0.84, 0.24], [0.22, 0.84, 0.26]], ladle: [hx, hy + 0.06, CZ + 0.05, 0.5 + 0.12 * Math.sin(t * 5)], steam: [[-0.86, 1.1, 0.16, 1.3], [-0.1, 0.86, 0.26, 1], [0.22, 0.86, 0.28, 1]] }, t, [0, 1.6, 0, 6]);
    put(cu, -0.35, 0.12, CZ, { expr: 'content', armR: a, elbowR: e, armL: 40, elbowL: 40 }); put(t3, 1.12, 0, 0.62, { expr: 'happy', armL: 60, elbowL: 95, armR: 14 });
    cam([0.45, 1.95, 6.6], [0.2, 1.85, 5.7], [0.15, 1.42, 0], [0.08, 1.36, 0], ease(lt / dur));
  }, { fg: [row()] }),
  shot('S7b three generals say no', (t, lt, dur, q) => {
    quan({ post: null, pot: [[-0.62, 0.95, 0.2, 0]], bowl: [[0.42, 0.84, 0.25]], steam: [[-0.62, 1.1, 0.22, 1.2]] }, t, [0, 1.2, 1, 4]); const no = q('không') - 0.05, ap = q('phải') + 0.05, k = ease(clamp01((t - ap) / 0.34)), sh = t > no && t < ap + 0.25 ? 13 * Math.sin((t - no) * 24) : 0;
    put(cu, 0, 0.12, CZ, { expr: 'happy', armR: 30, armL: 30 });
    [[g1, -0.66, -0.24, 1.7], [g3, 0.66, 0.24, 1.72], [g2, 0, -0.8, 1.95]].forEach(([P, x, dx, z], i) => { put(P, x + dx * k * (i === 2 ? 1 : 0.9), 0.0, z - (i === 2 ? 0 : 0.0), { expr: t < no ? 'smug' : k > 0.5 ? 'awe' : 'stern', tilt: sh * (i % 2 ? -1 : 1) - 4 * (t < no), armL: 32, elbowL: 88, armR: 32, elbowR: 88, walk: k > 0 && k < 0.98 ? 5 : 0, hitAt: no }); });
    cam([0, 1.75, 6.1], [0, 1.7, 5.7], [0, 1.28, 1.6], [0, 1.26, 1.6], ease(lt / dur));
  }, { fg: [] }),
  shot('S7c the old lady pours tea', (t, lt, dur) => {
    const a = 58, e = 76, X = -0.3, Y = 0.18, [hx, hy] = hand(0.85, X, Y, 1, a, e), tilt = -0.42 - 0.03 * Math.sin(t * 6), S = 0.78, px = hx + 0.05, py = hy - 0.12, c = Math.cos(tilt), s = Math.sin(tilt), lx = 0.225 * S, ly = 0.055 * S, tx = px + lx * c - ly * s, ty = py + lx * s + ly * c, by = 0.86;
    quan({ post: [1.5, -3], ban: [-3.1, -1.1], pot: [[px, py, 0.02, tilt, S]], bowl: [[tx + 0.015, by, 0.06, 1.15], [-0.5, 0.84, 0.2, 0.9]], pour: [tx + 0.01, ty, 0.04, by + 0.04], steam: [[tx, by + 0.02, 0.1, 1.3], [-0.5, by, 0.22, 0.9], [tx + 0.06, by + 0.1, 0.08, 0.9]], gap: [lerp(0.62, 0.8, ease(lt / 0.35)), 0.62, 0.62], roof: true }, t, [0, 1, 0, 2.6]);
    put(cu, X, Y, CZ + 0.1, { expr: 'content', armR: a, elbowR: e, armL: 30, elbowL: 34, tilt: 5 + 3 * Math.sin(t * 3) });
    cam([-0.02, 1.32, 2.3], [-0.03, 1.28, 2.0], [-0.03, 1.08, 0], [-0.04, 1.06, 0], ease(lt / dur));
  }, { fg: [] }),
  shot('S7d she points at the post', (t, lt, dur, q) => {
    const k = ease(clamp01(lt / 0.25)), X = -0.5, a = lerp(40, 76, k), e = lerp(40, 14, k), [hx, hy] = hand(0.85, X, 0.12, 1, a, e), b = easeIO(clamp01((t - q('nước') + 0.1) / 0.4));
    quan({ post: [0.62, -1.62, 0.98], ban: [-2.5, -1.1], pot: [[-0.92, 0.95, 0.16, 0]], bowl: [[-0.3, 0.84, 0.26], [0.0, 0.84, 0.28]], goods: false, ladle: [hx - 0.05, hy, CZ + 0.05, rad(97)], steam: [[-0.92, 1.1, 0.18, 1.2], [-0.3, 0.86, 0.28, 1]], level: -0.3 }, t, [0, 1.2, 0, 4.5]);
    put(cu, X, 0.12, CZ, { expr: 'laugh', exprTalk: 'happy', talk: true, armR: a, elbowR: e, armL: 24, elbowL: 40 }); put(thd, 1.2, 0, -0.35, { expr: 'awe', armL: lerp(14, 34, b), elbowL: lerp(10, 84, b), armR: 20, elbowR: 60 }); thd.puppet.rotation.z = 0.26 * b;
    cam([0.33, 1.7, 4.6], [0.33, 1.6, 4.05], [0.31, 1.22, 0], [0.31, 1.18, 0], ease(lt / dur));
  }, { fg: [['reeds', 0.95, 0.72, 2.4, 0.7]] }),
  shot('S9b the water slides down the post', (t, lt, dur, q) => {
    const st = q('nước') - 0.05, u = easeIO(clamp01((t - st) / 0.72)), L0 = 0.98, lv = lerp(L0, 0.52, u), d = easeIO(clamp01(lt / 0.34)), off = ease(clamp01((lt - 0.5) / 0.4)), bx = -0.14, by = lerp(1.18, 0.985, d);
    quan({ post: [0.3, -1.5, 1], level: lv, wet0: L0, land: false, stall: false, ban: null, near: [0, 0.9, 0.45], pot: [], bowl: [[bx, by, 0.2, 1], [0.36, 0.985, 0.3, 0.85]], hand: [bx - 0.1 - off * 0.3, by + 0.03 + off * 0.03, 0.22, -0.12], steam: [[bx, by + 0.02, 0.22, 0.9], [bx + 0.05, by + 0.02, 0.18, 0.7]], arrow: [0.72, 1.15 - 0.16 * ((t * 1.8) % 1), -1.3, pop(t, st)] }, t, [0, 1, -1, 3.5]);
    cam([0, 1.47, 2.0], [0.02, 1.45, 1.86], [0.08, 1.0, -1.5], [0.09, 0.98, -1.5], ease(lt / dur));
  }, { fg: [] }),
  shot('S13f a clock in the river', (t, lt, dur, q) => {
    const c = q('thấy') - 0.2, k = ease(clamp01((t - c) / 0.4)), a = lerp(24, 80, k), e = lerp(40, 8, k), g = 0.7 + 0.3 * k;
    quan({ post: [3.6, -5], ban: null, stall: false, landZ: 2.3, near: [0, 0.55, 3.0], pot: [[0.42, 0.75, 2.75, 0, 0.85]], bowl: [[0.0, 0.655, 2.75, 0.85], [-0.42, 0.655, 2.8, 0.85]], steam: [[0.0, 0.68, 2.77, 0.8], [0.42, 0.9, 2.77, 0.8]], clock: [0.8, -3.7, 3.0 * g, 6.4 * g, k], level: -0.42 }, t, [0, 1, 1.5, 4]);
    put(cu, -0.4, 0.06, 2.25, { expr: t > c ? 'happy' : 'content', armR: a, elbowR: e, armL: 30, elbowL: 50, tilt: -4 });
    cam([0.02, 2.14, 5.25], [0.03, 2.1, 5.0], [0.03, 0.42, 0], [0.03, 0.4, 0], ease(lt / dur));
  }, { fg: [] }),

  // ---------- 1953 ----------
  shot('S15a building the dyke, 1953', (t, lt, dur) => {
    day('de', 'de1953'); fitShadow(0, 1, 0, 6); sky.at = [70, 100, -300]; const T = 0.62, u = (lt / T + 0.2) % 1, sw = u > 0.65 ? ease((u - 0.65) / 0.35) : 1 - easeIO(u / 0.65), a = lerp(150, 62, sw), e = lerp(18, 6, sw), hx = -0.92, [px, py] = hand(1, hx, 0, 1, a, e), wx = 1.35 - lt * 0.55;
    put(v1, hx, 0, 0.6, { expr: 'content', armR: a, elbowR: e, armL: 30, elbowL: 60 }); put(v2, wx, 0, 1.15, { expr: 'happy', walk: 3, armR: 135, elbowR: 38, armL: 135, elbowL: 38 }); put(v3, -0.12, 0, -0.5, { expr: 'content', armL: 60, elbowL: 80, armR: 60, elbowR: 80 });
    W.de.set(t, { sign: [0.62, -1.2, pop(t, t - lt + 0.1)], hoe: [[px, py, 0.66, lerp(0.35, -1.75, sw), 1, 1], [0.2, 0.6, -0.4, -0.5, 0.8]], load: [wx, 1.28 + 0.03 * Math.sin(t * 9), 1.12, 0.03 * Math.sin(t * 9)], splat: [[hx + 1.05, 0, 0.7, u < 0.2 ? 0.35 : 0, Math.sin(u * 15.7) + 0.02]], pit: [hx + 1.0, 0.75, 0.8] });
    cam([0.1, 2.2, 7.2], [0, 2.1, 6.3], [0, 1.72, 0], [0, 1.66, 0], ease(lt / dur));
  }, { fg: [row()] }),
  shot('S15b the hoe hits a stake', (t, lt, dur, q) => {
    day('de', 'de1953'); fitShadow(0, 1, 1, 4); sky.at = [70, 100, -300]; const hit = q('trúng') - 0.02, wipe = q('những') + 0.1, up = clamp01((t - hit) / 0.18), sw = t < hit ? ease(clamp01((lt + 0.05) / (hit - (t - lt) + 0.05))) : 1 - 0.5 * easeIO(up), w = clamp01((t - wipe) / 0.55), vx = -0.74, a = lerp(148, 66, sw), e = 8, [px, py] = hand(1, vx, 0, 1, a, e), dig = ease(clamp01((t - hit) / 0.5));
    const wob = t > hit && t < hit + 0.3 ? 0.05 * Math.sin((t - hit) * 70) : 0, H = 1.05; const sx = 0.04, ry = 0.72 - 0.5 * w + 0.1 * Math.sin((t - wipe) * 26); const wiping = t > wipe && w < 1, a2 = wiping ? 62 : a, e2 = wiping ? 14 + 10 * Math.sin(t * 26) : e, [qx, qy] = hand(1, vx, 0, 1, a2, e2);
    W.de.set(t, { sign: null, buf: true, pit: [0.04, 1.5, 2.2], hoe: [t < wipe ? [px, py, 1.46, lerp(0.3, -1.72, sw), 0.95, 1] : null], stake: [[sx, lerp(-0.62, -0.12, dig), 1.42, H, wob], [-1.35, -0.3, 0.7, 0.7, 0.1], [1.42, -0.26, 0.9, 0.75, -0.08], [0.72, -0.34, 0.3, 0.7, 0.05], [-0.42, -0.36, 0.2, 0.66, -0.06]].map((s, i) => i && t < wipe ? null : s), mud: w < 1 ? [sx, lerp(-0.62, -0.12, dig), 1.44, H * 1.02, Math.max(0.02, 1 - w)] : null, rag: wiping ? [qx + 0.08, qy - 0.02, 1.5, 0.3 * Math.sin(t * 20)] : null, splat: [[-0.12, 0.35, 1.5, t > hit && t < hit + 0.3 ? 0.7 : 0, 1.1 * Math.sin((t - hit) / 0.3 * 3.1)], [0.05, 0, 1.52, 0.85, 0.24]] });
    put(v1, vx, 0, 1.3, { expr: t < hit ? 'content' : 'awe', armR: a2, elbowR: e2, armL: 34, elbowL: 60, hitAt: hit }); const c = ease(clamp01((t - hit - 0.12) / 0.45)); put(v2, lerp(2.2, 0.84, c), 0, 1.15, { expr: 'awe', walk: c > 0 && c < 0.98 ? 5 : 0, armL: 45, elbowL: 120, armR: 20 }); put(v3, lerp(0.2, 0.28, c), 0, 0.1, { expr: 'awe', armL: 110, elbowL: 50, armR: 110, elbowR: 50 });
    cam([0.05, 1.95, 5.9], [0.05, 1.8, 5.2], [0.03, 1.08, 1], [0.03, 1.02, 1], ease(lt / dur));
  }, { fg: [] }),

  // ---------- the shrine ----------
  shot('S16a the shrine', (t, lt, dur, q) => {
    day('mieu', 'mieuMist'); fitShadow(0, 2, 0, 6); sky.at = [60, 96, -300]; W.mieu.set(t, { board: 1, smoke: [[-0.05, 0.8, 1.78, 1.1], [0.08, 0.8, 1.8, 1.2]] });
    W.dust.set({ c: [0, 0.7, 1.2], box: [9, 1.2, 4], amount: 0.22, size: 1.1, wind: 0.5, color: '#FFF0D0' }, t); W.dust2.set({ c: [0, 2.6, -2.5], box: [14, 2, 3], amount: 0.35, size: 2.2, wind: -0.4, color: '#DCEBE0' }, t);
    put(v1, -1.15, 0, 2.2, { expr: 'content', armL: 40, elbowL: 125, armR: 40, elbowR: 125 }); put(v3, 1.15, 0, 2.2, { expr: 'content', armL: 40, elbowL: 125, armR: 40, elbowR: 125 });
    cam([0.35, 2.2, 8.4], [0.05, 2.1, 7.2], [0.05, 2.15, 0], [0, 2.1, 0], easeIO(lt / dur));
  }, { fg: [['reeds', -0.95, 0.76, 2.6, 0.75], ['reeds', 0.95, 0.78, 2.6, 0.7]] }),
  shot('S16b the empty throne', (t, lt, dur) => {
    day('mieu', 'mieuIn'); fitShadow(0, 1.5, 0, 3.5, ROOM_SUN); W.mieu.set(t, { inside: true, glow: 0.9, items: { throne: [[0, 1.22, -0.62, 0.95]], crown: [[0, 1.86, -0.5, 1]], urn: [[0, 0.99, 0.2, 0.95]], candle: [[-0.42, 0.99, 0.25, 1], [0.42, 0.99, 0.25, 1], [-1.3, 0.99, 0.3, 0.9], [1.3, 0.99, 0.3, 0.9]], flower: [[-1.02, 0.99, 0.0, 1], [1.02, 0.99, 0.0, 1]], fruit: [[-0.75, 0.99, 0.32, 0.8], [0.75, 0.99, 0.32, 0.8]] }, smoke: [[-0.1, 1.5, 0.22, 0.5], [0.0, 1.5, 0.23, 0.55], [0.1, 1.5, 0.21, 0.5]] });
    W.dust.set({ c: [0, 2, 0.4], box: [3, 3, 1], grain: 0.28, gcolor: '#FFE9A0', gsize: 0.009, wind: 0.12, fall: -0.12 }, t); cam([0, 2.05, 5.0], [0, 2.12, 3.3], [0, 1.86, 0], [0, 1.98, -0.3], easeIO(lt / dur));
  }, { fg: [] }),
  shot('S16c she holds out a bowl', (t, lt, dur, q) => {
    day('mieu', 'mieuIn'); fitShadow(0, 1.5, 0, 3, ROOM_SUN); const c = q('bà hàng') - 0.08, k = easeIO(clamp01((t - c) / 0.42)), a = lerp(40, 46, k), e = lerp(66, 66, k), Y = 0.64, z = 0.06, by = lerp(1.0, 1.13, k), bz = lerp(0.2, 0.42, k), bs = lerp(1.2, 1.6, k), f = 0.008 * Math.sin(t * 2.4);
    W.mieu.set(t, { inside: true, glow: 1.15, ray: 0.12, items: { pot: [[-0.52, 0.99, 0.34, 1.05]], bowl: [[0.0, by + f, bz, bs], [0.5, 0.99, 0.34, 1]], candle: [[-1.0, 0.99, 0.2, 1], [1.0, 0.99, 0.2, 1]], flower: [[-1.34, 0.99, 0.0, 1], [1.34, 0.99, 0.0, 1]], fruit: [] }, smoke: [[0, by + 0.12, bz + 0.02, 0.62], [0.05, by + 0.12, bz + 0.01, 0.55], [-0.52, 1.36, 0.36, 0.8], [0.5, 1.12, 0.36, 0.6]] });
    W.dust.set({ c: [0, 1.9, 0.3], box: [2.4, 2.4, 0.8], grain: 0.3, gcolor: '#FFEDB0', gsize: 0.008, wind: 0.1, fall: -0.14 }, t); put(cu, 0, Y, z, { expr: t < c ? 'content' : 'happy', blink: true, armL: a, elbowL: -e, armR: a, elbowR: -e, tilt: 3 * Math.sin(t * 1.8) });
    cam([0, 1.86, 2.6], [0, 1.82, 2.25], [0, 1.5, 0], [0, 1.48, 0], ease(lt / dur));
  }, { fg: [] }),
];
