// Rats, elephants and tigers: ink-outlined cut-outs that match the stickman cast. Shared by the Lịch Sử Diệu Kỳ films.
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
  if (expr === 'smug') { g.save(); g.beginPath(); g.ellipse(520, 158, 30, 33, 0, 0, 7); g.clip(); g.fillStyle = c; g.fillRect(480, 120, 80, 32); g.restore(); g.lineWidth = 8; g.beginPath(); g.moveTo(491, 151); g.lineTo(549, 153); g.stroke(); g.beginPath(); g.ellipse(520, 158, 27, 30, 0, Math.PI * 1.06, Math.PI * 1.94); g.stroke(); }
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
  for (const m of [-1, 1]) { const ex = 192 + m * 48; E(g, ex, 138, 29, expr === 'wow' ? 38 : 32, 0, '#FFFFFF', 8); E(g, ex, 142, expr === 'wow' ? 8 : 12, expr === 'wow' ? 9 : 14, 0, INK, 0); if (expr === 'smug') { g.save(); g.beginPath(); g.ellipse(ex, 138, 32, 35, 0, 0, 7); g.clip(); g.fillStyle = c; g.fillRect(ex - 40, 98, 80, 34); g.restore(); g.lineWidth = 9; g.beginPath(); g.moveTo(ex - 32, 132); g.lineTo(ex + 32, 132); g.stroke(); } }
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
const pm = (w, h, mat, px, py, x, y, z) => { const geo = new THREE.PlaneGeometry(w / 256, h / 256).translate((w / 2 - px) / 256, (py - h / 2) / 256, 0), m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; return m; };
export function makeElephant({ tusks = true, dress = true, col = '#8E94A6' } = {}) {
  const root = new THREE.Group(), rock = new THREE.Group(); root.add(rock); const L = 11, dk = shade(col, 0.72);
  const legM = (c) => mk(180, 380, (g) => { P(g, [[30, 20], [22, 340], [24, 366, 90, 366], [156, 366, 158, 340], [150, 20]], c, L); for (const x of [58, 92, 126]) E(g, x, 352, 15, 13, 0, '#F1E6D2', 6); g.lineWidth = 6; for (const y of [150, 250]) { g.beginPath(); g.moveTo(40, y); g.quadraticCurveTo(80, y + 14, 110, y); g.stroke(); } });
  const near = legM(col), far = legM(dk), legs = [];
  for (const [x, m, z] of [[-0.62, far, -0.06], [0.72, far, -0.06], [-0.92, near, 0.03], [0.44, near, 0.03]]) { const l = pm(180, 380, m, 90, 40, x, 1.32, z); rock.add(l); legs.push(l); }
  const tailP = pm(120, 300, mk(120, 300, (g) => { g.lineWidth = 26; g.beginPath(); g.moveTo(96, 14); g.quadraticCurveTo(30, 100, 44, 210); g.stroke(); g.strokeStyle = col; g.lineWidth = 9; g.stroke(); g.strokeStyle = INK; E(g, 44, 246, 18, 40, 0, '#2A2430', 6); }), 96, 14, -1.3, 2.35, -0.02); rock.add(tailP);
  rock.add(pm(900, 700, mk(900, 700, (g) => {
    P(g, [[70, 340], [80, 90, 400, 60], [700, 40, 810, 190], [860, 400, 760, 520], [640, 640, 420, 636], [120, 640, 70, 340]], col, L);
    g.fillStyle = shade(col, 1.14); g.globalAlpha = 0.7; g.beginPath(); g.ellipse(380, 170, 250, 70, -0.06, 0, 7); g.fill(); g.globalAlpha = 1;
    g.lineWidth = 6; g.strokeStyle = dk; for (const [x, y] of [[160, 380], [220, 470], [610, 450], [690, 340], [520, 540], [140, 270]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y + 16, x + 62, y); g.stroke(); } g.strokeStyle = INK;
    if (dress) { P(g, [[270, 74], [420, 44, 600, 66], [640, 260, 620, 430], [440, 470, 256, 430], [236, 250, 270, 74]], '#C8322E', L); P(g, [[292, 104], [420, 80, 578, 96], [608, 260, 592, 392], [440, 426, 284, 396], [266, 250, 292, 104]], '#F3B52A', 7); P(g, [[322, 136], [430, 116, 552, 128], [576, 250, 562, 358], [440, 384, 312, 362], [298, 250, 322, 136]], '#C8322E', 7);
      E(g, 436, 248, 66, 66, 0, '#F3B52A', 8); E(g, 436, 248, 34, 34, 0, '#D7262E', 6); for (let x = 268; x <= 612; x += 43) { g.lineWidth = 8; g.beginPath(); g.moveTo(x, 436); g.lineTo(x, 470); g.stroke(); E(g, x, 482, 13, 15, 0, '#F3B52A', 6); } }
  }), 450, 700, 0, 0.72, 0));
  const head = new THREE.Group(); head.position.set(1.12, 2.5, 0.05); rock.add(head);
  const trunks = {}; const tr = (pts) => (g) => { for (const [ex, c] of [[L, INK], [0, col]]) { g.strokeStyle = c; for (let i = 0; i < 50; i++) { const f = (k) => { const a = 1 - k; return [0, 1].map((q) => a * a * a * pts[0][q] + 3 * a * a * k * pts[1][q] + 3 * a * k * k * pts[2][q] + k * k * k * pts[3][q]); }; g.lineWidth = 116 * (1 - i / 82) + ex * 2; g.beginPath(); g.moveTo(...f(i / 50)); g.lineTo(...f((i + 1) / 50)); g.stroke(); } }
    g.strokeStyle = dk; g.lineWidth = 6; };
  trunks.down = pm(420, 560, mk(420, 560, tr([[110, 90], [250, 170], [210, 380], [300, 480]])), 110, 90, 0.52, -0.12, 0.004); trunks.up = pm(560, 640, mk(560, 640, tr([[110, 540], [330, 640], [420, 330], [330, 90]])), 110, 540, 0.52, -0.12, 0.004); trunks.push = pm(620, 300, mk(620, 300, tr([[110, 110], [260, 230], [420, 210], [540, 150]])), 110, 110, 0.52, -0.12, 0.004);
  Object.values(trunks).forEach((m) => head.add(m));
  const faces = {}; for (const ex of ['calm', 'angry', 'happy']) { faces[ex] = pm(480, 480, mk(480, 480, (g) => {
    P(g, [[60, 220], [70, 60, 220, 46], [390, 40, 420, 200], [430, 330, 330, 372], [230, 440, 120, 372], [50, 320, 60, 220]], col, L);
    if (dress) { P(g, [[130, 72], [220, 34, 330, 74], [350, 130, 268, 196], [160, 140, 130, 72]], '#C8322E', 9); E(g, 244, 108, 24, 24, 0, '#F3B52A', 7); }
    E(g, 322, 206, 27, 30, 0, '#FFFFFF', 8); E(g, 330, 210, 12, 14, 0, INK, 0); g.lineWidth = 11; g.beginPath(); if (ex === 'angry') { g.moveTo(286, 168); g.lineTo(358, 188); } else { g.moveTo(290, 166); g.quadraticCurveTo(322, 146, 354, 166); } g.stroke();
    g.lineWidth = 9; g.beginPath(); if (ex === 'angry') { g.moveTo(232, 356); g.quadraticCurveTo(270, 326, 316, 346); } else { g.moveTo(226, 330); g.quadraticCurveTo(262, 372, 316, 350); } g.stroke();
  }), 200, 240, 0.18, 0.02, 0.002); head.add(faces[ex]); }
  if (tusks) head.add(pm(330, 200, mk(330, 200, (g) => P(g, [[20, 40], [150, 150, 312, 60], [180, 210, 14, 104]], '#FFF6E0', 9)), 20, 70, 0.44, -0.34, 0.008));
  const ear = pm(300, 360, mk(300, 360, (g) => { P(g, [[270, 60], [150, -10, 50, 70], [-10, 190, 60, 300], [120, 372, 180, 300], [270, 240, 270, 60]], shade(col, 0.88), L); P(g, [[236, 90], [150, 40, 86, 104], [40, 190, 92, 270], [150, 300, 176, 246], [240, 190, 236, 90]], '#D8A7A6', 0); }), 262, 110, 0.08, 0.16, 0.012); head.add(ear);
  root.visible = false;
  return { root, rock, head, legs, seat: [0.1, 2.95],
    put(t, x, y, z, { s = 1, dir = 1, walk = 0, trunk = 'down', face = 'calm', nod = 0, lean = 0 } = {}) {
      root.visible = true; root.position.set(x, y, z); root.scale.set(s * dir, s, s); rock.rotation.z = lean + (walk ? 0.012 * Math.sin(t * walk * 6.3) : 0); rock.position.y = walk ? 0.03 * Math.abs(Math.sin(t * walk * 6.3)) : 0;
      legs.forEach((l, i) => { l.rotation.z = walk ? 0.24 * Math.sin(t * walk * 6.3 + [0, 3.14, 3.14, 0][i]) : 0; });
      for (const k in trunks) { trunks[k].visible = k === trunk; trunks[k].rotation.z = 0.05 * Math.sin(t * 2.2); } for (const k in faces) faces[k].visible = k === face;
      head.rotation.z = nod + 0.02 * Math.sin(t * 1.7); ear.scale.x = 0.86 + 0.14 * Math.sin(t * 4); tailP.rotation.z = 0.16 * Math.sin(t * 3);
    } };
}

// ---------------- tiger ----------------  256 px = 1 m; faces +x
export function makeTiger({ weak = false } = {}) {
  const col = weak ? '#D9974E' : '#F08A24', cream = '#FFF0D2', root = new THREE.Group(), rock = new THREE.Group(); root.add(rock); const L = 10, legs = [];
  const legM = (c) => mk(130, 250, (g) => { P(g, [[28, 16], [30, 200], [16, 210, 18, 236], [112, 236], [112, 200, 98, 196], [102, 16]], c, L); P(g, [[20, 214], [60, 200, 110, 214], [112, 234], [18, 234]], cream, 6); g.lineWidth = 6; for (const x of [44, 66, 88]) { g.beginPath(); g.moveTo(x, 220); g.lineTo(x, 234); g.stroke(); } g.lineWidth = 10; for (const y of [70, 110, 150]) { g.beginPath(); g.moveTo(34, y); g.lineTo(66, y + 8); g.stroke(); } });
  const near = legM(col), far = legM(shade(col, 0.74));
  for (const [x, m, z] of [[-0.5, far, -0.05], [0.62, far, -0.05], [-0.72, near, 0.03], [0.4, near, 0.03]]) { const l = pm(130, 250, m, 65, 30, x, 0.84, z); rock.add(l); legs.push(l); }
  const tail = pm(300, 340, mk(300, 340, (g) => { g.beginPath(); g.moveTo(280, 300); g.bezierCurveTo(120, 330, 60, 220, 110, 130); g.quadraticCurveTo(140, 70, 90, 40); g.lineWidth = 58; g.stroke(); g.strokeStyle = col; g.lineWidth = 38; g.stroke(); g.strokeStyle = INK; g.save(); g.setLineDash([16, 34]); g.lineCap = 'butt'; g.lineWidth = 40; g.stroke(); g.restore(); }), 280, 300, -0.92, 1.1, -0.02); rock.add(tail);
  rock.add(pm(620, 330, mk(620, 330, (g) => {
    P(g, [[36, 170], [40, 50, 200, 52], [340, weak ? 92 : 60, 470, 34], [590, 40, 584, 170], [570, 280, 450, 286], [300, weak ? 200 : 290, 180, 276], [40, 270, 36, 170]], col, L);
    P(g, [[120, 262], [300, weak ? 184 : 252, 520, 248], [440, 290, 320, weak ? 226 : 284], [220, 284, 120, 262]], cream, 0);
    g.fillStyle = INK; for (const [x, y, h] of [[120, 62, 90], [180, 58, 104], [240, 66, 84], [300, 72, 78], [360, 62, 92], [420, 48, 108], [480, 42, 96]]) { g.beginPath(); g.moveTo(x - 13, y); g.quadraticCurveTo(x - 20, y + h * 0.5, x - 2, y + h); g.quadraticCurveTo(x + 10, y + h * 0.5, x + 13, y); g.closePath(); g.fill(); }
    if (weak) { g.lineWidth = 7; g.strokeStyle = shade(col, 0.66); for (const x of [270, 306, 342, 378]) { g.beginPath(); g.moveTo(x, 120); g.quadraticCurveTo(x + 22, 160, x + 4, 200); g.stroke(); } g.strokeStyle = INK; }
  }), 310, 330, 0, 0.66, 0));
  const head = new THREE.Group(); head.position.set(0.98, 1.42, 0.05); rock.add(head); const faces = {};
  for (const ex of ['roar', 'calm', 'sad', 'pain']) { faces[ex] = pm(448, 448, mk(448, 448, (g) => {
    for (const m of [-1, 1]) { E(g, 224 + m * 118, 92, 46, 48, 0, col, L); E(g, 224 + m * 116, 98, 23, 25, 0, INK, 0); }
    P(g, [[64, 210], [60, 70, 224, 62], [388, 70, 384, 210], [420, 300, 330, 352], [224, 410, 118, 352], [28, 300, 64, 210]], col, 12);
    for (const m of [-1, 1]) { P(g, [[224 + m * 160, 230], [224 + m * 180, 300, 224 + m * 104, 350], [224 + m * 90, 280, 224 + m * 160, 230]], cream, 0); g.fillStyle = INK; for (const y of [206, 250, 294]) { g.beginPath(); g.moveTo(224 + m * 164, y - 10); g.lineTo(224 + m * 112, y + 4); g.lineTo(224 + m * 168, y + 12); g.fill(); } }
    g.lineWidth = 15; g.beginPath(); g.moveTo(224, 76); g.lineTo(224, 128); for (const [y, w] of [[92, 38], [112, 28]]) { g.moveTo(224 - w, y); g.lineTo(224 + w, y); } g.stroke();       // 王-like brow stripes
    const open = ex === 'roar' || ex === 'pain';
    E(g, 224, open ? 300 : 286, 86, open ? 78 : 58, 0, cream, 8);
    if (open) { P(g, [[160, 290], [224, 268, 288, 290], [292, 372, 224, 374], [156, 372, 160, 290]], '#8A1E2A', 8); E(g, 224, 352, 34, 14, 0, '#F07A88', 0); g.fillStyle = '#FFFFFF'; const len = ex === 'roar' ? 46 : 15; for (const x of [180, 268]) P(g, ex === 'roar' ? [[x - 14, 286], [x, 286 + len], [x + 14, 286]] : [[x - 14, 286], [x - 10, 286 + len], [x - 2, 286 + len - 9], [x + 5, 286 + len + 3], [x + 14, 286]], '#FFFFFF', 6); }
    else { g.lineWidth = 9; g.beginPath(); g.moveTo(224, 276); g.lineTo(224, 300); if (ex === 'sad') { g.moveTo(178, 328); g.quadraticCurveTo(224, 292, 270, 328); } else { g.moveTo(178, 304); g.quadraticCurveTo(202, 326, 224, 300); g.quadraticCurveTo(246, 326, 270, 304); } g.stroke(); }
    P(g, [[192, 238], [224, 228, 256, 238], [224, 276]], '#E06A78', 8);
    for (const m of [-1, 1]) { const x = 224 + m * 68; E(g, x, 186, 34, 34, 0, ex === 'roar' ? '#FFE24A' : '#FFFFFF', 9); E(g, x + (ex === 'sad' ? 0 : 0), ex === 'sad' ? 196 : 188, 13, 15, 0, INK, 0); g.lineWidth = 14; g.beginPath(); if (ex === 'roar') { g.moveTo(x - m * 40, 164); g.lineTo(x + m * 38, 140); } else if (ex === 'calm') { g.moveTo(x - 32, 146); g.lineTo(x + 32, 146); } else { g.moveTo(x - m * 34, 136); g.lineTo(x + m * 38, 158); } g.stroke(); if (ex === 'sad') P(g, [[x + m * 26, 226], [x + m * 42, 250, x + m * 26, 258], [x + m * 10, 250, x + m * 26, 226]], '#7CC7F4', 5); }
    g.lineWidth = 5; for (const m of [-1, 1]) for (const a of [-12, 4, 20]) { g.beginPath(); g.moveTo(224 + m * 50, 290); g.lineTo(224 + m * 132, 286 + a); g.stroke(); }
  }), 224, 250, 0.04, 0.0, 0.004); faces[ex].scale.setScalar(0.62); head.add(faces[ex]); }
  root.visible = false;
  return { root, rock, head, faces, put(t, x, y, z, { s = 1, dir = 1, walk = 0, face = 'calm', rot = 0, leap = false, nod = 0, breathe = 1 } = {}) {
    root.visible = true; root.position.set(x, y, z); root.scale.set(s * dir, s, s); rock.rotation.z = rot; rock.position.y = walk ? 0.03 * Math.abs(Math.sin(t * walk * 6.3)) : 0; rock.scale.y = 1 + 0.015 * breathe * Math.sin(t * 4);
    legs.forEach((l, i) => { l.rotation.z = leap ? [-0.9, 1.1, -1.05, 1.25][i] : walk ? 0.42 * Math.sin(t * walk * 6.3 + [0, 3.14, 3.14, 0][i]) : 0; });
    for (const k in faces) { faces[k].visible = k === face; faces[k].scale.x = 0.62 * dir; } head.rotation.z = nod - rot * 0.6 + 0.03 * Math.sin(t * 2); tail.rotation.z = 0.18 * Math.sin(t * 3.2);
  } };
}
