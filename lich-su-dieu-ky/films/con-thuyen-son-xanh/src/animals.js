// Rats, elephants, tigers and a crab: ink-outlined cut-outs for the stickman cast. Shared by the Lịch Sử Diệu Kỳ films.
import { THREE, canvas, tex, shade } from './kit.js';
const INK = '#141414', mats = [];
const mk = (w, h, fn) => { const [c, g] = canvas(w, h); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; fn(g, w, h); const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide }); mats.push(m); return m; };
export const tintAnimals = (hex, gain) => mats.forEach((m) => m.color.set(hex).multiplyScalar(gain));
const E = (g, x, y, rx, ry, rot, fill, lw) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.stroke(); } };
const P = (g, pts, fill, lw, close = true) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; p.length === 2 ? g.lineTo(...p) : p.length === 4 ? g.quadraticCurveTo(...p) : g.bezierCurveTo(...p); } if (close) g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.stroke(); } };
const cache = new Map(), once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

// ---------------- rats ----------------  side view faces +x, canvas 640x320 = 1.0 x 0.5 units; feet on the bottom edge
const RAT = { grey: '#8C8178', brown: '#9A7350', dark: '#5E5866' };
function curlyTail(g, pts, w) { for (const [ex, c] of [[8, INK], [0, '#F0A3A6']]) { g.strokeStyle = c; for (let i = 0; i < 40; i++) { const f = (k) => { const a = 1 - k; return [a * a * a * pts[0][0] + 3 * a * a * k * pts[1][0] + 3 * a * k * k * pts[2][0] + k * k * k * pts[3][0], a * a * a * pts[0][1] + 3 * a * a * k * pts[1][1] + 3 * a * k * k * pts[2][1] + k * k * k * pts[3][1]]; }; g.lineWidth = w * (1 - i / 48) + ex * 2; g.beginPath(); g.moveTo(...f(i / 40)); g.lineTo(...f((i + 1) / 40)); g.stroke(); } } g.strokeStyle = INK; }
const stub = (g, x, y) => { E(g, x, y, 20, 17, 0, '#F0A3A6', 9); E(g, x - 6, y, 9, 9, 0, '#D7262E', 0); };
function ratSide(col, tail, frame, expr) { return once(['rs', col, tail, frame, expr].join(), () => mk(640, 320, (g) => {
  const c = RAT[col], L = frame ? 1 : -1;
  if (tail) curlyTail(g, [[170, 236], [90, 300], [60, 130 + L * 14], [14, 120 + L * 26]], 26);
  for (const [x, d] of [[232, 1], [430, -1]]) P(g, [[x - 22, 240], [x - 18 + d * L * 34, 306], [x + 22 + d * L * 34, 306], [x + 22, 240]], shade(c, 0.72), 9);
  P(g, [[150, 236], [140, 110, 300, 92], [420, 78, 470, 128], [560, 150, 604, 214], [612, 236, 570, 246], [500, 286, 380, 284], [160, 300, 150, 236]], c, 12);
  P(g, [[230, 278], [300, 230, 400, 262], [460, 280, 500, 268], [420, 284, 230, 278]], shade(c, 1.35), 0);
  for (const [x, d] of [[270, -1], [470, 1]]) P(g, [[x - 24, 250], [x - 20 + d * L * 34, 308], [x + 26 + d * L * 34, 308], [x + 24, 250]], '#F0A3A6', 9);
  E(g, 440, 100, 44, 48, -0.2, shade(c, 0.9), 11); E(g, 442, 106, 24, 28, -0.2, '#F0A3A6', 0);
  E(g, 520, 158, 27, 30, 0, '#FFFFFF', 8); E(g, 528 + (expr === 'back' ? -14 : 0), 160, 11, 13, 0, INK, 0);
  if (expr === 'smug') { g.fillStyle = c; g.fillRect(490, 124, 62, 26); g.lineWidth = 8; g.beginPath(); g.moveTo(490, 150); g.lineTo(552, 152); g.stroke(); }
  E(g, 604, 212, 15, 13, 0, '#E06A78', 8);
  P(g, [[556, 246], [556, 268], [574, 268], [576, 244]], '#FFFFFF', 6);
  g.lineWidth = 5; for (const a of [-14, 4, 22]) { g.beginPath(); g.moveTo(566, 216); g.lineTo(520, 216 + a); g.stroke(); }
  g.lineWidth = 6; g.strokeStyle = shade(c, 0.7); for (const [x, y] of [[250, 150], [300, 136], [340, 170], [230, 200], [390, 200], [290, 210]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 26, y + 10); g.stroke(); } g.strokeStyle = INK;
  if (!tail) stub(g, 148, 226);
})); }
// sitting up, facing the camera: canvas 384x448 = 0.6 x 0.7 units
function ratSit(col, tail, expr) { return once(['rf', col, tail, expr].join(), () => mk(384, 448, (g) => {
  const c = RAT[col];
  if (tail) curlyTail(g, [[270, 400], [380, 440], [380, 300], [340, 240]], 24);
  for (const m of [-1, 1]) { E(g, 192 + m * 76, 416, 46, 20, 0, '#F0A3A6', 9); E(g, 192 + m * 92, 74, 54, 58, 0, shade(c, 0.9), 11); E(g, 192 + m * 92, 80, 30, 34, 0, '#F0A3A6', 0); }
  P(g, [[96, 400], [70, 260, 130, 220], [250, 220, 254, 220], [314, 260, 288, 400], [192, 440, 96, 400]], c, 12); E(g, 192, 336, 62, 74, 0, shade(c, 1.4), 0);
  P(g, [[80, 150], [84, 60, 192, 56], [300, 60, 304, 150], [290, 226, 192, 256], [94, 226, 80, 150]], c, 12);
  for (const m of [-1, 1]) { const ex = 192 + m * 48; E(g, ex, 138, 29, expr === 'wow' ? 38 : 32, 0, '#FFFFFF', 8); E(g, ex, 142, expr === 'wow' ? 8 : 12, expr === 'wow' ? 9 : 14, 0, INK, 0); if (expr === 'smug') { g.fillStyle = c; g.fillRect(ex - 34, 98, 68, 34); g.lineWidth = 9; g.beginPath(); g.moveTo(ex - 32, 132); g.lineTo(ex + 32, 132); g.stroke(); } }
  E(g, 192, 196, 18, 14, 0, '#E06A78', 8); P(g, [[178, 226], [178, 252], [206, 252], [206, 226]], '#FFFFFF', 7); g.lineWidth = 6; g.beginPath(); g.moveTo(192, 226); g.lineTo(192, 252); g.stroke(); g.beginPath(); g.moveTo(140, 216); g.quadraticCurveTo(192, 246, 244, 216); g.stroke();
  g.lineWidth = 5; for (const m of [-1, 1]) for (const a of [-14, 2, 18]) { g.beginPath(); g.moveTo(192 + m * 46, 200); g.lineTo(192 + m * 118, 200 + a); g.stroke(); }
  for (const m of [-1, 1]) E(g, 192 + m * 44, 292, 25, 18, m * 0.5, '#F0A3A6', 9);
  if (!tail) stub(g, 300, 392);
})); }
const sideGeo = new THREE.PlaneGeometry(1, 0.5).translate(0, 0.24, 0), sitGeo = new THREE.PlaneGeometry(0.6, 0.7).translate(0, 0.33, 0);
export function makeRat(i = 0) { const m = new THREE.Mesh(sideGeo, ratSide('grey', true, 0)); m.castShadow = true; m.visible = false; m.userData.i = i; return m; }
// s = body length in metres; dir 1 = facing right; run = steps/s (0 = still)
export function putRat(m, t, x, y, z, { s = 0.6, dir = 1, run = 0, tail = true, sit = false, col = 'grey', expr = '', rot = 0, hop = 0.03 } = {}) {
  const ph = t * run + m.userData.i * 0.37, f = run ? Math.floor(ph * 2) % 2 : 0;
  m.visible = true; m.geometry = sit ? sitGeo : sideGeo; m.material = sit ? ratSit(col, tail, expr) : ratSide(col, tail, f, expr);
  const b = run ? Math.abs(Math.sin(ph * Math.PI * 2)) * hop : 0, q = 1 + 0.02 * Math.sin(t * 5 + m.userData.i);
  m.position.set(x, y + b, z); m.scale.set(s * dir * (2 - q), s * q, s); m.rotation.set(0, 0, rot);
}

// ---------------- elephant ----------------  256 px = 1 m; faces +x; origin on the ground under the belly
const pmk = (k, w, h, mat, px, py, x, y, z) => { const geo = new THREE.PlaneGeometry(w / k, h / k).translate((w / 2 - px) / k, (py - h / 2) / k, 0), m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
const pm = (...a) => pmk(256, ...a);
const line = (g, w, ...pts) => { g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 2 ? g.lineTo(...p) : g.quadraticCurveTo(...p); g.stroke(); };
const spike = (g, x0, y0, cx, cy, x1, y1, w) => { const a = Math.atan2(cy - y0, cx - x0) + 1.571, dx = Math.cos(a) * w, dy = Math.sin(a) * w; g.beginPath(); g.moveTo(x0 + dx, y0 + dy); g.quadraticCurveTo(cx + dx * 0.8, cy + dy * 0.8, x1, y1); g.quadraticCurveTo(cx - dx * 0.8, cy - dy * 0.8, x0 - dx, y0 - dy); g.closePath(); g.fill(); };
// a bendy limb made of n capsules; each joint can turn. col(i) -> fill, deco(g,i,w,h) draws on top
function chain(n, len, r0, r1, col, deco, ink = 0.043) {
  const root = new THREE.Group(), joints = []; let at = root, x = 0;
  for (let i = 0; i < n; i++) {
    const r = r0 + (r1 - r0) * (i / (n - 1)), k = 256, j = new THREE.Group(); j.position.x = x; at.add(j); joints.push(j); at = j; x = len;
    const cap = (R, fill, z, d) => { const w = Math.ceil((len + 2 * R) * k) + 4, h = Math.ceil(2 * R * k) + 4; j.add(pm(w, h, mk(w, h, (g) => { g.strokeStyle = fill; g.lineWidth = 2 * R * k; g.beginPath(); g.moveTo(R * k + 2, h / 2); g.lineTo(w - R * k - 2, h / 2); g.stroke(); g.strokeStyle = INK; d && d(g, i, w, h); }), R * k + 2, h / 2, 0, 0, z)); };
    cap(r + ink, INK, -0.003); cap(r, col(i), 0.003 + i * 0.0002, deco);
  }
  return { root, joints };
}
const blinkAt = (t, seed) => { const p = (t * 0.41 + seed) % 1; return p < 0.045; };
export function makeElephant({ tusks = true, dress = true, col = '#8E94A6' } = {}) {
  const root = new THREE.Group(), rock = new THREE.Group(); root.add(rock); const L = 11, dk = shade(col, 0.7), hi = shade(col, 1.16);
  const legM = (c) => mk(200, 380, (g) => { const lg = [[26, 14], [44, 200, 26, 330], [18, 366, 96, 366], [184, 366, 174, 330], [150, 200, 172, 14]]; E(g, 99, 40, 73, 38, 0, c, 0); P(g, lg, c, 0);
    g.save(); g.clip(); g.globalAlpha = 0.3; E(g, 40, 230, 30, 170, 0, '#2B2C48', 0); g.restore(); P(g, lg, null, L, false); for (const x of [66, 104, 142]) E(g, x, 350, 17, 15, 0, '#F1E6D2', 6); g.strokeStyle = shade(c, 0.66); for (const y of [120, 176, 200, 226, 290]) line(g, 6, [54, y], [100, y + 16, 142, y - 2]); g.strokeStyle = INK;
    if (dress) { P(g, [[28, 282], [100, 304, 174, 282], [174, 306], [100, 328, 28, 306]], '#F3B52A', 7); for (const x of [56, 100, 146]) E(g, x, 306, 8, 8, 0, '#D7262E', 4); } });
  const near = legM(col), far = legM(dk), legs = [];
  for (const [x, m, z] of [[-0.62, far, -0.06], [0.72, far, -0.06], [-0.92, near, 0.03], [0.44, near, 0.03]]) { const l = pm(200, 380, m, 100, 44, x, 1.32, z); rock.add(l); legs.push(l); }
  const tl = chain(5, 0.2, 0.05, 0.03, () => col); tl.root.position.set(-1.62, 2.1, -0.02); rock.add(tl.root); tl.joints[4].add(pm(90, 60, mk(90, 60, (g) => { g.fillStyle = '#2A2430'; for (const a of [8, 22, 36, 50]) spike(g, 6, 30, 40, a, 86, a, 9); }), 8, 30, 0.16, 0, 0.01));
  const body = pm(900, 700, mk(900, 700, (g) => {
    P(g, [[66, 350], [66, 110, 250, 92], [420, 30, 600, 74], [760, 96, 820, 230], [860, 400, 760, 520], [640, 648, 420, 640], [120, 650, 66, 350]], col, L);
    g.save(); g.clip(); g.globalAlpha = 0.32; g.fillStyle = '#2B2C48'; g.beginPath(); g.moveTo(0, 470); g.quadraticCurveTo(420, 640, 900, 440); g.lineTo(900, 700); g.lineTo(0, 700); g.fill(); g.globalAlpha = 0.6; E(g, 330, 110, 270, 44, -0.08, hi, 0); g.restore();
    P(g, [[66, 350], [66, 110, 250, 92], [420, 30, 600, 74], [760, 96, 820, 230], [860, 400, 760, 520], [640, 648, 420, 640], [120, 650, 66, 350]], null, L);
    g.strokeStyle = dk; for (const [x, y, w] of [[110, 300, 60], [120, 336, 76], [130, 376, 60], [180, 470, 80], [230, 510, 90], [650, 470, 70], [690, 430, 70], [712, 300, 60], [716, 336, 54], [520, 560, 80], [400, 580, 90], [140, 230, 50]]) line(g, 6, [x, y], [x + w / 2, y + 18, x + w, y]); g.strokeStyle = INK;
    if (dress) { P(g, [[250, 80], [420, 34, 606, 66], [650, 260, 628, 440], [440, 484, 240, 440], [220, 250, 250, 80]], '#C8322E', L); P(g, [[274, 108], [420, 70, 584, 94], [620, 260, 602, 404], [440, 440, 266, 406], [250, 250, 274, 108]], '#F3B52A', 7); P(g, [[304, 138], [430, 106, 556, 126], [586, 250, 570, 370], [440, 398, 296, 372], [282, 250, 304, 138]], '#B3242C', 7);
      g.strokeStyle = '#F3B52A'; for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = 436 + sx * 104, Y = 252 + sy * 88; line(g, 9, [X, Y], [X - sx * 34, Y + sy * 6, X - sx * 32, Y - sy * 22], [X - sx * 12, Y - sy * 36, X - sx * 2, Y - sy * 18]); } g.strokeStyle = INK;
      for (let a = 0; a < 8; a++) E(g, 436 + Math.cos(a * 0.785) * 58, 252 + Math.sin(a * 0.785) * 58, 26, 17, a * 0.785, '#F3B52A', 6); E(g, 436, 252, 44, 44, 0, '#FFE28A', 7); E(g, 436, 252, 20, 20, 0, '#D7262E', 6);
      for (let x = 254; x <= 624; x += 41) { const y = 452 + 22 * Math.sin((x - 254) / 370 * 3.14); line(g, 8, [x, y], [x, y + 30]); E(g, x, y + 42, 14, 17, 0, '#F3B52A', 6); } P(g, [[626, 330], [730, 380, 800, 330], [804, 356], [730, 410, 622, 362]], '#C8322E', 8); for (const x of [672, 726, 776]) E(g, x, 388 - Math.abs(x - 726) * 0.35, 15, 17, 0, '#F3B52A', 6); }
  }), 450, 700, 0, 0.72, 0); rock.add(body);
  const head = new THREE.Group(); head.position.set(1.12, 2.5, 0.05); rock.add(head);
  const N = 11, tk = chain(N, 0.165, 0.235, 0.075, () => col, (g, i, w, h) => { g.strokeStyle = dk; g.save(); g.globalAlpha = 0.9; for (const f of [0.38, 0.62]) line(g, 6, [w * f, h * 0.1], [w * f + 12, h * 0.4, w * f + 2, h * 0.62]); g.restore(); g.strokeStyle = INK; if (i === N - 1) { E(g, w - 14, h * 0.42, 7, 10, 0, INK, 0); } });
  tk.root.position.set(0.74, -0.16, -0.008); head.add(tk.root);
  const POSE = { down: [-1.25, -0.08, -0.12, -0.1, -0.06, 0.06, 0.18, 0.3, 0.36, 0.36, 0.3], up: [-0.35, 0.16, 0.24, 0.26, 0.26, 0.22, 0.18, 0.1, 0.0, -0.22, -0.4], push: [-0.7, 0.16, 0.2, 0.18, 0.14, 0.1, 0.04, 0.05, 0.1, 0.22, 0.3] };
  const mouth = pm(240, 200, mk(240, 200, (g) => { P(g, [[20, 30], [120, 40, 200, 26], [196, 150, 110, 168], [30, 150, 20, 30]], col, L); P(g, [[60, 30], [130, 50, 176, 30], [170, 110, 112, 124], [66, 100, 60, 30]], '#7E1B2A', 6); E(g, 112, 104, 30, 14, 0, '#F07A88', 0); }), 110, 30, 0.42, -0.3, -0.016); head.add(mouth);
  const faces = {}; for (const ex of ['calm', 'angry', 'happy']) { faces[ex] = pm(500, 500, mk(500, 500, (g) => {
    const sk = [[56, 240], [56, 90, 180, 52], [250, 22, 330, 60], [440, 110, 440, 220], [440, 330, 340, 384], [230, 446, 120, 384], [50, 330, 56, 240]]; P(g, sk, col, L);
    g.save(); g.clip(); g.globalAlpha = 0.5; E(g, 270, 80, 130, 46, 0.1, hi, 0); g.globalAlpha = 0.28; E(g, 220, 420, 200, 70, 0, '#2B2C48', 0); g.restore(); P(g, sk, null, L);
    if (dress) { P(g, [[110, 90], [210, 24, 340, 66], [372, 104, 300, 150], [220, 190, 110, 90]], '#C8322E', 9); E(g, 246, 102, 28, 28, 0, '#F3B52A', 7); E(g, 246, 102, 11, 11, 0, '#D7262E', 4); for (const [x, y] of [[150, 136], [196, 160], [330, 142]]) E(g, x, y, 12, 15, 0, '#F3B52A', 6); }
    g.strokeStyle = dk; for (const y of [262, 284, 306]) line(g, 6, [352, y], [384, y + 14, 418, y]); g.strokeStyle = INK;
    g.save(); g.translate(-126, -56); g.scale(1.16, 1.16); const ey = 232, a = ex === 'angry'; E(g, 346, ey, 44, 44, 0, shade(col, 0.8), 0); E(g, 348, ey, 33, a ? 30 : 36, 0, '#FFFFFF', 8); E(g, 358, ey + (a ? 4 : 1), 19, 21, 0, '#7A3E12', 0); E(g, 359, ey + (a ? 4 : 1), 12, 15, 0, INK, 0); E(g, 365, ey - 7, 6, 7, 0, '#FFFFFF', 0);
    if (a) { P(g, [[296, 170], [350, 176, 404, 226], [398, 246], [350, 210, 292, 208]], col, 0); line(g, 15, [294, 200], [350, 206, 402, 238]); line(g, 7, [306, 172], [350, 178, 388, 204]); }
    else if (ex === 'happy') { P(g, [[306, 262], [348, 244, 394, 262], [392, 282], [308, 282]], shade(col, 0.8), 0); line(g, 9, [312, 262], [348, 246, 386, 262]); line(g, 11, [304, 180], [346, 152, 390, 184]); }
    else { P(g, [[302, 190], [398, 190], [396, 218], [348, 206, 304, 220]], col, 0); line(g, 11, [306, 220], [348, 204, 392, 220]); line(g, 8, [310, 184], [350, 166, 388, 184]); }
    line(g, 6, [314, 218], [298, 212]); line(g, 6, [318, 206], [304, 194]); g.restore();
    a ? line(g, 9, [240, 376], [290, 340, 340, 366]) : line(g, 9, [230, 346], [270, 396, 340, 366]);
  }), 210, 250, 0.18, 0.02, 0.006); head.add(faces[ex]); }
  const lid = pm(110, 100, mk(110, 100, (g) => { E(g, 55, 50, 42, 40, 0, shade(col, 0.86), 0); line(g, 10, [16, 54], [55, 78, 94, 54]); }), 55, 50, 0.18 + 68 / 256, 0.02 + 37 / 256, 0.009); lid.scale.setScalar(1.16); head.add(lid);
  if (tusks) for (const [z, x, y, s] of [[0.03, 0.5, -0.3, 1], [-0.022, 0.62, -0.24, 0.9]]) { const k = pm(400, 240, mk(400, 240, (g) => { P(g, [[20, 40], [180, 190, 378, 40], [230, 236, 14, 112]], '#FFF6E0', 9); g.globalAlpha = 0.35; P(g, [[20, 92], [220, 214, 340, 90], [230, 226, 16, 108]], '#C9A56A', 0); g.globalAlpha = 1; for (const [a, b] of [[56, 0], [96, 0]]) P(g, [[a, 62 + a * 0.36], [a + 18, 68 + a * 0.36], [a + 4, 118 + a * 0.38], [a - 14, 108 + a * 0.38]], '#F3B52A', 6); }), 20, 70, x, y, z); k.scale.setScalar(s); head.add(k); }
  const earM = (c, inn) => mk(360, 420, (g) => { P(g, [[326, 60], [190, -16, 60, 70], [-10, 190, 50, 320], [90, 420, 150, 372], [190, 390, 230, 320], [330, 250, 326, 60]], c, L); P(g, [[284, 92], [180, 40, 96, 104], [40, 200, 86, 300], [130, 372, 180, 300], [276, 220, 284, 92]], inn, 0); g.strokeStyle = shade(inn, 0.82); for (const [a, b, c2, d] of [[250, 120, 90, 160], [250, 140, 90, 230], [250, 160, 130, 300]]) line(g, 6, [a, b], [(a + c2) / 2, (b + d) / 2 - 26, c2, d]); g.strokeStyle = INK; });
  const ear = pm(360, 420, earM(shade(col, 0.88), '#D8A7A6'), 318, 120, 0.1, 0.2, 0.034), ear2 = pm(360, 420, earM(dk, '#B58588'), 318, 120, 0.34, 0.34, -0.03); ear2.scale.set(0.7, 0.8, 1); head.add(ear, ear2);
  root.visible = false; const seed = tusks ? 0.3 : 0.62;
  return { root, rock, head, legs, seat: [0.1, 2.95],
    put(t, x, y, z, { s = 1, dir = 1, walk = 0, trunk = 'down', face = 'calm', nod = 0, lean = 0 } = {}) {
      const ph = t * walk * 6.3, mad = face === 'angry';
      root.visible = true; root.position.set(x, y, z); root.scale.set(s * dir, s, s); rock.rotation.z = lean + (walk ? 0.02 * Math.sin(ph) : 0.006 * Math.sin(t * 1.9)); rock.position.y = walk ? 0.05 * Math.abs(Math.sin(ph)) : 0;
      body.scale.y = 1 + 0.012 * Math.sin(t * 2.6);
      legs.forEach((l, i) => { l.rotation.z = walk ? 0.28 * Math.sin(ph + [0, 3.14, 3.14, 0][i]) : 0; l.position.y = 1.32 + (walk ? 0.07 * Math.max(0, Math.cos(ph + [0, 3.14, 3.14, 0][i])) : 0); });
      const sp = mad ? 5.2 : 2.6, am = mad ? 0.075 : trunk === 'down' ? 0.07 : 0.055; tk.joints.forEach((j, i) => { j.rotation.z = POSE[trunk][i] + am * Math.sin(t * sp - i * 0.55) * (0.35 + i / N); });
      mouth.visible = trunk === 'up' || mad; mouth.rotation.z = -0.1 - 0.12 * (0.5 + 0.5 * Math.sin(t * 7));
      for (const k in faces) faces[k].visible = k === face; lid.visible = blinkAt(t, seed);
      head.rotation.z = nod + (trunk === 'up' ? 0.1 : 0) + 0.035 * Math.sin(t * (mad ? 4.2 : 1.7)) + (walk ? 0.03 * Math.sin(ph + 1) : 0);
      const fl = Math.sin(t * (mad ? 9 : 4.4)); ear.scale.x = 0.84 + 0.2 * fl; ear.rotation.z = 0.05 * fl; ear2.scale.x = 0.62 + 0.12 * fl;
      tl.joints.forEach((j, i) => { j.rotation.z = (i ? 0.1 : -2.0) + 0.22 * Math.sin(t * 3.4 - i * 0.7); });
    } };
}

// ---------------- tiger ----------------  256 px = 1 m; faces +x. Profile head with a moving jaw, two-part legs, a lashing tail.
export function makeTiger({ weak = false } = {}) {
  const col = weak ? '#D3A062' : '#F47B16', cream = weak ? '#F2E4CB' : '#FFF3DA', dk = shade(col, 0.66), L = 10, root = new THREE.Group(), rock = new THREE.Group(); root.add(rock);
  const stripe = weak ? '#4A3A30' : INK;
  // legs: [hip x, z, front?, far?]
  const upM = (c, front) => mk(210, 230, (g) => { const w = weak ? 0.74 : 1, X = (v) => 105 + (v - 105) * w, sh = front ? [[30, 30], [24, 130, 66, 206], [140, 206], [178, 120, 172, 30]] : [[8, 40], [10, 150, 74, 206], [146, 206], [204, 120, 190, 40]], q = sh.map((p) => p.map((v, i) => i % 2 ? v : X(v))); E(g, 105, 44, (front ? 72 : 90) * w, 40, 0, c, 0); P(g, q, c, 0); P(g, q, null, L, false);
    g.fillStyle = stripe; for (const y of [70, 104, 138]) { spike(g, X(front ? 28 : 16) + (y - 70) * 0.36, y, 70, y + 16, 118, y + 6, 9); spike(g, X(front ? 172 : 186) - (y - 70) * 0.3, y + 10, 160, y + 24, 128, y + 26, 8); } });
  const loM = (c, front) => mk(230, 210, (g) => { const w = weak ? 0.7 : 1; E(g, 80, 24, 36 * w, 22, 0, c, 0); const sh = front ? [[80 - 38 * w, 20], [48, 100, 50, 150], [26, 160, 28, 186], [30, 200, 60, 200], [166, 200], [196, 198, 186, 168], [172, 138, 112, 140], [112, 80, 80 + 36 * w, 20]] : [[80 - 40 * w, 20], [30, 66, 6, 92], [14, 130, 24, 156], [8, 170, 16, 190], [26, 200, 50, 200], [146, 200], [178, 198, 168, 168], [150, 138, 84, 142], [78, 100, 80 + 38 * w, 20]]; P(g, sh, c, 0); g.save(); g.clip(); P(g, [[0, 176], [90, 156, 230, 166], [230, 210], [0, 210]], cream, 0); g.restore(); P(g, sh, null, L, false);
    g.fillStyle = stripe; for (const y of [56, 88, 118]) spike(g, front ? 47 : 40 - (y - 56) * 0.2, y, 70, y + 10, 94, y + 2, 8); for (const x of front ? [112, 140, 166] : [92, 120, 146]) line(g, 7, [x, 176], [x + 5, 188, x + 1, 199]);
    if (!weak) for (const x of front ? [122, 150, 178] : [104, 132, 160]) P(g, [[x, 184], [x + 26, 182, x + 34, 206], [x + 14, 200, x - 2, 200]], '#FFFFFF', 5); });
  const legs = []; for (const [x, z, front, far] of [[-0.56, -0.05, 0, 1], [0.7, -0.05, 1, 1], [-0.82, 0.025, 0, 0], [0.46, 0.025, 1, 0]]) { const c = far ? dk : col, hip = new THREE.Group(), knee = new THREE.Group(); hip.position.set(x, 1.1, z); hip.add(knee); knee.position.set(0, -0.54, 0); knee.add(pm(230, 210, loM(c, front), 80, 24, 0, 0, -0.004)); hip.add(pm(210, 230, upM(c, front), 105, 60, 0, 0, 0.004)); rock.add(hip); legs.push({ hip, knee, front }); }
  const N = 8, tail = chain(N, 0.17, 0.075, 0.06, (i) => i === N - 1 ? stripe : col, (g, i, w, h) => { g.fillStyle = stripe; g.fillRect(w * 0.42, 2, w * 0.17, h - 4); }, 0.036); tail.root.position.set(-1.02, 1.3, -0.02); rock.add(tail.root);
  const body = pm(700, 440, mk(700, 440, (g) => {
    const b = weak ? [[62, 240], [66, 146, 160, 140], [250, 142, 330, 172], [420, 180, 480, 128], [560, 84, 624, 140], [676, 200, 640, 300], [600, 370, 540, 366], [430, 300, 330, 262], [240, 246, 190, 300], [90, 350, 62, 240]]
      : [[54, 230], [54, 116, 160, 104], [250, 100, 330, 144], [410, 170, 460, 100], [520, 34, 596, 78], [690, 130, 668, 270], [650, 372, 560, 380], [470, 372, 380, 340], [270, 304, 200, 330], [70, 370, 54, 230]];
    P(g, b, col, 0); g.save(); g.clip(); g.globalAlpha = 0.5; P(g, [[0, 250], [200, 300, 360, 250], [560, 230, 700, 200], [700, 440], [0, 440]], shade(col, 0.82), 0); g.globalAlpha = 1; P(g, [[150, 360], [260, weak ? 216 : 268, 400, weak ? 256 : 304], [520, 330, 700, 280], [700, 440], [150, 440]], cream, 0);
    g.fillStyle = stripe; const top = (x) => weak ? 130 + 34 * Math.exp(-(((x - 360) / 90) ** 2)) : 92 + 54 * Math.exp(-(((x - 340) / 90) ** 2)) - 34 * Math.exp(-(((x - 560) / 60) ** 2));
    for (const [x, h, d] of [[96, 130, -24], [140, 170, -20], [186, 120, -16], [226, 176, -10], [270, 110, -6], [306, 168, 4], [346, 116, 10], [386, 170, 14], [426, 118, 18], [468, 190, 22], [512, 132, 22], [552, 196, 20], [596, 130, 16]]) spike(g, x, top(x) - 16, x + d * 1.4 - 10, top(x) + h * 0.5, x + d, top(x) + h * (weak ? 0.72 : 1), weak ? 9 : 14);
    for (const [x, h, d] of [[250, 84, 16], [330, 90, 12], [410, 96, 6], [490, 100, -4], [570, 90, -10]]) spike(g, x, 400, x + d, 340, x + d * 2, 400 - h - (weak ? 40 : 14), weak ? 7 : 12);
    if (weak) { g.strokeStyle = shade(col, 0.6); for (const x of [330, 370, 410, 450, 490]) line(g, 8, [x, 218 - (x - 330) * 0.2], [x + 26, 256, x + 6, 296]); g.strokeStyle = INK; } else { g.globalAlpha = 0.55; g.strokeStyle = shade(col, 1.35);  g.strokeStyle = INK; g.globalAlpha = 1; }
    g.restore(); P(g, b, null, L);
    if (!weak) { g.fillStyle = cream; for (const [x, y] of [[640, 330], [612, 362], [576, 380]]) { P(g, [[x - 22, y - 8], [x + 6, y + 34], [x + 16, y - 26]], cream, 0); line(g, 8, [x - 22, y - 4], [x + 6, y + 34], [x + 16, y - 22]); } }
  }), 350, 440, 0, 0.42, 0); rock.add(body);

  // head: 800 x 720 canvas, 600 px = 1 m, neck pivot at (300,390)
  const head = new THREE.Group(); head.position.set(0.86, 1.4, 0.05); rock.add(head); const HK = weak ? 640 : 560, faces = {};
  const jaw = pmk(HK, 800, 720, mk(800, 720, (g) => {
    P(g, [[392, 330], [650, 290], [500, 440, 606, 580], [470, 560, 380, 470]], '#5E0E1C', 8); P(g, [[420, 440], [520, 430, 560, 520], [600, 545, 580, 585], [480, 560, 410, 490]], '#EE6A78', 7); line(g, 6, [450, 470], [520, 490, 556, 548]);
    P(g, [[330, 420], [400, 446], [470, 540, 590, 556], [640, 560, 636, 600], [620, 646, 540, 640], [400, 630, 320, 520]], cream, 0); g.save(); g.clip(); P(g, [[300, 400], [380, 440], [430, 560, 560, 616], [560, 680], [280, 680]], col, 0); g.fillStyle = stripe; spike(g, 360, 610, 400, 560, 420, 500, 14); spike(g, 430, 640, 460, 600, 470, 552, 12); g.restore(); P(g, [[330, 420], [400, 446], [470, 540, 590, 556], [640, 560, 636, 600], [620, 646, 540, 640], [400, 630, 320, 520]], null, L);
    if (weak) { P(g, [[566, 558], [568, 532], [576, 540], [584, 528], [592, 560]], '#FFF9E8', 6); } else { P(g, [[556, 560], [586, 520, 588, 446], [624, 500, 602, 566]], '#FFFDF2', 7); for (const [x, y] of [[470, 508], [500, 528], [528, 544]]) P(g, [[x - 13, y - 2], [x + 4, y - 32], [x + 15, y + 12]], '#FFFDF2', 5); P(g, [[610, 562], [622, 536], [630, 566]], '#FFFDF2', 5); }
  }), 400, 410, 100 / HK, -20 / HK, 0.004); head.add(jaw);
  for (const ex of ['roar', 'calm', 'sad', 'pain']) { faces[ex] = pmk(HK, 800, 720, mk(800, 720, (g) => {
    const open = ex === 'roar' || ex === 'pain', low = ex === 'sad' || ex === 'pain';
    // ruff
    const R = []; for (let i = 0; i <= 14; i++) { const a = -1.75 - i * 0.285, r = (i % 2 ? 1 : 0.78) * (weak ? 176 : 232); R.push([300 + Math.cos(a) * r, 350 + Math.sin(a) * r * 1.04]); } P(g, R, col, 0); g.save(); g.clip(); P(g, [[0, 420], [200, 400, 420, 470], [420, 720], [0, 720]], cream, 0); g.fillStyle = stripe; for (const [a, b, c, d] of [[70, 250, 250, 290], [60, 330, 250, 350], [80, 420, 250, 410], [120, 510, 280, 460], [200, 590, 310, 500], [130, 170, 280, 240]]) spike(g, a, b, (a + c) / 2, (b + d) / 2 + 24, c, d, 17); g.restore(); P(g, R, null, L, false);
    // far ear, near ear
    const ear = (x, y, r, s, f) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); P(g, [[-52, 30], [-70, -70, 0, -84], [70, -70, 52, 30]], f, L); P(g, [[-26, 18], [-34, -44, 0, -52], [34, -44, 26, 18]], ex === 'roar' ? INK : '#5B3A34', 0); g.restore(); };
    const er = ex === 'roar' ? -0.95 : low ? -1.35 : -0.25; ear(396, 150, er * 0.8 + 0.1, 0.78, dk); ear(290, 168, er, 1, col);
    // skull
    const s = open ? [[206, 320], [206, 160, 340, 136], [420, 124, 470, 172], [500, 200, 560, 200], [630, 192, 676, 214], [712, 236, 696, 292], [684, 352, 616, 350], [530, 330, 476, 380], [440, 426, 396, 440], [300, 500, 240, 440], [206, 400, 206, 320]]
      : [[206, 320], [206, 160, 340, 136], [420, 124, 470, 172], [500, 204, 560, 206], [630, 204, 678, 228], [716, 250, 704, 306], [712, 372, 650, 402], [560, 436, 430, 450], [300, 500, 240, 440], [206, 400, 206, 320]];
    P(g, s, col, 0); g.save(); g.clip(); g.globalAlpha = 0.5; E(g, 350, 160, 110, 26, 0.1, shade(col, 1.3), 0); g.globalAlpha = 1;
    P(g, [[540, 262], [610, 236, 720, 262], [740, 460], [420, 480], [420, 380], [470, 300, 540, 262]], cream, 0); P(g, [[230, 480], [260, 380, 370, 380], [440, 400, 440, 480]], cream, 0);
    E(g, 440, 192, 44, 18, 0.5, cream, 0);                                                                                    // pale brow patch
    g.fillStyle = stripe; for (const q of [[300, 126, 330, 170, 372, 196], [344, 118, 372, 158, 412, 176], [390, 118, 414, 146, 440, 160], [250, 170, 290, 214, 346, 232], [200, 250, 270, 276, 340, 272], [196, 330, 270, 338, 346, 314], [210, 410, 290, 398, 366, 356], [270, 470, 330, 432, 396, 394], [340, 490, 390, 450, 420, 420]]) spike(g, ...q, weak ? 11 : 16);
    g.restore(); P(g, s, null, 12);
    // nose, snarl folds
    P(g, [[640, 204], [690, 196, 712, 232], [716, 262, 690, 268], [660, 262, 640, 204]], weak ? '#C9808A' : '#E2475C', 8); E(g, 692, 250, 8, 6, 0, INK, 0);
    if (ex === 'roar') { for (const [x, y, h] of [[540, 210, 44], [574, 208, 46], [608, 208, 44]]) line(g, 9, [x, y], [x + 22, y + h * 0.5, x + 2, y + h]); line(g, 9, [536, 306], [580, 262, 640, 274]); line(g, 7, [520, 330], [560, 296, 600, 300]); }
    // mouth
    if (open) { if (weak || ex === 'pain' && weak) { P(g, [[618, 344], [614, 372], [624, 366], [632, 378], [644, 342]], '#FFF9E8', 6); } else { P(g, [[600, 342], [584, 430, 604, 476], [640, 430, 648, 338]], '#FFFDF2', 8); P(g, [[664, 328], [664, 364], [682, 316]], '#FFFDF2', 6); for (const [x, y] of [[498, 362], [528, 350], [560, 346]]) P(g, [[x - 15, y - 6], [x + 2, y + 36], [x + 15, y - 8]], '#FFFDF2', 6); } }
    else if (low) line(g, 10, [698, 316], [640, 322, 590, 372]), line(g, 8, [600, 356], [578, 370, 574, 396]);
    else if (weak) line(g, 10, [698, 316], [640, 346, 540, 352]); else { line(g, 11, [700, 312], [640, 350, 560, 356], [510, 362, 480, 386]); if (!weak) for (const [x, y, h] of [[640, 350, 56], [586, 358, 28]]) P(g, [[x - 13, y - 4], [x - 4, y + h], [x + 15, y - 6]], '#FFFDF2', 7); }
    g.fillStyle = INK; for (const [x, y] of [[586, 300], [612, 318], [628, 294], [562, 322], [596, 280]]) E(g, x, y, 5, 5, 0, INK, 0);
    const wh = ex === 'roar' ? [[430, 250], [420, 300], [440, 346]] : low ? [[470, 420], [500, 446], [540, 462]] : [[440, 270], [430, 316], [450, 370]]; g.strokeStyle = weak ? '#6B5A4E' : INK; for (const [i, [x, y]] of wh.entries()) line(g, 5, [600 - i * 6, 288 + i * 16], [530, y - 26, x, y]); g.strokeStyle = INK;
    // eye
    g.save(); if (!low) { g.translate(-84, -46); g.scale(1.19, 1.19); }
    if (ex === 'roar' || ex === 'calm' && !weak) {
      P(g, [[398, 196], [470, 196, 556, 268], [596, 290, 566, 306], [500, 296, 440, 268], [404, 244, 398, 196]], INK, 0);
      P(g, [[424, 222], [480, 216, 536, 266], [480, 276, 446, 256], [430, 244, 424, 222]], '#FFE11F', 0); P(g, [[424, 222], [480, 216, 536, 266], [500, 256, 460, 238]], '#FF8A00', 0); E(g, 486, 250, 7, 17, -0.15, INK, 0); E(g, 478, 242, 5, 5, 0, '#FFFFFF', 0);
      P(g, [[384, 172], [470, 168, 556, 244], [548, 262], [470, 208, 390, 206]], INK, 0);
    } else if (ex === 'pain') { line(g, 16, [420, 214], [476, 246], [420, 270]); line(g, 13, [404, 184], [450, 172, 500, 196]); P(g, [[500, 258], [530, 300, 506, 316], [480, 306, 500, 258]], '#7CC7F4', 6); }
    else { E(g, 458, 238, 34, ex === 'sad' ? 34 : 28, 0, '#FFF6C9', 9); E(g, 468, ex === 'sad' ? 246 : 242, 17, 19, 0, '#8A5A1E', 0); E(g, 469, ex === 'sad' ? 247 : 242, 10, 12, 0, INK, 0); E(g, 475, 238, 6, 6, 0, '#FFFFFF', 0); P(g, [[416, 196], [506, 188], [500, 226], [450, 212, 418, 244]], col, 0); line(g, 13, [418, 244], [450, 210, 498, 224]); line(g, 12, [410, 214], [440, 178, 488, 172]); g.strokeStyle = shade(col, 0.6); line(g, 7, [440, 288], [468, 296, 494, 278]); g.strokeStyle = INK; if (ex === 'sad') P(g, [[492, 278], [522, 330, 494, 348], [466, 334, 492, 278]], '#7CC7F4', 6); }
    g.restore();
  }), 300, 390, 0, 0, 0.012); head.add(faces[ex]); }
  // sound rays and spit in front of the mouth, only while roaring
  const fx = pmk(HK, 420, 460, mk(420, 460, (g) => { g.strokeStyle = '#FFFFFF'; for (const p of [0, 1]) { g.strokeStyle = p ? '#FFFFFF' : INK; const w = p ? 15 : 31; line(g, w, [40, 130], [120, 86, 170, 90]); line(g, w, [230, 88], [280, 84, 330, 50]); line(g, w, [60, 230], [150, 222, 200, 236]); line(g, w, [262, 240], [320, 240, 380, 228]); line(g, w, [40, 320], [110, 350, 150, 384]); line(g, w, [200, 398], [250, 410, 300, 440]); } for (const [x, y, r] of [[110, 180, 10], [190, 160, 8], [120, 290, 9], [230, 310, 10], [300, 170, 8]]) E(g, x, y, r, r, 0, '#DDF3FF', 6); }), 0, 230, 420 / HK, -40 / HK, 0.02); head.add(fx);
  const lid = pmk(HK, 110, 90, mk(110, 90, (g) => { E(g, 55, 42, 40, 36, 0, col, 0); line(g, 10, [16, 48], [55, 70, 94, 48]); }), 55, 42, 158 / HK, 152 / HK, 0.016); head.add(lid);
  root.visible = false; const F = [-0.16, 0.16], H = [0.5, -0.5];
  return { root, rock, head, faces, put(t, x, y, z, { s = 1, dir = 1, walk = 0, face = 'calm', rot = 0, leap = false, nod = 0, breathe = 1, shout = 0 } = {}) {
    const ph = t * walk * 6.3, mad = face === 'roar', pulse = 0.5 + 0.5 * Math.sin(t * 8.5), low = face === 'sad' || (weak && face === 'calm');
    root.visible = true; root.position.set(x, y, z); root.scale.set(s * dir, s, s); rock.rotation.z = rot + (mad && !leap && !walk ? -0.02 : 0); rock.position.y = walk ? 0.05 * Math.abs(Math.sin(ph)) : mad && !leap ? 0.09 : 0; rock.scale.y = 1 + (weak ? 0.012 : 0.022) * breathe * Math.sin(t * (mad ? 6 : 3.4));
    legs.forEach(({ hip, knee, front }, i) => { const [a, b] = front ? F : H, p = ph + [0, 3.14, 3.14, 0][i], cr = mad && !walk && !leap ? 0.13 : 0;
      if (leap) { hip.rotation.z = front ? [0, 1.35, 0, 1.05][i] : [-1.15, 0, -0.85, 0][i]; knee.rotation.z = front ? 0.25 : -0.35; }
      else { hip.rotation.z = a + (walk ? 0.45 * Math.sin(p) : front ? cr * 1.5 : cr); knee.rotation.z = b + (walk ? (front ? 1 : -1) * 0.5 * Math.max(0, Math.cos(p)) - 0.2 * Math.sin(p) : -(front ? cr * 1.5 : cr) * 1.7); } });
    for (const k in faces) faces[k].visible = k === face;
    jaw.visible = mad || face === 'pain'; jaw.rotation.z = mad ? 0.16 - 0.24 * pulse : 0.2 - 0.06 * pulse; fx.visible = shout > 0; if (shout) fx.scale.setScalar(shout * (0.86 + 0.16 * pulse));
    lid.visible = low && blinkAt(t, 0.12);
    head.position.set(0.86 + (mad ? 0.05 * pulse : 0), low ? 1.22 : mad ? 1.34 : 1.4, 0.05);
    head.rotation.z = nod - rot * 0.6 + (low ? -0.2 : 0) + 0.03 * Math.sin(t * 2) + (mad ? 0.07 * pulse + 0.012 * Math.sin(t * 41) : 0);
    tail.joints.forEach((j, i) => { j.rotation.z = weak ? (i ? 0.08 : -2.1) + 0.05 * Math.sin(t * 1.8 - i * 0.6) : (i ? [0, 0.1, -0.12, -0.26, -0.34, -0.36, 0.2, 0.4][i] : -3.5) + (mad ? 0.2 : 0.12) * Math.sin(t * (mad ? 6.5 : 3) - i * 0.75); });
  } };
}

// ---------------- crab ----------------  front view, canvas 320x240 = 0.8 x 0.6 units; feet on bottom edge
// A small river crab: round body, two claws, four pairs of legs, stalked eyes.
export function makeCrab() {
  const mat = mk(320, 240, (g, W, H) => {
    const bd = '#C84020', dark = '#8A2810', eye = '#F0E040', lw = 10;
    // body oval
    g.fillStyle = bd; g.lineWidth = lw; g.beginPath(); g.ellipse(160, 140, 90, 60, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    // body detail lines
    g.lineWidth = 5; g.strokeStyle = dark;
    g.beginPath(); g.moveTo(90, 115); g.quadraticCurveTo(160, 100, 230, 115); g.stroke();
    g.beginPath(); g.moveTo(100, 130); g.quadraticCurveTo(160, 118, 220, 130); g.stroke();
    g.strokeStyle = INK; g.lineWidth = lw;
    // claws (chelae) – left and right of body
    for (const m of [-1, 1]) {
      const cx = 160 + m * 100, cy = 110;
      // arm
      g.beginPath(); g.moveTo(160 + m * 86, 130); g.lineTo(cx, cy); g.lineWidth = lw; g.stroke();
      // claw fingers
      g.fillStyle = bd;
      g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + m * 32, cy - 28, cx + m * 50, cy - 10); g.lineWidth = lw * 0.8; g.stroke();
      g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + m * 24, cy + 20, cx + m * 46, cy + 14); g.stroke();
      g.lineWidth = lw;
    }
    // walking legs – 4 pairs shown as lines
    for (let i = 0; i < 4; i++) {
      for (const m of [-1, 1]) {
        const bx = 160 + m * (58 + i * 10), by = 155 + i * 6;
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + m * 30, by + 50); g.lineTo(bx + m * 24, by + 72); g.stroke();
      }
    }
    // eyes on stalks
    for (const m of [-1, 1]) {
      g.lineWidth = 7; g.beginPath(); g.moveTo(160 + m * 36, 82); g.lineTo(160 + m * 46, 54); g.stroke();
      g.fillStyle = eye; g.lineWidth = lw; g.beginPath(); g.arc(160 + m * 46, 48, 14, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(160 + m * 46, 48, 6, 0, Math.PI * 2); g.fill();
    }
  });
  const root = new THREE.Group();
  root.add(new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), mat));
  root.visible = false;
  return {
    root,
    put(t, x, y, z, { s = 1, dir = 1, scuttle = 0 } = {}) {
      root.visible = true;
      const bob = scuttle ? 0.025 * Math.abs(Math.sin(t * 8)) : 0.008 * Math.sin(t * 2.4);
      root.position.set(x + (scuttle ? 0.03 * Math.sin(t * 8) : 0), y + 0.3 * s + bob, z);
      root.scale.set(s * dir, s, s);
    },
  };
}
