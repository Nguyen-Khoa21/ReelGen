// Shared scenery helpers and the pool of foreground dressing. Both set files import from here.
import { THREE, rng, canvas, tex, shade, paint, std, mesh, lit, box, cyl, plane, paintTex, flat, brickTexture, signTexture, plankTexture, furrowTex } from './kit.js';
import { PRESETS } from './engine.js';
import { props } from './cast.js';
import { scene as SC, world as WD } from './engine.js';
import * as D from './dress.js';
const pool = {}; export const TALL = {};
// reg(kind, mesh, height): height = where the TOP of the drawing sits above its origin, used to place it by its top edge
export const reg = (k, m, tall = 1) => { m.visible = false; SC.add(m); props.push(m); TALL[k] = tall; (pool[k] ||= []).push(m); };
export const inPool = (k) => pool[k] || [];
export const rows = new Set(['linh', 'dan']);   // kinds that are a wide strip of people (placed centred, they bob a little)
// loose dressing any shot can place: fg([['linh', x, y, z, scale, turn], ...]); normally used through the fg option of shot()
export function fg(list) { const n = {}; for (const [k, x, y, z, s = 1, ry = 0] of list) { const m = (pool[k] || [])[n[k] = (n[k] ?? -1) + 1]; if (!m) { console.warn("FG POOL SHORT " + k); continue; } m.visible = true; m.position.set(x, y, z); m.scale.setScalar(s); m.rotation.y = ry; } }
reg('linh', D.backs('linh'), 2.5); reg('dan', D.backs('dan'), 2.5); for (let i = 0; i < 2; i++) { reg('drum', D.drum(0, 0, 0), 1.75); reg('rack', D.rack(0, 0), 2.2); reg('parasol', D.parasol(0, 0, 0), 3.3); reg('torch', D.torch(0, 0, 0), 2.2); }
for (let i = 0; i < 4; i++) { reg('flag', D.flag(i, 0, 0, 0, { h: 4, s: 1.6 }), 4.2); reg('guard', D.guard(i, 0, 0, 0), 3.1); { const q = D.reeds(0, 0, 0); q.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 60; m.castShadow = false; } }); reg('reeds', q, 1); } reg('lantern', D.lantern(0, 0, 0), 0); }
export const life = (t) => { D.wind(t); (pool.lantern || []).forEach((l) => { l.rotation.z = 0.07 * Math.sin(t * 1.9 + l.position.x * 2); }); D.flicker(pool.torch.map((x) => x.children[2]), t); };
Object.assign(PRESETS, {
  dusk: { ...PRESETS.day, skyTop: '#B07AC8', skyBot: '#FFD9A8', sun: '#FFB070', sunI: 2.6, hs: '#FF9EC0', hg: '#6A4A5A', hI: 0.85, fog: '#F7A07A', fogN: 30, fogF: 260, tint: '#FFDDBE', cloud: '#FFC0A0', disc: '#FFE0A0', bloom: 0.24 },
  court: { ...PRESETS.room, sun: '#FFE2B0', sunI: 2.5, hs: '#FFDFC0', hg: '#9A4A3A', hI: 1.0 },
  cage: { ...PRESETS.room, sun: '#FFD9A0', sunI: 2.3, hs: '#C9B8E0', hg: '#6A4A4A', hI: 0.8, tint: '#F4E6DA', vig: 0.32 },
  ruin: { ...PRESETS.day, skyTop: '#6C86A8', skyBot: '#D6DCD0', sun: '#E8E4D0', sunI: 1.7, hs: '#B8C8D8', hg: '#5A6A4A', hI: 0.95, fog: '#BFC9C4', fogN: 14, fogF: 120, tint: '#E4E8E4', cloud: '#C8D0D4', disc: '#F4F0E0', discK: 1.2, rays: 0, vig: 0.28, bloom: 0.12 },
});
export const cache = new Map(), once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const C = (hex, o = {}) => once('c' + hex + JSON.stringify(o), () => std({ color: hex, ...o }));
export const INK = '#141414', RED = '#B8322C', GOLD = '#F0B63A';
export const card = (cw, ch, w, h, fn, basic = true) => { const [c, g] = canvas(cw, ch); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; fn(g, cw, ch); const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 })); return m; };
export const sign = (g, lines, w, h, x, y, z, o = {}) => { const m = box(w, h, 0.06, lit(signTexture(lines, { w: 1024, h: Math.round(1024 * h / w), ...o }), 0.3), x, y, z, 0.02); g.add(m); return m; };
export const leafM = (col, i) => once('leaf' + col + i % 3, () => std({ map: paintTex(shade(col, 0.85 + (i % 3) * 0.15), 4 + i, [1, 1], { dabs: 500, size: [10, 30], var: 0.22 }) }));
export function tree(parent, x, z, s = 1, col = '#4E9A4A', seed = 1) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); const r = rng(seed); g.add(cyl(0.12, 0.2, 2.6, C('#7A5236'), 0, 1.3, 0, 10));
  for (let i = 0; i < 6; i++) { const b = mesh(new THREE.IcosahedronGeometry(0.62 + r() * 0.35, 2), leafM(col, i)); b.scale.y = 0.72; b.position.set((r() - 0.5) * 1.7, 2.7 + r() * 0.9, (r() - 0.5) * 1.3); g.add(b); } return g; }
export const hills = (g, list) => { for (const [x, z, s, col] of list) { const m = mesh(new THREE.SphereGeometry(s, 24, 12), C(col), { cast: false }); m.scale.y = 0.6; m.position.set(x, -s * 0.12, z); g.add(m); } };
export const roofM = () => once('roof', () => std({ map: furrowTex('#F0B63A', '#B87A1E', 3, [6, 1], 9) }));
// a hipped, tiled court roof with upturned gold corners
export function courtRoof(w, d, h) { const g = new THREE.Group(), a = 0.62, v = [], uv = [], q = (p) => { for (const i of [0, 1, 2, 0, 2, 3]) { v.push(...p[i]); uv.push(i === 0 || i === 3 ? 0 : 1, i < 2 ? 0 : 1); } };
  const L = [-w / 2, 0, d / 2], R = [w / 2, 0, d / 2], Lb = [-w / 2, 0, -d / 2], Rb = [w / 2, 0, -d / 2], l = [-w / 2 * a, h, 0.05], r = [w / 2 * a, h, 0.05];
  q([L, R, r, l]); q([Rb, Lb, l, r]); q([R, Rb, r, r]); q([Lb, L, l, l]); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.computeVertexNormals(); const m = mesh(geo, once('roofD', () => { const s = roofM().clone(); s.side = THREE.DoubleSide; return s; })); g.add(m);
  g.add(box(w * a + 0.2, 0.18, 0.2, C('#D7262E'), 0, h + 0.06, 0.05), box(w + 0.1, 0.12, d + 0.1, C(RED), 0, -0.05, 0)); for (const s of [-1, 1]) { const k = mesh(new THREE.ConeGeometry(0.12, 0.6, 8), C(GOLD)); k.position.set(s * (w / 2 + 0.05), 0.16, d / 2); k.rotation.z = -s * 0.9; g.add(k); const b = mesh(new THREE.SphereGeometry(0.16, 12, 10), C(GOLD)); b.position.set(s * w * a / 2, h + 0.24, 0.05); g.add(b); } return g; }
// a strip of watching stickmen that runs round the top of the wall
export { THREE, rng, canvas, tex, shade, paint, std, mesh, lit, box, cyl, plane, paintTex, flat, brickTexture, signTexture, plankTexture, furrowTex, D, PRESETS };
