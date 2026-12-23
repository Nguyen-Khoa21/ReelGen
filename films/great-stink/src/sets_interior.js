// Interiors: the Gothic Commons chamber, its lobby, the bill insert, the drafting office and the pipe drawing insert.
import { THREE, rng, canvas, tex, shade, paint, paintTex, plankTexture, signTexture, std, lit, mesh, box, cyl, plane, flat } from './kit.js';
import { part, toTexture, canvas2d, INK } from './puppets.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x)), TAU = Math.PI * 2;
const FONT = '"Arial Black", Impact, sans-serif';

// ---------- gothic pieces ----------
const W0 = 1.3, SILL = 1.75, SPRING = 3.15;                                    // window width, sill and spring heights
function arch(P, w, y0, y1, cx = 0) {                                          // pointed arch outline; apex = y1 + 0.866 w
  P.moveTo(cx - w / 2, y0); P.lineTo(cx + w / 2, y0); P.lineTo(cx + w / 2, y1);
  P.absarc(cx - w / 2, y1, w, 0, Math.PI / 3, false); P.absarc(cx + w / 2, y1, w, Math.PI * 2 / 3, Math.PI, false); P.lineTo(cx - w / 2, y0); return P;
}
const extrude = (shape, d, mat, z = 0, o) => { const m = mesh(new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 20 }), mat, o); m.position.z = z; return m; };
const tube = (pts, r, mat) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), 28, r, 8), mat);
function pugin(base = '#3F609E', gold = '#E0B04A', seed = 4) {                  // stencilled wallpaper: gold quatrefoils on a diamond net
  const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, base, r, { dabs: 420, size: [8, 34], var: 0.1 });
  g.strokeStyle = shade(base, 1.45); g.lineWidth = 6; for (let i = -2; i < 4; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256 + 512, 512); g.moveTo(i * 256 + 512, 0); g.lineTo(i * 256, 512); g.stroke(); }
  g.fillStyle = gold; for (const [x, y] of [[128, 0], [128, 512], [384, 0], [384, 512], [0, 128], [512, 128], [256, 128], [128, 256], [384, 256], [0, 384], [256, 384], [512, 384]]) {
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.beginPath(); g.arc(x + Math.cos(a) * 17, y + Math.sin(a) * 17, 13, 0, 7); g.fill(); } g.fillStyle = '#C8382E'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = gold; }
  return tex(c, [0.62, 0.62]);
}
function panelling(w, h, x, y, z, seed = 5) {                                   // linenfold oak: base board, cap rail, raised panels
  const g = new THREE.Group(), oak = std({ map: plankTexture('#9A5E32', seed) }), dark = std({ map: paintTex('#74421F', seed + 1) }), mid = std({ map: paintTex('#B5743C', seed + 2) });
  g.add(box(w, h, 0.08, dark, x, y + h / 2, z, 0)); g.add(box(w, 0.1, 0.2, oak, x, y + h, z + 0.05)); g.add(box(w, 0.16, 0.16, oak, x, y + 0.08, z + 0.05));
  const n = Math.round(w / 0.55), s = w / n; for (let i = 0; i < n; i++) for (const [py, ph] of [[0.24, h * 0.4], [0.32 + h * 0.4, h * 0.36]]) {
    const px = x - w / 2 + (i + 0.5) * s; g.add(box(s - 0.1, ph, 0.07, mid, px, y + py + ph / 2, z + 0.05, 0.02)); g.add(box(s - 0.24, ph - 0.14, 0.05, oak, px, y + py + ph / 2, z + 0.085, 0.02)); }
  return g;
}
function stinkView() {                                                          // what the windows look out on: hazy sky, south bank, green river
  const r = rng(77), [c, g] = canvas(1024, 768), sky = g.createLinearGradient(0, 0, 0, 470); sky.addColorStop(0, '#8E9E34'); sky.addColorStop(1, '#F1E48E'); g.fillStyle = sky; g.fillRect(0, 0, 1024, 768);
  g.globalAlpha = 0.35; for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#D9D67A' : '#7C8E2C'; g.beginPath(); g.ellipse(r() * 1024, r() * 420, 60 + r() * 120, 10 + r() * 18, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  for (let x = 0; x < 1024;) { const w = 34 + r() * 60, h = 40 + r() * 70; g.fillStyle = shade('#7F7A3E', 0.85 + r() * 0.4); g.fillRect(x, 490 - h, w + 1, h); if (r() > 0.45) { g.fillRect(x + w * 0.3, 490 - h - 46, 13, 50); g.globalAlpha = 0.5; g.fillStyle = '#6B7030'; g.beginPath(); g.ellipse(x + w * 0.3 + 22, 490 - h - 62, 32, 12, -0.3, 0, 7); g.fill(); g.globalAlpha = 1; } x += w; }
  g.fillStyle = '#6E7D24'; g.fillRect(0, 488, 1024, 280); for (let i = 0; i < 150; i++) { g.globalAlpha = 0.5; g.fillStyle = i % 3 ? '#93A034' : '#4F5E1B'; g.beginPath(); g.ellipse(r() * 1024, 494 + r() * 270, 20 + r() * 60, 3 + r() * 5, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  return tex(c);
}
function leadGlass() {
  const [c, g] = canvas(256, 512); g.fillStyle = 'rgba(240,240,170,0.2)'; g.fillRect(0, 0, 256, 512); g.strokeStyle = 'rgba(52,48,34,0.95)'; g.lineWidth = 6;
  for (let i = -10; i < 12; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 320, 512); g.moveTo(i * 64 + 320, 0); g.lineTo(i * 64, 512); g.stroke(); }
  return tex(c);
}
function gothicWindow(cx, z, stone, open) {
  const g = new THREE.Group(); g.position.set(cx, 0, z);
  const ring = arch(new THREE.Shape(), W0 + 0.3, SILL - 0.12, SPRING); ring.holes.push(arch(new THREE.Path(), W0 - 0.04, SILL, SPRING)); g.add(extrude(ring, 0.12, stone, 0.34));
  g.add(box(W0 + 0.5, 0.12, 0.34, stone, 0, SILL - 0.12, 0.42));
  const q = W0 / 4, bar = 0.035;
  g.add(box(0.07, SPRING - SILL + 0.35, 0.09, stone, 0, (SILL + SPRING + 0.35) / 2, 0.2)); g.add(box(W0, 0.06, 0.08, stone, 0, SPRING - 0.35, 0.2));
  for (const s of [-1, 1]) g.add(tube([[s * W0 / 2, SPRING - 0.02, 0.2], [s * W0 * 0.44, SPRING + 0.22, 0.2], [s * q, SPRING + 0.48, 0.2], [s * W0 * 0.07, SPRING + 0.22, 0.2], [0, SPRING - 0.02, 0.2]], bar, stone));
  const rose = mesh(new THREE.TorusGeometry(0.19, bar, 8, 28), stone); rose.position.set(0, SPRING + 0.68, 0.2); g.add(rose);
  const gm = new THREE.MeshBasicMaterial({ map: leadGlass(), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  if (!open) for (const s of [-1, 1]) g.add(plane(W0 / 2, SPRING - 0.35 - SILL, gm, s * q, (SILL + SPRING - 0.35) / 2, 0.17, { cast: false, recv: false }));
  else for (const s of [-1, 1]) {                                               // casements swung into the room
    const h = SPRING - 0.4 - SILL, leaf = new THREE.Group(), iron = std({ color: '#5A4A34' }); leaf.position.set(s * (W0 / 2 - 0.02), SILL + 0.02, 0.4); leaf.rotation.y = s * 1.15;
    const X = -s * W0 / 4; leaf.add(plane(W0 / 2 - 0.04, h, gm, X, h / 2, 0, { cast: false, recv: false }));
    for (const [w, hh, x, y] of [[W0 / 2, 0.045, X, 0], [W0 / 2, 0.045, X, h], [0.045, h, 0, h / 2], [0.045, h, 2 * X, h / 2]]) leaf.add(box(w, hh, 0.04, iron, x, y, 0, 0.01)); g.add(leaf); }
  return g;
}
// Heavy velvet curtain. The lime layer rides 1.5 cm in front; lowering its alphaTest makes the white soak spread and drip.
function foldGeo(w, h, n, amp, dz = 0) {
  const geo = new THREE.PlaneGeometry(w, h, n * 10, 12), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = p.getY(i) / h + 0.5; p.setZ(i, Math.sin(u * n * TAU) * amp * (0.65 + 0.35 * (1 - v)) + dz); p.setX(i, p.getX(i) * (1 + 0.1 * (1 - v))); }
  geo.computeVertexNormals(); return geo;
}
function curtain(x, z, { w = 0.78, y0 = 0.42, y1 = 4.45, n = 5, lime = false } = {}) {
  const g = new THREE.Group(), h = y1 - y0; g.position.set(x, y0 + h / 2, z);
  const r = rng(9), [c, k] = canvas(512, 1024); paint(k, 512, 1024, '#C22F38', r, { dabs: 500, size: [10, 50], var: 0.12 });
  for (let i = 0; i < n; i++) { const gr = k.createLinearGradient(i * 512 / n, 0, (i + 1) * 512 / n, 0); gr.addColorStop(0, 'rgba(60,0,20,0)'); gr.addColorStop(0.72, 'rgba(50,0,24,0.55)'); gr.addColorStop(1, 'rgba(60,0,20,0)'); k.fillStyle = gr; k.fillRect(i * 512 / n, 0, 512 / n, 1024); }
  k.fillStyle = '#E0B04A'; k.fillRect(0, 940, 512, 22); k.fillRect(0, 976, 512, 48); k.fillStyle = '#A97C28'; for (let i = 0; i < 40; i++) k.fillRect(i * 13, 976, 4, 48);
  g.add(mesh(foldGeo(w, h, n, 0.055), std({ map: tex(c), side: THREE.DoubleSide })));
  const o = { g };
  if (lime) {                                                                   // alpha = how early a spot gets wet: splash centre first, then runs downwards
    const N = 256, M = 512, [lc, lg] = canvas(N, M), im = lg.createImageData(N, M), rr = rng(31), run = Array.from({ length: 18 }, () => rr()), hit = 0.44;
    for (let y = 0; y < M; y++) for (let xx = 0; xx < N; xx++) { const u = xx / N, v = y / M, i = (y * N + xx) * 4, cu = u * 17, a = Math.floor(cu), f = cu - a, e = f * f * (3 - 2 * f), dr = run[a] * (1 - e) + run[a + 1] * e;
      const wob = 0.035 * Math.sin(u * 23 + v * 31) + 0.025 * Math.sin(u * 51 - v * 19), dv = v - hit, d = Math.hypot((u - 0.45) * 0.5, dv > 0 ? dv * (0.62 - 0.42 * dr) : dv * 1.7) + wob;
      const s = clamp01(1 - d * 1.75), sh = 0.93 + 0.07 * Math.sin(u * n * TAU + 1); im.data.set([252 * sh, 253 * sh, 246 * sh, Math.round(255 * s)], i); }
    lg.putImageData(im, 0, 0); const lt = tex(lc); lt.premultiplyAlpha = false;
    const lm = std({ map: lt, alphaTest: 0.99, side: THREE.DoubleSide, roughness: 0.5, emissive: '#FFFFFF', emissiveIntensity: 0.12 }), L = mesh(foldGeo(w, h, n, 0.055, 0.016), lm, { cast: false }); g.add(L);
    o.soak = (k2) => { L.visible = k2 > 0.001; lm.alphaTest = 1 - 0.72 * clamp01(k2); };
    o.soak(0);
  }
  return o;
}
function bench(w, x, y, z, seed) {                                              // buttoned green leather, oak ends
  const g = new THREE.Group(), lea = std({ map: paintTex('#2F8A5A', seed), roughness: 0.6 }), dk = std({ color: '#1C5638' }), oak = std({ map: plankTexture('#8A5230', seed + 1) }); g.position.set(x, y, z);
  g.add(box(w, 0.2, 0.55, lea, 0, 0.42, 0.1, 0.07)); g.add(box(w, 0.32, 0.5, oak, 0, 0.17, 0.08)); const n = Math.round(w / 0.5);
  for (let i = 0; i < n; i++) { const X = -w / 2 + (i + 0.5) * w / n; g.add(box(w / n - 0.02, 0.62, 0.16, lea, X, 0.8, -0.2, 0.06)); for (const [a, b] of [[-0.12, 0.68], [0.12, 0.68], [0, 0.82], [-0.12, 0.96], [0.12, 0.96]]) { const s = mesh(new THREE.SphereGeometry(0.018, 8, 6), dk); s.position.set(X + a, b, -0.118); g.add(s); } }
  g.add(box(w + 0.1, 0.07, 0.22, oak, 0, 1.13, -0.2)); for (const s of [-1, 1]) g.add(box(0.1, 1.1, 0.75, oak, s * (w / 2 + 0.05), 0.55, 0, 0.04));
  return g;
}

// ---------- stink wisps: tapering ink-edged ribbons that curl along a path ----------
export function makeWisps(group, n) {
  const list = [];
  for (let i = 0; i < n; i++) { const layers = [[1, '#4C6E17', 0], [0.7, '#A5CB3C', 0.012], [0.26, '#DDEE86', 0.02]].map(([k, col, dz]) => {
    const N = 130, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 6), idx = []; for (let j = 0; j < N - 1; j++) idx.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, transparent: true, opacity: 0.93, fog: false })); m.frustumCulled = false; m.renderOrder = 5 + dz * 100; group.add(m); return { m, geo, pos, N, k, dz }; }); list.push(layers); }
  // specs: [{ a:[x,y,z], b:[x,y,z], k: 0..1 how far the head has come, w, amp, curl, ph }]
  return (specs, t) => list.forEach((layers, i) => { const s = specs[i]; layers.forEach((L) => { L.m.visible = !!s && s.k > 0.02; }); if (!s || s.k <= 0.02) return;
    const { a, b, k, w = 0.07, amp = 0.16, curl = 0.2, ph = 0 } = s;
    const at = (u) => { const q = 0.62, v = Math.min(1, u / q), wob = Math.sin(v * 7.5 + ph - t * 2.4) * amp * Math.sin(Math.PI * v); let x = a[0] + (b[0] - a[0]) * v + wob * 0.55, y = a[1] + (b[1] - a[1]) * v * (2 - v) + wob, z = a[2] + (b[2] - a[2]) * v;
      if (u > q) { const e = (u - q) / (1 - q), sg = Math.sign(b[0] - a[0]) || 1, R = curl * (1 - e * 0.86), an = e * 9.6; x += sg * Math.sin(an) * R; y += curl - Math.cos(an) * R; } return [x, y, z]; };
    const tail = Math.max(0, k - 0.95);
    for (const L of layers) { for (let j = 0; j < L.N; j++) { const f = j / (L.N - 1), u = tail + (k - tail) * f, p = at(u), p2 = at(u + 0.004), dx = p2[0] - p[0], dy = p2[1] - p[1], l = Math.hypot(dx, dy) || 1, tw = w * L.k * Math.sin(Math.PI * Math.min(1, f * 0.94 + 0.06)) ** 0.6 * (0.55 + 0.45 * f), o = j * 6;
      L.pos[o] = p[0] - dy / l * tw; L.pos[o + 1] = p[1] + dx / l * tw; L.pos[o + 2] = p[2] + L.dz; L.pos[o + 3] = p[0] + dy / l * tw; L.pos[o + 4] = p[1] - dx / l * tw; L.pos[o + 5] = p[2] + L.dz; }
      L.geo.attributes.position.needsUpdate = true; } });
}

// ---------- COMMONS ----------
export function buildCommons(scene) {
  const g = new THREE.Group(); scene.add(g); const Z = -3, stone = std({ map: paintTex('#E6D3A2', 12) });
  const wall = new THREE.Shape(); wall.moveTo(-6, 0); wall.lineTo(6, 0); wall.lineTo(6, 6.4); wall.lineTo(-6, 6.4); const xs = [-4.6, -2.3, 0, 2.3, 4.6]; xs.forEach((x) => wall.holes.push(arch(new THREE.Path(), W0, SILL, SPRING, x)));
  g.add(extrude(wall, 0.35, std({ map: pugin() }), Z)); xs.forEach((x) => g.add(gothicWindow(x, Z, stone, x === 0)));
  g.add(plane(17, 12.75, new THREE.MeshBasicMaterial({ map: stinkView(), fog: false }), 0, 3.0, -8, { cast: false, recv: false }));
  g.add(panelling(12, 1.52, 0, 0, Z + 0.4)); g.add(box(12, 0.16, 0.22, stone, 0, 4.62, Z + 0.42)); g.add(box(12, 0.5, 0.3, std({ map: plankTexture('#7A4824', 8) }), 0, 5.9, Z + 0.5));
  const rod = std({ color: '#E0B04A', metalness: 0.3, roughness: 0.4 }), cs = []; for (const x of [-3.45, -1.15, 1.15, 3.45]) { const c = curtain(x, Z + 0.68, { lime: x === 1.15 }); g.add(c.g); cs.push(c); const b = cyl(0.03, 0.03, 1.05, rod, x, 4.47, Z + 0.68, 12); b.rotation.z = Math.PI / 2; g.add(b); for (const s of [-1, 1]) { const k = mesh(new THREE.SphereGeometry(0.065, 14, 10), rod); k.position.set(x + s * 0.54, 4.47, Z + 0.68); g.add(k); } }
  g.add(flat(12, 9, paintTex('#4C7A54', 21, [5, 4]), 0, 0, 1.6)); g.add(box(12, 0.42, 2.0, std({ map: plankTexture('#A5673A', 14) }), 0, 0.2, Z + 1.1, 0.02));     // back benches stand on a step
  const step = box(12, 0.03, 1.9, std({ map: paintTex('#3E8A5E', 23, [6, 1]) }), 0, 0.42, Z + 1.1, 0); g.add(step);
  const b1 = bench(1.9, -1.75, 0.43, Z + 1.25, 41), b2 = bench(1.9, 1.75, 0.43, Z + 1.25, 43), b0 = bench(3.6, 0, 0.43, Z + 1.25, 45); g.add(b1, b2, b0);
  // lime in the air: chunky white drops with ink edges
  const [dc, dg] = canvas2d(128, 128); dg.beginPath(); dg.arc(64, 64, 52, 0, 7); dg.fillStyle = '#E9E9DC'; dg.fill(); dg.lineWidth = 10; dg.strokeStyle = INK; dg.stroke(); const dt = toTexture(dc), r = rng(55), drops = [];
  for (let i = 0; i < 26; i++) { const m = part(dt, 1, 1); m.castShadow = false; m.traverse((q) => { q.castShadow = false; }); g.add(m); drops.push([m, r(), r(), r()]); }
  // the main tongue of liquid, a ribbon like the wisps but white
  const N = 30, geo = new THREE.BufferGeometry(), gb = new THREE.BufferGeometry(), idx = []; for (let j = 0; j < N - 1; j++) idx.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2);
  const jets = [[geo, '#E9E9DC', 1, 0.006], [gb, INK, 1.32, 0]].map(([q, col, k, dz]) => { q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 6), 3)); q.setIndex(idx); const m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); m.frustumCulled = false; g.add(m); return { m, q, k, dz }; });
  const wisps = makeWisps(g, 5);
  return { g, wisps, soak: cs[2].soak, benches(split) { b0.visible = !split; b1.visible = b2.visible = split; },
    // slosh k 0..1: from the bucket mouth a to the curtain b
    slosh(k, a, b) { const on = k > 0 && k < 1, arcAt = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 0.7 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
      const h = clamp01(k * 1.9), tl = clamp01((k - 0.4) * 1.75); jets.forEach(({ m, q, k: kk, dz }) => { m.visible = on && h > tl; if (!m.visible) return; const p = q.attributes.position; for (let j = 0; j < N; j++) { const f = j / (N - 1), u = tl + (h - tl) * f, c = arcAt(u), d = arcAt(u + 0.01), dx = d[0] - c[0], dy = d[1] - c[1], l = Math.hypot(dx, dy), w = (0.03 + 0.1 * f + 0.02 * Math.sin(f * 14 + k * 9)) * kk * Math.sin(Math.PI * (0.02 + f * 0.94)) ** 0.6; p.setXYZ(j * 2, c[0] - dy / l * w, c[1] + dx / l * w, c[2] + dz); p.setXYZ(j * 2 + 1, c[0] + dy / l * w, c[1] - dx / l * w, c[2] + dz); } p.needsUpdate = true; });
      drops.forEach(([m, p, q, s], i) => { const u = k * 1.75 - p * 0.45; m.visible = on && u > 0.05 && u < 1.6; if (!m.visible) return; const c = arcAt(Math.min(u, 0.98)), e = Math.max(0, u - 0.98); m.position.set(c[0] + (q - 0.5) * (0.12 + 0.5 * Math.min(1, u)) - e * (q - 0.3) * 0.9, c[1] + (s - 0.35) * 0.5 * Math.min(1, u) - e * e * 3.2, c[2] + 0.05 + (i % 5) * 0.012); m.scale.setScalar(0.035 + 0.055 * s); }); } };
}

// ---------- LOBBY: oak door, fingerpost to Oxford ----------
export function buildLobby(scene) {
  const g = new THREE.Group(); scene.add(g); const Z = -2.4, stone = std({ map: paintTex('#E6D3A2', 62) }), oak = std({ map: plankTexture('#A5673A', 63) }), iron = std({ color: '#3A3A44' });
  const wall = new THREE.Shape(); wall.moveTo(-6, -0.3); wall.lineTo(6, -0.3); wall.lineTo(6, 6); wall.lineTo(-6, 6); wall.holes.push(arch(new THREE.Path(), 1.7, -0.1, 2.0, -0.75)); g.add(extrude(wall, 0.3, std({ map: pugin('#8E3040', '#E0B04A', 64) }), Z));
  const ring = arch(new THREE.Shape(), 2.06, -0.3, 2.0, -0.75); ring.holes.push(arch(new THREE.Path(), 1.66, -0.1, 2.0, -0.75)); g.add(extrude(ring, 0.14, stone, Z + 0.28));
  // the open doorway: hazy yellow street outside, door leaf swung in
  g.add(plane(7, 5.25, new THREE.MeshBasicMaterial({ map: stinkView(), fog: false }), -0.75, 2.1, Z - 1.6, { cast: false, recv: false }));
  g.add(flat(3, 1.9, paintTex('#C9B878', 71, [2, 1]), -0.75, 0.0, Z - 0.75));
  const leaf = new THREE.Group(); leaf.position.set(-1.6, 0, Z + 0.3); leaf.rotation.y = -1.9; const sh = arch(new THREE.Shape(), 1.6, 0.02, 1.95, 0.8); leaf.add(extrude(sh, 0.09, std({ map: tex(plankTexture('#8A5230', 66).image, [1, 1]) }))); for (const y of [0.6, 1.7]) leaf.add(box(1.3, 0.09, 0.14, iron, 0.72, y, 0.045)); g.add(leaf);
  g.add(panelling(3.9, 1.5, 2.3, 0, Z + 0.36, 67)); g.add(panelling(4, 1.5, -3.8, 0, Z + 0.36, 68)); g.add(box(12, 0.14, 0.2, stone, 0, 4.3, Z + 0.38));
  const [tc, tg] = canvas(512, 512), r = rng(69); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { tg.fillStyle = shade((i + j) % 2 ? '#C4633C' : '#EAD6A4', 0.9 + r() * 0.2); tg.fillRect(i * 128, j * 128, 128, 128); tg.strokeStyle = '#7A4A2A'; tg.lineWidth = 5; tg.strokeRect(i * 128, j * 128, 128, 128); tg.fillStyle = (i + j) % 2 ? '#EAD6A4' : '#41609C'; tg.beginPath(); tg.moveTo(i * 128 + 64, j * 128 + 30); tg.lineTo(i * 128 + 98, j * 128 + 64); tg.lineTo(i * 128 + 64, j * 128 + 98); tg.lineTo(i * 128 + 30, j * 128 + 64); tg.fill(); }
  g.add(flat(12, 9, tex(tc, [5, 3.75]), 0, 0.004, 2.0));
  // fingerpost: a big cream OXFORD arm and a small green LONDON arm the other way
  const post = new THREE.Group(); g.add(post); const wood = std({ map: plankTexture('#8A5230', 70) }), finger = (w, h, d, map, dir) => { const s = new THREE.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2 - h * 0.45, -h / 2); s.lineTo(w / 2, 0); s.lineTo(w / 2 - h * 0.45, h / 2); s.lineTo(-w / 2, h / 2); s.closePath(); const m = new THREE.Group(), b = mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 2 }), wood); if (dir < 0) b.rotation.y = Math.PI, b.position.z = d; m.add(b); const f = mesh(new THREE.ShapeGeometry(s), lit(map, 0.25), { cast: false }); const uv = f.geometry.attributes.uv, p = f.geometry.attributes.position; for (let i = 0; i < uv.count; i++) { uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); if (dir < 0) p.setX(i, -p.getX(i)), uv.setX(i, 1 - uv.getX(i)); }
    f.material.side = THREE.DoubleSide; f.position.z = d + 0.03; m.add(f); return m; };
  const lab = (txt, bg, fg, w, h, dx) => { const [c, k] = canvas(1024, Math.round(1024 * h / w)); const H = c.height; paint(k, 1024, H, bg, rng(5), { dabs: 90, var: 0.05 }); k.fillStyle = fg; k.font = `900 ${H * 0.62}px ${FONT}`; k.textAlign = 'center'; k.textBaseline = 'middle'; const q = Math.min(1, 800 / k.measureText(txt).width); k.font = `900 ${H * 0.62 * q}px ${FONT}`; k.fillText(txt, 512 + dx, H * 0.54); return tex(c); };
  post.add(cyl(0.06, 0.07, 2.75, wood, 0, 1.4, -0.02, 14)); const cap = mesh(new THREE.SphereGeometry(0.1, 16, 12), wood); cap.position.y = 2.82; post.add(cap); post.add(box(0.6, 0.12, 0.6, wood, 0, 0.06, 0));
  const ox = finger(1.62, 0.44, 0.06, lab('OXFORD', '#FBF0CF', '#1E3A78', 1.62, 0.44, -50), 1); ox.position.set(0.14, 2.5, 0.05); post.add(ox); const lo = finger(0.95, 0.27, 0.05, lab('LONDON', '#A9C24A', '#33480F', 0.95, 0.27, 40), -1); lo.position.set(-0.12, 2.09, 0.05); lo.rotation.z = -0.05; post.add(lo);
  const wisps = makeWisps(g, 2);
  return { g, post, ox, wisps };
}

// ---------- BILL insert: everything faces the camera on a vertical desk top ----------
function deskTop(g, col, seed) { g.add(plane(7, 8, std({ map: (() => { const t = plankTexture(col, seed); t.repeat.set(2.4, 2.8); return t; })() }), 0, 0, 0)); }
export function buildBill(scene) {
  const g = new THREE.Group(); g.position.set(0, 1.5, 0); scene.add(g); deskTop(g, '#7E4826', 81);
  const blot = box(2.5, 3.2, 0.03, std({ map: paintTex('#2F7A55', 82) }), 0, 0.02, 0.015); g.add(blot); for (const [x, y] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const c = box(0.42, 0.42, 0.05, std({ map: paintTex('#C98A4A', 83) }), x * 1.12, 0.02 + y * 1.47, 0.025); c.rotation.z = Math.PI / 4; c.scale.x = 0.9; g.add(c); }
  const [c, k] = canvas(1024, 1400), r = rng(84); paint(k, 1024, 1400, '#F6E6BC', r, { dabs: 340, size: [16, 80], var: 0.045 });
  k.strokeStyle = '#8E2438'; k.lineWidth = 12; k.strokeRect(38, 38, 948, 1324); k.lineWidth = 4; k.strokeRect(60, 60, 904, 1280);
  const say = (t, s, y, col = '#2A1A14', f = FONT) => { k.fillStyle = col; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `900 ${s}px ${f}`; const q = Math.min(1, 850 / k.measureText(t).width); k.font = `900 ${s * q}px ${f}`; k.fillText(t, 512, y); };
  say('AN ACT OF PARLIAMENT', 72, 116, '#8E2438', 'Georgia, serif'); k.lineWidth = 6; k.beginPath(); k.moveTo(150, 168); k.lineTo(874, 168); k.stroke(); say('MONEY FOR', 150, 262); say('A SEWER', 190, 420); say('£3,000,000', 170, 592, '#1F6B3C');
  k.lineWidth = 12; k.strokeStyle = '#A89A78'; for (let i = 0; i < 9; i++) { k.beginPath(); k.moveTo(130, 760 + i * 60); k.lineTo(894 - (i * 137) % 260, 760 + i * 60); k.stroke(); }
  const paper = new THREE.Group(); paper.position.z = 0.05; g.add(paper); paper.add(box(1.76, 2.4, 0.02, lit(tex(c), 0.22), 0, 0, 0, 0)); const under = box(1.74, 2.38, 0.012, std({ color: '#D9C28A' }), 0.05, -0.04, -0.018, 0); under.rotation.z = -0.03; paper.add(under);
  // tear-off day counter
  const pad = new THREE.Group(); pad.position.set(-0.56, 1.52, 0.12); pad.rotation.z = 0.08; g.add(pad); pad.add(box(0.68, 0.74, 0.09, std({ color: '#D9CFB4' }), 0, 0, 0)); pad.add(box(0.72, 0.13, 0.13, std({ map: paintTex('#C22F38', 86) }), 0, 0.34, 0.01));
  const days = Array.from({ length: 18 }, (_, i) => signTexture([['DAY', 110, 110, '#C22F38'], [String(i + 1), 290, 320, '#1C1C28']], { w: 512, h: 512, bg: '#EADFC2', border: '#EADFC2' }));
  const dm = lit(days[0], 0.12), dp = plane(0.66, 0.6, dm, 0, -0.04, 0.056); pad.add(dp); const fm = lit(days[0], 0.12); fm.side = THREE.DoubleSide; const fly = plane(0.66, 0.6, fm, 0, 0, 0.1); pad.add(fly);
  // quill and inkwell
  const ink = new THREE.Group(); ink.position.set(0.62, 1.5, 0.05); g.add(ink); const pot = cyl(0.17, 0.2, 0.2, std({ color: '#26407E', roughness: 0.35 }), 0, 0, 0.1, 28); pot.rotation.x = Math.PI / 2; ink.add(pot); const hole = mesh(new THREE.CircleGeometry(0.1, 24), std({ color: '#0E0E18', roughness: 0.2 })); hole.position.z = 0.205; ink.add(hole);
  const [qc, qg] = canvas2d(256, 768); qg.lineWidth = 9; qg.strokeStyle = INK; qg.fillStyle = '#FBF8F1'; qg.beginPath(); qg.moveTo(120, 740); qg.lineTo(110, 460); qg.bezierCurveTo(10, 330, 40, 120, 190, 16); qg.bezierCurveTo(250, 190, 220, 380, 134, 460); qg.lineTo(132, 740); qg.closePath(); qg.fill(); qg.stroke(); qg.lineWidth = 6; qg.beginPath(); qg.moveTo(122, 640); qg.quadraticCurveTo(118, 300, 184, 40); qg.stroke(); const quill = part(toTexture(qc), 0.44, 1.32); quill.position.set(0.02, 0.5, 0.26); quill.rotation.z = -0.5; ink.add(quill);
  // wax seal (scalloped blob, embossed crown) and the brass-and-wood stamp that makes it
  const seal = new THREE.Group(); seal.position.set(0.4, -0.3, 0.065); g.add(seal); const ws = new THREE.Shape(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, R = 0.4 * (1 + 0.05 * Math.sin(a * 7 + 1) + 0.035 * Math.sin(a * 11)); i ? ws.lineTo(Math.cos(a) * R, Math.sin(a) * R) : ws.moveTo(Math.cos(a) * R, Math.sin(a) * R); }
  const wax = std({ map: paintTex('#D3202C', 87, [1.2, 1.2]), roughness: 0.35 }), wax2 = std({ color: '#A3141F', roughness: 0.35 }); seal.add(mesh(new THREE.ExtrudeGeometry(ws, { depth: 0.03, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.03, bevelSegments: 4 }), wax));
  const rim = mesh(new THREE.TorusGeometry(0.3, 0.02, 10, 48), wax2); rim.position.z = 0.062; seal.add(rim); const cr = new THREE.Shape([[-0.17, -0.12], [0.17, -0.12], [0.2, 0.12], [0.09, 0.01], [0, 0.17], [-0.09, 0.01], [-0.2, 0.12]].map(([x, y]) => new THREE.Vector2(x, y))); const crown = mesh(new THREE.ExtrudeGeometry(cr, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01 }), wax2); crown.position.z = 0.058; seal.add(crown);
  const stamp = new THREE.Group(); g.add(stamp); const brass = std({ color: '#E0A93A', metalness: 0.25, roughness: 0.35 }), hw = std({ map: plankTexture('#8A3A26', 88), roughness: 0.5 }); const cz = (r0, r1, h, m, z) => { const o = cyl(r0, r1, h, m, 0, 0, z, 36); o.rotation.x = Math.PI / 2; stamp.add(o); }; cz(0.36, 0.36, 0.12, brass, 0.06); cz(0.12, 0.3, 0.12, brass, 0.18); cz(0.11, 0.09, 0.5, hw, 0.48); const knob = mesh(new THREE.SphereGeometry(0.2, 28, 20), hw); knob.position.z = 0.82; stamp.add(knob);
  return { g, set({ day = 1, flip = 0, hit = -9 }) {                             // flip 0..1 = the current page flying off; hit = seconds since the stamp lands
    dm.map = dm.emissiveMap = days[day - 1]; fly.visible = flip > 0 && day > 1; if (fly.visible) { fm.map = fm.emissiveMap = days[day - 2]; fly.position.set(0.12 * flip, -0.04 + 0.5 * flip, 0.07 + 0.55 * flip); fly.rotation.set(-1.5 * flip, 0.4 * flip, -0.5 * flip); }
    seal.visible = hit >= 0; const sq = hit < 0 ? 1 : 1 + 0.32 * Math.exp(-hit * 11) * Math.cos(hit * 34); seal.scale.set(sq * 0.84, sq * 0.84, 1);
    let z = 9, x = 0, y = 0; if (hit < 0) { const k = clamp01(1 + hit / 0.24); z = 2.6 * (1 - k * k); x = 0.5 * (1 - k); y = 0.75 * (1 - k); } else if (hit > 0.1) { const k = clamp01((hit - 0.1) / 0.22); const e = k * k; z = 2.4 * e; x = 1.0 * e; y = 1.0 * e; } else z = 0;
    stamp.visible = hit > -0.24 && hit < 0.32; stamp.scale.setScalar(0.84); stamp.position.set(0.4 + x, -0.3 + y, 0.12 + z); stamp.rotation.set(-y * 0.35, x * 0.45, 0); } };
}

// ---------- DRAFTING OFFICE ----------
function londonMap() {
  const r = rng(91), [c, g] = canvas(1024, 768); paint(g, 1024, 768, '#F1DDA6', r, { dabs: 300, size: [16, 60], var: 0.05 });
  for (let i = 0; i < 190; i++) { const x = 60 + r() * 900, y = 60 + r() * 640; g.fillStyle = ['#D98A5A', '#C9A25A', '#B5C27A', '#E0B07A'][i % 4]; g.globalAlpha = 0.75; g.fillRect(x, y, 22 + r() * 46, 18 + r() * 36); } g.globalAlpha = 1;
  const river = () => { g.beginPath(); g.moveTo(-10, 560); g.bezierCurveTo(180, 640, 230, 330, 400, 400); g.bezierCurveTo(540, 460, 560, 300, 690, 380); g.bezierCurveTo(800, 460, 760, 560, 850, 520); g.bezierCurveTo(920, 480, 940, 420, 1040, 440); }; g.lineCap = 'round'; river(); g.lineWidth = 64; g.strokeStyle = '#26406E'; g.stroke(); river(); g.lineWidth = 50; g.strokeStyle = '#4C8FD0'; g.stroke();
  g.strokeStyle = '#D7262E'; g.lineWidth = 14; for (const [y, b] of [[180, 60], [270, 40], [640, -40]]) { g.beginPath(); g.moveTo(80, y + 30); g.bezierCurveTo(340, y - b, 620, y + b, 960, y); g.stroke(); }
  g.strokeStyle = '#5A3420'; g.lineWidth = 18; g.strokeRect(14, 14, 996, 740); g.fillStyle = '#5A3420'; g.font = `900 88px ${FONT}`; g.textAlign = 'center'; g.strokeStyle = '#F1DDA6'; g.lineWidth = 18; g.lineJoin = 'round'; g.strokeText('LONDON', 512, 112); g.fillText('LONDON', 512, 112); return tex(c);
}
function blueprint(seed, kind) {
  const [c, g] = canvas(640, 512); paint(g, 640, 512, '#2F62AE', rng(seed), { dabs: 180, size: [14, 60], var: 0.08 }); g.strokeStyle = '#EAF4FF'; g.lineWidth = 9; g.strokeRect(24, 24, 592, 464);
  if (kind === 0) { for (const [x, R] of [[170, 80], [430, 130]]) { g.beginPath(); g.arc(x, 260, R, 0, 7); g.stroke(); g.beginPath(); g.arc(x, 260, R - 22, 0, 7); g.stroke(); } } else { g.beginPath(); g.moveTo(60, 380); for (let i = 0; i <= 6; i++) { g.arc(110 + i * 72, 330, 36, Math.PI, 0); } g.lineTo(590, 380); g.stroke(); g.beginPath(); g.moveTo(60, 150); g.lineTo(580, 210); g.moveTo(60, 190); g.lineTo(580, 250); g.stroke(); } return tex(c);
}
export function buildDrafting(scene) {
  const g = new THREE.Group(); scene.add(g); const Z = -1.7, oak = std({ map: plankTexture('#A8683A', 101) }), dark = std({ map: plankTexture('#7A4824', 102) }), brass = std({ color: '#E0A93A', roughness: 0.4 });
  const [wc, wg] = canvas(512, 512); paint(wg, 512, 512, '#3E8C84', rng(103), { dabs: 420, var: 0.09 }); wg.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 8; i += 2) wg.fillRect(i * 64, 0, 30, 512); g.add(plane(9, 5, std({ map: tex(wc, [4, 2.2]) }), 0, 2.5, Z)); g.add(panelling(9, 0.95, 0, 0, Z + 0.06, 104)); g.add(flat(9, 7, (() => { const t = plankTexture('#B07A45', 105); t.repeat.set(4, 3); return t; })(), 0, 0, 1.8));
  // wall map in an oak frame, blueprints pinned round it
  g.add(box(2.06, 1.58, 0.07, dark, 0.12, 2.4, Z + 0.05)); g.add(plane(1.92, 1.44, lit(londonMap(), 0.18), 0.12, 2.4, Z + 0.095));
  for (const [x, y, k, rz, s] of [[-1.32, 2.3, 0, 0.05, 0.9], [1.62, 2.5, 1, -0.04, 0.8], [1.5, 1.55, 0, 0.05, 0.66]]) { const m = plane(s, s * 0.8, lit(blueprint(106 + k, k), 0.15), x, y, Z + 0.03); m.rotation.z = rz; g.add(m); const p = mesh(new THREE.SphereGeometry(0.03, 10, 8), std({ color: '#D7262E' })); p.position.set(x, y + s * 0.36, Z + 0.045); g.add(p); }
  // shelf of rolled plans, left
  g.add(box(0.72, 0.06, 0.34, dark, -1.35, 1.42, Z + 0.22)); for (let i = 0; i < 6; i++) { const m = cyl(0.055, 0.055, 0.5, std({ color: ['#F6E6BC', '#6E9BD8', '#F6E6BC', '#E9C46A'][i % 4] }), -1.62 + (i % 5) * 0.125 + (i > 4 ? 0.06 : 0), 1.505 + (i > 4 ? 0.1 : 0), Z + 0.24, 18); m.rotation.x = Math.PI / 2; g.add(m); }
  // tilted drafting table in front
  const T = new THREE.Group(); T.position.set(0.05, 0.5, 0.12); g.add(T); const top = new THREE.Group(); top.rotation.x = 0.62; T.add(top); top.add(box(1.86, 0.07, 1.06, oak, 0, 0, 0)); top.add(box(1.86, 0.06, 0.05, dark, 0, 0.05, 0.52));
  const [pc, pg] = canvas(1024, 576); paint(pg, 1024, 576, '#E6D3A2', rng(110), { dabs: 120, size: [16, 60], var: 0.03 }); pg.strokeStyle = '#26407E'; pg.lineWidth = 12; pg.strokeRect(24, 24, 976, 528); pg.lineWidth = 14; pg.beginPath(); pg.arc(560, 290, 170, 0, 7); pg.stroke(); pg.lineWidth = 7; pg.beginPath(); pg.arc(560, 290, 140, 0, 7); pg.moveTo(330, 290); pg.lineTo(800, 290); pg.moveTo(560, 70); pg.lineTo(560, 510); pg.stroke(); pg.strokeStyle = '#8A8574'; pg.lineWidth = 9; for (let i = 0; i < 6; i++) { pg.beginPath(); pg.moveTo(70, 90 + i * 40); pg.lineTo(250 - (i * 31) % 60, 90 + i * 40); pg.stroke(); }
  const sh = mesh(new THREE.PlaneGeometry(1.5, 0.84), lit(tex(pc), 0.02), { cast: false }); sh.rotation.x = -Math.PI / 2; sh.position.set(0, 0.048, -0.02); top.add(sh); top.add(box(1.5, 0.03, 0.09, std({ map: plankTexture('#E9C46A', 112) }), 0.02, 0.07, 0.33, 0.01));
  for (const s of [-1, 1]) { const a = box(0.09, 0.75, 0.09, dark, s * 0.72, -0.66, 0.26); a.rotation.x = -0.24; T.add(a); const b = box(0.09, 0.9, 0.09, dark, s * 0.72, -0.42, -0.24); b.rotation.x = 0.24; T.add(b); } T.add(box(1.5, 0.08, 0.08, dark, 0, -0.5, 0.05));
  // oil lamp on a stand, right
  const L = new THREE.Group(); L.position.set(0.78, 0, -0.75); g.add(L); L.add(cyl(0.2, 0.24, 0.05, brass, 0, 0.03, 0, 28)); L.add(cyl(0.025, 0.025, 1.24, brass, 0, 0.64, 0, 12)); L.add(cyl(0.13, 0.07, 0.15, brass, 0, 1.3, 0, 24)); const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFE39A').multiplyScalar(0.95) }); const globe = mesh(new THREE.SphereGeometry(0.12, 24, 18), glow, { cast: false, recv: false }); globe.position.y = 1.47; L.add(globe); L.add(cyl(0.045, 0.055, 0.2, std({ color: '#F4F8FF', transparent: true, opacity: 0.55 }), 0, 1.65, 0, 18));
  const pt = new THREE.PointLight('#FFC860', 1.1, 3.2, 1.6); pt.position.set(0.78, 1.55, -0.4); g.add(pt);
  // stool with a stack of ledgers, left
  g.add(cyl(0.24, 0.24, 0.05, oak, -0.98, 0.62, -0.5, 24)); for (const [x, z] of [[-0.14, -0.14], [0.14, -0.14], [0, 0.16]]) g.add(cyl(0.02, 0.026, 0.62, dark, -0.98 + x, 0.31, -0.5 + z, 10)); ['#C22F38', '#2F6FC8', '#3FA06A', '#E0A93A'].forEach((c, i) => { const b = box(0.36 - i * 0.02, 0.08, 0.26, std({ color: c }), -0.98, 0.69 + i * 0.083, -0.5, 0.015); b.rotation.y = i * 0.35; g.add(b); });
  return { g, flicker(t) { pt.intensity = 1.1 + 0.1 * Math.sin(t * 9) + 0.1 * Math.sin(t * 23); globe.scale.setScalar(1 + 0.015 * Math.sin(t * 9)); } };
}

// ---------- DRAWING insert: redrawn every frame from time ----------
export function buildDrawing(scene) {
  const g = new THREE.Group(); g.position.set(0, 1.5, 0); scene.add(g); deskTop(g, '#A8683A', 121);
  const CW = 1024, CH = 1180, [base, bg] = canvas(CW, CH); paint(bg, CW, CH, '#EBD8A8', rng(122), { dabs: 260, size: [20, 90], var: 0.03 }); bg.strokeStyle = 'rgba(76,143,208,0.28)'; bg.lineWidth = 3; for (let i = 1; i < 16; i++) { bg.beginPath(); bg.moveTo(i * 64, 0); bg.lineTo(i * 64, CH); bg.stroke(); } for (let i = 1; i < 19; i++) { bg.beginPath(); bg.moveTo(0, i * 64); bg.lineTo(CW, i * 64); bg.stroke(); } bg.strokeStyle = '#26407E'; bg.lineWidth = 9; bg.strokeRect(28, 28, CW - 56, CH - 56);
  const [c, k] = canvas(CW, CH), t0 = tex(c), PW = 2.0, PH = PW * CH / CW, paper = plane(PW, PH, lit(t0, 0.06), 0, 0, 0.055, { cast: false }); g.add(box(PW, PH, 0.03, std({ color: '#E6D6A8' }), 0, 0, 0.035, 0)); g.add(paper);
  for (const [x, y] of [[-0.94, 1], [0.94, 1], [-0.94, -1], [0.94, -1]]) { const p = mesh(new THREE.SphereGeometry(0.045, 16, 12), std({ color: '#E0A93A', roughness: 0.3 })); p.position.set(x, y * (PH / 2 - 0.06), 0.07); g.add(p); }
  // brass ruler along the top, ink bottle, shavings
  const [rc, rk] = canvas(1024, 96); rk.fillStyle = '#E9C46A'; rk.fillRect(0, 0, 1024, 96); rk.fillStyle = '#5A3420'; for (let i = 0; i < 64; i++) rk.fillRect(i * 16 + 6, 96 - (i % 8 ? (i % 4 ? 22 : 36) : 56), 4, 60); const ru = box(2.3, 0.2, 0.05, lit(tex(rc), 0.1), 0.05, PH / 2 + 0.2, 0.03, 0.01); ru.rotation.z = 0.03; g.add(ru);
  const ball = (x, y, R, s) => { const m = mesh(new THREE.IcosahedronGeometry(R, 1), std({ color: '#E2D0A4', flatShading: true })); m.position.set(x, y, R * 0.8); m.rotation.set(s, s * 2, 0); g.add(m); }; ball(-0.72, -PH / 2 - 0.24, 0.16, 1); ball(-0.36, -PH / 2 - 0.42, 0.13, 2); ball(0.75, -PH / 2 - 0.3, 0.17, 3);
  const CX = 512, CY = 580, R1 = 182, R2 = 364, RED = '#D7262E', BLUE = '#1E3A78';
  const man = (x, foot, s, up, col) => { k.strokeStyle = col; k.fillStyle = '#FFFDF4'; k.lineWidth = 9; k.lineCap = 'round'; const y = (v) => foot - v * s; k.beginPath(); k.moveTo(x - 0.13 * s, y(0)); k.lineTo(x, y(0.42)); k.lineTo(x + 0.13 * s, y(0)); k.moveTo(x, y(0.42)); k.lineTo(x, y(0.68)); if (up) { k.moveTo(x - 0.26 * s, y(0.95)); k.lineTo(x, y(0.62)); k.lineTo(x + 0.26 * s, y(0.95)); } else { k.moveTo(x - 0.2 * s, y(0.42)); k.lineTo(x, y(0.64)); k.lineTo(x + 0.2 * s, y(0.42)); } k.stroke(); k.beginPath(); k.arc(x, y(0.84), 0.17 * s, 0, 7); k.fill(); k.stroke(); };
  const ringDraw = (R, u, col, w) => { if (u <= 0) return; k.strokeStyle = col; k.lineCap = 'round'; k.lineWidth = w; k.beginPath(); k.arc(CX, CY, R, -Math.PI / 2, -Math.PI / 2 + TAU * u); k.stroke(); if (u >= 1) { k.lineWidth = w * 0.4; k.beginPath(); k.arc(CX, CY, R - 26, 0, 7); k.stroke(); } };
  const arrow = (R, y, u, col, w) => { if (u <= 0) return; k.strokeStyle = k.fillStyle = col; k.lineWidth = w; const e = R * u; k.beginPath(); k.moveTo(CX - e, y); k.lineTo(CX + e, y); k.stroke(); for (const s of [-1, 1]) { k.beginPath(); k.moveTo(CX + s * (e + 4), y); k.lineTo(CX + s * (e - 34), y - 22); k.lineTo(CX + s * (e - 34), y + 22); k.fill(); } };
  const word = (t, s, x, y, col, rot = 0, sc = 1) => { k.save(); k.translate(x, y); k.rotate(rot); k.scale(sc, sc); k.font = `900 ${s}px ${FONT}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = s * 0.11; k.strokeStyle = '#EBD8A8'; k.strokeText(t, 0, 0); k.fillStyle = col; k.fillText(t, 0, 0); k.restore(); };
  const toWorld = (x, y) => [(x / CW - 0.5) * PW, (0.5 - y / CH) * PH];
  return { g, set({ c1 = 1, a1 = 1, cross = 0, c2 = 0, pop = 0 }) {              // progress of: first circle, its width arrow, the red cross, the doubled circle, the ×2
      k.drawImage(base, 0, 0); const old = c2 > 0 ? '#9AA4B8' : BLUE;
      word('PIPE WIDTH', 92, 512, 112, BLUE); ringDraw(R1, c1, old, 20);
      if (c1 >= 1) { if (c2 < 0.6) man(CX, CY + R1 - 30, 205, false, old); }
      arrow(R1, CY + R1 + 66, c2 > 0 ? 0 : a1, BLUE, 13);
      if (cross > 0 && c2 < 0.45) { k.strokeStyle = RED; k.lineWidth = 42; k.lineCap = 'round'; const s = 215, u1 = clamp01(cross * 2), u2 = clamp01(cross * 2 - 1); k.beginPath(); k.moveTo(CX - s, CY - s); k.lineTo(CX - s + 2 * s * u1, CY - s + 2 * s * u1); if (u2 > 0) { k.moveTo(CX + s, CY - s); k.lineTo(CX + s - 2 * s * u2, CY - s + 2 * s * u2); } k.stroke(); }
      ringDraw(R2, c2, RED, 30); if (c2 >= 0.6) man(CX - 140, CY + R2 - 78, 205, true, BLUE); if (pop > 0) { arrow(R2 - 40, CY + 16, pop, RED, 16); word('×2', 148, CX, CY - 256, RED, -0.05, pop < 1 ? pop * 1.15 : 1); }
      t0.needsUpdate = true; },
    // where the pencil point is, in world units
    tip(u, R) { const a = -Math.PI / 2 + TAU * u, [x, y] = toWorld(CX + Math.cos(a) * R, CY + Math.sin(a) * R); return [x, y + 1.5]; }, at: (x, y) => { const [a, b] = toWorld(x, y); return [a, b + 1.5]; }, R1, R2, CX, CY };
}
