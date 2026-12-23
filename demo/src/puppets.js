// Flat 2D ink stickmen (STYLE_GUIDE §2): canvas-drawn parts on unlit planes, scene-tinted, shadow-casting.
import * as THREE from 'three';

export const INK = '#141414';
const INK_M = 0.016;                       // outline width in metres (≈3.2% of a 0.5 m head)

function canvas2d(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round';
  return [c, g];
}
function toTexture(c) {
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
export function faceTexture(expr, { mustache = false } = {}) {
  const key = expr + (mustache ? '+m' : '');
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
    case 'worried': dot(cx - ex); dot(cx + ex); brow(cx - ex, ey - s * 0.09, s * 0.02); brow(cx + ex, ey - s * 0.09, -s * 0.02);
      g.beginPath(); for (let i = 0; i <= 20; i++) { const x = cx - s * 0.09 + (i / 20) * s * 0.18, y = s * 0.7 + Math.sin(i * 0.9) * s * 0.012; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.fillStyle = '#7FC4FF'; g.lineWidth = s * 0.012; { const x = s * 0.82, y = s * 0.33;           // sweat drop
        g.beginPath(); g.moveTo(x, y - s * 0.05); g.quadraticCurveTo(x + s * 0.035, y + s * 0.01, x, y + s * 0.03); g.quadraticCurveTo(x - s * 0.035, y + s * 0.01, x, y - s * 0.05); g.fill(); g.stroke(); }
      g.fillStyle = INK; g.lineWidth = s * 0.026; break;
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
  if (mustache) {                           // handlebar mustache, sits over the upper lip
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

// ---------- BODIES (costume = flat fill + ≤2 flat details) ----------
const BODY_W = 0.36, BODY_H = 0.7;
function bodyTexture(kind, seed) {
  const W = 256, H = 512, [c, g] = canvas2d(W, H), lw = INK_M * W / BODY_W;
  const shape = () => blob(g, W / 2, H / 2, W / 2 - lw, H / 2 - lw, { seed, n: 2.5, taper: 0.07, amp: 0.008 });
  shape(); g.save(); g.clip();
  const fillAll = (col) => { g.fillStyle = col; g.fillRect(0, 0, W, H); };
  const line = (x0, y0, x1, y1, w = lw * 0.7, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  switch (kind) {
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
  switch (kind) {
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
  }
  return toTexture(c);
}

// ---------- PROPS (flat outlined cut-outs) ----------
function propTexture(kind) {
  const W = 256, H = 512, [c, g] = canvas2d(W, H);
  g.strokeStyle = INK; g.lineWidth = 9;
  if (kind === 'roller') {                 // long pole, roller head at the bottom
    g.fillStyle = '#B07A45'; g.beginPath(); g.roundRect(W / 2 - 9, 20, 18, H - 120, 8); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(W / 2 - 80, H - 110, 160, 70, 26); g.fill(); g.stroke();
    g.fillStyle = '#EEF2FF'; g.fillRect(W / 2 - 60, H - 95, 120, 8);
  } else if (kind === 'lemonade') {         // glass with straw and lemon
    g.lineWidth = 10;
    g.fillStyle = '#FFF2A0'; g.beginPath(); g.moveTo(58, 170); g.lineTo(198, 170); g.lineTo(180, 470); g.lineTo(76, 470); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; g.fillRect(84, 200, 16, 220);
    g.strokeStyle = '#D7262E'; g.lineWidth = 16; g.beginPath(); g.moveTo(150, 330); g.lineTo(170, 60); g.lineTo(225, 40); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 9; g.fillStyle = '#F2D23A'; g.beginPath(); g.arc(196, 172, 46, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.stroke();
  }
  return toTexture(c);
}

// ---------- RIG ----------
function part(tex, w, h, z = 0) {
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

export function makePuppet({ kind, head = '#FBF8F1', hat, mustache = false, seed = 1, scale = 1 }) {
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
  const face = part(faceTexture('neutral', { mustache }), 0.5, 0.5, 0.002); face.position.y = 0.22; face.castShadow = false; headG.add(face);
  if (hat) { const h = part(hatTexture(hat), HAT_S, HAT_S, 0.004); h.position.y = 0.22; headG.add(h); }
  const P = {
    root, puppet, legs, arms, headG, body, face, mustache, props: {},
    pose: {}, expr: 'neutral',
    setFace(expr) { if (expr !== this.expr) { this.expr = expr; face.material.map = faceTexture(expr, { mustache }); face.material.needsUpdate = true; } },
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
