// Ink beavers and mules (flat cut-outs that turn to the camera). Call set() AFTER camMove. y = floor under the paws.
// makeBeaver({ coat, old, lady }) -> B; B.set(x, y, z, { size, face, pose, expr, stick, run, tilt, lift, turn }, t). pose: 'sit' (front, upright) or 'side' (all fours). size 1 = sit 1 m tall.
import * as THREE from 'three';
import { scene, camera, d2r } from './engine.js';
import { INK, canvas2d, toTexture, part } from './puppets.js';
const sh = (h, k) => '#' + new THREE.Color(h).multiplyScalar(k).getHexString(), TEETH = '#FFA53A', TAU = Math.PI * 2;
export const COATS = ['#9C5A30', '#B06C38', '#8A4B2A', '#A9633A'];
const LADY = '#C98A50';
const pen = (g) => (w = 14, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const el = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); };

function tail(g, x, y, rot, s, st) {      // the paddle: flat, dark, criss-crossed; root at (x, y), pointing along +x of the rotated frame
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); const P = () => { g.beginPath(); g.moveTo(-10, -34); g.bezierCurveTo(70, -92, 250, -112, 312, -30); g.quadraticCurveTo(330, 0, 312, 30); g.bezierCurveTo(250, 112, 70, 92, -10, 34); g.closePath(); };
  P(); g.fillStyle = '#5E4A4E'; g.fill(); g.save(); g.clip(); g.beginPath(); for (let i = -4; i < 12; i++) { g.moveTo(i * 44, -120); g.lineTo(i * 44 + 160, 120); g.moveTo(i * 44, 120); g.lineTo(i * 44 + 160, -120); } g.lineWidth = 6; g.strokeStyle = '#7E686C'; g.stroke(); g.restore(); P(); st(15); g.restore();
}
// a front-on face centred at (0,0), head radius ~150
export function faceFront(g, col, expr, { old = 0, lady = 0, chew = 0 } = {}) {
  const st = pen(g), pale = old ? '#D8CDBE' : sh(col, 1.75); g.fillStyle = INK;
  el(g, 0, 58, 104, 78); g.fillStyle = pale; g.fill(); st(10);
  // teeth (behind the nose pad), mouth
  if (expr === 'awe') { el(g, 0, 108, 44, 40); g.fillStyle = '#7A2030'; g.fill(); st(11); g.fillStyle = TEETH; g.beginPath(); g.roundRect(-28, 66, 56, 44, 8); g.fill(); st(9); g.beginPath(); g.moveTo(0, 66); g.lineTo(0, 108); st(7); }
  else { const d = chew ? 14 : 0; g.fillStyle = TEETH; g.beginPath(); g.roundRect(-30, 62 + d, 60, 62, 9); g.fill(); st(10); g.beginPath(); g.moveTo(0, 64 + d); g.lineTo(0, 122 + d); st(7); g.beginPath(); if (expr === 'sad') { g.moveTo(-72, 92); g.quadraticCurveTo(-40, 62, 0, 68); g.quadraticCurveTo(40, 62, 72, 92); } else if (expr === 'flat') { g.moveTo(-64, 72); g.lineTo(64, 72); } else { g.moveTo(-76, 44); g.quadraticCurveTo(-50, 88, 0, 66); g.quadraticCurveTo(50, 88, 76, 44); } st(11); }
  g.beginPath(); g.moveTo(-44, 0); g.quadraticCurveTo(0, -24, 44, 0); g.quadraticCurveTo(40, 40, 0, 46); g.quadraticCurveTo(-40, 40, -44, 0); g.closePath(); g.fillStyle = '#2A2024'; g.fill(); st(8); el(g, -12, 4, 12, 6, -0.3); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill();
  for (const k of [-1, 1]) for (const a of [-0.16, 0.1]) { g.beginPath(); g.moveTo(k * 88, 52 + a * 90); g.lineTo(k * 178, 46 + a * 240); st(6); }
  for (const k of [-1, 1]) { const ex = k * 62, ey = -44; g.fillStyle = INK;
    if (expr === 'happy') { g.beginPath(); g.arc(ex, ey + 14, 28, Math.PI * 1.1, Math.PI * 1.9); st(14); }
    else if (expr === 'blink') { g.beginPath(); g.moveTo(ex - 28, ey + 4); g.quadraticCurveTo(ex, ey + 14, ex + 28, ey + 4); st(13); }
    else { const R = expr === 'awe' ? 42 : 34; el(g, ex, ey, R, R); g.fillStyle = '#FFFFFF'; g.fill(); st(11); g.fillStyle = INK; const look = expr === 'side' ? 14 : 0; g.beginPath(); g.arc(ex + look, ey + (expr === 'flat' || expr === 'smug' ? 6 : 2), expr === 'awe' ? 13 : 18, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(ex + look - 6, ey - 4, 5, 0, 7); g.fill();
      if (expr === 'smug' || expr === 'flat') { g.fillStyle = col; g.beginPath(); g.arc(ex, ey, R + 2, Math.PI * 1.0, Math.PI * 2.0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(ex - R - 6, ey + 1); g.lineTo(ex + R + 6, ey + 1); st(13); }
      if (expr === 'sad') { g.beginPath(); g.moveTo(ex - k * 34, ey - 50); g.lineTo(ex + k * 26, ey - 34); st(12); } }
    if (lady && expr !== 'happy') for (const a of [0.2, 0.55, 0.9]) { const q = k > 0 ? -a : Math.PI + a, r0 = 36, r1 = 60; g.beginPath(); g.moveTo(ex + Math.cos(q) * r0, ey + Math.sin(q) * r0); g.lineTo(ex + Math.cos(q) * r1, ey + Math.sin(q) * r1); st(9); }
    if (old) { g.save(); g.translate(ex, ey - 56); g.rotate(k * (expr === 'flat' ? 0.05 : 0.22)); g.beginPath(); g.ellipse(0, 0, 44, 17, 0, 0, 7); g.fillStyle = '#F4EFE4'; g.fill(); st(9); g.restore(); } }
}
function flower(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); const st = pen(g); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; el(g, Math.cos(a) * 26, Math.sin(a) * 26, 22, 22); g.fillStyle = '#FF7FA6'; g.fill(); st(9); } el(g, 0, 0, 17, 17); g.fillStyle = '#FFD84A'; g.fill(); st(8); g.restore(); }

// front, sitting up. canvas 900 x 1000, seat at y 965, head centre (450, 300)
function drawSit(g, col, expr, o) {
  g.lineCap = g.lineJoin = 'round'; const st = pen(g), belly = o.old ? '#CDBBA4' : sh(col, 1.55);
  tail(g, 640, 880, -0.42, 0.84, st);
  for (const k of [-1, 1]) { el(g, 450 + k * 128, 938, 92, 34, k * 0.08); g.fillStyle = '#4A3A40'; g.fill(); st(13); }
  const B = () => { g.beginPath(); g.moveTo(330, 430); g.bezierCurveTo(190, 560, 170, 930, 330, 946); g.lineTo(570, 946); g.bezierCurveTo(730, 930, 710, 560, 570, 430); g.closePath(); };
  B(); g.fillStyle = col; g.fill(); g.save(); g.clip(); el(g, 450, 760, 138, 200); g.fillStyle = belly; g.fill(); g.restore(); B(); st(16);
  for (const k of [-1, 1]) { el(g, 450 + k * 138, 172, 42, 44); g.fillStyle = col; g.fill(); st(14); el(g, 450 + k * 138, 178, 20, 22); g.fillStyle = sh(col, 0.6); g.fill(); }
  const H = () => { g.beginPath(); g.moveTo(450, 122); g.bezierCurveTo(620, 122, 664, 260, 652, 350); g.bezierCurveTo(640, 480, 540, 506, 450, 506); g.bezierCurveTo(360, 506, 260, 480, 248, 350); g.bezierCurveTo(236, 260, 280, 122, 450, 122); g.closePath(); };
  H(); g.fillStyle = col; g.fill(); g.save(); g.clip(); el(g, 400, 160, 120, 26, -0.1); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fill(); g.restore(); H(); st(16);
  g.save(); g.translate(450, 318); faceFront(g, col, expr, o); g.restore(); if (o.lady) flower(g, 590, 150, 1.15);
  // arms and paws (o.arms: 'chest' | 'up' | 'stick')
  for (const k of [-1, 1]) { const up = o.arms === 'up', x0 = 450 + k * 152, y0 = 575, x1 = 450 + k * (up ? 300 : o.arms === 'stick' ? 110 : 62), y1 = up ? 420 : 660; const P = () => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(450 + k * (up ? 285 : 190), up ? 590 : 700, x1, y1); }; P(); st(66); P(); st(36, sh(col, 0.86)); el(g, x1, y1, 32, 28); g.fillStyle = '#4A3A40'; g.fill(); st(11); }
  if (o.arms === 'stick') { const S = () => { g.beginPath(); g.moveTo(150, 700); g.quadraticCurveTo(450, 620, 760, 668); }; S(); st(52); S(); st(28, '#C9935A'); for (const [x, y, r] of [[170, 676, -0.9], [250, 660, -1.4], [720, 636, -0.7]]) { el(g, x, y - 26, 16, 38, r + 0.9); g.fillStyle = '#7CC24A'; g.fill(); st(9); } for (const k of [-1, 1]) { el(g, 450 + k * 110, 660, 30, 28); g.fillStyle = '#4A3A40'; g.fill(); st(10); } }
}
// side, on all fours. canvas 1300 x 700, feet at y 660, nose at x 1150, facing +x
function drawSide(g, col, expr, o, pose) {
  g.lineCap = g.lineJoin = 'round'; const st = pen(g); tail(g, 330, 520, Math.PI + [0.12, -0.12, 0.02][pose], 0.92, st);
  const L = [[[470, 570], [440, 646]], [[560, 580], [610, 646]], [[860, 570], [830, 646]], [[930, 560], [990, 646]]].map(([a, [x, y]], i) => [a, [x + (pose === 0 ? 1 : pose === 1 ? -1 : 0) * (i % 2 ? -46 : 46), y]]);
  for (const [[a, b], [c, d]] of L) { const p = () => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(c + 44, d + 2); }; p(); st(54); p(); st(26, '#4A3A40'); }
  const P = () => { g.beginPath(); g.moveTo(1150, 410); g.bezierCurveTo(1120, 300, 1040, 236, 930, 250); g.bezierCurveTo(800, 170, 470, 160, 350, 380); g.bezierCurveTo(290, 500, 330, 610, 460, 612); g.lineTo(900, 606); g.bezierCurveTo(980, 600, 1010, 560, 1030, 520); g.bezierCurveTo(1100, 520, 1160, 480, 1150, 410); g.closePath(); };
  P(); g.fillStyle = col; g.fill(); g.save(); g.clip(); el(g, 700, 640, 300, 74); g.fillStyle = sh(col, 1.5); g.fill(); el(g, 640, 232, 170, 28, -0.08); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fill(); el(g, 470, 500, 112, 104); g.fillStyle = sh(col, 0.84); g.fill(); el(g, 1120, 470, 96, 62); g.fillStyle = o.old ? '#D8CDBE' : sh(col, 1.6); g.fill(); g.restore(); P(); st(17);
  g.fillStyle = TEETH; g.beginPath(); g.roundRect(1078, 500, 44, 54, 8); g.fill(); st(10); g.beginPath(); g.moveTo(1040, 500); g.quadraticCurveTo(1090, 520, 1136, 478); st(12);
  el(g, 1146, 398, 34, 28); g.fillStyle = '#2A2024'; g.fill(); st(9); el(g, 900, 262, 42, 44); g.fillStyle = col; g.fill(); st(14); el(g, 904, 268, 20, 22); g.fillStyle = sh(col, 0.6); g.fill();
  const ex = 1018, ey = 350; if (expr === 'happy') { g.beginPath(); g.arc(ex, ey + 14, 32, Math.PI * 1.1, Math.PI * 1.9); st(15); } else if (expr === 'blink') { g.beginPath(); g.moveTo(ex - 30, ey); g.lineTo(ex + 30, ey); st(14); }
  else { const R = expr === 'awe' ? 46 : 38; el(g, ex, ey, R, R); g.fillStyle = '#FFFFFF'; g.fill(); st(12); el(g, ex + 9, ey + 4, expr === 'awe' ? 13 : 20, expr === 'awe' ? 13 : 20); g.fillStyle = INK; g.fill(); if (expr === 'smug' || expr === 'flat') { g.fillStyle = col; g.beginPath(); g.arc(ex, ey, R + 2, Math.PI, TAU); g.closePath(); g.fill(); g.beginPath(); g.moveTo(ex - R - 6, ey); g.lineTo(ex + R + 6, ey); st(13); } }
  if (o.lady) { flower(g, 960, 214, 1.05); if (expr !== 'happy') for (const a of [0.3, 0.7]) { g.beginPath(); g.moveTo(ex + Math.cos(-a) * 42, ey + Math.sin(-a) * 42); g.lineTo(ex + Math.cos(-a) * 66, ey + Math.sin(-a) * 66); st(9); } }
  if (o.old) { g.save(); g.translate(ex + 4, ey - 62); g.rotate(-0.1); el(g, 0, 0, 48, 17); g.fillStyle = '#F4EFE4'; g.fill(); st(9); g.restore(); }
  for (const a of [-0.1, 0.16]) { g.beginPath(); g.moveTo(1076, 446); g.lineTo(980, 456 + a * 160); st(6); }
  if (o.arms === 'stick') { const S = () => { g.beginPath(); g.moveTo(960, 560); g.lineTo(1270, 486); }; S(); st(48); S(); st(26, '#C9935A'); el(g, 1240, 450, 16, 40, 0.5); g.fillStyle = '#7CC24A'; g.fill(); st(9); }
}
const memo = {}, T = (kind, col, expr, o, p = 0) => (memo[[kind, col, expr, o.old, o.lady, o.arms, o.chew, p]] ??= (() => { const [c, g] = kind === 'sit' ? canvas2d(900, 1000) : canvas2d(1300, 700); kind === 'sit' ? drawSit(g, col, expr, o) : drawSide(g, col, expr, o, p); return toTexture(c); })());
const ALL = [];
export function makeBeaver({ coat, old = 0, lady = 0, seed = 1 } = {}) {
  const col = coat || (lady ? LADY : old ? '#8E6A52' : COATS[seed % 4]), root = new THREE.Group(), flip = new THREE.Group(); scene.add(root); root.add(flip); root.visible = false;
  const S = part(T('sit', col, 'flat', { old, lady, arms: 'chest', chew: 0 }), 0.9, 1.0, 0), D = part(T('side', col, 'flat', { old, lady, arms: 'chest', chew: 0 }, 2), 1.3, 0.7, 0); S.position.y = 0.465; D.position.set(-0.03, 0.31, 0); flip.add(S, D); ALL.push(S, D);
  return { root, set(x, y, z, { size = 0.6, face = 1, pose = 'sit', expr = 'happy', arms = 'chest', run = 0, chew = 0, tilt = 0, turn = null, blink = true } = {}, t = 0) {
    root.visible = true; root.position.set(x, y, z); root.scale.setScalar(Math.max(0.001, size)); root.rotation.set(0, turn ?? Math.atan2(camera.position.x - x, camera.position.z - z), 0); flip.scale.x = face;
    const shut = blink && expr !== 'happy' && ((t * 0.31 + seed * 0.37) % 1) < 0.04, e = shut ? 'blink' : expr, o = { old, lady, arms, chew: chew ? Math.floor(t * 9) % 2 : 0 }, sit = pose === 'sit', ph = t * (run || 1) + seed * 0.31;
    S.visible = sit; D.visible = !sit; if (sit) S.material.map = T('sit', col, e, o); else D.material.map = T('side', col, e, o, run ? Math.floor(ph * 2) % 2 : 2);
    flip.position.y = run && !sit ? 0.05 * Math.abs(Math.sin(ph * Math.PI)) : 0; flip.rotation.z = d2r(tilt + (run && !sit ? 3 * Math.sin(ph * TAU) : 1.1 * Math.sin(t * 3.1 + seed)));
  } };
}
// what shows in a crate's round hole: dark inside, a beaver's face filling it
export const peekTex = (expr, { old = 0, lady = 0, coat = 0 } = {}) => (memo['peek' + [expr, old, lady, coat]] ??= (() => { const [c, g] = canvas2d(420, 420); g.lineCap = g.lineJoin = 'round'; const col = lady ? LADY : old ? '#8E6A52' : COATS[coat % 4];
  el(g, 210, 210, 192, 192); g.fillStyle = '#3A2320'; g.fill(); if (expr !== 'none') { g.save(); g.clip(); el(g, 210, 226, 176, 168); g.fillStyle = col; g.fill(); g.translate(210, 226); g.scale(0.98, 0.98); faceFront(g, col, expr, { old, lady }); g.restore(); } el(g, 210, 210, 194, 194); pen(g)(22, '#5A3420'); el(g, 210, 210, 204, 204); pen(g)(9); return toTexture(c); })());

// ---------- the mule: side view, canvas 1500 x 1250, hooves at y 1200, facing +x ----------
function drawMule(g, col, expr, load, pose) {
  g.lineCap = g.lineJoin = 'round'; const st = pen(g), dk = sh(col, 0.62), kick = pose === 3;
  const leg = (x, y, x1, y1, x2, y2, far) => { const p = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.lineTo(x2, y2); }; p(); st(96); p(); st(64, far ? sh(col, 0.8) : col); g.beginPath(); g.roundRect(x2 - 44, y2 - 26, 92, 52, 12); g.fillStyle = '#3A2E34'; g.fill(); st(12); };
  const a = [36, -36, 0, 0][pose];
  g.save(); if (kick) { g.translate(800, 1180); g.rotate(0.3); g.scale(0.82, 0.82); g.translate(-1000, -1180); }
  if (kick) { leg(430, 720, 210, 700, 30, 610, 1); leg(400, 760, 200, 800, 20, 760, 0); } else { leg(420, 760, 400 - a, 960, 420 - 2 * a, 1170, 1); leg(500, 780, 500 + a, 970, 500 + 2 * a, 1172, 0); }
  leg(960, 760, 960 + a, 960, 950 + 2 * a, 1170, 1); leg(1030, 760, 1030 - a, 960, 1040 - 2 * a, 1172, 0);
  const tl = () => { g.beginPath(); g.moveTo(330, 560); g.bezierCurveTo(220, 580, 200, 720, kick ? 120 : 220, kick ? 520 : 850); }; tl(); st(44); tl(); st(20, dk);
  const B = () => { g.beginPath(); g.moveTo(340, 520); g.bezierCurveTo(480, 440, 760, 500, 940, 470); g.bezierCurveTo(1010, 420, 1060, 330, 1110, 250); g.lineTo(1290, 330); g.bezierCurveTo(1250, 480, 1160, 600, 1110, 700); g.bezierCurveTo(1060, 830, 940, 850, 780, 830); g.bezierCurveTo(600, 860, 430, 880, 360, 780); g.bezierCurveTo(310, 700, 300, 590, 340, 520); g.closePath(); };
  B(); g.fillStyle = col; g.fill(); g.save(); g.clip(); el(g, 700, 900, 360, 90); g.fillStyle = sh(col, 1.3); g.fill(); g.restore(); B(); st(18);
  // head
  g.save(); g.translate(1190, 270); g.rotate(expr === 'wild' ? -0.32 : 0.1);
  for (const [x, r] of [[-54, -0.34], [26, 0.1]]) { g.save(); g.translate(x, -70); g.rotate(expr === 'cross' ? r - 1.0 : r); el(g, 0, -88, 36, 98); g.fillStyle = col; g.fill(); st(16); el(g, 4, -82, 15, 66); g.fillStyle = '#F0B8A0'; g.fill(); g.restore(); }
  const H = () => { g.beginPath(); g.moveTo(-96, -60); g.bezierCurveTo(-40, -130, 80, -110, 110, -30); g.lineTo(196, 130); g.bezierCurveTo(230, 210, 170, 260, 110, 244); g.bezierCurveTo(20, 220, -60, 130, -96, 60); g.closePath(); }; H(); g.fillStyle = col; g.fill(); g.save(); g.clip(); el(g, 170, 210, 110, 84, 0.5); g.fillStyle = '#EBD9C4'; g.fill(); g.restore(); H(); st(17);
  el(g, 176, 160, 12, 18, 0.5); g.fillStyle = INK; g.fill(); const ex = 50, ey = 4;
  if (expr === 'wild') { g.beginPath(); g.moveTo(70, 214); g.quadraticCurveTo(130, 190, 206, 214); g.quadraticCurveTo(170, 300, 90, 262); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill(); st(12); for (const k of [110, 145, 176]) { g.beginPath(); g.moveTo(k, 204); g.lineTo(k - 4, 264); st(8); } } else { g.beginPath(); g.moveTo(112, 210); g.quadraticCurveTo(150, expr === 'cross' ? 180 : 232, 204, 200); st(13); }
  el(g, ex, ey, expr === 'wild' ? 48 : 38, expr === 'wild' ? 48 : 38); g.fillStyle = '#FFFFFF'; g.fill(); st(12); el(g, ex + (expr === 'cross' ? -14 : 8), ey + 4, expr === 'wild' ? 13 : 19, expr === 'wild' ? 13 : 19); g.fillStyle = INK; g.fill();
  if (expr === 'cross' || expr === 'tired') { g.fillStyle = col; g.beginPath(); g.arc(ex, ey, 40, Math.PI, TAU); g.closePath(); g.fill(); g.beginPath(); g.moveTo(ex - 50, ey + (expr === 'cross' ? -16 : 0)); g.lineTo(ex + 50, ey + (expr === 'cross' ? 14 : 0)); st(15); }
  g.beginPath(); g.moveTo(-34, -92); g.quadraticCurveTo(-30, 40, 34, 172); st(18, '#A8322A'); g.beginPath(); g.moveTo(34, 172); g.quadraticCurveTo(100, 120, 172, 100); st(18, '#A8322A'); g.restore();
  g.fillStyle = dk; g.beginPath(); g.moveTo(930, 480); for (let i = 0; i <= 6; i++) { g.lineTo(930 + i * 28, 410 - i * 42 - 26); g.lineTo(944 + i * 28, 452 - i * 40); } g.closePath(); g.fill(); st(11);
  if (load) { g.beginPath(); g.roundRect(450, 420, 420, 60, 20); g.fillStyle = '#C5402E'; g.fill(); st(13); g.beginPath(); g.moveTo(660, 460); g.lineTo(660, 846); st(30, '#5A3A28');
    g.fillStyle = '#D9A35C'; g.beginPath(); g.roundRect(440, 480, 440, 270, 14); g.fill(); st(17); g.lineWidth = 8; for (const y of [565, 655]) { g.beginPath(); g.moveTo(448, y); g.lineTo(872, y); g.strokeStyle = '#A87236'; g.stroke(); } const p = peekTex(load, { coat: 1 }).image; for (const x of [462, 672]) g.drawImage(p, x, 516, 190, 190); }
  g.restore();
}
const MT = (col, expr, load, pose) => (memo['mule' + [col, expr, load, pose]] ??= (() => { const [c, g] = canvas2d(1500, 1250); drawMule(g, col, expr, load, pose); return toTexture(c); })());
export function makeMule({ col = '#8E7466', seed = 1 } = {}) {
  const root = new THREE.Group(), flip = new THREE.Group(), m = part(MT(col, 'tired', 'flat', 2), 2.4, 2.0, 0); m.position.y = 0.96; flip.add(m); root.add(flip); scene.add(root); root.visible = false; ALL.push(m);
  return { root, set(x, y, z, { size = 1, face = 1, walk = 0, expr = 'tired', load = 'flat', kick = 0, tilt = 0 } = {}, t = 0) { root.visible = true; root.position.set(x, y, z); root.scale.setScalar(size); root.rotation.set(0, Math.atan2(camera.position.x - x, camera.position.z - z) * 0.5, 0); { const K = kick ? 1.2 : 1; flip.scale.set(face * K, K, 1); } const ph = t * walk + seed * 0.29;
    m.material.map = MT(col, expr, load, kick ? 3 : walk ? Math.floor(ph * 2) % 2 : 2); flip.position.y = walk ? 0.05 * Math.abs(Math.sin(ph * Math.PI * 2)) : 0; flip.rotation.z = d2r(tilt + (walk ? 1.6 * Math.sin(ph * TAU) : 0.7 * Math.sin(t * 2.4 + seed))); } };
}
// ---------- a trout and a duck ----------
const cutter = (key, w, h, W, H, draw) => () => { const m = part((memo[key] ??= (() => { const [c, g] = canvas2d(w, h); g.lineCap = g.lineJoin = 'round'; draw(g, pen(g)); return toTexture(c); })()), W, H, 0), root = new THREE.Group(); root.add(m); scene.add(root); root.visible = false; ALL.push(m); return { root, m, set(x, y, z, rot = 0, face = 1, s = 1) { root.visible = true; root.position.set(x, y, z); root.scale.set(face * s, s, s); m.rotation.z = rot; } }; };
export const makeFish = cutter('fish', 700, 360, 0.7, 0.36, (g, st) => { g.beginPath(); g.moveTo(150, 180); g.lineTo(30, 70); g.quadraticCurveTo(70, 180, 30, 290); g.closePath(); g.fillStyle = '#E88A5A'; g.fill(); st(15); el(g, 390, 180, 270, 108); g.fillStyle = '#6FB7A8'; g.fill(); g.save(); g.clip(); el(g, 390, 262, 270, 80); g.fillStyle = '#F6E3C0'; g.fill(); g.fillStyle = '#F07F6A'; g.fillRect(120, 168, 420, 28); g.fillStyle = '#2E5A5A'; for (const [x, y] of [[250, 120], [320, 100], [390, 128], [450, 104], [300, 145], [510, 130]]) { el(g, x, y, 10, 10); g.fill(); } g.restore(); el(g, 390, 180, 270, 108); st(16); el(g, 566, 150, 30, 30); g.fillStyle = '#FFF'; g.fill(); st(10); el(g, 574, 152, 13, 13); g.fillStyle = INK; g.fill(); g.beginPath(); g.moveTo(642, 214); g.quadraticCurveTo(610, 226, 590, 214); st(11); g.beginPath(); g.moveTo(350, 78); g.lineTo(420, 20); g.lineTo(470, 84); g.fillStyle = '#E88A5A'; g.fill(); st(13); });
export const makeDuck = cutter('duck', 800, 600, 0.8, 0.6, (g, st) => { const B = () => { g.beginPath(); g.moveTo(60, 330); g.quadraticCurveTo(180, 380, 260, 330); g.quadraticCurveTo(420, 290, 540, 370); g.quadraticCurveTo(620, 560, 400, 570); g.quadraticCurveTo(120, 580, 60, 330); g.closePath(); }; B(); g.fillStyle = '#B9A48C'; g.fill(); g.save(); g.clip(); el(g, 540, 450, 90, 120); g.fillStyle = '#8A4B2A'; g.fill(); g.restore(); B(); st(16); el(g, 330, 440, 130, 60, 0.1); g.fillStyle = '#8F8276'; g.fill(); st(13); g.beginPath(); g.moveTo(490, 400); g.quadraticCurveTo(470, 260, 500, 180); g.lineTo(630, 200); g.quadraticCurveTo(620, 320, 600, 430); g.closePath(); g.fillStyle = '#1F8A5C'; g.fill(); st(15); g.beginPath(); g.moveTo(484, 340); g.lineTo(612, 350); st(22, '#FFFFFF'); el(g, 565, 150, 88, 80); g.fillStyle = '#1F8A5C'; g.fill(); st(15); g.beginPath(); g.moveTo(640, 130); g.quadraticCurveTo(720, 140, 762, 176); g.quadraticCurveTo(700, 200, 640, 186); g.closePath(); g.fillStyle = '#FFB22E'; g.fill(); st(13); el(g, 590, 130, 24, 24); g.fillStyle = '#FFF'; g.fill(); st(9); el(g, 597, 132, 11, 11); g.fillStyle = INK; g.fill(); });
export const tintBeavers = (tint, gain = 1) => ALL.forEach((m) => m.material.color.set(tint).multiplyScalar(gain));
