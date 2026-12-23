// The Thames: sewage outflows (S2a, S4b), the drinking-water quay (S2b), Westminster under the stink (S4a, S4d), the newsboy's street (S4c).
import { THREE, rng, canvas, tex, shade, paint, std, mesh, lit, box, cyl, plane, paintTex, flat, brickTexture, signTexture, plankTexture } from './kit.js';
import { camera, clamp01 } from './engine.js';
import { INK, canvas2d, toTexture, part } from './puppets.js';

const TAU = Math.PI * 2, STONE = '#E8D9B4', SEWAGE = '#7A4A22';
const G = (scene) => { const g = new THREE.Group(); scene.add(g); return g; };

// ---------- stink: ink-outlined green curls that rise, sway and turn to the lens ----------
const curlTex = (() => { const cache = []; return (v) => cache[v] ??= (() => {
  const [c, g] = canvas2d(384, 768), P = [
    [[180, 740], [60, 600, 300, 520, 200, 390], [110, 270, 60, 170, 170, 90], [260, 30, 350, 120, 290, 200], [240, 250, 170, 200, 210, 150]],
    [[200, 740], [320, 610, 80, 540, 180, 400], [280, 280, 330, 190, 220, 100], [120, 40, 40, 130, 100, 205], [150, 255, 215, 205, 175, 155]],
    [[190, 740], [90, 640, 290, 560, 190, 440], [100, 330, 290, 260, 200, 150], [160, 95, 180, 70, 200, 45]],
  ][v];
  const run = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...P[0]); P.slice(1).forEach((b) => g.bezierCurveTo(...b)); g.stroke(); };
  run(66, INK); run(44, '#A9CC2F'); g.save(); g.translate(-7, -4); run(12, '#E2F07A'); g.restore();
  return toTexture(c); })(); })();
export function makeStink(parent, n = 14, seed = 1) {
  const r = rng(seed), items = [], up = new THREE.Vector3(), q = new THREE.Quaternion(), pq = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const m = part(curlTex(i % 3), 0.5, 1); m.castShadow = false; m.material.fog = false; m.userData = { a: r(), b: r(), c: r(), s: 0.7 + r() * 0.7, f: r() < 0.5 ? -1 : 1 }; parent.add(m); items.push(m); }
  // c/box = where they rise from; size = metres tall; rise = metres climbed per life; life in seconds; amount 0..1 = share of curls alive
  return { items, set({ c = [0, 0, 0], box: b = [6, 0.5, 6], amount = 1, size = 1, rise = 1.6, life = 3 } = {}, t = 0) {
    items.forEach((m, i) => { const u = m.userData, k = (u.a + t / (life * (0.8 + u.b * 0.5))) % 1; m.visible = i < n * amount;
      if (!m.visible) return;
      const grow = clamp01(k / 0.22) * clamp01((1 - k) / 0.28), sw = Math.sin(t * 2.2 + u.a * 20);
      m.position.set(c[0] + (u.b - 0.5) * b[0] + sw * 0.08 * size, c[1] + u.a * 0.2 * b[1] + k * rise * u.s + 0.4 * size, c[2] + (u.c - 0.5) * b[2]);
      m.quaternion.copy(camera.quaternion); m.parent.getWorldQuaternion(pq).invert(); m.quaternion.premultiply(pq); m.rotateZ(0.16 * sw);
      m.scale.set(size * u.s * (0.55 + 0.45 * grow) * u.f * Math.max(grow, 0.001), size * u.s * Math.max(grow, 0.001), 1); });
  } };
}

// ---------- a rolling wall of painted green billows ----------
function puffTex(col, hi, lo, seed) {
  const r = rng(seed), [c, g] = canvas(512, 512);
  const lobes = Array.from({ length: 15 }, (_, i) => { const a = (i / 15) * TAU, k = i % 2 ? 0.62 : 1; return [256 + Math.cos(a) * 132 * k, 268 + Math.sin(a) * 112 * k, 74 + r() * 34]; }).sort((p, q) => p[1] - q[1]);
  const disc = (x, y, R, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); };
  for (const [x, y, R] of lobes) disc(x, y, R, lo); for (const [x, y, R] of lobes) disc(x - 5, y - 9, R * 0.93, col); for (const [x, y, R] of lobes) if (y < 285) disc(x - 12, y - 20, R * 0.66, hi);
  g.globalCompositeOperation = 'destination-in'; const m = g.createLinearGradient(0, 300, 0, 470); m.addColorStop(0, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = m; g.fillRect(0, 0, 512, 512); g.globalCompositeOperation = 'source-over';
  return tex(c);
}
export function makeFogWall(parent, { n = 90, w = 60, seed = 5 } = {}) {
  const r = rng(seed), T = [puffTex('#B9CB5C', '#D3DF84', '#8FA545', 1), puffTex('#A9BE50', '#C4D474', '#7F963C', 2)], items = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: T[i % 2], transparent: true, depthWrite: false, fog: false })); s.userData = { x: r() - 0.5, y: r(), z: r(), s: 0.75 + r() * 0.6, p: r() * TAU }; s.renderOrder = 3; parent.add(s); items.push(s); }
  // front = z of the leading edge (rolls toward -z), h = crest height, depth = thickness behind the front
  return { set({ front = 0, h = 6, depth = 14, op = 1, size = 5, x = 0 } = {}, t = 0) { items.forEach((s) => { const u = s.userData; s.visible = op > 0.01;
    const roll = t * 0.9 + u.p, z = front + u.z * depth, crest = h * (0.35 + 0.65 * Math.sin(Math.PI * clamp01(0.15 + u.z * 0.75))) * (0.8 + 0.25 * Math.sin(u.x * 17 + t * 0.7));
    s.position.set(x + u.x * w + Math.cos(roll) * 0.7, u.y * u.y * 0.25 * h + u.y * crest * 0.8 + Math.sin(roll) * 0.6, z + Math.sin(roll) * 0.8); s.scale.setScalar(size * u.s); s.material.rotation = Math.sin(roll) * 0.35; s.material.opacity = op; }); } };
}

// ---------- water ----------
function makeWater(parent, w, d, x, y, z, { seg = [70, 90], amp = 0.05, rep = 5, seed = 1 } = {}) {
  const geo = new THREE.PlaneGeometry(w, d, ...seg); geo.rotateX(-Math.PI / 2);
  const r = rng(seed), [c, g] = canvas(1024, 1024); paint(g, 1024, 1024, '#C8CFB4', r, { dabs: 520, size: [14, 70], var: 0.13 });
  g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const px = r() * 1024, py = r() * 1024, L = 26 + r() * 60; g.strokeStyle = r() < 0.6 ? 'rgba(255,255,240,0.65)' : 'rgba(70,80,40,0.35)'; g.lineWidth = 4 + r() * 4; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + L / 2, py - 11, px + L, py); g.stroke(); }
  const map = tex(c, [w / rep, d / rep]), mat = std({ map, roughness: 0.5 }), m = mesh(geo, mat, { cast: false }); m.position.set(x, y, z); parent.add(m);
  const p = geo.attributes.position, clean = new THREE.Color('#7DB4B8'), foul = new THREE.Color('#8C8246');
  return { m, set(t, murk = 0, flow = 0.35, a = amp) { for (let i = 0; i < p.count; i++) { const px = p.getX(i), pz = p.getZ(i); p.setY(i, a * (Math.sin(px * 0.9 + t * 1.7) + 0.8 * Math.sin(pz * 0.7 - t * 1.3 + px * 0.35))); } p.needsUpdate = true; geo.computeVertexNormals(); map.offset.y = t * flow / rep; mat.color.copy(clean).lerp(foul, murk); } };
}

// ---------- an outflow: brick mouth, iron pipe, brown pour, splash, plume. Faces +z; rotate the group for other walls ----------
let pourMap = null;
function makeOutflow(R = 0.7, drop = 1.7) {
  const g = new THREE.Group(), iron = std({ map: paintTex('#5A6072', 31, [2, 1]), roughness: 0.6 }), brick = std({ color: '#8E3A32' });
  const lie = (m) => { m.rotation.x = Math.PI / 2; return m; };
  const barrel = lie(mesh(new THREE.CylinderGeometry(R, R, 1.3, 36, 1, true), iron)); barrel.material.side = THREE.DoubleSide; barrel.position.z = 0.4; g.add(barrel);
  const rim = mesh(new THREE.TorusGeometry(R, 0.1, 12, 40), iron); rim.position.z = 1.05; g.add(rim);
  const N = 16; for (let i = 0; i < N; i++) { const a = (i / N) * TAU, b = box(0.3, 0.34, 0.22, std({ color: shade('#A8452E', 0.8 + ((i * 7) % 5) * 0.09) }), Math.cos(a) * (R + 0.24), Math.sin(a) * (R + 0.24), 0.06, 0.04); b.rotation.z = a; g.add(b); }
  const dark = mesh(new THREE.CircleGeometry(R * 0.97, 32), new THREE.MeshBasicMaterial({ color: '#1E1410' }), { cast: false }); dark.position.z = 0.12; g.add(dark);
  if (!pourMap) { const r = rng(77), [c, q] = canvas(512, 512); paint(q, 512, 512, SEWAGE, r, { dabs: 160, size: [10, 40], var: 0.16 }); q.lineCap = 'round';
    for (let i = 0; i < 46; i++) { const y = r() * 512, x = r() * 512, L = 80 + r() * 200; q.strokeStyle = r() < 0.5 ? '#A8743A' : '#54300F'; q.globalAlpha = 0.75; q.lineWidth = 6 + r() * 12; for (const o of [0, -512]) { q.beginPath(); q.moveTo(x + o, y); q.lineTo(x + o + L, y); q.stroke(); } } pourMap = tex(c, [1.2, 2]); }
  const curve = new THREE.CatmullRomCurve3([[0, -R * 0.32, 0.2], [0, -R * 0.32, 0.95], [0, -R * 0.5, 1.4], [0, -R * 0.5 - (drop - R * 0.5) * 0.4, 1.75], [0, -drop - 0.15, 2.0]].map((v) => new THREE.Vector3(...v)));
  const pour = mesh(new THREE.TubeGeometry(curve, 30, R * 0.62, 18), std({ map: pourMap, roughness: 0.45, side: THREE.DoubleSide })); pour.scale.x = 1.22; g.add(pour);
  const [pc, pq] = canvas(512, 512); { const r = rng(88); for (let i = 0; i < 60; i++) { const a = r() * TAU, k = Math.sqrt(r()); pq.fillStyle = shade(SEWAGE, 0.85 + r() * 0.4); pq.globalAlpha = 0.5; pq.beginPath(); pq.ellipse(256 + Math.cos(a) * k * 170, 256 + Math.sin(a) * k * 170, 40 + r() * 34, 26 + r() * 22, r() * 3, 0, 7); pq.fill(); } }
  const plume = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), std({ map: tex(pc), transparent: true, depthWrite: false })); plume.rotation.x = -Math.PI / 2; plume.position.set(0, -drop + 0.13, 3.0); plume.scale.set(R * 6.4, R * 7, 1); plume.receiveShadow = true; g.add(plume);
  const foamM = std({ color: '#E9DDB8' }), foam = []; for (let i = 0; i < 9; i++) { const b = mesh(new THREE.SphereGeometry(1, 14, 10), foamM); g.add(b); foam.push(b); }
  return { g, animate(t) { foam.forEach((b, i) => { const a = (i / 9) * TAU, k = (t * 1.5 + i * 0.37) % 1; b.position.set(Math.cos(a) * R * (0.75 + k * 0.7), -drop + 0.1 + 0.32 * R * Math.sin(k * Math.PI), 2.05 + Math.sin(a) * R * (0.6 + k * 0.5)); b.scale.setScalar(R * (0.26 - 0.18 * k)); });
    plume.material.opacity = 0.92; plume.rotation.z = 0.05 * Math.sin(t * 0.8); } };
}
export const flowSewage = (t) => { if (pourMap) pourMap.offset.x = -t * 1.5; };

// ---------- London terraces ----------
function terraceTex(wall, door, seed) {
  const r = rng(seed), W = 512, H = 896, [c, g] = canvas(W, H); g.fillStyle = shade(wall, 0.78); g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 16) for (let x = -32; x < W; x += 36) { g.fillStyle = shade(wall, 0.86 + r() * 0.3); g.fillRect(x + ((y / 16) % 2) * 18 + 1.5, y + 1.5, 33, 13); }
  const trim = '#F4EAD6', glass = '#2B3F7A'; g.lineJoin = 'round';
  g.fillStyle = trim; g.fillRect(0, H * 0.68, W, H * 0.32); g.fillStyle = shade(trim, 0.9); for (let y = 0.735; y < 1; y += 0.055) g.fillRect(0, H * y, W, 4); g.fillStyle = shade(trim, 0.8); g.fillRect(0, H * 0.675, W, 14);
  const win = (x, y, w, h) => { g.fillStyle = trim; g.fillRect(x - 13, y - 13, w + 26, h + 26); g.fillStyle = shade(trim, 0.74); g.fillRect(x - 18, y + h + 10, w + 36, 13); g.fillStyle = glass; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(160,200,255,0.45)'; g.beginPath(); g.moveTo(x, y + h * 0.5); g.lineTo(x + w * 0.7, y); g.lineTo(x + w, y); g.lineTo(x, y + h * 0.75); g.fill(); g.fillStyle = trim; g.fillRect(x + w / 2 - 4, y, 8, h); g.fillRect(x, y + h / 2 - 4, w, 8); };
  for (const x of [66, 214, 362]) { win(x, 62, 84, 130); win(x, 278, 84, 200 * 0.95); }
  win(56, H * 0.755, 100, 140); win(196, H * 0.755, 100, 140);
  g.fillStyle = shade(trim, 0.72); g.fillRect(346, H * 0.735, 124, H * 0.27); g.fillStyle = door; g.beginPath(); g.moveTo(362, H); g.lineTo(362, H * 0.79); g.arc(408, H * 0.79, 46, Math.PI, 0); g.lineTo(454, H); g.fill(); g.fillStyle = 'rgba(0,0,0,0.25)'; for (const y of [0.81, 0.9]) { g.fillRect(376, H * y, 26, 50); g.fillRect(414, H * y, 26, 50); } g.fillStyle = '#F2C230'; g.beginPath(); g.arc(442, H * 0.9, 6, 0, 7); g.fill();
  return tex(c);
}
const WALLS = [['#B5603C', '#1F7F8C'], ['#D9A45A', '#8E2438'], ['#8E5A7A', '#F2C230'], ['#C9704A', '#2B3F7A'], ['#6E8FA8', '#B23A33'], ['#C98A4A', '#3FA06A']];
let TERR = null;
// n houses along +x starting at x0, fronts facing +z, floor at y
function terrace(parent, n, x0, y, z, { w = 4.6, h = 8, d = 5, rot = 0, off = 0 } = {}) {
  TERR ??= WALLS.map(([a, b], i) => std({ map: terraceTex(a, b, 60 + i) }));
  const g = new THREE.Group(), side = std({ map: paintTex('#9A5238', 41, [1, 2]) }), roof = std({ map: paintTex('#5E6C92', 42, [2, 1]) }), pot = std({ color: '#D9653A' }), trim = std({ color: '#F4EAD6' });
  for (let i = 0; i < n; i++) { const k = (i * 5 + off) % 6, hh = h * (1 + 0.07 * (((i * 3 + off) % 4) - 1.5)), x = x0 + i * w + w / 2;
    const b = mesh(new THREE.BoxGeometry(w, hh, d), [side, side, roof, side, TERR[k], side]); b.position.set(x, y + hh / 2, z - d / 2); g.add(b);
    g.add(box(w + 0.06, 0.28, 0.4, trim, x, y + hh, z + 0.02, 0.05)); const rf = mesh(new THREE.CylinderGeometry(0.01, d * 0.72, 1.7, 4, 1), roof); rf.rotation.y = Math.PI / 4; rf.scale.x = w / d; rf.position.set(x, y + hh + 0.95, z - d / 2); g.add(rf);
    const cx = x + w * 0.36; g.add(box(0.8, 2.1, 0.8, side, cx, y + hh + 1.2, z - d * 0.4, 0.04)); for (const o of [-0.2, 0.2]) g.add(cyl(0.11, 0.14, 0.45, pot, cx + o, y + hh + 2.45, z - d * 0.4, 10)); }
  g.rotation.y = rot; parent.add(g); return g;
}
function lamppost(parent, x, y, z, s = 1) {
  const g = new THREE.Group(), iron = std({ color: '#24402F', roughness: 0.6 }), glow = std({ color: '#FFE9A0', emissive: '#FFD870', emissiveIntensity: 0.5 });
  g.add(cyl(0.05, 0.075, 2.6, iron, 0, 1.3, 0, 12), cyl(0.13, 0.17, 0.35, iron, 0, 0.17, 0, 12), cyl(0.09, 0.09, 0.08, iron, 0, 2.0, 0, 12), cyl(0.21, 0.12, 0.42, glow, 0, 2.8, 0, 6), cyl(0.03, 0.27, 0.2, iron, 0, 3.1, 0, 6), cyl(0.05, 0.05, 0.14, iron, 0, 3.26, 0, 8)); const bar = cyl(0.025, 0.025, 0.6, iron, 0, 2.35, 0, 8); bar.rotation.z = Math.PI / 2; g.add(bar);
  g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); return g;
}

// ---------- rowing boat ----------
function makeBoat(L = 1.9, W = 0.62, D = 0.42) {
  const g = new THREE.Group(), nu = 40, nv = 12, pos = [], uv = [], idx = [];
  const wid = (u) => W * (1 - Math.abs(u) ** 2.6) + 0.015, top = (u) => 0.14 + 0.24 * Math.abs(u) ** 3;
  for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 - 1; for (let j = 0; j <= nv; j++) { const a = (j / nv) * Math.PI, s = Math.sin(a) ** 0.75; pos.push(u * L * (1 - 0.06 * s), top(u) + (-D * (1 - 0.7 * u ** 4) - top(u)) * s, wid(u) * Math.cos(a)); uv.push(u * 1.2, j / nv * 1.5); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  g.add(mesh(geo, std({ map: plankTexture('#C9452B', 91), side: THREE.DoubleSide })));
  const cream = std({ color: '#F4EAD6' }); for (const m of [1, -1]) { const pts = []; for (let i = 0; i <= 30; i++) { const u = (i / 30) * 2 - 1; pts.push(new THREE.Vector3(u * L, top(u), m * wid(u))); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, 0.035, 8), cream)); }
  const fl = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, u = Math.cos(a) * 0.96; fl[i ? 'lineTo' : 'moveTo'](u * L, Math.sign(Math.sin(a)) * wid(u) * 0.97); } const floor = mesh(new THREE.ShapeGeometry(fl), std({ map: plankTexture('#A9744A', 93), side: THREE.DoubleSide })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.08; g.add(floor);
  const seat = std({ map: plankTexture('#B98B5E', 92) }); for (const x of [-0.85, 0.75]) g.add(box(0.3, 0.05, wid(x / L) * 1.9, seat, x, 0.02, 0, 0.02));
  return g;
}
function fishCard(w = 0.7) {                 // belly-up river fish
  const [c, g] = canvas2d(512, 256); g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = '#9FB4C8'; g.beginPath(); g.moveTo(120, 128); g.lineTo(30, 60); g.quadraticCurveTo(60, 128, 30, 200); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(110, 128); g.quadraticCurveTo(270, 10, 470, 128); g.quadraticCurveTo(270, 246, 110, 128); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#EEF3D0'; g.fillRect(0, 0, 512, 110); g.restore(); g.stroke();
  g.lineWidth = 11; for (const s of [1, -1]) { g.beginPath(); g.moveTo(388, 146 - s * 16); g.lineTo(420, 146 + s * 16); g.stroke(); } g.beginPath(); g.moveTo(340, 70); g.quadraticCurveTo(315, 128, 340, 190); g.stroke();
  const m = part(toTexture(c), w, w / 2); m.castShadow = false; return m;
}

// ---------- bridge, dome ----------
function makeBridge(parent, z, w, h, x = 0) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, -1); s.lineTo(w / 2, -1); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath(); const n = Math.round(w / 9), step = w / n;
  for (let i = 0; i < n; i++) { const c = -w / 2 + step * (i + 0.5), p = new THREE.Path(), r = step * 0.38; p.moveTo(c - r, -0.9); p.lineTo(c - r, h - r - 1.1); p.absarc(c, h - r - 1.1, r, Math.PI, 0, true); p.lineTo(c + r, -0.9); p.closePath(); s.holes.push(p); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: false, curveSegments: 24 }), m = mesh(geo, std({ map: paintTex('#CDBB95', 51, [0.12, 0.12]) })); m.position.set(x, 0, z - 5); parent.add(m);
  parent.add(box(w, 0.35, 5.5, std({ color: STONE }), x, h + 0.15, z - 2.5, 0.05), box(w, 0.7, 0.3, std({ color: '#D9C9A2' }), x, h + 0.6, z - 0.1, 0.04));
}
function makeDome(parent, x, y, z, s = 1) {
  const g = new THREE.Group(), st = std({ map: paintTex('#EFE3C6', 52, [2, 1]) }), dk = std({ color: '#B9A97E' }), dm = std({ map: paintTex('#7E95BE', 53, [3, 1]) }), gold = std({ color: '#F2C230', emissive: '#8A6410', emissiveIntensity: 0.4 });
  g.add(box(26, 10, 14, st, 0, 5, 0, 0.1), box(27, 0.7, 15, std({ color: STONE }), 0, 10, 0, 0.1), cyl(6.2, 6.4, 4, st, 0, 12, 0, 32), cyl(5.2, 5.2, 4.5, dk, 0, 16, 0, 32)); for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU; g.add(cyl(0.3, 0.34, 4.5, st, Math.cos(a) * 5.9, 16, Math.sin(a) * 5.9, 10)); }
  g.add(cyl(6.3, 6.3, 0.7, st, 0, 18.5, 0, 32)); const d = mesh(new THREE.SphereGeometry(5.4, 36, 18, 0, TAU, 0, Math.PI / 2), dm); d.scale.y = 1.12; d.position.y = 18.8; g.add(d); g.add(cyl(1.0, 1.1, 2.6, st, 0, 25.8, 0, 14)); const ld = mesh(new THREE.SphereGeometry(1.1, 18, 10, 0, TAU, 0, Math.PI / 2), dm); ld.position.y = 27.1; g.add(ld, cyl(0.12, 0.12, 2.4, gold, 0, 29.2, 0, 8), box(1.3, 0.22, 0.2, gold, 0, 29.6, 0, 0.03));
  for (const m of [-1, 1]) g.add(box(3.4, 15, 3.4, st, m * 11, 7.5, 6, 0.1), cyl(0.2, 1.9, 4, dm, m * 11, 17, 6, 8));
  g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
}

// ---------- S2a + S4b ----------
export function buildThames(scene) {
  const g = G(scene), E = { g }, wallTop = 3.2;
  E.water = makeWater(g, 70, 110, 27, 0, -38, { seg: [60, 90], seed: 11 });
  const brick = std({ map: brickTexture('#B5603C', 12, [34, 1.35]) }); const face = plane(108, 4.4, brick, -4, 1.0, -38, { cast: false }); face.rotation.y = Math.PI / 2; g.add(face);
  const slime = plane(108, 0.55, std({ map: paintTex('#5E7A2E', 13, [40, 0.3], { var: 0.22 }) }), -3.96, 0.2, -38); slime.rotation.y = Math.PI / 2; g.add(slime);
  g.add(box(0.75, 0.3, 108, std({ map: paintTex(STONE, 14, [1, 30]) }), -4.15, wallTop + 0.05, -38, 0.05));
  g.add(flat(8, 108, paintTex('#CDB48A', 15, [3, 34]), -8.4, wallTop, -38)); terrace(g, 16, -16, wallTop, 0, { rot: Math.PI / 2, h: 9 }).position.set(-11.5, 0, 0);
  E.outs = [1.2, -6.2, -13.5, -21.5, -31, -42].map((z, i) => { const o = makeOutflow(i % 2 ? 0.62 : 0.78, 1.65); o.g.rotation.y = Math.PI / 2; o.g.position.set(-4.05, 1.65, z); g.add(o.g); return o; });
  for (let i = 0; i < 9; i++) lamppost(g, -5.3, wallTop, 5.5 - i * 7.4);
  E.wallTop = wallTop;
  g.add(box(8, 2.2, 108, std({ map: brickTexture('#A8745A', 16, [30, 1]) }), 34, 0.8, -38, 0)); terrace(g, 14, -24, 1.9, 0, { rot: -Math.PI / 2, h: 9.5, w: 6, off: 2 }).position.set(33, 0, -30);
  makeBridge(g, -62, 60, 6.2, 12); makeDome(g, 9, 3, -96, 1.15); for (let i = 0; i < 1; i++) terrace(g, 14, -26, 3, -84, { h: 9, w: 5.2, off: 3 });
  E.boat = makeBoat(); g.add(E.boat); E.fish = [fishCard(0.62), fishCard(0.5)]; E.fish.forEach((f) => g.add(f));
  E.barge = makeBoat(3.4, 1.1, 0.7); E.barge.position.set(9, 0.15, -20); E.barge.rotation.y = 1.1; g.add(E.barge);
  E.stink = makeStink(g, 18, 21);
  E.animate = (t, murk = 0.25) => { E.water.set(t, murk); E.outs.forEach((o) => o.animate(t)); flowSewage(t); };
  return E;
}

// ---------- S2b: water-cart quay above a sewer mouth. Feet at y = 1.9, water at 0 ----------
export function buildIntake(scene) {
  const g = G(scene), E = { g, top: 1.9 };
  E.water = makeWater(g, 30, 14, 0, 0, 7, { seg: [50, 30], amp: 0.035, rep: 3.4, seed: 23 });
  g.add(plane(30, 2.6, std({ map: brickTexture('#C26A44', 24, [9.4, 0.9]) }), 0, 0.6, 0, { cast: false }), plane(30, 0.4, std({ map: paintTex('#5E7A2E', 25, [14, 0.4], { var: 0.22 }) }), 0, 0.13, 0.03));
  g.add(box(30, 0.26, 0.7, std({ map: paintTex(STONE, 26, [10, 1]) }), 0, 1.77, -0.22, 0.05), flat(30, 14, paintTex('#C9A574', 27, [8, 4]), 0, 1.88, -7.4));
  E.out = makeOutflow(0.36, 0.62); E.out.g.position.set(0.88, 0.62, 0.0); g.add(E.out.g);
  terrace(g, 6, -14, 1.88, -7.5, { h: 7.4, w: 4.4, off: 1 }); lamppost(g, 1.75, 1.88, -3.2, 1.05);
  // water-cart: barrel on wheels with its cheerful sign
  const cart = new THREE.Group(), wood = std({ map: plankTexture('#2F6FC8', 28) }), band = std({ color: '#F2C230', roughness: 0.5 }), dark = std({ map: plankTexture('#7A4E26', 29) });
  const lie = (m) => { m.rotation.z = Math.PI / 2; return m; }; const Lp = [0.56, 0.68, 0.73, 0.68, 0.56].map((r, i) => new THREE.Vector2(r, -1 + i * 0.5)); const barrel = lie(mesh(new THREE.LatheGeometry(new THREE.SplineCurve(Lp).getPoints(20), 36), wood)); barrel.position.y = 1.5; cart.add(barrel);
  for (const x of [-1, 1]) { const e = lie(cyl(0.56, 0.56, 0.05, dark, x, 1.5, 0, 32)); cart.add(e); } for (const [x, r] of [[-0.86, 0.62], [-0.45, 0.72], [0.45, 0.72], [0.86, 0.62]]) { const b = mesh(new THREE.TorusGeometry(r, 0.035, 8, 40), band); b.rotation.y = Math.PI / 2; b.position.set(x, 1.5, 0); cart.add(b); }
  cart.add(box(2.4, 0.12, 0.9, dark, 0, 0.78, 0, 0.03)); for (const z of [0.55, -0.55]) for (const x of [-0.72, 0.72]) { const w = mesh(new THREE.TorusGeometry(0.42, 0.06, 10, 36), std({ color: '#B23A33' })); w.position.set(x, 0.48, z); cart.add(w); for (let i = 0; i < 4; i++) { const s = box(0.05, 0.8, 0.05, std({ color: '#D9653A' }), x, 0.48, z, 0.01); s.rotation.z = i * Math.PI / 4; cart.add(s); } }
  const sg = plane(1.92, 0.58, lit(signTexture([['FRESH WATER', 190, 134]], { w: 1024, h: 256, bg: '#FBF6EC', fg: '#1E4FD6', border: '#1E4FD6' }), 0.25), 0, 2.68, 0.345); cart.add(box(2.02, 0.68, 0.06, dark, 0, 2.68, 0.3, 0.02), sg, box(0.07, 0.6, 0.06, dark, -0.8, 2.2, 0.26, 0.01), box(0.07, 0.6, 0.06, dark, 0.8, 2.2, 0.26, 0.01));
  cart.position.set(0.0, 1.88, -1.75); cart.scale.setScalar(1.05); g.add(cart); E.cart = cart;
  // bucket on a rope (hangs from the waterman's hand)
  E.rope = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), std({ color: '#D9B071' })); g.add(E.rope); E.pail = new THREE.Group(); g.add(E.pail);
  E.pail.add(cyl(0.21, 0.16, 0.34, std({ map: plankTexture('#B07A45', 30) }), 0, 0, 0, 22), cyl(0.19, 0.19, 0.02, std({ color: '#8A6A2E' }), 0, 0.165, 0, 22)); for (const y of [0.08, -0.1]) { const b = mesh(new THREE.TorusGeometry(y > 0 ? 0.203 : 0.18, 0.016, 8, 30), std({ color: '#5A6072' })); b.rotation.x = Math.PI / 2; b.position.y = y; E.pail.add(b); } const h = mesh(new THREE.TorusGeometry(0.19, 0.014, 8, 24, Math.PI), std({ color: '#5A6072' })); h.position.y = 0.16; E.pail.add(h);
  E.hang = (hand, y) => { const z = 0.42; E.pail.position.set(hand.x, y, z); const a = y + 0.34; E.rope.position.set(hand.x, (hand.y + a) / 2, z); E.rope.scale.y = Math.max(0.01, hand.y - a); };
  E.fish = fishCard(0.5); g.add(E.fish);
  E.animate = (t, murk = 0.55) => { E.water.set(t, murk, -0.3); E.out.animate(t); flowSewage(t); E.fish.position.set(-0.95 + 0.05 * t % 1 * 0.1, 0.07 + 0.03 * Math.sin(t * 3), 1.5); E.fish.rotation.z = 0.1 * Math.sin(t * 2.4); };
  return E;
}

// ---------- S4a + S4d: the Houses of Parliament across the river ----------
function gothicTex(kind, seed) {
  const r = rng(seed), W = 512, H = 1024, [c, g] = canvas(W, H), st = '#E2B568', dk = shade(st, 0.66), hi = shade(st, 1.22), gl = '#2B3F7A'; paint(g, W, H, st, r, { dabs: 420, size: [10, 44], var: 0.1 });
  const lancet = (x, y, w, h, fill) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w * 0.75); g.quadraticCurveTo(x + w * 0.06, y + w * 0.2, x + w / 2, y); g.quadraticCurveTo(x + w * 0.94, y + w * 0.2, x + w, y + w * 0.75); g.lineTo(x + w, y + h); g.closePath(); g.fillStyle = fill; g.fill(); };
  const win = (x, y, w, h) => { lancet(x - 16, y - 20, w + 32, h + 34, hi); lancet(x - 5, y - 6, w + 10, h + 12, dk); lancet(x, y, w, h, gl); g.save(); g.globalAlpha = 0.4; lancet(x + w * 0.12, y + w * 0.5, w * 0.24, h * 0.6, '#9FC4FF'); g.restore(); g.fillStyle = hi; g.fillRect(x + w / 2 - 6, y + 10, 12, h - 10); g.fillRect(x, y + h * 0.42, w, 10); g.strokeStyle = hi; g.lineWidth = 9; g.beginPath(); g.arc(x + w / 2, y + w * 0.62, w * 0.2, 0, 7); g.stroke(); };
  const band = (y) => { g.fillStyle = dk; g.fillRect(0, y, W, 40); g.fillStyle = hi; g.fillRect(0, y, W, 9); for (let x = 16; x < W; x += 60) { g.beginPath(); g.arc(x + 14, y + 24, 9, 0, 7); g.fill(); } };
  if (kind === 'bay') { for (const x of [54, 294]) { win(x, 120, 164, 330); win(x, 600, 164, 330); } band(20); band(500); band(976); }
  else { for (const x of [40, 160, 280, 400]) { g.fillStyle = dk; g.fillRect(x, 0, 72, H); g.fillStyle = shade(st, 0.94); g.fillRect(x + 12, 0, 48, H); g.fillStyle = gl; for (const y of [120, 460, 800]) lancet(x + 18, y, 36, 130, gl); } band(0); band(340); band(680); }
  return tex(c);
}
export function buildWestminster(scene) {
  const g = G(scene), E = { g }, P = new THREE.Group(); g.add(P); P.position.set(0, 0, -46); E.facadeZ = -46;
  E.water = makeWater(g, 130, 74, 0, 0, -10, { seg: [90, 60], amp: 0.06, rep: 7, seed: 31 });
  const bayT = gothicTex('bay', 32), stone = std({ map: paintTex('#E2B568', 33, [1, 2]) }), hi = std({ color: '#F2D08A' }), roof = std({ map: paintTex('#5E78A8', 34, [6, 1]) }), gold = std({ color: '#F2C230', emissive: '#8A6410', emissiveIntensity: 0.5 });
  const pin = (x, y, z, s = 1, p = P) => p.add(box(0.7 * s, 1.5 * s, 0.7 * s, hi, x, y + 0.75 * s, z, 0.04), cyl(0.01, 0.52 * s, 1.9 * s, stone, x, y + 2.4 * s, z, 4));
  // terrace wall at the waterline, then the long river front
  P.add(box(80, 2.0, 5, std({ map: paintTex('#CDAA6E', 35, [16, 1]) }), 0, 0.6, 2.4, 0.05), box(80, 0.3, 0.5, hi, 0, 1.75, 4.8, 0.04)); E.terraceY = 1.6; for (let i = 0; i < 40; i++) P.add(cyl(0.09, 0.11, 0.5, hi, -39 + i * 2, 2.0, 4.8, 8)); P.add(box(80, 0.14, 0.34, hi, 0, 2.3, 4.8, 0.03));
  const bw = 4.2, N = 17; for (let i = 0; i < N; i++) { const x = (i - (N - 1) / 2) * bw, h = i % 4 === 0 ? 11.4 : 10; const m = mesh(new THREE.BoxGeometry(bw, h, 8), [stone, stone, roof, stone, std({ map: bayT }), stone]); m.position.set(x, 1.5 + h / 2, -4 + (i % 4 === 0 ? 0.5 : 0)); P.add(m); P.add(box(0.75, h + 0.5, 0.9, hi, x - bw / 2, 1.5 + h / 2, 0.6, 0.05)); pin(x - bw / 2, 1.5 + h, 0.6); pin(x, 1.5 + h - 0.2, 0.3, 0.6); }
  const rs = new THREE.Shape(); rs.moveTo(-4, 0); rs.lineTo(4, 0); rs.lineTo(0, 4.4); rs.closePath(); const rg = mesh(new THREE.ExtrudeGeometry(rs, { depth: N * bw, bevelEnabled: false }), roof); rg.rotation.y = Math.PI / 2; rg.position.set(-N * bw / 2, 11.5, -4); P.add(rg);
  // Clock Tower (right of centre)
  const tT = gothicTex('tower', 36), tw = std({ map: tT }), C = new THREE.Group(); C.position.set(8.2, 0, -1.2); P.add(C); E.clock = C;
  C.add(mesh(new THREE.BoxGeometry(5, 22, 5), tw)); C.children[0].position.y = 12; C.add(box(5.7, 0.7, 5.7, hi, 0, 23.1, 0, 0.06), box(6, 5.4, 6, stone, 0, 26, 0, 0.1), box(6.5, 0.6, 6.5, gold, 0, 28.9, 0, 0.06));
  const [cc, cg] = canvas(512, 512); cg.fillStyle = '#F2C230'; cg.beginPath(); cg.arc(256, 256, 252, 0, 7); cg.fill(); cg.fillStyle = '#FFFBEA'; cg.beginPath(); cg.arc(256, 256, 226, 0, 7); cg.fill(); cg.strokeStyle = '#26407E'; cg.lineWidth = 14; cg.beginPath(); cg.arc(256, 256, 196, 0, 7); cg.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; cg.lineWidth = i % 3 ? 12 : 22; cg.beginPath(); cg.moveTo(256 + Math.cos(a) * 150, 256 + Math.sin(a) * 150); cg.lineTo(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); cg.stroke(); }
  cg.lineCap = 'round'; cg.lineWidth = 26; cg.beginPath(); cg.moveTo(256, 256); cg.lineTo(340, 200); cg.stroke(); cg.lineWidth = 18; cg.beginPath(); cg.moveTo(256, 256); cg.lineTo(256, 92); cg.stroke(); const ck = mesh(new THREE.CircleGeometry(2.25, 48), lit(tex(cc), 0.35), { cast: false }); ck.position.set(0, 26, 3.06); C.add(ck);
  for (const x of [-1, 1]) for (const z of [-1, 1]) pin(x * 2.8, 29, z * 2.8, 0.8, C); C.add(cyl(1.9, 4.0, 3.4, roof, 0, 30.8, 0, 4)); C.children.at(-1).rotation.y = Math.PI / 4; C.add(box(2.7, 1.8, 2.7, gold, 0, 33.3, 0, 0.05)); const sp = cyl(0.02, 2.1, 5.6, roof, 0, 37, 0, 4); sp.rotation.y = Math.PI / 4; C.add(sp, cyl(0.06, 0.06, 1.6, gold, 0, 40.2, 0, 8));
  // Victoria Tower (left)
  const V = new THREE.Group(); V.position.set(-13.5, 0, -2.2); P.add(V); V.add(mesh(new THREE.BoxGeometry(8, 25, 8), tw)); V.children[0].position.y = 13.5; V.add(box(8.8, 0.8, 8.8, hi, 0, 26.2, 0, 0.06)); for (const x of [-1, 1]) for (const z of [-1, 1]) { V.add(cyl(0.95, 1.05, 27.5, stone, x * 4, 14.7, z * 4, 8), cyl(0.02, 1.15, 3.6, roof, x * 4, 30.2, z * 4, 8)); } V.add(cyl(0.12, 0.14, 8, hi, 0, 30.5, 0, 8));
  const flagG = new THREE.PlaneGeometry(5, 2.8, 14, 4); { const [f, q] = canvas(320, 192); q.fillStyle = '#26407E'; q.fillRect(0, 0, 320, 192); q.lineCap = 'butt'; for (const [w, col] of [[44, '#FFFFFF'], [18, '#D7262E']]) { q.strokeStyle = col; q.lineWidth = w * 0.8; q.beginPath(); q.moveTo(0, 0); q.lineTo(320, 192); q.moveTo(320, 0); q.lineTo(0, 192); q.stroke(); } for (const [w, col] of [[62, '#FFFFFF'], [36, '#D7262E']]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(160, 0); q.lineTo(160, 192); q.moveTo(0, 96); q.lineTo(320, 96); q.stroke(); }
    const fm = mesh(flagG, std({ map: tex(f), side: THREE.DoubleSide })); fm.position.set(2.6, 33, 0); V.add(fm); }
  // near bank: stone parapet for the onlookers
  E.nearZ = 8.6; g.add(box(60, 3.0, 6, std({ map: brickTexture('#B5603C', 37, [16, 1]) }), 0, 0.2, E.nearZ + 3, 0.05), box(60, 0.25, 0.7, hi, 0, 1.75, E.nearZ + 0.25, 0.05), flat(60, 5.4, paintTex('#CDB48A', 38, [14, 2]), 0, 1.72, E.nearZ + 3.3)); E.nearY = 1.74;
  lamppost(g, -3.6, 1.72, E.nearZ + 1.2, 1.2); lamppost(g, 4.4, 1.72, E.nearZ + 1.2, 1.2);
  E.boat = makeBoat(2.4, 0.75, 0.5); g.add(E.boat);
  // the river "cooking": fat green bubbles swelling and popping
  const br = rng(39), bm = std({ color: '#B9CC48', roughness: 0.25, emissive: '#6E8A1E', emissiveIntensity: 0.25 }), bub = []; for (let i = 0; i < 70; i++) { const b = mesh(new THREE.SphereGeometry(1, 16, 10), bm); b.userData = { x: br(), z: br(), a: br(), s: 0.35 + br() * 0.6 }; g.add(b); bub.push(b); }
  E.stink = makeStink(g, 34, 41); E.fog = makeFogWall(g, { n: 170, w: 46 });
  const fp = flagG.attributes.position; const base = Array.from({ length: fp.count }, (_, i) => fp.getX(i));
  E.animate = (t, murk = 0, boil = 0) => { E.water.set(t, murk, 0.3, 0.06 + 0.05 * boil); for (let i = 0; i < fp.count; i++) fp.setZ(i, 0.3 * (base[i] + 2.5) / 5 * Math.sin(base[i] * 1.6 - t * 6)); fp.needsUpdate = true;
    bub.forEach((b, i) => { const u = b.userData, k = (u.a + t * (0.5 + u.s * 0.4)) % 1; b.visible = i < 70 * boil && k < 0.9; b.position.set((u.x - 0.5) * 24, 0.03, 6.5 - u.z * 34); const s = u.s * Math.sqrt(k); b.scale.set(s, s * 0.85, s); }); };
  return E;
}

// ---------- S4c: the newsboy's corner ----------
export function buildNewsStreet(scene) {
  const g = G(scene), E = { g };
  const [c, q] = canvas(512, 512), r = rng(51); q.fillStyle = '#7E6E62'; q.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) { q.fillStyle = shade('#B09C86', 0.85 + r() * 0.3); q.beginPath(); q.roundRect(x * 96 + (y % 2) * 48 + 5, y * 64 + 5, 86, 54, 18); q.fill(); }
  g.add(flat(30, 20, tex(c, [14, 9]), 0, 0, -4)); g.add(box(30, 0.16, 2.6, std({ map: paintTex(STONE, 52, [10, 1]) }), 0, 0.08, -6.2, 0.04));
  terrace(g, 7, -17.4, 0.15, -7.4, { h: 8.4, w: 4.6, off: 4 }); lamppost(g, -1.75, 0.15, -5.4, 1.1); lamppost(g, 3.6, 0.15, -5.4, 1.1);
  // bundle of papers beside him
  const st = std({ color: '#FFFBEA' }); for (let i = 0; i < 9; i++) { const b = box(0.52, 0.045, 0.38, i % 3 === 2 ? std({ color: '#E8DDB8' }) : st, 0.62 + Math.sin(i * 4) * 0.014, 0.03 + i * 0.047, -0.12, 0.01); b.rotation.y = 0.1 * Math.sin(i * 2.7); g.add(b); }
  E.stink = makeStink(g, 12, 53); return E;
}
