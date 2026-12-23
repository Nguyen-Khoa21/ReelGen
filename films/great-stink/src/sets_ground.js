// Street-level and under-street sets: the poster cutaway, the brick sewer (normal and giant), Broad Street with its pump, and the East End.
import { THREE, rng, canvas, tex, shade, paint, std, mesh, lit, box, cyl, plane, paintTex, flat, brickTexture, signTexture, plankTexture } from './kit.js';
import { INK, canvas2d, toTexture, part, blob } from './puppets.js';

const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const C = (hex, o = {}) => once('c' + hex + JSON.stringify(o), () => std({ color: hex, ...o }));

// ---------- painted grounds ----------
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

// ---------- terraced house: front face on local z = 0, looking +z ----------
function terrace(parent, { x = 0, z = 0, rotY = 0, W = 4, h = 4.6, floors = 2, wall = '#B5603C', front = null, door = '#2F9C8C', trim = '#F4EAD6', roof = '#5A6A86', seed = 1, shop = null, glow = false, D = 3, chim = [-1, 1], glass = '#2B3F7A' }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; parent.add(g);
  const T = C(trim), fh = h / floors;
  const wm = once('w' + wall + W + h, () => { const m = std({ map: brickTexture(wall, seed, [W / 3.4, h / 2.15], shade(wall, 1.45)) }); return m; });
  g.add(box(W, h, D, wm, 0, h / 2, -D / 2, 0));
  if (front) g.add(box(W - 0.04, fh * 0.96, 0.1, std({ map: paintTex(front, seed + 5, [1, 1], { dabs: 200, var: 0.05 }) }), 0, fh * 0.48, 0.03, 0.02));
  g.add(box(W + 0.02, 0.16, 0.24, T, 0, h - 0.05, 0.06, 0.03)); g.add(box(W, 0.1, 0.16, T, 0, fh, 0.08, 0.02));
  // roof prism, ridge along x
  const sh = new THREE.Shape(); sh.moveTo(-0.12, 0); sh.lineTo(D, 0); sh.lineTo(D / 2, 1.0); sh.closePath();
  const rg = new THREE.ExtrudeGeometry(sh, { depth: W - 0.03, bevelEnabled: false }); rg.rotateY(Math.PI / 2); rg.translate(-W / 2 + 0.015, h + 0.03, 0);
  { const p = rg.attributes.position, uv = rg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.2, (p.getY(i) - h) / 1.1); }
  g.add(mesh(rg, once('s' + roof, () => std({ map: slateTex(roof, 7) }))));
  chim.forEach((sx, k) => { const cx = sx * (W / 2 - 0.36), H = 1.55; g.add(box(0.5, H, 0.5, C(shade(wall, 0.86)), cx, h + H / 2 + 0.05, -0.85, 0.03)); g.add(box(0.6, 0.12, 0.6, T, cx, h + H + 0.08, -0.85, 0.02));
    for (const o of [-0.13, 0.13]) g.add(cyl(0.065, 0.085, 0.3, C('#D9713A'), cx + o, h + H + 0.28, -0.85, 12)); });
  const window_ = (wx, wy, ww, wh) => { g.add(box(ww + 0.22, wh + 0.22, 0.1, T, wx, wy, 0.05, 0.02)); g.add(box(ww + 0.36, 0.09, 0.2, T, wx, wy - wh / 2 - 0.11, 0.1, 0.02));
    const gm = glow ? once('glow', () => std({ color: '#D9A24A', emissive: '#FFB64A', emissiveIntensity: 0.55 })) : C(glass, { roughness: 0.25, metalness: 0.2 });
    g.add(plane(ww, wh, gm, wx, wy, 0.112)); g.add(box(0.05, wh, 0.03, T, wx, wy, 0.13, 0)); g.add(box(ww, 0.06, 0.03, T, wx, wy, 0.128, 0));
    if (!glow) { const s = plane(ww * 0.16, wh * 0.8, once('shine', () => new THREE.MeshBasicMaterial({ color: '#9FC4F2', transparent: true, opacity: 0.35 })), wx - ww * 0.3, wy, 0.118); g.add(s); } };
  const n = Math.max(2, Math.round(W / 1.6)), sp = W / n;
  for (let f = 1; f < floors; f++) for (let i = 0; i < n; i++) window_((i - (n - 1) / 2) * sp, f * fh + fh * 0.5, 0.72, fh * 0.52);
  if (shop) {
    g.add(box(W * 0.92, 0.46, 0.16, lit(signTexture([[shop[0], 150, 134, '#F4EAD6']], { bg: shop[1], border: '#F2C230', w: 1280, h: 256 }), 0.22), 0, fh - 0.3, 0.1, 0.02));
    window_(-W * 0.17, 1.02, W * 0.46, 0.96); g.add(box(W * 0.54, 0.42, 0.12, C(shade(shop[1], 0.8)), -W * 0.17, 0.21, 0.05, 0.02));
  } else for (let i = 1; i < n; i++) window_((i - (n - 1) / 2) * sp * 0.98, fh * 0.53, 0.76, fh * 0.44);
  const dx = shop ? W * 0.3 : -(n - 1) / 2 * sp;
  g.add(box(1.0, 1.82, 0.1, T, dx, 0.95, 0.06, 0.02)); g.add(box(0.8, 1.62, 0.08, C(door), dx, 0.85, 0.1, 0.02)); g.add(box(0.3, 0.5, 0.03, C(shade(door, 0.8)), dx - 0.19, 1.2, 0.145, 0.01)); g.add(box(0.3, 0.5, 0.03, C(shade(door, 0.8)), dx + 0.19, 1.2, 0.145, 0.01));
  const kn = mesh(new THREE.SphereGeometry(0.045, 12, 8), C('#E8B54A', { metalness: 0.7, roughness: 0.35 })); kn.position.set(dx + 0.3, 0.82, 0.17); g.add(kn); g.add(box(1.16, 0.12, 0.42, C('#D9CDB4'), dx, 0.06, 0.24, 0.02));
  return g;
}

function lamppost(parent, x, z, { s = 1, on = false } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const I = C('#24303A', { roughness: 0.5, metalness: 0.3 });
  g.add(cyl(0.16, 0.2, 0.3, I, 0, 0.15, 0, 12), cyl(0.07, 0.11, 0.7, I, 0, 0.62, 0, 12), cyl(0.045, 0.055, 1.9, I, 0, 1.85, 0, 12), box(0.7, 0.05, 0.05, I, 0, 2.55, 0, 0.02), cyl(0.15, 0.09, 0.1, I, 0, 2.85, 0, 4));
  const glass = mesh(new THREE.CylinderGeometry(0.21, 0.13, 0.42, 4), std({ color: '#FFF0B8', emissive: '#FFD27A', emissiveIntensity: on ? 1.6 : 0.35 }), { cast: false }); glass.position.y = 3.1; g.add(glass);
  g.add(cyl(0.05, 0.25, 0.2, I, 0, 3.41, 0, 4), cyl(0.02, 0.04, 0.12, I, 0, 3.56, 0, 8)); return g;
}

// ---------- brick sewer: a tube along -z with a walkway on the right and a channel on the left ----------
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
  const pot = (x, y) => { g.save(); g.translate(X(x), Y(y)); g.rotate(0.3); g.fillStyle = '#4E8FA8'; ink(6); g.beginPath(); g.moveTo(-20, -40); g.lineTo(20, -40); g.quadraticCurveTo(16, -20, 38, 6); g.quadraticCurveTo(30, 44, 0, 44); g.quadraticCurveTo(-30, 44, -38, 6); g.quadraticCurveTo(-16, -20, -20, -40); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#F2C230'; g.lineWidth = 7; g.beginPath(); g.moveTo(-33, 4); g.lineTo(33, 4); g.stroke(); g.restore(); };
  pot(-4.7, -2.4); pot(1.2, -11.9);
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
function cabTexture() {                      // hansom cab + horse, heading right; 5.4 x 2.7 m
  const [c, g] = canvas2d(2048, 1024); const L = (w = 12) => { g.lineWidth = w; g.strokeStyle = INK; };
  const fs = (col, w) => { g.fillStyle = col; g.fill(); L(w); g.stroke(); };
  L(16); g.beginPath(); g.moveTo(820, 640); g.quadraticCurveTo(1100, 560, 1500, 590); g.stroke();                                              // shaft
  for (const [x, a] of [[1190, 0.16], [1290, -0.12], [1540, 0.14], [1630, -0.2]]) { g.save(); g.translate(x, 660); g.rotate(a); g.beginPath(); g.moveTo(-34, 0); g.lineTo(32, 0); g.lineTo(20, 290); g.lineTo(-20, 290); g.closePath(); fs('#8A4E2C'); g.beginPath(); g.roundRect(-26, 286, 56, 44, 8); fs(INK); g.restore(); }
  g.beginPath(); g.moveTo(1140, 560); g.quadraticCurveTo(1070, 600, 1080, 780); g.quadraticCurveTo(1120, 770, 1160, 620); g.closePath(); fs('#3A2016');   // tail
  g.beginPath(); g.moveTo(1140, 600); g.quadraticCurveTo(1130, 480, 1260, 490); g.quadraticCurveTo(1420, 520, 1560, 470); g.quadraticCurveTo(1650, 400, 1690, 270); g.lineTo(1712, 226); g.lineTo(1738, 268); g.quadraticCurveTo(1810, 320, 1886, 402); g.quadraticCurveTo(1900, 460, 1844, 470); g.quadraticCurveTo(1780, 460, 1750, 420); g.quadraticCurveTo(1740, 560, 1690, 640); g.quadraticCurveTo(1660, 720, 1540, 710); g.quadraticCurveTo(1340, 740, 1220, 700); g.quadraticCurveTo(1150, 690, 1140, 600); g.closePath(); fs('#A8623A');
  g.beginPath(); g.moveTo(1706, 240); g.quadraticCurveTo(1610, 300, 1560, 466); g.quadraticCurveTo(1620, 470, 1660, 410); g.quadraticCurveTo(1700, 340, 1728, 268); g.closePath(); fs('#3A2016');
  g.fillStyle = INK; g.beginPath(); g.arc(1776, 340, 11, 0, 7); g.fill(); g.strokeStyle = '#D7262E'; g.lineWidth = 26; g.beginPath(); g.moveTo(1590, 460); g.quadraticCurveTo(1650, 580, 1590, 710); g.stroke();
  // body
  g.beginPath(); g.moveTo(420, 300); g.quadraticCurveTo(440, 250, 520, 250); g.lineTo(800, 250); g.quadraticCurveTo(850, 260, 850, 320); g.lineTo(840, 520); g.lineTo(960, 640); g.lineTo(940, 700); g.lineTo(470, 700); g.quadraticCurveTo(410, 560, 420, 300); g.closePath(); fs('#8E2438', 14);
  g.beginPath(); g.roundRect(560, 310, 200, 190, 18); fs('#9FC4F2', 12); g.fillStyle = '#F2C230'; g.fillRect(430, 540, 420, 20); L(6); g.strokeRect(430, 540, 420, 20);
  // driver on the back perch
  L(14); g.beginPath(); g.moveTo(380, 330); g.lineTo(300, 330); g.lineTo(300, 610); g.lineTo(440, 640); g.stroke(); g.save(); g.translate(0, 44); blob(g, 330, 190, 56, 100, { seed: 4, n: 2.5 }); fs('#26407E', 11); blob(g, 338, 60, 58, 54, { seed: 6 }); fs('#FBF8F1', 11);
  g.fillStyle = INK; for (const x of [336, 366]) { g.beginPath(); g.arc(x, 58, 6, 0, 7); g.fill(); } g.beginPath(); g.roundRect(290, 0, 96, 30, 6); fs('#2A2C38', 8); g.beginPath(); g.roundRect(268, 26, 140, 14, 7); fs('#2A2C38', 7); g.restore();
  L(12); g.beginPath(); g.moveTo(370, 194); g.lineTo(450, 220); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(450, 220); g.quadraticCurveTo(1100, 320, 1850, 430); g.stroke();
  return toTexture(c);
}
function wheelTexture() { const [c, g] = canvas2d(512, 512); g.translate(256, 256); g.strokeStyle = INK; g.lineWidth = 16; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * Math.PI / 6); g.beginPath(); g.moveTo(0, 30); g.lineTo(0, 215); g.stroke(); g.restore(); }
  g.lineWidth = 48; g.beginPath(); g.arc(0, 0, 220, 0, 7); g.stroke(); g.strokeStyle = '#F2C230'; g.lineWidth = 24; g.stroke(); g.fillStyle = '#F2C230'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.arc(0, 0, 42, 0, 7); g.fill(); g.stroke(); return toTexture(c); }
function makeCab() { const root = new THREE.Group(), body = part(cabTexture(), 5.4, 2.7); body.position.y = 1.36; root.add(body); const w = part(wheelTexture(), 1.5, 1.5, 0.03); w.position.set(-0.98, 0.76, 0.03); root.add(w); root.traverse((o) => { if (o.isMesh) o.material.color.setScalar(0.88); });
  return { root, animate(t, v) { w.rotation.z = -t * v / 0.75; body.position.y = 1.36 + 0.014 * Math.sin(t * 9); } }; }
function skylineTexture(tint) {              // St Paul's, spires, chimneys: one flat hazy card
  const [c, g] = canvas2d(2048, 1024); g.fillStyle = tint; const R = (x, y, w, h) => g.fillRect(x, y, w, h);
  let r = rng(5), x = 0; while (x < 2048) { const w = 60 + r() * 100, h = 180 + r() * 150; R(x, 1024 - h, w + 2, h); if (r() > 0.4) R(x + w * 0.3, 1024 - h - 50, 22, 60); x += w; }
  const cx = 1010; R(cx - 260, 560, 520, 500); R(cx - 130, 430, 260, 200); g.beginPath(); g.ellipse(cx, 430, 124, 170, 0, Math.PI, 0); g.fill(); R(cx - 24, 180, 48, 100); g.beginPath(); g.ellipse(cx, 190, 26, 30, 0, 0, 7); g.fill(); R(cx - 5, 95, 10, 90); R(cx - 24, 118, 48, 10);
  for (const s of [-1, 1]) { R(cx + s * 215 - 36, 420, 72, 300); g.beginPath(); g.moveTo(cx + s * 215 - 40, 422); g.lineTo(cx + s * 215 + 40, 422); g.lineTo(cx + s * 215, 300); g.closePath(); g.fill(); }
  for (const sx of [330, 1700]) { R(sx - 30, 560, 60, 460); g.beginPath(); g.moveTo(sx - 38, 565); g.lineTo(sx + 38, 565); g.lineTo(sx, 330); g.closePath(); g.fill(); }
  return toTexture(c);
}

function buildCutaway(scene) {
  const g = new THREE.Group(); scene.add(g); const R = 4, cy = -5.7, Ro = 4.62;
  const sh = new THREE.Shape(); sh.moveTo(-EW / 2, 0); sh.lineTo(EW / 2, 0); sh.lineTo(EW / 2, -EH); sh.lineTo(-EW / 2, -EH); sh.closePath(); const hole = new THREE.Path(); hole.absarc(0, cy, R, 0, Math.PI * 2, true); sh.holes.push(hole);
  g.add(mesh(new THREE.ShapeGeometry(sh, 96), lit(earthTexture(cy, R), 0.24, { shadowSide: THREE.DoubleSide })));
  const ring = mesh(new THREE.RingGeometry(R, Ro, 96), lit(ringTexture(R, Ro, '#D0623A'), 0.25)); ring.position.set(0, cy, 0.16); g.add(ring);
  const lip = mesh(new THREE.CylinderGeometry(R, R, 0.16, 96, 1, true), std({ color: '#9C4A2E', side: THREE.BackSide })); lip.rotation.x = Math.PI / 2; lip.position.set(0, cy, 0.08); g.add(lip);
  const lip2 = mesh(new THREE.CylinderGeometry(Ro, Ro, 0.16, 96, 1, true), std({ color: '#7A3A26' })); lip2.rotation.x = Math.PI / 2; lip2.position.set(0, cy, 0.08); g.add(lip2);
  const sw = sewer(g, { R, cy, step: -0.5, level: -1.25, ledgeX: 0.3, block: true, len: 34, back: 0.42 }); sw.g.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
  // street
  g.add(flat(EW, 3.6, cobbles('#8C94A8', 3, [7, 1.4]), 0, 0.0, -1.8)); g.add(box(EW, 0.14, 0.2, C('#E9DFC8'), 0, 0.05, -3.55, 0.03)); const pv = flat(EW, 1.6, flags('#D9C9A8', 4, [8, 0.9]), 0, 0.12, -4.42); g.add(pv);
  const Z = -5.2;
  terrace(g, { x: -5.0, z: Z, W: 3.6, h: 4.3, wall: '#C4633C', front: '#F1E4C6', door: '#2F6FC8', seed: 1, chim: [1] });
  terrace(g, { x: -1.55, z: Z, W: 3.3, h: 3.5, wall: '#E0A93A', door: '#D7262E', seed: 2, chim: [-1] });
  terrace(g, { x: 1.95, z: Z, W: 3.7, h: 4.5, wall: '#A8452E', door: '#F2C230', shop: ['TEA & PIES', '#1F7F8C'], seed: 3, chim: [1] });
  terrace(g, { x: 5.55, z: Z, W: 3.5, h: 3.9, wall: '#D08A5A', door: '#3FA06A', seed: 4, chim: [-1] });
  const sky = part(skylineTexture('#7FA6DA'), 26, 13); sky.material.fog = false; sky.castShadow = false; sky.position.set(-1.75, 7.0, -22); g.add(sky);
  lamppost(g, 4.35, -3.3, { s: 1.0 });
  const cab = makeCab(); cab.root.position.set(0, 0.07, -2.4); cab.root.scale.setScalar(0.86); g.add(cab.root);
  return { g, sewer: sw, cab, animate(t) { sw.animate(t); cab.root.position.x = -1.55 + t * 0.25; cab.animate(t, 0.25); } };
}

// ---------- tunnels you stand in ----------
function buildTunnel(scene) { const g = new THREE.Group(); scene.add(g); const s = sewer(g, { R: 2.3, cy: 1.25, z0: 5, len: 44, step: -1.25, level: -1.55, ledgeX: -0.55, back: 0.3, lamps: [-7.5, -13, -20, -28], lampI: 34 });
  for (const [x, z, h] of [[1.35, 1.2, 0.5], [1.55, -3.4, 0.42]]) g.add(box(0.5, h, 0.5, std({ map: plankTexture('#B07A45', 4) }), x, h / 2 + 0.02, z - 2.2, 0.03));
  return { g, animate: s.animate }; }
function buildTunnelBig(scene) {
  const g = new THREE.Group(); scene.add(g); const R = 5.4, cy = 4.3; sewer(g, { R, cy, z0: 6, len: 46, step: -4.3, dry: true, back: 0.34, lamps: [-13, -21, -31], lampI: 15, col: '#CC6A3C' });
  // the pipe he first drew, dwarfed beside him
  const small = new THREE.Group(); small.position.set(-1.75, 0.95, -1.4); small.rotation.y = 0.35; g.add(small); const bm = lit(brickTexture('#B9502E', 6, [4, 0.7], '#E3B98A'), 0.2);
  small.add((() => { const m = mesh(new THREE.CylinderGeometry(0.95, 0.95, 1.6, 40, 1, true), bm); m.rotation.x = Math.PI / 2; return m; })(), (() => { const m = mesh(new THREE.CylinderGeometry(0.74, 0.74, 1.6, 40, 1, true), std({ color: '#7A3A2A', side: THREE.BackSide })); m.rotation.x = Math.PI / 2; return m; })());
  const rg = mesh(new THREE.RingGeometry(0.74, 0.95, 48), lit(ringTexture(0.74, 0.95, '#D0623A'), 0.25)); rg.position.z = 0.805; small.add(rg);
  // brick stack, ladder and scaffold for scale
  for (let i = 0; i < 9; i++) g.add(box(0.7, 0.18, 0.36, std({ map: brickTexture('#C4633C', 2, [0.25, 0.08]) }), 1.85 + (i % 3) * 0.06 - 0.06, 0.1 + i * 0.185, -1.7 + (i % 2) * 0.04, 0.02));
  const wd = std({ map: plankTexture('#C98F52', 6) }), lad = new THREE.Group(); for (const s of [-0.26, 0.26]) lad.add(box(0.07, 6.6, 0.07, wd, s, 3.3, 0, 0.02)); for (let y = 0.4; y < 6.5; y += 0.42) lad.add(box(0.52, 0.05, 0.05, wd, 0, y, 0.02, 0.01)); lad.position.set(3.0, 0, -6.4); lad.rotation.set(0, 0, -0.28); g.add(lad);
  return { g, animate() {} };
}

// ---------- pump ----------
function pump(parent, x, z, { col = '#24303A', s = 1, spoutSide = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const I = C(col, { roughness: 0.45, metalness: 0.35 }), Gd = C('#E0A93A', { roughness: 0.45, metalness: 0.3 });
  g.add(box(0.95, 0.14, 0.8, C('#CFC4AC'), 0, 0.07, 0, 0.03), cyl(0.2, 0.24, 0.24, I, 0, 0.26, 0, 24), cyl(0.145, 0.165, 0.95, I, 0, 0.84, 0, 24), cyl(0.19, 0.19, 0.07, Gd, 0, 1.3, 0, 24), cyl(0.17, 0.17, 0.2, I, 0, 1.42, 0, 24), cyl(0.05, 0.2, 0.17, I, 0, 1.6, 0, 24));
  const b = mesh(new THREE.SphereGeometry(0.065, 16, 12), Gd); b.position.y = 1.73; g.add(b); for (const y of [0.42, 0.95]) g.add(cyl(0.178, 0.178, 0.045, Gd, 0, y, 0, 24));
  const sp = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 1.08, 0.1), new THREE.Vector3(-0.1 * spoutSide, 1.12, 0.36), new THREE.Vector3(-0.1 * spoutSide, 0.88, 0.38)), 16, 0.045, 12), I); g.add(sp);
  const h = new THREE.Group(); h.position.set(0.14 * spoutSide, 1.4, 0.04); const hm = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.36 * spoutSide, 0.1, 0.02), new THREE.Vector3(0.42 * spoutSide, -0.62, 0.04)), 20, 0.032, 10), I); h.add(hm); const kn = mesh(new THREE.SphereGeometry(0.055, 12, 10), Gd); kn.position.set(0.42 * spoutSide, -0.64, 0.04); h.add(kn); g.add(h);
  const drops = []; for (let i = 0; i < 3; i++) { const d = mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: '#8FB04A' }), { cast: false }); d.scale.set(0.8, 1.3, 0.8); g.add(d); drops.push(d); }
  return { g, h, animate(t) { drops.forEach((d, i) => { const u = (t * 1.3 + i / 3) % 1; d.position.set(-0.1 * spoutSide, 0.86 - 0.7 * u * u, 0.385); d.visible = u < 0.97; }); } };
}

function streetSign(parent, lines, x, y, z, w, h, opt = {}, k = 0.3) { const m = box(w, h, 0.06, [C('#1E2A33'), C('#1E2A33'), C('#1E2A33'), C('#1E2A33'), lit(signTexture(lines, { w: 1024, h: Math.round(1024 * h / w), ...opt }), k), C('#1E2A33')], x, y, z, 0); parent.add(m); return m; }

function buildPump(scene) {
  const g = new THREE.Group(); scene.add(g);
  g.add(flat(40, 24, cobbles('#93A0B8', 13, [14, 11]), 0, 0, 6.2)); g.add(box(40, 0.16, 0.22, C('#E9DFC8'), 0, 0.05, -5.75, 0.03)); g.add(flat(40, 3, flags('#DCCBA6', 14, [14, 2]), 0, 0.13, -7.3));
  const Z = -8.4; const row = [[-9.9, 4.2, '#D08A5A', '#F1E4C6', '#2F6FC8', null, 3, 6.6], [-5.75, 4.1, '#A8452E', null, '#F2C230', null, 3, 7.0], [-1.7, 4.0, '#E0A93A', null, '#D7262E', ['BREWERY', '#1F7F8C'], 3, 6.4], [2.4, 4.2, '#C4633C', '#9FD0C0', '#26407E', null, 3, 7.1], [6.55, 4.1, '#B98B5E', null, '#8E2438', ['BAKER', '#8E2438'], 3, 6.5], [10.7, 4.2, '#A8452E', '#F1E4C6', '#3FA06A', null, 3, 6.9]];
  row.forEach(([x, W, wall, front, door, shop, floors, h], i) => terrace(g, { x, z: Z, W, h, floors, wall, front, door, shop, seed: 20 + i }));
  const p = pump(g, 0.72, 0, {}); lamppost(g, -2.75, -5.3, {});
  streetSign(g, [['BROAD ST', 190, 128, '#FBF8F1']], 0.05, 2.62, -8.2, 2.7, 0.66, { bg: '#26407E', border: '#FBF8F1' }); // on the brewery wall
  for (const [x, z] of [[-3.6, -5.0], [3.5, -5.1], [3.95, -4.7]]) { g.add(cyl(0.3, 0.26, 0.75, std({ map: plankTexture('#A8703E', 5) }), x, 0.38, z, 20)); g.add(cyl(0.305, 0.305, 0.05, C('#4A5068'), x, 0.55, z, 20)); }
  return { g, pump: p, animate: (t) => p.animate(t) };
}

// ---------- East End: still on the old drains ----------
function buildEastEnd(scene) {
  const g = new THREE.Group(); scene.add(g);
  g.add(flat(40, 30, cobbles('#7E7A72', 23, [14, 13]), 0, 0, 4)); g.add(flat(40, 2, flags('#A39A80', 24, [14, 1.4]), 0, 0.1, -9.4));
  const Z = -10.2; [[-8.0, 4.0, '#7A4A3A', 6.0], [-4.05, 3.8, '#6A5A4A', 6.6], [-0.2, 3.8, '#8A4A36', 5.8], [3.65, 3.8, '#6E4A44', 6.7], [7.6, 4.0, '#7A5A40', 6.1]].forEach(([x, W, wall, h], i) => terrace(g, { x, z: Z, W, h, floors: 3, wall, door: ['#4A5A4A', '#5A3A36', '#3E4E5E'][i % 3], trim: '#B9AE92', roof: '#4A4E58', seed: 40 + i, glow: i === 1, glass: '#26303E' }));
  // side terraces close the street in
  for (const s of [-1, 1]) [-3.5, -7.6].forEach((z, i) => terrace(g, { x: s * 5.4, z: z, W: 4, h: 5.6 + i * 0.5, floors: 3, wall: i ? '#6A4A40' : '#7E5240', trim: '#B9AE92', roof: '#4A4E58', door: '#3E4E5E', rotY: -s * Math.PI / 2, seed: 50 + i, glass: '#26303E', D: 2 }));
  // washing line
  const ln = mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-5.3, 4.5, -6), new THREE.Vector3(0, 3.7, -6), new THREE.Vector3(5.3, 4.5, -6)), 24, 0.018, 6), C('#2A2A2E')); g.add(ln);
  const cloths = [[-2.6, '#C9B58A', 0.8], [-1.5, '#8E5A5A', 0.6], [1.7, '#B9BFC8', 0.9], [2.9, '#6E7E96', 0.7]].map(([x, col, w], i) => { const m = plane(w, 0.95, std({ map: paintTex(col, 60 + i, [1, 1], { var: 0.08 }), side: THREE.DoubleSide }), x, 3.55, -6, { cast: true }); m.geometry.translate(0, -0.475, 0); m.position.y = 4.12 + Math.abs(x) * 0.055; g.add(m); return m; });
  // three giant pipes, never laid
  const R = 1.0, pm = lit(brickTexture('#C4633C', 31, [5, 1.4], '#E3B98A'), 0.1), rt = ringTexture(R * 0.78, R, '#D0623A');
  for (const [x, y, dz] of [[0.2, R, 0], [2.28, R, 0.12], [1.24, R * 2.74, 0.02]]) { const p = new THREE.Group(); p.position.set(x, y, -3.4 + dz); g.add(p);
    const o = mesh(new THREE.CylinderGeometry(R, R, 2.6, 48, 1, true), pm); o.rotation.x = Math.PI / 2; const n = mesh(new THREE.CylinderGeometry(R * 0.78, R * 0.78, 2.6, 48, 1, true), std({ color: '#5A2E26', side: THREE.BackSide })); n.rotation.x = Math.PI / 2; const r = mesh(new THREE.RingGeometry(R * 0.78, R, 64), lit(rt, 0.3)); r.position.z = 1.305; const dk = mesh(new THREE.CircleGeometry(R * 0.775, 48), new THREE.MeshBasicMaterial({ color: '#1E1518' }), { cast: false }); dk.position.z = -1.2; p.add(o, n, r, dk); }
  const wd = std({ map: plankTexture('#8A6238', 8) }); for (const x of [-1.12, 3.2]) { const w = box(0.4, 0.34, 2.2, wd, x, 0.17, -3.3, 0.04); g.add(w); }
  const sg = new THREE.Group(); g.add(sg);
  streetSign(sg, [['SEWER', 330, 190, '#F2C230'], ['NOT YET', 210, 420, '#FBF8F1'], ['CONNECTED', 210, 600, '#FBF8F1']], 0, 0, 0, 1.72, 1.24, { bg: '#8E2438', border: '#F2C230' }, 0.35);
  for (const s of [-0.6, 0.6]) sg.add(box(0.1, 2.6, 0.08, wd, s, -0.55, -0.08, 0.02));
  const p = pump(g, 1.12, -1.15, { col: '#3A3E3A', s: 0.95 });
  // foul puddle around the pump
  const pd = mesh(new THREE.CircleGeometry(0.95, 40), std({ color: '#7E8A3A', roughness: 0.25, emissive: '#5E6E1E', emissiveIntensity: 0.25 }), { cast: false }); pd.rotation.x = -Math.PI / 2; pd.scale.set(1.25, 0.6, 1); pd.position.set(0.95, 0.015, -0.25); g.add(pd);
  return { g, sign: sg, pump: p, animate(t) { p.animate(t); cloths.forEach((m, i) => { m.rotation.x = 0.14 * Math.sin(t * 1.7 + i * 1.3); }); } };
}

export const builders = { cutaway: buildCutaway, tunnel: buildTunnel, tunnelBig: buildTunnelBig, pump: buildPump, eastend: buildEastEnd };
