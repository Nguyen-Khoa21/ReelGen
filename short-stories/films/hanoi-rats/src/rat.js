// Ink rats, side view. makeRat({ col, seed }) -> R; R.set(x, y, z, {...}, t). Call AFTER camMove (it turns to the camera).
// y = floor under the paws. About 0.62 m long and 0.36 m tall at size 1. face 1 looks to +x. tail 0 = a sticking plaster where the tail was.
import * as THREE from 'three';
import { scene, camera, d2r } from './engine.js';
import { INK, canvas2d, toTexture, part } from './puppets.js';
export const COATS = ['#9A8BA8', '#B08A6C', '#7F8FB0', '#C2A48C'];
const sh = (h, k) => '#' + new THREE.Color(h).multiplyScalar(k).getHexString(), PINK = '#F59AA8';
// canvas 1200 x 640: rump at x 380, nose at x 1090, paws at y 600
function draw(g, col, expr, tail, pose) {
  g.lineCap = g.lineJoin = 'round'; const st = (w = 15, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
  if (tail) { const u = [30, -26, 10, -12][pose], p = () => { g.beginPath(); g.moveTo(410, 470); g.bezierCurveTo(290, 520 + u, 250, 330 - u, 150, 380 + u); g.quadraticCurveTo(80, 415 + u, 44, 350 - u); }; p(); st(46); p(); st(23, PINK); }
  const run = pose < 2, L = run ? [[[470, 520], [pose ? 410 : 520, 590]], [[540, 530], [pose ? 590 : 470, 590]], [[800, 530], [pose ? 740 : 860, 590]], [[860, 520], [pose ? 920 : 800, 590]]] : [[[480, 540], [470, 592]], [[560, 540], [570, 592]], [[800, 540], [790, 592]], [[870, 530], [886, 592]]];
  for (const [[a, b], [c, d]] of L) { const p = () => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(c + 34, d + 4); }; p(); st(42); p(); st(18, PINK); }
  const P = () => { g.beginPath(); g.moveTo(1088, 420); g.bezierCurveTo(1040, 330, 960, 262, 850, 262); g.bezierCurveTo(700, 200, 480, 220, 410, 350); g.bezierCurveTo(360, 450, 400, 560, 500, 566); g.lineTo(880, 562); g.bezierCurveTo(980, 556, 1060, 500, 1088, 452); g.closePath(); };
  P(); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = sh(col, 1.45); g.beginPath(); g.ellipse(700, 585, 300, 76, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.26)'; g.beginPath(); g.ellipse(600, 268, 150, 30, -0.12, 0, 7); g.fill(); g.fillStyle = sh(col, 0.82); g.beginPath(); g.ellipse(490, 470, 105, 96, 0, 0, 7); g.fill(); g.restore(); P(); st(17);
  if (!tail) { g.save(); g.translate(402, 462); g.rotate(-0.25); g.fillStyle = '#FFF4DC'; for (const a of [0.7, -0.7]) { g.save(); g.rotate(a); g.beginPath(); g.roundRect(-62, -22, 124, 44, 20); g.fill(); st(10); g.restore(); } g.restore(); }
  g.beginPath(); g.ellipse(1088, 432, 32, 28, 0, 0, 7); g.fillStyle = '#F26E86'; g.fill(); st(11);
  for (const [x, y, k] of [[800, 240, 1], [880, 250, 0.86]].reverse()) { g.beginPath(); g.ellipse(x, y, 78 * k, 86 * k, -0.2, 0, 7); g.fillStyle = col; g.fill(); st(15); g.beginPath(); g.ellipse(x + 6, y + 8, 46 * k, 54 * k, -0.2, 0, 7); g.fillStyle = PINK; g.fill(); }
  for (const a of [-0.16, 0.04, 0.24]) { g.beginPath(); g.moveTo(1010, 466); g.lineTo(1010 - 120 * Math.cos(a), 474 + 130 * Math.sin(a) + 14); st(6); }
  const ex = 952, ey = 372; g.fillStyle = INK;
  if (expr === 'happy') { g.beginPath(); g.arc(ex, ey + 16, 34, Math.PI * 1.1, Math.PI * 1.9); st(15); g.beginPath(); g.arc(1010, 470, 36, 0.3, 2.4); st(12); }
  else if (expr === 'dead') { for (const k of [-1, 1]) { g.beginPath(); g.moveTo(ex - 28, ey - 28 * k); g.lineTo(ex + 28, ey + 28 * k); st(15); } g.beginPath(); g.ellipse(1010, 500, 20, 30, 0.2, 0, 7); g.fillStyle = '#E0505A'; g.fill(); st(9); }
  else if (expr === 'blink') { g.beginPath(); g.moveTo(ex - 32, ey); g.lineTo(ex + 32, ey); st(14); }
  else { const R = expr === 'awe' ? 48 : 40; g.beginPath(); g.arc(ex, ey, R, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); st(11); g.fillStyle = INK; g.beginPath(); g.arc(ex + 9, ey + 3, expr === 'awe' ? 13 : 21, 0, 7); g.fill(); if (expr === 'smug') { g.fillStyle = col; g.beginPath(); g.arc(ex, ey, R + 2, Math.PI * 1.02, Math.PI * 1.98); g.closePath(); g.fill(); g.beginPath(); g.moveTo(ex - R - 8, ey - 6); g.lineTo(ex + R + 8, ey - 2); st(13); g.beginPath(); g.arc(1000, 462, 34, 0.4, 2.2); st(11); } if (expr === 'awe') { g.beginPath(); g.ellipse(1022, 490, 17, 22, 0, 0, 7); g.fillStyle = '#7A2030'; g.fill(); st(10); } }
}
const memo = {}, T = (col, expr, tail, pose) => (memo[[col, expr, tail, pose]] ??= (() => { const [c, g] = canvas2d(1200, 640); draw(g, col, expr, tail, pose); return toTexture(c); })());
export const ratTex = (k = 0, expr = 'plain', tail = 1, pose = 2) => T(COATS[k % 4], expr, tail, pose);
const ALL = [], WW = 1.0, HH = 1.0 * 640 / 1200;
export function makeRat({ col, seed = 1 } = {}) {
  const c = col || COATS[seed % 4], root = new THREE.Group(), flip = new THREE.Group(), m = part(T(c, 'plain', 1, 2), WW, HH, 0); m.position.set(-0.02, HH / 2 - 0.028, 0); flip.add(m); root.add(flip); scene.add(root); root.visible = false;
  const R = { root, seed, set(x, y, z, { size = 1, face = 1, run = 0, tail = 1, expr = 'plain', hop = 0, tilt = 0, turn = null } = {}, t = 0) {
    root.visible = true; root.position.set(x, y, z); root.scale.setScalar(Math.max(0.001, size)); root.rotation.set(0, turn ?? Math.atan2(camera.position.x - x, camera.position.z - z), 0); flip.scale.x = face;
    const ph = t * (run || 1) + seed * 0.37, pose = run ? Math.floor(ph * 2) % 2 : 2 + Math.floor(ph * 2.6) % 2, shut = expr === 'plain' && ((t * 0.37 + seed * 0.31) % 1) < 0.035;
    m.material.map = T(c, shut ? 'blink' : expr, tail ? 1 : 0, pose); flip.position.y = run ? 0.03 * Math.abs(Math.sin(ph * Math.PI)) : hop * Math.abs(Math.sin(t * 9 + seed)); flip.rotation.z = d2r(tilt + (run ? 3 * Math.sin(ph * Math.PI * 2) : 1.2 * Math.sin(t * 4 + seed)));
  } };
  ALL.push(m); return R;
}
export const tintRats = (tint, gain = 1) => ALL.forEach((m) => m.material.color.set(tint).multiplyScalar(gain));
