// The B half: S3a-f, S6a-e, S8a-d, S10a-e, S11a-e. Sizes: a frame is 0.975*d high and 0.549*d wide at FOV 52.
import { W, put, camMove, shot, day, puff, fitShadow, ease, easeIO, lerp, step, clamp01, pop } from './shotkit.js';
import { use } from './sets_b.js';
import { s1, s2, s3, s4, d1, d2, d3, be, cangQ, h1, h2, h3, dan1, dan2, dan3, dan4, c1, c2, c3, cub, wojtek } from './cast.js';
const { sin, PI, floor } = Math, S = (n) => W[n];
// a level camera: looks at (x, z) from distance d0 -> d1, with height z's ground line at `feet` of the frame; up = camera height above the look point
const cam = (u, x0, x1, z, d0, d1, feet = 0.72, up = 0.35, f = 52) => { const y = (d) => (feet - 0.5) * 0.975 * d; camMove([x0, y(d0) + up, z + d0], [x1, y(d1) + up, z + d1], [x0, y(d0), z], [x1, y(d1), z], f, f, u); };
const row = (top = 0.8, x = 0, d = 3, k = 'linh', s = 0.62) => [k, x, top, d, s];
const crossed = { armL: 26, elbowL: -78, armR: 26, elbowR: -78 }, cradle = { armL: 38, elbowL: -80, armR: 38, elbowR: -80 };
const roadX = (z) => { const P = [[9, 0.4], [2, 0.2], [-5, 0.9], [-13, 3.2], [-23, 2.2], [-34, -5], [-46, -9]]; for (let i = 1; i < P.length; i++) if (z >= P[i][0]) { const k = easeIO((z - P[i][0]) / (P[i - 1][0] - P[i][0])); return lerp(P[i][1], P[i - 1][1], k); } return -9; };

export const shots = [
// ===== S3 Iran 1942 =====
shot('S3a column on the road', (t, lt, dur) => {
  day('iran', 'iran'); const u = lt / dur;
  [-2.5, -9, -16.5, -25, -34].forEach((z0, i) => { const z = z0 + lt * 1.6; use('truckF', roadX(z), 0.03 * Math.abs(sin(t * 9 + i)), z, { s: 0.92, rz: 0.012 * sin(t * 8 + i * 2) }); });
  puff(t, 0.4, -4.6, 0.5, 1.0, 1.4);
  camMove([-2.6, 4.3, 7.0], [-2.2, 3.9, 6.2], [0.7, 2.0, -4], [0.8, 1.9, -4], 52, 52, u);
}, { fg: [row(0.82, 0, 3)] }),

shot('S3b the boy and the sack', (t, lt, dur, q) => {
  day('iran', 'iran'); const u = ease(lt / dur), wr = sin(t * 23) * (0.5 + 0.5 * sin(t * 7));
  use('truckF', 1.15, 0, -3.0, { s: 0.95 });
  put(be, -0.62, 0, 0.1, { expr: 'worried', armL: 42, elbowL: -74, armR: 42, elbowR: -74, tilt: 5 });
  use('sack', -0.6 + 0.02 * wr, 0.3, 0.26, { s: 0.82, rz: 0.09 * wr, sy: 1 + 0.05 * wr });
  put(d1, 0.42, 0, -0.1, { expr: 'awe', armL: 74, elbowL: 24, armR: 14, tilt: 8, hitAt: q('gặp') });
  put(d2, lerp(1.3, 1.0, u), 0, -0.9, { expr: 'worried', walk: lt < 0.5 ? 2.4 : 0, armL: 30, elbowL: 40 });
  cam(u, 0.1, 0.0, 0, 4.0, 3.6, 0.72, 0.3);
}, {}),

shot('S3c the head pops out', (t, lt, dur, q) => {
  day('iran', 'iran'); const a = q('gấu') - 0.12, k = pop(t, a, 0.2), out = k > 0, wr = out ? 0 : sin(t * 30);
  put(d1, 0.62, 0, -1.1, { expr: out ? 'awe' : 'neutral', armL: 120, elbowL: 30, armR: 120, elbowR: 30 });
  put(d2, -0.72, 0, -1.4, { expr: out ? 'laugh' : 'neutral', armR: 60, elbowR: 60 });
  put(be, -0.02, 0, -0.1, { expr: out ? 'happy' : 'worried', ...cradle, tilt: -7 });
  if (!out) use('sack', 0.02 * wr, 0.22, 0.2, { s: 1.02, rz: 0.07 * wr, sy: 0.86 + 0.05 * wr });
  else cub.put(t, 0, 0.2, 0.2, { pose: 'bundle', face: 'surprised', s: 1.42 * (0.72 + 0.28 * k), tilt: 4 * sin((t - a) * 9) * Math.exp(-(t - a) * 4), ear: 1 });
  const u = ease(lt / dur); cam(u, 0.04, 0.0, 0, 2.55, 2.15, 0.86, 0.12);
}, {}),

shot('S3d the empty den', (t, lt, dur) => {
  day('hang', 'hang'); const u = lt / dur;
  cub.put(t, 1.15, 0, 0.5, { pose: 'sit', face: 'sad', s: 2.3, bob: 0.6, nod: 5 });
  camMove([-0.2, 2.9, 7.0], [0.0, 2.6, 6.0], [0.3, 1.75, -2.4], [0.35, 1.7, -2.4], 52, 52, u);
}, {}),

shot('S3e the trade', (t, lt, dur, q) => {
  day('iran', 'iran'); const k = step(t, q('Họ mua') + 0.05, q('lại nó') + 0.1), u = ease(lt / dur);
  use('truckF', 1.5, 0, -3.4, { s: 0.95 });
  put(d2, 0.98, 0, -1.0, { expr: 'content', armL: 20 });
  put(be, -0.56, 0, 0, { expr: k > 0.7 ? 'happy' : 'content', armR: lerp(66, 30, k), elbowR: lerp(12, -60, k), armL: 24, elbowL: -70 });
  put(d1, 0.4, 0, 0.05, { expr: k > 0.7 ? 'happy' : 'content', armL: 40, elbowL: -70, armR: 44, elbowR: -84, tilt: 6 });
  cub.put(t, lerp(-0.1, 0.4, k), 0.4 + 0.12 * sin(k * PI), 0.22, { pose: 'sit', face: k > 0.6 ? 'happy' : 'neutral', s: 0.98 });
  use('coins', lerp(-0.02, -0.52, k), 0.62 - 0.04 * k + 0.55 * sin(k * PI), 0.3, { s: 0.72 });
  cam(u, 0.0, 0.02, 0, 3.4, 3.15, 0.74, 0.25);
}, { fg: [] }),

shot('S3f milk from a bottle', (t, lt, dur, q) => {
  day('iran', 'iran'); const u = ease(lt / dur), b = q('vỏ chai');
  use('truckF', -0.9, 0, -2.6, { s: 0.98 }); use('crate', 0, 0.04, -0.16, { s: 0.7 }); use('crate', 1.05, 0, -0.7, { s: 0.9, flip: -1 }); use('crate', 1.05, 0.65, -0.72, { s: 0.7 });
  put(d2, -0.72, 0, -0.45, { expr: t > b ? 'laugh' : 'content', armR: 50, elbowR: 60 }); put(d3, 0.76, 0, -0.35, { expr: 'happy', armL: 40, elbowL: 70 });
  put(d1, 0, 0, 0, { sit: 'crate', expr: 'content', ...cradle, tilt: 5 * sin(t * 1.6) });
  cub.put(t, 0, 0.38, 0.2, { pose: 'suckle', s: 1.12, bob: 1.6, face: 'neutral' });
  cam(u, 0.0, 0.0, 0, 2.95, 2.35, 0.77, 0.16);
}, {}),

// ===== S6 Alexandria 1944 =====
shot('S6a boarding the ship', (t, lt, dur) => {
  day('cang', 'cang'); const c = S('cang'), u = lt / dur;
  [s1, s2, s3, s4].forEach((P, i) => { const k = 0.04 + i * 0.22 + lt * 0.05, [x, y, z] = c.at(k); put(P, x, y, z, { walk: 2.6, armR: 150, elbowR: 24, expr: i % 2 ? 'content' : 'happy' }); use('kit', x + 0.2, y + 1.05, z + 0.03, { s: 0.75, rz: -0.35 }); });
  camMove([-0.5, 3.6, 6.6], [0.2, 3.9, 6.6], [-0.1, 3.05, -4.5], [0.4, 3.3, -4.5], 52, 52, u);
}, { fg: [row(0.8, 0, 3)] }),

shot('S6b no animals', (t, lt, dur, q) => {
  day('cang', 'cang'); const u = ease(lt / dur), k = pop(t, q('cấm') - 0.08, 0.2) || 0, dn = 1 - clamp01((t - q('cấm') + 0.1) / 0.16);
  put(cangQ, 0.76, 0, -2.4, { expr: 'stern', armL: 74, elbowL: 26, armR: 132, elbowR: 26, hitAt: q('cấm') });
  use('camsign', -0.27, 0.12 - 0.5 * dn, -2.3, { s: 1.02 * (0.94 + 0.06 * k), rz: 0.02 * sin(t * 9) });
  put(s1, 1.35, 0, -3.3, { expr: 'worried' });
  cam(u, 0.1, 0.08, -2.4, 3.9, 3.55, 0.76, 0.2);
}, { fg: [row(0.86, 0, 2.6)] }),

shot('S6c left behind?', (t, lt, dur) => {
  day('cang', 'cang'); const u = ease(lt / dur);
  wojtek.put(t, -0.26, 0, -1.4, { pose: 'sit', face: 'sad', ear: 1, nod: -5, bob: 0.7 });
  use('kitw', 0.52, 0, -1.0, { s: 0.74, rz: 0.06 });
  cam(u, 0.02, -0.02, -1.4, 3.25, 2.8, 0.78, 0.22);
}, {}),

shot('S6d no way', (t, lt, dur) => {
  day('cang', 'cang'); const u = ease(lt / dur), sh = 11 * sin(t * 15);
  put(s3, -0.98, 0, -2.6, { ...crossed, expr: 'stern', tilt: -sh }); put(s4, 1.0, 0, -2.6, { ...crossed, expr: 'stern', tilt: sh });
  put(s2, -0.56, 0, -1.6, { ...crossed, expr: 'stern', tilt: sh }); put(s1, 0.1, 0, -1.2, { ...crossed, expr: 'stern', tilt: sh, hitAt: lt < 0.1 ? t - lt : undefined }); put(h1, 0.72, 0, -1.7, { ...crossed, expr: 'stern', tilt: -sh });
  cam(u, 0.0, 0.05, -1.4, 3.7, 3.4, 0.74, 0.2);
}, {}),

shot('S6e enlist him', (t, lt, dur, q) => {
  day('cang', 'cang'); const u = ease(lt / dur), up = step(t, q('Vậy') + 0.04, q('Vậy') + 0.26), say = q.say(t, 'Vậy', 'nhập ngũ');
  wojtek.put(t, 0.72, 0, -2.5, { pose: 'stand', face: t > q('nhập') ? 'happy' : 'surprised', ear: 0.4, s: 0.94 });
  put(s1, -0.16, 0, -1.2, { expr: 'happy', exprTalk: 'talk', talk: say, armL: lerp(30, 132, up), elbowL: lerp(70, 12, up), armR: 44, elbowR: 70, hitAt: q('nhập') });
  use('giay', lerp(-0.3, -0.62, up), lerp(0.4, 1.2, up), -1.05, { s: 0.78, rz: lerp(-0.3, 0.12, up) + 0.04 * sin(t * 8) });
  camMove([-0.16, 0.6, 2.35], [-0.12, 0.65, 2.0], [-0.12, 1.06, -1.2], [-0.08, 1.06, -1.2], 52, 52, u);
}, {}),

// ===== S8 Monte Cassino =====
shot('S8a the abbey hill', (t, lt, dur) => {
  day('cassino', 'cassino'); const u = ease(lt / dur), f = floor(t * 7);
  [[-7, 9.5, -29], [7.5, 12, -30], [1.5, 7.5, -28], [-2, 14.5, -31]].forEach(([x, y, z], i) => { if ((f + i * 2) % 5 < 2) use('burst', x, y, z, { s: 1.5 + 0.3 * (i % 2), rz: i }); });
  const rec = Math.max(0, 1 - ((t * 1.7) % 1) * 4) * 0.12; use('gun', -0.95 - rec, 0, -0.9, { s: 1.05 }); if (rec > 0.04) use('burst', 0.8, 1.75, -0.8, { s: 0.5 }); use('shells', -1.2, 0, 0.5, { s: 0.85 });
  put(h2, 0.72, 0, -0.1, { expr: 'stern', armL: 60, elbowL: 40, armR: 20 }); put(h3, 1.38, 0, -0.5, { expr: 'worried', armL: 150, elbowL: -40, armR: 150, elbowR: -40 });
  camMove([-0.3, 2.6, 7.6], [-0.2, 2.5, 6.6], [0, 3.1, -4], [0, 3.1, -4], 52, 52, u);
}, { fg: [row(0.9, 0, 3)] }),

shot('S8b he stands up', (t, lt, dur, q) => {
  day('cassino', 'cassino'); const u = ease(lt / dur), a = q('đứng') - 0.12, k = pop(t, a, 0.24), m = lt * 0.9;
  [[h2, 0.75], [h3, 1.75]].forEach(([P, x], i) => { const X = x - 0.35 + m; put(P, X, 0, -1.7, { walk: 2.4, expr: 'worried', ...cradle }); use('ammo', X, 0.6, -1.56, { s: 0.66, rz: 0.03 * sin(t * 7 + i) }); });
  if (k <= 0) wojtek.put(t, -0.2, 0, 0, { pose: 'walk', walk: 0, face: 'neutral', s: 0.98 });
  else wojtek.put(t, -0.45, 0, 0, { pose: 'stand', face: t > q('hai chân') ? 'proud' : 'surprised', s: 0.86 + 0.14 * k, ear: 0.5 });
  if (k > 0 && t - a < 0.5) puff(t, -0.4, 0.2, 0.55 * (1 - (t - a) / 0.5), 0.6, 0.5);
  cam(u, 0.0, 0.0, 0, 6.0, 5.4, 0.73, 0.3);
}, { fg: [['shells', -0.9, 0.86, 2.6, 0.7], ['ammo', 0.8, 0.88, 2.4, 0.8]] }),

shot('S8c a crate like the others', (t, lt, dur) => {
  day('cassino', 'cassino'); const u = lt / dur, v = lt * 1.1 - 0.7, w = 2.2;
  [[h1, -1.22], [h2, 1.26], [h3, 2.3]].forEach(([P, x], i) => { put(P, x + v, 0, i === 0 ? 0.3 : 0.1, { walk: w, expr: i ? 'neutral' : 'awe', ...cradle, tilt: i ? 0 : -8 }); use('ammo', x + v, 0.6, (i === 0 ? 0.3 : 0.1) + 0.3, { s: 0.66, rz: 0.03 * sin(t * 7 + i) }); });
  wojtek.put(t, v, 0, 0, { pose: 'carry', hold: 'crate', walk: w, face: 'proud', s: 0.96 });
  cam(u, -0.7, -0.7 + 1.1 * dur, 0, 5.2, 5.2, 0.72, 0.3);
}, { fg: [row(0.86, 0, 2.8)] }),

shot('S8d the badge', (t, lt, dur, q) => {
  day('xe', 'cangVe'); fitShadow(0, 1, 0, 6); const u = ease(lt / dur), n = t > q('quả đạn') - 0.05 ? 3 : t > q('hình') ? 2 : 1, a = n === 3 ? q('quả đạn') - 0.05 : q('hình'), k = n === 1 ? 1 : Math.max(0.9, pop(t, a, 0.16));
  use('emb' + n, 0.5, 1.12, -0.24, { s: 0.94 * k });
  wojtek.put(t, -0.76, 0, 0.25, { pose: 'stand', face: n === 3 ? 'proud' : 'surprised', s: 0.8, turn: 1, ear: 0.4 });
  const br = n === 3 && t > q('làm') ? 0 : 1, wx = 0.06 * sin(t * 11) * br, wy = 0.05 * sin(t * 8) * br;
  put(s2, 1.18, 0.12, 0.3, { expr: 'happy', armL: 118 + 8 * sin(t * 9) * br, elbowL: 16, armR: 26, elbowR: -50 }); use('crate', 1.18, -0.5, 0.25, { s: 0.86 }); use('brush', 0.8 + wx, 1.27 + wy, 0.34, { s: 0.7, rz: 0.75 });
  cam(u, 0.12, 0.14, 0, 5.8, 5.2, 0.73, 0.15);
}, { fg: [] }),

// ===== S10 deportation, sober =====
shot('S10a the goods train', (t, lt, dur) => {
  day('tuyet', 'tuyet'); const s = S('tuyet'), u = lt / dur; s.train(1.2 + lt * 0.8);
  [dan1, dan2, dan4, dan3].forEach((P, i) => { const x = -1.5 + i * 0.86 + lt * 0.25; put(P, x, 0, -0.6 - (i % 2) * 0.4, { walk: 1.3, expr: 'worried', armR: 30, elbowR: -50 }); });
  camMove([0.0, 2.5, 6.0], [0.35, 2.35, 5.4], [0, 0.55, -6], [0.35, 0.6, -6], 52, 52, u);
}, { fg: [] }),

shot('S10b the long file', (t, lt, dur) => {
  day('tuyet', 'tuyet'); S('tuyet').train(-1.5); const u = lt / dur, v = lt * 0.55;
  [[dan3, -1.35, 0.35], [dan2, -0.5, 0], [dan4, 0.12, 0.25], [dan1, 0.82, 0]].forEach(([P, x, z], i) => { put(P, x + v, 0, z - 2.4, { walk: 1.4, expr: i % 2 ? 'worried' : 'neutral', tilt: 7, armR: 24, elbowR: i % 2 ? -60 : 10, armL: 20 }); if (i !== 2) use(i % 2 ? 'sack' : 'suit', x + v + 0.27, i % 2 ? 0.32 : 0.3, z - 2.26, { s: i % 2 ? 0.6 : 0.72, rz: 0.05 * sin(t * 4 + i) }); });
  cam(u, -0.35, 0.25, -2.2, 4.9, 4.9, 0.72, 0.25);
}, {}),

shot('S10c a photo of home', (t, lt, dur) => {
  day('tuyet', 'tuyet'); S('tuyet').train(); const u = ease(lt / dur);
  put(dan2, -0.62, 0, -2.9, { expr: 'worried', tilt: 8 }); put(dan4, 0.66, 0, -2.7, { expr: 'worried', tilt: -6 });
  put(dan1, 0, 0, -1.8, { expr: 'worried', tilt: 9, armL: 34, elbowL: -40, armR: 34, elbowR: -40 });
  use('photo', 0.0, 0.42, -1.6, { s: 0.92, rz: 0.05 + 0.015 * sin(t * 3) });
  cam(u, 0.0, 0.0, -1.8, 2.7, 2.15, 0.83, 0.1);
}, {}),

shot('S10d the cub alone', (t, lt, dur) => {
  day('hang', 'hang'); const u = ease(lt / dur);
  cub.put(t - 0.45, 0.1, 0, 0.6, { pose: 'sit', face: 'sad', s: 2.1, nod: lerp(-6, 7, u), bob: 0.7 });
  cam(u, 0.1, 0.1, 0.6, 3.0, 2.6, 0.7, 0.75);
}, {}),

shot('S10e room by the fire', (t, lt, dur, q) => {
  day('lua', 'trai'); const L = S('lua'), u = ease(lt / dur), k = step(t, q('nhận nhau') - 0.1, q('nhận nhau') + 0.35); L.fire(-0.62, 0.35, 0.72);
  put(s2, -1.12, -0.4, -0.55, { sit: 'ground', expr: 'content', armR: 40, elbowR: 30 }); put(s3, -0.5, -0.4, -1.0, { sit: 'ground', expr: k > 0.5 ? 'happy' : 'neutral', armL: 30 }); put(s4, 1.08, -0.4, -0.7, { sit: 'ground', expr: 'content' });
  put(s1, 0.5, -0.36, -0.1, { sit: 'ground', expr: k > 0.4 ? 'content' : 'neutral', armL: lerp(20, 58, k), elbowL: lerp(-20, -40, k), armR: 24, elbowR: -50, tilt: 10 * k });
  cub.put(t, lerp(-0.06, 0.12, k), 0.03, 0.24, { pose: 'sit', s: 0.98, face: k > 0.6 ? 'happy' : 'sad' });
  use('coatL', lerp(0.62, 0.5, k), 0.86, 0.1, { s: 0.78, rz: lerp(0.05, -0.42, k) });
  cam(u, 0.0, 0.05, -0.2, 3.3, 2.85, 0.76, 0.4);
}, { fg: [] }),

// ===== S11 after the war =====
shot('S11a the helmet goes down', (t, lt, dur) => {
  day('cassino', 'cangVe'); const u = ease(lt / dur), k = step(lt, 0.12, 0.5);
  use('plflag', -1.5, 0, -3.4, { s: 1.05 }); use('crate', 0.6, 0, 0.08, { s: 0.72 }); use('ammo', 0.62, 0.5, 0.1, { s: 0.84 });
  put(s1, -0.12, 0, 0, { expr: 'content', armR: lerp(120, 62, k), elbowR: lerp(20, 8, k), armL: 8, tilt: 5 }); put(h2, 1.15, 0, -1.5, { expr: 'content' });
  use('helmet', lerp(0.3, 0.6, k), lerp(1.25, 0.88, k), 0.22, { s: 0.75 });
  cam(u, 0.12, 0.14, 0, 3.5, 3.2, 0.74, 0.2);
}, {}),

shot('S11b the ship leaves', (t, lt, dur) => {
  day('ben', 'ben'); const b = S('ben'), u = lt / dur; b.sail(0.6 + lt * 0.7, -26, 0.95);
  put(s1, -0.58, 0, -1.9, { expr: 'worried', tilt: -5, armL: 8, armR: 12 }); use('suit', -0.06, 0, -1.8, { s: 0.85 });
  put(s2, 0.68, 0, -2.2, { expr: 'worried', tilt: 5, armL: 12, armR: 8 });
  cam(u, 0.05, 0.05, -2, 3.8, 4.15, 0.67, 1.0);
}, {}),

shot('S11c Scotland in the rain', (t, lt, dur) => {
  day('scot', 'scot'); const u = ease(lt / dur);
  [[c1, -0.68], [c2, 0.04], [c3, 0.74]].forEach(([P, x], i) => { const z = 1.2 - lt * 0.3 - i * 0.25; put(P, x, 0, z, { walk: 1.8, expr: 'neutral' }); if (i < 2) use('suit', x + 0.3, 0.26, z + 0.02, { s: 0.68 }); });
  cam(u, 0.06, 0.04, 1, 4.1, 3.9, 0.67, 1.0);
}, {}),

shot('S11d three roads', (t, lt, dur) => {
  day('scot', 'scot'); const u = ease(lt / dur), sh = sin(t * 15) * 0.5;
  use('post', 0.56, 0, -2.6, { s: 1.52 });
  wojtek.put(t, -0.8, 0, 0, { pose: 'wave', arm: 0.36 + 0.05 * sh, dir: -1, face: 'sad', s: 0.84 });
  put(c1, 0.52, 0, 0.1, { expr: 'worried', armL: 84 + 6 * sh, elbowL: 12 + 6 * sh, armR: 10, tilt: 6 }); use('suit', 0.95, 0, 0.12, { s: 0.7 });
  put(c2, -1.6 - lt * 0.5, 0, -3.4, { walk: 2, expr: 'neutral', armL: 12 }); put(c3, 1.5 + lt * 0.5, 0, -3.4, { walk: 2, expr: 'neutral', armR: 12 });
  cam(u, 0.0, 0.0, 0, 5.2, 4.9, 0.74, 0.4);
}, {}),

shot('S11e a very small kitchen', (t, lt, dur, q) => {
  day('bep', 'bep'); const u = ease(lt / dur), b = 0.015 * sin(t * 5);
  wojtek.put(t, -0.32, 0, -0.35, { pose: 'stand', face: t > q('một con') ? 'cheeky' : 'neutral', s: 0.98 });
  use('table', -0.32, 1.78 + b, -0.2, { s: 0.8, rz: 0.05 + b });
  put(c1, 0.82, 0, 0.35, { expr: t > q('nuôi') ? 'worried' : 'awe', armL: 62, elbowL: 14, armR: 14, tilt: -6 }); use('bowl', 0.36, 0.82, 0.45, { s: 0.95 });
  cam(u, 0.08, 0.08, 0, 4.4, 4.1, 0.77, 0.1);
}, { fg: [] }),
];
