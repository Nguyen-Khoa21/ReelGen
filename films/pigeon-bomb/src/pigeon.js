// Ink pigeons. makePigeon({ jacket, seed, scale }) → B; B.set(x, y, z, {...}, t) shows it. Call AFTER camMove (it turns to the camera).
// Hide between shots: put B.root in film.props. Tint: call tintPigeons(tint, gain) from onTint.
// B.size = 1.2 before B.set scales that one call only, so no shot leaks its scale into another.
// y = floor under the feet. ~0.43 m tall at scale 1. face 1 = looks to +x. peckTip(face, scale) = beak tip offset from the feet at peck 1.
import * as THREE from 'three';
import { scene, camera, d2r } from './engine.js';
import { INK, canvas2d, toTexture, part } from './puppets.js';
const PX = 2000, ALL = [], shade = (h, k) => '#' + new THREE.Color(h).multiplyScalar(k).getHexString();
const COATS = [['#9DB2D4', '#3C4A70', '#4FB88E', '#9A6BC8'], ['#F3F1EA', '#A9B6CC', '#F3F1EA', '#D9C6E4'], ['#D3A273', '#7A4A2E', '#B8643E', '#7E3E5E'], ['#7F93BC', '#2B3558', '#3FA6A0', '#7E58B8']];
const ink = (g, w = 15) => { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
function bodyTex([col, bar]) {
  const [c, g] = canvas2d(760, 560); g.beginPath(); g.moveTo(455, 110); g.bezierCurveTo(400, 180, 290, 215, 205, 262); g.lineTo(22, 322); g.lineTo(20, 372); g.lineTo(52, 384); g.lineTo(46, 414); g.lineTo(240, 408); g.bezierCurveTo(300, 490, 400, 505, 455, 498); g.bezierCurveTo(590, 478, 668, 370, 640, 250); g.bezierCurveTo(632, 200, 620, 160, 612, 118); g.closePath(); g.fillStyle = col; g.fill();
  g.save(); g.clip(); g.fillStyle = bar; g.fillRect(0, 300, 118, 130); g.fillStyle = shade(col, 0.8); g.beginPath(); g.ellipse(420, 510, 260, 70, -0.1, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.ellipse(420, 210, 170, 40, -0.35, 0, 7); g.fill(); g.restore(); g.beginPath(); g.moveTo(455, 110); g.bezierCurveTo(400, 180, 290, 215, 205, 262); g.lineTo(22, 322); g.lineTo(20, 372); g.lineTo(52, 384); g.lineTo(46, 414); g.lineTo(240, 408); g.bezierCurveTo(300, 490, 400, 505, 455, 498); g.bezierCurveTo(590, 478, 668, 370, 640, 250); g.bezierCurveTo(632, 200, 620, 160, 612, 118); ink(g); return toTexture(c);
}
function wingTex([col, bar]) {
  const [c, g] = canvas2d(460, 260); const P = () => { g.beginPath(); g.moveTo(410, 60); g.bezierCurveTo(330, 10, 190, 40, 100, 120); g.lineTo(16, 206); g.lineTo(86, 200); g.lineTo(70, 232); g.lineTo(150, 214); g.lineTo(150, 240); g.bezierCurveTo(290, 236, 420, 190, 430, 110); g.closePath(); }; P(); g.fillStyle = shade(col, 0.92); g.fill(); g.save(); g.clip(); g.strokeStyle = bar; g.lineWidth = 26; for (const x of [150, 225]) { g.beginPath(); g.moveTo(x + 40, 50); g.quadraticCurveTo(x - 10, 130, x + 20, 250); g.stroke(); } g.restore(); P(); ink(g, 13); return toTexture(c);
}
function jacketTex(col) {
  const [c, g] = canvas2d(760, 560), P = () => { g.beginPath(); g.moveTo(448, 100); g.bezierCurveTo(400, 170, 340, 190, 288, 212); g.quadraticCurveTo(318, 340, 306, 470); g.bezierCurveTo(360, 512, 420, 514, 458, 510); g.bezierCurveTo(600, 488, 682, 372, 652, 248); g.bezierCurveTo(644, 200, 632, 160, 622, 108); g.closePath(); }; P(); g.fillStyle = col; g.fill();
  g.save(); g.clip(); g.fillStyle = shade(col, 0.72); g.beginPath(); g.ellipse(440, 520, 230, 66, -0.1, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.ellipse(400, 240, 90, 60, -0.4, 0, 7); g.fill(); g.strokeStyle = shade(col, 0.6); g.lineWidth = 10; g.beginPath(); g.moveTo(560, 120); g.bezierCurveTo(588, 250, 580, 380, 470, 505); g.stroke(); g.setLineDash([16, 13]); g.strokeStyle = '#FFF3D0'; g.lineWidth = 6; g.beginPath(); g.moveTo(312, 214); g.quadraticCurveTo(342, 340, 330, 470); g.stroke(); g.setLineDash([]); g.restore(); P(); ink(g, 15);
  g.fillStyle = shade(col, 0.82); g.beginPath(); g.roundRect(384, 330, 92, 84, 14); g.fill(); ink(g, 9); g.beginPath(); g.moveTo(384, 354); g.lineTo(476, 354); ink(g, 8);
  for (const [x, y] of [[606, 212], [616, 292], [584, 374], [520, 444]]) { g.beginPath(); g.arc(x, y, 20, 0, 7); g.fillStyle = '#FFD24A'; g.fill(); ink(g, 9); g.fillStyle = INK; for (const o of [-6, 6]) { g.beginPath(); g.arc(x + o, y, 3.4, 0, 7); g.fill(); } }
  g.fillStyle = '#FFFBF0'; g.beginPath(); g.moveTo(436, 92); g.lineTo(636, 100); g.lineTo(612, 168); g.lineTo(556, 128); g.lineTo(500, 176); g.closePath(); g.fill(); ink(g, 12); return toTexture(c);
}
function headTex([col, , grn, pur], expr) {
  const [c, g] = canvas2d(480, 480), X = 220, Y = 180, P = () => { g.beginPath(); g.moveTo(66, 462); g.bezierCurveTo(100, 380, 104, 300, 112, 220); g.bezierCurveTo(96, 40, 344, 40, 330, 196); g.bezierCurveTo(326, 262, 286, 290, 290, 340); g.bezierCurveTo(296, 390, 290, 430, 276, 462); g.closePath(); };
  // beak
  const open = expr === 'confused' || expr === 'happy'; g.fillStyle = '#F2A03A'; if (open) { g.beginPath(); g.moveTo(312, 214); g.lineTo(384, 256); g.lineTo(306, 252); g.closePath(); g.fill(); ink(g, 12); } g.beginPath(); g.moveTo(316, 168); g.quadraticCurveTo(390, 176, 424, 216); g.quadraticCurveTo(370, 228, 312, 226); g.closePath(); g.fill(); ink(g, 13);
  P(); g.fillStyle = col; g.fill(); g.save(); g.clip(); const G = g.createLinearGradient(0, 270, 0, 462); G.addColorStop(0, col); G.addColorStop(0.2, grn); G.addColorStop(0.62, pur); G.addColorStop(1, col); g.fillStyle = G; g.fillRect(0, 262, 480, 220); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 9; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(100, 330 + i * 40); g.quadraticCurveTo(190, 362 + i * 40, 290, 326 + i * 40); g.stroke(); } g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(190, 96, 74, 26, -0.3, 0, 7); g.fill(); g.restore(); P(); ink(g, 15);
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(322, 172, 24, 17, 0.5, 0, 7); g.fill(); ink(g, 9);
  const ex = 246, ey = 156; if (expr === 'happy') { g.beginPath(); g.arc(ex, ey + 18, 38, Math.PI * 1.12, Math.PI * 1.88); ink(g, 15); g.fillStyle = 'rgba(242,110,120,0.75)'; g.beginPath(); g.ellipse(230, 222, 26, 14, 0, 0, 7); g.fill(); }
  else if (expr === 'blink') { g.beginPath(); g.arc(ex, ey - 14, 40, 0.25, Math.PI - 0.25); ink(g, 14); }
  else { const R = expr === 'confused' ? 56 : 47; g.fillStyle = '#FF9A3A'; g.beginPath(); g.arc(ex, ey, R + 6, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(ex, ey, R, 0, 7); g.fill(); ink(g, 12); const [px, py, pr] = expr === 'confused' ? [-12, -16, 14] : [14, 4, 23]; g.fillStyle = INK; g.beginPath(); g.arc(ex + px, ey + py, pr, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(ex + px + pr * 0.35, ey + py - pr * 0.4, pr * 0.34, 0, 7); g.fill();
    if (expr === 'proud') { g.fillStyle = col; g.beginPath(); g.arc(ex, ey, R + 1, Math.PI * 1.04, Math.PI * 1.96); g.closePath(); g.fill(); g.beginPath(); g.moveTo(ex - R - 6, ey - 8); g.lineTo(ex + R + 6, ey - 4); ink(g, 13); }
    if (expr === 'confused') { g.beginPath(); g.moveTo(ex - 62, ey - 58); g.quadraticCurveTo(ex - 10, ey - 98, ex + 52, ey - 78); ink(g, 13); } }
  return toTexture(c);
}
function legTex() { const [c, g] = canvas2d(180, 260); const L = () => { g.beginPath(); g.moveTo(80, 12); g.lineTo(80, 216); g.lineTo(152, 236); g.moveTo(80, 216); g.lineTo(110, 244); g.moveTo(80, 216); g.lineTo(34, 240); }; L(); ink(g, 40); L(); g.strokeStyle = '#F0654E'; g.lineWidth = 20; g.stroke(); return toTexture(c); }
const memo = {}, T = (k, f) => (memo[k] ??= f());
const LEAN = -14, HEAD = -30, PUSH = 0.05, HIP = [0, 0.1], NECK = [0.07, 0.262], TIP = [0.127, 0.092];
const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
export function peckTip(face = 1, s = 1) { const h = rot(TIP, d2r(HEAD)), b = rot([NECK[0] + PUSH + h[0] - HIP[0], NECK[1] + h[1] - HIP[1]], d2r(LEAN)); return [face * s * (b[0] + HIP[0]), s * (b[1] + HIP[1])]; }
export function makePigeon({ jacket = null, seed = 1, scale = 1 } = {}) {
  const k = seed % COATS.length, C = COATS[k], root = new THREE.Group(), flip = new THREE.Group(), lean = new THREE.Group(), head = new THREE.Group(), wing = new THREE.Group(); root.add(flip); flip.add(lean); root.scale.setScalar(scale);
  const leg = [-0.03, 0.03].map((x, i) => { const m = part(T('leg', legTex), 0.09, 0.13, -0.004 - i * 0.003); m.position.set(x + 0.004, 0.056, m.position.z); flip.add(m); return m; });
  const body = part(T('b' + k, () => bodyTex(C)), 0.38, 0.28, 0); body.position.set(-0.01 - HIP[0], 0.205 - HIP[1], 0); lean.position.set(...HIP, 0); lean.add(body);
  const coat = jacket ? part(T('j' + jacket, () => jacketTex(jacket)), 0.38, 0.28, 0.008) : null; if (coat) { coat.position.set(-0.01 - HIP[0], 0.205 - HIP[1], 0.008); lean.add(coat); }
  const w = part(T('w' + k, () => wingTex(C)), 0.23, 0.13, 0); w.position.set(-0.09, -0.03, 0); wing.add(w); lean.add(wing);
  const faces = {}; for (const e of ['plain', 'proud', 'confused', 'happy', 'blink']) { const m = part(T('h' + k + e, () => headTex(C, e)), 0.24, 0.24, 0); m.position.set((240 - 170) / PX, (400 - 240) / PX, 0); head.add(m); faces[e] = m; } lean.add(head);
  scene.add(root); root.visible = false; const v = new THREE.Vector3();
  const B = { root, scale, seed, size: null, set(x, y, z, { face = 1, peck = 0, tilt = 0, jacket: on = true, expr = 'plain', flap = 0, blink = true, walk = 0 } = {}, t = 0) {
    root.visible = true; root.scale.setScalar(B.size ?? scale); B.size = null; root.position.set(x, y, z); root.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z), 0); flip.scale.x = face;
    const bob = Math.sin(t * 3.1 + seed * 1.7), p = peck; lean.rotation.z = d2r(tilt + LEAN * p + bob * 0.8); lean.position.y = HIP[1] + 0.003 * bob;
    head.position.set(NECK[0] - HIP[0] + PUSH * p + 0.006 * Math.sin(t * 5 + seed), NECK[1] - HIP[1], coat && on ? 0.004 : 0.012); head.rotation.z = d2r(HEAD * p + 2.5 * Math.sin(t * 2.3 + seed * 2.1) * (1 - p) + (expr === 'confused' ? 16 * Math.sin(t * 5) : 0) + (expr === 'proud' ? 9 : 0));
    if (coat) coat.visible = on; wing.visible = !(coat && on) || flap > 0.01; wing.position.set(0.085 - HIP[0], 0.245 - HIP[1], 0.014); wing.rotation.z = -d2r(flap * (45 + 50 * Math.sin(t * 24 + seed)));
    leg.forEach((m, i) => { m.rotation.z = walk ? 0.5 * Math.sin(t * 14 + i * Math.PI) : 0; });
    const shut = blink && expr !== 'happy' && ((t * 0.37 + seed * 0.31) % 1) < 0.035; for (const e in faces) faces[e].visible = e === (shut ? 'blink' : expr);
  } };
  ALL.push(B); return B;
}
export const tintPigeons = (tint, gain = 1) => ALL.forEach((B) => B.root.traverse((o) => { if (o.isMesh) o.material.color.set(tint).multiplyScalar(gain); }));
