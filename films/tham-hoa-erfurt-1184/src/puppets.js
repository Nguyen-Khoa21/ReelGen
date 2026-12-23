// Flat 2D ink stickmen (STYLE_GUIDE §2): canvas-drawn parts on unlit planes, scene-tinted, shadow-casting.
import * as THREE from 'three';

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
export function faceTexture(expr, { mustache = false, monocle = false } = {}) {
  const key = expr + (mustache ? '+' + mustache : '') + (monocle ? '+o' : '');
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
  if (monocle) { g.strokeStyle = '#E0A93A'; g.lineWidth = s * 0.022; g.beginPath(); g.arc(cx + ex, ey, s * 0.088, 0, 7); g.stroke(); g.lineWidth = s * 0.01; g.beginPath(); g.moveTo(cx + ex + s * 0.08, ey + s * 0.04); g.quadraticCurveTo(cx + ex + s * 0.14, ey + s * 0.2, cx + ex + s * 0.1, s * 0.86); g.stroke(); g.strokeStyle = INK; }
  if (mustache === 'walrus') {              // Bazalgette's big drooping moustache
    g.fillStyle = '#4A2E20'; g.lineWidth = s * 0.014; g.beginPath(); g.moveTo(cx, s * 0.56);
    g.bezierCurveTo(cx - s * 0.12, s * 0.52, cx - s * 0.24, s * 0.6, cx - s * 0.25, s * 0.73); g.bezierCurveTo(cx - s * 0.18, s * 0.7, cx - s * 0.1, s * 0.69, cx, s * 0.635);
    g.bezierCurveTo(cx + s * 0.1, s * 0.69, cx + s * 0.18, s * 0.7, cx + s * 0.25, s * 0.73); g.bezierCurveTo(cx + s * 0.24, s * 0.6, cx + s * 0.12, s * 0.52, cx, s * 0.56); g.fill(); g.stroke(); g.fillStyle = INK;
  } else if (mustache === 'beard' || mustache === 'beardG') {      // thin moustache and a long pointed beard under the mouth
    g.fillStyle = mustache === 'beard' ? '#2A2230' : '#B9BCC8'; g.lineWidth = s * 0.014;
    for (const m of [-1, 1]) { g.beginPath(); g.moveTo(cx, s * 0.585); g.bezierCurveTo(cx + m * s * 0.1, s * 0.555, cx + m * s * 0.2, s * 0.6, cx + m * s * 0.215, s * 0.76); g.bezierCurveTo(cx + m * s * 0.16, s * 0.65, cx + m * s * 0.08, s * 0.625, cx, s * 0.62); g.closePath(); g.fill(); g.stroke(); }
    g.beginPath(); g.moveTo(cx - s * 0.1, s * 0.775); g.quadraticCurveTo(cx, s * 0.75, cx + s * 0.1, s * 0.775); g.quadraticCurveTo(cx + s * 0.08, s * 0.9, cx, s * 0.985); g.quadraticCurveTo(cx - s * 0.08, s * 0.9, cx - s * 0.1, s * 0.775); g.fill(); g.stroke(); g.fillStyle = INK;
  } else if (/^full/.test(mustache)) {         // full beard hugging the jaw, mouth left open; M = matted with muck
    const col = { full: '#7A4522', fullG: '#C9CDD6', fullM: '#5E3F1E', fullGM: '#8E8468' }[mustache]; g.fillStyle = col; g.lineWidth = s * 0.016;
    g.beginPath(); g.moveTo(cx - s * 0.455, s * 0.47); g.quadraticCurveTo(cx - s * 0.36, s * 0.6, cx - s * 0.2, s * 0.57); g.quadraticCurveTo(cx - s * 0.08, s * 0.535, cx, s * 0.575); g.quadraticCurveTo(cx + s * 0.08, s * 0.535, cx + s * 0.2, s * 0.57); g.quadraticCurveTo(cx + s * 0.36, s * 0.6, cx + s * 0.455, s * 0.47);
    g.quadraticCurveTo(cx + s * 0.46, s * 0.8, cx + s * 0.2, s * 0.93); g.quadraticCurveTo(cx + s * 0.08, s * 1.0, cx, s * 0.985); g.quadraticCurveTo(cx - s * 0.08, s * 1.0, cx - s * 0.2, s * 0.93); g.quadraticCurveTo(cx - s * 0.46, s * 0.8, cx - s * 0.455, s * 0.47); g.closePath();
    g.moveTo(cx + s * 0.155, s * 0.695); g.ellipse(cx, s * 0.695, s * 0.155, s * 0.085, 0, 0, Math.PI * 2, true); g.fill('evenodd'); g.stroke();
    g.lineWidth = s * 0.008; for (const m of [-1, 1]) for (const [a, b] of [[0.3, 0.7], [0.24, 0.8], [0.12, 0.86]]) { g.beginPath(); g.moveTo(cx + m * a * s, b * s); g.quadraticCurveTo(cx + m * (a - 0.02) * s, (b + 0.05) * s, cx + m * (a - 0.07) * s, (b + 0.07) * s); g.stroke(); } g.fillStyle = INK;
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
const COATS = { baz: ['#1F7F8C', '#F2C230', '#FBF8F1', '#F2C230'], snow: ['#8E2438', '#F1E4C6', '#FBF8F1', '#E0A93A'], coatBlack: ['#2E3040', '#B9C0D0', '#D7262E', '#8A90A0'],
  coatGrey: ['#6A7086', '#8E2F3A', '#FBF8F1', '#E0A93A'], coatPlum: ['#6A3A66', '#E0A93A', '#FBF8F1', '#E0A93A'], coatNavy: ['#2B3F7A', '#FBF8F1', '#D7262E', '#E0A93A'], coatBrown: ['#7A4E30', '#3FA06A', '#FBF8F1', '#E0A93A'] };
// heraldic lion rampant, facing left, r = half height
export function lionPath(g, r) {
  const P = [[-0.1, -1], [-0.5, -0.92], [-0.62, -0.66], [-0.4, -0.52], [-0.42, -0.36], [-0.9, -0.52], [-0.95, -0.34], [-0.46, -0.08], [-0.86, 0.02], [-0.84, 0.2], [-0.34, 0.16], [-0.24, 0.4], [-0.62, 0.62], [-0.66, 0.98], [-0.3, 0.98], [-0.3, 0.76], [0.06, 0.56], [0.2, 0.72], [0.1, 0.98], [0.46, 0.98], [0.52, 0.6], [0.4, 0.3], [0.44, 0.1], [0.78, 0.0], [0.66, -0.4], [0.86, -0.78], [0.62, -0.9], [0.44, -0.42], [0.52, -0.12], [0.34, -0.1], [0.26, -0.6]];
  g.beginPath(); P.forEach(([x, y], i) => { const [nx, ny] = P[(i + 1) % P.length], mx = (x + nx) / 2 * r, my = (y + ny) / 2 * r; if (!i) g.moveTo(mx, my); else g.quadraticCurveTo(x * r, y * r, mx, my); }); g.closePath();
}
function bodyTexture(kind0, seed) {
  const [kind, mud] = kind0.split(':');
  const W = 256, H = 512, [c, g] = canvas2d(W, H), lw = INK_M * W / BODY_W;
  const shape = () => blob(g, W / 2, H / 2, W / 2 - lw, H / 2 - lw, { seed, n: 2.5, taper: 0.07, amp: 0.008 });
  shape(); g.save(); g.clip();
  const fillAll = (col) => { g.fillStyle = col; g.fillRect(0, 0, W, H); };
  const line = (x0, y0, x1, y1, w = lw * 0.7, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  switch (kind) {


    // ---- Germany, 1184 ----
    case 'giammuc': {                       // archbishop: white alb, purple chasuble, white pallium with crosses
      fillAll('#F4EEDC'); for (const x of [0.2, 0.4, 0.6, 0.8]) line(W * x, H * 0.8, W * x, H, lw * 0.4, '#B9AE93');
      g.beginPath(); g.moveTo(-10, -10); g.lineTo(W + 10, -10); g.lineTo(W + 10, H * 0.6); g.quadraticCurveTo(W * 0.5, H * 1.0, -10, H * 0.6); g.closePath(); g.fillStyle = '#6E2F8E'; g.fill(); g.lineWidth = lw * 1.5; g.strokeStyle = '#F0B63A'; g.stroke(); g.lineWidth = lw * 0.4; g.strokeStyle = INK; g.stroke();
      line(W * 0.5, H * 0.16, W * 0.5, H * 0.72, W * 0.15 + lw); line(W * 0.5, H * 0.16, W * 0.5, H * 0.72, W * 0.15, '#FBF6E6');
      g.lineWidth = W * 0.14 + lw; g.strokeStyle = INK; g.beginPath(); g.ellipse(W * 0.5, -H * 0.02, W * 0.34, H * 0.18, 0, 0, 7); g.stroke(); g.lineWidth = W * 0.14; g.strokeStyle = '#FBF6E6'; g.stroke();
      for (const [x, y] of [[0.5, 0.17], [0.5, 0.36], [0.5, 0.55]]) { line(W * x - 13, H * y, W * x + 13, H * y, 8, '#2A2230'); line(W * x, H * y - 15, W * x, H * y + 15, 8, '#2A2230'); } break; }
    case 'landgrave': {                     // blue surcoat, lion barred red and white, over mail
      fillAll('#A9B2BE'); g.lineWidth = lw * 0.35; g.strokeStyle = '#5C6572'; for (let y = 0; y < 26; y++) for (let x = 0; x < 13; x++) { g.beginPath(); g.arc(x * 21 + (y % 2) * 10, y * 20, 9, 0.2, 2.9); g.stroke(); }
      g.beginPath(); g.moveTo(W * 0.16, -5); g.lineTo(W * 0.1, H * 0.94); g.lineTo(W * 0.9, H * 0.94); g.lineTo(W * 0.84, -5); g.closePath(); g.fillStyle = '#2458B0'; g.fill(); g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.stroke();
      g.save(); g.translate(W * 0.5, H * 0.29); lionPath(g, 62); g.fillStyle = '#FBF6E6'; g.fill(); g.save(); g.clip(); g.fillStyle = '#D8323A'; for (let k = -4; k < 5; k++) g.fillRect(-90, k * 30, 180, 15); g.restore(); g.lineWidth = lw * 0.55; g.stroke(); g.restore();
      g.fillStyle = '#6A3A20'; g.fillRect(0, H * 0.56, W, H * 0.07); line(0, H * 0.56, W, H * 0.56, lw * 0.6); line(0, H * 0.63, W, H * 0.63, lw * 0.6); g.fillStyle = '#F0B63A'; g.beginPath(); g.roundRect(W * 0.43, H * 0.545, W * 0.14, H * 0.1, 6); g.fill(); g.lineWidth = lw * 0.6; g.stroke(); line(W * 0.5, H * 0.66, W * 0.5, H * 0.94, lw * 0.5); break; }
    case 'kingH': {                         // red tunic, gold bands, ermine shoulder cape
      fillAll('#C8242E'); g.fillStyle = '#F2BE3A'; for (const y of [0.52, 0.88]) { g.fillRect(0, H * y, W, H * 0.07); line(0, H * y, W, H * y, lw * 0.6); line(0, H * (y + 0.07), W, H * (y + 0.07), lw * 0.6); }
      g.fillRect(W * 0.43, H * 0.1, W * 0.14, H * 0.8); line(W * 0.43, H * 0.1, W * 0.43, H, lw * 0.6); line(W * 0.57, H * 0.1, W * 0.57, H, lw * 0.6);
      g.fillStyle = '#2F6FC8'; g.lineWidth = lw * 0.5; for (const y of [0.4, 0.555, 0.7, 0.8]) { g.beginPath(); g.ellipse(W * 0.5, H * y, 10, 12, 0, 0, 7); g.fill(); g.stroke(); }
      g.beginPath(); g.moveTo(-9, -9); g.lineTo(W + 9, -9); g.lineTo(W + 9, H * 0.2); g.quadraticCurveTo(W * 0.5, H * 0.42, -9, H * 0.2); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = lw * 0.8; g.stroke();
      g.fillStyle = INK; for (const [x, y] of [[0.14, 0.09], [0.32, 0.16], [0.5, 0.11], [0.68, 0.17], [0.86, 0.09], [0.22, 0.24], [0.42, 0.25], [0.6, 0.27], [0.8, 0.23], [0.3, 0.05], [0.7, 0.05]]) { g.beginPath(); g.moveTo(W * x, H * y - 12); g.lineTo(W * x + 6, H * y + 10); g.lineTo(W * x - 6, H * y + 10); g.fill(); } break; }
    case 'nbGreen': case 'nbPlum': case 'nbTeal': case 'nbRust': case 'nbGrey': case 'nbOchre': case 'servant': {     // belted tunic, trimmed hem, cloak pinned at one shoulder
      const [top, trim, cloak, belt] = { nbGreen: ['#3F8A4E', '#F0C860', '#7A2A3A', '#5A3420'], nbPlum: ['#8A3568', '#F3D9A0', '#2E4A7A', '#3A2430'], nbTeal: ['#1F7F8C', '#F2C230', '#A8482E', '#5A3420'], nbRust: ['#C05A2C', '#F6E3B4', '#3A5A48', '#4A2A1C'], nbGrey: ['#6E7F9A', '#E9D2A0', '#5A2E5E', '#3A2A20'], nbOchre: ['#D59A30', '#8A2B2B', '#35568C', '#5A3420'], servant: ['#B08A5E', '#8A6A48', null, '#5A3420'] }[kind];
      fillAll(top); g.fillStyle = trim; g.fillRect(0, H * 0.87, W, H * 0.06); line(0, H * 0.87, W, H * 0.87, lw * 0.6); line(0, H * 0.93, W, H * 0.93, lw * 0.6);
      for (const x of [0.3, 0.5, 0.7]) line(W * x, H * 0.64, W * x + (x - 0.5) * 40, H * 0.87, lw * 0.45);
      g.fillStyle = trim; g.beginPath(); g.ellipse(W * 0.5, 0, W * 0.27, H * 0.1, 0, 0, 7); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke();
      if (cloak) { g.fillStyle = cloak; g.beginPath(); g.moveTo(-9, -9); g.lineTo(W * 0.72, -9); g.quadraticCurveTo(W * 0.62, H * 0.2, W * 0.28, H * 0.34); g.quadraticCurveTo(W * 0.12, H * 0.6, W * 0.2, H + 9); g.lineTo(-9, H + 9); g.closePath(); g.fill(); g.lineWidth = lw * 0.8; g.stroke(); g.fillStyle = '#F2BE3A'; g.beginPath(); g.arc(W * 0.68, H * 0.11, 17, 0, 7); g.fill(); g.lineWidth = lw * 0.6; g.stroke(); }
      g.fillStyle = belt; g.fillRect(cloak ? W * 0.16 : 0, H * 0.56, W, H * 0.065); line(cloak ? W * 0.16 : 0, H * 0.56, W, H * 0.56, lw * 0.6); line(cloak ? W * 0.16 : 0, H * 0.625, W, H * 0.625, lw * 0.6); g.fillStyle = '#F2BE3A'; g.beginPath(); g.roundRect(W * 0.5, H * 0.55, 34, H * 0.085, 5); g.fill(); g.stroke(); break; }
    case 'soldierE': {                      // mail shirt, red and white surcoat
      fillAll('#A9B2BE'); g.lineWidth = lw * 0.35; g.strokeStyle = '#5C6572'; for (let y = 0; y < 26; y++) for (let x = 0; x < 13; x++) { g.beginPath(); g.arc(x * 21 + (y % 2) * 10, y * 20, 9, 0.2, 2.9); g.stroke(); }
      g.fillStyle = '#C8323A'; g.fillRect(W * 0.18, 0, W * 0.32, H * 0.9); g.fillStyle = '#F6E9C8'; g.fillRect(W * 0.5, 0, W * 0.32, H * 0.9); g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.strokeRect(W * 0.18, -9, W * 0.64, H * 0.9 + 9); g.fillStyle = '#5A3420'; g.fillRect(0, H * 0.55, W, H * 0.07); line(0, H * 0.55, W, H * 0.55, lw * 0.6); line(0, H * 0.62, W, H * 0.62, lw * 0.6); break; }
    // ---- medieval Đại Việt (Trần - Hồ) ----
    case 'glBrown': case 'glBlue': case 'glTan': case 'glGreen': case 'glRed': case 'glGrey': case 'vuaTran': case 'hoLy': case 'hoLyVua': case 'nhuCai': case 'linhTran': {   // cross-collared tunics and robes
      const [top, low, trim, sash, robe] = { glBrown: ['#8A5A3A', '#4A3A34', '#E9D2A0', '#C9A466'], glBlue: ['#2F5F9E', '#2E3450', '#E9D2A0', '#C8583A'], glTan: ['#D0A868', '#6A4A34', '#8A3A2E', '#7A3A2A'], glGreen: ['#4E8A5A', '#3A4034', '#F0E0B0', '#8A5A3A'], glRed: ['#A83A4A', '#3A2A40', '#F6E3B4', '#3E9A78'], glGrey: ['#6E7F8E', '#3A3440', '#E4D6B8', '#5A4630'],
        vuaTran: ['#F2C230', '#F2C230', '#C8322E', '#3E9A78', 1], hoLy: ['#4A2456', '#4A2456', '#F0B63A', '#C8322E', 1], hoLyVua: ['#8E1F2A', '#8E1F2A', '#F0B63A', '#262838', 1], nhuCai: ['#B8783A', '#4A3A34', '#F3E2B8', '#2A2430'], linhTran: ['#A8402E', '#33415E', '#F0C860', '#5A3420'] }[kind]; fillAll(top);
      if (!robe) { g.fillStyle = low; g.fillRect(0, H * 0.72, W, H); line(0, H * 0.72, W, H * 0.72, lw * 0.8); line(W * 0.5, H * 0.74, W * 0.5, H, lw * 0.6); }
      const band = (x0, y0, x1, y1, w, col) => { line(x0, y0, x1, y1, w + lw * 0.9); line(x0, y0, x1, y1, w, col); };
      band(W * 0.24, -10, W * 0.56, H * 0.27, W * 0.1, trim); band(W * 0.78, -10, W * 0.2, H * 0.52, W * 0.1, trim);
      if (kind === 'linhTran') { g.fillStyle = '#6A4630'; g.strokeStyle = INK; g.lineWidth = lw * 0.6; for (let r = 0; r < 3; r++) for (let q = 0; q < 5; q++) { g.beginPath(); g.roundRect(W * (0.1 + q * 0.165), H * (0.2 + r * 0.1), W * 0.15, H * 0.09, 8); g.fill(); g.stroke(); } }
      if (kind === 'nhuCai') { g.fillStyle = '#E0A85E'; g.strokeStyle = INK; g.lineWidth = lw * 0.5; for (const [x, y] of [[0.16, 0.24], [0.8, 0.3], [0.14, 0.42], [0.86, 0.44], [0.68, 0.2]]) { g.beginPath(); g.ellipse(W * x, H * y, 13, 18, 0.4, 0, 7); g.fillStyle = '#6A3A20'; g.fill(); } }
      g.fillStyle = sash; g.fillRect(0, H * 0.53, W, H * 0.085); line(0, H * 0.53, W, H * 0.53, lw * 0.6); line(0, H * 0.615, W, H * 0.615, lw * 0.6);
      if (robe) { g.lineWidth = lw * 0.6; g.strokeStyle = INK; for (const x of [0.22, 0.5, 0.78]) { g.fillStyle = trim; g.beginPath(); g.roundRect(W * x - 15, H * 0.54, 30, H * 0.064, 5); g.fill(); g.stroke(); } g.fillStyle = trim; g.fillRect(0, H * 0.88, W, H * 0.045); line(0, H * 0.88, W, H * 0.88, lw * 0.5); line(0, H * 0.925, W, H * 0.925, lw * 0.5);
        g.strokeStyle = trim; g.lineWidth = lw * 0.55; for (const [x, y] of [[0.26, 0.72], [0.74, 0.72], [0.5, 0.79]]) { g.beginPath(); g.arc(W * x, H * y, 17, 0.4, 5.6); g.stroke(); g.beginPath(); g.arc(W * x + 5, H * y, 7, 2, 7); g.stroke(); } }
      else { line(W * 0.62, H * 0.57, W * 0.72, H * 0.74, W * 0.07 + lw * 0.7); line(W * 0.62, H * 0.57, W * 0.72, H * 0.74, W * 0.07, sash); }
      break; }
    case 'quanDo': case 'quanLam': case 'quanLuc': {       // round-collared court robe with a jade belt
      const top = { quanDo: '#B8322C', quanLam: '#24598C', quanLuc: '#2F7A5A' }[kind]; fillAll(top); g.strokeStyle = INK; g.lineWidth = lw * 0.6; g.fillStyle = '#FBF8F1'; g.beginPath(); g.ellipse(W * 0.5, 0, W * 0.27, H * 0.075, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = lw * 1.1; g.strokeStyle = '#F0B63A'; g.beginPath(); g.ellipse(W * 0.5, 0, W * 0.34, H * 0.1, 0, 0, 7); g.stroke();
      line(W * 0.76, H * 0.06, W * 0.7, H * 0.55, lw * 0.5); g.fillStyle = '#262838'; g.fillRect(0, H * 0.52, W, H * 0.08); g.strokeStyle = INK; g.lineWidth = lw * 0.5; for (const x of [0.14, 0.32, 0.5, 0.68, 0.86]) { g.fillStyle = '#9FD8B0'; g.beginPath(); g.roundRect(W * x - 13, H * 0.53, 26, H * 0.06, 5); g.fill(); g.stroke(); }
      line(W * 0.5, H * 0.62, W * 0.5, H, lw * 0.5); g.fillStyle = shade2(top, 0.72); g.fillRect(0, H * 0.9, W, H * 0.1); line(0, H * 0.9, W, H * 0.9, lw * 0.5); break; }
    // ---- Lịch Sử Diệu Kỳ ----
    case 'bablue': case 'babrown': case 'batan': case 'bagrey': {          // áo bà ba: buttoned tunic over loose trousers
      const [top, pants] = { bablue: ['#2F4F9E', '#4A3A28'], babrown: ['#8A5A3A', '#3A3440'], batan: ['#C9A466', '#5A4630'], bagrey: ['#6E7F8E', '#3A3440'] }[kind]; fillAll(top);
      g.fillStyle = pants; g.fillRect(0, H * 0.72, W, H); line(0, H * 0.72, W, H * 0.72, lw * 0.8); line(W * 0.5, H * 0.74, W * 0.5, H, lw * 0.6);
      g.fillStyle = shade2(top, 1.25); g.beginPath(); g.moveTo(W * 0.32, 0); g.lineTo(W * 0.5, H * 0.13); g.lineTo(W * 0.68, 0); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke();
      line(W * 0.5, H * 0.13, W * 0.5, H * 0.72, lw * 0.6);
      for (const y of [0.22, 0.34, 0.46, 0.58]) { g.fillStyle = '#F3E2B8'; g.beginPath(); g.arc(W * 0.5, H * y, lw * 0.6, 0, 7); g.fill(); g.lineWidth = lw * 0.3; g.stroke(); }
      for (const x of [0.17, 0.62]) { g.fillStyle = shade2(top, 0.85); g.fillRect(W * x, H * 0.5, W * 0.22, H * 0.13); g.lineWidth = lw * 0.5; g.strokeRect(W * x, H * 0.5, W * 0.22, H * 0.13); }
      break; }
    case 'tuthan':          // áo tứ thân: maroon panels, cream yếm, green sash
      fillAll('#F6EBD2');
      g.fillStyle = '#8E2B4C'; for (const m of [1, -1]) { const X = (u) => W * (0.5 + m * u); g.beginPath(); g.moveTo(X(0.24), 0); g.lineTo(X(0.16), H * 0.5); g.lineTo(X(0.2), H); g.lineTo(X(0.6), H); g.lineTo(X(0.6), 0); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.stroke(); }
      g.fillStyle = '#2A2430'; g.fillRect(W * 0.34, H * 0.6, W * 0.32, H); line(W * 0.34, H * 0.6, W * 0.32, H, lw * 0.6); line(W * 0.66, H * 0.6, W * 0.68, H, lw * 0.6);
      g.fillStyle = '#3FA06A'; g.fillRect(0, H * 0.44, W, H * 0.09); line(0, H * 0.44, W, H * 0.44, lw * 0.6); line(0, H * 0.53, W, H * 0.53, lw * 0.6);
      g.fillStyle = '#3FA06A'; g.beginPath(); g.moveTo(W * 0.44, H * 0.5); g.lineTo(W * 0.36, H * 0.82); g.lineTo(W * 0.48, H * 0.8); g.lineTo(W * 0.52, H * 0.5); g.closePath(); g.fill(); g.lineWidth = lw * 0.5; g.stroke();
      break;
    case 'linen': case 'linenNavy': case 'khaki': {    // colonial suit: high buttoned jacket
      const [col, crav, sash] = { linen: ['#F4F1EA', '#D7262E', null], linenNavy: ['#E9DDC0', '#26407E', '#26407E'], khaki: ['#C8A468', '#7A2440', null] }[kind]; fillAll(col);
      g.lineWidth = lw * 0.6; g.strokeStyle = INK; g.fillStyle = shade2(col, 0.86); for (const m of [1, -1]) { const X = (u) => W * (0.5 + m * u); g.beginPath(); g.moveTo(X(0.26), 0); g.lineTo(X(0.36), H * 0.12); g.lineTo(X(0.03), H * 0.34); g.lineTo(X(0.1), 0); g.closePath(); g.fill(); g.stroke(); }
      line(W * 0.5, H * 0.34, W * 0.5, H * 0.8, lw * 0.6); line(0, H * 0.8, W, H * 0.8, lw * 0.7); line(W * 0.5, H * 0.8, W * 0.5, H, lw * 0.6);
      g.fillStyle = crav; g.beginPath(); g.moveTo(W * 0.4, 0); g.lineTo(W * 0.6, 0); g.lineTo(W * 0.56, H * 0.26); g.lineTo(W * 0.5, H * 0.31); g.lineTo(W * 0.44, H * 0.26); g.closePath(); g.fill(); g.stroke();
      for (const y of [0.42, 0.52, 0.62, 0.72]) for (const x of [0.38, 0.62]) { g.fillStyle = '#E0A93A'; g.beginPath(); g.arc(W * x, H * y, lw * 0.75, 0, 7); g.fill(); g.lineWidth = lw * 0.35; g.stroke(); }
      g.lineWidth = lw * 0.5; g.fillStyle = shade2(col, 0.92); g.fillRect(W * 0.1, H * 0.56, W * 0.2, H * 0.1); g.strokeRect(W * 0.1, H * 0.56, W * 0.2, H * 0.1);
      if (sash) { g.strokeStyle = sash; g.lineWidth = lw * 4; g.beginPath(); g.moveTo(W * 0.02, H * 0.1); g.lineTo(W * 0.95, H * 0.7); g.stroke(); g.strokeStyle = '#E0A93A'; g.lineWidth = lw * 0.8; g.stroke(); }
      break; }
    case 'aothe':           // clerk: black áo the over white
      fillAll('#2B2C3E'); g.fillStyle = '#F4F1EA'; g.fillRect(W * 0.3, 0, W * 0.4, H * 0.07); g.lineWidth = lw * 0.5; g.strokeRect(W * 0.3, 0, W * 0.4, H * 0.07);
      line(W * 0.5, H * 0.07, W * 0.74, H * 0.2, lw * 0.6, '#8A8FB0'); line(W * 0.74, H * 0.2, W * 0.76, H * 0.8, lw * 0.6, '#8A8FB0');
      for (const [x, y] of [[0.5, 0.09], [0.72, 0.21], [0.75, 0.34], [0.75, 0.47]]) { g.fillStyle = '#E0A93A'; g.beginPath(); g.arc(W * x, H * y, lw * 0.7, 0, 7); g.fill(); }
      g.fillStyle = '#F4F1EA'; g.fillRect(0, H * 0.86, W, H); line(0, H * 0.86, W, H * 0.86, lw * 0.7); line(W * 0.5, H * 0.86, W * 0.5, H, lw * 0.6); break;
    case 'king': {          // hoàng bào: imperial yellow, dragon roundel, wave hem, jade belt
      fillAll('#F6BE2C'); g.lineWidth = lw * 0.6; g.strokeStyle = INK;
      g.fillStyle = '#D7262E'; g.beginPath(); g.moveTo(W * 0.28, 0); g.lineTo(W * 0.72, 0); g.lineTo(W * 0.5, H * 0.13); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#E8871E'; g.beginPath(); g.arc(W * 0.5, H * 0.32, W * 0.23, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = '#B8202A'; g.lineWidth = lw * 1.5; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 9, r = W * (0.03 + 0.15 * i / 40); g.lineTo(W * 0.5 + Math.cos(a) * r, H * 0.32 + Math.sin(a) * r); } g.stroke();
      g.fillStyle = '#FFF3C4'; for (const [x, y] of [[.46, .27], [.55, .27]]) { g.beginPath(); g.arc(W * x, H * y, lw * .5, 0, 7); g.fill(); }
      g.fillStyle = '#3FA06A'; g.fillRect(0, H * 0.52, W, H * 0.06); g.strokeStyle = INK; g.lineWidth = lw * 0.6; g.strokeRect(-9, H * 0.52, W + 18, H * 0.06); g.fillStyle = '#FFF3C4'; g.fillRect(W * 0.42, H * 0.51, W * 0.16, H * 0.08); g.strokeRect(W * 0.42, H * 0.51, W * 0.16, H * 0.08);
      ['#2F6FE0', '#FFFFFF', '#D7262E', '#3FA06A'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); const y = H * (0.8 + i * 0.05); g.moveTo(0, H); g.lineTo(0, y); for (let k = 0; k < 4; k++) g.quadraticCurveTo(W * (k + 0.5) / 4, y - H * 0.05, W * (k + 1) / 4, y); g.lineTo(W, H); g.closePath(); g.fill(); g.lineWidth = lw * 0.4; g.stroke(); });
      break; }
    case 'mandBlue': case 'mandGreen': case 'mandRed': {   // court robe with an embroidered square
      const col = { mandBlue: '#2F5FB0', mandGreen: '#2F8A5E', mandRed: '#A62A3A' }[kind]; fillAll(col); g.strokeStyle = INK; g.lineWidth = lw * 0.6;
      g.fillStyle = '#F4F1EA'; g.fillRect(W * 0.32, 0, W * 0.36, H * 0.06); g.strokeRect(W * 0.32, 0, W * 0.36, H * 0.06);
      g.fillStyle = '#F3C24A'; g.fillRect(W * 0.26, H * 0.17, W * 0.48, H * 0.24); g.strokeRect(W * 0.26, H * 0.17, W * 0.48, H * 0.24); g.fillStyle = shade2(col, 0.7); g.fillRect(W * 0.32, H * 0.2, W * 0.36, H * 0.18);
      g.strokeStyle = '#FFF3C4'; g.lineWidth = lw * 0.9; g.beginPath(); g.moveTo(W * 0.37, H * 0.33); g.quadraticCurveTo(W * 0.5, H * 0.2, W * 0.63, H * 0.33); g.moveTo(W * 0.5, H * 0.24); g.lineTo(W * 0.5, H * 0.36); g.stroke();
      g.strokeStyle = INK; g.fillStyle = '#8A2440'; g.fillRect(-9, H * 0.52, W + 18, H * 0.05); g.lineWidth = lw * 0.5; g.strokeRect(-9, H * 0.52, W + 18, H * 0.05); g.fillStyle = '#F3C24A'; g.fillRect(0, H * 0.9, W, H * 0.04); break; }
    case 'soldier':         // Nguyễn guard: red tunic, yellow edging, blue leggings
      fillAll('#C8322E'); g.fillStyle = '#F3C24A'; g.fillRect(W * 0.44, 0, W * 0.12, H * 0.7); g.fillRect(0, H * 0.66, W, H * 0.05); line(W * 0.44, 0, W * 0.44, H * 0.66, lw * 0.5); line(W * 0.56, 0, W * 0.56, H * 0.66, lw * 0.5);
      g.fillStyle = '#26407E'; g.fillRect(0, H * 0.71, W, H); line(0, H * 0.71, W, H * 0.71, lw * 0.7); line(W * 0.5, H * 0.72, W * 0.5, H, lw * 0.6);
      g.fillStyle = '#2F5FB0'; g.fillRect(0, H * 0.45, W, H * 0.07); g.lineWidth = lw * 0.5; g.strokeStyle = INK; g.strokeRect(-9, H * 0.45, W + 18, H * 0.07); break;
    case 'tourist':
      fillAll('#2FA8B8'); g.fillStyle = '#F4F1EA'; g.fillRect(0, H * 0.22, W, H * 0.12); g.fillStyle = '#3A4A6E'; g.fillRect(0, H * 0.7, W, H); line(0, H * 0.7, W, H * 0.7, lw * 0.7); line(W * 0.5, H * 0.72, W * 0.5, H, lw * 0.6); line(W * 0.2, 0, W * 0.26, H * 0.7, lw * 1.5, '#E8871E'); line(W * 0.8, 0, W * 0.74, H * 0.7, lw * 1.5, '#E8871E'); break;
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
    case 'baz': case 'snow': case 'coatBlack': case 'coatGrey': case 'coatPlum': case 'coatNavy': case 'coatBrown': {
      const [coat, vest, cravat, btn] = COATS[kind]; fillAll(coat);
      g.lineWidth = lw * 0.7; g.strokeStyle = INK;
      g.fillStyle = vest; g.beginPath(); g.moveTo(W * 0.26, 0); g.lineTo(W * 0.74, 0); g.lineTo(W * 0.6, H * 0.52); g.lineTo(W * 0.4, H * 0.52); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = shade2(coat, 0.72); for (const m of [1, -1]) { const X = (u) => W * (0.5 + m * u); g.beginPath(); g.moveTo(X(0.26), 0); g.lineTo(X(0.42), H * 0.12); g.lineTo(X(0.3), H * 0.2); g.lineTo(X(0.1), H * 0.52); g.lineTo(X(0.24), 0); g.closePath(); g.fill(); g.stroke(); }   // lapels
      line(W * 0.42, H * 0.52, W * 0.34, H, lw * 0.7); line(W * 0.58, H * 0.52, W * 0.66, H, lw * 0.7);     // cutaway skirts
      g.fillStyle = shade2(coat, 0.45); g.beginPath(); g.moveTo(W * 0.42, H * 0.52); g.lineTo(W * 0.58, H * 0.52); g.lineTo(W * 0.66, H); g.lineTo(W * 0.34, H); g.closePath(); g.fill();
      g.fillStyle = cravat; g.beginPath(); g.moveTo(W * 0.32, 0); g.lineTo(W * 0.68, 0); g.quadraticCurveTo(W * 0.66, H * 0.1, W * 0.56, H * 0.12); g.lineTo(W * 0.5, H * 0.2); g.lineTo(W * 0.44, H * 0.12); g.quadraticCurveTo(W * 0.34, H * 0.1, W * 0.32, 0); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.stroke();
      g.fillStyle = btn; for (const y of [0.27, 0.35, 0.43]) { g.beginPath(); g.arc(W * 0.5, H * y, lw * 0.75, 0, 7); g.fill(); g.lineWidth = lw * 0.35; g.stroke(); }
      break; }
    default: {                              // suits: jacket colour, shirt V + tie, optional watch chain
      const [col, tie, chain] = SUITS[kind];
      fillAll(col);
      g.fillStyle = '#FBF8F1'; g.beginPath(); g.moveTo(W * 0.24, 0); g.lineTo(W * 0.76, 0); g.lineTo(W * 0.5, H * 0.42); g.closePath(); g.fill(); g.lineWidth = lw * 0.7; g.strokeStyle = INK; g.stroke();
      g.fillStyle = tie; g.beginPath(); g.moveTo(W * 0.43, 0); g.lineTo(W * 0.57, 0); g.lineTo(W * 0.56, H * 0.26); g.lineTo(W * 0.5, H * 0.34); g.lineTo(W * 0.44, H * 0.26); g.closePath(); g.fill(); g.lineWidth = lw * 0.5; g.stroke();
      line(W * 0.5, H * 0.42, W * 0.5, H, lw * 0.6);
      if (chain) { g.strokeStyle = '#E0A93A'; g.lineWidth = lw * 1.1; g.beginPath(); g.moveTo(W * 0.5, H * 0.55); g.quadraticCurveTo(W * 0.68, H * 0.68, W * 0.82, H * 0.56); g.stroke(); }
    }
  }
  if (mud) {                                // soaked from below, splashes above
    let sd = seed * 97 + 13; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#5E3F1E'; g.beginPath(); g.moveTo(-9, H + 9); g.lineTo(-9, H * 0.4); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(W * (i - 0.5) / 8, H * (0.36 + 0.24 * rr()), W * i / 8, H * (0.42 + 0.1 * rr())); g.lineTo(W + 9, H + 9); g.closePath(); g.fill(); g.lineWidth = lw * 0.5; g.strokeStyle = '#33200E'; g.stroke();
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 3 ? '#5E3F1E' : '#7A5628'; g.beginPath(); g.ellipse(W * rr(), H * rr() * 0.95, 8 + 20 * rr(), 7 + 15 * rr(), rr() * 3, 0, 7); g.fill(); }
    g.fillStyle = '#8A6A34'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(W * rr(), H * (0.55 + 0.4 * rr()), 14, 5, 0, 0, 7); g.fill(); }
  }
  g.restore(); shape(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  return toTexture(c);
}

// ---------- HATS / HAIR (0.9 m plane centred on the head) ----------
const HAT_S = 0.9, lerp2 = (a, b, k) => a + (b - a) * k;
// a tapered, wavy pink rat tail hanging down from (x, y)
export function ratTail(g, x, y, len, w, seed = 0, col = '#E8A0A0') {
  const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push([x + Math.sin(k * 5 + seed) * len * 0.07 * k, y + len * k, w * (1 - 0.82 * k)]); }
  for (const [ex, c] of [[7, INK], [0, col]]) { g.strokeStyle = c; for (let i = 1; i < pts.length; i++) { g.lineWidth = pts[i][2] + ex * 2; g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke(); } }
  g.strokeStyle = '#B86A70'; g.lineWidth = 3; for (let i = 3; i < pts.length - 2; i += 2) { const [a, b, q] = pts[i]; g.beginPath(); g.moveTo(a - q * 0.4, b); g.lineTo(a + q * 0.4, b); g.stroke(); } g.strokeStyle = INK;
}
function hatTexture(kind) {
  const S = 512, [c, g] = canvas2d(S, S), lw = INK_M * S / HAT_S, cx = S / 2, cy = S / 2;
  const R = (0.25 / HAT_S) * S;            // head radius in px
  const top = cy - R * 0.92;
  g.strokeStyle = INK; g.lineWidth = lw;
  const fs = (col) => { g.fillStyle = col; g.fill(); g.stroke(); };
  switch (kind) {

    // ---- Germany, 1184 ----
    case 'mitre': case 'mitreM': {
      const col = kind === 'mitre' ? '#FBF6E6' : '#CDBB94';
      for (const m of [-0.5, 0.42]) { g.beginPath(); g.rect(cx + m * R * 1.9 - R * 0.1, cy - R * 0.4, R * 0.22, R * 1.1); fs('#6E2F8E'); }
      g.beginPath(); g.moveTo(cx - R * 0.9, cy - R * 0.36); g.lineTo(cx - R * 1.0, top - R * 0.16); g.quadraticCurveTo(cx - R * 0.5, top - R * 0.7, cx, top - R * 1.16); g.quadraticCurveTo(cx + R * 0.5, top - R * 0.7, cx + R * 1.0, top - R * 0.16); g.lineTo(cx + R * 0.9, cy - R * 0.36); g.quadraticCurveTo(cx, cy - R * 0.12, cx - R * 0.9, cy - R * 0.36); g.closePath(); fs(col);
      g.beginPath(); g.moveTo(cx - R * 0.9, cy - R * 0.36); g.lineTo(cx - R * 0.93, cy - R * 0.64); g.quadraticCurveTo(cx, cy - R * 0.4, cx + R * 0.93, cy - R * 0.64); g.lineTo(cx + R * 0.9, cy - R * 0.36); g.quadraticCurveTo(cx, cy - R * 0.12, cx - R * 0.9, cy - R * 0.36); g.closePath(); fs('#F0B63A');
      g.beginPath(); g.moveTo(cx - R * 0.12, cy - R * 0.5); g.lineTo(cx - R * 0.12, top - R * 0.98); g.lineTo(cx, top - R * 1.12); g.lineTo(cx + R * 0.12, top - R * 0.98); g.lineTo(cx + R * 0.12, cy - R * 0.5); g.closePath(); fs('#F0B63A');
      for (const m of [-0.52, 0.52]) { g.lineWidth = lw * 1.3; g.strokeStyle = '#6E2F8E'; g.beginPath(); g.moveTo(cx + m * R - R * 0.16, top - R * 0.12); g.lineTo(cx + m * R + R * 0.16, top - R * 0.12); g.moveTo(cx + m * R, top - R * 0.3); g.lineTo(cx + m * R, top + R * 0.06); g.stroke(); } g.strokeStyle = INK; g.lineWidth = lw * 0.6;
      for (const m of [-0.6, 0, 0.6]) { g.beginPath(); g.arc(cx + m * R, cy - R * (0.41 + 0.08 * m * m), R * 0.1, 0, 7); fs(m ? '#3FA06A' : '#D7262E'); }
      if (kind === 'mitreM') { g.fillStyle = '#5E3F1E'; for (const [x, y, q] of [[-0.6, -1.1, 0.2], [0.3, -1.6, 0.16], [0.62, -0.75, 0.22], [-0.2, -0.6, 0.15]]) { g.beginPath(); g.arc(cx + x * R, cy + y * R, q * R, 0, 7); g.fill(); } } break; }
    case 'kingcrown': case 'kingcrownX': case 'crownonly': {     // brown bob under an open crown; X = knocked crooked
      if (kind !== 'crownonly') { for (const m of [-1, 1]) { g.beginPath(); g.moveTo(cx + m * R * 0.62, cy - R * 0.72); g.quadraticCurveTo(cx + m * R * 0.86, cy - R * 0.2, cx + m * R * 0.8, cy + R * 0.42); g.quadraticCurveTo(cx + m * R * 1.05, cy + R * 0.62, cx + m * R * 1.26, cy + R * 0.36); g.quadraticCurveTo(cx + m * R * 1.32, cy - R * 0.5, cx + m * R * 0.7, top - R * 0.1); g.closePath(); fs('#A8622E'); }
        g.beginPath(); g.moveTo(cx - R * 0.96, cy - R * 0.46); g.quadraticCurveTo(cx - R * 1.0, top - R * 0.2, cx, top - R * 0.2); g.quadraticCurveTo(cx + R * 1.0, top - R * 0.2, cx + R * 0.96, cy - R * 0.46); g.quadraticCurveTo(cx + R * 0.5, cy - R * 0.36, cx + R * 0.3, cy - R * 0.5); g.quadraticCurveTo(cx, cy - R * 0.3, cx - R * 0.34, cy - R * 0.48); g.quadraticCurveTo(cx - R * 0.6, cy - R * 0.34, cx - R * 0.96, cy - R * 0.46); g.closePath(); fs('#A8622E'); }
      g.save(); g.translate(cx, top + R * 0.12); if (kind === 'kingcrownX') { g.translate(R * 0.34, R * 0.02); g.rotate(0.42); }
      g.beginPath(); g.moveTo(-R * 0.86, R * 0.16); g.lineTo(-R * 0.98, -R * 0.52); g.lineTo(-R * 0.54, -R * 0.2); g.lineTo(-R * 0.5, -R * 0.78); g.lineTo(-R * 0.18, -R * 0.24); g.lineTo(0, -R * 0.98); g.lineTo(R * 0.18, -R * 0.24); g.lineTo(R * 0.5, -R * 0.78); g.lineTo(R * 0.54, -R * 0.2); g.lineTo(R * 0.98, -R * 0.52); g.lineTo(R * 0.86, R * 0.16); g.quadraticCurveTo(0, R * 0.36, -R * 0.86, R * 0.16); g.closePath(); fs('#F6BE2C');
      g.lineWidth = lw * 0.6; for (const [x, y, q, col] of [[0, 0.04, 0.12, '#D7262E'], [-0.46, 0.0, 0.09, '#2F6FC8'], [0.46, 0.0, 0.09, '#2F6FC8'], [0, -1.0, 0.1, '#FFF3C4'], [-0.5, -0.8, 0.08, '#FFF3C4'], [0.5, -0.8, 0.08, '#FFF3C4'], [-0.98, -0.54, 0.07, '#FFF3C4'], [0.98, -0.54, 0.07, '#FFF3C4']]) { g.beginPath(); g.arc(x * R, y * R, q * R, 0, 7); fs(col); }
      g.restore(); break; }
    case 'coif': {                          // white linen cap tied under the chin
      g.lineWidth = lw * 0.9; g.strokeStyle = '#E8E0CC'; g.beginPath(); g.moveTo(cx - R * 0.93, cy - R * 0.2); g.quadraticCurveTo(cx - R * 0.96, cy + R * 0.7, cx, cy + R * 1.04); g.quadraticCurveTo(cx + R * 0.96, cy + R * 0.7, cx + R * 0.93, cy - R * 0.2); g.stroke(); g.strokeStyle = INK; g.lineWidth = lw;
      g.beginPath(); g.moveTo(cx - R * 1.0, cy - R * 0.05); g.quadraticCurveTo(cx - R * 1.12, top - R * 0.16, cx, top - R * 0.18); g.quadraticCurveTo(cx + R * 1.12, top - R * 0.16, cx + R * 1.0, cy - R * 0.05); g.quadraticCurveTo(cx + R * 0.7, cy - R * 0.5, cx, cy - R * 0.44); g.quadraticCurveTo(cx - R * 0.7, cy - R * 0.5, cx - R * 1.0, cy - R * 0.05); g.closePath(); fs('#F4EEDC'); g.lineWidth = lw * 0.4; g.beginPath(); g.moveTo(cx, top - R * 0.16); g.lineTo(cx, cy - R * 0.46); g.stroke(); break; }
    case 'feltcap': case 'feltcapB': {      // soft round cap with a rolled brim
      const col = kind === 'feltcap' ? '#8A2B2B' : '#2E5A7A'; g.beginPath(); g.moveTo(cx - R * 0.9, cy - R * 0.5); g.quadraticCurveTo(cx - R * 1.2, top - R * 0.55, cx - R * 0.1, top - R * 0.5); g.quadraticCurveTo(cx + R * 1.1, top - R * 0.5, cx + R * 0.9, cy - R * 0.5); g.closePath(); fs(col);
      g.beginPath(); g.moveTo(cx - R * 1.04, cy - R * 0.42); g.quadraticCurveTo(cx - R * 1.1, cy - R * 0.8, cx - R * 0.9, cy - R * 0.76); g.quadraticCurveTo(cx, cy - R * 0.5, cx + R * 0.9, cy - R * 0.76); g.quadraticCurveTo(cx + R * 1.1, cy - R * 0.8, cx + R * 1.04, cy - R * 0.42); g.quadraticCurveTo(cx, cy - R * 0.12, cx - R * 1.04, cy - R * 0.42); g.closePath(); fs(shade2(col, 1.7)); break; }
    case 'circlet': case 'circletM': case 'bob': case 'bobY': {     // page-boy hair, with or without a gold circlet
      const col = { circlet: '#4A2E20', circletM: '#5E3F1E', bob: '#6A3E22', bobY: '#D9A548' }[kind];
      g.beginPath(); g.moveTo(cx - R * 0.78, cy + R * 0.5); g.quadraticCurveTo(cx - R * 1.3, cy + R * 0.6, cx - R * 1.2, cy - R * 0.2); g.quadraticCurveTo(cx - R * 1.1, top - R * 0.28, cx, top - R * 0.26); g.quadraticCurveTo(cx + R * 1.1, top - R * 0.28, cx + R * 1.2, cy - R * 0.2); g.quadraticCurveTo(cx + R * 1.3, cy + R * 0.6, cx + R * 0.78, cy + R * 0.5); g.quadraticCurveTo(cx + R * 0.92, cy, cx + R * 0.76, cy - R * 0.4); g.quadraticCurveTo(cx + R * 0.3, cy - R * 0.28, cx, cy - R * 0.42); g.quadraticCurveTo(cx - R * 0.4, cy - R * 0.26, cx - R * 0.76, cy - R * 0.4); g.quadraticCurveTo(cx - R * 0.92, cy, cx - R * 0.78, cy + R * 0.5); g.closePath(); fs(col);
      if (/circ/.test(kind)) { g.beginPath(); g.moveTo(cx - R * 1.1, cy - R * 0.62); g.quadraticCurveTo(cx, cy - R * 0.34, cx + R * 1.1, cy - R * 0.62); g.lineTo(cx + R * 1.06, cy - R * 0.82); g.quadraticCurveTo(cx, cy - R * 0.56, cx - R * 1.06, cy - R * 0.82); g.closePath(); fs('#F2BE3A'); g.beginPath(); g.arc(cx, cy - R * 0.6, R * 0.14, 0, 7); fs('#D7262E'); } break; }
    case 'helm': {                          // nasal helmet over a mail hood
      g.beginPath(); g.moveTo(cx - R * 0.96, cy - R * 0.45); g.quadraticCurveTo(cx - R * 0.9, cy + R * 0.7, cx, cy + R * 0.9); g.quadraticCurveTo(cx + R * 0.9, cy + R * 0.7, cx + R * 0.96, cy - R * 0.45); g.lineTo(cx + R * 1.12, cy - R * 0.4); g.quadraticCurveTo(cx + R * 1.2, cy + R * 0.95, cx, cy + R * 1.2); g.quadraticCurveTo(cx - R * 1.2, cy + R * 0.95, cx - R * 1.12, cy - R * 0.4); g.closePath(); fs('#8E98A6');
      g.beginPath(); g.moveTo(cx - R * 1.08, cy - R * 0.4); g.quadraticCurveTo(cx - R * 0.95, top - R * 0.3, cx, top - R * 0.8); g.quadraticCurveTo(cx + R * 0.95, top - R * 0.3, cx + R * 1.08, cy - R * 0.4); g.quadraticCurveTo(cx, cy - R * 0.2, cx - R * 1.08, cy - R * 0.4); g.closePath(); fs('#C3CCD8');
      g.beginPath(); g.roundRect(cx - R * 0.09, cy - R * 0.5, R * 0.18, R * 0.62, 5); fs('#C3CCD8'); g.lineWidth = lw * 0.6; g.beginPath(); g.moveTo(cx - R * 1.02, cy - R * 0.6); g.quadraticCurveTo(cx, cy - R * 0.42, cx + R * 1.02, cy - R * 0.6); g.moveTo(cx, cy - R * 0.5); g.lineTo(cx, top - R * 0.76); g.stroke(); break; }
    case 'nonla': case 'nonlaOld': {        // conical palm-leaf hat
      const col = kind === 'nonla' ? '#EBD08A' : '#CFAE66', tilt = kind === 'nonla' ? 0 : R * 0.16, by = top + R * 0.42;
      g.lineWidth = lw * 0.9; g.strokeStyle = '#D7262E'; g.beginPath(); g.moveTo(cx - R * 0.8, by); g.quadraticCurveTo(cx - R * 0.7, cy + R * 0.9, cx, cy + R * 1.02); g.quadraticCurveTo(cx + R * 0.7, cy + R * 0.9, cx + R * 0.8, by); g.stroke(); g.strokeStyle = INK; g.lineWidth = lw;
      g.beginPath(); g.moveTo(cx - R * 1.62, by + tilt); g.quadraticCurveTo(cx - R * 0.7, top - R * 0.3, cx, top - R * 0.86); g.quadraticCurveTo(cx + R * 0.7, top - R * 0.3, cx + R * 1.62, by - tilt); g.quadraticCurveTo(cx, by + R * 0.3, cx - R * 1.62, by + tilt); g.closePath(); fs(col);
      g.lineWidth = lw * 0.4; g.strokeStyle = shade2(col, 0.62); for (const k of [0.3, 0.52, 0.74]) { g.beginPath(); g.moveTo(cx - R * 1.62 * k, lerp2(top - R * 0.86, by, k) + R * 0.03); g.quadraticCurveTo(cx, lerp2(top - R * 0.86, by, k) + R * 0.26 * k, cx + R * 1.62 * k, lerp2(top - R * 0.86, by, k) + R * 0.03); g.stroke(); }
      for (const m of [-0.9, -0.45, 0, 0.45, 0.9]) { g.beginPath(); g.moveTo(cx, top - R * 0.8); g.lineTo(cx + m * R, by + R * 0.08); g.stroke(); } break; }
    case 'khanxep': {                       // ringed black turban
      g.beginPath(); g.ellipse(cx, cy - R * 0.36, R * 0.98, R * 0.62, 0, Math.PI, Math.PI * 2); g.quadraticCurveTo(cx, cy - R * 0.02, cx - R * 0.98, cy - R * 0.36); g.closePath(); fs('#262838');
      g.lineWidth = lw * 0.5; g.strokeStyle = '#7A80A8'; for (const k of [0.16, 0.32]) { g.beginPath(); g.moveTo(cx - R * 0.95, cy - R * (0.38 + k)); g.quadraticCurveTo(cx, cy - R * (0.04 + k), cx + R * 0.95, cy - R * (0.38 + k)); g.stroke(); } break; }
    case 'khanvan': {                       // woman's velvet wrap, parted hair
      g.beginPath(); g.ellipse(cx, cy - R * 0.1, R * 1.0, R * 0.9, 0, Math.PI, Math.PI * 2); g.quadraticCurveTo(cx + R * 0.5, cy - R * 0.5, cx, cy - R * 0.72); g.quadraticCurveTo(cx - R * 0.5, cy - R * 0.5, cx - R, cy - R * 0.1); g.closePath(); fs('#2A2230');
      g.beginPath(); g.ellipse(cx, top + R * 0.18, R * 1.0, R * 0.3, 0, 0, 7); fs('#7A2440'); g.lineWidth = lw * 0.5; g.strokeStyle = '#C85A80'; g.beginPath(); g.ellipse(cx, top + R * 0.12, R * 0.8, R * 0.16, 0, Math.PI, Math.PI * 2); g.stroke(); break; }
    case 'pith': {                          // pith helmet
      g.beginPath(); g.moveTo(cx - R * 0.98, top + R * 0.42); g.bezierCurveTo(cx - R * 1.0, top - R * 0.75, cx + R * 1.0, top - R * 0.75, cx + R * 0.98, top + R * 0.42); g.closePath(); fs('#FBF6E6');
      g.fillStyle = '#B98A4A'; g.beginPath(); g.moveTo(cx - R * 0.98, top + R * 0.36); g.quadraticCurveTo(cx, top + R * 0.52, cx + R * 0.98, top + R * 0.36); g.lineTo(cx + R * 0.97, top + R * 0.12); g.quadraticCurveTo(cx, top + R * 0.28, cx - R * 0.97, top + R * 0.12); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.stroke();
      g.lineWidth = lw; blob(g, cx, top + R * 0.45, R * 1.38, R * 0.17, { seed: 9 }); fs('#F4ECD4'); g.beginPath(); g.arc(cx, top - R * 0.46, R * 0.1, 0, 7); fs('#E0A93A'); break; }
    case 'crown': {                         // gold court crown
      g.beginPath(); g.moveTo(cx - R * 0.95, cy - R * 0.3); g.lineTo(cx - R * 0.98, top - R * 0.1); g.quadraticCurveTo(cx - R * 0.6, top - R * 0.2, cx - R * 0.5, top - R * 0.5); g.quadraticCurveTo(cx, top - R * 0.95, cx + R * 0.5, top - R * 0.5); g.quadraticCurveTo(cx + R * 0.6, top - R * 0.2, cx + R * 0.98, top - R * 0.1); g.lineTo(cx + R * 0.95, cy - R * 0.3); g.quadraticCurveTo(cx, cy - R * 0.08, cx - R * 0.95, cy - R * 0.3); g.closePath(); fs('#F3B52A');
      g.fillStyle = '#C8322E'; g.beginPath(); g.moveTo(cx - R * 0.95, cy - R * 0.34); g.quadraticCurveTo(cx, cy - R * 0.12, cx + R * 0.95, cy - R * 0.34); g.lineTo(cx + R * 0.96, cy - R * 0.54); g.quadraticCurveTo(cx, cy - R * 0.32, cx - R * 0.96, cy - R * 0.54); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.stroke();
      for (const [x, y, q, col] of [[0, -0.98, 0.16, '#3FA06A'], [-0.5, -0.86, 0.1, '#FFF3C4'], [0.5, -0.86, 0.1, '#FFF3C4'], [0, -1.46, 0.13, '#D7262E']]) { g.beginPath(); g.arc(cx + x * R, cy + y * R, q * R, 0, 7); fs(col); }
      for (const m of [-1, 1]) { g.lineWidth = lw * 0.9; g.beginPath(); g.moveTo(cx + m * R * 0.9, top); g.quadraticCurveTo(cx + m * R * 1.5, top - R * 0.1, cx + m * R * 1.45, top - R * 0.6); g.quadraticCurveTo(cx + m * R * 1.25, top - R * 0.2, cx + m * R * 0.85, top - R * 0.2); g.closePath(); fs('#F3B52A'); } break; }
    case 'phocdau': {                       // Trần official's black cap with long flat wings
      for (const m of [-1, 1]) { g.beginPath(); g.roundRect(m > 0 ? cx + R * 0.75 : cx - R * 1.62, cy - R * 0.78, R * 0.87, R * 0.17, R * 0.07); fs('#2B2C3E'); }
      g.beginPath(); g.moveTo(cx - R * 0.96, cy - R * 0.32); g.lineTo(cx - R * 0.9, top + R * 0.1); g.quadraticCurveTo(cx, top - R * 0.12, cx + R * 0.9, top + R * 0.1); g.lineTo(cx + R * 0.96, cy - R * 0.32); g.quadraticCurveTo(cx, cy - R * 0.12, cx - R * 0.96, cy - R * 0.32); g.closePath(); fs('#2B2C3E');
      g.beginPath(); g.moveTo(cx - R * 0.66, top + R * 0.06); g.quadraticCurveTo(cx - R * 0.66, top - R * 0.62, cx, top - R * 0.62); g.quadraticCurveTo(cx + R * 0.66, top - R * 0.62, cx + R * 0.66, top + R * 0.06); g.quadraticCurveTo(cx, top - R * 0.08, cx - R * 0.66, top + R * 0.06); g.closePath(); fs('#3A3C54'); break; }
    case 'xungthien': case 'xungthienD': {  // royal cap, two wings standing up behind it
      const col = kind === 'xungthien' ? '#F3B52A' : '#262838', tr = kind === 'xungthien' ? '#C8322E' : '#F3B52A';
      for (const m of [-1, 1]) { g.beginPath(); g.ellipse(cx + m * R * 0.62, top - R * 0.5, R * 0.2, R * 0.46, m * 0.32, 0, 7); fs(tr); }
      g.beginPath(); g.moveTo(cx - R * 0.98, cy - R * 0.3); g.lineTo(cx - R * 0.9, top + R * 0.05); g.quadraticCurveTo(cx, top - R * 0.1, cx + R * 0.9, top + R * 0.05); g.lineTo(cx + R * 0.98, cy - R * 0.3); g.quadraticCurveTo(cx, cy - R * 0.1, cx - R * 0.98, cy - R * 0.3); g.closePath(); fs(col);
      g.beginPath(); g.moveTo(cx - R * 0.6, top + R * 0.02); g.quadraticCurveTo(cx - R * 0.6, top - R * 0.6, cx, top - R * 0.6); g.quadraticCurveTo(cx + R * 0.6, top - R * 0.6, cx + R * 0.6, top + R * 0.02); g.quadraticCurveTo(cx, top - R * 0.1, cx - R * 0.6, top + R * 0.02); g.closePath(); fs(col);
      g.lineWidth = lw * 0.9; g.strokeStyle = tr; g.beginPath(); g.moveTo(cx - R * 0.9, cy - R * 0.42); g.quadraticCurveTo(cx, cy - R * 0.22, cx + R * 0.9, cy - R * 0.42); g.stroke(); g.strokeStyle = INK; g.lineWidth = lw * 0.7; g.beginPath(); g.arc(cx, top - R * 0.02, R * 0.17, 0, 7); fs('#3FB0A0'); break; }
    case 'bui': {                           // hair drawn up in a topknot
      g.lineWidth = lw * 0.8; g.beginPath(); g.arc(cx, top - R * 0.2, R * 0.3, 0, 7); fs('#2A2230'); g.beginPath(); g.ellipse(cx, cy - R * 0.28, R * 0.99, R * 0.72, 0, Math.PI, Math.PI * 2); g.quadraticCurveTo(cx + R * 0.4, cy - R * 0.56, cx, cy - R * 0.5); g.quadraticCurveTo(cx - R * 0.4, cy - R * 0.56, cx - R * 0.99, cy - R * 0.28); g.closePath(); fs('#2A2230'); g.fillStyle = '#C8322E'; g.fillRect(cx - R * 0.2, top - R * 0.03, R * 0.4, R * 0.12); break; }
    case 'chuon': {                         // mandarin's winged cap
      for (const m of [-1, 1]) { g.beginPath(); g.ellipse(cx + m * R * 1.25, cy - R * 0.62, R * 0.44, R * 0.15, m * -0.12, 0, 7); fs('#2B2C3E'); }
      g.beginPath(); g.moveTo(cx - R * 0.95, cy - R * 0.34); g.lineTo(cx - R * 0.8, top - R * 0.12); g.quadraticCurveTo(cx - R * 0.5, top - R * 0.7, cx, top - R * 0.66); g.quadraticCurveTo(cx + R * 0.5, top - R * 0.7, cx + R * 0.8, top - R * 0.12); g.lineTo(cx + R * 0.95, cy - R * 0.34); g.quadraticCurveTo(cx, cy - R * 0.12, cx - R * 0.95, cy - R * 0.34); g.closePath(); fs('#2B2C3E');
      g.fillStyle = '#F3B52A'; g.fillRect(cx - R * 0.2, cy - R * 0.72, R * 0.4, R * 0.24); g.lineWidth = lw * 0.6; g.strokeRect(cx - R * 0.2, cy - R * 0.72, R * 0.4, R * 0.24); break; }
    case 'nondau': {                        // soldier's small conical helmet
      const by = top + R * 0.42; g.beginPath(); g.moveTo(cx - R * 1.12, by); g.quadraticCurveTo(cx, top - R * 0.5, cx, top - R * 0.7); g.quadraticCurveTo(cx, top - R * 0.5, cx + R * 1.12, by); g.quadraticCurveTo(cx, by + R * 0.26, cx - R * 1.12, by); g.closePath(); fs('#E3B04A');
      g.fillStyle = '#C8322E'; g.beginPath(); g.moveTo(cx - R * 1.1, by); g.quadraticCurveTo(cx, by + R * 0.26, cx + R * 1.1, by); g.lineTo(cx + R * 0.86, by - R * 0.18); g.quadraticCurveTo(cx, by + R * 0.06, cx - R * 0.86, by - R * 0.18); g.closePath(); g.fill(); g.lineWidth = lw * 0.6; g.stroke(); g.lineWidth = lw * 0.8; g.beginPath(); g.arc(cx, top - R * 0.74, R * 0.12, 0, 7); fs('#C8322E'); break; }
    case 'khandau': {                       // knotted head cloth
      g.beginPath(); g.ellipse(cx, cy - R * 0.32, R * 1.0, R * 0.68, 0, Math.PI, Math.PI * 2); g.quadraticCurveTo(cx, cy - R * 0.12, cx - R, cy - R * 0.32); g.closePath(); fs('#C8322E'); for (const a of [-0.5, 0.25]) { g.beginPath(); g.ellipse(cx + R * 1.12, cy - R * 0.4 + a * R * 0.4, R * 0.26, R * 0.11, a, 0, 7); fs('#C8322E'); } break; }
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
    case 'topBlack': case 'topGrey': case 'topBaz': case 'topPlum': {     // tall Victorian stovepipe
      const [col, band] = { topBlack: ['#2A2C38', '#6A7086'], topGrey: ['#8A90A0', '#2B2F3A'], topBaz: ['#20303C', '#F2C230'], topPlum: ['#4A2A48', '#E0A93A'] }[kind];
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
const PROP_SIZE = { mapL: [340, 384], mapR: [340, 384], mapwhole: [640, 384], crozier: [220, 1024], sword: [128, 640], sceptre: [128, 640], scroll: [320, 420], xau: [256, 768], dongxu: [256, 256], to: [384, 512], xap: [512, 512], an: [256, 256], moc: [384, 448], chieu: [448, 512], sack: [384, 512], ledger: [384, 288], coin: [256, 256], sao: [64, 1536], spear: [96, 1024], placard: [448, 768], deadrat: [256, 560], paper: [768, 1024], hanky: [320, 320], bag: [512, 448], net: [512, 1024], lantern: [256, 448], bucket: [384, 512], limebucket: [384, 512], sign: [768, 640], bill: [512, 640], plan: [640, 448] };
function propTexture(kind) {
  const [W, H] = PROP_SIZE[kind] || [256, 512], [c, g] = canvas2d(W, H);
  const say = (txt, size, x, y, col = INK, font = '"Arial Black", Impact, sans-serif') => { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${size}px ${font}`; const k = Math.min(1, (W - 60) / g.measureText(txt).width); if (k < 1) g.font = `900 ${Math.floor(size * k)}px ${font}`; g.fillText(txt, x, y); };
  const pole = (x, y0, y1, w, col = '#B07A45') => { g.fillStyle = col; g.beginPath(); g.roundRect(x - w / 2, y0, w, y1 - y0, w / 2); g.fill(); g.stroke(); };
  g.strokeStyle = INK; g.lineWidth = 9;

  if (/^map/.test(kind)) {                   // the land in dispute, whole or torn down the middle
    const FW = 640, off = kind === 'mapR' ? -300 : 0, jag = [[320, 8], [300, 60], [345, 100], [292, 150], [340, 205], [300, 250], [338, 300], [305, 340], [322, 376]];
    g.save(); g.translate(off, 0); g.lineWidth = 10; g.beginPath();
    if (kind === 'mapwhole') g.roundRect(8, 8, FW - 16, H - 16, 14); else if (kind === 'mapL') { g.moveTo(10, 10); jag.forEach(([x, y]) => g.lineTo(x - 5, y)); g.lineTo(12, H - 10); g.closePath(); } else { g.moveTo(FW - 10, 10); jag.forEach(([x, y]) => g.lineTo(x + 5, y)); g.lineTo(FW - 12, H - 10); g.closePath(); }
    g.fillStyle = '#F2DDA6'; g.fill(); g.save(); g.clip();
    g.fillStyle = '#9CC46A'; g.beginPath(); g.ellipse(190, 200, 150, 120, 0.2, 0, 7); g.fill(); g.fillStyle = '#E0A35A'; g.beginPath(); g.ellipse(470, 190, 140, 120, -0.2, 0, 7); g.fill();
    g.lineWidth = 16; g.strokeStyle = '#4E9AD0'; g.beginPath(); g.moveTo(60, -10); g.bezierCurveTo(200, 120, 260, 180, 330, 190); g.bezierCurveTo(420, 200, 470, 300, 600, 400); g.stroke(); g.strokeStyle = INK; g.lineWidth = 7;
    for (const [x, y, col] of [[140, 230, '#6E2F8E'], [505, 150, '#2458B0'], [330, 110, '#D7262E']]) { g.fillStyle = col; g.beginPath(); g.rect(x - 24, y - 20, 48, 44); g.moveTo(x - 34, y - 20); g.lineTo(x, y - 62); g.lineTo(x + 34, y - 20); g.closePath(); g.fill(); g.stroke(); }
    g.setLineDash([16, 13]); g.lineWidth = 8; g.strokeStyle = '#C8242E'; g.beginPath(); g.moveTo(322, 0); g.lineTo(322, 384); g.stroke(); g.setLineDash([]); g.restore(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.restore();
  } else if (kind === 'crozier') { pole(110, 190, H - 8, 24, '#D9962E'); g.lineWidth = 44; g.strokeStyle = INK; const hook = () => { g.beginPath(); g.moveTo(110, 210); g.bezierCurveTo(100, 60, 20, 60, 30, 130); g.bezierCurveTo(40, 170, 84, 160, 80, 120); g.stroke(); }; hook(); g.lineWidth = 26; g.strokeStyle = '#F6BE2C'; hook(); g.strokeStyle = INK; g.lineWidth = 9; g.fillStyle = '#6E2F8E'; g.beginPath(); g.arc(110, 226, 27, 0, 7); g.fill(); g.stroke();
  } else if (kind === 'sword') { g.fillStyle = '#DCE4EE'; g.beginPath(); g.moveTo(46, 470); g.lineTo(48, 60); g.lineTo(64, 10); g.lineTo(80, 60); g.lineTo(82, 470); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#F2BE3A'; g.beginPath(); g.roundRect(8, 466, 112, 28, 10); g.fill(); g.stroke(); pole(64, 494, 594, 26, '#6A3A20'); g.fillStyle = '#F2BE3A'; g.beginPath(); g.arc(64, 606, 24, 0, 7); g.fill(); g.stroke();
  } else if (kind === 'sceptre') { pole(64, 100, H - 8, 24, '#F2BE3A'); g.fillStyle = '#F6CE4A'; g.beginPath(); g.moveTo(64, 8); g.quadraticCurveTo(122, 60, 78, 104); g.lineTo(50, 104); g.quadraticCurveTo(6, 60, 64, 8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#D7262E'; g.beginPath(); g.arc(64, 128, 20, 0, 7); g.fill(); g.stroke();
  } else if (kind === 'scroll') { g.fillStyle = '#F6E7BE'; g.fillRect(34, 30, W - 68, H - 60); g.strokeRect(34, 30, W - 68, H - 60); for (const y of [12, H - 48]) { g.fillStyle = '#E0C486'; g.beginPath(); g.roundRect(10, y, W - 20, 36, 16); g.fill(); g.stroke(); } g.lineWidth = 9; g.strokeStyle = '#6A4A34'; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(62, 100 + i * 36); g.lineTo(W - 62 - (i % 3) * 30, 100 + i * 36); g.stroke(); } g.strokeStyle = INK; g.fillStyle = '#C8242E'; g.beginPath(); g.arc(W * 0.72, H - 88, 26, 0, 7); g.fill(); g.stroke();
  } else if (kind === 'xau') {                     // a string of square-holed coins
    g.lineWidth = 12; g.strokeStyle = '#8A5A2A'; g.beginPath(); g.moveTo(W / 2, 4); g.quadraticCurveTo(W / 2 + 40, 40, W / 2, 80); g.stroke(); g.strokeStyle = INK; g.lineWidth = 9;
    for (let i = 0; i < 13; i++) { const x = W / 2 + 10 * Math.sin(i * 0.9), y = 90 + i * 50; g.fillStyle = i % 2 ? '#D08A3E' : '#E8A84E'; g.beginPath(); g.ellipse(x, y, 92, 38, 0.06 * Math.sin(i * 2.1), 0, 7); g.fill(); g.stroke(); g.fillStyle = '#5A3420'; g.fillRect(x - 15, y - 9, 30, 18); } g.lineWidth = 12; g.strokeStyle = '#8A5A2A'; g.beginPath(); g.moveTo(W / 2, 720); g.lineTo(W / 2 - 16, 762); g.stroke();
  } else if (kind === 'dongxu') { g.lineWidth = 15; g.fillStyle = '#E0953E'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 12, 0, 7); g.fill(); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#8A4E1E'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 36, 0, 7); g.stroke(); g.strokeStyle = INK; g.fillStyle = '#4A2A18'; g.fillRect(W / 2 - 30, H / 2 - 30, 60, 60); g.strokeRect(W / 2 - 30, H / 2 - 30, 60, 60); const F = '"Microsoft YaHei", SimSun'; say('大', 54, W / 2, 64, '#6A3A16', F); say('治', 54, W / 2, H - 62, '#6A3A16', F); say('通', 54, W - 62, H / 2, '#6A3A16', F); say('寶', 54, 62, H / 2, '#6A3A16', F);
  } else if (kind === 'to' || kind === 'xap') { const one = (x, y, a, w) => { g.save(); g.translate(x, y); g.rotate(a); g.lineWidth = 9; g.fillStyle = '#F4E6BC'; g.fillRect(-w / 2, -w * 0.66, w, w * 1.32); g.strokeRect(-w / 2, -w * 0.66, w, w * 1.32); g.lineWidth = 6; g.strokeStyle = '#B8322C'; g.strokeRect(-w / 2 + 15, -w * 0.66 + 15, w - 30, w * 1.32 - 30); g.fillStyle = '#B8322C'; g.fillRect(-w * 0.28, w * 0.36, w * 0.56, w * 0.1); g.strokeStyle = INK; g.lineWidth = w * 0.026; g.fillStyle = '#8AC05E'; g.beginPath(); g.ellipse(w * 0.27, -w * 0.02, w * 0.09, w * 0.075, 0, 0, 7); g.fill(); g.stroke(); for (const x of [-0.16, 0.12]) { g.beginPath(); g.ellipse(x * w, w * 0.17, w * 0.05, w * 0.07, 0, 0, 7); g.fill(); g.stroke(); } g.fillStyle = '#3E7A4A'; g.beginPath(); g.ellipse(-w * 0.02, w * 0.12, w * 0.27, w * 0.28, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#C9A44A'; for (const [x, y] of [[-0.14, 0.03], [0, -0.05], [0.12, 0.03]]) { g.beginPath(); g.arc(x * w, y * w, w * 0.045, 0, 7); g.fill(); } g.fillStyle = INK; g.beginPath(); g.arc(w * 0.29, -w * 0.04, w * 0.018, 0, 7); g.fill(); g.fillStyle = '#7A2A1E'; g.fillRect(-w * 0.3, -w * 0.54, w * 0.6, w * 0.13); g.strokeStyle = INK; g.restore(); };
    if (kind === 'to') one(W / 2, H / 2, 0, W - 30); else for (const [x, y, a] of [[130, 260, -0.42], [190, 235, -0.2], [256, 228, 0], [322, 235, 0.2], [382, 260, 0.42]]) one(x, y, a, 210);
  } else if (kind === 'an') { g.lineWidth = 13; g.fillStyle = '#F0B63A'; g.beginPath(); g.arc(W / 2, 62, 46, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(W / 2 - 34, 92, 68, 70, 10); g.fill(); g.stroke(); g.fillStyle = '#C8322E'; g.beginPath(); g.roundRect(24, 150, W - 48, 92, 12); g.fill(); g.stroke(); g.fillStyle = '#F0B63A'; g.fillRect(40, 178, W - 80, 14);
  } else if (kind === 'moc') { g.lineWidth = 12; g.fillStyle = '#A8683A'; g.beginPath(); g.roundRect(14, 14, W - 28, H - 28, 16); g.fill(); g.stroke(); g.fillStyle = '#6A3A20'; g.fillRect(44, 44, W - 88, H - 88); g.strokeStyle = '#E0A85E'; g.lineWidth = 11; g.strokeRect(62, 62, W - 124, H - 124); g.beginPath(); g.moveTo(90, 270); g.bezierCurveTo(140, 130, 200, 330, 292, 200); g.stroke(); g.strokeStyle = INK;
  } else if (kind === 'chieu') { for (const y of [6, H - 44]) { g.fillStyle = '#8A2B2B'; g.beginPath(); g.roundRect(4, y, W - 8, 38, 16); g.fill(); g.stroke(); } g.fillStyle = '#F6DE94'; g.fillRect(36, 44, W - 72, H - 88); g.strokeRect(36, 44, W - 72, H - 88); g.fillStyle = '#4A2A18'; for (let c = 0; c < 6; c++) for (let r = 0; r < 7 - (c % 3); r++) { g.fillRect(66 + c * 58, 78 + r * 46, 24, 7); g.fillRect(74 + c * 58, 70 + r * 46, 7, 30); g.fillRect(64 + c * 58, 94 + r * 46, 28, 6); } g.fillStyle = '#C8322E'; g.fillRect(70, H - 150, 78, 78);
  } else if (kind === 'tail') { ratTail(g, W / 2, 40, 440, 26, 3); } else if (kind === 'sack') {
    g.lineWidth = 13; g.fillStyle = '#C9A466'; g.beginPath(); g.moveTo(90, 110); g.quadraticCurveTo(10, 250, 30, 400); g.quadraticCurveTo(60, 480, 192, 480); g.quadraticCurveTo(330, 480, 354, 400); g.quadraticCurveTo(374, 250, 294, 110); g.closePath(); g.fill(); g.stroke();
    for (const [x, r] of [[110, -.5], [150, -.2], [195, .1], [240, .3], [280, .55]]) { g.save(); g.translate(x, 110); g.rotate(Math.PI + r); ratTail(g, 0, 0, 92, 15, x); g.restore(); }
    g.lineWidth = 12; g.strokeStyle = '#7A4A2A'; g.beginPath(); g.moveTo(84, 118); g.lineTo(300, 118); g.stroke();
  } else if (kind === 'ledger') { g.lineWidth = 12; g.fillStyle = '#8A2B2B'; g.beginPath(); g.roundRect(14, 24, W - 28, H - 48, 14); g.fill(); g.stroke(); g.fillStyle = '#FFFBEA'; g.fillRect(34, 40, W - 68, H - 84); g.lineWidth = 7; g.strokeRect(34, 40, W - 68, H - 84); g.beginPath(); g.moveTo(W / 2, 40); g.lineTo(W / 2, H - 44); g.stroke(); g.strokeStyle = '#8A8574'; for (let i = 0; i < 5; i++) for (const x of [54, W / 2 + 18]) { g.beginPath(); g.moveTo(x, 80 + i * 40); g.lineTo(x + W / 2 - 78, 80 + i * 40); g.stroke(); }
  } else if (kind === 'coin') { g.lineWidth = 16; g.fillStyle = '#F0C23A'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 14, 0, 7); g.fill(); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#A87418'; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 46, 0, 7); g.stroke(); say('1', 120, W / 2, H / 2 + 4, '#7A4A12');
  } else if (kind === 'sao') { pole(W / 2, 8, H - 8, 22, '#D9B25A'); g.lineWidth = 6; for (let y = 90; y < H; y += 110) { g.beginPath(); g.moveTo(W / 2 - 13, y); g.lineTo(W / 2 + 13, y); g.stroke(); }
  } else if (kind === 'spear') { pole(W / 2, 120, H - 8, 16, '#8A4A2A'); g.lineWidth = 8; g.fillStyle = '#D9E2EC'; g.beginPath(); g.moveTo(W / 2, 10); g.quadraticCurveTo(W / 2 + 30, 80, W / 2, 140); g.quadraticCurveTo(W / 2 - 30, 80, W / 2, 10); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#D7262E'; g.beginPath(); g.arc(W / 2, 150, 20, 0, 7); g.fill(); g.stroke();
  } else if (kind === 'placard') { pole(W / 2, 200, H - 8, 20); g.lineWidth = 14; g.fillStyle = '#FFF6DC'; g.fillRect(12, 14, W - 24, 250); g.strokeRect(12, 14, W - 24, 250); say('ĐÌNH', 116, W / 2, 90, '#C0392B', '"Segoe UI Black", "Arial Black"'); say('CÔNG!', 116, W / 2, 196, '#C0392B', '"Segoe UI Black", "Arial Black"');
  } else if (kind === 'deadrat') { g.save(); g.translate(W / 2, 20); ratTail(g, 0, 0, 180, 18, 2); g.translate(0, 180); g.lineWidth = 11; g.fillStyle = '#7C7268'; g.beginPath(); g.ellipse(0, 120, 62, 130, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, 250, 44, 60, 0, 0, 7); g.fill(); g.stroke(); g.lineWidth = 7; for (const x of [-16, 16]) { g.beginPath(); g.moveTo(x - 9, 250); g.lineTo(x + 9, 268); g.moveTo(x + 9, 250); g.lineTo(x - 9, 268); g.stroke(); } g.restore();
  } else if (kind === 'jar' || kind === 'jarClean' || kind === 'jarGerm') {      // stoppered sample jar / drinking glass
    const water = { jar: '#A8A85A', jarClean: '#9ADCF2', jarGerm: '#C9D27A' }[kind]; g.lineWidth = 13;
    g.fillStyle = '#EAF6FA'; g.beginPath(); g.roundRect(34, 120, 188, 372, 34); g.fill();
    g.fillStyle = water; g.beginPath(); g.roundRect(42, 214, 172, 270, 28); g.fill(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(66, 170, 18, 270);
    g.beginPath(); g.roundRect(34, 120, 188, 372, 34); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(42, 214); g.lineTo(214, 214); g.stroke(); g.lineWidth = 13;
    if (kind !== 'jarClean') { g.fillStyle = '#5E7A1E'; g.lineWidth = 6; for (const [x, y, r] of [[90, 280, 17], [160, 330, 22], [110, 400, 19], [175, 430, 14], [150, 260, 11]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); } }
    g.lineWidth = 13; g.fillStyle = '#C98A4A'; g.beginPath(); g.roundRect(70, 60, 116, 70, 14); g.fill(); g.stroke();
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

export function makePuppet({ kind, head = '#FBF8F1', hat, mustache = false, monocle = false, seed = 1, scale = 1 }) {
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
  const face = part(faceTexture('neutral', { mustache, monocle }), 0.5, 0.5, 0.002); face.position.y = 0.22; face.castShadow = false; headG.add(face);
  let hatM = null; if (hat) { hatM = part(hatTexture(hat), HAT_S, HAT_S, 0.004); hatM.position.y = 0.22; headG.add(hatM); }
  const P = {
    root, puppet, legs, arms, headG, body, face, hat: hatM, mustache, props: {},
    pose: {}, expr: 'neutral',
    setFace(expr) { if (expr !== this.expr) { this.expr = expr; face.material.map = faceTexture(expr, { mustache, monocle }); face.material.needsUpdate = true; } },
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
