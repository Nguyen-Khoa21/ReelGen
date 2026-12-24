// The brick sewer from The Great Stink: a round tunnel with a walkway on the right. Returns what sewer() returns.
import { THREE, rng, canvas, tex, shade, paint, std, mesh, lit, box, cyl, plane, paintTex, brickTexture } from './kit.js';
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
const C = (hex, o = {}) => once('c' + hex + JSON.stringify(o), () => std({ color: hex, ...o }));
function flags(col, seed, rep) {
  const r = rng(seed), [c, g] = canvas(1024, 512); paint(g, 1024, 512, col, r, { dabs: 300, size: [8, 40], var: 0.08 });
  g.strokeStyle = shade(col, 0.62); g.lineWidth = 7;
  for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(0, i * 256 + 3); g.lineTo(1024, i * 256 + 3); g.stroke(); for (let k = 0; k < 4; k++) { const x = k * 256 + i * 128 + 20; g.beginPath(); g.moveTo(x, i * 256); g.lineTo(x, i * 256 + 256); g.stroke(); } }
  return tex(c, rep);
}
const TILE = [3.0, 1.9];
export function sewer(parent, { R = 4, cy = 0, z0 = 0, len = 40, step = -0.4, level = -1.1, ledgeX = 0.4, col = '#C4653A', back = 0.35, block = false, dry = false, lamps = [-6, -14, -23], lampI = 26, water = '#6F8A3A', endGlow = '#FFC56A' }) {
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

