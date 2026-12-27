// Flat 2D ink stickmen (STYLE_GUIDE §2): canvas-drawn parts on unlit planes, scene-tinted, shadow-casting.
import * as THREE from 'three';
import { BODIES, HATS, PROPS } from './newart.js';

export const INK = '#141414';
const INK_M = 0.016;                       // outline width in metres (≈3.2% of a 0.5 m head)

export function canvas2d(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round';
  return [c, g];
}
export function toTexture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// Wobbly superellipse: n=2 ellipse, n>2 squarer capsule. taper widens the bottom.
export function blob(g, cx, cy, rx, ry, { seed = 1, amp = 0.012, n = 2, taper = 0 } = {}) {
  g.beginPath();
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const x = Math.sign(c) * Math.abs(c) ** (2 / n), y = Math.sign(s) * Math.abs(s) ** (2 / n);
    const k = 1 + amp * Math.sin(a * 3 + seed) + amp * 0.6 * Math.sin(a * 7 + seed * 2.3);
    const px = cx + x * rx * k * (1 + taper * y), py = cy + y * ry * k;
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.closePath();
}

// ---------- HEAD ----------
function headTexture(fill, seed) {
  const s = 512, [c, g] = canvas2d(s, s), lw = s * 0.032;
  blob(g, s / 2, s / 2, s / 2 - lw, (s / 2 - lw) * 0.92, { seed });
  g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  return toTexture(c);
}

// ---------- FACES (separate layer, swapped on cue words) ----------
const faceCache = new Map();
export function faceTexture(expr, { mustache = false, monocle = false, glasses = false } = {}) {
  const key = expr + (mustache ? '+' + mustache : '') + (monocle ? '+o' : '') + (glasses ? '+g' + glasses : '');
  if (faceCache.has(key)) return faceCache.get(key);
  const s = 512, [c, g] = canvas2d(s, s), ex = s * 0.15, ey = s * 0.45, cx = s / 2;
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = s * 0.026;
  const dot = (x, y = ey) => { g.beginPath(); g.arc(x, y, s * 0.036, 0, 7); g.fill(); };
  const arcEye = (x) => { g.beginPath(); g.arc(x, ey + s * 0.03, s * 0.055, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); };
  const lid = (x) => {                      // half-lidded: bottom half dot + flat lid
    g.beginPath(); g.arc(x, ey, s * 0.038, 0, Math.PI); g.fill();
    g.beginPath(); g.moveTo(x - s * 0.06, ey); g.lineTo(x + s * 0.06, ey); g.stroke();
  };
  const brow = (x, y, tilt) => { g.beginPath(); g.moveTo(x - s * 0.06, y + tilt); g.lineTo(x + s * 0.06, y - tilt); g.stroke(); };
  const flat = (w = 0.12, y = 0.7) => { g.beginPath(); g.moveTo(cx - s * w / 2, s * y); g.lineTo(cx + s * w / 2, s * y); g.stroke(); };
  const dMouth = (w, h, y, teeth) => {      // open D-mouth
    g.beginPath(); g.moveTo(cx - w / 2, y); g.lineTo(cx + w / 2, y);
    g.ellipse(cx, y, w / 2, h, 0, 0, Math.PI); g.closePath();
    g.fillStyle = teeth ? '#FFFFFF' : '#3A1214'; g.fill(); g.stroke();
    if (!teeth) { g.beginPath(); g.ellipse(cx + w * 0.08, y + h * 0.62, w * 0.22, h * 0.28, 0, 0, Math.PI * 2); g.fillStyle = '#E0505A'; g.fill(); }
    else { g.lineWidth = s * 0.014; g.beginPath(); g.moveTo(cx - w / 2 + 6, y + h * 0.38); g.lineTo(cx + w / 2 - 6, y + h * 0.38); g.stroke(); g.lineWidth = s * 0.026; }
    g.fillStyle = INK;
  };
  const smile = (w = 0.2, y = 0.66, d = 0.06) => { g.beginPath(); g.moveTo(cx - s * w / 2, s * y); g.quadraticCurveTo(cx, s * (y + d * 2), cx + s * w / 2, s * y); g.stroke(); };

  switch (expr) {
    case 'neutral': dot(cx - ex); dot(cx + ex); flat(); break;
    case 'blink': flat(0.09, 0.45); g.beginPath(); g.moveTo(cx + ex - s * 0.045, ey); g.lineTo(cx + ex + s * 0.045, ey); g.stroke();
      g.beginPath(); g.moveTo(cx - ex - s * 0.045, ey); g.lineTo(cx - ex + s * 0.045, ey); g.stroke(); flat(); break;
    case 'content': dot(cx - ex); dot(cx + ex); smile(0.16, 0.67, 0.04); break;
    case 'laugh': arcEye(cx - ex); arcEye(cx + ex); dMouth(s * 0.28, s * 0.17, s * 0.62, false);
      g.fillStyle = '#7FC4FF'; g.strokeStyle = INK; g.lineWidth = s * 0.012;   // tear drops
      for (const sx of [-1, 1]) { const x = cx + sx * s * 0.27, y = ey + s * 0.07;
        g.beginPath(); g.moveTo(x, y - s * 0.04); g.quadraticCurveTo(x + s * 0.03, y + s * 0.01, x, y + s * 0.025);
        g.quadraticCurveTo(x - s * 0.03, y + s * 0.01, x, y - s * 0.04); g.fill(); g.stroke(); }
      g.fillStyle = INK; g.lineWidth = s * 0.026; break;
    case 'smug': case 'smugTalk':
      lid(cx - ex); lid(cx + ex); brow(cx + ex, ey - s * 0.1, s * 0.025); brow(cx - ex, ey - s * 0.075, -s * 0.006);
      if (expr === 'smug') { g.beginPath(); g.moveTo(cx - s * 0.1, s * 0.7); g.quadraticCurveTo(cx + s * 0.03, s * 0.72, cx + s * 0.13, s * 0.65); g.stroke(); }
      else dMouth(s * 0.2, s * 0.1, s * 0.66, false);
      break;
    case 'stern': dot(cx - ex); dot(cx + ex); brow(cx - ex, ey - s * 0.1, -s * 0.03); brow(cx + ex, ey - s * 0.1, s * 0.03); flat(0.16, 0.72); break;
    case 'angry': case 'yell': dot(cx - ex); dot(cx + ex); brow(cx - ex, ey - s * 0.085, -s * 0.045); brow(cx + ex, ey - s * 0.085, s * 0.045);
      if (expr === 'yell') dMouth(s * 0.24, s * 0.15, s * 0.63, true); else { g.beginPath(); g.moveTo(cx - s * 0.09, s * 0.74); g.quadraticCurveTo(cx, s * 0.67, cx + s * 0.09, s * 0.74); g.stroke(); } break;
    case 'talk': dot(cx - ex); dot(cx + ex); dMouth(s * 0.17, s * 0.1, s * 0.65, false); break;
    case 'awe': for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * ex, ey, s * 0.062, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = s * 0.018; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(cx + sx * ex, ey - s * 0.01, s * 0.026, 0, 7); g.fill(); }
      g.lineWidth = s * 0.026; brow(cx - ex, ey - s * 0.13, s * 0.02); brow(cx + ex, ey - s * 0.13, -s * 0.02);
      g.beginPath(); g.ellipse(cx, s * 0.73, s * 0.045, s * 0.06, 0, 0, 7); g.fillStyle = '#3A1214'; g.fill(); g.stroke(); g.fillStyle = INK; break;
    case 'worried': dot(cx - ex); dot(cx + ex); brow(cx - ex, ey - s * 0.09, s * 0.02); brow(cx + ex, ey - s * 0.09, -s * 0.02);
      g.beginPath(); for (let i = 0; i <= 20; i++) { const x = cx - s * 0.09 + (i / 20) * s * 0.18, y = s * 0.7 + Math.sin(i * 0.9) * s * 0.012; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.fillStyle = '#7FC4FF'; g.lineWidth = s * 0.012; { const x = s * 0.82, y = s * 0.33;           // sweat drop
        g.beginPath(); g.moveTo(x, y - s * 0.05); g.quadraticCurveTo(x + s * 0.035, y + s * 0.01, x, y + s * 0.03); g.quadraticCurveTo(x - s * 0.035, y + s * 0.01, x, y - s * 0.05); g.fill(); g.stroke(); }
      g.fillStyle = INK; g.lineWidth = s * 0.026; break;
    case 'sick': case 'gag': {               // green about the gills; gag adds the tongue
      const grd = g.createRadialGradient(cx, s * 0.72, s * 0.05, cx, s * 0.72, s * 0.34); grd.addColorStop(0, 'rgba(120,170,40,0.85)'); grd.addColorStop(1, 'rgba(120,170,40,0)');
      g.fillStyle = grd; g.beginPath(); g.arc(cx, s * 0.6, s * 0.34, 0, 7); g.fill(); g.fillStyle = INK;
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * (ex + s * 0.05), ey - s * 0.05); g.lineTo(cx + sx * (ex - s * 0.04), ey); g.lineTo(cx + sx * (ex + s * 0.05), ey + s * 0.05); g.stroke(); }
      if (expr === 'gag') { dMouth(s * 0.22, s * 0.1, s * 0.63, false); g.fillStyle = '#E0505A'; g.beginPath(); g.roundRect(cx - s * 0.045, s * 0.68, s * 0.1, s * 0.15, s * 0.05); g.fill(); g.lineWidth = s * 0.018; g.stroke(); g.lineWidth = s * 0.026; g.fillStyle = INK; }
      else { g.beginPath(); for (let i = 0; i <= 24; i++) { const x = cx - s * 0.12 + (i / 24) * s * 0.24, y = s * 0.7 + Math.sin(i * 1.05) * s * 0.022; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      break; }
    case 'happy': arcEye(cx - ex); arcEye(cx + ex); dMouth(s * 0.26, s * 0.12, s * 0.63, true); break;
    case 'cool': {                            // sunglasses + grin
      g.fillStyle = '#18202C';
      for (const sx of [-1, 1]) { g.beginPath(); g.roundRect(cx + sx * ex - s * 0.085, ey - s * 0.055, s * 0.17, s * 0.11, s * 0.04); g.fill(); g.stroke(); }
      g.beginPath(); g.moveTo(cx - ex + s * 0.085, ey - s * 0.02); g.lineTo(cx + ex - s * 0.085, ey - s * 0.02); g.stroke();
      g.strokeStyle = '#FFFFFF'; g.lineWidth = s * 0.014;
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * ex - s * 0.05, ey - s * 0.02); g.lineTo(cx + sx * ex - s * 0.02, ey - s * 0.035); g.stroke(); }
      g.strokeStyle = INK; g.lineWidth = s * 0.026; g.fillStyle = INK;
      dMouth(s * 0.24, s * 0.1, s * 0.64, true); break;
    }
  }
  if (glasses) { g.strokeStyle = glasses === true ? '#3A2216' : glasses; g.lineWidth = s * 0.021; for (const x of [cx - ex, cx + ex]) { g.beginPath(); g.arc(x, ey, s * 0.105, 0, 7); g.save(); g.globalAlpha = 0.3; g.fillStyle = '#BFE6FF'; g.fill(); g.restore(); g.stroke(); } g.beginPath(); g.arc(cx, ey + s * 0.01, s * 0.05, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx + k * (ex + s * 0.105), ey - s * 0.01); g.lineTo(cx + k * s * 0.46, ey - s * 0.05); g.stroke(); } g.strokeStyle = INK; g.fillStyle = INK; }
  if (monocle) { g.strokeStyle = '#E0A93A'; g.lineWidth = s * 0.022; g.beginPath(); g.arc(cx + ex, ey, s * 0.088, 0, 7); g.stroke(); g.lineWidth = s * 0.01; g.beginPath(); g.moveTo(cx + ex + s * 0.08, ey + s * 0.04); g.quadraticCurveTo(cx + ex + s * 0.14, ey + s * 0.2, cx + ex + s * 0.1, s * 0.86); g.stroke(); g.strokeStyle = INK; }
  if (mustache === 'walrus') {              // Bazalgette's big drooping moustache
    g.fillStyle = '#4A2E20'; g.lineWidth = s * 0.014; g.beginPath(); g.moveTo(cx, s * 0.56);
    g.bezierCurveTo(cx - s * 0.12, s * 0.52, cx - s * 0.24, s * 0.6, cx - s * 0.25, s * 0.73); g.bezierCurveTo(cx - s * 0.18, s * 0.7, cx - s * 0.1, s * 0.69, cx, s * 0.635);
    g.bezierCurveTo(cx + s * 0.1, s * 0.69, cx + s * 0.18, s * 0.7, cx + s * 0.25, s * 0.73); g.bezierCurveTo(cx + s * 0.24, s * 0.6, cx + s * 0.12, s * 0.52, cx, s * 0.56); g.fill(); g.stroke(); g.fillStyle = INK;
  } else if (mustache) {                    // handlebar mustache, sits over the upper lip
    g.fillStyle = '#5A3A26'; g.lineWidth = s * 0.014;
    g.beginPath(); g.moveTo(cx, s * 0.585);
    g.bezierCurveTo(cx - s * 0.08, s * 0.54, cx - s * 0.2, s * 0.6, cx - s * 0.25, s * 0.55);
    g.bezierCurveTo(cx - s * 0.22, s * 0.65, cx - s * 0.1, s * 0.65, cx, s * 0.62);
    g.bezierCurveTo(cx + s * 0.1, s * 0.65, cx + s * 0.22, s * 0.65, cx + s * 0.25, s * 0.55);
    g.bezierCurveTo(cx + s * 0.2, s * 0.6, cx + s * 0.08, s * 0.54, cx, s * 0.585);
    g.fill(); g.stroke(); g.fillStyle = INK;
  }
  const t = toTexture(c); faceCache.set(key, t); return t;
}

const shade2 = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
// ---------- BODIES (costume = flat fill + ≤2 flat details) ----------
const BODY_W = 0.36, BODY_H = 0.7;
const SUITS = { bennett: ['#8A5630', '#2F6FC8', false], navy: ['#2B3F7A', '#D7262E', false], grey: ['#5A6072', '#E0A93A', false],
  plum: ['#6A3A66', '#3FA06A', false], chairman: ['#8E2F3A', '#1E1E2A', true], landman: ['#E0A93A', '#3FA06A', true] };
// Victorian frock coats: [coat, waistcoat, cravat, buttons]
const COATS = { tudor: ['#2467D1', '#F2C230', '#D7262E', '#F2C230'], sheriff: ['#6E4526', '#E9D3A0', '#2B3F7A', '#F2C230'], editor: ['#6A3A66', '#E0A93A', '#FBF8F1', '#E0A93A'], redcoat: ['#D7262E', '#FBF8F1', '#2A2C38', '#F2C230'], baz: ['#1F7F8C', '#F2C230', '#FBF8F1', '#F2C230'], snow: ['#8E2438', '#F1E4C6', '#FBF8F1', '#E0A93A'], coatBlack: ['#2E3040', '#B9C0D0', '#D7262E', '#8A90A0'],
  coatGrey: ['#6A7086', '#8E2F3A', '#FBF8F1', '#E0A93A'], coatPlum: ['#6A3A66', '#E0A93A', '#FBF8F1', '#E0A93A'], coatNavy: ['#2B3F7A', '#FBF8F1', '#D7262E', '#E0A93A'], coatBrown: ['#7A4E30', '#3FA06A', '#FBF8F1', '#E0A93A'] };
function bodyTexture(kind, seed) {
  const W = 256, H = 512, [c, g] = canvas2d(W, H), lw = INK_M * W / BODY_W;
  const shape = () => blob(g, W / 2, H / 2, W / 2 - lw, H / 2 - lw, { seed, n: 2.5, taper: 0.07, amp: 0.008 });
  shape(); g.save(); g.clip();
  const fillAll = (col) => { g.fillStyle = col; g.fillRect(0, 0, W, H); };
  const line = (x0, y0, x1, y1, w = lw * 0.7, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  if (BODIES[kind]) BODIES[kind]({ g, W, H, lw, fillAll, line }); else switch (kind) {
    case 'skinner': case 'skinnerOld': {      // tweed jacket, waistcoat, bow tie
      const [col, vest, bow] = kind === 'skinner' ? ['#A8632E', '#F2C230', '#D7262E'] : ['#2F7F8C', '#F1E4C6', '#D7262E'];
      fillAll(col); g.strokeStyle = shade2(col, 0.8); g.lineWidth = lw * 0.35; for (let i = -8; i < 20; i++) { g.beginPath(); g.moveTo(i * 26, 0); g.lineTo(i * 26 + 210, H); g.stroke(); g.beginPath(); g.moveTo(i * 26 + 60, 0); g.lineTo(i * 26 - 150, H); g.stroke(); }
      g.strokeStyle = INK; g.fillStyle = vest; g.beginPath(); g.moveTo(W * 0.2, 0); g.lineTo(W * 0.8, 0); g.lineTo(W * 0.5, H * 0.56); g.closePath(); g.fill(); g.lineWidth = lw * 0.7; g.stroke();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(W * 0.27, 0); g.lineTo(W * 0.73, 0); g.lineTo(W * 0.5, H * 0.27); g.closePath(); g.fill(); g.lineWidth = lw * 0.5; g.stroke();
      for (const y of [0.34, 0.42]) { g.fillStyle = INK; g.beginPath(); g.arc(W * 0.5, H * y, lw * 0.5, 0, 7); g.fill(); }
      line(W * 0.5, H * 0.56, W * 0.5, H, lw * 0.6);
      g.fillStyle = bow; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(W * 0.5, H * 0.085); g.lineTo(W * (0.5 + k * 0.23), H * 0.035); g.lineTo(W * (0.5 + k * 0.23), H * 0.135); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.stroke(); }
      g.beginPath(); g.arc(W * 0.5, H * 0.085, lw * 1.3, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.fillRect(W * 0.7, H * 0.36, W * 0.17, H * 0.03); g.strokeRect(W * 0.7, H * 0.36, W * 0.17, H * 0.03); break; }
    case 'labA': case 'labB': case 'labC': case 'labD': {   // white coat over shirt and tie
      const [sh, tie] = { labA: ['#8FC3F0', '#D7262E'], labB: ['#F2C230', '#2B3F7A'], labC: ['#F0A8B8', '#3FA06A'], labD: ['#A8DCC0', '#6A3A66'] }[kind];
      fillAll('#FBFBFF'); g.fillStyle = sh; g.beginPath(); g.moveTo(W * 0.22, 0); g.lineTo(W * 0.78, 0); g.lineTo(W * 0.5, H * 0.46); g.closePath(); g.fill(); g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.stroke();
      g.fillStyle = tie; g.beginPath(); g.moveTo(W * 0.42, 0); g.lineTo(W * 0.58, 0); g.lineTo(W * 0.56, H * 0.28); g.lineTo(W * 0.5, H * 0.36); g.lineTo(W * 0.44, H * 0.28); g.closePath(); g.fill(); g.lineWidth = lw * 0.5; g.stroke();
      line(W * 0.5, H * 0.46, W * 0.5, H, lw * 0.6); for (const y of [0.58, 0.72]) { g.beginPath(); g.arc(W * 0.42, H * y, lw * 0.6, 0, 7); g.fillStyle = INK; g.fill(); }
      g.lineWidth = lw * 0.5; g.strokeRect(W * 0.62, H * 0.4, W * 0.2, H * 0.1); g.fillStyle = tie; g.fillRect(W * 0.67, H * 0.35, W * 0.035, H * 0.09); g.fillStyle = '#2F6FC8'; g.fillRect(W * 0.74, H * 0.36, W * 0.035, H * 0.08); break; }
    case 'general': case 'soldier': {        // olive drab, belt, medals
      fillAll('#7C8A3E'); g.fillStyle = '#F1E4C6'; g.beginPath(); g.moveTo(W * 0.3, 0); g.lineTo(W * 0.7, 0); g.lineTo(W * 0.5, H * 0.22); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#4A3A22'; g.beginPath(); g.moveTo(W * 0.45, 0); g.lineTo(W * 0.55, 0); g.lineTo(W * 0.5, H * 0.18); g.closePath(); g.fill(); g.stroke(); line(W * 0.5, H * 0.22, W * 0.5, H, lw * 0.6);
      for (const y of [0.3, 0.4, 0.72]) { g.fillStyle = '#F2C230'; g.beginPath(); g.arc(W * 0.5, H * y, lw * 0.85, 0, 7); g.fill(); g.lineWidth = lw * 0.35; g.stroke(); }
      line(0, H * 0.56, W, H * 0.56, lw * 2.6, '#6E4526'); g.fillStyle = '#F2C230'; g.fillRect(W * 0.43, H * 0.53, W * 0.14, H * 0.06); g.lineWidth = lw * 0.4; g.strokeStyle = INK; g.strokeRect(W * 0.43, H * 0.53, W * 0.14, H * 0.06);
      if (kind === 'general') ['#D7262E', '#2F6FC8', '#F2C230', '#FFFFFF', '#3FA06A', '#D7262E'].forEach((c2, i) => { g.fillStyle = c2; const x = W * (0.61 + (i % 3) * 0.095), y = H * (0.25 + Math.floor(i / 3) * 0.045); g.fillRect(x, y, W * 0.09, H * 0.036); g.strokeRect(x, y, W * 0.09, H * 0.036); }); break; }
    case 'boss': {                           // flour company man: royal blue pinstripe, wheat pin
      fillAll('#2F5FC4'); g.strokeStyle = '#7FA4EE'; g.lineWidth = lw * 0.3; for (let x = 12; x < W; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(W * 0.22, 0); g.lineTo(W * 0.78, 0); g.lineTo(W * 0.5, H * 0.44); g.closePath(); g.fill(); g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#F2C230'; g.beginPath(); g.moveTo(W * 0.41, 0); g.lineTo(W * 0.59, 0); g.lineTo(W * 0.57, H * 0.27); g.lineTo(W * 0.5, H * 0.35); g.lineTo(W * 0.43, H * 0.27); g.closePath(); g.fill(); g.lineWidth = lw * 0.5; g.stroke(); line(W * 0.5, H * 0.44, W * 0.5, H, lw * 0.6);
      g.fillStyle = '#F2C230'; for (let i = 0; i < 3; i++) for (const k of [-1, 1]) { g.beginPath(); g.ellipse(W * 0.79 + k * 8, H * (0.3 + i * 0.028), 9, 5, k * 0.7, 0, 7); g.fill(); g.lineWidth = lw * 0.25; g.stroke(); } break; }
    case 'farmer':          // cream shirt, denim overalls with straps, red bandana
      fillAll('#F1E4C6');
      g.fillStyle = '#3D6DB8'; g.fillRect(0, H * 0.45, W, H); g.fillRect(W * 0.27, H * 0.28, W * 0.46, H * 0.2);
      line(W * 0.27, H * 0.28, W * 0.73, H * 0.28, lw * 0.6); line(W * 0.27, H * 0.28, W * 0.27, H * 0.45, lw * 0.6); line(W * 0.73, H * 0.28, W * 0.73, H * 0.45, lw * 0.6);
      line(W * 0.2, 0, W * 0.3, H * 0.29, lw * 1.6, '#2D528F'); line(W * 0.8, 0, W * 0.7, H * 0.29, lw * 1.6, '#2D528F');
      for (const x of [0.33, 0.67]) { g.fillStyle = '#E0A93A'; g.beginPath(); g.arc(W * x, H * 0.31, lw * 0.9, 0, 7); g.fill(); g.lineWidth = lw * 0.4; g.strokeStyle = INK; g.stroke(); }
      g.fillStyle = '#D7262E'; g.beginPath(); g.moveTo(W * 0.3, 0); g.lineTo(W * 0.7, 0); g.lineTo(W * 0.5, H * 0.14); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.stroke();
      break;
    case 'woman':           // green dress, white collar
      fillAll('#3FA06A');
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(W * 0.22, 0); g.lineTo(W * 0.5, H * 0.12); g.lineTo(W * 0.78, 0); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke();
      line(0, H * 0.42, W, H * 0.42, lw * 2.2, '#E0A93A');
      break;
    case 'kid':             // yellow shirt with a red stripe, brown shorts
      fillAll('#F2C230'); g.fillStyle = '#8A5A3A'; g.fillRect(0, H * 0.62, W, H);
      line(0, H * 0.3, W, H * 0.3, lw * 2.4, '#D7262E');
      break;
    case 'shopkeeper':      // maroon shirt, white apron with a pocket
      fillAll('#8E2F3A');
      g.fillStyle = '#FBF6EC'; g.beginPath(); g.roundRect(W * 0.18, H * 0.16, W * 0.64, H * 0.9, 20); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.roundRect(W * 0.36, H * 0.5, W * 0.28, H * 0.12, 6); g.stroke();
      line(W * 0.44, H * 0.43, W * 0.47, H * 0.53, lw * 0.9, '#E0A93A');
      break;
    case 'farmerRed': case 'farmerGreen':   // work shirt + brown bib overalls
      fillAll(kind === 'farmerRed' ? '#D7262E' : '#3FA06A');
      g.fillStyle = '#6B4A2E'; g.fillRect(0, H * 0.45, W, H); g.fillRect(W * 0.27, H * 0.28, W * 0.46, H * 0.2);
      line(W * 0.27, H * 0.28, W * 0.73, H * 0.28, lw * 0.6); line(W * 0.27, H * 0.28, W * 0.27, H * 0.45, lw * 0.6); line(W * 0.73, H * 0.28, W * 0.73, H * 0.45, lw * 0.6);
      line(W * 0.2, 0, W * 0.3, H * 0.29, lw * 1.6, '#4A301C'); line(W * 0.8, 0, W * 0.7, H * 0.29, lw * 1.6, '#4A301C');
      break;
    case 'sailor':                          // white blouse, navy collar and stripe
      fillAll('#FBF8F1'); g.fillStyle = '#26407E'; g.fillRect(0, H * 0.66, W, H);
      g.beginPath(); g.moveTo(W * 0.08, 0); g.lineTo(W * 0.92, 0); g.lineTo(W * 0.5, H * 0.3); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke();
      break;
    case 'boatman':                         // red-striped jersey, navy trousers, yellow neckerchief
      fillAll('#FBF6EC'); for (let i = 0; i < 6; i++) line(0, H * (0.14 + i * 0.085), W, H * (0.14 + i * 0.085), lw * 1.7, '#D7262E');
      g.fillStyle = '#26407E'; g.fillRect(0, H * 0.66, W, H); line(0, H * 0.66, W, H * 0.66, lw * 0.7);
      g.fillStyle = '#F2C230'; g.beginPath(); g.moveTo(W * 0.2, 0); g.lineTo(W * 0.8, 0); g.lineTo(W * 0.5, H * 0.16); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke(); break;
    case 'newsboy':                         // cream shirt, brown waistcoat with a patch, blue scarf
      fillAll('#F1E4C6'); g.fillStyle = '#8A5630'; g.fillRect(0, H * 0.05, W * 0.37, H * 0.66); g.fillRect(W * 0.63, H * 0.05, W, H * 0.66); line(W * 0.37, 0, W * 0.37, H * 0.7, lw * 0.6); line(W * 0.63, 0, W * 0.63, H * 0.7, lw * 0.6);
      g.fillStyle = '#4A5A7A'; g.fillRect(0, H * 0.7, W, H); line(0, H * 0.7, W, H * 0.7, lw * 0.7);
      g.fillStyle = '#E0A93A'; g.fillRect(W * 0.7, H * 0.42, W * 0.18, H * 0.12); g.lineWidth = lw * 0.5; g.strokeStyle = INK; g.strokeRect(W * 0.7, H * 0.42, W * 0.18, H * 0.12);
      g.fillStyle = '#2F6FC8'; g.fillRect(0, 0, W, H * 0.12); line(0, H * 0.12, W, H * 0.12, lw * 0.6); break;
    case 'waterman':                        // blue smock, leather apron
      fillAll('#3D6DB8'); g.fillStyle = '#B5793F'; g.beginPath(); g.roundRect(W * 0.16, H * 0.34, W * 0.68, H * 0.8, 18); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke(); line(W * 0.24, H * 0.36, W * 0.36, 0, lw * 1.1, '#7A4E26'); line(W * 0.76, H * 0.36, W * 0.64, 0, lw * 1.1, '#7A4E26'); break;
    case 'clerk':                           // white shirt sleeves, black waistcoat, green tie
      fillAll('#FBF8F1'); g.fillStyle = '#2E3040'; g.beginPath(); g.moveTo(W * 0.12, 0); g.lineTo(W * 0.32, 0); g.lineTo(W * 0.5, H * 0.34); g.lineTo(W * 0.68, 0); g.lineTo(W * 0.88, 0); g.lineTo(W * 0.9, H * 0.66); g.lineTo(W * 0.1, H * 0.66); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#5A6072'; g.fillRect(0, H * 0.68, W, H); line(0, H * 0.68, W, H * 0.68, lw * 0.7);
      g.fillStyle = '#3FA06A'; g.beginPath(); g.moveTo(W * 0.4, H * 0.02); g.lineTo(W * 0.6, H * 0.12); g.lineTo(W * 0.6, H * 0.02); g.lineTo(W * 0.4, H * 0.12); g.closePath(); g.fill(); g.stroke(); break;
    case 'poorkid':                         // patched terracotta smock and grey shawl
      fillAll('#C4633C'); g.fillStyle = '#8A90A0'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * 0.2); g.lineTo(W * 0.5, H * 0.36); g.lineTo(0, H * 0.2); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#E9C46A'; g.fillRect(W * 0.2, H * 0.58, W * 0.2, H * 0.12); g.strokeRect(W * 0.2, H * 0.58, W * 0.2, H * 0.12); g.fillStyle = '#6E8FD0'; g.fillRect(W * 0.6, H * 0.74, W * 0.2, H * 0.12); g.strokeRect(W * 0.6, H * 0.74, W * 0.2, H * 0.12); break;
    case 'lady':                            // violet dress, white collar
      fillAll('#7A5BB0'); g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(W * 0.22, 0); g.lineTo(W * 0.5, H * 0.12); g.lineTo(W * 0.78, 0); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke(); line(0, H * 0.42, W, H * 0.42, lw * 2.2, '#F2C230'); break;
    case 'tudor': case 'sheriff': case 'editor': case 'redcoat': case 'baz': case 'snow': case 'coatBlack': case 'coatGrey': case 'coatPlum': case 'coatNavy': case 'coatBrown': {
      const [coat, vest, cravat, btn] = COATS[kind]; fillAll(coat);
      g.lineWidth = lw * 0.7; g.strokeStyle = INK;
      g.fillStyle = vest; g.beginPath(); g.moveTo(W * 0.26, 0); g.lineTo(W * 0.74, 0); g.lineTo(W * 0.6, H * 0.52); g.lineTo(W * 0.4, H * 0.52); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = shade2(coat, 0.72); for (const m of [1, -1]) { const X = (u) => W * (0.5 + m * u); g.beginPath(); g.moveTo(X(0.26), 0); g.lineTo(X(0.42), H * 0.12); g.lineTo(X(0.3), H * 0.2); g.lineTo(X(0.1), H * 0.52); g.lineTo(X(0.24), 0); g.closePath(); g.fill(); g.stroke(); }   // lapels
      line(W * 0.42, H * 0.52, W * 0.34, H, lw * 0.7); line(W * 0.58, H * 0.52, W * 0.66, H, lw * 0.7);     // cutaway skirts
      g.fillStyle = shade2(coat, 0.45); g.beginPath(); g.moveTo(W * 0.42, H * 0.52); g.lineTo(W * 0.58, H * 0.52); g.lineTo(W * 0.66, H); g.lineTo(W * 0.34, H); g.closePath(); g.fill();
      g.fillStyle = cravat; g.beginPath(); g.moveTo(W * 0.32, 0); g.lineTo(W * 0.68, 0); g.quadraticCurveTo(W * 0.66, H * 0.1, W * 0.56, H * 0.12); g.lineTo(W * 0.5, H * 0.2); g.lineTo(W * 0.44, H * 0.12); g.quadraticCurveTo(W * 0.34, H * 0.1, W * 0.32, 0); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.stroke();
      g.fillStyle = btn; for (const y of [0.27, 0.35, 0.43]) { g.beginPath(); g.arc(W * 0.5, H * y, lw * 0.75, 0, 7); g.fill(); g.lineWidth = lw * 0.35; g.stroke(); }
      if (kind === 'sheriff') { g.fillStyle = '#F2C230'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, R = i % 2 ? 17 : 40; g.lineTo(W * 0.76 + Math.cos(a) * R, H * 0.27 + Math.sin(a) * R); } g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke(); }
      if (kind === 'tudor') { g.fillStyle = '#D7262E'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * 0.06); g.quadraticCurveTo(W / 2, H * 0.19, 0, H * 0.06); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.stroke(); g.beginPath(); g.roundRect(W * 0.6, H * 0.08, W * 0.17, H * 0.3, 8); g.fill(); g.stroke(); line(W * 0.6, H * 0.31, W * 0.77, H * 0.31, lw * 0.9, '#FBF8F1'); }
      break; }
    case 'cutterA': case 'cutterB': case 'cutterC': {      // thick winter coat, scarf, big buttons, belt
      const [coat, scarf] = { cutterA: ['#3FA06A', '#F2C230'], cutterB: ['#D9653A', '#2B3F7A'], cutterC: ['#8E5AA8', '#FBF8F1'] }[kind]; fillAll(coat); line(W / 2, H * 0.1, W / 2, H, lw * 0.6);
      g.fillStyle = '#4A3020'; g.fillRect(0, H * 0.55, W, H * 0.09); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.strokeRect(-5, H * 0.55, W + 10, H * 0.09); g.fillStyle = '#F2C230'; g.fillRect(W * 0.42, H * 0.535, W * 0.16, H * 0.12); g.strokeRect(W * 0.42, H * 0.535, W * 0.16, H * 0.12);
      for (const y of [0.28, 0.42]) { g.fillStyle = '#FBF8F1'; g.beginPath(); g.arc(W * 0.6, H * y, lw * 0.9, 0, 7); g.fill(); g.stroke(); }
      g.fillStyle = scarf; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, H * 0.09); g.quadraticCurveTo(W / 2, H * 0.22, 0, H * 0.09); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.roundRect(W * 0.18, H * 0.1, W * 0.17, H * 0.28, 8); g.fill(); g.stroke(); break; }
    case 'islandA': case 'islandB': case 'islandC': {      // loose white shirt, bright sash and trousers / madras dress
      if (kind === 'islandC') { fillAll('#F2994A'); for (let i = 0; i < 6; i++) { line(W * i / 5, 0, W * i / 5, H, lw * 1.2, '#D7262E'); line(0, H * (0.1 + i * 0.17), W, H * (0.1 + i * 0.17), lw * 1.2, '#F2E04A'); } g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W * 0.8, H * 0.18); g.lineTo(W * 0.2, H * 0.18); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke(); break; }
      fillAll('#FFFBF0'); g.fillStyle = kind === 'islandA' ? '#2F9C8C' : '#C9452B'; g.fillRect(0, H * 0.62, W, H); g.fillStyle = kind === 'islandA' ? '#D7262E' : '#F2C230'; g.fillRect(0, H * 0.55, W, H * 0.1); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.strokeRect(-5, H * 0.55, W + 10, H * 0.1);
      g.fillStyle = '#E8C9A0'; g.beginPath(); g.moveTo(W * 0.32, 0); g.lineTo(W * 0.68, 0); g.lineTo(W * 0.5, H * 0.24); g.closePath(); g.fill(); g.stroke(); break; }
    case 'kurtaA': case 'kurtaB': {                        // long cotton kurta, sash across the shoulder
      const [k, sash] = kind === 'kurtaA' ? ['#FFF8E6', '#E8762E'] : ['#F2C230', '#8E2438']; fillAll(k); line(W / 2, 0, W / 2, H * 0.45, lw * 0.6); for (const y of [0.12, 0.22, 0.32]) { g.fillStyle = sash; g.beginPath(); g.arc(W / 2, H * y, lw * 0.7, 0, 7); g.fill(); }
      g.fillStyle = sash; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.32, 0); g.lineTo(W, H * 0.55); g.lineTo(W, H * 0.74); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke(); line(0, H * 0.93, W, H * 0.93, lw * 1.1, sash); break; }
    default: {                              // suits: jacket colour, shirt V + tie, optional watch chain
      const [col, tie, chain] = SUITS[kind];
      fillAll(col);
      g.fillStyle = '#FBF8F1'; g.beginPath(); g.moveTo(W * 0.24, 0); g.lineTo(W * 0.76, 0); g.lineTo(W * 0.5, H * 0.42); g.closePath(); g.fill(); g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.stroke();
      g.fillStyle = tie; g.beginPath(); g.moveTo(W * 0.43, 0); g.lineTo(W * 0.57, 0); g.lineTo(W * 0.56, H * 0.26); g.lineTo(W * 0.5, H * 0.34); g.lineTo(W * 0.44, H * 0.26); g.closePath(); g.fill(); g.lineWidth = lw * 0.5; g.stroke();
      line(W * 0.5, H * 0.42, W * 0.5, H, lw * 0.6);
      if (chain) { g.strokeStyle = '#E0A93A'; g.lineWidth = lw * 1.1; g.beginPath(); g.moveTo(W * 0.5, H * 0.55); g.quadraticCurveTo(W * 0.68, H * 0.68, W * 0.82, H * 0.56); g.stroke(); }
    }
  }
  g.restore(); shape(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  return toTexture(c);
}

// ---------- HATS / HAIR (0.9 m plane centred on the head) ----------
const HAT_S = 0.9;
function hatTexture(kind) {
  const S = 512, [c, g] = canvas2d(S, S), lw = INK_M * S / HAT_S, cx = S / 2, cy = S / 2;
  const R = (0.25 / HAT_S) * S;            // head radius in px
  const top = cy - R * 0.92;
  g.strokeStyle = INK; g.lineWidth = lw;
  const fs = (col) => { g.fillStyle = col; g.fill(); g.stroke(); };
  if (HATS[kind]) HATS[kind]({ g, cx, cy, R, top, lw, fs, S }); else switch (kind) {
    case 'skinnerhair': case 'skinnergrey': {  // tall bare forehead, brown hair swept back
      const col = kind === 'skinnerhair' ? '#6B3F22' : '#9A8672';
      g.beginPath(); g.moveTo(cx - R * 1.0, cy + R * 0.06); g.quadraticCurveTo(cx - R * 1.2, cy - R * 0.9, cx - R * 0.42, top - R * 0.22); g.quadraticCurveTo(cx + R * 0.3, top - R * 0.5, cx + R * 0.86, top + R * 0.12); g.quadraticCurveTo(cx + R * 1.18, cy - R * 0.5, cx + R * 1.0, cy + R * 0.06);
      g.quadraticCurveTo(cx + R * 0.9, cy - R * 0.4, cx + R * 0.66, cy - R * 0.62); g.quadraticCurveTo(cx + R * 0.2, cy - R * 0.98, cx - R * 0.4, cy - R * 0.72); g.quadraticCurveTo(cx - R * 0.84, cy - R * 0.5, cx - R * 1.0, cy + R * 0.06); g.closePath(); fs(col);
      g.lineWidth = lw * 0.55; for (const o of [0, 0.22, 0.44]) { g.beginPath(); g.moveTo(cx - R * (0.55 - o), cy - R * (0.72 + o * 0.35)); g.quadraticCurveTo(cx - R * (0.2 - o), top - R * 0.12, cx + R * (0.3 + o), top - R * (0.16 - o * 0.3)); g.stroke(); } break; }
    case 'officercap': {
      g.beginPath(); g.moveTo(cx - R * 0.78, top + R * 0.2); g.bezierCurveTo(cx - R * 1.5, top - R * 0.2, cx - R * 0.8, top - R * 0.62, cx, top - R * 0.66); g.bezierCurveTo(cx + R * 0.8, top - R * 0.62, cx + R * 1.5, top - R * 0.2, cx + R * 0.78, top + R * 0.2); g.closePath(); fs('#7C8A3E');
      g.beginPath(); g.roundRect(cx - R * 0.8, top + R * 0.0, R * 1.6, R * 0.3, R * 0.05); fs('#4A3A22'); g.beginPath(); g.moveTo(cx - R * 0.84, top + R * 0.28); g.quadraticCurveTo(cx, top + R * 0.02, cx + R * 0.84, top + R * 0.28); g.quadraticCurveTo(cx, top + R * 0.72, cx - R * 0.84, top + R * 0.28); g.closePath(); fs('#2A1E16');
      g.fillStyle = '#F2C230'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = R * (i % 2 ? 0.1 : 0.23); g.lineTo(cx + Math.cos(a) * q, top - R * 0.24 + Math.sin(a) * q); } g.closePath(); g.lineWidth = lw * 0.6; g.fill(); g.stroke(); break; }
    case 'garrison': { g.beginPath(); g.moveTo(cx - R * 0.95, cy - R * 0.45); g.quadraticCurveTo(cx - R * 0.6, top - R * 0.5, cx + R * 0.1, top - R * 0.55); g.quadraticCurveTo(cx + R * 0.85, top - R * 0.3, cx + R * 0.95, cy - R * 0.45); g.quadraticCurveTo(cx, cy - R * 0.85, cx - R * 0.95, cy - R * 0.45); g.closePath(); fs('#7C8A3E'); g.fillStyle = '#F2C230'; g.beginPath(); g.arc(cx + R * 0.45, top + R * 0.02, R * 0.11, 0, 7); g.fill(); g.lineWidth = lw * 0.5; g.stroke(); break; }
    case 'homburg': { g.beginPath(); g.moveTo(cx - R * 0.72, top + R * 0.26); g.lineTo(cx - R * 0.62, top - R * 0.42); g.quadraticCurveTo(cx - R * 0.34, top - R * 0.66, cx, top - R * 0.42); g.quadraticCurveTo(cx + R * 0.34, top - R * 0.66, cx + R * 0.62, top - R * 0.42); g.lineTo(cx + R * 0.72, top + R * 0.26); g.closePath(); fs('#FFF3D0'); g.fillStyle = '#D7262E'; g.fillRect(cx - R * 0.68, top - R * 0.03, R * 1.36, R * 0.22); g.strokeRect(cx - R * 0.68, top - R * 0.03, R * 1.36, R * 0.22); blob(g, cx, top + R * 0.27, R * 1.25, R * 0.14, { seed: 5, amp: 0.02 }); fs('#FFF3D0'); break; }
    case 'straw': {
      for (const sx of [-1, 1]) { blob(g, cx + sx * R * 0.86, cy - R * 0.1, R * 0.16, R * 0.24, { seed: 3 + sx }); fs('#7A4A2A'); }
      g.beginPath(); g.moveTo(cx - R * 0.62, top + R * 0.28); g.lineTo(cx - R * 0.55, top - R * 0.42);
      g.quadraticCurveTo(cx, top - R * 0.62, cx + R * 0.55, top - R * 0.42); g.lineTo(cx + R * 0.62, top + R * 0.28); g.closePath(); fs('#E9C46A');
      g.fillStyle = '#C0392B'; g.fillRect(cx - R * 0.6, top - R * 0.02, R * 1.2, R * 0.18); g.strokeRect(cx - R * 0.6, top - R * 0.02, R * 1.2, R * 0.18);
      blob(g, cx, top + R * 0.27, R * 1.42, R * 0.17, { seed: 9, amp: 0.02 }); fs('#E9C46A');
      g.lineWidth = lw * 0.45; g.strokeStyle = '#B48A3A';
      for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(cx + i * R * 0.22, top + R * 0.2); g.lineTo(cx + i * R * 0.25, top + R * 0.33); g.stroke(); }
      break;
    }
    case 'bun': {
      g.beginPath(); g.arc(cx, top - R * 0.32, R * 0.36, 0, 7); fs('#5A3220');
      g.beginPath(); g.ellipse(cx, cy, R * 1.02, R * 0.95, 0, Math.PI * 1.04, Math.PI * 1.96);
      g.quadraticCurveTo(cx + R * 0.5, cy - R * 0.45, cx + R * 0.05, cy - R * 0.62);
      g.quadraticCurveTo(cx - R * 0.5, cy - R * 0.45, cx - R * 1.0, cy - R * 0.1); g.closePath(); fs('#5A3220');
      g.lineWidth = lw * 0.8; g.strokeStyle = '#E0A93A'; g.beginPath(); g.moveTo(cx - R * 0.55, top - R * 0.5); g.lineTo(cx + R * 0.55, top - R * 0.18); g.stroke();
      g.fillStyle = '#3FA06A'; g.beginPath(); g.arc(cx - R * 0.55, top - R * 0.5, lw * 0.9, 0, 7); g.fill();
      break;
    }
    case 'cap': {
      g.beginPath(); g.ellipse(cx, cy - R * 0.25, R * 0.98, R * 0.78, 0, Math.PI, Math.PI * 2); g.closePath(); fs('#D7262E');
      blob(g, cx + R * 0.95, cy - R * 0.27, R * 0.6, R * 0.12, { seed: 4 }); fs('#B01E25');
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(cx, cy - R * 0.62, R * 0.12, 0, 7); g.fill(); g.lineWidth = lw * 0.5; g.stroke();
      break;
    }
    case 'bald': {
      for (const sx of [-1, 1]) { blob(g, cx + sx * R * 0.9, cy - R * 0.12, R * 0.2, R * 0.3, { seed: 6 + sx, amp: 0.05 }); fs('#B9B9B9'); }
      g.lineWidth = lw * 0.6; g.strokeStyle = INK;
      for (const o of [-0.25, 0, 0.25]) { g.beginPath(); g.moveTo(cx - R * 0.45, top + R * (0.22 + o * 0.2)); g.quadraticCurveTo(cx, top - R * 0.08 + o * R * 0.2, cx + R * 0.45, top + R * (0.18 + o * 0.2)); g.stroke(); }
      break;
    }
    case 'hair': {                          // Bennett: swept side-part
      g.beginPath(); g.moveTo(cx - R * 1.0, cy - R * 0.02); g.quadraticCurveTo(cx - R * 1.12, cy - R * 1.12, cx - R * 0.1, top - R * 0.2);
      g.quadraticCurveTo(cx + R * 1.0, top - R * 0.28, cx + R * 1.02, cy - R * 0.08); g.quadraticCurveTo(cx + R * 0.86, cy - R * 0.42, cx + R * 0.62, cy - R * 0.5);
      g.quadraticCurveTo(cx - R * 0.1, cy - R * 0.4, cx - R * 0.5, cy - R * 0.62); g.quadraticCurveTo(cx - R * 0.82, cy - R * 0.4, cx - R * 1.0, cy - R * 0.02); g.closePath(); fs('#6B3F22');
      g.lineWidth = lw * 0.6; g.beginPath(); g.moveTo(cx - R * 0.5, cy - R * 0.62); g.quadraticCurveTo(cx - R * 0.35, top - R * 0.02, cx + R * 0.1, top - R * 0.1); g.stroke();
      break;
    }
    case 'fedoraNavy': case 'fedoraGrey': case 'fedoraBrown': {
      const [col, band] = { fedoraNavy: ['#33498C', '#E0A93A'], fedoraGrey: ['#8A90A0', '#2B2F3A'], fedoraBrown: ['#7A5436', '#D7262E'] }[kind];
      g.beginPath(); g.moveTo(cx - R * 0.74, top + R * 0.26); g.lineTo(cx - R * 0.62, top - R * 0.4);
      g.quadraticCurveTo(cx - R * 0.34, top - R * 0.66, cx, top - R * 0.44); g.quadraticCurveTo(cx + R * 0.34, top - R * 0.66, cx + R * 0.62, top - R * 0.4); g.lineTo(cx + R * 0.74, top + R * 0.26); g.closePath(); fs(col);
      g.fillStyle = band; g.fillRect(cx - R * 0.7, top - R * 0.02, R * 1.4, R * 0.2); g.strokeRect(cx - R * 0.7, top - R * 0.02, R * 1.4, R * 0.2);
      blob(g, cx, top + R * 0.27, R * 1.3, R * 0.14, { seed: 5, amp: 0.02 }); fs(col); break;
    }
    case 'tophat': {
      g.beginPath(); g.moveTo(cx - R * 0.62, top + R * 0.26); g.lineTo(cx - R * 0.68, top - R * 0.78); g.quadraticCurveTo(cx, top - R * 0.92, cx + R * 0.68, top - R * 0.78); g.lineTo(cx + R * 0.62, top + R * 0.26); g.closePath(); fs('#2A2C38');
      g.fillStyle = '#D7262E'; g.fillRect(cx - R * 0.635, top - R * 0.1, R * 1.27, R * 0.26); g.strokeRect(cx - R * 0.635, top - R * 0.1, R * 1.27, R * 0.26);
      blob(g, cx, top + R * 0.27, R * 1.1, R * 0.13, { seed: 2 }); fs('#2A2C38'); break;
    }
    case 'topBlack': case 'topGrey': case 'topBaz': case 'topPlum': case 'topTudor': case 'topSheriff': {     // tall Victorian stovepipe
      const [col, band] = { topBlack: ['#2A2C38', '#6A7086'], topGrey: ['#8A90A0', '#2B2F3A'], topBaz: ['#20303C', '#F2C230'], topPlum: ['#4A2A48', '#E0A93A'], topTudor: ['#1F2F55', '#D7262E'], topSheriff: ['#4A3020', '#F2C230'] }[kind];
      g.beginPath(); g.moveTo(cx - R * 0.64, top + R * 0.26); g.quadraticCurveTo(cx - R * 0.56, top - R * 0.3, cx - R * 0.68, top - R * 0.76); g.quadraticCurveTo(cx, top - R * 0.84, cx + R * 0.68, top - R * 0.76); g.quadraticCurveTo(cx + R * 0.56, top - R * 0.3, cx + R * 0.64, top + R * 0.26); g.closePath(); fs(col);
      g.save(); g.globalAlpha = 0.25; g.fillStyle = '#FFFFFF'; g.fillRect(cx - R * 0.44, top - R * 0.66, R * 0.13, R * 0.6); g.restore();
      g.fillStyle = band; g.fillRect(cx - R * 0.605, top - R * 0.03, R * 1.21, R * 0.2); g.strokeRect(cx - R * 0.605, top - R * 0.03, R * 1.21, R * 0.2);
      blob(g, cx, top + R * 0.27, R * 1.08, R * 0.13, { seed: 2 }); fs(col); break;
    }
    case 'newscap': case 'flatcap': {       // floppy eight-panel cap
      const col = kind === 'newscap' ? '#5A7FB0' : '#7A6A4A';
      g.beginPath(); g.moveTo(cx - R * 0.95, cy - R * 0.4); g.bezierCurveTo(cx - R * 1.35, top - R * 0.1, cx - R * 0.7, top - R * 0.5, cx, top - R * 0.38); g.bezierCurveTo(cx + R * 0.75, top - R * 0.5, cx + R * 1.3, top - R * 0.1, cx + R * 0.95, cy - R * 0.4); g.quadraticCurveTo(cx, cy - R * 0.72, cx - R * 0.95, cy - R * 0.4); g.closePath(); fs(col);
      g.lineWidth = lw * 0.5; for (const u of [-0.55, 0, 0.55]) { g.beginPath(); g.moveTo(cx + u * R * 0.2, top - R * 0.36); g.quadraticCurveTo(cx + u * R * 1.3, top - R * 0.1, cx + u * R * 1.4, cy - R * 0.56); g.stroke(); }
      g.lineWidth = lw; g.beginPath(); g.moveTo(cx - R * 0.72, cy - R * 0.5); g.quadraticCurveTo(cx, cy - R * 0.92, cx + R * 0.72, cy - R * 0.5); g.quadraticCurveTo(cx, cy - R * 0.36, cx - R * 0.72, cy - R * 0.5); g.closePath(); fs(shade2(col, 0.7));
      g.beginPath(); g.arc(cx, top - R * 0.4, R * 0.09, 0, 7); fs(shade2(col, 0.8)); break;
    }
    case 'snowhair': case 'greyhair': case 'clerkhair': {    // receding swept hair with side whiskers
      const col = { snowhair: '#5A3420', greyhair: '#C9CCD6', clerkhair: '#D08A3A' }[kind];
      if (kind !== 'clerkhair') for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(cx + sx * R * 0.98, cy - R * 0.35); g.quadraticCurveTo(cx + sx * R * 1.16, cy + R * 0.2, cx + sx * R * 0.84, cy + R * 0.52); g.quadraticCurveTo(cx + sx * R * 0.7, cy + R * 0.3, cx + sx * R * 0.8, cy - R * 0.2); g.closePath(); fs(col); }
      g.beginPath(); g.moveTo(cx - R * 1.0, cy - R * 0.1); g.quadraticCurveTo(cx - R * 1.14, top - R * 0.02, cx - R * 0.3, top - R * 0.2); g.quadraticCurveTo(cx + R * 0.95, top - R * 0.34, cx + R * 1.02, cy - R * 0.1); g.quadraticCurveTo(cx + R * 0.86, cy - R * 0.55, cx + R * 0.4, cy - R * 0.68); g.quadraticCurveTo(cx - R * 0.1, cy - R * 0.62, cx - R * 0.42, cy - R * 0.76); g.quadraticCurveTo(cx - R * 0.84, cy - R * 0.5, cx - R * 1.0, cy - R * 0.1); g.closePath(); fs(col);
      g.lineWidth = lw * 0.6; g.beginPath(); g.moveTo(cx - R * 0.42, cy - R * 0.76); g.quadraticCurveTo(cx, top - R * 0.02, cx + R * 0.5, top - R * 0.06); g.stroke(); break;
    }
    case 'bonnet': {
      g.beginPath(); g.ellipse(cx, cy - R * 0.12, R * 1.2, R * 1.16, 0, Math.PI * 0.94, Math.PI * 2.06); g.quadraticCurveTo(cx + R * 0.7, cy - R * 0.62, cx, cy - R * 0.66); g.quadraticCurveTo(cx - R * 0.7, cy - R * 0.62, cx - R * 1.18, cy + R * 0.08); g.closePath(); fs('#F2C230');
      g.fillStyle = '#D7262E'; g.beginPath(); g.arc(cx + R * 0.7, cy - R * 0.95, R * 0.16, 0, 7); g.fill(); g.lineWidth = lw * 0.6; g.stroke(); break;
    }
    case 'messy': {                         // East End kid: tangled brown mop
      g.beginPath(); g.moveTo(cx - R * 1.06, cy + R * 0.12); const n = 13; for (let i = 0; i <= n; i++) { const a = Math.PI * (1 + i / n), k = i % 2 ? 1.0 : 1.2; g.lineTo(cx + Math.cos(a) * R * 1.05 * k, cy + Math.sin(a) * R * 0.98 * k); }
      g.lineTo(cx + R * 1.06, cy + R * 0.12); g.lineTo(cx + R * 0.72, cy - R * 0.42); g.lineTo(cx + R * 0.4, cy - R * 0.28); g.lineTo(cx + R * 0.1, cy - R * 0.55); g.lineTo(cx - R * 0.25, cy - R * 0.3); g.lineTo(cx - R * 0.6, cy - R * 0.52); g.closePath(); fs('#7A4A2A'); break;
    }
    case 'bowler': {
      g.beginPath(); g.ellipse(cx, top + R * 0.24, R * 0.78, R * 0.78, 0, Math.PI, Math.PI * 2); g.closePath(); fs('#4A2E20');
      g.fillStyle = '#E0A93A'; g.fillRect(cx - R * 0.77, top + R * 0.0, R * 1.54, R * 0.18); g.strokeRect(cx - R * 0.77, top + R * 0.0, R * 1.54, R * 0.18);
      blob(g, cx, top + R * 0.27, R * 1.14, R * 0.13, { seed: 8 }); fs('#4A2E20'); break;
    }
    case 'beanieRed': case 'beanieBlue': case 'beanieYellow': {   // knitted cap with a pompom
      const [col, rib] = { beanieRed: ['#D7262E', '#FBF8F1'], beanieBlue: ['#2F6FC8', '#F2C230'], beanieYellow: ['#F2C230', '#8E2438'] }[kind];
      g.beginPath(); g.arc(cx, top - R * 0.52, R * 0.22, 0, 7); fs(rib); g.beginPath(); g.moveTo(cx - R * 0.92, cy - R * 0.4); g.quadraticCurveTo(cx - R * 0.8, top - R * 0.4, cx, top - R * 0.4); g.quadraticCurveTo(cx + R * 0.8, top - R * 0.4, cx + R * 0.92, cy - R * 0.4); g.closePath(); fs(col);
      g.beginPath(); g.roundRect(cx - R * 1.0, cy - R * 0.68, R * 2, R * 0.34, R * 0.14); fs(rib); g.lineWidth = lw * 0.5; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(cx + i * R * 0.21, cy - R * 0.66); g.lineTo(cx + i * R * 0.21, cy - R * 0.36); g.stroke(); } break; }
    case 'turbanA': case 'turbanB': case 'madras': {
      const [col, dk] = { turbanA: ['#E8762E', '#B4501A'], turbanB: ['#2F9C8C', '#1C6A60'], madras: ['#F2E04A', '#D7262E'] }[kind];
      g.beginPath(); g.moveTo(cx - R * 0.98, cy - R * 0.3); g.bezierCurveTo(cx - R * 1.3, top - R * 0.2, cx - R * 0.6, top - R * 0.55, cx, top - R * 0.5); g.bezierCurveTo(cx + R * 0.6, top - R * 0.55, cx + R * 1.3, top - R * 0.2, cx + R * 0.98, cy - R * 0.3); g.quadraticCurveTo(cx, cy - R * 0.75, cx - R * 0.98, cy - R * 0.3); g.closePath(); fs(col);
      g.strokeStyle = dk; g.lineWidth = lw * 0.8; for (const u of [0, 0.3, 0.6]) { g.beginPath(); g.moveTo(cx - R * (1.0 - u * 0.4), cy - R * (0.45 + u)); g.quadraticCurveTo(cx + R * 0.1, cy - R * (0.75 + u * 0.9), cx + R * (1.0 - u * 0.5), cy - R * (0.62 + u)); g.stroke(); } g.strokeStyle = INK; g.lineWidth = lw * 0.7; g.beginPath(); g.arc(cx, cy - R * 0.92, R * 0.12, 0, 7); g.fillStyle = kind === 'madras' ? '#D7262E' : '#F2C230'; g.fill(); g.stroke(); break; }
    case 'shako': {
      g.beginPath(); g.moveTo(cx - R * 0.72, top + R * 0.28); g.lineTo(cx - R * 0.62, top - R * 0.75); g.lineTo(cx + R * 0.62, top - R * 0.75); g.lineTo(cx + R * 0.72, top + R * 0.28); g.closePath(); fs('#2A2C38'); g.beginPath(); g.arc(cx, top - R * 0.2, R * 0.2, 0, 7); fs('#F2C230'); g.beginPath(); g.ellipse(cx, top - R * 0.95, R * 0.13, R * 0.25, 0, 0, 7); fs('#FFFFFF'); blob(g, cx, top + R * 0.28, R * 0.85, R * 0.1, { seed: 3 }); fs('#2A2C38'); break; }
    case 'sailorcap': case 'sailorcapDust': {
      g.beginPath(); g.moveTo(cx - R * 0.72, top + R * 0.28); g.quadraticCurveTo(cx - R * 0.8, top - R * 0.32, cx, top - R * 0.36); g.quadraticCurveTo(cx + R * 0.8, top - R * 0.32, cx + R * 0.72, top + R * 0.28); g.closePath(); fs('#FFFFFF');
      g.beginPath(); g.roundRect(cx - R * 0.86, top + R * 0.02, R * 1.72, R * 0.32, R * 0.12); fs('#FFFFFF');
      g.fillStyle = '#26407E'; g.fillRect(cx - R * 0.8, top + R * 0.14, R * 1.6, R * 0.08); break;
    }
  }
  return toTexture(c);
}

// ---------- PROPS (flat outlined cut-outs) ----------
// canvas size per prop; holdProp's w/h must keep the same aspect
const PROP_SIZE = { grainbag: [448, 512], scoop: [448, 256], letter: [640, 800], cheque: [1024, 480], crate: [640, 512], target: [768, 768], jacket: [448, 384], clipboard: [448, 640], gazette: [768, 1024], iceblock: [512, 448], icechunk: [320, 300], drink: [320, 480], hayfork: [384, 1024], saw: [256, 640], umbrella: [768, 768], warrant: [512, 640], moneybag: [384, 448], pocket: [256, 288], paper: [768, 1024], hanky: [320, 320], bag: [512, 448], net: [512, 1024], lantern: [256, 448], bucket: [384, 512], limebucket: [384, 512], sign: [768, 640], bill: [512, 640], plan: [640, 448] };
export function propTexture(kind) {
  const [W, H] = PROPS[kind]?.size || PROP_SIZE[kind] || [256, 512], [c, g] = canvas2d(W, H);
  const say = (txt, size, x, y, col = INK, font = '"Segoe UI Black", Impact, sans-serif') => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${size}px ${font}`; const k = Math.min(1, (W - 60) / g.measureText(txt).width); if (k < 1) g.font = `900 ${Math.floor(size * k)}px ${font}`; g.fillText(txt, x, y); };
  const pole = (x, y0, y1, w, col = '#B07A45') => { g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2, y0, w, y1 - y0, w / 2); g.fill(); g.stroke(); };
  g.strokeStyle = INK; g.lineWidth = 9;
  if (PROPS[kind]) { PROPS[kind].draw({ g, W, H, say, pole }); return toTexture(c); }
  if (kind === 'grainbag') {                // open sack of grain
    g.lineWidth = 13; g.beginPath(); g.moveTo(70, 170); g.quadraticCurveTo(10, 400, 60, 480); g.quadraticCurveTo(224, 510, 388, 480); g.quadraticCurveTo(438, 400, 378, 170); g.closePath(); g.fillStyle = '#E3BE80'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(224, 160, 160, 60, 0, Math.PI, 0); g.quadraticCurveTo(300, 40, 224, 48); g.quadraticCurveTo(130, 50, 64, 160); g.fillStyle = '#F2B52E'; g.fill(); g.stroke(); g.beginPath(); g.ellipse(224, 172, 164, 34, 0, 0, 7); g.fillStyle = '#F2B52E'; g.fill(); g.stroke();
    g.fillStyle = '#A86A14'; for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(100 + (i * 67) % 250, 86 + (i * 37) % 100, 10, 6, i, 0, 7); g.fill(); } say('GRAIN', 104, 224, 340, '#8E2438'); return toTexture(c);
  } else if (kind === 'scoop') {
    g.lineWidth = 12; g.beginPath(); g.roundRect(14, 104, 150, 44, 20); g.fillStyle = '#B07A45'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(150, 90); g.quadraticCurveTo(280, 0, 430, 96); g.closePath(); g.fillStyle = '#F2B52E'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(150, 86); g.lineTo(434, 86); g.quadraticCurveTo(420, 230, 250, 226); g.quadraticCurveTo(150, 210, 150, 86); g.closePath(); g.fillStyle = '#C3CEDC'; g.fill(); g.stroke(); return toTexture(c);
  } else if (kind === 'letter') {
    g.lineWidth = 13; g.fillStyle = '#FFFBEA'; g.fillRect(20, 20, W - 40, H - 40); g.strokeRect(20, 20, W - 40, H - 40); say('PROJECT', 92, W / 2, 130); say('PIGEON', 110, W / 2, 245, '#2F6FC8'); g.strokeStyle = '#A8A294'; g.lineWidth = 15; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(70, 360 + i * 58); g.lineTo(W - 70 - (i * 61) % 130, 360 + i * 58); g.stroke(); } return toTexture(c);
  } else if (kind === 'cheque') {
    g.lineWidth = 14; g.fillStyle = '#CFF0CC'; g.fillRect(16, 16, W - 32, H - 32); g.strokeRect(16, 16, W - 32, H - 32); g.strokeStyle = '#3FA06A'; g.lineWidth = 7; g.strokeRect(44, 44, W - 88, H - 88); say('U.S. GOVERNMENT', 62, W / 2, 112, '#1F6A46'); say('$25,000', 186, W / 2, 262); say('FOR: PIGEONS', 60, W / 2, 400, '#D7262E'); return toTexture(c);
  } else if (kind === 'crate') {            // carrying box with air holes
    g.lineWidth = 15; g.beginPath(); g.arc(W / 2, 110, 74, Math.PI, 0); g.lineWidth = 34; g.stroke(); g.strokeStyle = '#D7262E'; g.lineWidth = 16; g.stroke(); g.strokeStyle = INK; g.lineWidth = 15; g.beginPath(); g.roundRect(18, 110, W - 36, H - 128, 14); g.fillStyle = '#D99A54'; g.fill(); g.stroke(); g.lineWidth = 7; for (const y of [205, 400]) { g.beginPath(); g.moveTo(20, y); g.lineTo(W - 20, y); g.stroke(); }
    g.fillStyle = '#2A1A12'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(120 + i * 100, 158, 17, 0, 7); g.fill(); } g.fillStyle = '#FFF3D0'; g.fillRect(70, 226, W - 140, 152); g.strokeRect(70, 226, W - 140, 152); say('LIVE BIRD', 100, W / 2, 304, '#D7262E'); return toTexture(c);
  } else if (kind === 'target') {           // the ship picture
    g.lineWidth = 16; g.fillStyle = '#FFF8E2'; g.fillRect(14, 14, W - 28, H - 28); g.strokeRect(14, 14, W - 28, H - 28); g.fillStyle = '#8FD0F2'; g.fillRect(50, 50, W - 100, 410); g.fillStyle = '#2F7FC8'; g.fillRect(50, 460, W - 100, 258); g.lineWidth = 8; g.strokeRect(50, 50, W - 100, H - 100);
    g.lineWidth = 13; g.fillStyle = '#5A6072'; g.beginPath(); g.moveTo(110, 430); g.lineTo(658, 430); g.lineTo(600, 548); g.lineTo(170, 548); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#8A90A0'; g.fillRect(270, 330, 210, 100); g.strokeRect(270, 330, 210, 100); g.fillRect(340, 220, 80, 110); g.strokeRect(340, 220, 80, 110); g.beginPath(); g.moveTo(480, 400); g.lineTo(620, 370); g.moveTo(270, 400); g.lineTo(140, 370); g.stroke();
    g.strokeStyle = '#D7262E'; g.lineWidth = 20; g.beginPath(); g.arc(384, 400, 215, 0, 7); g.stroke(); g.beginPath(); g.moveTo(384, 130); g.lineTo(384, 250); g.moveTo(384, 550); g.lineTo(384, 670); g.moveTo(114, 400); g.lineTo(210, 400); g.moveTo(558, 400); g.lineTo(654, 400); g.stroke(); return toTexture(c);
  } else if (kind === 'jacket') {           // tiny pigeon jacket, held up
    g.lineWidth = 14; g.beginPath(); g.moveTo(130, 40); g.lineTo(318, 40); g.lineTo(430, 130); g.lineTo(380, 210); g.lineTo(330, 175); g.lineTo(340, 350); g.lineTo(108, 350); g.lineTo(118, 175); g.lineTo(68, 210); g.lineTo(18, 130); g.closePath(); g.fillStyle = '#D7262E'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(224, 60); g.lineTo(224, 348); g.lineWidth = 9; g.stroke(); g.fillStyle = '#F2C230'; for (const y of [120, 200, 280]) { g.beginPath(); g.arc(258, y, 18, 0, 7); g.fill(); g.lineWidth = 7; g.stroke(); } return toTexture(c);
  } else if (kind === 'clipboard') {
    g.lineWidth = 13; g.fillStyle = '#B07A45'; g.beginPath(); g.roundRect(18, 40, W - 36, H - 58, 24); g.fill(); g.stroke(); g.fillStyle = '#FFFBEA'; g.fillRect(52, 100, W - 104, H - 150); g.lineWidth = 7; g.strokeRect(52, 100, W - 104, H - 150); g.fillStyle = '#C3CEDC'; g.fillRect(W / 2 - 80, 14, 160, 70); g.lineWidth = 11; g.strokeRect(W / 2 - 80, 14, 160, 70); g.strokeStyle = '#8A8574'; g.lineWidth = 12; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(90, 170 + i * 66); g.lineTo(350 - (i * 47) % 90, 170 + i * 66); g.stroke(); } return toTexture(c);
  }
  if (kind === 'jar' || kind === 'jarClean' || kind === 'jarGerm') {      // stoppered sample jar / drinking glass
    const water = { jar: '#A8A85A', jarClean: '#9ADCF2', jarGerm: '#C9D27A' }[kind]; g.lineWidth = 13;
    g.fillStyle = '#EAF6FA'; g.beginPath(); g.roundRect(34, 120, 188, 372, 34); g.fill();
    g.fillStyle = water; g.beginPath(); g.roundRect(42, 214, 172, 270, 28); g.fill(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(66, 170, 18, 270);
    g.beginPath(); g.roundRect(34, 120, 188, 372, 34); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(42, 214); g.lineTo(214, 214); g.stroke(); g.lineWidth = 13;
    if (kind !== 'jarClean') { g.fillStyle = '#5E7A1E'; g.lineWidth = 6; for (const [x, y, r] of [[90, 280, 17], [160, 330, 22], [110, 400, 19], [175, 430, 14], [150, 260, 11]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); } }
    g.lineWidth = 13; g.fillStyle = '#C98A4A'; g.beginPath(); g.roundRect(70, 60, 116, 70, 14); g.fill(); g.stroke();
  } else if (kind === 'gazette') {
    g.lineWidth = 12; g.fillStyle = '#FFF8E2'; g.fillRect(20, 20, W - 40, H - 40); g.strokeRect(20, 20, W - 40, H - 40);
    say('BOSTON GAZETTE', 74, W / 2, 88, INK, 'Georgia, serif'); g.lineWidth = 7; g.beginPath(); g.moveTo(50, 140); g.lineTo(W - 50, 140); g.stroke();
    say('NO', 290, W / 2, 290, '#D7262E'); say('JOKE.', 230, W / 2, 530, '#D7262E'); g.beginPath(); g.moveTo(50, 670); g.lineTo(W - 50, 670); g.stroke();
    g.fillStyle = '#BFE8F7'; g.fillRect(60, 710, 290, 240); g.strokeRect(60, 710, 290, 240); g.fillStyle = '#7A4A2A'; g.beginPath(); g.moveTo(95, 865); g.lineTo(320, 865); g.lineTo(285, 925); g.lineTo(130, 925); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; for (const [x, y] of [[125, 805], [185, 805], [245, 805], [155, 745], [215, 745]]) { g.fillRect(x, y, 56, 56); g.strokeRect(x, y, 56, 56); }
    g.strokeStyle = '#8A8574'; g.lineWidth = 11; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(390, 725 + i * 42); g.lineTo(690 - (i * 53) % 90, 725 + i * 42); g.stroke(); }
  } else if (kind === 'iceblock' || kind === 'icechunk') {     // a block of pond ice, drawn in three-quarter view
    const k = W / 512, h = H / k; g.save(); g.scale(k, k); g.lineWidth = 16; const f = (P, c) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fillStyle = c; g.fill(); g.stroke(); };
    f([[30, 130], [130, 36], [482, 36], [390, 130]], '#F2FCFF'); f([[390, 130], [482, 36], [482, h - 120], [390, h - 30]], '#7FC4E4'); f([[30, 130], [390, 130], [390, h - 30], [30, h - 30]], '#B7E6F7');
    g.strokeStyle = '#FFFFFF'; g.lineWidth = 16; g.beginPath(); g.moveTo(70, h - 100); g.lineTo(170, 175); g.moveTo(130, h - 100); g.lineTo(210, 210); g.stroke(); g.strokeStyle = '#8CCFEA'; g.lineWidth = 9; g.beginPath(); g.moveTo(270, 180); g.lineTo(310, 240); g.lineTo(290, 300); g.moveTo(310, 240); g.lineTo(350, 260); g.stroke(); g.restore();
  } else if (kind === 'drink') {            // tall glass, two ice cubes, a straw
    g.lineWidth = 13; g.strokeStyle = '#D7262E'; g.lineWidth = 20; g.beginPath(); g.moveTo(190, 300); g.lineTo(262, 26); g.stroke(); g.strokeStyle = INK; g.lineWidth = 13; g.fillStyle = 'rgba(234,250,255,1)'; g.beginPath(); g.moveTo(46, 110); g.lineTo(250, 110); g.lineTo(226, 456); g.lineTo(70, 456); g.closePath(); g.fill(); g.fillStyle = '#F2A93A'; g.beginPath(); g.moveTo(52, 190); g.lineTo(244, 190); g.lineTo(226, 452); g.lineTo(70, 452); g.closePath(); g.fill(); g.lineWidth = 9;
    for (const [x, y, a] of [[80, 160, -0.15], [150, 175, 0.2], [110, 250, 0.35]]) { g.save(); g.translate(x + 35, y + 35); g.rotate(a); g.fillStyle = '#DDF6FF'; g.fillRect(-36, -36, 72, 72); g.strokeRect(-36, -36, 72, 72); g.restore(); } g.lineWidth = 13; g.beginPath(); g.moveTo(46, 110); g.lineTo(250, 110); g.lineTo(226, 456); g.lineTo(70, 456); g.closePath(); g.stroke();
  } else if (kind === 'hayfork') {
    pole(W / 2, 250, H - 20, 26); g.lineWidth = 16; g.strokeStyle = '#5A6072'; g.beginPath(); g.moveTo(100, 60); g.quadraticCurveTo(100, 270, 192, 270); g.quadraticCurveTo(284, 270, 284, 60); g.moveTo(192, 270); g.lineTo(192, 60); g.stroke(); g.strokeStyle = INK; g.lineWidth = 10; g.fillStyle = '#F2C94A'; blob(g, 192, 130, 170, 100, { seed: 5, amp: 0.09 }); g.fill(); g.stroke(); g.strokeStyle = '#C08A1E'; g.lineWidth = 8; for (let i = 0; i < 16; i++) { const a = i * 2.4, x = 192 + Math.cos(a) * 110, y = 130 + Math.sin(a) * 60; g.beginPath(); g.moveTo(x - 32, y + 14 * Math.sin(i)); g.lineTo(x + 32, y - 16 * Math.cos(i)); g.stroke(); }
  } else if (kind === 'saw') {              // long pond saw, T handle on top
    g.lineWidth = 10; g.fillStyle = '#C9D3E0'; g.beginPath(); g.moveTo(96, 90); g.lineTo(150, 90); g.lineTo(168, 610); for (let y = 610; y > 100; y -= 34) { g.lineTo(70, y - 8); g.lineTo(96, y - 26); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#B07A45'; g.beginPath(); g.roundRect(30, 40, 190, 50, 22); g.fill(); g.stroke();
  } else if (kind === 'umbrella') {
    g.lineWidth = 14; pole(W / 2, 60, H - 40, 18, '#8A5A3A'); g.beginPath(); g.moveTo(40, 360); g.quadraticCurveTo(80, 80, W / 2, 70); g.quadraticCurveTo(W - 80, 80, W - 40, 360); for (let i = 4; i > 0; i--) { const x1 = 40 + (i - 1) * 172, x0 = 40 + i * 172; g.quadraticCurveTo((x0 + x1) / 2, 300, x1, 360); } g.closePath(); g.fillStyle = '#D7262E'; g.fill(); g.stroke(); g.fillStyle = '#FBF8F1'; g.beginPath(); g.moveTo(212, 360); g.quadraticCurveTo(230, 160, W / 2, 70); g.quadraticCurveTo(538, 160, 556, 360); g.quadraticCurveTo(470, 300, 384, 360); g.quadraticCurveTo(298, 300, 212, 360); g.closePath(); g.fill(); g.stroke();
  } else if (kind === 'warrant') {
    g.lineWidth = 12; g.fillStyle = '#FFF3D0'; g.fillRect(18, 18, W - 36, H - 36); g.strokeRect(18, 18, W - 36, H - 36); say('UNPAID', 120, W / 2, 130, '#D7262E'); say('$$$', 190, W / 2, 310, '#D7262E'); g.strokeStyle = '#8A8574'; for (const y of [430, 480, 530]) { g.beginPath(); g.moveTo(70, y); g.lineTo(W - 90, y); g.stroke(); }
  } else if (kind === 'moneybag') {
    g.lineWidth = 13; g.fillStyle = '#C98A4A'; g.beginPath(); g.moveTo(140, 120); g.bezierCurveTo(10, 220, 10, 430, 110, 428); g.lineTo(274, 428); g.bezierCurveTo(374, 430, 374, 220, 244, 120); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(140, 120); g.lineTo(100, 30); g.lineTo(284, 30); g.lineTo(244, 120); g.closePath(); g.fill(); g.stroke(); say('$', 220, W / 2, 285, '#F2D24A');
  } else if (kind === 'pocket') {           // an empty pocket turned inside out
    g.lineWidth = 13; g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(60, 20); g.lineTo(196, 20); g.quadraticCurveTo(250, 220, 128, 262); g.quadraticCurveTo(6, 220, 60, 20); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(128, 60); g.lineTo(128, 200); g.stroke();
  } else if (kind === 'hanky') {            // white handkerchief, pinched
    g.lineWidth = 11; g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(50, 60); g.quadraticCurveTo(160, 20, 270, 60); g.quadraticCurveTo(300, 160, 262, 268); g.quadraticCurveTo(220, 240, 190, 296); g.quadraticCurveTo(160, 250, 120, 296); g.quadraticCurveTo(100, 240, 56, 262); g.quadraticCurveTo(20, 160, 50, 60); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 6; g.strokeStyle = '#9FB0C8'; for (const x of [110, 160, 212]) { g.beginPath(); g.moveTo(160 + (x - 160) * 0.4, 80); g.quadraticCurveTo(x, 150, x, 236); g.stroke(); }
  } else if (kind === 'paper') {            // front page
    g.lineWidth = 12; g.fillStyle = '#FFFBEA'; g.fillRect(20, 20, W - 40, H - 40); g.strokeRect(20, 20, W - 40, H - 40);
    say('LONDON NEWS', 62, W / 2, 84, INK, 'Georgia, serif'); g.lineWidth = 7; g.beginPath(); g.moveTo(50, 132); g.lineTo(W - 50, 132); g.stroke();
    say('THE', 120, W / 2, 210); say('GREAT', 200, W / 2, 360); say('STINK', 200, W / 2, 545, '#4E7A1E'); g.beginPath(); g.moveTo(50, 660); g.lineTo(W - 50, 660); g.stroke();
    g.fillStyle = '#C9D27A'; g.fillRect(60, 700, 290, 250); g.strokeRect(60, 700, 290, 250); g.strokeStyle = '#4E7A1E'; g.lineWidth = 15; for (const x of [130, 205, 280]) { g.beginPath(); g.moveTo(x, 920); g.bezierCurveTo(x - 50, 860, x + 50, 800, x, 735); g.stroke(); }
    g.strokeStyle = '#8A8574'; g.lineWidth = 11; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(390, 718 + i * 44); g.lineTo(690 - (i * 53) % 90, 718 + i * 44); g.stroke(); }
  } else if (kind === 'bucket' || kind === 'limebucket') {
    g.lineWidth = 12; g.beginPath(); g.arc(W / 2, 190, 140, Math.PI, 0); g.stroke(); g.fillStyle = kind === 'bucket' ? '#B07A45' : '#AEB8CC'; g.beginPath(); g.moveTo(34, 190); g.lineTo(350, 190); g.lineTo(306, 492); g.lineTo(78, 492); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = kind === 'bucket' ? '#8A6A2E' : '#FFFFFF'; g.beginPath(); g.ellipse(W / 2, 190, 158, 34, 0, 0, 7); g.fill(); g.stroke();
    if (kind === 'limebucket') say('LIME', 96, W / 2, 345, '#26407E'); else { g.lineWidth = 14; g.strokeStyle = '#5A6072'; g.beginPath(); g.moveTo(52, 280); g.lineTo(332, 280); g.moveTo(70, 420); g.lineTo(314, 420); g.stroke(); }
  } else if (kind === 'bag') {              // carpet bag
    g.lineWidth = 14; g.beginPath(); g.arc(W / 2, 120, 76, Math.PI, 0); g.stroke(); g.fillStyle = '#B5323C'; g.beginPath(); g.moveTo(90, 120); g.lineTo(422, 120); g.quadraticCurveTo(500, 260, 478, 424); g.lineTo(34, 424); g.quadraticCurveTo(12, 260, 90, 120); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#F2C230'; for (const [x, y] of [[130, 240], [256, 220], [382, 240], [190, 340], [322, 340]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-26, -26, 52, 52); g.lineWidth = 7; g.strokeRect(-26, -26, 52, 52); g.restore(); } g.lineWidth = 12; g.fillStyle = '#E0A93A'; g.fillRect(90, 106, 332, 30); g.strokeRect(90, 106, 332, 30);
  } else if (kind === 'lantern') {
    g.lineWidth = 11; g.beginPath(); g.arc(W / 2, 80, 44, Math.PI, 0); g.stroke(); g.fillStyle = '#5A6072'; g.beginPath(); g.moveTo(70, 150); g.lineTo(186, 150); g.lineTo(160, 80); g.lineTo(96, 80); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFF0A8'; g.beginPath(); g.roundRect(58, 150, 140, 210, 16); g.fill(); g.stroke(); g.fillStyle = '#FF9A2E'; g.beginPath(); g.moveTo(128, 200); g.quadraticCurveTo(176, 290, 128, 330); g.quadraticCurveTo(80, 290, 128, 200); g.fill(); g.fillStyle = '#5A6072'; g.beginPath(); g.roundRect(44, 360, 168, 48, 10); g.fill(); g.stroke();
  } else if (kind === 'shovel') { g.lineWidth = 11; pole(W / 2, 14, 350, 26); g.fillStyle = '#AEB8CC'; g.beginPath(); g.moveTo(66, 330); g.lineTo(190, 330); g.quadraticCurveTo(196, 460, 128, 500); g.quadraticCurveTo(60, 460, 66, 330); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#B07A45'; g.beginPath(); g.roundRect(80, 10, 96, 28, 12); g.fill(); g.stroke();
  } else if (kind === 'oar') { g.lineWidth = 8; pole(W / 2, 8, 380, 20); g.fillStyle = '#E9C46A'; g.beginPath(); g.roundRect(W / 2 - 36, 350, 72, 154, 30); g.fill(); g.stroke();
  } else if (kind === 'net') {              // butterfly net, hoop on top
    g.lineWidth = 12; pole(W / 2, 330, 1010, 28); g.fillStyle = 'rgba(255,255,255,0.96)'; g.beginPath(); g.moveTo(80, 160); g.quadraticCurveTo(130, 420, 270, 440); g.quadraticCurveTo(400, 400, 432, 160); g.closePath(); g.fill(); g.stroke();
    g.lineWidth = 5; g.strokeStyle = '#8A90A0'; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(80 + i * 59, 170); g.lineTo(190 + i * 26, 425); g.stroke(); } for (const y of [230, 300, 365]) { g.beginPath(); g.moveTo(96 + (y - 160) * 0.25, y); g.lineTo(416 - (y - 160) * 0.25, y); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.ellipse(W / 2, 160, 180, 56, 0, 0, 7); g.stroke(); g.strokeStyle = '#D7262E'; g.lineWidth = 13; g.stroke();
  } else if (kind === 'dividers') {         // drafting compass
    for (const m of [-1, 1]) { g.save(); g.translate(W / 2, 90); g.rotate(m * 0.17); g.lineWidth = 9; g.fillStyle = '#E0A93A'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.lineTo(4, 390); g.lineTo(-4, 390); g.closePath(); g.fill(); g.stroke(); g.restore(); } g.fillStyle = '#AEB8CC'; g.lineWidth = 11; g.beginPath(); g.arc(W / 2, 80, 34, 0, 7); g.fill(); g.stroke(); pole(W / 2, 8, 50, 22, '#AEB8CC');
  } else if (kind === 'pencil') { g.lineWidth = 14; g.fillStyle = '#F2C230'; g.fillRect(100, 60, 56, 330); g.strokeRect(100, 60, 56, 330); g.fillStyle = '#E0505A'; g.fillRect(100, 20, 56, 44); g.strokeRect(100, 20, 56, 44); g.fillStyle = '#F1E4C6'; g.beginPath(); g.moveTo(100, 390); g.lineTo(156, 390); g.lineTo(128, 490); g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.moveTo(118, 456); g.lineTo(138, 456); g.lineTo(128, 490); g.closePath(); g.fill();
  } else if (kind === 'plan') {             // rolled-out sewer plan
    g.lineWidth = 11; g.fillStyle = '#2F5FA8'; g.fillRect(16, 16, W - 32, H - 32); g.strokeRect(16, 16, W - 32, H - 32); g.strokeStyle = '#EAF6FA'; g.lineWidth = 9; g.beginPath(); g.arc(W / 2, H / 2, 130, 0, 7); g.stroke(); g.beginPath(); g.moveTo(60, H / 2); g.lineTo(W - 60, H / 2); g.stroke();
  } else if (kind === 'roller') {                 // long pole, roller head at the bottom
    g.fillStyle = '#B07A45'; g.beginPath(); g.roundRect(W / 2 - 9, 20, 18, H - 120, 8); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(W / 2 - 80, H - 110, 160, 70, 26); g.fill(); g.stroke();
    g.fillStyle = '#EEF2FF'; g.fillRect(W / 2 - 60, H - 95, 120, 8);
  } else if (kind === 'lemonade') {         // glass with straw and lemon
    g.lineWidth = 10;
    g.fillStyle = '#FFF2A0'; g.beginPath(); g.moveTo(58, 170); g.lineTo(198, 170); g.lineTo(180, 470); g.lineTo(76, 470); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.fillRect(84, 200, 16, 220);
    g.strokeStyle = '#D7262E'; g.lineWidth = 16; g.beginPath(); g.moveTo(150, 330); g.lineTo(170, 60); g.lineTo(225, 40); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 9; g.fillStyle = '#F2D23A'; g.beginPath(); g.arc(196, 172, 46, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.stroke();
  } else if (kind === 'clump') {            // grass clump held by the crown, white roots hanging
    g.strokeStyle = INK; g.lineCap = 'round';
    const rootsP = [[-70, 250], [-40, 330], [-12, 240], [18, 350], [48, 280], [78, 220]];
    for (const [w0, col] of [[17, INK], [8, '#FBF3DC']]) { g.lineWidth = w0; g.strokeStyle = col;
      rootsP.forEach(([dx, len], i) => { g.beginPath(); g.moveTo(W / 2 + dx * 0.4, 230); g.quadraticCurveTo(W / 2 + dx * 1.3, 230 + len * 0.5, W / 2 + dx + Math.sin(i * 2) * 16, Math.min(496, 230 + len * 0.78)); g.stroke(); }); }
    g.strokeStyle = INK; g.lineWidth = 7;
    for (let i = -4; i <= 4; i++) { g.fillStyle = i % 2 ? '#7DAA3C' : '#B9C04A'; g.beginPath(); g.moveTo(W / 2 + i * 9 - 10, 215); g.quadraticCurveTo(W / 2 + i * 16, 110, W / 2 + i * 27, 18 + Math.abs(i) * 16); g.quadraticCurveTo(W / 2 + i * 22 + 10, 120, W / 2 + i * 9 + 12, 215); g.closePath(); g.fill(); g.stroke(); }
    blob(g, W / 2, 226, 74, 34, { seed: 4, amp: 0.05 }); g.fillStyle = '#5A3420'; g.fill(); g.stroke();
  } else if (kind === 'watch') {            // pocket watch on a chain
    g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(W / 2, 10); g.lineTo(W / 2, 170); g.stroke();
    g.strokeStyle = '#E0A93A'; g.lineWidth = 9; g.setLineDash([16, 10]); g.beginPath(); g.moveTo(W / 2, 10); g.lineTo(W / 2, 170); g.stroke(); g.setLineDash([]);
    g.strokeStyle = INK; g.lineWidth = 11; g.fillStyle = '#E0A93A'; g.beginPath(); g.arc(W / 2, 310, 116, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(W / 2, 310, 86, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
    g.lineWidth = 12; g.beginPath(); g.moveTo(W / 2, 248); g.lineTo(W / 2, 310); g.lineTo(W / 2 + 44, 332); g.stroke();
  } else if (kind === 'pen') {
    g.translate(W / 2, 0); g.lineWidth = 14; g.fillStyle = '#2F6FC8'; g.beginPath(); g.roundRect(-28, 30, 56, 330, 24); g.fill(); g.stroke();
    g.fillStyle = '#E0A93A'; g.beginPath(); g.moveTo(-28, 360); g.lineTo(28, 360); g.lineTo(0, 480); g.closePath(); g.fill(); g.stroke(); g.fillRect(-28, 180, 56, 26); g.strokeRect(-28, 180, 56, 26);
  } else if (kind === 'gavel') {            // handle down, head on top
    g.lineWidth = 12; g.fillStyle = '#C98A4A'; g.beginPath(); g.roundRect(W / 2 - 17, 150, 34, 346, 14); g.fill(); g.stroke();
    g.fillStyle = '#8A4A26'; g.beginPath(); g.roundRect(14, 34, 228, 136, 22); g.fill(); g.stroke();
    g.fillStyle = '#E0A93A'; g.fillRect(50, 34, 26, 136); g.strokeRect(50, 34, 26, 136); g.fillRect(180, 34, 26, 136); g.strokeRect(180, 34, 26, 136);
  } else if (kind === 'sheet') {            // a page of county numbers
    g.lineWidth = 10; g.fillStyle = '#FFFDF4'; g.beginPath(); g.roundRect(20, 90, 216, 330, 8); g.fill(); g.stroke();
    g.lineWidth = 9; g.strokeStyle = '#6E8FD0'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(50, 180 + i * 38); g.lineTo(140 + (i * 37) % 60, 180 + i * 38); g.stroke(); }
    g.strokeStyle = '#D7262E'; g.lineWidth = 14; g.beginPath(); g.moveTo(50, 135); g.lineTo(206, 135); g.stroke();
  } else if (kind === 'dirt') {             // handful of loose dirt
    g.fillStyle = '#7A4726'; g.lineWidth = 9; g.beginPath(); g.moveTo(24, 330); g.quadraticCurveTo(60, 200, 130, 190); g.quadraticCurveTo(200, 200, 232, 330); g.quadraticCurveTo(128, 372, 24, 330); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#A5703E'; for (const [x, y] of [[90, 270], [140, 240], [170, 300], [110, 320]]) { g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); }
  } else if (kind === 'case') {             // briefcase
    g.lineWidth = 11; g.beginPath(); g.arc(W / 2, 196, 38, Math.PI, 0); g.stroke();
    g.fillStyle = '#C98A4A'; g.beginPath(); g.roundRect(16, 200, 224, 190, 20); g.fill(); g.stroke(); g.fillStyle = '#E0A93A'; g.fillRect(108, 250, 40, 34); g.strokeRect(108, 250, 40, 34);
  }
  return toTexture(c);
}

// ---------- RIG ----------
export function part(tex, w, h, z = 0) {
  const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.z = z; m.castShadow = true; m.receiveShadow = false;
  return m;
}
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide });
function limb(len, thick, z) {
  const geo = new THREE.PlaneGeometry(thick, len + thick); geo.translate(0, -len / 2, 0);
  const m = new THREE.Mesh(geo, inkMat); m.position.z = z; m.castShadow = true; return m;
}

export function makePuppet({ kind, head = '#FBF8F1', hat, mustache = false, monocle = false, glasses = false, seed = 1, scale = 1 }) {
  const root = new THREE.Group(), puppet = new THREE.Group(); root.add(puppet);
  root.scale.setScalar(scale);
  const legs = [], arms = [];
  for (const sx of [-1, 1]) {
    const leg = limb(0.43, 0.024, 0); leg.position.set(sx * 0.07, 0.46, 0); puppet.add(leg);
    const shoe = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), inkMat); shoe.scale.set(1.5, 0.8, 1); shoe.position.set(sx * 0.02, -0.43, 0.001); shoe.castShadow = true; leg.add(shoe);
    legs.push(leg);
    const upper = limb(0.22, 0.024, 0.008); upper.position.set(sx * 0.14, 1.0, 0.008);
    const lower = limb(0.21, 0.024, 0.0005); lower.position.y = -0.22; upper.add(lower);
    const hand = new THREE.Group(); hand.position.y = -0.21; lower.add(hand);
    puppet.add(upper); arms.push({ upper, lower, hand });
  }
  const body = part(bodyTexture(kind, seed), BODY_W, BODY_H, 0.004); body.position.y = 0.42 + BODY_H / 2 - 0.02; puppet.add(body);
  const headG = new THREE.Group(); headG.position.set(0, 1.07, 0.012); puppet.add(headG);
  const headP = part(headTexture(head, seed), 0.5, 0.5); headP.position.y = 0.22; headG.add(headP);
  const face = part(faceTexture('neutral', { mustache, monocle, glasses }), 0.5, 0.5, 0.002); face.position.y = 0.22; face.castShadow = false; headG.add(face);
  let hatM = null; if (hat) { hatM = part(hatTexture(hat), HAT_S, HAT_S, 0.004); hatM.position.y = 0.22; headG.add(hatM); }
  const P = {
    root, puppet, legs, arms, headG, body, face, hat: hatM, mustache, props: {},
    pose: {}, expr: 'neutral',
    setFace(expr) { if (expr !== this.expr) { this.expr = expr; face.material.map = faceTexture(expr, { mustache, monocle, glasses }); face.material.needsUpdate = true; } },
    holdProp(kind, side, { w = 0.18, h = 0.36, x = 0, y = -0.12, rot = 0 } = {}) {
      const m = part(propTexture(kind), w, h, 0.006); m.position.set(x, y, 0.006); m.rotation.z = rot;
      arms[side].hand.add(m); this.props[kind] = m; return m;
    },
  };
  return P;
}

// Per-frame puppet animation (§2.3). pose fields are all optional.
// { walk: steps/s, armL/armR: deg (0 = hanging), elbowL/elbowR: deg, lean: deg, tilt: deg,
//   laugh: bool, talk: bool (mouth flap between expr and exprTalk), blink: bool, hitAt: sec }
export function animatePuppet(P, t) {
  const p = P.pose, pu = P.puppet, d = THREE.MathUtils.degToRad;
  const breathe = 1 + 0.012 * Math.sin(t * Math.PI * 2 * 0.5 + P.root.id);
  let sx = 1, sy = breathe, bob = 0, headRot = d(2) * Math.sin(t * Math.PI * 2 * 0.3 + P.root.id);
  if (p.walk) {
    const ph = t * Math.PI * p.walk * 1.0;
    P.legs[0].rotation.z = d(22) * Math.sin(ph); P.legs[1].rotation.z = -d(22) * Math.sin(ph);
    bob = 0.02 * Math.abs(Math.sin(ph));
  } else { P.legs[0].rotation.z = d(3); P.legs[1].rotation.z = -d(3); }
  P.legs.forEach((l) => { l.visible = !P.pose.noLegs; });
  if (p.laugh) {
    headRot += d(6) * Math.sin(t * Math.PI * 2 * 6);
    sy *= 1 + 0.02 * Math.sin(t * Math.PI * 2 * 3); bob += 0.012 * Math.abs(Math.sin(t * Math.PI * 2 * 3));
  }
  if (p.talk) headRot += d(3) * Math.sin(t * Math.PI * 2 * 3.5);
  if (p.hitAt !== undefined) {               // 3-frame squash on the motivating word
    const k = (t - p.hitAt) * 30;
    if (k >= 0 && k < 3) { sy *= 0.94; sx = 1.04; }
  }
  pu.scale.set(sx, sy, 1); pu.position.y = bob;
  pu.rotation.x = d(p.lean || 0);
  P.headG.rotation.z = headRot + d(p.tilt || 0);
  const arm = (i, a, e) => { P.arms[i].upper.rotation.z = d(a || 0); P.arms[i].lower.rotation.z = d(e || 0); };
  const swing = p.walk ? 18 * Math.sin(t * Math.PI * p.walk) : 0;
  arm(0, -(p.armL ?? 8) + swing, -(p.elbowL ?? 0));
  arm(1, (p.armR ?? 8) + swing, (p.elbowR ?? 0));
  let expr = p.expr || 'neutral';
  if (p.talk && Math.floor(t * 7) % 2 === 0) expr = p.exprTalk || expr;
  if (p.blink && (expr === 'neutral' || expr === 'smug')) {
    const period = 2.7 + (P.root.id % 3) * 0.6, ph = (t + P.root.id * 0.37) % period;
    if (ph < 2 / 30) expr = 'blink';
  }
  P.setFace(expr);
}

// Cylindrical billboard: face the camera, stay upright.
const _v = new THREE.Vector3();
export function billboard(P, camera) {
  P.root.getWorldPosition(_v);
  P.root.rotation.y = Math.atan2(camera.position.x - _v.x, camera.position.z - _v.z);
}

// Scene tint: the only way light touches a character.
export function setTint(P, hex, gain = 1) {
  P.root.traverse(o => { if (o.isMesh && o.material.map) o.material.color.set(hex).multiplyScalar(gain); });
}
