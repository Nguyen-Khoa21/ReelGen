// Shared painted-world helpers for every set module. Read-only for set builders.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };

export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
export function tex(c, rep = [1, 1]) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}
export const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

// Brush-painted noise: base colour broken up by soft lighter/darker dabs.
export function paint(g, w, h, base, r, { dabs = 260, size = [8, 40], var: v = 0.12 } = {}) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < dabs; i++) {
    const k = 1 + (r() - 0.5) * 2 * v;
    g.fillStyle = shade(base, k); g.globalAlpha = 0.35 + r() * 0.35;
    const s = size[0] + r() * (size[1] - size[0]);
    g.beginPath(); g.ellipse(r() * w, r() * h, s, s * (0.35 + r() * 0.5), r() * 3.14, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}

export function plankTexture(color, seed) {
  const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, color, r, { dabs: 300 });
  g.strokeStyle = shade(color, 0.6); g.lineWidth = 5;
  for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y + (r() - 0.5) * 3); g.lineTo(512, y + (r() - 0.5) * 3); g.stroke(); }
  g.lineWidth = 2; g.strokeStyle = shade(color, 0.78);
  for (let i = 0; i < 40; i++) { const y = Math.floor(r() * 8) * 64 + 10 + r() * 44, x = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + r() * 80, y + (r() - 0.5) * 4); g.stroke(); }
  return tex(c);
}
export function corrugated(color, seed) {
  const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, color, r, { dabs: 200, var: 0.08 });
  for (let x = 0; x < 512; x += 32) {
    const grd = g.createLinearGradient(x, 0, x + 32, 0);
    grd.addColorStop(0, 'rgba(0,0,0,0.22)'); grd.addColorStop(0.5, 'rgba(255,255,255,0.18)'); grd.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = grd; g.fillRect(x, 0, 32, 512);
  }
  g.fillStyle = 'rgba(80,30,20,0.25)';
  if (color !== '#F4F1EA') for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 20, 3 + r() * 8, 0, 0, 7); g.fill(); }
  return tex(c, [3, 1]);
}
// A sign / label texture with chunky painted lettering.
export function signTexture(lines, { w = 1024, h = 256, bg = '#F3E2B8', fg = '#7A2A1E', border = '#3A2216', font = 'Segoe UI Black' } = {}) {
  const [c, g] = canvas(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = h * 0.06; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([txt, size, y, col]) => {
    g.font = `900 ${size}px "${font}", "Arial Black", sans-serif`;
    const fit = Math.min(1, (w - h * 0.32) / g.measureText(txt).width);   // shrink to sit inside the border
    if (fit < 1) g.font = `900 ${Math.floor(size * fit)}px "${font}", "Arial Black", sans-serif`;
    g.fillStyle = col || fg; g.fillText(txt, w / 2, y);
  });
  return tex(c);
}

export const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
export function mesh(geo, mat, { cast = true, recv = true } = {}) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; }

export const lit = (map, k = 0.3, o = {}) => std({ map, emissiveMap: map, emissive: '#FFFFFF', emissiveIntensity: k, ...o });   // self-lit print (inserts, signs)
export const box = (w, h, d, mat, x, y, z, r = 0.03, o) => { const m = mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)) : new THREE.BoxGeometry(w, h, d), mat, o); m.position.set(x, y, z); return m; };
export const cyl = (r0, r1, h, mat, x, y, z, seg = 20, o) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, o); m.position.set(x, y, z); return m; };
export const plane = (w, h, mat, x, y, z, o = { cast: false }) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, o); m.position.set(x, y, z); return m; };
export function paintTex(color, seed, rep = [1, 1], opt = {}) { const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, color, r, { dabs: 420, size: [6, 34], var: 0.1, ...opt }); return tex(c, rep); }
export function furrowTex(soil, dark, seed, rep, n = 8) {      // ploughed rows running along u
  const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, soil, r, { dabs: 420, size: [5, 24], var: 0.13 });
  const H = 512 / n;
  for (let i = 0; i < n; i++) { const y = i * H + H * 0.5; g.fillStyle = dark; g.globalAlpha = 0.62; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 512 * Math.PI * 4 + i) * 3); for (let x = 512; x >= 0; x -= 32) g.lineTo(x, y + H * 0.36 + Math.sin(x / 512 * Math.PI * 4 + i * 2) * 3); g.fill(); }
  g.globalAlpha = 1; return tex(c, rep);
}
export const flat = (w, d, map, x, y, z, rot = 0) => { const m = mesh(new THREE.PlaneGeometry(w, d), std({ map, roughness: 1 }), { cast: false }); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, y, z); return m; };

export const scatter = (n, x0, x1, z0, z1, s0, s1, seed, skip = () => false) => { const r = rng(seed), out = []; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), s = s0 + r() * (s1 - s0); if (!skip(x, z)) out.push([x, z, s]); } return out; };
// London stock brick: running-bond courses, painted. rep = texture repeats (one tile = 8 bricks x 16 courses ~ 1.9 x 1.2 m)
export function brickTexture(color = '#B5603C', seed = 1, rep = [1, 1], mortar = '#D9C3A0') {
  const r = rng(seed), [c, g] = canvas(1024, 1024); g.fillStyle = mortar; g.fillRect(0, 0, 1024, 1024);
  for (let row = 0; row < 16; row++) for (let i = -1; i < 9; i++) {
    const x = i * 128 + (row % 2) * 64, k = 0.82 + r() * 0.36; g.fillStyle = shade(color, k); g.fillRect(x + 4, row * 64 + 4, 120, 56);
    g.fillStyle = shade(color, k * 1.12); g.globalAlpha = 0.5; g.fillRect(x + 8, row * 64 + 8, 60 + r() * 40, 10 + r() * 12); g.globalAlpha = 1; }
  // row offset wraps: the last half-brick repeats the first
  return tex(c, rep);
}
