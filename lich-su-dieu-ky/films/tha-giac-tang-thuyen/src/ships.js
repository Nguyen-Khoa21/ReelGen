// Ships of the Bach Dang film: big PAINTED cards with a thick ink outline, sails that wave, crew that can stand behind the rail.
// makeShip(kind, {seed, view:'side'|'front', crew}) -> {root, deckY, len, wide, set(t, {sail,row,tilt,bob,hole,holeX,fire,sink,crew})}
// origin = waterline, bow toward +x (side view). Put puppets at y = deckY, z = ship z - 0.05: the rail hides their legs.
import { THREE, rng, canvas, tex, shade } from './kit.js';
import { fig } from './dress.js';
const INK = '#141414', memo = new Map(), once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
const cut = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#FFFFFF', emissiveIntensity: 0.32, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 1, ...o });
// a canvas addressed in metres: x0..x1 across, y0..y1 up
function board(x0, x1, y0, y1, K, fn) {
  const [c, g] = canvas(Math.round((x1 - x0) * K), Math.round((y1 - y0) * K)); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK;
  const P = (x, y) => [(x - x0) * K, (y1 - y) * K];
  const path = (pts) => { g.beginPath(); pts.forEach((p, i) => { if (!i) g.moveTo(...P(p[0], p[1])); else if (p.length === 2) g.lineTo(...P(...p)); else g.quadraticCurveTo(...P(p[0], p[1]), ...P(p[2], p[3])); }); };
  const poly = (pts, fill, w = 0.05, line = INK) => { path(pts); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w * K; g.strokeStyle = line; g.stroke(); g.strokeStyle = INK; } };
  const line = (pts, w = 0.03, col = INK) => { path(pts); g.lineWidth = w * K; g.strokeStyle = col; g.stroke(); g.strokeStyle = INK; };
  const dot = (x, y, r, fill, w = 0.03) => { g.beginPath(); g.arc(...P(x, y), r * K, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (w) { g.lineWidth = w * K; g.stroke(); } };
  const clip = (pts, f) => { g.save(); path(pts); g.closePath(); g.clip(); f(); g.restore(); };
  fn({ g, P, poly, line, dot, clip, K });
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return { t, x0, x1, y0, y1 };
}
const onBoard = (b, z, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(b.x1 - b.x0, b.y1 - b.y0), cut(b.t, o)); m.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, z); return m; };

const KIND = {
  nguyen: { len: 6.2, wide: 1.6, deckY: 0.5, hull: '#8A3B2A', low: '#4A2A26', trim: '#E2A93A', sail: '#5F86B4', sailLow: '#466A98', mark: '元', markC: '#F6E7C0', masts: [[-1.75, 3.5, 1.7], [0.15, 4.9, 2.2], [1.95, 3.1, 1.5]] },
  namhan: { len: 5.4, wide: 1.4, deckY: 0.45, hull: '#9A6A32', low: '#5A3A22', trim: '#C8322E', sail: '#E0A23C', sailLow: '#C27F28', mark: '漢', markC: '#8E2A22', masts: [[-1.1, 3.7, 1.8], [1.0, 4.5, 2.0]] },
  luong: { len: 4.8, wide: 1.5, deckY: 0.4, hull: '#A07A44', low: '#5E4326', trim: '#5E4326', sail: '#D9C79A', sailLow: '#BBA36C', mark: '米', markC: '#7A5A2E', masts: [[0.1, 3.8, 2.0]] },
  cham: { len: 5.6, wide: 1.3, deckY: 0.42, hull: '#8F5A32', low: '#5A3822', trim: '#D9A24A', sail: '#E6CF9A', sailLow: '#CFB278', mark: 'sun', markC: '#F6E7C0', masts: [[0.25, 4.3, 2.3]], rows: 5 },
  vua: { len: 5.6, wide: 1.3, deckY: 0.42, hull: '#1FA7B8', low: '#12657C', trim: '#FFD25A', sail: '#E6CF9A', sailLow: '#CFB278', mark: 'sun', markC: '#F6E7C0', masts: [[0.25, 4.3, 2.3]], rows: 5 },
  tang: { len: 5.4, wide: 1.4, deckY: 0.45, hull: '#B07A3E', low: '#6A4526', trim: '#6A4526', sail: '#EAD7A6', sailLow: '#D0B47C', mark: '', markC: '#D7262E', masts: [[-0.9, 3.8, 1.9], [1.05, 4.4, 2.0]], bow: 1 },
  tran: { len: 4.6, wide: 0.9, deckY: 0.12, hull: '#7A4A2A', low: '#4A2C1C', trim: '#D7262E', masts: [] },
};
// outline of each hull, bow right
const HULL = {
  nguyen: [[-3.05, 1.95], [-1.75, 1.85], [-1.72, 1.08], [-0.2, 0.78, 1.55, 1.06], [2.5, 1.3, 3.15, 1.85], [3.1, 0.5, 2.3, -0.55], [2.0, -0.85, 1.4, -0.9], [-1.7, -0.9], [-2.5, -0.85, -2.7, -0.2]],
  namhan: [[-2.65, 1.65], [-1.6, 1.5], [-1.55, 0.95], [-0.1, 0.7, 1.4, 0.98], [2.2, 1.25, 2.75, 1.8], [2.7, 0.4, 2.0, -0.5], [1.7, -0.78, 1.2, -0.8], [-1.6, -0.8], [-2.3, -0.75, -2.4, -0.1]],
  luong: [[-2.35, 1.2], [-1.6, 1.05], [-0.1, 0.62, 1.4, 0.9], [2.0, 1.05, 2.4, 1.35], [2.3, 0.2, 1.7, -0.5], [1.5, -0.75, 1.0, -0.78], [-1.4, -0.78], [-2.0, -0.7, -2.15, 0]],
  cham: [[-2.95, 2.1], [-2.55, 2.05], [-2.35, 1.0, -1.5, 0.74], [-0.1, 0.5, 1.4, 0.74], [2.3, 0.95, 2.62, 2.1], [3.05, 2.2], [3.0, 0.35, 2.0, -0.5], [1.6, -0.72, 1.1, -0.75], [-1.5, -0.75], [-2.75, -0.6, -2.95, 2.1]],
  tran: [[-2.35, 0.78], [-1.9, 0.42], [-0.2, 0.28, 1.5, 0.42], [2.0, 0.5, 2.4, 0.95], [2.3, 0.1, 1.7, -0.28], [1.2, -0.4, 0.8, -0.42], [-1.2, -0.42], [-1.9, -0.36, -2.1, 0.1]],
};
HULL.vua = HULL.cham; HULL.tang = HULL.namhan;
const CH = (k) => k === 'cham' || k === 'vua';
const eye = (b, x, y, r, look = 0.25) => { b.dot(x, y, r, '#FBF6E6', 0.045); b.dot(x + r * look, y - r * 0.1, r * 0.5, INK, 0); b.dot(x + r * (look + 0.16), y + r * 0.14, r * 0.15, '#fff', 0); };
const hullBoard = (k) => once('hull' + k, () => { const q = KIND[k], L = q.len / 2 + 0.35; return board(-L, L, -1.15, k === 'tran' ? 1.2 : 2.75, k === 'tran' ? 340 : 300, (b) => {
  const H = HULL[k], r = rng(7), { poly, line, dot, clip, P, g, K } = b;
  if (k === 'nguyen' || k === 'namhan') { // stern cabin with a little tiled roof
    const s = k === 'nguyen' ? 0 : 0.35, x0 = -2.85 + s, x1 = -1.9 + s, y = k === 'nguyen' ? 1.85 : 1.5; poly([[x0, y - 0.2], [x1, y - 0.2], [x1, y + 0.42], [x0, y + 0.42]], '#B8322C', 0.045); poly([[x0 + 0.3, y + 0.06], [x1 - 0.3, y + 0.06], [x1 - 0.3, y + 0.32], [x0 + 0.3, y + 0.32]], '#3A1A16', 0.035); poly([[x0 - 0.22, y + 0.38], [x1 + 0.2, y + 0.38], [x1 - 0.1, y + 0.78], [x0 + 0.12, y + 0.78]], k === 'nguyen' ? '#3E5C7A' : '#C27F28', 0.05); }
  if (k === 'luong') for (let row = 0; row < 3; row++) for (let i = 0; i < 6 - row; i++) { const x = -1.75 + row * 0.27 + i * 0.54, y = 0.82 + row * 0.3; g.save(); g.beginPath(); g.ellipse(...P(x, y), 0.31 * K, 0.19 * K, 0, 0, 7); g.fillStyle = shade('#E3CD98', 0.9 + r() * 0.16); g.fill(); g.lineWidth = 0.04 * K; g.stroke(); g.restore(); line([[x + 0.2, y + 0.06], [x + 0.3, y + 0.16]], 0.03); }
  poly(H, q.hull, 0);
  clip(H, () => { for (let i = 0; i < 200; i++) { g.globalAlpha = 0.3; g.fillStyle = shade(q.hull, 0.86 + r() * 0.3); const [x, y] = P((r() - 0.5) * 2 * L, -1 + r() * 3); g.beginPath(); g.ellipse(x, y, (0.1 + r() * 0.35) * K, 0.03 * K, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    for (let i = -4; i < 9; i++) { const y = i * 0.2; line([[-L, y + 0.55], [0, y - 0.32, L, y + 0.6]], 0.018, shade(q.hull, 0.6)); }
    if (k !== 'tran') { poly([[-L, -0.16], [0, -0.5, L, 0.05], [L, -2], [-L, -2]], q.low, 0.04); for (let i = 0; i < 26; i++) dot(-2.6 + r() * 5, -0.62 + r() * 0.16, 0.03 + r() * 0.03, '#C9B48C', 0.012); }
    const y0 = k === 'tran' ? 0.3 : CH(k) ? 0.6 : 0.86; line([[-L, y0 + 0.36], [0, y0 - 0.38, L, y0 + 0.5]], 0.15, INK); line([[-L, y0 + 0.36], [0, y0 - 0.38, L, y0 + 0.5]], 0.09, q.trim); });
  poly(H, null, 0.075);
  if (k === 'nguyen' || k === 'namhan') { const n = k === 'nguyen' ? 6 : 5; for (let i = 0; i < n; i++) { const u = i / (n - 1), x = lerp(-1.4, k === 'nguyen' ? 1.35 : 1.1, u), y = 0.62 - 0.12 * Math.sin(u * 3.14) + 0.1 * u; dot(x, y, 0.23, i % 2 ? '#C8322E' : '#2F6FA8', 0.045); dot(x, y, 0.14, q.trim, 0.025); dot(x, y, 0.055, '#5A1E1A', 0.015); } }
  if (CH(k)) { for (const [x, y] of [[-2.75, 2.1], [2.86, 2.2]]) { dot(x, y + 0.08, 0.2, q.trim, 0.05); dot(x, y + 0.08, 0.09, '#B8452E', 0.03); } for (let i = 0; i < 7; i++) { const x = -1.75 + i * 0.52; poly([[x - 0.13, 0.12], [x, 0.3], [x + 0.13, 0.12], [x, -0.06]], q.trim, 0.03); } }
  if (k === 'tang') { poly([[-0.35, 1.0], [0.05, 1.0], [0.05, -0.85], [-0.35, -0.85]], '#D7262E', 0.045); for (const m of [-1, 1]) { poly([[-0.15, 0.95], [-0.15 + m * 0.75, 1.5], [-0.15 + m * 0.85, 0.75]], '#E8433A', 0.05); } dot(-0.15, 0.98, 0.17, '#D7262E', 0.05); }
  if (k !== 'luong') eye(b, k === 'tran' ? 1.86 : k === 'nguyen' ? 2.38 : CH(k) ? 2.2 : 2.08, k === 'tran' ? 0.32 : 0.78, k === 'tran' ? 0.13 : 0.24);
}); });
const crewBoard = (k) => once('crew' + k, () => { const L = KIND[k].len / 2; return board(-L, L, 0, 2.3, 230, (b) => { const n = k === 'tran' ? 5 : 5, hat = { nguyen: 'felt', namhan: 'felt', luong: 'khan', tran: 'khan', cham: 'khan', vua: 'khan', tang: 'felt' }[k], cols = { nguyen: ['#6E7F8E', '#8A93A0', '#5E7082'], namhan: ['#B5762E', '#8E4A2A', '#C8923A'], luong: ['#8A7A5A', '#6E6A5A', '#9A8A66'], tran: ['#C8502E', '#A8402E', '#B84830'], cham: ['#EADBB8', '#C9824A', '#D8C49A'], vua: ['#EADBB8', '#E0B24A', '#D8C49A'], tang: ['#C23A32', '#A8322C', '#CC4A3C'] }[k];
  for (let i = 0; i < n; i++) { const x = lerp(-L * 0.52, L * 0.56, i / (n - 1)), [X, Y] = b.P(x, KIND[k].deckY + (k === 'tran' ? -0.28 : 0)); fig(b.g, X, Y, 230 * 0.92, { col: cols[i % 3], low: shade(cols[i % 3], 0.65), hat, hc: k === 'tran' ? '#5A2A1E' : k === 'namhan' ? '#7A2A22' : CH(k) ? '#8E3A2A' : '#3A3340', arms: k === 'tran' ? 'hold' : ['one', 'down', 'hold', 'up', 'down'][i], mouth: [2, 0, 1, 2, 1][i], brow: 1, legs: false }); } }); });
const lerp = (a, b, u) => a + (b - a) * u;

// ---- sails ----
const sailTex = (k) => once('sail' + k, () => { const q = KIND[k]; const [c, g] = canvas(768, 1280), r = rng(3); g.lineJoin = g.lineCap = 'round'; const W = 768, H = 1280;
  const path = () => { g.beginPath(); g.moveTo(70, 40); g.lineTo(560, 110); g.quadraticCurveTo(740, 560, 738, 1190); g.lineTo(24, 1240); g.quadraticCurveTo(100, 620, 70, 40); g.closePath(); };
  path(); g.fillStyle = q.sail; g.fill(); g.save(); g.clip(); for (let i = 0; i < 7; i++) { const y0 = 60 + i * 172; g.fillStyle = i % 2 ? q.sailLow : q.sail; g.beginPath(); g.moveTo(0, y0 - 20); g.lineTo(W, y0 + 40 - i * 8); g.lineTo(W, y0 + 214 - i * 8); g.lineTo(0, y0 + 152); g.fill(); }
  for (let i = 0; i < 120; i++) { g.globalAlpha = 0.16; g.fillStyle = r() > 0.5 ? '#fff' : '#000'; g.beginPath(); g.ellipse(r() * W, r() * H, 30 + r() * 80, 6 + r() * 10, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  for (let i = 1; i < 7; i++) { const y0 = 40 + i * 172; g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.moveTo(0, y0); g.lineTo(W, y0 + 60 - i * 8); g.stroke(); g.strokeStyle = '#C99A5A'; g.lineWidth = 12; g.stroke(); }
  g.fillStyle = shade(q.sail, 1.35); g.strokeStyle = INK; g.lineWidth = 7; g.setLineDash([16, 12]); g.fillRect(470, 830, 120, 110); g.strokeRect(470, 830, 120, 110); g.setLineDash([]); g.restore();
  if (CH(k)) { g.fillStyle = '#C8502E'; g.strokeStyle = INK; g.lineWidth = 12; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.moveTo(370 + Math.cos(a - 0.17) * 150, 560 + Math.sin(a - 0.17) * 150); g.lineTo(370 + Math.cos(a) * 250, 560 + Math.sin(a) * 250); g.lineTo(370 + Math.cos(a + 0.17) * 150, 560 + Math.sin(a + 0.17) * 150); g.closePath(); g.fill(); g.stroke(); } g.beginPath(); g.arc(370, 560, 140, 0, 7); g.fillStyle = '#F0B63A'; g.fill(); g.lineWidth = 15; g.stroke(); }
  else if (k !== 'tang') { g.beginPath(); g.arc(370, 560, 190, 0, 7); g.fillStyle = q.markC; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.fillStyle = k === 'nguyen' ? '#A8322A' : '#F6E0A8'; g.font = '900 250px "Microsoft YaHei","SimHei",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(q.mark, 370, 572); }
  path(); g.lineWidth = 26; g.strokeStyle = INK; g.stroke(); const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
function sailMesh(k, w, h) { const geo = new THREE.PlaneGeometry(1, 1, 8, 10); geo.translate(0, 0.5, 0); const base = geo.attributes.position.array.slice(), m = new THREE.Mesh(geo, cut(sailTex(k))); m.scale.set(w, h, 1);
  m.userData.wave = (t, p, k) => { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const x = base[i] + 0.5, y = base[i + 1]; a[i] = base[i] + x * 0.035 * Math.sin(t * 3.1 + p - y * 3) * k; a[i + 1] = y + 0.012 * Math.sin(t * 4 + x * 5 + p) * k; a[i + 2] = 0.16 * x * Math.sin(t * 3.4 + p - x * 2.5 - y * 2) * k; } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); }; return m; }
const mastBoard = (h) => once('mast' + h, () => board(-0.45, 0.75, -0.2, h + 0.55, 130, (b) => { b.poly([[-0.075, 0], [0.075, 0], [0.05, h + 0.12], [-0.05, h + 0.12]], '#8A5A2E', 0.045); for (let i = 1; i < 6; i++) b.line([[-0.07, i * h / 6], [0.07, i * h / 6 + 0.03]], 0.03, '#5A3416'); b.poly([[0.03, h + 0.12], [0.68, h + 0.28], [0.03, h + 0.46]], '#D7262E', 0.045); }));
// ---- extras: burst hole, flames, oars ----
const holeTex = once('hole', () => { const [c, g] = canvas(512, 512), r = rng(12), pts = []; g.lineJoin = 'round'; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, R = (i % 2 ? 120 : 200) + r() * 40; pts.push([256 + Math.cos(a) * R, 256 + Math.sin(a) * R * 0.85]); } g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fillStyle = '#E2B87A'; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.beginPath(); pts.forEach((p, i) => { const q = [256 + (p[0] - 256) * 0.7, 256 + (p[1] - 256) * 0.7]; i ? g.lineTo(...q) : g.moveTo(...q); }); g.closePath(); g.fillStyle = '#1E1014'; g.fill(); const t = tex(c); return t; });
const fireTex = once('fire', () => { const [c, g] = canvas(384, 512); g.lineJoin = 'round'; const f = (k, col, w) => { g.beginPath(); const X = (x) => 192 + (x - 192) * k, Y = (y) => 490 + (y - 490) * k; g.moveTo(X(192), Y(20)); g.quadraticCurveTo(X(230), Y(150), X(300), Y(170)); g.quadraticCurveTo(X(290), Y(230), X(350), Y(270)); g.quadraticCurveTo(X(370), Y(480), X(192), Y(490)); g.quadraticCurveTo(X(14), Y(480), X(40), Y(290)); g.quadraticCurveTo(X(90), Y(260), X(80), Y(170)); g.quadraticCurveTo(X(170), Y(150), X(192), Y(20)); g.fillStyle = col; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } }; f(1, '#F0572A', 16); f(0.68, '#FFA52E'); f(0.4, '#FFE27A'); return tex(c); });
const oarBoard = once('oar', () => board(-0.2, 0.2, -1.25, 0.25, 220, (b) => { b.line([[0, 0.2], [0, -0.9]], 0.09); b.line([[0, 0.2], [0, -0.9]], 0.045, '#C08A4A'); b.poly([[-0.1, -0.75], [0.1, -0.75], [0.12, -1.18], [-0.12, -1.18]], '#C08A4A', 0.04); }));

// ---- front view: the ship coming at you, with a face ----
const frontBoard = (k) => once('front' + k, () => { const q = KIND[k]; return board(-1.75, 1.75, -1.1, 2.3, 300, (b) => { const { poly, line, dot, clip, g, P, K } = b, r = rng(5);
  const H = [[-1.45, 1.55], [0, 1.05, 1.45, 1.55], [1.4, 0.3, 0.85, -0.45], [0.4, -0.95, 0, -0.98], [-0.4, -0.95, -0.85, -0.45], [-1.4, 0.3, -1.45, 1.55]];
  poly(H, q.hull, 0); clip(H, () => { for (let i = 0; i < 120; i++) { g.globalAlpha = 0.3; g.fillStyle = shade(q.hull, 0.86 + r() * 0.3); const [x, y] = P(-1.5 + r() * 3, -1 + r() * 2.8); g.beginPath(); g.ellipse(x, y, (0.1 + r() * 0.3) * K, 0.03 * K, 0, 0, 7); g.fill(); } g.globalAlpha = 1; for (let i = -5; i < 8; i++) { line([[-1.6, i * 0.22 + 0.5], [0, i * 0.22 - 0.1, 1.6, i * 0.22 + 0.5]], 0.018, shade(q.hull, 0.6)); } poly([[-2, 0.0], [0, -0.5, 2, 0.0], [2, -2], [-2, -2]], q.low, 0.04); line([[-1.6, 1.4], [0, 0.88, 1.6, 1.4]], 0.17); line([[-1.6, 1.4], [0, 0.88, 1.6, 1.4]], 0.1, q.trim); });
  poly(H, null, 0.075); poly([[-0.13, 1.42], [0.13, 1.42], [0.1, -0.9], [-0.1, -0.9]], shade(q.hull, 0.75), 0.05);
  for (const s of [-1, 1]) { eye(b, s * 0.66, 0.58, 0.27, -s * 0.25); line([[s * 1.02, 0.98], [s * 0.34, 0.72]], 0.09); }
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const [X, Y] = P(s * (0.42 + i * 0.52), 0.45 + i * 0.1); } }); });
const frontCrew = (k) => once('fcrew' + k, () => board(-1.75, 1.75, 0, 3.2, 230, (b) => { for (let i = 0; i < 4; i++) { const [X, Y] = b.P(-0.96 + i * 0.64, 0.82 + Math.abs(i - 1.5) * 0.12); fig(b.g, X, Y, 225, { col: (CH(k) ? ['#EADBB8', '#C9824A'] : k === 'tang' ? ['#C23A32', '#A8322C'] : ['#6E7F8E', '#8A93A0'])[i % 2], low: CH(k) ? '#A08A5E' : k === 'tang' ? '#6E2420' : '#4A5866', hat: CH(k) ? 'khan' : 'felt', hc: CH(k) ? '#8E3A2A' : '#3A3340', arms: ['one', 'hold', 'down', 'up'][i], mouth: [2, 1, 2, 1][i], brow: 1, legs: false }); } }));

export function makeShip(kind = 'nguyen', { seed = 1, view = 'side', crew = false } = {}) {
  const q = KIND[kind] || KIND.nguyen, k = KIND[kind] ? kind : 'nguyen', root = new THREE.Group(), body = new THREE.Group(), sails = [], oars = []; root.add(body);
  let men, hole, flames = [];
  if (view === 'front') {
    const m = onBoard(mastBoard(4.6), -0.5); m.position.y += 0.6; body.add(m); const s = sailMesh(k, 3.1, 3.7); s.position.set(0.1, 1.55, -0.4); body.add(s); sails.push([s, 3.7]);
    men = onBoard(frontCrew(k), -0.12); body.add(men, onBoard(frontBoard(k), 0));
  } else {
    q.masts.forEach(([x, h, w], i) => { const m = onBoard(mastBoard(h), -0.42 - i * 0.02); m.position.x += x; m.position.y += 0.5; body.add(m); const s = sailMesh(k, w, h - 0.95); s.position.set(x + 0.12, 1.35, -0.34 - i * 0.02); body.add(s); sails.push([s, h - 0.95]); });
    men = onBoard(crewBoard(k), -0.16); body.add(men); body.add(onBoard(hullBoard(k), 0));
    if (q.rows) for (let i = 0; i < q.rows; i++) { const o = onBoard(oarBoard, 0.04); o.geometry = o.geometry.clone(); o.geometry.translate(0, -0.5, 0); o.position.set(-1.55 + i * 0.66, 0.36, 0.05); body.add(o); oars.push(o); }
    if (k === 'tran') for (let i = 0; i < 4; i++) { const o = onBoard(oarBoard, 0.04); o.geometry.translate(0, -0.5, 0); o.position.set(-1.35 + i * 0.82, 0.34, 0.05); body.add(o); oars.push(o); }
  }
  hole = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), cut(holeTex)); hole.position.set(0.5, 0, 0.03); hole.visible = false; body.add(hole);
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.35), cut(fireTex, { emissiveIntensity: 1.1 })); f.geometry.translate(0, 0.6, 0); f.position.set((view === 'front' ? 0.45 : q.len * 0.17) * (i - 2), q.deckY + 0.25, 0.05 + i * 0.01 - (i % 2) * 0.12); f.visible = false; body.add(f); flames.push(f); }
  const set = (t, { sail = 1, row = 0, tilt = 0, bob = 1, hole: ho = 0, holeX = 0.4, fire = 0, sink = 0, crew: cr = crew } = {}) => {
    root.position.y = bob * 0.05 * Math.sin(t * 2.6 + seed * 1.7) - sink; root.rotation.z = tilt + bob * 0.018 * Math.sin(t * 2.1 + seed);
    sails.forEach(([s, h], i) => { s.scale.y = h * Math.max(0.08, sail); s.userData.wave(t, seed + i * 1.3, 1); }); men.visible = !!cr; men.position.y = (men.userData.y ??= men.position.y) + 0.03 * Math.abs(Math.sin(t * 6 + seed));
    oars.forEach((o, i) => { o.rotation.z = -0.15 + (row ? 0.55 * Math.sin(t * 9 * row + i * 0.25) : 0.1); });
    hole.visible = ho > 0.01; hole.scale.setScalar(Math.max(0.01, ho)); hole.position.x = holeX;
    flames.forEach((f, i) => { f.visible = fire > 0.01; const w = Math.sin(t * 11 + i * 2 + seed); f.scale.set(fire * (1 + 0.1 * w) * (i % 2 ? 0.8 : 1.1), fire * (1.1 + 0.22 * Math.sin(t * 13 + i * 3)) * (i % 2 ? 0.85 : 1.25), 1); f.rotation.z = 0.08 * w; });
  };
  set(0); return { root, deckY: view === 'front' ? 0.9 : q.deckY, len: view === 'front' ? 3 : q.len, wide: q.wide, set, kind: k };
}
// one flat card of the whole ship (hull + sails + crew), for far ships; w = its width; origin = waterline
export const shipCardTex = (k) => once('all' + k, () => { const q = KIND[k] || KIND.nguyen, [c, g] = canvas(1024, k === 'tran' ? 512 : 1024), S = 1024 / (q.len + 0.7), base = k === 'tran' ? 400 : 850; g.imageSmoothingQuality = 'high';
  const put = (b, dx = 0, dy = 0) => { const im = b.t.image, w = (b.x1 - b.x0) * S; g.drawImage(im, 512 + (b.x0 + dx) * S, base - (b.y1 + dy) * S, w, (b.y1 - b.y0) * S); };
  q.masts.forEach(([x, h, w]) => { put(mastBoard(h), x, 0.5); g.drawImage(sailTex(k).image, 512 + (x + 0.12 - w / 2) * S, base - (h + 0.4) * S, w * S, (h - 0.95) * S); }); put(crewBoard(k)); put(hullBoard(k)); const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; });
export function shipCard(kind = 'nguyen', w = 2.4) { const k = KIND[kind] ? kind : 'nguyen', h = k === 'tran' ? w / 2 : w, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), cut(shipCardTex(k))); m.geometry.translate(0, h * ((k === 'tran' ? 400 / 512 : 850 / 1024) - 0.5), 0); m.userData.bob = 0; return m; }
