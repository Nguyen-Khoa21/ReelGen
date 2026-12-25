// Drawing helpers shared by the birds: canvas art in metres (y up), ribbons that bend every frame, tint list.
import * as THREE from 'three';
import { INK, canvas2d, toTexture } from './puppets.js';
export { THREE, INK };
export const ALL = [], TAU = Math.PI * 2, R = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const tintBirds = (hex, gain = 1) => ALL.forEach((m) => m.color.set(hex).multiplyScalar(gain));
export const shade = (h, k) => '#' + new THREE.Color(h).multiplyScalar(k).getHexString();
export const rng = (s) => () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const memo = new Map(); export const once = (k, f) => { if (!memo.has(k)) memo.set(k, f()); return memo.get(k); };
// a canvas w x h metres with its origin at (ox, oy) from the left / bottom edge
export function art(w, h, ox, oy, k, fn) { const [c, g] = canvas2d(Math.round(w * k), Math.round(h * k)); g.setTransform(k, 0, 0, -k, ox * k, c.height - oy * k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; fn(g); return { t: toTexture(c), w, h, ox, oy, c }; }
export function card(a, z = 0) { const m = new THREE.MeshBasicMaterial({ map: a.t, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide }), geo = new THREE.PlaneGeometry(a.w, a.h); geo.translate(a.w / 2 - a.ox, a.h / 2 - a.oy, 0); const q = new THREE.Mesh(geo, m); q.position.z = z; q.castShadow = true; ALL.push(m); return q; }
export const swap = (m, a) => { if (m.material.map !== a.t) { m.material.map = a.t; m.material.needsUpdate = true; } };
export const path = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? (q.length === 2 ? g.lineTo(...q) : q.length === 4 ? g.quadraticCurveTo(...q) : g.bezierCurveTo(...q)) : g.moveTo(...q))); };
export const el = (g, x, y, a, b = a, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); };
export const fs = (g, col, lw = 0, ink = INK) => { if (col) { g.fillStyle = col; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.stroke(); g.strokeStyle = INK; } };
// a flat ribbon along points [x, y, width]; ink edge underneath; colours c0 -> c1 along it
export function ribbon(n, ink = 0.022, c0 = '#5A4438', c1 = c0) {
  const G = new THREE.Group(), geos = [], mk = (col, z) => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 6), 3)); const ix = []; for (let i = 0; i < n; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); geo.setIndex(ix);
    let m; if (col) { const cs = [], A = new THREE.Color(c0), B = new THREE.Color(c1), q = new THREE.Color(); for (let i = 0; i <= n; i++) { q.copy(A).lerp(B, clamp((i / n - 0.3) / 0.4)); cs.push(q.r, q.g, q.b, q.r, q.g, q.b); } geo.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3)); m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); ALL.push(m); } else m = new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide });
    const q = new THREE.Mesh(geo, m); q.position.z = z; q.castShadow = true; q.frustumCulled = false; G.add(q); geos.push(geo); }; mk(0, 0); mk(1, 0.0025);
  return { g: G, set(P) { geos.forEach((geo, k) => { const a = geo.attributes.position; for (let i = 0; i <= n; i++) { const p = P[i], q0 = P[Math.max(0, i - 1)], q1 = P[Math.min(n, i + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], L = Math.hypot(dx, dy) || 1, w = p[2] / 2 + (k ? 0 : ink), ex = !k && (i === 0 ? -ink : i === n ? ink : 0) || 0; const cx = p[0] + dx / L * ex, cy = p[1] + dy / L * ex; a.setXYZ(i * 2, cx - dy / L * w, cy + dx / L * w, 0); a.setXYZ(i * 2 + 1, cx + dy / L * w, cy - dx / L * w, 0); } a.needsUpdate = true; }); } };
}
export const bez = (p0, p1, p2, p3, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]; };
// eye in ink-stick style. e = expression; s = radius; look = pupil offset
export function eye(g, x, y, s, e, { iris = '#F08A24', lid = '#6A7C8E', look = [0, 0], k = 1 } = {}) {
  if (e === 'happy') { path(g, [[x - s, y - s * 0.3], [x, y + s * 1.25, x + s, y - s * 0.3]]); fs(g, null, s * 0.5); return; }
  if (e === 'blink') { path(g, [[x - s, y], [x, y - s * 0.6, x + s, y]]); fs(g, null, s * 0.45); return; }
  const r = e === 'awe' ? s * 1.22 : s; el(g, x, y, r); fs(g, '#FFFFFF', s * 0.32); el(g, x + look[0] * s, y + look[1] * s, r * 0.66); fs(g, iris); el(g, x + look[0] * s * 1.15, y + look[1] * s * 1.15, r * (e === 'awe' ? 0.26 : 0.4)); fs(g, INK); el(g, x + look[0] * s - s * 0.2, y + s * 0.3 + look[1] * s, s * 0.16); fs(g, '#FFFFFF');
  if (e === 'smug' || e === 'angry' || e === 'sad') { const d = e === 'smug' ? [0.12, 0.12] : e === 'angry' ? (k > 0 ? [0.75, -0.1] : [-0.1, 0.75]) : (k > 0 ? [0.2, 0.75] : [0.75, 0.2]); g.save(); el(g, x, y, r * 1.02); g.clip(); path(g, [[x - r * 1.4, y + r * d[0]], [x + r * 1.4, y + r * d[1]], [x + r * 1.4, y + r * 2], [x - r * 1.4, y + r * 2]]); fs(g, lid); g.restore(); path(g, [[x - r * 1.18, y + r * d[0]], [x + r * 1.18, y + r * d[1]]]); fs(g, null, s * 0.42); }
}
