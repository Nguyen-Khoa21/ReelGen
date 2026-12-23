// Diagram sets: the back court (S7a), the cross-section of London (S7b, S7c), the two booths (S7d) and the 1866 map (S8a).
import { THREE, rng, canvas, tex, shade, paint, plankTexture, signTexture, std, mesh, lit, box, cyl, plane, paintTex, flat, brickTexture } from './kit.js';
import { part, canvas2d, toTexture, INK, blob } from './puppets.js';

const clamp = (x) => Math.min(1, Math.max(0, x)), lerp = THREE.MathUtils.lerp;
const cut = (t, w, h, x = 0, y = 0, z = 0, k = 0.9) => { const m = part(t, w, h, z); m.material.color.setScalar(k); m.castShadow = false; m.position.set(x, y, z); return m; };

// ---------- cholera germ: a comma-shaped bug with a whip tail and a nasty grin ----------
let _germ; export function germTexture() {
  if (_germ) return _germ; const [c, g] = canvas2d(384, 384); g.lineCap = 'round';
  const tail = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(276, 262); g.bezierCurveTo(330, 260, 300, 340, 350, 330); g.bezierCurveTo(372, 322, 360, 296, 344, 290); g.stroke(); }; tail(34, INK); tail(14, '#6FA82A');
  g.strokeStyle = INK; g.lineWidth = 15; for (const [a, b, d, e] of [[92, 88, 62, 54], [150, 60, 142, 22], [214, 66, 234, 32], [48, 160, 12, 150], [62, 226, 26, 246]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(d, e); g.stroke(); }
  g.beginPath(); g.moveTo(60, 200); g.bezierCurveTo(20, 90, 130, 30, 220, 66); g.bezierCurveTo(310, 100, 320, 200, 300, 280); g.bezierCurveTo(286, 330, 230, 330, 214, 290); g.bezierCurveTo(196, 250, 80, 280, 60, 200); g.closePath(); g.fillStyle = '#8CCB36'; g.fill(); g.lineWidth = 17; g.stroke();
  g.fillStyle = '#5E9A1E'; for (const [x, y, r] of [[262, 160, 17], [270, 226, 12], [230, 108, 11]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (const x of [112, 188]) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, 140, 29, 0, 7); g.fill(); g.lineWidth = 9; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x + 5, 146, 12, 0, 7); g.fill(); }
  g.lineWidth = 14; g.beginPath(); g.moveTo(76, 100); g.lineTo(136, 118); g.moveTo(224, 100); g.lineTo(166, 118); g.stroke();
  g.fillStyle = '#FFFFFF'; g.lineWidth = 10; g.beginPath(); g.moveTo(98, 194); g.quadraticCurveTo(150, 212, 204, 190); g.quadraticCurveTo(154, 262, 98, 194); g.closePath(); g.fill(); g.stroke();
  _germ = toTexture(c); return _germ;
}
export const germ = (s, x = 0, y = 0, z = 0) => cut(germTexture(), s, s, x, y, z, 0.92);
export const wriggle = (m, t, i, x, y, s = 1) => { m.position.x = x + 0.12 * m.geometry.parameters.width * Math.sin(t * 7 + i * 2.1); m.position.y = y + 0.16 * m.geometry.parameters.width * Math.sin(t * 9 + i * 1.3); m.rotation.z = 0.35 * Math.sin(t * 8 + i * 1.7); m.scale.set(s * (1 + 0.09 * Math.sin(t * 13 + i)), s * (1 - 0.09 * Math.sin(t * 13 + i)), 1); };
let _arrow; const arrowT = () => { if (_arrow) return _arrow; const [c, g] = canvas2d(384, 256); g.beginPath(); g.moveTo(24, 88); g.lineTo(204, 88); g.lineTo(204, 24); g.lineTo(360, 128); g.lineTo(204, 232); g.lineTo(204, 168); g.lineTo(24, 168); g.closePath(); g.fillStyle = '#FFD24A'; g.fill(); g.lineWidth = 22; g.strokeStyle = INK; g.stroke(); return (_arrow = toTexture(c)); };
const arrow = (s, x, y, z, rot = 0) => { const m = cut(arrowT(), s, s * 2 / 3, x, y, z, 0.95); m.rotation.z = rot; return m; };
const tag = (lines, w, h, x, y, z, o = {}) => { const G = new THREE.Group(); G.add(box(w + 0.08, h + 0.08, 0.06, std({ color: '#2A1A12' }), 0, 0, -0.02, 0.02), plane(w, h, lit(signTexture(lines, { w: 1024, h: Math.round(1024 * h / w), bg: '#EBD7A6', ...o }), 0.1), 0, 0, 0.025)); G.position.set(x, y, z); return G; };

// ---------- shared street furniture ----------
function windowTex(on = '#2B3F7A') { const [c, g] = canvas2d(256, 384); g.fillStyle = '#F4EAD6'; g.fillRect(0, 0, 256, 384); g.fillStyle = on; g.fillRect(26, 26, 204, 332); g.fillStyle = '#8FB8E8'; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(26, 200); g.lineTo(150, 26); g.lineTo(210, 26); g.lineTo(26, 290); g.fill(); g.globalAlpha = 1; g.fillStyle = '#F4EAD6'; g.fillRect(118, 26, 20, 332); g.fillRect(26, 182, 204, 20); return toTexture(c); }
function makeTown() {
  const win = std({ map: windowTex(), roughness: 0.6 }), stone = std({ map: paintTex('#F1E4C6', 71) }), slate = std({ map: paintTex('#4E5A7E', 72, [2, 1]) }), pot = std({ color: '#D9653A' });
  const bricks = ['#B5603C', '#C98A4A', '#A84A3A', '#C9764E'].map((c, i) => std({ map: brickTexture(c, 80 + i, [0.8, 1.4]) })), doors = ['#1F7F8C', '#D7262E', '#3FA06A', '#2F6FC8'].map((c) => std({ color: c, roughness: 0.6 }));
  return (x, z, i, { W = 1.5, H = 2.3, D = 1.4, rotY = 0 } = {}) => {          // one terraced house, front at local +z
    const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = rotY; const f = D / 2;
    G.add(box(W, H, D, bricks[i % 4], 0, H / 2, 0, 0.02), box(W + 0.05, 0.1, D + 0.1, stone, 0, H, 0, 0.02), box(W + 0.03, 0.07, 0.08, stone, 0, H * 0.52, f, 0.01));
    const r = mesh(new THREE.CylinderGeometry(0.02, W * 0.56, 0.62, 4, 1), slate); r.rotation.y = Math.PI / 4; r.scale.set(1.24, 1, 1.18); r.position.set(0, H + 0.36, 0); G.add(r);
    G.add(box(0.28, 0.62, 0.28, bricks[(i + 1) % 4], W * 0.3, H + 0.45, 0.1, 0.01)); for (const s of [-0.07, 0.07]) G.add(cyl(0.045, 0.055, 0.18, pot, W * 0.3 + s, H + 0.84, 0.1, 10));
    for (const wx of [-0.38, 0.38]) G.add(plane(0.4, 0.62, win, wx * W / 1.5, H * 0.76, f + 0.012));
    G.add(plane(0.4, 0.62, win, 0.38 * W / 1.5, H * 0.3, f + 0.012), box(0.48, 0.98, 0.05, stone, -0.36 * W / 1.5, 0.49, f, 0.01), box(0.36, 0.88, 0.05, doors[i % 4], -0.36 * W / 1.5, 0.44, f + 0.03, 0.02));
    return G;
  };
}
function pump(col = '#2F6FC8') {                                               // iron street pump, spout to +x
  const G = new THREE.Group(), m = std({ color: col, roughness: 0.5 }), d = std({ color: shade(col, 0.6), roughness: 0.5 }), gold = std({ color: '#F2C230', roughness: 0.4 });
  G.add(cyl(0.17, 0.2, 0.12, d, 0, 0.06, 0), cyl(0.1, 0.12, 0.95, m, 0, 0.55, 0), cyl(0.14, 0.14, 0.07, gold, 0, 1.0, 0), cyl(0.03, 0.14, 0.2, m, 0, 1.13, 0)); const b = mesh(new THREE.SphereGeometry(0.055, 14, 10), gold); b.position.set(0, 1.25, 0); G.add(b);
  const sp = cyl(0.045, 0.045, 0.26, m, 0.17, 0.78, 0.02, 12); sp.rotation.z = Math.PI / 2; G.add(sp, cyl(0.045, 0.045, 0.1, m, 0.28, 0.74, 0.02, 12));
  const h = new THREE.Group(); h.position.set(-0.08, 0.92, 0.02); const bar = box(0.05, 0.62, 0.05, d, 0, -0.26, 0, 0.02); h.add(bar); h.rotation.z = -0.5; G.add(h); G.userData.handle = h; return G;
}
function cobbles(color, seed, rep) { const r = rng(seed), [c, g] = canvas(512, 512); g.fillStyle = shade(color, 0.72); g.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { g.fillStyle = shade(color, 0.86 + r() * 0.3); g.beginPath(); g.roundRect(x * 64 + (y % 2) * 32 + 4, y * 64 + 4, 56, 56, 16); g.fill(); } return tex(c, rep); }

// ---------- S7a: a back court with a brick wall, washing line and pump ----------
export function buildCourt(scene) {
  const G = new THREE.Group(); scene.add(G); const O = { g: G }, r = rng(700);
  G.add(flat(14, 10, cobbles('#A08A78', 701, [9, 7]), 0, 0, -1)); const wall = plane(12, 6, std({ map: brickTexture('#A84A3A', 702, [5, 4]) }), 0, 3, -2.2); G.add(wall);
  G.add(box(12, 0.22, 0.2, std({ map: paintTex('#E8D8B4', 703, [6, 1]) }), 0, 0.11, -2.12, 0.02)); const win = std({ map: windowTex('#24366A'), roughness: 0.6 }), sill = std({ color: '#F1E4C6' });
  for (const x of [-1.0, 0.95]) G.add(plane(0.62, 0.95, win, x, 1.9, -2.18), box(0.78, 0.08, 0.16, sill, x, 1.38, -2.1, 0.01));
  G.add(box(0.72, 1.35, 0.06, std({ map: plankTexture('#1F7F8C', 704) }), 0.0, 0.67, -2.17, 0.02));
  const line = box(6, 0.015, 0.015, std({ color: '#F4EAD6' }), 0, 1.62, -1.4, 0); G.add(line); const cl = ['#F2C230', '#FBF8F1', '#D7262E', '#6E8FD0', '#FBF8F1']; O.cloth = cl.map((c, i) => { const m = plane(0.3, 0.38, std({ map: paintTex(c, 710 + i), side: THREE.DoubleSide }), -1.05 + i * 0.5, 1.6, -1.39, { cast: true }); m.geometry.translate(0, -0.19, 0); G.add(m); return m; });
  const p = pump('#2F6FC8'); p.position.set(-0.78, 0, -0.9); G.add(p); for (let i = 0; i < 3; i++) G.add(cyl(0.22, 0.19, 0.5, std({ map: plankTexture('#8A5630', 720 + i) }), 0.9 + i * 0.36, 0.25, -1.3 - (i % 2) * 0.3, 16));
  O.loose = [0, 1, 2, 3].map(() => { const m = germ(0.15, 0, 0, 0); G.add(m); return m; });
  O.animate = (t) => O.cloth.forEach((m, i) => { m.rotation.x = 0.12 * Math.sin(t * 2 + i); });
  return O;
}

// ---------- S7b + S7c: cross-section of London ----------
export const SEC = { x0: -5, x1: 13, y1: -8, rl: -0.9, rr: 0.75, surf: -0.42, bed: -1.0, tTop: -1.25, tBot: -1.98, tx0: -2.12, tx1: 8.9, drain: -1.85, taps: [1.12, 4.1, 6.5], sea: -2.15 };
export function buildSection(scene) {
  const G = new THREE.Group(); scene.add(G); const O = { g: G }, K = SEC, town = makeTown(), LW = K.x1 - K.x0, r = rng(730);
  // painted earth, strata running the whole way
  const PX = 226, [c, g] = canvas(Math.round(LW * PX), 1808), cw = c.width; const top = [[0, '#7A4A2A'], [0.6, '#A8683A'], [2.25, '#C98F52'], [3.6, '#A5623E'], [5.2, '#7E4A44']];
  top.forEach(([y, col], k) => { const [tc, tg] = canvas(1024, 512); paint(tg, 1024, 512, col, rng(731 + k), { dabs: 420, size: [8, 40], var: 0.13 }); g.save(); g.beginPath(); g.moveTo(0, 1808); for (let x = 0; x <= cw; x += 24) g.lineTo(x, y * PX + (k ? 26 * Math.sin(x / 210 + k * 2) + 12 * Math.sin(x / 71 + k) : 0)); g.lineTo(cw, 1808); g.closePath(); g.clip(); g.fillStyle = g.createPattern(tc, 'repeat'); g.fillRect(0, 0, cw, 1808); g.restore();
    if (k) { g.strokeStyle = shade(col, 0.55); g.lineWidth = 9; g.beginPath(); for (let x = 0; x <= cw; x += 24) g.lineTo(x, y * PX + 26 * Math.sin(x / 210 + k * 2) + 12 * Math.sin(x / 71 + k)); g.stroke(); } });
  for (let i = 0; i < 230; i++) { const x = r() * cw, y = 60 + r() * 1700, col = ['#E8D2A4', '#8A90A0', '#D9A877', '#6B4A3A'][i % 4]; g.fillStyle = col; g.strokeStyle = '#3A2216'; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, 9 + r() * 22, 7 + r() * 13, r() * 3, 0, 7); g.fill(); g.stroke(); }
  g.lineCap = 'round'; for (let i = 0; i < 15; i++) { const x = 120 + i * 270 + r() * 90, y = (2.75 + r() * 2.6) * PX; g.save(); g.translate(x, y); g.rotate(r() * 6);            // buried bones and clay pipes
    for (const [w, col] of [[30, '#3A2216'], [17, '#FBF3DC']]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(-46, 0); g.lineTo(46, 0); g.stroke(); for (const s of [-1, 1]) for (const q of [-1, 1]) { g.beginPath(); g.arc(s * 52, q * 12, w * 0.62, 0, 7); g.fill(); } } g.restore(); }
  for (let i = 0; i < 12; i++) { const x = (0.75 + i * 1.55) * PX, y = (3.95 + (i % 2) * 0.5) * PX; g.save(); g.translate(x, y); g.rotate([0.5, -0.25, 0.2][i % 3]); g.lineWidth = 13; g.strokeStyle = '#3A2216'; g.lineJoin = 'round';   // Roman pots, skulls and ammonites
    if (i % 3 === 0) { g.lineWidth = 34; for (const s of [-1, 1]) { g.strokeStyle = '#3A2216'; g.lineWidth = 34; g.beginPath(); g.moveTo(s * 24, -92); g.quadraticCurveTo(s * 88, -96, s * 58, -28); g.stroke(); g.strokeStyle = '#E07B45'; g.lineWidth = 14; g.stroke(); } g.lineWidth = 13; g.strokeStyle = '#3A2216'; g.fillStyle = '#E07B45'; g.beginPath(); g.moveTo(-30, -110); g.lineTo(30, -110); g.lineTo(24, -60); g.bezierCurveTo(96, -20, 70, 70, 16, 118); g.lineTo(-16, 118); g.bezierCurveTo(-70, 70, -96, -20, -24, -60); g.closePath(); g.fill(); g.stroke(); g.strokeStyle = '#FBF3DC'; g.lineWidth = 11; g.beginPath(); g.moveTo(-62, 0); g.lineTo(62, 0); g.stroke(); }
    else if (i % 3 === 1) { g.fillStyle = '#E2CFA2'; g.beginPath(); g.moveTo(-46, 40); g.bezierCurveTo(-110, 10, -86, -90, 0, -90); g.bezierCurveTo(86, -90, 110, 10, 46, 40); g.lineTo(42, 84); g.lineTo(-42, 84); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3A2216'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 34, -14, 21, 25, 0, 0, 7); g.fill(); } g.beginPath(); g.moveTo(0, 16); g.lineTo(-11, 36); g.lineTo(11, 36); g.fill(); g.lineWidth = 8; for (const s of [-16, 0, 16]) { g.beginPath(); g.moveTo(s, 58); g.lineTo(s, 82); g.stroke(); } }
    else { g.fillStyle = '#A9B4C8'; g.beginPath(); g.arc(0, 0, 82, 0, 7); g.fill(); g.stroke(); g.beginPath(); for (let a = 0; a < 17; a += 0.2) { const q = 76 - a * 4.2; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); } g.restore(); }
  const soilT = tex(c); soilT.anisotropy = 16; const world = soilT.clone(); world.repeat.set(1 / LW, 1 / -K.y1); world.offset.set(-K.x0 / LW, 1); world.needsUpdate = true;
  const S = new THREE.Shape(); [[K.x0, 0], [K.rl, 0], [K.rl, K.bed], [K.rr, K.bed], [K.rr, 0], [K.tx1, 0], [K.tx1, K.tTop], [K.tx0, K.tTop], [K.tx0, K.tBot], [K.tx1, K.tBot], [K.tx1, -3.7], [K.x1, -3.7], [K.x1, K.y1], [K.x0, K.y1]].forEach(([x, y], i) => (i ? S.lineTo(x, y) : S.moveTo(x, y)));
  const soil = mesh(new THREE.ExtrudeGeometry(S, { depth: 1.2, bevelEnabled: false }), [lit(world, 0.18), std({ color: '#5A3420' })]); soil.position.z = -1.2; G.add(soil);
  // earth still filling the tunnel, dug out slice by slice
  const n = 44, sw = (K.tx1 - K.tx0) / n; O.plug = []; for (let i = 0; i < n; i++) { const x = K.tx0 + (i + 0.5) * sw, geo = new THREE.PlaneGeometry(sw, K.tTop - K.tBot), uv = geo.attributes.uv, ps = geo.attributes.position; const yc = (K.tTop + K.tBot) / 2; for (let j = 0; j < 4; j++) uv.setXY(j, (ps.getX(j) + x - K.x0) / LW, 1 + (ps.getY(j) + yc) / -K.y1); const m = mesh(geo, lit(soilT, 0.18), { cast: false }); m.position.set(x, yc, 0); G.add(m); O.plug.push(m); }
  const bt = brickTexture('#B5472F', 740, [6.5, 0.45]); G.add(plane(K.tx1 - K.tx0, K.tTop - K.tBot, std({ map: bt, emissiveMap: bt, emissive: '#FFFFFF', emissiveIntensity: 0.12, color: '#C8A8A0' }), (K.tx0 + K.tx1) / 2, (K.tTop + K.tBot) / 2, -0.62));
  const bn = 26, bw = (K.tx1 - K.tx0) / bn, lin = lit(brickTexture('#D9653A', 741, [0.3, 0.14]), 0.25); O.lining = []; for (let i = 0; i < bn; i++) { const x = K.tx0 + (i + 0.5) * bw; for (const y of [K.tTop + 0.05, K.tBot - 0.05]) { const m = box(bw - 0.012, 0.17, 0.5, lin, x, y, -0.17, 0.015); m.userData.x = x; G.add(m); O.lining.push(m); } }
  // --- water: a clean strip with a murky one over it, both scrolling
  const waterT = (dirty) => { const q = rng(dirty ? 751 : 752), [wc, wg] = canvas(512, 128); paint(wg, 512, 128, dirty ? '#7C7430' : '#4FB4E6', q, { dabs: 90, size: [6, 22], var: 0.1 }); if (dirty) { wg.lineWidth = 5; wg.strokeStyle = '#3A3212'; for (let i = 0; i < 16; i++) { wg.fillStyle = ['#5A4218', '#9CA83A', '#6B4A22'][i % 3]; blob(wg, 20 + i * 31, 24 + q() * 80, 12 + q() * 12, 9 + q() * 8, { seed: i, amp: 0.06 }); wg.fill(); wg.stroke(); } } else { wg.strokeStyle = '#D8F4FF'; wg.lineWidth = 9; wg.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 20 + q() * 440, y = 18 + q() * 92; wg.beginPath(); wg.moveTo(x, y); wg.quadraticCurveTo(x + 22, y - 11, x + 46, y); wg.stroke(); } } return tex(wc); };
  const T0 = waterT(false), T1 = waterT(true), flows = [];
  const flow = (w, h, x, y, z, rot = 0, v = 1.2, per = 0.9) => { const mk = (T, dz, o) => { const tt = T.clone(); tt.repeat.set(w / (per * 1.0), Math.max(0.35, h / (per / 4))); tt.needsUpdate = true; const m = plane(w, h, new THREE.MeshBasicMaterial({ map: tt, color: '#E4E4E4', ...o }), x, y, z + dz); m.rotation.z = rot; m.receiveShadow = false; G.add(m); return m; };
    const a = mk(T0, 0, {}), b = mk(T1, 0.02, { transparent: true }); const F = { a, b, w, set(t, dirt, vis = true) { a.visible = vis && dirt < 0.99; b.visible = vis && dirt > 0.01; b.material.opacity = dirt; a.material.map.offset.x = b.material.map.offset.x = -t * v / per; } }; flows.push(F); return F; };
  const pipe = (w, h, x, y, col, z = 0.02) => G.add(box(w, h, 0.26, std({ map: col === 'brick' ? brickTexture('#C9553A', 760, [w * 0.55, h * 0.8]) : paintTex(col, 761), roughness: 0.6 }), x, y, z, 0.03)), iron = '#33507E', joint = (x, y, v) => G.add(box(v ? 0.42 : 0.1, v ? 0.1 : 0.42, 0.32, std({ color: '#22365C', roughness: 0.5 }), x, y, 0.02, 0.02));
  // sewage drain from the privy, sideways into the river
  pipe(0.42, 0.55, K.drain, -0.24, 'brick'); pipe(0.98, 0.4, -1.36, -0.32, 'brick', 0.015); O.drainV = flow(0.36, 0.24, K.drain, -0.16, 0.155, -Math.PI / 2); O.drainH = flow(0.86, 0.24, -1.48, -0.34, 0.157); O.drainEnd = flow(0.18, 0.24, -0.96, -0.34, 0.157);
  // pouring lip
  O.lip = flow(0.26, 0.2, -0.79, -0.42, 0.16, -Math.PI / 2, 1.6);
  O.shaft = new THREE.Group(); G.add(O.shaft); const sh = box(0.42, 0.8, 0.22, std({ map: brickTexture('#C9553A', 762, [0.23, 0.6]) }), K.drain, -0.88, 0.0, 0.03); O.shaft.add(sh); O.drop = flow(0.92, 0.24, K.drain, -0.9, 0.156, -Math.PI / 2, 2.0);
  O.gate = new THREE.Group(); O.gate.add(box(0.1, 0.5, 0.3, std({ color: '#D7262E', roughness: 0.5 }), 0, 0, 0, 0.02), box(0.24, 0.09, 0.32, std({ color: '#8E1A20', roughness: 0.5 }), 0, 0.27, 0, 0.02)); G.add(O.gate);
  // river front face, surface running back between the houses
  O.river = flow(K.rr - K.rl, K.surf - K.bed, (K.rl + K.rr) / 2, (K.surf + K.bed) / 2, -0.06, 0, 0.5, 1.6);
  const surf = (T, y, o) => { const tt = T.clone(); tt.repeat.set(1.2, 9); tt.needsUpdate = true; const m = flat(K.rr - K.rl, 20, tt, (K.rl + K.rr) / 2, y, -10.07); Object.assign(m.material, { roughness: 0.5, ...o }); G.add(m); return m; }; O.s0 = surf(T0, K.surf, {}); O.s1 = surf(T1, K.surf + 0.02, { transparent: true });
  const gran = std({ map: brickTexture('#A9A2A8', 763, [4, 0.35], '#6E6A78') }); for (const [x, s] of [[K.rl, -1], [K.rr, 1]]) G.add(box(0.16, 0.1, 20, std({ map: paintTex('#E3DCCB', 764, [1, 8]) }), x + s * 0.08, 0.045, -10, 0.02), box(0.05, 1.0, 20, gran, x + s * 0.02, -0.5, -10.02, 0));
  // drinking-water main and its taps
  const mainX1 = K.taps[2] + 0.12; pipe(mainX1 - K.rr + 0.12, 0.3, (K.rr + mainX1) / 2 - 0.06, -0.76, iron); O.main = flow(mainX1 - K.rr + 0.06, 0.17, (K.rr + mainX1) / 2 - 0.05, -0.76, 0.157); O.risers = K.taps.map((x) => { pipe(0.28, 0.72, x, -0.33, iron, 0.025); joint(x, -0.03, true); return flow(0.68, 0.15, x, -0.36, 0.165, Math.PI / 2); }); [1.75, 2.6, 3.3, 5.0, 5.8].forEach((x) => joint(x, -0.76, false));
  O.pumps = K.taps.map((x) => { const p = pump(); p.position.set(x, 0, -0.06); G.add(p); return p; }); O.streams = K.taps.map((x) => flow(0.32, 0.06, x + 0.28, 0.54, 0.02, -Math.PI / 2, 1.6, 0.5));
  // street, houses, river bank
  const cob = cobbles('#B8A48C', 770, [10, 8]); G.add(flat(8, 20, cob, K.rl - 4.15, 0.012, -10), flat(K.tx1 - 1.1 - K.rr, 20, cob, (K.rr + K.tx1 - 0.8) / 2 + 0.05, 0.012, -10), flat(1.25, 20, paintTex('#8FBF4A', 771, [1, 8]), K.tx1 - 0.62, 0.02, -10));
  [[-2.95, 0], [-4.5, 1]].forEach(([x, i]) => G.add(town(x, -1.6, i))); for (let i = 0; i < 5; i++) { G.add(town(-1.85, -3.4 - i * 1.55, i + 2, { rotY: Math.PI / 2 })); if (i) G.add(town(1.75, -2.0 - i * 1.55, i, { rotY: -Math.PI / 2 })); }
  [1.72, 3.25, 4.78, 6.31].forEach((x, i) => G.add(town(x, -1.75, i + 1, { H: [2.3, 2.6, 2.2, 2.45][i] })));
  for (const [x, z, s] of [[7.75, -1.4, 1], [8.35, -2.3, 1.3], [7.4, -3, 1.4]]) { G.add(cyl(0.05 * s, 0.08 * s, 0.7 * s, std({ color: '#7A4A2A' }), x, 0.35 * s, z, 8)); const b = mesh(new THREE.IcosahedronGeometry(0.48 * s, 2), std({ map: paintTex('#5E9A3C', 772, [2, 2]) })); b.position.set(x, 1.0 * s, z); b.scale.y = 1.15; G.add(b); }
  // privy over the drain
  const pv = new THREE.Group(); pv.position.set(K.drain, 0, -0.42); G.add(pv); const wd = std({ map: plankTexture('#B5793F', 773) }), wd2 = std({ map: plankTexture('#1F7F8C', 774) }); pv.add(box(0.74, 1.5, 0.66, wd, 0, 0.75, 0, 0.02), box(0.52, 1.22, 0.05, wd2, 0, 0.66, 0.33, 0.02)); const rf = box(0.92, 0.09, 0.9, std({ color: '#8E2F3A' }), 0, 1.56, 0, 0.02); rf.rotation.x = 0.12; pv.add(rf);
  { const [mc, mg] = canvas2d(128, 128); mg.beginPath(); mg.arc(64, 64, 46, 0.6, Math.PI * 2 - 0.6); mg.quadraticCurveTo(56, 64, 102, 90); mg.closePath(); mg.fillStyle = '#FFE45C'; mg.fill(); mg.lineWidth = 9; mg.strokeStyle = INK; mg.stroke(); pv.add(cut(toTexture(mc), 0.2, 0.2, 0, 1.0, 0.37, 0.95)); }
  // skyline cards behind (dome + spires) and Bazalgette's estuary
  { const [sc, sg] = canvas2d(2048, 512); sg.fillStyle = '#C9A9A0'; sg.strokeStyle = '#8A6A74'; sg.lineWidth = 7; const q = rng(775); sg.beginPath(); sg.moveTo(0, 512); let x = 0; while (x < 2048) { const w = 40 + q() * 70, h = 90 + q() * 130; sg.lineTo(x, 512 - h); if (q() > 0.72) sg.lineTo(x + w / 2, 512 - h - 130); sg.lineTo(x + w, 512 - h); x += w; } sg.lineTo(2048, 512); sg.closePath(); sg.fill(); sg.stroke();
    sg.beginPath(); sg.moveTo(960, 512); sg.lineTo(960, 270); sg.lineTo(985, 270); sg.bezierCurveTo(985, 150, 1111, 150, 1111, 270); sg.lineTo(1136, 270); sg.lineTo(1136, 512); sg.closePath(); sg.fill(); sg.stroke(); sg.beginPath(); sg.moveTo(1048, 178); sg.lineTo(1048, 90); sg.moveTo(1026, 116); sg.lineTo(1070, 116); sg.stroke();
    const sm = new THREE.MeshBasicMaterial({ map: toTexture(sc), alphaTest: 0.5, fog: false }); for (const x of [-0.4, 25.5]) G.add(plane(26, 6.5, sm, x, 2.9, -19)); }
  O.sea = flow(K.x1 - K.tx1, 1.55, (K.tx1 + K.x1) / 2, K.sea - 0.775, -0.06, 0, 0.5, 1.6); const st = T0.clone(); st.repeat.set(3, 9); st.needsUpdate = true; G.add(flat(K.x1 + 14 - K.tx1, 30, st, (K.tx1 + K.x1) / 2 + 7, K.sea, -15.07)); O.plume = flow(1.9, 0.55, K.tx1 + 0.95, K.sea - 0.3, 0.0, 0, 0.9);
  G.add(box(0.1, 0.24, 1.2, std({ map: brickTexture('#D9653A', 776, [0.3, 0.2]) }), K.tx1 + 0.06, K.tTop + 0.1, -0.55, 0.01), box(0.14, 0.24, 1.2, std({ map: brickTexture('#D9653A', 777, [0.3, 0.2]) }), K.tx1 + 0.06, K.tBot - 0.1, -0.55, 0.01));
  { const [fc, fg] = canvas2d(256, 256); fg.beginPath(); fg.moveTo(6, 10); fg.quadraticCurveTo(230, 20, 236, 250); fg.lineTo(120, 250); fg.quadraticCurveTo(120, 150, 6, 130); fg.closePath(); fg.fillStyle = '#7C7430'; fg.fill(); fg.lineWidth = 12; fg.strokeStyle = '#3A3212'; fg.stroke(); fg.strokeStyle = '#9CA83A'; fg.lineWidth = 12; fg.beginPath(); fg.moveTo(24, 60); fg.quadraticCurveTo(180, 70, 190, 236); fg.stroke(); O.fall = cut(toTexture(fc), 0.62, 0.62, K.tx1 + 0.33, K.tBot + 0.1, 0.03, 0.95); O.fall.visible = false; G.add(O.fall); }
  // sewage in the new tunnel; its head is moved by set()
  O.sew = flow(1, 0.44, 0, K.tBot + 0.25, -0.2, 0, 3.2);
  // travelling germs, arrows, labels
  O.germs = Array.from({ length: 15 }, (_, i) => { const m = germ(0.3); G.add(m); return m; }); O.tg = Array.from({ length: 13 }, (_, i) => { const m = germ(0.36); G.add(m); return m; });
  O.arr1 = [arrow(0.44, -1.4, -0.34, 0.24), arrow(0.5, 0.0, -0.72, 0.24), arrow(0.44, 2.35, -0.76, 0.24)]; O.arr1.forEach((a) => G.add(a)); O.arr2 = Array.from({ length: 7 }, (_, i) => { const a = arrow(0.62, -0.6 + i * 1.5, K.tBot + 0.36, 0.09); G.add(a); return a; });
  O.lab1 = tag([['SEWAGE', 225, 165, '#4A2E08']], 1.3, 0.42, -1.48, -1.23, 0.1); O.lab2 = tag([['DRINKING', 175, 150, '#0F2E9E'], ['WATER', 200, 345, '#0F2E9E']], 1.3, 0.62, 1.5, -1.33, 0.1); O.lab3 = new THREE.Group(); O.lab3.add(tag([['MILES', 215, 175, '#A81218'], ['DOWNSTREAM', 132, 370, '#0F2E9E']], 1.9, 0.95, 0, 0, 0, { font: 'Arial Black' })); for (const s of [-0.7, 0.7]) O.lab3.add(box(0.09, 2.0, 0.07, wd, s, -1.35, -0.07, 0.01)); O.lab3.position.set(8.62, 1.95, -0.5); G.add(O.lab1, O.lab2, O.lab3);
  const P1 = [[K.drain, 0.1], [K.drain, -0.34], [-0.9, -0.34], [-0.72, -0.68], [0.75, -0.76], [1.12, -0.76], [1.12, 0.0]], L1 = [0]; for (let i = 1; i < P1.length; i++) L1.push(L1[i - 1] + Math.hypot(P1[i][0] - P1[i - 1][0], P1[i][1] - P1[i - 1][1]));
  const along = (s) => { let i = 1; while (i < P1.length - 1 && s > L1[i]) i++; const k = clamp((s - L1[i - 1]) / (L1[i] - L1[i - 1])); return [lerp(P1[i - 1][0], P1[i][0], k), lerp(P1[i - 1][1], P1[i][1], k)]; };
  // built: 0..1 how far the tunnel has been dug; gate 0..1; dirt = murk in river and mains; head = x of the sewage front (null = none); tGate = when the river branch shut
  O.set = (t, { front = -99, gate = 0, dirt = 1, mainDirt = 1, head = null, tGate = 1e9, labels = 0 }) => {
    O.plug.forEach((m) => { m.visible = m.position.x > front; }); O.lining.forEach((m) => { const k = clamp((front - m.userData.x) / 1.4); m.visible = k > 0.02; m.scale.set(1, 0.3 + 0.7 * k + 0.35 * Math.sin(Math.PI * k), 1); });
    const open = front > K.tx0 + 0.2; O.shaft.visible = open; O.drop.set(t, 1, open && head !== null); O.gate.position.set(-1.1, lerp(0.42, -0.33, gate), 0.14); O.gate.visible = open;
    O.drainV.set(t, 1); O.drainH.set(t, 1); O.drainEnd.set(t, 1, gate < 0.9); O.lip.set(t, 1, gate < 0.9); O.river.set(t, dirt); O.s1.visible = dirt > 0.01; O.s0.visible = dirt < 0.99; O.s1.material.opacity = dirt; O.s0.material.map.offset.y = O.s1.material.map.offset.y = t * 0.25;
    O.main.set(t, mainDirt); O.risers.forEach((f) => f.set(t, mainDirt)); O.streams.forEach((f) => f.set(t, mainDirt)); O.pumps.forEach((p, i) => { p.userData.handle.rotation.z = -0.5 + 0.22 * Math.sin(t * 6 + i); });
    O.sea.set(t, 0); const hx = head === null ? K.tx0 : Math.min(head, K.tx1), w = Math.max(0.01, hx - K.tx0); O.sew.a.visible = false; O.sew.b.visible = head !== null; O.sew.b.scale.x = w; O.sew.b.position.x = K.tx0 + w / 2; O.sew.b.material.map.repeat.x = w / 0.9; O.sew.b.material.map.offset.x = -t * 3.0 % 1;
    const out = head !== null && head > K.tx1; O.fall.visible = out; O.plume.a.visible = false; O.plume.b.visible = out; if (out) { O.plume.set(t, 0.85); O.plume.a.visible = false; const k = clamp((head - K.tx1) / 3); O.plume.b.scale.x = 0.2 + 0.8 * k; O.plume.b.position.x = K.tx1 + 0.95 * (0.2 + 0.8 * k); }
    const LEN = L1[L1.length - 1], gap = LEN / O.germs.length, v = 0.9; O.germs.forEach((m, i) => { const s = (t * v + i * gap) % LEN, [x, y] = along(s); m.visible = s < 1.2 ? (s < 0.75 || gate < 0.5) : t - (s - 1.2) / v < tGate; const riv = x > -0.7 && x < 0.7 ? 1 : 0; wriggle(m, t, i, x, y + riv * 0.1 * Math.sin(i * 2.4), (riv ? 1.1 : 0.78) * (s < 1.2 ? 1 : Math.max(0.01, x < 0.72 ? dirt : mainDirt))); m.position.z = 0.2 + (i % 3) * 0.012; });
    const span = K.tx1 + 0.4 - K.tx0; O.tg.forEach((m, i) => { const x = K.tx0 + ((t * 1.9 + i * span / O.tg.length) % span); m.visible = head !== null && x < hx - 0.15; wriggle(m, t, i + 5, x, K.tBot + 0.27, 1); m.position.z = 0.05 + (i % 3) * 0.012; });
    const pulse = 1 + 0.1 * Math.sin(t * 8); O.arr1.forEach((a, i) => { a.visible = labels > 0; a.scale.setScalar(pulse * labels); a.position.x = [-1.4, 0.0, 2.35][i] + 0.06 * Math.sin(t * 8); a.visible = labels > 0 && i !== 2; }); O.arr2.forEach((a, i) => { a.visible = head !== null && a.position.x < hx - 0.5; a.position.x = -0.6 + i * 1.5 + 0.07 * Math.sin(t * 8); }); O.lab1.visible = O.lab2.visible = labels > 0.02; O.lab1.scale.setScalar(Math.max(0.01, labels)); O.lab2.scale.setScalar(Math.max(0.01, labels));
  };
  return O;
}

// ---------- S7d: two fairground booths, one per theory ----------
export function buildBooths(scene) {
  const G = new THREE.Group(); scene.add(G); const O = { g: G }; const W = 1.5;
  const wall = (base, ink, seed, draw) => { const [c, g] = canvas(768, 1280), q = rng(seed); paint(g, 768, 1280, base, q, { dabs: 420, size: [12, 50], var: 0.07 }); g.strokeStyle = ink; g.lineWidth = 11; g.lineCap = 'round'; draw(g, q); return std({ map: tex(c) }); };
  const curls = wall('#D9C24E', '#A8A03A', 801, (g, q) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { const a = 80 + x * 160 + (y % 2) * 70, b = 80 + y * 160; g.beginPath(); g.moveTo(a - 46, b); g.bezierCurveTo(a - 10, b - 54, a + 48, b - 20, a + 16, b + 8); g.bezierCurveTo(a - 6, b + 24, a - 14, b - 8, a + 6, b - 8); g.stroke(); } });
  const drops = wall('#3F9FC0', '#7FD0E8', 802, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) { const a = 80 + x * 160 + (y % 2) * 70, b = 80 + y * 160; g.beginPath(); g.moveTo(a, b - 40); g.quadraticCurveTo(a + 34, b + 10, a, b + 26); g.quadraticCurveTo(a - 34, b + 10, a, b - 40); g.stroke(); } });
  const floor = plankTexture('#A8683A', 803); floor.repeat.set(1, 1); G.add(flat(2 * W + 1, 1.6, floor, 0, 0, -0.35));
  for (const s of [-1, 1]) { const L = s < 0; G.add(plane(W, 3, L ? curls : drops, s * W / 2, 1.5, -0.95));
    const strip = L ? ['#D7262E', '#FFF3D0'] : ['#1E4FD6', '#FFF3D0']; for (let i = 0; i < 6; i++) { const m = cyl(0.125, 0.125, 0.07, std({ color: strip[i % 2], roughness: 0.7 }), s * (0.14 + i * 0.25), 2.1, 0.3, 24); m.rotation.x = Math.PI / 2; G.add(m, box(0.248, 0.14, 0.07, std({ color: strip[i % 2], roughness: 0.7 }), s * (0.14 + i * 0.25), 2.165, 0.3, 0)); }
    G.add(tag(L ? [['STINK', 290, 190, '#2F5A0C']] : [['GERM', 290, 190, '#0F2E9E']], 0.7, 0.26, s * 0.45, 2.33, 0.37)); G.add(box(W, 1.2, 0.12, std({ map: plankTexture(L ? '#8E2F3A' : '#26407E', 805 + s) }), s * W / 2, -0.62, 0.36, 0.01), box(W, 0.07, 0.2, std({ color: '#F2C230', roughness: 0.6 }), s * W / 2, -0.02, 0.38, 0.02));
    for (let i = 0; i < 4; i++) { const d = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 4), std({ color: '#F2C230' })); d.rotation.x = Math.PI / 2; d.position.set(s * (0.2 + i * 0.3), -0.55, 0.44); G.add(d); } }
  G.add(box(0.11, 5, 0.5, std({ color: '#141414' }), 0, 1.2, 0.2, 0.01), box(0.075, 5, 0.5, std({ color: '#FFF3D0', emissive: '#FFF3D0', emissiveIntensity: 0.06 }), 0, 1.2, 0.225, 0.01));
  { const m = plane(3.2, 2.2, std({ map: paintTex('#F1DDAE', 807, [2, 2]) }), 0, 3.3, -0.2); G.add(m); }
  // stink wisp: a fat green curl with a cheeky face
  { const [c, g] = canvas2d(512, 384); g.lineCap = 'round'; const p = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(40, 300); g.bezierCurveTo(90, 180, 150, 360, 230, 260); g.bezierCurveTo(300, 170, 230, 70, 330, 60); g.bezierCurveTo(460, 60, 470, 220, 370, 220); g.stroke(); }; p(104, INK); p(76, '#8CCB36'); g.strokeStyle = '#C6E86A'; g.lineWidth = 12; g.beginPath(); g.moveTo(70, 270); g.bezierCurveTo(120, 190, 160, 320, 214, 244); g.stroke();
    g.fillStyle = INK; for (const x of [330, 392]) { g.beginPath(); g.arc(x, 86, 13, 0, 7); g.fill(); } g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(336, 118); g.quadraticCurveTo(362, 142, 392, 116); g.stroke(); O.wisp = cut(toTexture(c), 0.48, 0.36, -0.5, 1.7, 0.12); G.add(O.wisp); }
  O.germ = germ(0.42, 0.5, 1.7, 0.12); G.add(O.germ);
  { const [c, g] = canvas2d(384, 384); for (const [w, col] of [[74, INK], [46, '#E8262E']]) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(60, 60); g.lineTo(324, 324); g.moveTo(324, 60); g.lineTo(60, 324); g.stroke(); } O.cross = cut(toTexture(c), 0.46, 0.46, 0.5, 1.7, 0.15, 1); G.add(O.cross); }
  return O;
}

// ---------- S8a: painted map of London, 1866 ----------
export function buildLondonMap(scene) {
  const G = new THREE.Group(); scene.add(G); const O = { g: G }, PX = 200, MW = 10, z0 = -12.5, z1 = 6.5, q = rng(850), [c, g] = canvas(MW * PX, (z1 - z0) * PX); g.lineJoin = g.lineCap = 'round';
  const X = (x) => (x + MW / 2) * PX, Z = (z) => (z - z0) * PX; paint(g, c.width, c.height, '#F3E2B8', q, { dabs: 500, size: [20, 80], var: 0.05 });
  // jittered parishes in clean pastels
  const nx = 9, nz = 17, pt = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) pt.push([(-MW / 2 + i * MW / nx + (i % nx ? (q() - 0.5) * 0.6 : 0)), z0 + j * (z1 - z0) / nz + (j % nz ? (q() - 0.5) * 0.6 : 0)]);
  const cols = ['#F7E3A1', '#F4C9A0', '#CFE0A8', '#BFDCE8', '#F0D0C4', '#E8DDB8', '#9CCB74'];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const P = [pt[j * (nx + 1) + i], pt[j * (nx + 1) + i + 1], pt[(j + 1) * (nx + 1) + i + 1], pt[(j + 1) * (nx + 1) + i]], col = cols[Math.floor(q() * 7)]; g.save(); g.beginPath(); P.forEach(([x, z], k) => (k ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.fillStyle = col; g.fill(); g.clip(); g.strokeStyle = shade(col, 0.8); g.lineWidth = 5; const a = q() * 3; for (let k = -7; k < 8; k++) { const mx = X((P[0][0] + P[2][0]) / 2) + Math.cos(a) * k * 38, mz = Z((P[0][1] + P[2][1]) / 2) + Math.sin(a) * k * 38; g.beginPath(); g.moveTo(mx - Math.sin(a) * 300, mz + Math.cos(a) * 300); g.lineTo(mx + Math.sin(a) * 300, mz - Math.cos(a) * 300); g.stroke(); } g.restore(); g.strokeStyle = '#7A5A3A'; g.lineWidth = 7; g.beginPath(); P.forEach(([x, z], k) => (k ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.stroke(); }
  // the Thames
  const TH = [[-5.4, 2.0], [-3.9, 1.7], [-3.2, 2.5], [-2.4, 2.6], [-1.8, 1.7], [-1.5, 0.8], [-1.25, 0.05], [-0.5, -0.3], [0.4, -0.1], [1.15, 0.1], [1.55, 0.6], [1.7, 1.3], [2.1, 1.6], [2.5, 1.2], [2.6, 0.45], [3.1, 0.05], [4, 0.3], [5.6, 0]], curve = new THREE.CatmullRomCurve3(TH.map(([x, z]) => new THREE.Vector3(x, 0, z))).getPoints(160);
  const line = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w * PX; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z)))); g.stroke(); }; line(curve, 0.66, '#1E3A6E'); line(curve, 0.57, '#4FA8DC');
  g.strokeStyle = '#BFE8FA'; g.lineWidth = 7; for (let i = 4; i < 158; i += 6) { const p = curve[i], o = (q() - 0.5) * 60; g.beginPath(); g.moveTo(X(p.x) - 24, Z(p.z) + o); g.quadraticCurveTo(X(p.x), Z(p.z) + o - 14, X(p.x) + 24, Z(p.z) + o); g.stroke(); }
  // Bazalgette's sewers: teal lines everywhere, stopping dead at the East End
  const sew = (P) => { const s = new THREE.CatmullRomCurve3(P.map(([x, z]) => new THREE.Vector3(x, 0, z))).getPoints(60); line(s, 0.17, '#0F3F48'); line(s, 0.1, '#25B8C4'); }; O.ends = [[0.72, -2.55], [0.72, -1.6], [0.72, -0.68]];
  sew([[-5, -3.6], [-3, -2.9], [-1, -3.0], [0.72, -2.55]]); sew([[-5, -1.2], [-3.4, -1.5], [-1.4, -1.3], [0.72, -1.6]]); sew([[-5, 1.0], [-2.7, 0.7], [-1.6, -0.55], [-0.4, -0.95], [0.72, -0.68]]); sew([[-5, 4.2], [-2, 3.8], [0.3, 1.5], [1.2, 2.3], [3, 2.6], [5, 1.6]]); sew([[-3.4, -5.2], [-3.0, -2.9], [-3.4, -1.5], [-2.7, 0.7]]); sew([[-1.0, -5.5], [-1, -3.0], [-1.4, -1.3], [-1.6, -0.55]]); sew([[-2, 6], [-2, 3.8]]); sew([[2, 6], [1.2, 2.3]]);
  const mt = tex(c); mt.anisotropy = 16; G.add(flat(MW, z1 - z0, mt, 0, 0, (z0 + z1) / 2)); G.add(flat(40, 40, paintTex('#7A4A2A', 851, [10, 10]), 0, -0.12, 0), box(MW + 0.5, 0.1, z1 - z0 + 0.5, std({ color: '#5A3420' }), 0, -0.057, (z0 + z1) / 2, 0.02));
  // East End slab
  const EE = [[0.82, -2.95], [1.8, -3.25], [2.9, -3.0], [3.55, -2.2], [3.5, -1.0], [3.0, -0.42], [2.2, -0.22], [1.5, -0.38], [0.86, -0.55], [0.74, -1.6]], sh = new THREE.Shape(); EE.forEach(([x, z], i) => (i ? sh.lineTo(x, -z) : sh.moveTo(x, -z)));
  const [ec, eg] = canvas(1024, 1024); paint(eg, 1024, 1024, '#F0E0C0', rng(852), { dabs: 420, size: [10, 40], var: 0.08 }); eg.strokeStyle = '#B09A78'; eg.lineWidth = 9; for (let i = 0; i < 12; i++) { eg.beginPath(); eg.moveTo(i * 92, 0); eg.lineTo(i * 92 + 60, 1024); eg.moveTo(0, i * 92); eg.lineTo(1024, i * 92 - 40); eg.stroke(); } const et = tex(ec, [0.34, 0.34]);
  O.slabM = [std({ map: et }), std({ color: '#8E2438' })]; const slab = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }), O.slabM); slab.rotation.x = -Math.PI / 2; slab.position.y = 0.01; G.add(slab); O.slab = slab;
  // toy houses, clean ones and East End ones
  const near = (x, z) => curve.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 0.24), inEE = (x, z) => { let k = false; for (let i = 0, j = EE.length - 1; i < EE.length; j = i++) { const [xi, zi] = EE[i], [xj, zj] = EE[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) k = !k; } return k; };
  const A = [], B = []; for (let i = 0; i < 1150; i++) { const x = -4.8 + q() * 9.6, z = -12 + q() * 18, s = 0.8 + q() * 0.6; if (near(x, z)) continue; const e = inEE(x, z); if (!e && x > 0.5 && x < 3.8 && z > -3.5 && z < 0) continue; if (Math.hypot(x + 0.35, z + 1.05) < 0.55 || Math.hypot(x + 1.95, z - 0.1) < 0.6 || Math.hypot((x + 1.0) * 0.6, z + 4.1) < 1.25) continue; if (e && !(inEE(x + 0.17, z) && inEE(x - 0.17, z) && inEE(x, z + 0.15) && inEE(x, z - 0.15))) continue; const L = e ? B : A; if (L.some((o) => Math.hypot(o[0] - x, o[1] - z) < 0.24)) continue; L.push([x, z, s, Math.round(q() * 3) * 0.5 + (q() - 0.5) * 0.4]); }
  for (let i = 0; i < 260; i++) { const x = 0.95 + q() * 2.4, z = -2.95 + q() * 2.4, s = 0.75 + q() * 0.5; if (inEE(x, z) && inEE(x + 0.17, z) && inEE(x - 0.17, z + 0.1) && inEE(x, z - 0.15) && !B.some((o) => Math.hypot(o[0] - x, o[1] - z) < 0.23)) B.push([x, z, s, (q() - 0.5) * 0.5]); }
  const roofG = new THREE.CylinderGeometry(0.004, 0.13, 0.11, 4); roofG.rotateY(Math.PI / 4); const inst = (geo, mat, L, y, y0) => { const m = new THREE.InstancedMesh(geo, mat, L.length), o = new THREE.Object3D(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; L.forEach(([x, z, s, a], i) => { o.position.set(x, y0 + y * s, z); o.scale.setScalar(s); o.rotation.y = a; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); G.add(m); return m; };
  const wallG = new THREE.BoxGeometry(0.17, 0.14, 0.15); inst(wallG, std({ color: '#FFF6DE' }), A, 0.07, 0); inst(roofG, std({ color: '#D9653A' }), A, 0.19, 0); O.eW = std({ color: '#FFF6DE' }); O.eR = std({ color: '#D9653A' }); inst(wallG, O.eW, B, 0.07, 0.13); inst(roofG, O.eR, B, 0.19, 0.13);
  // landmarks: St Paul's, Parliament
  const pale = std({ color: '#FBF3DC' }), blue = std({ color: '#6E8FD0' }), gold = std({ color: '#F2C230' }); const sp = new THREE.Group(); sp.position.set(-0.35, 0, -1.05); sp.add(box(0.62, 0.26, 0.32, pale, 0, 0.13, 0, 0.01), cyl(0.15, 0.15, 0.2, pale, 0, 0.36, 0)); const dm = mesh(new THREE.SphereGeometry(0.165, 20, 12, 0, 7, 0, Math.PI / 2), blue); dm.position.y = 0.46; sp.add(dm, cyl(0.012, 0.03, 0.16, gold, 0, 0.68, 0, 8)); G.add(sp);
  const pa = new THREE.Group(); pa.position.set(-1.95, 0, 0.1); pa.rotation.y = 1.2; pa.add(box(0.7, 0.24, 0.2, std({ color: '#E0A93A' }), 0, 0.12, 0, 0.01), box(0.12, 0.66, 0.12, std({ color: '#E0A93A' }), 0.38, 0.33, 0, 0.01), box(0.14, 0.12, 0.14, pale, 0.38, 0.62, 0, 0.01)); const pr = mesh(new THREE.ConeGeometry(0.11, 0.2, 4), blue); pr.position.set(0.38, 0.77, 0); pr.rotation.y = 0.78; pa.add(pr); G.add(pa);
  // standing title + East End sign, tilted back towards the lens
  const post = std({ color: '#5A3420' }); O.year = new THREE.Group(); O.year.position.set(-1.0, 0, -4.1); const yt = tag([['1866', 390, 250, '#B8141C']], 3.5, 1.5, 0, 1.15, 0); yt.rotation.x = -0.5; O.year.add(yt); for (const s of [-1.3, 1.3]) O.year.add(cyl(0.05, 0.05, 0.75, post, s, 0.36, -0.03, 8)); G.add(O.year);
  O.name = new THREE.Group(); O.name.position.set(2.1, 0.05, -3.25); const nt = tag([['EAST END', 250, 150, '#FFF3D0']], 2.1, 0.58, 0, 0.62, 0, { bg: '#8E2438', border: '#2A1A12' }); nt.rotation.x = -0.6; O.name.add(nt); for (const s of [-0.75, 0.75]) O.name.add(cyl(0.035, 0.035, 0.5, post, s, 0.24, -0.05, 8)); G.add(O.name);
  O.pins = [[1.2, -1.85], [2.1, -1.6], [2.95, -1.8], [1.4, -1.1], [2.6, -1.0], [3.2, -1.2], [1.65, -2.0], [2.0, -0.65]].map(([x, z], i) => { const p = new THREE.Group(); p.position.set(x, 0.12, z); p.add(cyl(0.014, 0.014, 0.5, std({ color: '#141414' }), 0, 0.25, 0, 8)); const m = germ(0.5, 0, 0.62, 0); m.castShadow = true; p.add(m); p.userData.g = m; G.add(p); return p; });
  O.set = (t, { sick = 0, tHit = 1e9 }) => { const mix = (m, a, b) => m.color.set(a).lerp(new THREE.Color(b), sick); mix(O.slabM[0], '#FFFFFF', '#56663A'); mix(O.eW, '#FFF6DE', '#9AA860'); mix(O.eR, '#D9653A', '#7E1E34'); slab.scale.z = 1; O.pins.forEach((p, i) => { const k = clamp((t - tHit - i * 0.09) / 0.2); p.visible = k > 0; p.position.y = 0.12 + (1 - k) * 1.1; const b = clamp((t - tHit - i * 0.09 - 0.2) / 0.25); wriggle(p.userData.g, t, i, 0, 0.62, 1 + 0.25 * Math.sin(Math.PI * b) * (1 - b)); }); };
  return O;
}
