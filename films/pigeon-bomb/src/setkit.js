// Reusable set pieces: water, terraces, lamp posts, hulls (from great-stink), plus ships, ice, palms, pines and signs for this film.
import { THREE, rng, canvas, tex, shade, paint, std, mesh, lit, box, cyl, plane, paintTex, flat, brickTexture, signTexture, plankTexture } from './kit.js';
import { INK, canvas2d, toTexture, part, blob } from './puppets.js';
export const TAU = Math.PI * 2, G = (scene) => { const g = new THREE.Group(); scene.add(g); return g; };

export function makeWater(parent, w, d, x, y, z, { seg = [70, 90], amp = 0.05, rep = 5, seed = 1, base = '#C8E4E8', col = '#4FB4D8' } = {}) {
  const geo = new THREE.PlaneGeometry(w, d, ...seg); geo.rotateX(-Math.PI / 2);
  const r = rng(seed), [c, g] = canvas(1024, 1024); paint(g, 1024, 1024, base, r, { dabs: 520, size: [14, 70], var: 0.13 });
  g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const px = r() * 1024, py = r() * 1024, L = 26 + r() * 60; g.strokeStyle = r() < 0.6 ? 'rgba(255,255,240,0.65)' : 'rgba(20,60,120,0.35)'; g.lineWidth = 4 + r() * 4; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + L / 2, py - 11, px + L, py); g.stroke(); }
  const map = tex(c, [w / rep, d / rep]), mat = std({ map, roughness: 0.5 }), m = mesh(geo, mat, { cast: false }); m.position.set(x, y, z); parent.add(m);
  const p = geo.attributes.position, clean = new THREE.Color(col), foul = new THREE.Color('#8C8246');
  return { m, set(t, murk = 0, flow = 0.35, a = amp) { for (let i = 0; i < p.count; i++) { const px = p.getX(i), pz = p.getZ(i); p.setY(i, a * (Math.sin(px * 0.9 + t * 1.7) + 0.8 * Math.sin(pz * 0.7 - t * 1.3 + px * 0.35))); } p.needsUpdate = true; geo.computeVertexNormals(); map.offset.y = t * flow / rep; mat.color.copy(clean).lerp(foul, murk); } };
}

// ---------- an outflow: brick mouth, iron pipe, brown pour, splash, plume. Faces +z; rotate the group for other walls ----------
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
export function terrace(parent, n, x0, y, z, { w = 4.6, h = 8, d = 5, rot = 0, off = 0, roofCol = '#5E6C92' } = {}) {
  TERR ??= WALLS.map(([a, b], i) => std({ map: terraceTex(a, b, 60 + i) }));
  const g = new THREE.Group(), side = std({ map: paintTex('#9A5238', 41, [1, 2]) }), roof = std({ map: paintTex(roofCol, 42, [2, 1]) }), pot = std({ color: '#D9653A' }), trim = std({ color: '#F4EAD6' });
  for (let i = 0; i < n; i++) { const k = (i * 5 + off) % 6, hh = h * (1 + 0.07 * (((i * 3 + off) % 4) - 1.5)), x = x0 + i * w + w / 2;
    const b = mesh(new THREE.BoxGeometry(w, hh, d), [side, side, roof, side, TERR[k], side]); b.position.set(x, y + hh / 2, z - d / 2); g.add(b);
    g.add(box(w + 0.06, 0.28, 0.4, trim, x, y + hh, z + 0.02, 0.05)); const rf = mesh(new THREE.CylinderGeometry(0.01, d * 0.72, 1.7, 4, 1), roof); rf.rotation.y = Math.PI / 4; rf.scale.x = w / d; rf.position.set(x, y + hh + 0.95, z - d / 2); g.add(rf);
    const cx = x + w * 0.36; g.add(box(0.8, 2.1, 0.8, side, cx, y + hh + 1.2, z - d * 0.4, 0.04)); for (const o of [-0.2, 0.2]) g.add(cyl(0.11, 0.14, 0.45, pot, cx + o, y + hh + 2.45, z - d * 0.4, 10)); }
  g.rotation.y = rot; parent.add(g); return g;
}
export function lamppost(parent, x, y, z, s = 1) {
  const g = new THREE.Group(), iron = std({ color: '#24402F', roughness: 0.6 }), glow = std({ color: '#FFE9A0', emissive: '#FFD870', emissiveIntensity: 0.5 });
  g.add(cyl(0.05, 0.075, 2.6, iron, 0, 1.3, 0, 12), cyl(0.13, 0.17, 0.35, iron, 0, 0.17, 0, 12), cyl(0.09, 0.09, 0.08, iron, 0, 2.0, 0, 12), cyl(0.21, 0.12, 0.42, glow, 0, 2.8, 0, 6), cyl(0.03, 0.27, 0.2, iron, 0, 3.1, 0, 6), cyl(0.05, 0.05, 0.14, iron, 0, 3.26, 0, 8)); const bar = cyl(0.025, 0.025, 0.6, iron, 0, 2.35, 0, 8); bar.rotation.z = Math.PI / 2; g.add(bar);
  g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); return g;
}

export const cut = (t, w, h, x = 0, y = 0, z = 0, k = 0.9) => { const m = part(t, w, h, z); m.material.color.setScalar(k); m.castShadow = false; m.position.set(x, y, z); return m; };
let _arrow; const arrowT = () => { if (_arrow) return _arrow; const [c, g] = canvas2d(384, 256); g.beginPath(); g.moveTo(24, 88); g.lineTo(204, 88); g.lineTo(204, 24); g.lineTo(360, 128); g.lineTo(204, 232); g.lineTo(204, 168); g.lineTo(24, 168); g.closePath(); g.fillStyle = '#FFD24A'; g.fill(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); return (_arrow = toTexture(c)); };
export const arrow = (s, x, y, z, rot = 0) => { const m = cut(arrowT(), s, s * 2 / 3, x, y, z, 0.95); m.rotation.z = rot; return m; };
export const tag = (lines, w, h, x, y, z, o = {}) => { const G = new THREE.Group(); G.add(box(w + 0.08, h + 0.08, 0.06, std({ color: '#2A1A12' }), 0, 0, -0.02, 0.02), plane(w, h, lit(signTexture(lines, { w: 1024, h: Math.round(1024 * h / w), bg: '#EBD7A6', ...o }), 0.1), 0, 0, 0.025)); G.position.set(x, y, z); return G; };
// ---------- ice ----------
let _ice; export function iceMat() {
  if (_ice) return _ice; const W = 256, [c, g] = canvas(W, W), r = rng(5); paint(g, W, W, '#BDE9F9', r, { dabs: 120, size: [16, 60], var: 0.06 });
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 13; g.lineCap = 'round'; for (const [x, y, L] of [[50, 190, 100], [92, 205, 66], [170, 90, 46]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * 0.75, y - L); g.stroke(); }
  g.strokeStyle = '#7CC6E6'; g.lineWidth = 6; g.beginPath(); g.moveTo(150, 60); g.lineTo(180, 105); g.lineTo(165, 150); g.moveTo(180, 105); g.lineTo(215, 120); g.stroke(); g.strokeStyle = '#1D3F63'; g.lineWidth = 13; g.strokeRect(3, 3, W - 6, W - 6);
  return (_ice = lit(tex(c), 0.16, { roughness: 0.35 }));
}
export const ice = (w, h, d, x, y, z, rot = 0) => { const m = mesh(new THREE.BoxGeometry(w, h, d), iceMat()); m.position.set(x, y, z); m.rotation.y = rot; return m; };
// a stepped stack of blocks: rows[] = [count x, count z], bottom first. Returns the meshes, bottom to top
export function iceStack(parent, rows, x, y, z, s = 0.55, seed = 3) { const r = rng(seed), out = [], h = s * 0.8; rows.forEach(([nx, nz], j) => { for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const m = ice(s * 0.97, h * 0.97, s * 0.97, x + (i - (nx - 1) / 2) * s, y + h * (j + 0.5), z + (k - (nz - 1) / 2) * s, (r() - 0.5) * 0.06); parent.add(m); out.push(m); } }); return out; }
// ---------- hay / sawdust heap ----------
export function strawTex(seed = 8, base = '#EFC044') { const [c, g] = canvas(512, 512), r = rng(seed); paint(g, 512, 512, base, r, { dabs: 160, size: [20, 60], var: 0.1 }); g.lineCap = 'round'; for (let i = 0; i < 700; i++) { const x = r() * 512, y = r() * 512, a = r() * 3.14, L = 16 + r() * 34; g.strokeStyle = ['#FFE58A', '#D59A24', '#B97A18', '#FFF0B0'][Math.floor(r() * 4)]; g.lineWidth = 3 + r() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); } return tex(c); }
export function dustTex(seed = 9) { const [c, g] = canvas(512, 512), r = rng(seed); paint(g, 512, 512, '#E2AE62', r, { dabs: 260, size: [8, 40], var: 0.1 }); for (let i = 0; i < 1500; i++) { g.fillStyle = ['#F7D79A', '#C98A3C', '#FFE9BE', '#A96C28'][Math.floor(r() * 4)]; g.save(); g.translate(r() * 512, r() * 512); g.rotate(r() * 3); g.fillRect(-5, -2.5, 6 + r() * 7, 5); g.restore(); } return tex(c); }
export function heap(R, H, mat, x, y, z, seed = 4) { const geo = new THREE.SphereGeometry(1, 40, 20, 0, TAU, 0, Math.PI / 2), p = geo.attributes.position, r = rng(seed), a = r() * 6, b = r() * 6; for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), k = 1 + 0.07 * Math.sin(px * 6 + a) + 0.07 * Math.sin(pz * 7 + b), q = 1 - Math.hypot(px, pz); p.setXYZ(i, px * k * R, H * (0.55 * py + 0.45 * Math.max(0, q)) * k, pz * k * R); } geo.computeVertexNormals(); const m = mesh(geo, mat); m.position.set(x, y, z); return m; }
// ---------- a brig, side on, bow to +x. Origin = waterline amidships ----------
export function sailTex(txt) { const [c, g] = canvas2d(512, 384); g.lineWidth = 14; g.strokeStyle = INK; g.fillStyle = '#FFF6DC'; g.beginPath(); g.moveTo(46, 16); g.lineTo(466, 16); g.quadraticCurveTo(476, 190, 500, 364); g.quadraticCurveTo(256, 316, 12, 364); g.quadraticCurveTo(36, 190, 46, 16); g.closePath(); g.fill(); g.save(); g.clip(); g.strokeStyle = '#DCC79A'; g.lineWidth = 6; for (let x = 100; x < 512; x += 78) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); } g.restore(); g.stroke(); if (txt) { g.fillStyle = '#2467D1'; g.font = '900 170px "Arial Black"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 256, 180); } return toTexture(c); }
export function makeShip({ L = 5, W = 1.5, D = 1.3, hull = '#B8402A', seed = 91, deckIce = true, name = 'FAVORITE', sails = true, hatch = false } = {}) {
  const g = new THREE.Group(), nu = 50, nv = 14, pos = [], uv = [], idx = [], wid = (u) => W * (1 - Math.abs(u) ** (u > 0 ? 2.4 : 5)) + 0.03, top = (u) => 1.25 + 0.5 * Math.abs(u) ** 3;
  for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 - 1; for (let j = 0; j <= nv; j++) { const a = (j / nv) * Math.PI, s = Math.sin(a) ** 0.7; pos.push(u * L * (1 - 0.12 * s), top(u) + (-D - top(u)) * s, wid(u) * Math.cos(a)); uv.push(u * 3, j / nv * 3); } }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); g.add(mesh(geo, std({ map: plankTexture(hull, seed), side: THREE.DoubleSide })));
  const rail = (mat, r, dy, k = 1) => { for (const m of [1, -1]) { const pts = []; for (let i = 0; i <= 40; i++) { const u = (i / 40) * 2 - 1; pts.push(new THREE.Vector3(u * L * (1 - 0.01), top(u) + dy, m * wid(u) * k)); } g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, r, 8), mat)); } };
  const cream = std({ color: '#FFF3D0' }), ink = std({ color: '#2A1A16' }), wood = std({ map: plankTexture('#C08A52', seed + 1) }), mast = std({ color: '#9A6236' }); rail(ink, 0.075, 0); rail(cream, 0.085, -0.36, 1.0); rail(ink, 0.03, -0.46, 1.0);
  const sh = new THREE.Shape(); for (let i = 0; i <= 50; i++) { const a = (i / 50) * TAU, u = Math.cos(a) * 0.97; sh[i ? 'lineTo' : 'moveTo'](u * L, Math.sign(Math.sin(a)) * wid(u) * 0.97); } const dk = mesh(new THREE.ShapeGeometry(sh), wood); dk.rotation.x = -Math.PI / 2; dk.position.y = 0.85; g.add(dk);
  const bs = cyl(0.05, 0.1, 2.6, mast, L + 0.9, 2.15, 0, 10); bs.rotation.z = -1.15; g.add(bs); const S = [];
  for (const [mx, mh] of [[-1.9, 7.2], [2.0, 6.8]]) { g.add(cyl(0.07, 0.14, mh, mast, mx, 0.85 + mh / 2, 0, 12)); if (!sails) continue; [[2.7, 3.3, 2.0], [4.75, 2.6, 1.7], [6.35, 1.9, 1.2]].forEach(([y, w, h], k) => { const yd = cyl(0.045, 0.045, w * 1.05, mast, mx, 0.85 + y + h * 0.48, 0.16, 8); yd.rotation.z = Math.PI / 2; g.add(yd); const t = part(sailTex(), w, h, 0); t.position.set(mx, 0.85 + y, 0.24 + k * 0.01); t.castShadow = true; g.add(t); S.push(t); }); }
  const line = (a, b) => { const v = new THREE.Vector3().subVectors(b, a), m = cyl(0.016, 0.016, v.length(), ink, 0, 0, 0, 5); m.position.addVectors(a, b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); g.add(m); }; const V = (x, y, z) => new THREE.Vector3(x, y, z);
  line(V(L + 1.9, 2.7, 0), V(2.0, 7.4, 0)); line(V(2.0, 7.4, 0), V(-1.9, 7.8, 0)); line(V(-1.9, 7.8, 0), V(-L, 1.8, 0)); for (const s of [-0.9, 0.9]) { line(V(-1.9 + s, 1.25, W), V(-1.9, 6.4, 0.05)); line(V(2 + s, 1.25, W), V(2, 6, 0.05)); }
  const flag = plane(0.95, 0.55, std({ map: flagTex(), side: THREE.DoubleSide }), -2.4, 8.0, 0.02); g.add(flag);
  const nm = plane(1.7, 0.34, lit(signTexture([[name, 160, 128, '#FFF3D0']], { bg: '#2A2030', border: '#F2C230', w: 1280, h: 256 }), 0.25), -2.6, 0.62, W * 0.985 + 0.06); g.add(nm);
  const load = new THREE.Group(); if (deckIce) { iceStack(load, [[5, 2], [4, 2], [2, 1]], 0.05, 0.85, 0.35, 0.62, 7); } g.add(load);
  return { g, load, flag, bob(t, a = 1) { g.position.y = (g.userData.y ?? 0) + 0.07 * a * Math.sin(t * 1.5); g.rotation.z = 0.022 * a * Math.sin(t * 1.2 + 1); flag.rotation.y = 0.35 * Math.sin(t * 5); } };
}
let _flag; const flagTex = () => { if (_flag) return _flag; const [c, g] = canvas(380, 220); for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#D7262E'; g.fillRect(0, i * 17, 380, 17); } g.fillStyle = '#2B3F7A'; g.fillRect(0, 0, 160, 119); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 15; i++) { g.beginPath(); g.arc(20 + (i % 5) * 30, 22 + Math.floor(i / 5) * 36, 7, 0, 7); g.fill(); } g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(3, 3, 374, 214); return (_flag = tex(c)); };
// ---------- plants ----------
function palmTex(seed) { const r = rng(seed), W = 640, H = 1024, [c, g] = canvas2d(W, H); g.lineJoin = g.lineCap = 'round'; const lean = 60 + r() * 60, tx = W / 2 + lean, ty = 330; const trunk = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(W / 2 - 40, H - 16); g.quadraticCurveTo(W / 2 - 70, 640, tx, ty); g.stroke(); }; trunk(76, INK); trunk(54, '#B9783E'); g.strokeStyle = '#7E4A22'; g.lineWidth = 9; for (let i = 1; i < 13; i++) { const u = i / 13, v = 1 - u, x = v * v * (W / 2 - 40) + 2 * u * v * (W / 2 - 70) + u * u * tx, y = v * v * (H - 16) + 2 * u * v * 640 + u * u * ty; g.beginPath(); g.moveTo(x - 24, y + 7); g.quadraticCurveTo(x, y - 9, x + 24, y + 7); g.stroke(); }
  for (const [ax, ay, col] of [[-1, -0.55, '#2F8F4A'], [1, -0.6, '#2F8F4A'], [-1.05, 0.25, '#3FB05A'], [0.95, 0.3, '#3FB05A'], [-0.55, -1, '#4CC468'], [0.5, -1, '#4CC468'], [-0.75, 0.75, '#2F8F4A'], [0.7, 0.8, '#2F8F4A']]) { const L = 235, ex = tx + ax * L, ey = ty + ay * L * 0.75 + 70, mx = tx + ax * L * 0.55, my = ty + ay * L * 0.75 - 90; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my - 34, ex, ey); g.quadraticCurveTo(mx, my + 62, tx, ty + 16); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(tx, ty + 6); g.quadraticCurveTo(mx, my + 14, ex, ey); g.stroke(); }
  g.lineWidth = 11; for (const [x, y] of [[-26, 36], [22, 40]]) { g.beginPath(); g.arc(tx + x, ty + y, 25, 0, 7); g.fillStyle = '#7A4A2A'; g.fill(); g.stroke(); } return toTexture(c); }
const PT = []; export function palm(parent, x, y, z, h = 4, k = 0) { PT[k] ??= palmTex(20 + k); const m = part(PT[k], h * 0.625, h, 0); m.position.set(x, y + h / 2, z); m.castShadow = true; m.scale.x = k % 2 ? -1 : 1; parent.add(m); return m; }
export function pine(parent, x, y, z, s = 1) { const g = new THREE.Group(), gr = std({ map: paintTex('#2F7A5A', 31) }), sn = std({ color: '#F6FBFF' }); g.add(cyl(0.13, 0.18, 0.7, std({ color: '#7A4A2A' }), 0, 0.35, 0, 8)); [[1.15, 1.3, 1.1], [0.9, 1.2, 1.85], [0.62, 1.1, 2.55]].forEach(([r, h, yy]) => { g.add(cyl(0.02, r, h, gr, 0, yy, 0, 9)); g.add(cyl(0.015, r * 0.62, h * 0.63, sn, 0, yy + h * 0.21, 0.03, 9)); }); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); return g; }
export function barrel(parent, x, y, z, s = 1, col = '#B07A45') { const g = new THREE.Group(), m = std({ map: plankTexture(col, 12) }), i = std({ color: '#3A3F55' }); g.add(cyl(0.3, 0.27, 0.42, m, 0, 0.61, 0, 16), cyl(0.27, 0.3, 0.02, m, 0, 0.4, 0, 16), cyl(0.3, 0.27, 0.4, m, 0, 0.21, 0, 16)); for (const yy of [0.12, 0.42, 0.7]) g.add(cyl(0.312, 0.312, 0.05, i, 0, yy, 0, 18)); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); return g; }
export function standing(parent, lines, w, h, x, y, z, o = {}) { const g = tag(lines, w, h, 0, y + h / 2, 0, o), S = new THREE.Group(), post = std({ color: '#6A4228' }); S.add(g); if (y > 0.05) for (const s of [-w * 0.36, w * 0.36]) S.add(cyl(0.05, 0.05, y + 0.1, post, s, y / 2, -0.03, 8)); S.position.set(x, 0, z); parent.add(S); S.userData.tag = g; return S; }
