// Every set in the film: Hanoi 1902 street, the cutaway, the brick sewer, the bounty office, the bathroom with its pipe, the town hall, the diagram stage and the rat farm.
import { THREE, rng, canvas, tex, shade, paint, std, mesh, lit, box, cyl, plane, paintTex, flat, brickTexture, signTexture, plankTexture, furrowTex } from './kit.js';
import { INK, canvas2d, toTexture, part, blob } from './puppets.js';
import { PRESETS } from './engine.js';
import { pileMaps } from './cast.js';

Object.assign(PRESETS, {
  dusk:  { ...PRESETS.day, skyTop: '#B07AC8', skyBot: '#FFD9A8', sun: '#FFB070', sunI: 2.6, hs: '#FF9EC0', hg: '#6A4A5A', hI: 0.85, fog: '#F7A07A', fogN: 30, fogF: 260, tint: '#FFDDBE', cloud: '#FFC0A0', disc: '#FFE0A0', bloom: 0.24 },
  night: { ...PRESETS.day, skyTop: '#1B2A6B', skyBot: '#3A4FA8', sun: '#9DB4FF', sunI: 1.1, hs: '#6F86E0', hg: '#4A3A6A', hI: 0.75, fog: '#33458F', fogN: 16, fogF: 120, tint: '#AEB8EE', cloud: '#5A6BC0', cOp: 0.6, disc: '#F4F1D8', discK: 1.6, rays: 0, vig: 0.34, bloom: 0.3 },
  office:{ ...PRESETS.room, sun: '#FFE9C4', sunI: 2.5, hs: '#FFE7C8', hg: '#B07A50', hI: 1.05 },
});
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const C = (hex, o = {}) => once('c' + hex + JSON.stringify(o), () => std({ color: hex, ...o }));

function cobbles(col, seed, rep) {
  const r = rng(seed), [c, g] = canvas(1024, 1024); g.fillStyle = shade(col, 0.55); g.fillRect(0, 0, 1024, 1024);
  for (let row = 0; row < 12; row++) for (let i = 0; i < 9; i++) {
    const w = 1024 / 8, h = 1024 / 12, x = i * w - (row % 2) * w / 2, k = 0.82 + ((i % 8) * 7 + row * 13) % 10 / 28;
    g.fillStyle = shade(col, k); g.beginPath(); g.roundRect(x + 6, row * h + 6, w - 12, h - 12, 26); g.fill();
    g.fillStyle = shade(col, k * 1.16); g.globalAlpha = 0.55; g.beginPath(); g.ellipse(x + w * 0.42, row * h + h * 0.36, w * 0.24, h * 0.15, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
  return tex(c, rep);
}
function flags(col, seed, rep) {
  const r = rng(seed), [c, g] = canvas(1024, 512); paint(g, 1024, 512, col, r, { dabs: 300, size: [8, 40], var: 0.08 });
  g.strokeStyle = shade(col, 0.62); g.lineWidth = 7;
  for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(0, i * 256 + 3); g.lineTo(1024, i * 256 + 3); g.stroke(); for (let k = 0; k < 4; k++) { const x = k * 256 + i * 128 + 20; g.beginPath(); g.moveTo(x, i * 256); g.lineTo(x, i * 256 + 256); g.stroke(); } }
  return tex(c, rep);
}
function slateTex(col, seed) {
  const r = rng(seed), [c, g] = canvas(512, 512); g.fillStyle = shade(col, 0.6); g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 9; x++) { g.fillStyle = shade(col, 0.84 + r() * 0.3); g.beginPath(); g.roundRect(x * 64 + (y % 2) * 32 + 2, y * 64 + 2, 60, 62, [0, 0, 14, 14]); g.fill(); }
  return tex(c, [2, 1]);
}
function lamppost(parent, x, z, { s = 1, on = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const I = C('#24303A', { roughness: 0.5, metalness: 0.3 });
  g.add(cyl(0.16, 0.2, 0.3, I, 0, 0.15, 0, 12), cyl(0.07, 0.11, 0.7, I, 0, 0.62, 0, 12), cyl(0.045, 0.055, 1.9, I, 0, 1.85, 0, 12), box(0.7, 0.05, 0.05, I, 0, 2.55, 0, 0.02), cyl(0.15, 0.09, 0.1, I, 0, 2.85, 0, 4));
  const glass = mesh(new THREE.CylinderGeometry(0.21, 0.13, 0.42, 4), std({ color: '#FFF0B8', emissive: '#FFD27A', emissiveIntensity: on ? 1.6 : 0.35 }), { cast: false }); glass.position.y = 3.1; g.add(glass);
  g.add(cyl(0.05, 0.25, 0.2, I, 0, 3.41, 0, 4), cyl(0.02, 0.04, 0.12, I, 0, 3.56, 0, 8)); return g;
}
const TILE = [3.0, 1.9];
function sewer(parent, { R = 4, cy = 0, z0 = 0, len = 40, step = -0.4, level = -1.1, ledgeX = 0.4, col = '#C4653A', back = 0.35, block = false, dry = false, lamps = [-6, -14, -23], lampI = 26, water = '#6F8A3A', endGlow = '#FFC56A' }) {
  const g = new THREE.Group(); g.position.set(0, cy, z0); parent.add(g);
  const bt = brickTexture(col, 5, [1, 1], '#E3B98A');
  const tube = new THREE.CylinderGeometry(R, R, len, 72, 1, true); { const uv = tube.attributes.uv, n = Math.round(2 * Math.PI * R / TILE[1]); for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v * len / TILE[0], u * n); } }
  tube.rotateX(Math.PI / 2); const tm = mesh(tube, lit(bt, back, { side: THREE.BackSide, emissive: '#FFC98A' }), { cast: block }); tm.position.z = -len / 2; g.add(tm);
  // ribs: slightly proud brick rings that make the depth read
  const rib = lit(brickTexture('#8E3F2C', 8, [18, 0.5], '#C98A60'), back * 0.8, { emissive: '#FFC98A' });
  for (let z = -3; z > -len; z -= 4.5) { const ro = mesh(new THREE.TorusGeometry(R, R * 0.035, 8, 72), rib, { cast: false }); ro.position.z = z; g.add(ro); }
  const chord = (y) => Math.sqrt(Math.max(0, R * R - y * y));
  const yS = step * 1, xR = chord(yS) + 0.01, lx = dry ? -xR : ledgeX;
  // walkway: segment of the circle below y = step and right of ledgeX
  const s = new THREE.Shape(); s.moveTo(lx, yS); s.lineTo(xR, yS); const a0 = Math.atan2(yS, xR);
  const N = 40, aEnd = dry ? -Math.PI - a0 : -Math.acos(Math.max(-1, Math.min(1, ledgeX / R))); for (let i = 1; i <= N; i++) { const a = a0 + (aEnd - a0) * i / N; s.lineTo(Math.cos(a) * R, Math.sin(a) * R); } s.closePath();
  const lg = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 40 }); lg.translate(0, 0, -len);
  const faceM = std({ map: (() => { const t = brickTexture('#B9643E', 9, [1 / 2.6, 1 / 1.7], '#E3B98A'); return t; })() });
  const topM = lit(flags('#D3AE84', 12, [1 / 1.8, 1 / 1.4]), 0.12);
  { const p = lg.attributes.position, nn = lg.attributes.normal, uv = lg.attributes.uv; for (let i = 0; i < p.count; i++) { if (nn.getY(i) > 0.9) uv.setXY(i, p.getX(i), p.getZ(i)); else if (Math.abs(nn.getX(i)) > 0.5) uv.setXY(i, p.getZ(i), p.getY(i)); } }
  // split top from front so each keeps its own paint
  const top = mesh(new THREE.PlaneGeometry(xR - lx, len), topM); { const uv = top.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (xR - lx), uv.getY(i) * len); }
  top.rotation.x = -Math.PI / 2; top.position.set((lx + xR) / 2, yS + 0.012, -len / 2); g.add(mesh(lg, faceM), top); top.castShadow = false;
  if (!dry) g.add(box(0.22, 0.12, len, C('#E9D3A8'), ledgeX + 0.09, yS + 0.03, -len / 2 - 0.02, 0.02));   // kerb
  let flow = null, fx = null;
  if (!dry) {
    const xl = -chord(level) - 0.01, r = rng(33), [c, q] = canvas(512, 1024); paint(q, 512, 1024, water, r, { dabs: 260, size: [14, 50], var: 0.12 });
    q.lineCap = 'round'; for (let i = 0; i < 46; i++) { q.strokeStyle = i % 3 ? shade(water, 1.5) : '#E9E7A0'; q.globalAlpha = 0.55; q.lineWidth = 4 + r() * 7; const x = 30 + r() * 450, y = 40 + r() * 900, L = 30 + r() * 90; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 14, y + L / 2, x, y + L); q.stroke(); } q.globalAlpha = 1;
    flow = tex(c, [1, len / 7]); const w = plane(ledgeX - xl, len, lit(flow, 0.28, { roughness: 0.35 }), (xl + ledgeX) / 2, level, -len / 2); w.rotation.x = -Math.PI / 2; w.receiveShadow = true; g.add(w);
    // the cut face of the water
    const ws = new THREE.Shape(); ws.moveTo(xl, level); ws.lineTo(ledgeX, level); const b0 = -Math.acos(ledgeX / R), b1 = -Math.PI - Math.atan2(level, chord(level)); for (let i = 0; i <= N; i++) { const a = b0 + (b1 - b0) * i / N; ws.lineTo(Math.cos(a) * R, Math.sin(a) * R); } ws.closePath();
    const [c2, q2] = canvas(1024, 512), gr = q2.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, shade(water, 1.35)); gr.addColorStop(0.35, water); gr.addColorStop(1, shade(water, 0.45)); q2.fillStyle = gr; q2.fillRect(0, 0, 1024, 512);
    q2.fillStyle = '#E9E7A0'; q2.fillRect(0, 0, 1024, 12); for (let i = 0; i < 60; i++) { q2.globalAlpha = 0.2 + r() * 0.35; q2.fillStyle = r() > 0.5 ? '#DDE08A' : shade(water, 0.5); q2.beginPath(); q2.arc(r() * 1024, 40 + r() * 470, 3 + r() * 12, 0, 7); q2.fill(); } q2.globalAlpha = 1;
    const wt = tex(c2); const hgt = R + level; wt.repeat.set(1 / (ledgeX - xl), 1 / hgt); wt.offset.set(-xl / (ledgeX - xl), R / hgt); fx = mesh(new THREE.ShapeGeometry(ws, 40), lit(wt, 0.3), { cast: false }); fx.position.z = 0.01; g.add(fx);
  }
  // far end: warm glow falling into the dark
  const [ec, eg] = canvas(256, 256), rg = eg.createRadialGradient(128, 128, 4, 128, 128, 128); rg.addColorStop(0, '#FFF3C8'); rg.addColorStop(0.3, endGlow); rg.addColorStop(1, '#7A3524'); eg.fillStyle = rg; eg.fillRect(0, 0, 256, 256);
  const end = mesh(new THREE.CircleGeometry(R, 48), new THREE.MeshBasicMaterial({ map: tex(ec), fog: false }), { cast: false, recv: false }); end.position.z = -len + 0.05; g.add(end);
  lamps.forEach((z, i) => { const sx = i % 2 ? 1 : -1, a = 0.62, lx2 = sx * Math.cos(a) * R * 0.93, ly = Math.sin(a) * R * 0.93, k = R / 4;
    g.add(box(0.26 * k, 0.4 * k, 0.26 * k, std({ color: '#FFE9A8', emissive: '#FFC04A', emissiveIntensity: 2.2 }), lx2, ly, z, 0.03, { cast: false })); g.add(box(0.36 * k, 0.09 * k, 0.36 * k, C('#24303A'), lx2, ly + 0.25 * k, z, 0.02, { cast: false }), box(0.36 * k, 0.07 * k, 0.36 * k, C('#24303A'), lx2, ly - 0.23 * k, z, 0.02, { cast: false }));
    const L = new THREE.PointLight('#FFB65A', lampI * k * k, 16 * k, 1.8); L.position.set(lx2 * 0.8, ly * 0.85, z + 0.3); g.add(L); });
  return { g, animate: (t) => { if (flow) flow.offset.y = -((t * 0.16) % 1); } };
}

// ---------- cutaway: London on top, the great sewer underneath ----------
const EW = 24, EH = 24;
function earthTexture(cy, R) {
  const S = 2048, [c, g] = canvas(S, S), r = rng(77), k = S / EW, X = (x) => (x + EW / 2) * k, Y = (y) => -y * k;
  const bands = [[0, '#8A5A36'], [-1.5, '#A86A3A'], [-4.4, '#C08446'], [-7.6, '#9C5B3C'], [-10.6, '#7A4438'], [-14.5, '#5E3634']];
  paint(g, S, S, '#A86A3A', r, { dabs: 10 });
  bands.forEach(([y, col], i) => { const yy = Y(y); g.save(); g.beginPath(); g.moveTo(0, S); g.lineTo(0, yy); for (let x = 0; x <= S; x += 32) g.lineTo(x, yy + (i ? Math.sin(x / 170 + i * 2) * 18 + Math.sin(x / 61 + i) * 7 : 0)); g.lineTo(S, S); g.closePath(); g.clip();
    g.fillStyle = col; g.fillRect(0, 0, S, S); for (let n = 0; n < 900; n++) { g.fillStyle = shade(col, 0.84 + r() * 0.34); g.globalAlpha = 0.45; const s = 6 + r() * 30; g.beginPath(); g.ellipse(r() * S, r() * S, s, s * (0.3 + r() * 0.3), 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore();
    if (i) { g.strokeStyle = shade(col, 0.68); g.lineWidth = 7; g.beginPath(); for (let x = 0; x <= S; x += 32) g.lineTo(x, yy + Math.sin(x / 170 + i * 2) * 18 + Math.sin(x / 61 + i) * 7); g.stroke(); } });
  g.lineJoin = g.lineCap = 'round';
  const stones = ['#D9B98A', '#B9A08A', '#E3C79A', '#8E7A78'];
  for (let i = 0; i < 230; i++) { const x = r() * EW - EW / 2, y = -0.9 - r() * 21, d = Math.hypot(x, y - cy); if (d < R + 1) continue; const s = (0.07 + r() * 0.2) * k; blob(g, X(x), Y(y), s, s * 0.7, { seed: i, amp: 0.05 }); g.fillStyle = stones[i % 4]; g.fill(); g.lineWidth = 4; g.strokeStyle = '#4A2A20'; g.stroke(); }
  // finds: a bone, a buried pot, a skull-less boot and a worm
  const ink = (w = 5) => { g.strokeStyle = '#2A1A18'; g.lineWidth = w; };
  const bone = (x, y, a) => { g.save(); g.translate(X(x), Y(y)); g.rotate(a); ink(16); g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.stroke(); for (const s of [-1, 1]) for (const o of [-1, 1]) { g.beginPath(); g.arc(s * 38, o * 9, 11, 0, 7); g.fillStyle = '#FBF3DC'; ink(6); g.stroke(); g.fill(); } g.strokeStyle = '#FBF3DC'; g.lineWidth = 11; g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.stroke(); g.restore(); };
  bone(-4.3, -10.7, 0.4); bone(4.6, -2.3, -0.5); bone(3.4, -11.6, -0.2);
  // small old house drains running down to the tunnel
  for (const x of [-2.55, 3.05]) { const y1 = cy + Math.sqrt((R + 0.6) ** 2 - x * x) - 0.55; g.fillStyle = '#D9713A'; ink(6); g.beginPath(); g.rect(X(x) - 20, Y(-0.2), 40, Y(y1) - Y(-0.2)); g.fill(); g.stroke(); for (let y = -0.7; y > y1; y -= 0.6) { g.fillStyle = '#B5532A'; g.beginPath(); g.roundRect(X(x) - 28, Y(y) - 9, 56, 18, 5); g.fill(); g.stroke(); } }
  // road slab edge
  g.fillStyle = '#6E7688'; g.fillRect(0, 0, S, 0.34 * k); for (let i = 0; i < 90; i++) { g.fillStyle = shade('#8C94A8', 0.85 + r() * 0.3); g.beginPath(); g.roundRect(i * (S / 80) + 2, 4, S / 80 - 5, 0.3 * k, 8); g.fill(); g.lineWidth = 3; g.strokeStyle = '#3A4052'; g.stroke(); }
  const t = tex(c); t.repeat.set(1 / EW, 1 / EH); t.offset.set(0.5, 1); return t;
}
function ringTexture(R, Ro, col) {
  const S = 2048, [c, g] = canvas(S, S), r = rng(9), k = S / 2 / Ro; g.translate(S / 2, S / 2); g.fillStyle = '#F0CFA0'; g.fillRect(-S / 2, -S / 2, S, S);
  const rows = 3, th = (Ro - R) / rows; for (let q = 0; q < rows; q++) { const r0 = (R + q * th) * k, r1 = r0 + th * k, n = 64 + q * 4; for (let i = 0; i < n; i++) { const a = (i + (q % 2) / 2) / n * Math.PI * 2, w = Math.PI * 2 / n; g.fillStyle = shade(col, 0.8 + r() * 0.42); g.beginPath(); g.arc(0, 0, r1 - 3, a + 0.007, a + w - 0.007); g.arc(0, 0, r0 + 3, a + w - 0.007, a + 0.007, true); g.closePath(); g.fill(); } }
  g.strokeStyle = INK; g.lineWidth = 12; for (const q of [R * k + 6, Ro * k - 6]) { g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); } return tex(c);
}

// ---------- shared pieces ----------
const T = '#F7EDD6', GREEN = '#2F7F5E', YEL = '#F2BE55';
const louver = () => once('louver', () => { const [c, g] = canvas(128, 512); g.fillStyle = GREEN; g.fillRect(0, 0, 128, 512); g.fillStyle = shade(GREEN, 0.55); for (let y = 30; y < 490; y += 26) g.fillRect(18, y, 92, 9); g.fillStyle = shade(GREEN, 1.35); for (let y = 40; y < 490; y += 26) g.fillRect(18, y, 92, 5); g.fillStyle = GREEN; g.fillRect(0, 244, 128, 30); return std({ map: tex(c) }); });
const wallM = (col, seed) => once('wall' + col + seed, () => std({ map: paintTex(col, seed, [1, 1], { dabs: 260, size: [14, 60], var: 0.07 }) }));
const roofM = (col = '#CF5C33') => once('roof' + col, () => std({ map: slateTex(col, 7) }));
const glassM = () => C('#2B4A7A', { roughness: 0.25, metalness: 0.2 }), glowM = () => once('glow', () => std({ color: '#D9A24A', emissive: '#FFB64A', emissiveIntensity: 0.7 }));
function prism(W, D, H, h, mat) { const sh = new THREE.Shape(); sh.moveTo(-0.3, 0); sh.lineTo(D + 0.1, 0); sh.lineTo(D / 2, H); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-W / 2, h, 0);
  const p = rg.attributes.position, uv = rg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.2, (p.getY(i) - h) / 1.1); return mesh(rg, mat); }
function windowS(g, x, y, w, h, { open = true, glow = false, z = 0 } = {}) {      // tall casement with louvred shutters
  g.add(box(w + 0.16, h + 0.16, 0.08, C(T), x, y, z + 0.03, 0.02), box(w + 0.3, 0.08, 0.2, C(T), x, y - h / 2 - 0.1, z + 0.08, 0.02));
  if (open) { g.add(plane(w, h, glow ? glowM() : glassM(), x, y, z + 0.08), box(0.05, h, 0.03, C(T), x, y, z + 0.095, 0), box(w, 0.05, 0.03, C(T), x, y + h * 0.12, z + 0.093, 0)); for (const s of [-1, 1]) g.add(box(w / 2, h, 0.05, louver(), x + s * (w * 0.75 + 0.09), y, z + 0.1, 0.01)); }
  else for (const s of [-1, 1]) g.add(box(w / 2 - 0.02, h, 0.05, louver(), x + s * w / 4, y, z + 0.1, 0.01));
}
// French colonial house; front face on local z = 0
function french(parent, { x = 0, z = 0, rotY = 0, W = 4.4, h = 4.8, D = 3.4, wall = YEL, seed = 1, balcony = true, glow = false, roof }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g); const fh = h / 2, n = Math.max(2, Math.round(W / 1.6)), sp = W / n;
  g.add(box(W, h, D, wallM(wall, seed), 0, h / 2, -D / 2, 0), box(W + 0.06, 0.4, 0.1, C(shade(wall, 0.7)), 0, 0.2, 0.03, 0.02), box(W + 0.3, 0.2, 0.34, C(T), 0, h - 0.02, 0.05, 0.04), box(W + 0.04, 0.13, 0.16, C(T), 0, fh, 0.06, 0.03)); g.add(prism(W + 0.35, D, 1.3, h + 0.08, roofM(roof)));
  for (const s of [-1, 1]) for (let y = 0.6; y < h - 0.3; y += 0.46) g.add(box(0.3, 0.3, 0.08, C(T), s * (W / 2 - 0.12), y, 0.02, 0.03));
  for (let i = 0; i < n; i++) { const wx = (i - (n - 1) / 2) * sp; windowS(g, wx, fh * 1.5, 0.52, fh * 0.56, { glow: glow && i % 2 === 0 });
    if (i === Math.floor(n / 2)) { g.add(box(1.0, 1.78, 0.08, C(T), wx, 0.89, 0.04, 0.02), box(0.78, 1.62, 0.07, C('#8A4A2A'), wx, 0.81, 0.08, 0.02), box(0.03, 1.6, 0.03, C('#4A2414'), wx, 0.8, 0.125, 0), box(1.3, 0.14, 0.5, C('#D9CDB4'), wx, 0.07, 0.25, 0.02)); } else windowS(g, wx, fh * 0.52, 0.52, fh * 0.5, { glow }); }
  if (balcony) { g.add(box(W * 0.62, 0.1, 0.62, C(T), 0, fh + 0.06, 0.32, 0.03), box(W * 0.62, 0.05, 0.05, C('#24303A'), 0, fh + 0.66, 0.6, 0.01)); for (let i = 0; i <= 12; i++) g.add(box(0.03, 0.56, 0.03, C('#24303A'), (i / 12 - 0.5) * W * 0.6, fh + 0.38, 0.6, 0)); }
  return g;
}
// narrow Old Quarter tube house: timber shopfront, stepped gable walls, tiled roof
function tube(parent, { x = 0, z = 0, rotY = 0, W = 2.1, h = 3.5, D = 3.4, wall = '#EAD3A6', awn = '#D9483B', seed = 1, glow = false }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
  g.add(box(W, h, D, wallM(wall, seed), 0, h / 2, -D / 2, 0), prism(W - 0.1, D, 1.05, h, roofM('#B9512F')));
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) g.add(box(0.2, 0.42, 0.9 - k * 0.14, wallM(wall, seed), s * (W / 2 - 0.02), h + 0.15 + k * 0.28, -0.42 - k * 0.42, 0.02));
  const wd = once('shopwood', () => std({ map: plankTexture('#8A5230', 3) })); g.add(box(W * 0.84, 1.66, 0.08, wd, 0, 0.83, 0.04, 0.02), box(W * 0.4, 1.36, 0.05, glow ? glowM() : C('#3A2218'), -W * 0.12, 0.72, 0.09, 0.01));
  const a = box(W * 0.98, 0.05, 0.95, once('awn' + awn, () => { const [c, k] = canvas(256, 64); for (let i = 0; i < 8; i++) { k.fillStyle = i % 2 ? T : awn; k.fillRect(i * 32, 0, 32, 64); } return std({ map: tex(c) }); }), 0, 1.84, 0.46, 0.01); a.rotation.x = 0.32; g.add(a);
  g.add(box(W, 0.1, 0.12, C(T), 0, h * 0.62, 0.05, 0.02)); for (const s of [-1, 1]) g.add(box(0.42, 0.72, 0.05, wd, s * 0.24, h * 0.8, 0.05, 0.02)); g.add(box(0.04, 0.72, 0.03, C('#3A2218'), 0, h * 0.8, 0.09, 0));
  for (const s of [-1, 1]) { const l = mesh(new THREE.SphereGeometry(0.15, 14, 10), std({ color: '#D7262E', emissive: '#FF4A2A', emissiveIntensity: glow ? 0.9 : 0.25 })); l.scale.y = 1.2; l.position.set(s * W * 0.36, 1.56, 0.72); g.add(l); }
  return g;
}
function tree(parent, x, z, s = 1, col = '#4E9A4A', seed = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const r = rng(seed), tr = cyl(0.12, 0.2, 2.6, C('#7A5236'), 0, 1.3, 0, 10); g.add(tr);
  for (let i = 0; i < 7; i++) { const b = mesh(new THREE.IcosahedronGeometry(0.62 + r() * 0.35, 2), once('leaf' + col + i % 3, () => std({ map: paintTex(shade(col, 0.85 + (i % 3) * 0.15), 4 + i, [1, 1], { dabs: 500, size: [10, 30], var: 0.22 }) }))); b.scale.y = 0.72; b.position.set((r() - 0.5) * 1.7, 2.7 + r() * 0.9, (r() - 0.5) * 1.3); g.add(b); } return g; }
const sign = (g, lines, w, h, x, y, z, o = {}) => { const m = box(w, h, 0.06, lit(signTexture(lines, { w: 1024, h: Math.round(1024 * h / w), ...o }), 0.3), x, y, z, 0.02); g.add(m); return m; };
// a mound of flat cut-outs (dead rats or tails) that can be scaled up from the ground
function mound(parent, kind, { n = 260, R = 1, H = 1, w = 0.3, h = 0.6, seed = 3, col = '#8A6A6A' }) {
  const g = new THREE.Group(); parent.add(g); const r = rng(seed), core = mesh(new THREE.ConeGeometry(R * 0.93, H * 0.93, 28), C(col)); core.position.y = H * 0.465; g.add(core);
  const map = pileMaps[kind]; const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(w, h), std({ map, alphaTest: 0.5, side: THREE.DoubleSide, emissiveMap: map, emissive: '#FFFFFF', emissiveIntensity: 0.18 }), n); m.castShadow = false; m.receiveShadow = true; const o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const k = 1 - Math.sqrt((i + 0.5) / n), a = (r() - 0.5) * Math.PI * 1.15, rr = R * (1 - k); o.position.set(Math.sin(a) * rr, Math.max(h * 0.2, k * H + 0.02), Math.cos(a) * rr + 0.02 + i * 0.0004); o.rotation.set(-0.3, a * 0.6, r() * 6.28); o.scale.setScalar(0.8 + r() * 0.45); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setScalar(0.72 + r() * 0.4)); }
  m.frustumCulled = false; g.add(m); g.visible = false; return g;
}
export function coinMesh(s = 1) { const [c, g] = canvas(512, 512); g.fillStyle = '#F2B632'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#A8701A'; g.lineWidth = 22; g.beginPath(); g.arc(256, 256, 212, 0, 7); g.stroke(); g.fillStyle = '#7A4A10'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 190px "Segoe UI Black"'; g.fillText('1', 256, 200); g.font = '900 120px "Segoe UI Black"'; g.fillText('XU', 256, 345);
  const G = new THREE.Group(), e = cyl(0.5, 0.5, 0.09, C('#D9942A', { metalness: 0.3, roughness: 0.5 }), 0, 0, 0, 40); e.rotation.x = Math.PI / 2; G.add(e); const f = mesh(new THREE.CircleGeometry(0.49, 40), once('coinface', () => lit(tex(c), 0.35)), { cast: false }); f.position.z = 0.052; G.add(f); G.scale.setScalar(s); return G; }

// ---------- street ----------
function buildStreet(scene) {
  const g = new THREE.Group(); scene.add(g);
  g.add(flat(7, 60, paintTex('#DDA768', 3, [2, 14], { dabs: 500, size: [10, 60], var: 0.08 }), 0, 0, -14)); for (const s of [-1, 1]) { g.add(flat(4, 60, flags('#E4CFA6', 4, [2, 24]), s * 5.0, 0.1, -14)); g.add(box(0.2, 0.14, 60, C('#F0E4C8'), s * 3.0, 0.05, -14, 0.03)); }
  const L = [['f', 4.4, YEL], ['t', 2.1, '#EAD3A6', '#3F8FB0'], ['t', 2.1, '#E59A6A', '#D9483B'], ['f', 4.6, '#F6D88A'], ['t', 2.1, '#CFE0C0', '#E0A02A'], ['f', 4.4, '#E8A45A']], R = [['t', 2.1, '#F0C9A0', '#2F8F7F'], ['f', 4.6, '#F6D88A'], ['t', 2.1, '#EAD3A6', '#D9483B'], ['t', 2.2, '#E7B0A0', '#3F6FB8'], ['f', 4.4, YEL], ['t', 2.1, '#CFE0C0', '#D9483B']];
  for (const [row, s] of [[L, -1], [R, 1]]) { let z = 4; row.concat(row).forEach(([k, W, wall, awn], i) => { z -= W / 2; (k === 'f' ? french : tube)(g, { x: s * 4.5, z, rotY: -s * Math.PI / 2, W, wall, awn, seed: i % 3 + 1, glow: true }); z -= W / 2 + 0.05; }); }
  tree(g, -3.5, -5.5, 1, '#4E9A4A', 2); tree(g, 3.5, -8, 1.05, '#D8452E', 5); tree(g, -3.5, -14, 1.1, '#D8452E', 7); tree(g, 3.5, -17, 1, '#4E9A4A', 9); lamppost(g, 2.75, -3.4, { s: 0.95 }); lamppost(g, -2.75, -10, { s: 0.95 });
  french(g, { x: 0, z: -31, W: 9, h: 6.4, wall: '#F6D88A', seed: 2 });
  // manhole in the road, iron cover beside it
  const hole = mesh(new THREE.CircleGeometry(0.5, 32), new THREE.MeshBasicMaterial({ color: '#1C1420' }), { cast: false }); hole.rotation.x = -Math.PI / 2; hole.position.set(0.55, 0.02, 0.3); const rim = mesh(new THREE.TorusGeometry(0.52, 0.06, 8, 36), C('#5A5F6E', { metalness: 0.4, roughness: 0.5 })); rim.rotation.x = -Math.PI / 2; rim.position.set(0.55, 0.03, 0.3);
  const lid = cyl(0.5, 0.5, 0.07, C('#4A4F5E', { metalness: 0.4, roughness: 0.5 }), 1.35, 0.05, -0.35, 32); const man = new THREE.Group(); man.add(hole, rim, lid); g.add(man);
  const bank = new THREE.Group(); g.add(bank); bank.add(box(0.1, 2.5, 0.1, C('#7A4A2A'), -0.42, 1.25, -0.5, 0.02), box(0.1, 2.5, 0.1, C('#7A4A2A'), 1.52, 1.25, -0.5, 0.02)); sign(bank, [['QUỸ', 180, 165], ['TIẾT KIỆM', 180, 362]], 2.3, 1.12, 0.55, 2.42, -0.44, { bg: '#1F7F5E', fg: '#FFE9A8', border: '#F2C230' });
  const plague = new THREE.Group(); g.add(plague); plague.add(box(0.1, 1.9, 0.1, C('#5A3A2A'), -0.95, 0.95, -0.9, 0.02), box(0.1, 1.9, 0.1, C('#5A3A2A'), 0.95, 0.95, -0.9, 0.02)); sign(plague, [['DỊCH HẠCH', 190, 170]], 2.3, 0.76, 0, 1.75, -0.82, { bg: '#8E1F28', fg: '#FFF3D8', border: '#2A0E14' });
  const lamp = new THREE.PointLight('#FFB65A', 0, 9, 1.6); lamp.position.set(-0.9, 1.6, 1.2); g.add(lamp);
  return { g, bank, plague, man, lamp, set(o = {}) { bank.visible = !!o.bank; plague.visible = !!o.plague; man.visible = !!(o.man || o.bank); lamp.intensity = o.lamp || 0; } };
}
// ---------- cutaway ----------
function buildCutaway(scene) {
  const g = new THREE.Group(); scene.add(g); const R = 4, cy = -5.7, Ro = 4.62;
  const sh = new THREE.Shape(); sh.moveTo(-EW / 2, 0); sh.lineTo(EW / 2, 0); sh.lineTo(EW / 2, -EH); sh.lineTo(-EW / 2, -EH); sh.closePath(); const hole = new THREE.Path(); hole.absarc(0, cy, R, 0, Math.PI * 2, true); sh.holes.push(hole);
  g.add(mesh(new THREE.ShapeGeometry(sh, 96), lit(earthTexture(cy, R), 0.24, { shadowSide: THREE.DoubleSide })));
  const ring = mesh(new THREE.RingGeometry(R, Ro, 96), lit(ringTexture(R, Ro, '#D0623A'), 0.25)); ring.position.set(0, cy, 0.16); g.add(ring);
  for (const [q, col, side] of [[R, '#9C4A2E', THREE.BackSide], [Ro, '#7A3A26', THREE.FrontSide]]) { const lip = mesh(new THREE.CylinderGeometry(q, q, 0.16, 96, 1, true), std({ color: col, side })); lip.rotation.x = Math.PI / 2; lip.position.set(0, cy, 0.08); g.add(lip); }
  const sw = sewer(g, { R, cy, step: -0.5, level: -1.25, ledgeX: 0.3, block: true, len: 34, back: 0.42, water: '#5E9AA0' }); sw.g.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
  g.add(flat(EW, 3.6, paintTex('#DDA768', 3, [7, 1.4]), 0, 0.0, -1.8), box(EW, 0.14, 0.2, C('#F0E4C8'), 0, 0.05, -3.55, 0.03), flat(EW, 1.6, flags('#E4CFA6', 4, [8, 0.9]), 0, 0.12, -4.42));
  const Z = -5.2; french(g, { x: -5.6, z: Z, W: 4.4, h: 4.6, wall: '#F6D88A', seed: 1 }); french(g, { x: -0.7, z: Z, W: 4.7, h: 5.0, wall: YEL, seed: 2 }); french(g, { x: 4.2, z: Z, W: 4.4, h: 4.5, wall: '#E8A45A', seed: 3 }); tree(g, 2.0, -3.4, 0.9, '#D8452E', 5); tree(g, -3.2, -3.4, 0.95, '#4E9A4A', 2); lamppost(g, 4.5, -3.3);
  return { g, animate: sw.animate };
}
function buildTunnel(scene) { const g = new THREE.Group(); scene.add(g); const s = sewer(g, { R: 2.3, cy: 1.25, z0: 5, len: 44, step: -1.25, level: -1.55, ledgeX: -0.55, back: 0.3, lamps: [-7.5, -13, -20, -28], lampI: 34, water: '#5E9AA0' });
  const noCat = new THREE.Group(); g.add(noCat); noCat.add(box(0.08, 1.5, 0.08, C('#7A4A2A'), 0.95, 0.75, -0.9, 0.02)); const m = part(noCatTexture(), 0.95, 0.95); m.position.set(0.95, 1.42, -0.84); noCat.add(m);
  return { g, noCat, animate: s.animate }; }
function noCatTexture() { const [c, g] = canvas2d(512, 512); g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#FFF6E0'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(256, 256, 236, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#4A4458'; g.beginPath(); g.ellipse(256, 330, 92, 96, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(150, 90); g.lineTo(210, 128); g.lineTo(302, 128); g.lineTo(362, 90); g.quadraticCurveTo(372, 260, 256, 266); g.quadraticCurveTo(140, 260, 150, 90); g.fill(); g.strokeStyle = '#4A4458'; g.lineWidth = 30; g.beginPath(); g.moveTo(330, 390); g.quadraticCurveTo(420, 380, 392, 270); g.stroke();
  g.fillStyle = '#F2D23A'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 42, 186, 20, 24, 0, 0, 7); g.fill(); } g.strokeStyle = '#D7262E'; g.lineWidth = 44; g.beginPath(); g.arc(256, 256, 208, 0, 7); g.stroke(); g.beginPath(); g.moveTo(112, 112); g.lineTo(400, 400); g.stroke(); return toTexture(c); }

// ---------- the bounty office ----------
function buildOffice(scene) {
  const g = new THREE.Group(); scene.add(g); const wd = std({ map: plankTexture('#A8683A', 4) }), dk = std({ map: plankTexture('#7A4526', 6) }), wall = std({ map: paintTex('#F0D9A0', 8, [3, 2], { dabs: 300, var: 0.05 }) }), wains = std({ map: paintTex(GREEN, 9, [4, 1]) });
  g.add(flat(12, 9, plankTexture('#C98A52', 2), 0, 0, 1)); g.add(box(12, 5, 0.1, wall, 0, 2.5, -2.45, 0), box(12, 1.15, 0.08, wains, 0, 0.57, -2.36, 0), box(12, 0.09, 0.16, C(T), 0, 1.18, -2.33, 0.02), box(12, 5, 0.1, wall, 0, 2.5, 6, 0)); for (const s of [-1, 1]) g.add(box(0.1, 5, 9, wall, s * 3.6, 2.5, 1.6, 0));
  windowS(g, -1.75, 2.45, 0.8, 1.5, { z: -2.4 }); g.add(plane(0.8, 1.5, new THREE.MeshBasicMaterial({ color: '#BFE4FF' }), -1.75, 2.45, -2.315));
  // shelf of ledgers
  const sh = new THREE.Group(); sh.position.set(1.95, 0, -2.1); g.add(sh); sh.add(box(1.3, 2.9, 0.12, dk, 0, 1.45, -0.18, 0.02)); const cols = ['#B5402F', '#2F6FA8', '#E0A93A', '#3F8F6A', '#7A4A8A'], r = rng(5); for (let k = 0; k < 4; k++) { sh.add(box(1.3, 0.07, 0.42, wd, 0, 0.55 + k * 0.72, 0, 0.01)); let x = -0.58; while (x < 0.5) { const w = 0.08 + r() * 0.07, h = 0.42 + r() * 0.16; sh.add(box(w, h, 0.26, C(cols[Math.floor(r() * 5)]), x + w / 2, 0.59 + k * 0.72 + h / 2, 0.02, 0.01)); x += w + 0.012; } }
  // counter
  const desk = new THREE.Group(); g.add(desk); desk.add(box(3.4, 0.09, 0.85, wd, 0, 0.82, 0.05, 0.02), box(3.2, 0.78, 0.66, dk, 0, 0.39, 0.03, 0.02)); for (let i = 0; i < 4; i++) desk.add(box(0.66, 0.52, 0.04, wd, -1.2 + i * 0.8, 0.4, 0.375, 0.02));
  const brass = C('#E0A83A', { metalness: 0.55, roughness: 0.35 }), scale = new THREE.Group(); scale.position.set(0.02, 0.87, 0.18); g.add(scale); scale.add(cyl(0.1, 0.14, 0.05, brass, 0, 0.02, 0), cyl(0.018, 0.018, 0.5, brass, 0, 0.27, 0, 8), box(0.62, 0.025, 0.025, brass, 0, 0.5, 0, 0.005)); for (const s of [-1, 1]) scale.add(cyl(0.005, 0.005, 0.24, brass, s * 0.29, 0.38, 0, 6), cyl(0.13, 0.07, 0.04, brass, s * 0.29, 0.25, 0, 20));
  const coins = new THREE.Group(); g.add(coins); for (const [x, n] of [[-0.95, 7], [-0.8, 4], [-0.65, 5]]) for (let i = 0; i < n; i++) coins.add(cyl(0.06, 0.06, 0.018, C(i % 2 ? '#F2B632' : '#D9942A', { metalness: 0.3 }), x + (i % 3) * 0.004, 0.875 + i * 0.02, 0.28, 20));
  const price = new THREE.Group(); g.add(price); sign(price, [['1 ĐUÔI', 205, 185, '#FFF3D8'], ['= 1 XU', 205, 390, '#FFD25A']], 1.85, 0.96, 0.05, 2.32, -2.25, { bg: '#8E2A2A', border: '#F2C230' });
  const stamp = new THREE.Group(); stamp.position.set(0.05, 2.32, -2.17); g.add(stamp); { const [c, q] = canvas2d(1024, 512); q.translate(512, 256); q.rotate(-0.16); q.fillStyle = '#FFF6E0'; q.strokeStyle = '#D7262E'; q.lineWidth = 26; q.beginPath(); q.roundRect(-440, -165, 880, 330, 24); q.fill(); q.stroke(); q.fillStyle = '#D7262E'; q.font = '900 190px "Segoe UI Black"'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('BÃI BỎ', 0, 34); const m = part(toTexture(c), 2.0, 1.0); stamp.add(m); }
  const tails = mound(g, 'tail', { n: 420, R: 1.75, H: 1.45, w: 0.26, h: 0.52, col: '#C97A80' }); tails.position.set(0, 0, 0.75);
  const heap = mound(g, 'tail', { n: 130, R: 0.62, H: 0.5, w: 0.17, h: 0.34, seed: 8, col: '#C97A80' }); heap.position.set(0, 0.87, 0.05);
  return { g, price, stamp, tails, heap, scale, coins, set(o = {}) { price.visible = !o.noPrice; stamp.visible = !!o.stamp; stamp.scale.setScalar(o.stamp || 1); tails.visible = !!o.tails; tails.scale.setScalar(o.tails || 1); heap.visible = !!o.heap; heap.scale.setScalar(o.heap || 1); scale.visible = !o.heap && !o.tails; coins.visible = !o.tails; } };
}
// ---------- bathroom above, waste pipe below ----------
function buildBath(scene) {
  const g = new THREE.Group(); scene.add(g); const [c, q] = canvas(256, 256); q.fillStyle = '#C9DCE4'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { q.fillStyle = shade('#F4FAFA', 0.93 + ((i * 7 + j * 3) % 5) * 0.015); q.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
  g.add(box(8, 5, 0.1, std({ map: tex(c, [8, 5]) }), 0, 2.5, -1.35, 0), box(8, 0.16, 0.06, C('#2F7FB0'), 0, 1.5, -1.28, 0.01)); const [c2, q2] = canvas(256, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { q2.fillStyle = (i + j) % 2 ? '#3F6F8A' : '#F0E9D8'; q2.fillRect(i * 64, j * 64, 64, 64); } g.add(flat(8, 2.2, tex(c2, [4, 1.1]), 0, 0, -0.2)); for (const s of [-1, 1]) g.add(box(0.1, 5, 2.2, std({ map: tex(c, [2.2, 5]) }), s * 2.7, 2.5, -0.2, 0));
  const P = C('#FBFBF6', { roughness: 0.35 }), bowl = new THREE.Group(); g.add(bowl); const pts = [[0.2, 0], [0.22, 0.04], [0.13, 0.2], [0.17, 0.32], [0.34, 0.46], [0.38, 0.62], [0.33, 0.63], [0.28, 0.5], [0.12, 0.36]].map(([x, y]) => new THREE.Vector2(x, y)); const lb = mesh(new THREE.LatheGeometry(pts, 40), std({ color: '#FBFBF6', roughness: 0.35, side: THREE.DoubleSide })); bowl.add(lb); const seat = mesh(new THREE.TorusGeometry(0.33, 0.05, 10, 40), std({ map: plankTexture('#A8622E', 3) })); seat.rotation.x = Math.PI / 2; seat.scale.z = 0.6; seat.position.y = 0.66; bowl.add(seat);
  bowl.add(cyl(0.05, 0.05, 1.75, C('#C98A3A', { metalness: 0.5, roughness: 0.4 }), 0, 1.45, -0.95, 14), box(0.95, 0.5, 0.36, std({ map: plankTexture('#8A4A26', 5) }), 0, 2.5, -1.0, 0.04), box(1.05, 0.08, 0.44, C(T), 0, 2.78, -1.0, 0.02)); const chain = new THREE.Group(); chain.position.set(0.4, 2.3, -0.78); g.add(chain); for (let i = 0; i < 14; i++) chain.add(cyl(0.013, 0.013, 0.06, C('#B8862E'), 0, -i * 0.075, 0, 6)); chain.add(cyl(0.035, 0.045, 0.16, P, 0, -1.12, 0, 12));
  // cut face of the ground and the pipe up its middle
  const eM = once('bathEarth', () => std({ map: paintTex('#A86A3A', 12, [1.5, 2.5], { dabs: 700, size: [10, 46], var: 0.16 }) })); for (const s of [-1, 1]) { g.add(plane(5, 9, eM, s * 3.05, -4.85, 0.85), box(5, 0.35, 0.3, C('#E4CFA6'), s * 3.05, -0.17, 0.78, 0.02)); const pm = C('#C8653A'); g.add(box(0.13, 8.8, 0.3, pm, s * 0.52, -4.4, 0.8, 0.02)); for (let y = -1.2; y > -8.6; y -= 1.5) g.add(box(0.22, 0.24, 0.4, C('#9C4526'), s * 0.55, y, 0.82, 0.03)); }
  g.add(plane(1.1, 9, std({ map: paintTex('#5A3440', 5, [0.5, 3]), emissive: '#7A3A3A', emissiveIntensity: 0.25 }), 0, -4.5, 0.42));
  return { g, chain };
}
// ---------- town hall ----------
function buildHall(scene) {
  const g = new THREE.Group(); scene.add(g); g.add(flat(26, 20, paintTex('#E2B57A', 6, [6, 5], { dabs: 500, var: 0.07 }), 0, 0, 2)); const b = new THREE.Group(); b.position.z = -5; g.add(b); const wall = wallM('#F6D07A', 4);
  b.add(box(14, 6.6, 4, wall, 0, 3.3, -2, 0), box(14.4, 0.3, 0.6, C(T), 0, 6.6, 0.1, 0.05), box(14, 0.2, 0.3, C(T), 0, 3.6, 0.08, 0.03), prism(14.6, 4, 1.8, 6.75, roofM('#5F6E86'))); for (let i = 0; i < 4; i++) b.add(box(5 - i * 0.2, 0.18, 2 - i * 0.4, C('#EFE2C4'), 0, 0.09 + i * 0.18, 0.8 - i * 0.2, 0.02));
  for (const x of [-1.9, -0.85, 0.85, 1.9]) b.add(cyl(0.17, 0.2, 2.7, C(T), x, 2.05, 0.75, 20), box(0.5, 0.14, 0.5, C(T), x, 3.42, 0.75, 0.02), box(0.5, 0.14, 0.5, C(T), x, 0.76, 0.75, 0.02)); b.add(box(4.7, 0.3, 1.3, C(T), 0, 3.62, 0.5, 0.03)); const ped = new THREE.Shape(); ped.moveTo(-2.4, 0); ped.lineTo(2.4, 0); ped.lineTo(0, 1.1); ped.closePath(); const pe = mesh(new THREE.ExtrudeGeometry(ped, { depth: 0.5, bevelEnabled: false }), wall); pe.position.set(0, 4.95, 0.1); b.add(pe);
  b.add(box(1.2, 2.3, 0.1, C('#7A4526'), 0, 1.8, 0.04, 0.02)); const nameplate = sign(b, [['TÒA ĐỐC LÝ', 170, 118]], 3.9, 0.9, 0, 4.35, 0.62, { bg: '#1F4F7F', fg: '#FFF3D8', border: '#F2C230' });
  for (const x of [-5.4, -3.7, 3.7, 5.4]) { windowS(b, x, 2.0, 0.7, 1.7); windowS(b, x, 5.0, 0.7, 1.5); } const pole = cyl(0.04, 0.05, 3, C(T), 0, 9.2, -1, 10); b.add(pole); for (const [i, col] of [[0, '#2B4FA8'], [1, '#FBF6EA'], [2, '#D7262E']]) b.add(box(0.42, 0.85, 0.03, C(col), 0.27 + i * 0.42, 10.1, -1, 0)); tree(g, -5.4, -2.2, 1.15, '#4E9A4A', 3); tree(g, 5.4, -2.2, 1.15, '#D8452E', 6);
  // tally board
  const board = new THREE.Group(); board.position.set(0, 0, -1.6); g.add(board); for (const s of [-1, 1]) board.add(box(0.12, 3.3, 0.12, C('#7A4526'), s * 1.42, 1.65, -0.06, 0.02)); const faces = [['TUẦN ĐẦU', '8.000'], ['1 NGÀY, THÁNG 5', '15.000'], ['1 NGÀY, THÁNG 6', '20.000']].map(([a, n], i) => sign(board, [[a, 100, 118, '#FFD25A'], [n, 290, 345, '#FFFFFF']], 3.0, 1.62, 0, 2.55, 0, { bg: '#26463E', border: '#A8683A' }));
  const rats = mound(g, 'deadrat', { n: 420, R: 2.0, H: 2.0, w: 0.3, h: 0.66, col: '#6A5A66' }); rats.position.set(0, 0, -0.6);
  const poster = new THREE.Group(); g.add(poster); for (const s of [-1, 1]) poster.add(box(0.09, 2.4, 0.09, C('#7A4526'), s * 0.95, 1.2, -1.06, 0.02)); sign(poster, [['NỘP ĐUÔI', 180, 160, '#8E2A2A'], ['CÓ TIỀN!', 200, 380, '#1F6F4E']], 2.15, 1.12, 0, 2.05, -1.0);
  return { g, rats, set(o = {}) { board.visible = o.board !== undefined; nameplate.visible = !board.visible; faces.forEach((f, i) => { f.visible = i === o.board; }); rats.visible = !!o.rats; rats.scale.setScalar(o.rats || 1); rats.position.set(o.rx || 0, 0, o.rz ?? -0.6); poster.visible = !!o.poster; } };
}
// ---------- diagram stage ----------
function buildStage(scene) { const g = new THREE.Group(); scene.add(g); g.add(plane(30, 24, lit(paintTex('#F3D99A', 4, [6, 5], { var: 0.05 }), 0.25), 0, 6, -5), flat(30, 14, paintTex('#D9A05A', 5, [6, 3], { var: 0.06 }), 0, 0, 1));
  const coins = Array.from({ length: 9 }, () => { const c = coinMesh(0.34); g.add(c); return c; }), big = coinMesh(1); g.add(big); const eq = new THREE.Group(); g.add(eq); for (const y of [0.12, -0.12]) eq.add(box(0.42, 0.13, 0.08, C(INK), 0, y, 0, 0.02));
  const bed = box(1.5, 0.14, 0.7, std({ map: furrowTex('#E8C45A', '#B8862E', 4, [2, 1]) }), 0, 0.06, -0.1, 0.05); g.add(bed); return { g, coins, big, eq, bed, set() { coins.forEach((c) => { c.visible = false; }); big.visible = eq.visible = bed.visible = false; } }; }
// ---------- the rat farm outside town ----------
function buildFarm(scene) {
  const g = new THREE.Group(); scene.add(g); g.add(flat(60, 60, paintTex('#8FB04A', 7, [14, 14], { dabs: 600, var: 0.14 }), 0, -0.02, -18), flat(3.4, 40, paintTex('#D79A5A', 3, [1, 8], { var: 0.08 }), 0, 0, -6)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.add(flat(7, 3.6, furrowTex('#A8C24E', '#5E8A3A', i + 3, [1, 1], 9), s * 6.4, 0.01, -13 - i * 4.2));
  for (const [x, z, s, col] of [[-9, -44, 9, '#7E8FB8'], [6, -50, 12, '#8E86B8'], [17, -46, 9, '#7E8FB8'], [-20, -48, 10, '#9A86B0']]) { const m = mesh(new THREE.ConeGeometry(s, s * 1.1, 9), C(col), { cast: false }); m.position.set(x, s * 0.4, z); g.add(m); }
  const bam = once('bamboo', () => std({ map: plankTexture('#D9B054', 5) })), thatch = std({ map: furrowTex('#C99A4A', '#8A6428', 3, [1, 3], 16) });
  // hut
  const hut = new THREE.Group(); hut.position.set(-3.6, 0, -6.5); hut.rotation.y = 0.35; g.add(hut); hut.add(box(3.4, 2.1, 2.6, std({ map: plankTexture('#B9854A', 8) }), 0, 1.05, 0, 0.02), box(0.9, 1.6, 0.05, C('#3A2218'), 0.4, 0.8, 1.32, 0.01)); const rf = mesh(new THREE.ConeGeometry(2.9, 1.7, 4), thatch); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.85); rf.position.y = 2.85; hut.add(rf);
  for (const [x, z, k] of [[3.4, -5.5, 1], [-2.6, -9.5, 1.2], [4.4, -9, 1.2], [-4.4, -2.5, 0.9]]) { const b = new THREE.Group(); b.position.set(x, 0, z); b.scale.setScalar(k); g.add(b); b.add(cyl(0.12, 0.17, 1.9, C('#8FA85A'), 0, 0.95, 0, 10)); for (let i = 0; i < 7; i++) { const l = mesh(new THREE.SphereGeometry(1, 12, 8), C(i % 2 ? '#4E9A3E' : '#6FB04A')); l.scale.set(0.24, 0.95, 0.05); const a = (i / 7) * 6.28; l.position.set(Math.cos(a) * 0.65, 2.25, Math.sin(a) * 0.5); l.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.9); b.add(l); } }
  // cages: 3 wide, 3 high
  const cages = new THREE.Group(); cages.position.set(0, 0, -1.7); g.add(cages); const slots = [], bar = new THREE.CylinderGeometry(0.016, 0.016, 0.62, 6), n = 9 * 11, im = new THREE.InstancedMesh(bar, bam, n), o = new THREE.Object3D(); let k = 0;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = (c - 1) * 1.02, y = 0.16 + r * 0.74; cages.add(box(1.0, 0.07, 0.72, bam, x, y, 0, 0.02), box(1.0, 0.07, 0.72, bam, x, y + 0.66, 0, 0.02), plane(0.96, 0.62, C('#5A3A2A'), x, y + 0.33, -0.33)); slots.push([x, y + 0.04, -1.7]); for (let i = 0; i < 11; i++) { o.position.set(x - 0.47 + i * 0.094, y + 0.33, 0.34); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); } } im.castShadow = true; cages.add(im);
  const sg = new THREE.Group(); g.add(sg); for (const s of [-1, 1]) sg.add(box(0.1, 3.4, 0.1, bam, s * 1.62, 1.7, -2.15, 0.02)); sign(sg, [['TRẠI CHUỘT', 175, 130]], 3.1, 0.8, 0, 2.9, -2.08, { bg: '#F3E2B8', fg: '#8E2A2A' });
  return { g, slots, cages, sg, set(on = true) { cages.visible = sg.visible = on; } };
}
export const builders = { street: buildStreet, cutaway: buildCutaway, tunnel: buildTunnel, office: buildOffice, bath: buildBath, hall: buildHall, stage: buildStage, farm: buildFarm };
