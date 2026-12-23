// Variant B "Sunlit Stylized" sets for "Why He Made the Senate Wait": hearing room, plains, plough field, fence, ship, Capitol, soil cutaway, map. Real 3D, painted textures, high roughness.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, rep = [1, 1]) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); return t;
}
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();

// Brush-painted noise: base colour broken up by soft lighter/darker dabs.
function paint(g, w, h, base, r, { dabs = 260, size = [8, 40], var: v = 0.12 } = {}) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < dabs; i++) {
    const k = 1 + (r() - 0.5) * 2 * v;
    g.fillStyle = shade(base, k); g.globalAlpha = 0.35 + r() * 0.35;
    const s = size[0] + r() * (size[1] - size[0]);
    g.beginPath(); g.ellipse(r() * w, r() * h, s, s * (0.35 + r() * 0.5), r() * 3.14, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
}

function plankTexture(color, seed) {
  const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, color, r, { dabs: 300 });
  g.strokeStyle = shade(color, 0.6); g.lineWidth = 5;
  for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y + (r() - 0.5) * 3); g.lineTo(512, y + (r() - 0.5) * 3); g.stroke(); }
  g.lineWidth = 2; g.strokeStyle = shade(color, 0.78);
  for (let i = 0; i < 40; i++) { const y = Math.floor(r() * 8) * 64 + 10 + r() * 44, x = r() * 512; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + r() * 80, y + (r() - 0.5) * 4); g.stroke(); }
  return tex(c);
}
function corrugated(color, seed) {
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
function sandTexture(seed) {
  const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, '#D9A877', r, { dabs: 600, size: [6, 30], var: 0.1 });
  g.fillStyle = 'rgba(120,70,40,0.35)'; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 2.5, 0, 7); g.fill(); }
  return tex(c, [60, 60]);
}
function streetTexture(seed) {
  const r = rng(seed), [c, g] = canvas(1024, 256); paint(g, 1024, 256, '#C48E62', r, { dabs: 500, size: [6, 34] });
  g.strokeStyle = 'rgba(90,50,30,0.35)'; g.lineWidth = 10;
  for (const y of [90, 170]) { g.beginPath(); for (let x = 0; x <= 1024; x += 16) g.lineTo(x, y + Math.sin(x * 0.01) * 4); g.stroke(); }
  return tex(c, [6, 1]);
}

// A sign / label texture with chunky painted lettering.
export function signTexture(lines, { w = 1024, h = 256, bg = '#F3E2B8', fg = '#7A2A1E', border = '#3A2216', font = 'Arial Black' } = {}) {
  const [c, g] = canvas(w, h);
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = h * 0.06; g.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach(([txt, size, y, col]) => {
    g.font = `900 ${size}px "${font}", Impact, sans-serif`;
    const fit = Math.min(1, (w - h * 0.32) / g.measureText(txt).width);   // shrink to sit inside the border
    if (fit < 1) g.font = `900 ${Math.floor(size * fit)}px "${font}", Impact, sans-serif`;
    g.fillStyle = col || fg; g.fillText(txt, w / 2, y);
  });
  return tex(c);
}

const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...o });
function mesh(geo, mat, { cast = true, recv = true } = {}) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; }

// ---------- HOUSE: plank walls + gabled corrugated roof ----------
const TH = Math.PI / 6;           // roof pitch 30°
function house(scene, { x = 0, z = 0, rotY = 0, W = 6, D = 5, h = 3, wall = '#2F9C8C', roofMat, seed = 1, door = '#7A3B22' }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; scene.add(g);
  const wallMat = std({ map: plankTexture(wall, seed) });
  const body = mesh(new RoundedBoxGeometry(W, h, D, 3, 0.08), wallMat); body.position.y = h / 2; g.add(body);
  const gableH = (D / 2) * Math.tan(TH);
  const sh = new THREE.Shape(); sh.moveTo(-D / 2, 0); sh.lineTo(D / 2, 0); sh.lineTo(0, gableH); sh.closePath();
  const gab = new THREE.ExtrudeGeometry(sh, { depth: W - 0.02, bevelEnabled: false }); gab.rotateY(Math.PI / 2); gab.translate(-(W - 0.02) / 2, h, 0);
  g.add(mesh(gab, wallMat));
  // trim
  const trimMat = std({ color: '#F4EAD6' });
  for (const sx of [-1, 1]) { const t = mesh(new THREE.BoxGeometry(0.16, h, 0.16), trimMat); t.position.set(sx * W / 2, h / 2, D / 2); g.add(t); }
  const eave = mesh(new THREE.BoxGeometry(W + 0.1, 0.18, 0.16), trimMat); eave.position.set(0, h - 0.06, D / 2 + 0.02); g.add(eave);
  // door + windows on the front (+z)
  const dm = mesh(new RoundedBoxGeometry(1.0, 2.05, 0.12, 2, 0.04), std({ color: door })); dm.position.set(0, 1.02, D / 2 + 0.04); g.add(dm);
  const knob = mesh(new THREE.SphereGeometry(0.05, 12, 8), std({ color: '#E8B54A', metalness: 1, roughness: 0.3 })); knob.position.set(0.35, 1.0, D / 2 + 0.12); g.add(knob);
  for (const sx of [-1, 1]) {
    const fr = mesh(new RoundedBoxGeometry(1.1, 1.0, 0.1, 2, 0.03), trimMat); fr.position.set(sx * W * 0.3, 1.75, D / 2 + 0.03); g.add(fr);
    const gl = mesh(new THREE.PlaneGeometry(0.9, 0.8), std({ color: '#2B3F7A', roughness: 0.25, metalness: 0.2 }), { cast: false }); gl.position.set(sx * W * 0.3, 1.75, D / 2 + 0.085); g.add(gl);
    const mul = mesh(new THREE.BoxGeometry(0.06, 0.8, 0.04), trimMat); mul.position.set(sx * W * 0.3, 1.75, D / 2 + 0.1); g.add(mul);
  }
  // roof slabs
  const L = (D / 2) / Math.cos(TH) + 0.45, T = 0.14, ow = W + 0.6;
  const slabs = [];
  for (const sz of [1, -1]) {
    const s = mesh(new THREE.BoxGeometry(ow, T, L), roofMat);
    s.rotation.x = sz * TH; s.position.set(0, h + (D / 4) * Math.tan(TH) + 0.1 - 0.1, sz * (D / 4 + 0.18)); s.position.y += T / 2 + 0.02;
    g.add(s); slabs.push(s);
  }
  const ridge = mesh(new THREE.CylinderGeometry(0.1, 0.1, ow, 10), std({ color: '#5A5F6B', metalness: 0.6, roughness: 0.4 }));
  ridge.rotation.z = Math.PI / 2; ridge.position.set(0, h + gableH + 0.18, 0); g.add(ridge);
  // chimney
  const ch = mesh(new RoundedBoxGeometry(0.6, 1.4, 0.6, 2, 0.05), std({ color: '#A8452E' })); ch.position.set(W * 0.28, h + gableH + 0.1, -D * 0.18); g.add(ch);
  return { group: g, slabs, W, D, h, L, T, ow, gableH };
}

const lit = (map, k = 0.3, o = {}) => std({ map, emissiveMap: map, emissive: '#FFFFFF', emissiveIntensity: k, ...o });   // self-lit print (inserts, signs)
const box = (w, h, d, mat, x, y, z, r = 0.03, o) => { const m = mesh(r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)) : new THREE.BoxGeometry(w, h, d), mat, o); m.position.set(x, y, z); return m; };
const cyl = (r0, r1, h, mat, x, y, z, seg = 20, o) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat, o); m.position.set(x, y, z); return m; };
const plane = (w, h, mat, x, y, z, o = { cast: false }) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat, o); m.position.set(x, y, z); return m; };
function paintTex(color, seed, rep = [1, 1], opt = {}) { const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, color, r, { dabs: 420, size: [6, 34], var: 0.1, ...opt }); return tex(c, rep); }
function furrowTex(soil, dark, seed, rep, n = 8) {      // ploughed rows running along u
  const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, soil, r, { dabs: 420, size: [5, 24], var: 0.13 });
  const H = 512 / n;
  for (let i = 0; i < n; i++) { const y = i * H + H * 0.5; g.fillStyle = dark; g.globalAlpha = 0.62; g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x / 512 * Math.PI * 4 + i) * 3); for (let x = 512; x >= 0; x -= 32) g.lineTo(x, y + H * 0.36 + Math.sin(x / 512 * Math.PI * 4 + i * 2) * 3); g.fill(); }
  g.globalAlpha = 1; return tex(c, rep);
}
const flat = (w, d, map, x, y, z, rot = 0) => { const m = mesh(new THREE.PlaneGeometry(w, d), std({ map, roughness: 1 }), { cast: false }); m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, y, z); return m; };

// ---------- swaying card plants (wheat / prairie grass) ----------
function plantTexture(kind) {
  const r = rng(kind === 'wheat' ? 61 : 62), [c, g] = canvas(256, 512); g.lineCap = 'round'; g.lineJoin = 'round';
  const n = kind === 'wheat' ? 9 : 17;
  for (let i = 0; i < n; i++) {
    const x0 = 128 + (r() - 0.5) * 130, x1 = x0 + (r() - 0.5) * 110, y1 = 40 + r() * (kind === 'wheat' ? 90 : 230);
    const cols = kind === 'wheat' ? ['#E8B93C', '#D99E2E', '#F2CB55'] : ['#7DAA3C', '#A9B843', '#C9BE55', '#5F9236'];
    const col = cols[i % cols.length];
    g.strokeStyle = shade(col, 0.62); g.lineWidth = kind === 'wheat' ? 13 : 19; g.beginPath(); g.moveTo(x0, 512); g.quadraticCurveTo(x0, 260, x1, y1); g.stroke();
    g.strokeStyle = col; g.lineWidth = kind === 'wheat' ? 7 : 12; g.stroke();
    if (kind === 'wheat') for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#F6D568' : '#D99326'; g.beginPath(); g.ellipse(x1 + (k % 2 ? 9 : -9), y1 + k * 14, 10, 16, k % 2 ? 0.5 : -0.5, 0, 7); g.fill(); }
  }
  return tex(c);
}
const plantMats = [];
function plants(kind, spots, { h = 1, w = 0.6 } = {}) {   // spots: [x, z, scale, y]
  const map = plantTexture(kind), geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
  const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0.25);
  const mat = std({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 1 });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uT = mat.userData.uT; sh.uniforms.uSway = mat.userData.uSway;
    sh.vertexShader = 'uniform float uT, uSway;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 ip = instanceMatrix * vec4(0.,0.,0.,1.); float hh = position.y * position.y;
        transformed.x += hh * uSway * (0.55 + 0.45 * sin(uT * 3.4 + ip.x * 0.9 + ip.z * 0.6)); }`); };
  mat.userData.uT = { value: 0 }; mat.userData.uSway = { value: 0.16 }; plantMats.push(mat);
  const im = new THREE.InstancedMesh(geo, mat, spots.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), r = rng(spots.length);
  spots.forEach(([x, z, s, y = 0], i) => { q.setFromAxisAngle(up, (r() - 0.5) * 0.9); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s * (0.85 + r() * 0.3), s)); im.setMatrixAt(i, m4); });
  im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.userData.spots = spots; return im;
}
const scatter = (n, x0, x1, z0, z1, s0, s1, seed, skip = () => false) => { const r = rng(seed), out = []; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), s = s0 + r() * (s1 - s0); if (!skip(x, z)) out.push([x, z, s]); } return out; };

// ---------- billowing dust wall (cut-out layers) ----------
function stormTexture(seed) {
  const r = rng(seed), [c, g] = canvas(2048, 1024), cols = ['#C98F52', '#B87B42', '#A06633', '#8A5428', '#744420'];
  cols.forEach((col, k) => {
    const y0 = 300 + k * 132;
    for (let i = 0; i < 46; i++) { const x = (i / 45) * 2160 - 56 + (r() - 0.5) * 50, y = y0 + (r() - 0.5) * 120 + Math.sin(i * 0.5 + k) * 46, R = 50 + r() * r() * 120;
      for (const ox of [0]) { const gr = g.createRadialGradient(x + ox - R * 0.3, y - R * 0.4, R * 0.1, x + ox, y, R); gr.addColorStop(0, shade(col, 1.22)); gr.addColorStop(0.75, col); gr.addColorStop(1, shade(col, 0.88)); g.fillStyle = gr; g.beginPath(); g.arc(x + ox, y, R, 0, 7); g.fill(); } }
    g.fillStyle = shade(col, 0.86); g.fillRect(0, y0 + 90, 2048, 1024);
  });
  return tex(c);
}
function buildStorm(scene) {
  const g = new THREE.Group(); scene.add(g); const layers = [];
  [[0, 0, 1], [1, 5, 0.86], [2, 10, 0.7]].forEach(([i, z, k]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 110), new THREE.MeshBasicMaterial({ map: stormTexture(70 + i), transparent: true, alphaTest: 0.02, depthWrite: false, fog: false, color: new THREE.Color(k, k, k) }));
    m.position.z = z; m.renderOrder = 1 + i; g.add(m); layers.push(m); });
  g.visible = false;
  // rise 0..1: how much of the wall stands above the horizon. (x, z) = centre, scale in world units
  return { g, set(rise, t, { x = 0, z = -190, s = 1, y = 0 } = {}) { g.visible = rise > 0.001; g.position.set(x, y, z); g.scale.setScalar(s);
    layers.forEach((m, i) => { m.position.y = -46 + 104 * rise * (1 - i * 0.22) + Math.sin(t * 0.9 + i * 2) * 1.2; m.position.x = Math.sin(i * 3) * 14 + 16 * Math.sin(t * (0.1 + i * 0.05) + i); }); } };
}

// ---------- airborne dust: soft puffs, wind streaks, grains ----------
function buildDust(scene) {
  const [c, g] = canvas(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const puffT = tex(c), r = rng(404), puffs = [], streaks = [], grains = [];
  for (let i = 0; i < 46; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, fog: false })); s.userData = { a: r(), b: r(), c: r(), s: 0.6 + r() * 1.2 }; s.renderOrder = 5; scene.add(s); puffs.push(s); }
  const sg = new THREE.PlaneGeometry(1, 1);
  for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: puffT, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide })); m.userData = { a: r(), b: r(), c: r(), s: 0.7 + r() * 0.8 }; m.renderOrder = 6; scene.add(m); streaks.push(m); }
  const gg = new THREE.CircleGeometry(1, 7);
  const gm = new THREE.InstancedMesh(gg, new THREE.MeshBasicMaterial({ color: '#7A4A24', fog: false }), 220); gm.frustumCulled = false; scene.add(gm);
  for (let i = 0; i < 220; i++) grains.push([r(), r(), r(), 0.5 + r()]);
  const m4 = new THREE.Matrix4();
  // box = [w,h,d] around c = [x,y,z]; wind in m/s along x; fall in m/s
  return { set({ c: ct = [0, 0, 0], box: b = [6, 4, 4], amount = 0, streak = 0, grain = 0, wind = 3, fall = 0, size = 1, color = '#D9A868', gcolor = '#7A4A24', gsize = 0.012 } = {}, t = 0) {
    const wrap = (v) => v - Math.floor(v), fade = (u) => Math.sin(Math.PI * u);
    puffs.forEach((s) => { const u = s.userData, k = wrap(u.a + t * wind * 0.6 * u.s / b[0]); s.visible = amount > 0.01; s.position.set(ct[0] + (k - 0.5) * b[0], ct[1] + (wrap(u.b - t * fall / b[1]) - 0.5) * b[1] + Math.sin(t * 1.7 + u.c * 9) * 0.06 * size, ct[2] + (u.c - 0.5) * b[2]);
      s.scale.setScalar(size * u.s * 1.5); s.material.color.set(color); s.material.opacity = amount * 0.42 * fade(k); });
    streaks.forEach((m) => { const u = m.userData, k = wrap(u.a + t * wind * u.s / b[0]); m.visible = streak > 0.01; m.position.set(ct[0] + (k - 0.5) * b[0], ct[1] + (u.b - 0.5) * b[1], ct[2] + (u.c - 0.5) * b[2]); m.scale.set(size * 1.5 * u.s, size * 0.045, 1); m.rotation.z = 0.05 * Math.sin(u.c * 20); m.material.color.set(color).multiplyScalar(1.12); m.material.opacity = streak * 0.75 * fade(k); });
    const n = Math.floor(220 * Math.min(1, grain)); gm.count = n; gm.visible = n > 0; gm.material.color.set(gcolor);
    for (let i = 0; i < n; i++) { const [a, bb, cc, s] = grains[i]; m4.makeScale(gsize * s, gsize * s, 1); m4.setPosition(ct[0] + (wrap(a + t * wind * 0.8 * s / b[0]) - 0.5) * b[0], ct[1] + (wrap(bb - t * fall * s / b[1] + 0.03 * Math.sin(t * 3 + a * 20)) - 0.5) * b[1], ct[2] + (cc - 0.5) * b[2]); gm.setMatrixAt(i, m4); }
    gm.instanceMatrix.needsUpdate = true;
  } };
}
function buildRain(scene) {
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.02, 0.55), new THREE.MeshBasicMaterial({ color: '#E4F1FF', transparent: true, opacity: 0.8, fog: false, side: THREE.DoubleSide }), 500), r = rng(8), d = [], m4 = new THREE.Matrix4();
  for (let i = 0; i < 500; i++) d.push([r(), r(), r()]); im.frustumCulled = false; scene.add(im);
  return { set(k, t, ct = [0, 0, 0], b = [10, 10, 12]) { const n = Math.floor(500 * k); im.visible = n > 0; im.count = n;
    for (let i = 0; i < n; i++) { const [a, bb, c] = d[i]; const v = bb - t * 1.5; m4.makeTranslation(ct[0] + (a - 0.5) * b[0], ct[1] + (v - Math.floor(v)) * b[1], ct[2] + (c - 0.5) * b[2]); im.setMatrixAt(i, m4); } im.instanceMatrix.needsUpdate = true; } };
}

// ---------- A. hearing room ----------
const SEN_Y = 1.6, SEN_Z = -2.55, SEN_X = [-1.44, -0.72, 0, 0.72, 1.44];
function buildRoom(scene) {
  const G = new THREE.Group(); scene.add(G); const R = { g: G };
  const wood = std({ map: plankTexture('#8A4A2A', 300), roughness: 0.7 }), dark = std({ map: paintTex('#6E3420', 301), roughness: 0.65 }), gold = std({ color: '#E0A93A', metalness: 0.65, roughness: 0.35 }), cream = std({ color: '#F4EAD6' });
  const ct = paintTex('#B23A33', 302, [5, 6]); G.add(flat(14, 16, ct, 0, 0, 3));
  const [wc, wg] = canvas(512, 512); paint(wg, 512, 512, '#2F8F82', rng(303), { dabs: 260, var: 0.06 }); wg.fillStyle = 'rgba(255,240,200,0.10)'; for (let x = 0; x < 512; x += 128) wg.fillRect(x, 0, 56, 512);
  const wt = tex(wc, [0.35, 0.35]);
  const sh = new THREE.Shape(); sh.moveTo(-7, 0); sh.lineTo(7, 0); sh.lineTo(7, 10); sh.lineTo(-7, 10); sh.closePath();
  const WX = 1.15, WY0 = 3.7, WY1 = 6.3, hole = new THREE.Path(); hole.moveTo(-WX, WY0); hole.lineTo(-WX, WY1); hole.lineTo(WX, WY1); hole.lineTo(WX, WY0); hole.closePath(); sh.holes.push(hole);
  const wall = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }), std({ map: wt }), { cast: false }); wall.position.z = -3.9; G.add(wall);
  for (const sx of [-1, 1]) { const sw = plane(16, 10, std({ map: wt }), sx * 6.4, 5, 4); sw.rotation.y = -sx * Math.PI / 2; G.add(sw); }
  // window: frame, mullions, sill + painted view with a dust front that climbs
  for (const sx of [-1, 1]) G.add(box(0.2, WY1 - WY0 + 0.4, 0.2, cream, sx * (WX + 0.08), (WY0 + WY1) / 2, -3.55));
  G.add(box(2 * WX + 0.56, 0.22, 0.24, cream, 0, WY1 + 0.1, -3.54), box(2 * WX + 0.7, 0.2, 0.42, cream, 0, WY0 - 0.08, -3.45));
  G.add(box(0.07, WY1 - WY0, 0.07, cream, 0, (WY0 + WY1) / 2, -3.7), box(2 * WX, 0.07, 0.07, cream, 0, WY0 + 1.5, -3.7));
  const vm = new THREE.ShaderMaterial({ uniforms: { k: { value: 0 }, t: { value: 0 }, ticks: { value: 0 }, dim: { value: 1 }, top: { value: new THREE.Color('#2F6FE0') }, bot: { value: new THREE.Color('#BFE0FF') }, city: { value: new THREE.Color('#7FA6D8') }, tree: { value: new THREE.Color('#5E9A54') }, d0: { value: new THREE.Color('#6E3E1C') }, d1: { value: new THREE.Color('#C98A48') }, spk: { value: new THREE.Color('#3A2010') } },
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float k,t,ticks,dim; uniform vec3 top,bot,city,tree,d0,d1,spk;
      float h(vec2 a){ a=fract(a*vec2(123.34,456.21)); a+=dot(a,a+45.32); return fract(a.x*a.y); }
      float n(vec2 a){ vec2 i=floor(a),f=fract(a); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      float fb(vec2 a){ return n(a)*.5+n(a*2.1+3.)*.28+n(a*4.3+7.)*.14+n(a*8.7)*.08; }
      void main(){ // p.y: 0 = lower sill line, ~2.9 = top
        vec3 c = mix(bot, top, smoothstep(.2, 3., p.y));
        float cl = smoothstep(.52,.6, fb(p*vec2(1.1,2.2)+vec2(t*.03,2.))) * smoothstep(1.,1.5,p.y); c = mix(c, vec3(1.), cl*.75*(1.-k));
        float sky = .42 + .10*step(.5,h(vec2(floor(p.x*3.3),1.)));                       // roofline
        sky = max(sky, (.62+sqrt(max(0.,.09-(p.x+.62)*(p.x+.62)))) * step(abs(p.x+.62),.3));    // dome
        sky = max(sky, 1.30*step(abs(p.x-.66),.05-.02*smoothstep(.4,1.3,p.y)));             // monument
        float edge = .30 + k*3.6 + (fb(vec2(p.x*1.6+t*.22, t*.16))-.5)*(.25+k*1.4);     // dust front
        float dust = smoothstep(edge+.05, edge-.05, p.y) * step(.002,k);
        float b = fb(p*vec2(1.7,2.2)+vec2(-t*.35,-t*.22)); vec3 dc = mix(d0,d1, smoothstep(.25,.8,b + .25*smoothstep(edge-.9,edge,p.y)));
        c = mix(c, dc, dust);
        float bl = step(p.y, sky); c = mix(c, mix(city, dc*.6, smoothstep(.12,.7,k)), bl);
        c = mix(c, mix(tree, d0*.55, smoothstep(.12,.7,k)), step(p.y,.28+.06*sin(p.x*9.)+.04*sin(p.x*23.)));
        vec2 g = p*16.; vec2 id=floor(g); float s = step(.001, ticks)*step(h(id+3.), ticks*.42)*smoothstep(.30,.2,length(fract(g)-.3-.4*vec2(h(id),h(id+9.)))*(1.+h(id+5.))); c = mix(c, spk, s*.85);
        gl_FragColor = vec4(c*dim,1.); }` });
  const view = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), vm); view.geometry.translate(0, 3, 0); view.position.set(0, WY0 - 0.1, -4.0); G.add(view);
  R.setWindow = (k, t, ticks = 0) => { vm.uniforms.k.value = k; vm.uniforms.t.value = t; vm.uniforms.ticks.value = ticks; vm.uniforms.dim.value = 1; };
  // dais
  G.add(box(5.4, 2.3, 0.2, wood, 0, 1.15, -2.15, 0.03), box(5.6, 0.09, 0.62, dark, 0, 2.33, -2.12, 0.03), box(5.6, 0.05, 0.04, gold, 0, 2.24, -1.98, 0.01));
  for (let i = -3; i <= 3; i++) { G.add(box(0.07, 1.9, 0.06, dark, i * 0.86 + (i === 0 ? 100 : 0), 0.98, -2.03, 0.015)); }
  const st = signTexture([['U.S. SENATE', 150, 98], ['COMMITTEE ON PUBLIC LANDS', 62, 200, '#8A5A1A']], { w: 1024, h: 256, bg: '#F3E2B8', fg: '#26407E', border: '#E0A93A' });
  R.plate = plane(1.62, 0.405, lit(st, 0.18), 0, 1.86, -2.02); G.add(R.plate);
  G.add(plane(0.5, 0.125, lit(signTexture([['CHAIRMAN', 90, 66]], { w: 512, h: 128, bg: '#E0A93A', fg: '#3A2216' }), 0.2), 0, 2.45, -1.86));
  const chair = std({ map: paintTex('#A33A30', 305), roughness: 0.6 }); SEN_X.forEach((x) => { G.add(box(0.58, 1.5, 0.14, chair, x, SEN_Y + 0.72, SEN_Z - 0.32, 0.08), box(0.64, 0.07, 0.17, gold, x, SEN_Y + 1.49, SEN_Z - 0.32, 0.02)); });
  G.add(box(5.4, SEN_Y, 1.4, dark, 0, SEN_Y / 2, -2.95, 0));
  // clock + flag
  const ck = new THREE.Group(); ck.position.set(1.72, 4.5, -3.55); G.add(ck); const rim = cyl(0.36, 0.36, 0.08, gold, 0, 0, 0, 40); rim.rotation.x = Math.PI / 2; ck.add(rim);
  const [cc, cg] = canvas(256, 256); cg.fillStyle = '#FFFDF4'; cg.fillRect(0, 0, 256, 256); cg.strokeStyle = '#141414'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; cg.lineWidth = i % 3 ? 7 : 15; cg.beginPath(); cg.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); cg.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); cg.stroke(); }
  const face = mesh(new THREE.CircleGeometry(0.31, 40), lit(tex(cc), 0.25), { cast: false }); face.position.z = 0.055; ck.add(face);
  const hand = (w, l, z) => { const m = mesh(new THREE.PlaneGeometry(w, l), std({ color: '#141414' }), { cast: false }); m.geometry.translate(0, l / 2 - 0.03, 0); m.position.z = z; ck.add(m); return m; }; const hh = hand(0.045, 0.18, 0.07), mh = hand(0.032, 0.27, 0.085);
  R.setClock = (hours) => { hh.rotation.z = -hours * Math.PI / 6; mh.rotation.z = -hours * Math.PI * 2; };
  const [fc, fg] = canvas(384, 512); for (let i = 0; i < 9; i++) { fg.fillStyle = i % 2 ? '#FBF8F1' : '#D7262E'; fg.fillRect(i * 43, 0, 43, 512); } fg.fillStyle = '#26407E'; fg.fillRect(0, 0, 215, 230); fg.fillStyle = '#FFFFFF'; for (let i = 0; i < 20; i++) { fg.beginPath(); fg.arc(28 + (i % 5) * 40, 32 + Math.floor(i / 5) * 54, 9, 0, 7); fg.fill(); }
  const fgeo = new THREE.PlaneGeometry(0.62, 1.5, 24, 1), fp = fgeo.attributes.position; for (let i = 0; i < fp.count; i++) fp.setZ(i, Math.sin(fp.getX(i) * 22) * 0.05); fgeo.computeVertexNormals();
  const flag = mesh(fgeo, std({ map: tex(fc), side: THREE.DoubleSide })); flag.position.set(-1.72, 4.3, -3.4); G.add(flag, cyl(0.025, 0.025, 3.8, gold, -2.05, 3.5, -3.4, 10)); { const b = mesh(new THREE.SphereGeometry(0.07, 14, 10), gold); b.position.set(-2.05, 5.45, -3.4); G.add(b); }
  // witness stand: step, lectern, side table + paper stack
  G.add(box(2.3, 0.35, 1.3, wood, 0.05, 0.175, 1.75, 0.03), box(2.34, 0.05, 1.34, gold, 0.05, 0.34, 1.75, 0.01));
  const lec = new THREE.Group(); lec.position.set(-0.36, 0.35, 2.12); G.add(lec); R.lectern = lec; lec.add(box(0.62, 0.72, 0.3, wood, 0, 0.36, 0, 0.03)); const lt = box(0.76, 0.05, 0.42, dark, 0, 0.76, 0, 0.02); lt.rotation.x = 0.3; lec.add(lt);
  lec.add(plane(0.5, 0.2, lit(signTexture([['WITNESS', 100, 74]], { w: 512, h: 160, bg: '#F3E2B8', fg: '#7A2A1E' }), 0.15), 0, 0.5, 0.165));
  const tb = new THREE.Group(); tb.position.set(0.5, 0.35, 1.8); G.add(tb); tb.add(box(0.66, 0.06, 0.5, dark, 0, 0.42, 0, 0.02)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb.add(box(0.05, 0.4, 0.05, dark, sx * 0.27, 0.2, sz * 0.19, 0.01));
  const pr = rng(309), sheets = []; for (let i = 0; i < 34; i++) { const cols = ['#FFFDF4', '#F4EAD6', '#FBF3DC', '#E9F0FB']; const m = box(0.42 + pr() * 0.05, 0.034, 0.34, std({ color: i % 8 === 7 ? '#D7262E' : cols[i % 4] }), (pr() - 0.5) * 0.06, 0.47 + i * 0.037, (pr() - 0.5) * 0.05, 0); m.rotation.y = (pr() - 0.5) * 0.35; tb.add(m); sheets.push(m); }
  R.setStack = (n) => sheets.forEach((m, i) => { m.visible = i < n; }); R.stack = tb;
  return R;
}

// ---------- B. plains farm ----------
function waterTower(G, x, z, label) {
  const wood = std({ color: '#9A6A3A' }), tw = new THREE.Group(); tw.position.set(x, 0, z); G.add(tw);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = cyl(0.13, 0.17, 7.2, wood, a * 1.35, 3.6, b * 1.35, 8); l.rotation.z = a * 0.05; l.rotation.x = -b * 0.05; tw.add(l); }
  for (const y of [2.2, 4.6]) for (const s of [-1, 1]) tw.add(box(2.9, 0.12, 0.1, wood, 0, y, s * 1.42, 0.02), box(0.1, 0.12, 2.9, wood, s * 1.42, y, 0, 0.02));
  tw.add(cyl(2.7, 2.7, 0.18, wood, 0, 7.2, 0, 28), cyl(2.3, 2.3, 3, std({ map: plankTexture('#C9452B', 50) }), 0, 8.75, 0, 32)); { const c = mesh(new THREE.ConeGeometry(2.65, 1.5, 32), std({ color: '#5A5F6B', metalness: 0.5, roughness: 0.45 })); c.position.y = 11; tw.add(c); }
  const lab = mesh(new THREE.CylinderGeometry(2.33, 2.33, 1.7, 40, 1, true, -0.95, 1.9), lit(signTexture([[label, 200, 136]], { w: 1024, h: 400 * 0.68, bg: '#F3E2B8', fg: '#7A2A1E' }), 0.12), { cast: false }); lab.position.y = 8.75; tw.add(lab); return tw;
}
function buildPlains(scene, roofMat) {
  const G = new THREE.Group(); scene.add(G); const B = { g: G };
  G.add(flat(900, 900, paintTex('#D3A04E', 401, [70, 70]), 0, 0, 0));
  // bare ploughed field across the middle distance, dirt lane, gold strips
  G.add(flat(70, 17, furrowTex('#A5703E', '#5A3420', 402, [10, 1.4]), 0, 0.02, -3.2), flat(200, 26, furrowTex('#A5703E', '#5A3420', 403, [20, 2]), 0, 0.02, -46));
  house(G, { x: -2.6, z: -19, rotY: 0.35, W: 6, D: 5, h: 3.2, wall: '#E3B23C', roofMat, seed: 404, door: '#3B6FB6' });
  house(G, { x: 9, z: -25, rotY: -0.4, W: 7, D: 6, h: 4, wall: '#C9452B', roofMat, seed: 405, door: '#F4EAD6' });
  // windmill
  const wm = new THREE.Group(); wm.position.set(3.1, 0, -15); G.add(wm); const steel = std({ color: '#C9CFDD', metalness: 0.4, roughness: 0.45 }), wood = std({ color: '#9A6A3A' });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = mesh(new THREE.CylinderGeometry(0.05, 0.08, 8.3, 8), wood); l.position.set(a * 0.45, 4.1, b * 0.45); l.rotation.z = a * 0.085; l.rotation.x = -b * 0.085; wm.add(l); }
  for (const [y, w] of [[1.6, 1.36], [3.4, 1.04], [5.2, 0.74]]) for (const s of [-1, 1]) wm.add(box(w, 0.08, 0.06, wood, 0, y, s * w / 2, 0.01), box(0.06, 0.08, w, wood, s * w / 2, y, 0, 0.01));
  const rot = new THREE.Group(); rot.position.set(0, 8.4, 0.35); wm.add(rot); const hub = cyl(0.14, 0.14, 0.2, std({ color: '#D7262E' }), 0, 0, 0, 16); hub.rotation.x = Math.PI / 2; rot.add(hub);
  for (let i = 0; i < 12; i++) { const bl = new THREE.Group(); bl.rotation.z = i * Math.PI / 6; const p = box(0.32, 1.05, 0.03, i % 2 ? steel : std({ color: '#F4EAD6' }), 0, 0.8, 0, 0.01); p.rotation.y = 0.35; bl.add(p); rot.add(bl); }
  const tail = box(0.05, 0.7, 1.3, std({ color: '#D7262E' }), 0, 8.4, -0.9, 0.02); wm.add(tail); wm.add(box(0.05, 0.05, 0.9, steel, 0, 8.4, -0.1, 0.01)); B.rotor = rot;
  // sign
  const sg = new THREE.Group(); sg.position.set(1.15, 0, 1.2); G.add(sg); B.sign = sg; for (const s of [-0.75, 0.75]) sg.add(box(0.1, 2.1, 0.1, wood, s, 1.05, -0.06, 0.02));
  sg.add(box(1.96, 1.0, 0.07, wood, 0, 1.75, 0, 0.03), plane(1.86, 0.93, lit(signTexture([['KANSAS', 190, 160], ['WHEAT CAPITAL 1935', 84, 356, '#26407E']], { w: 1024, h: 512 }), 0.12), 0, 1.75, 0.045));
  waterTower(G, 62, -14, 'KANSAS'); B.towerX = 62; G.add(house(G, { x: 55, z: -34, rotY: 0.5, W: 6, D: 5, h: 3, wall: '#7FB07A', roofMat, seed: 407 }).group);
  G.add(flat(60, 24, furrowTex('#A5703E', '#5A3420', 408, [9, 2]), 62, 0.02, -4));
  B.wheat = plants('wheat', [...scatter(1500, -14, 14, -16, -11.2, 0.9, 1.25, 410, (x, z) => Math.abs(x + 2.6) < 1.6 || Math.abs(x - 3.1) < 1), ...scatter(1700, -40, 48, -34, -28, 1, 1.4, 411), ...scatter(420, -9, -2.2, 1.5, 5.2, 0.85, 1.15, 412), ...scatter(260, 3.2, 8, 0, 4.4, 0.85, 1.15, 413)]); G.add(B.wheat);
  // parched strip: a few broken stalks
  B.cracked = flat(26, 12, crackTex('#C08A55', 414, [4, 2]), -30, 0.03, 0); G.add(B.cracked);
  return B;
}
function crackTex(base, seed, rep) { const r = rng(seed), [c, g] = canvas(512, 512); paint(g, 512, 512, base, r, { dabs: 380, var: 0.1 }); g.strokeStyle = shade(base, 0.42); g.lineCap = 'round';
  for (let i = 0; i < 34; i++) { let x = r() * 512, y = r() * 512, a = r() * 6.3; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 1.6; x += Math.cos(a) * 36; y += Math.sin(a) * 36; g.lineTo(x, y); } g.stroke(); } return tex(c, rep); }

// ---------- C. plough field ----------
function buildField(scene) {
  const G = new THREE.Group(); scene.add(G); const C = { g: G };
  G.add(flat(900, 900, paintTex('#B5A845', 501, [90, 90], { var: 0.14 }), 0, 0, 0));
  const ft = furrowTex('#7A4726', '#3E2212', 502, [26, 1], 4), done = flat(160, 5.2, ft, 0, 0.02, -4.4); G.add(done);     // rows already turned
  const live = flat(1, 0.95, furrowTex('#6B3B1E', '#341B0E', 503, [26, 1], 2), 0, 0.03, -0.55); G.add(live);           // the row being cut now
  C.setFurrow = (x) => { const L = 60; live.scale.x = L; live.position.x = x - L / 2; };
  C.grass = plants('grass', [...scatter(3600, -40, 60, -13, -7.2, 0.7, 1.15, 504), ...scatter(2600, -40, 60, 1.2, 3.0, 0.32, 0.6, 505), ...scatter(700, -40, 60, -1.7, -1.15, 0.35, 0.6, 506)], { h: 0.9, w: 0.7 }); G.add(C.grass);
  // land-company billboard
  const wood = std({ color: '#9A6A3A' }), b = new THREE.Group(); b.position.set(100, 0, -1.2); G.add(b); C.bx = 100;
  for (const s of [-1.1, 1.1]) b.add(box(0.13, 3.8, 0.13, wood, s, 1.9, -0.08, 0.02));
  const [bc, bg] = canvas(1024, 768); const gr = bg.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, '#2F6FE0'); gr.addColorStop(0.62, '#BFE0FF'); bg.fillStyle = gr; bg.fillRect(0, 0, 1024, 768); bg.fillStyle = '#E8B93C'; bg.fillRect(0, 560, 1024, 208);
  bg.fillStyle = '#FFFFFF'; for (const [x, y, r] of [[770, 460, 60], [840, 430, 80], [920, 470, 60]]) { bg.beginPath(); bg.arc(x, y, r, 0, 7); bg.fill(); } bg.strokeStyle = '#2F6FE0'; bg.lineWidth = 12; for (let i = 0; i < 5; i++) { bg.beginPath(); bg.moveTo(740 + i * 48, 540); bg.lineTo(722 + i * 48, 610); bg.stroke(); }
  bg.textAlign = 'center'; bg.textBaseline = 'middle'; bg.lineJoin = 'round'; for (const [t, s, y, f] of [['RAIN FOLLOWS', 128, 120, '#FFFFFF'], ['THE PLOW!', 158, 275, '#FFE45C'], ['LAND  $5 AN ACRE', 84, 682, '#7A2A1E']]) { bg.font = `900 ${s}px "Arial Black", Impact`; if (f !== '#7A2A1E') { bg.strokeStyle = '#1C2C5E'; bg.lineWidth = 22; bg.strokeText(t, 512, y, 940); } bg.fillStyle = f; bg.fillText(t, 512, y, 940); }
  bg.strokeStyle = '#7A3B22'; bg.lineWidth = 30; bg.strokeRect(15, 15, 994, 738);
  b.add(box(2.94, 2.24, 0.1, wood, 0, 2.75, 0, 0.03), plane(2.8, 2.1, lit(tex(bc), 0.15), 0, 2.75, 0.06));
  G.add(flat(40, 6, furrowTex('#7A4726', '#3E2212', 508, [7, 1.2], 4), 100, 0.02, -6), plants('grass', [...scatter(900, 90, 110, -14, -9, 0.7, 1.1, 509), ...scatter(260, 96, 104, -1.0, 0.0, 0.35, 0.6, 510)], { h: 0.9, w: 0.7 }));
  // meeting spot for Bennett and the farmers + native prairie patch
  G.add(flat(50, 7, furrowTex('#7A4726', '#3E2212', 511, [9, 1.4], 4), 160, 0.02, -5.5)); C.mx = 160; G.add(house(G, { x: 162.5, z: -24, rotY: -0.3, W: 6, D: 5, h: 3, wall: '#6E8FD0', roofMat: std({ map: corrugated('#8E3A32', 21), roughness: 0.6 }), seed: 512 }).group);
  G.add(plants('grass', [...scatter(1400, 148, 172, -14, -9.4, 0.8, 1.2, 513), ...scatter(420, 154, 166, 1.5, 2.6, 0.3, 0.5, 514)], { h: 0.9, w: 0.7 }), plants('wheat', scatter(900, 148, 172, -20, -15, 1, 1.3, 515)));
  C.px = 220; C.prairie = plants('grass', [...scatter(5200, 208, 232, -26, -0.55, 0.8, 1.35, 516), ...scatter(320, 217, 223, 0.25, 1.1, 0.4, 0.62, 517)], { h: 0.95, w: 0.75 }); G.add(C.prairie);
  return C;
}

// ---------- D. buried fence ----------
function buildFence(scene, roofMat) {
  const G = new THREE.Group(); scene.add(G); const D = { g: G }, r = rng(601);
  const geo = new THREE.PlaneGeometry(90, 50, 180, 100); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position;
  const hAt = (x, z) => 1.02 * Math.exp(-((z + 0.2) ** 2) / 5) * (0.93 + 0.07 * Math.sin(x * 0.8)) + 0.12 * Math.sin(x * 0.5 + z * 0.7) * Math.exp(-((z + 6) ** 2) / 60) + 0.018 * Math.sin(z * 9 + Math.sin(x * 1.3) * 1.5); D.hAt = hAt;
  for (let i = 0; i < p.count; i++) p.setY(i, hAt(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
  G.add(mesh(geo, std({ map: paintTex('#C98F52', 602, [16, 9], { var: 0.09 }), roughness: 1 }), { cast: false })); G.add(flat(900, 900, paintTex('#B9824A', 603, [80, 80]), 0, -0.05, 0));
  const wood = std({ map: plankTexture('#8E6A44', 604) }), wire = std({ color: '#3A2A20', roughness: 0.6 });
  for (let i = -6; i <= 6; i++) { const m = box(0.13, 1.5, 0.13, wood, i * 1.25, 0.62 + (r() - 0.5) * 0.06, -0.2, 0.02); m.rotation.z = (r() - 0.5) * 0.14; G.add(m); }
  for (const y of [1.22, 1.03]) { const w = mesh(new THREE.CylinderGeometry(0.014, 0.014, 17, 6), wire); w.rotation.z = Math.PI / 2; w.position.set(0, y, -0.12); G.add(w); for (let i = 0; i < 40; i++) { const b = box(0.012, 0.075, 0.012, wire, -8 + i * 0.4, y, -0.12, 0); b.rotation.z = 0.7; G.add(b); } }
  const sg = new THREE.Group(); sg.position.set(-0.62, 1.2, 0.0); sg.rotation.z = 0.07; G.add(sg); sg.add(box(0.94, 0.42, 0.04, wood, 0, 0, 0, 0.01), plane(0.88, 0.37, lit(signTexture([['KEEP OUT', 150, 108]], { w: 768, h: 216 * 1.5 * 0.99 | 0, bg: '#F3E2B8', fg: '#D7262E' }), 0.12), 0, 0, 0.027));
  house(G, { x: -3.4, z: -15, rotY: 0.4, W: 6, D: 5, h: 2.4, wall: '#E3B23C', roofMat, seed: 606 }).group.position.y = -0.7;
  const dune = mesh(new THREE.SphereGeometry(3.6, 32, 16), std({ map: paintTex('#C98F52', 607, [3, 2]), roughness: 1 })); dune.scale.set(1.5, 0.42, 1); dune.position.set(-1.6, 0, -11.6); G.add(dune);
  return D;
}

// ---------- E. ship at sea ----------
function buildShip(scene) {
  const G = new THREE.Group(); scene.add(G); const E = { g: G };
  const geo = new THREE.PlaneGeometry(500, 500, 160, 160); geo.rotateX(-Math.PI / 2);
  const [sc, sgx] = canvas(512, 512); paint(sgx, 512, 512, '#2C74B8', rng(701), { dabs: 380, size: [10, 46], var: 0.16 }); sgx.strokeStyle = 'rgba(230,245,255,0.55)'; sgx.lineWidth = 5; sgx.lineCap = 'round'; const wr = rng(702); for (let i = 0; i < 26; i++) { const x = wr() * 512, y = wr() * 512; sgx.beginPath(); sgx.moveTo(x, y); sgx.quadraticCurveTo(x + 18, y - 9, x + 40, y); sgx.stroke(); }
  const st = tex(sc, [46, 46]); const sea = mesh(geo, std({ map: st, roughness: 0.55 }), { cast: false }); G.add(sea); const bp = geo.attributes.position;
  const ship = new THREE.Group(); G.add(ship); E.ship = ship;
  const s = new THREE.Shape(); s.moveTo(-11, 0); s.quadraticCurveTo(-11.4, -2.0, -9, -2.1); s.lineTo(8, -2.1); s.quadraticCurveTo(11.5, -1.2, 13.4, 0); s.quadraticCurveTo(11.5, 1.2, 8, 2.1); s.lineTo(-9, 2.1); s.quadraticCurveTo(-11.4, 2.0, -11, 0);
  const hullOf = (h, y, mat) => { const e = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 20 }); e.rotateX(-Math.PI / 2); const m = mesh(e, mat); m.position.y = y; ship.add(m); return m; };
  hullOf(0.9, -0.5, std({ color: '#B23A33' })); hullOf(3.0, 0.4, std({ map: paintTex('#26407E', 703, [0.25, 0.25], { var: 0.07 }) })); hullOf(0.22, 3.4, std({ color: '#FBF8F1' }));
  const wh = std({ map: paintTex('#FBF8F1', 704, [1, 1], { var: 0.04 }) }), glass = std({ color: '#1E2E5E', roughness: 0.3 }), brown = std({ color: '#C98F52', roughness: 1 });
  ship.add(box(9.5, 1.9, 3.1, wh, -2.5, 4.5, 0, 0.06), box(6, 1.6, 2.7, wh, -2.2, 6.2, 0, 0.06), box(2.6, 1.3, 2.9, wh, 0.4, 7.5, 0, 0.06));
  for (let i = 0; i < 7; i++) for (const z of [1.57, -1.57]) ship.add(box(0.55, 0.55, 0.05, glass, -6.3 + i * 1.2, 4.6, z, 0.02)); for (let i = 0; i < 3; i++) ship.add(box(0.05, 0.5, 0.62, glass, 1.71, 7.6, -0.85 + i * 0.85, 0.02));
  for (const x of [-4.4, -1.9]) { ship.add(cyl(0.62, 0.68, 3.4, std({ color: '#D7262E' }), x, 8.5, 0, 28), cyl(0.64, 0.64, 0.6, std({ color: '#2A2C38' }), x, 10.1, 0, 28), cyl(0.65, 0.65, 0.3, std({ color: '#FBF8F1' }), x, 9.3, 0, 28)); }
  ship.add(cyl(0.09, 0.13, 6, std({ color: '#C98A4A' }), 7.2, 6.4, 0, 12)); for (let i = 0; i < 9; i++) { const pz = 2.13; ship.add(cyl(0.2, 0.2, 0.06, glass, -8 + i * 1.75, 2.0, pz, 18)).children.at(-1).rotation.x = Math.PI / 2; }
  // name on the starboard bow + drifts of prairie dirt on the decks
  const nm = plane(5.2, 1.04, new THREE.MeshStandardMaterial({ map: signTexture([['S.S. ATLANTIC', 168, 128]], { w: 1280, h: 256, bg: '#26407E', fg: '#FFFFFF', border: '#26407E' }), roughness: 0.9 }), 5.25, 2.75, 2.135); ship.add(nm);
  const drift = (x, y, z, sx, sy, sz) => { const m = mesh(new THREE.SphereGeometry(1, 24, 12, 0, 6.3, 0, Math.PI / 2), brown); m.position.set(x, y, z); m.scale.set(sx, sy, sz); ship.add(m); }; drift(6.0, 3.6, 0, 3.6, 0.6, 1.5); drift(-2.4, 7.0, 0, 2.4, 0.4, 1.2); drift(0.5, 8.15, 0, 1.3, 0.4, 1.3); drift(-6.6, 5.45, 0, 0.8, 0.35, 1.4);
  const foam = mesh(new THREE.TorusGeometry(1, 0.16, 8, 60), std({ color: '#F4FAFF' }), { cast: false }); foam.rotation.x = Math.PI / 2; foam.scale.set(12.4, 2.5, 1); foam.position.set(1, 0.06, 0); G.add(foam);
  E.animate = (t) => { for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), z = bp.getZ(i); bp.setY(i, -0.15 + 0.22 * Math.sin(x * 0.42 + t * 1.6) + 0.16 * Math.sin(z * 0.55 - t * 1.2 + x * 0.2)); } bp.needsUpdate = true; geo.computeVertexNormals(); ship.position.y = 0.12 * Math.sin(t * 1.3); ship.rotation.z = 0.014 * Math.sin(t * 1.1); foam.position.x = 1; };
  // deck close-up set, far along x
  const D = new THREE.Group(); D.position.set(120, 0, 0); G.add(D); E.dx = 120; E.deck = D; const deckY = 3;
  D.add(flat(30, 9, plankTexture('#C99A5E', 705), 0, deckY, 0)); D.children[0].material.map.repeat.set(8, 3); const rail = std({ color: '#FBF8F1', roughness: 0.6 });
  for (let i = -8; i <= 8; i++) D.add(cyl(0.035, 0.035, 1.05, rail, i * 0.8 + 0.4, deckY + 0.52, -1.5, 10)); for (const y of [0.4, 0.72, 1.05]) { const c = cyl(y > 1 ? 0.045 : 0.025, y > 1 ? 0.045 : 0.025, 16, y > 1 ? std({ color: '#C98A4A' }) : rail, 0, deckY + y, -1.5, 10); c.rotation.z = Math.PI / 2; D.add(c); }
  const buoy = new THREE.Group(); buoy.position.set(0.52, deckY + 0.62, -1.38); D.add(buoy); const to = mesh(new THREE.TorusGeometry(0.27, 0.085, 14, 40), std({ color: '#FBF8F1' })); buoy.add(to); for (let i = 0; i < 4; i++) { const a = mesh(new THREE.TorusGeometry(0.27, 0.089, 14, 10, 0.5), std({ color: '#D7262E' })); a.rotation.z = i * Math.PI / 2 + 0.5; buoy.add(a); }
  const dr = (x, z, sx, sy, sz) => { const m = mesh(new THREE.SphereGeometry(1, 24, 12, 0, 6.3, 0, Math.PI / 2), brown); m.position.set(x, deckY, z); m.scale.set(sx, sy, sz); D.add(m); }; dr(-0.9, -1.2, 0.9, 0.22, 0.4); dr(1.0, -1.1, 0.8, 0.3, 0.42); E.deckY = deckY;
  return E;
}

// ---------- F. Capitol ----------
function buildCapitol(scene) {
  const G = new THREE.Group(); scene.add(G); const F = { g: G }, st = std({ map: paintTex('#F6EEDC', 801, [2, 2], { var: 0.05 }) }), sh = std({ color: '#D9CFBB' }), gl = std({ color: '#33498C', roughness: 0.4 });
  G.add(flat(900, 900, paintTex('#6FAE4E', 802, [90, 90]), 0, 0, 0), flat(4.4, 40, paintTex('#E6D3A8', 803, [1, 8]), 0, 0.02, 4));
  const c = new THREE.Group(); c.position.set(0, 0, -34); G.add(c);
  for (let i = 0; i < 9; i++) c.add(box(13 - i * 0.35, 0.36, 7 - i * 0.62, i % 2 ? st : sh, 0, 0.18 + i * 0.36, 5.2 - i * 0.05, 0));
  c.add(box(15, 5.4, 9, st, 0, 5.8, -1.5, 0.05), box(44, 6.4, 7.5, st, 0, 3.6, -3.5, 0.05), box(16, 0.6, 10, sh, 0, 8.7, -1.4, 0.05), box(45, 0.5, 8.3, sh, 0, 6.95, -3.5, 0.05));
  for (let i = 0; i < 8; i++) c.add(cyl(0.34, 0.4, 5.0, st, -5.6 + i * 1.6, 5.7, 3.6, 16)); c.add(box(13.6, 0.6, 2, st, 0, 8.4, 3.4, 0.04));
  const ped = new THREE.Shape(); ped.moveTo(-6.8, 0); ped.lineTo(6.8, 0); ped.lineTo(0, 2.1); ped.closePath(); const pg = mesh(new THREE.ExtrudeGeometry(ped, { depth: 1.8, bevelEnabled: false }), st); pg.position.set(0, 8.7, 2.5); c.add(pg);
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) c.add(box(1.0, 2.2, 0.1, gl, s * (9 + i * 1.9), 4.2, 0.28, 0.03)); for (let i = 0; i < 7; i++) c.add(box(0.8, 2.8, 0.1, gl, -4.8 + i * 1.6, 5.6, 3.02, 0.03));
  c.add(cyl(5.2, 5.4, 1.4, st, 0, 9.7, -1.5, 40), cyl(4.1, 4.1, 3.6, sh, 0, 12.1, -1.5, 40), cyl(4.9, 4.9, 0.4, st, 0, 14.0, -1.5, 40)); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; c.add(cyl(0.2, 0.22, 3.4, st, Math.sin(a) * 4.6, 12.1, -1.5 + Math.cos(a) * 4.6, 10)); }
  const pts = [[4.2, 0], [4.25, 1.2], [4.05, 2.4], [3.5, 3.8], [2.6, 5.0], [1.6, 5.8], [1.15, 6.1]].map(([x, y]) => new THREE.Vector2(x, y)); const dome = mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(30), 48), st); dome.material = dome.material.clone(); dome.material.side = THREE.DoubleSide; dome.position.set(0, 14.2, -1.5); c.add(dome);
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rp = pts.map((v) => new THREE.Vector3(Math.sin(a) * (v.x + 0.03), v.y, Math.cos(a) * (v.x + 0.03))); const t = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), 20, 0.09, 6), sh); t.position.copy(dome.position); c.add(t); }
  c.add(cyl(1.0, 1.15, 2.0, st, 0, 21.2, -1.5, 20), cyl(1.25, 1.25, 0.2, sh, 0, 22.2, -1.5, 20)); { const k = mesh(new THREE.ConeGeometry(0.95, 1.2, 20), st); k.position.set(0, 22.9, -1.5); c.add(k); } c.add(cyl(0.16, 0.24, 1.6, std({ color: '#7FB07A' }), 0, 24.1, -1.5, 10));
  const tm = std({ map: paintTex('#4E8A47', 805) }), wood = std({ color: '#7A5436' }); for (const [x, z, s] of [[-5.2, -12, 1], [5.6, -14, 1.15], [-9, -20, 1.3], [9.5, -21, 1.3]]) { G.add(cyl(0.22 * s, 0.3 * s, 2.2 * s, wood, x, 1.1 * s, z, 10)); for (const [dx, dy, r] of [[0, 3.2, 1.5], [-0.9, 2.6, 1.05], [0.9, 2.7, 1.1]]) { const b = mesh(new THREE.IcosahedronGeometry(r * s, 3), tm); b.position.set(x + dx * s, dy * s, z); G.add(b); } }
  const sg = new THREE.Group(); sg.position.set(0.95, 0, 0.4); G.add(sg); F.sign = sg; sg.add(box(0.1, 2.0, 0.1, wood, 0, 1.0, -0.06, 0.02), box(1.6, 0.62, 0.07, wood, 0, 1.75, 0, 0.03), plane(1.52, 0.54, lit(signTexture([['WASHINGTON', 150, 128, '#26407E'], ['D.C.', 130, 278, '#D7262E']], { w: 1024, h: 364 }), 0.12), 0, 1.75, 0.045));
  return F;
}

// ---------- G. soil cutaway ----------
function buildSoil(scene) {
  const G = new THREE.Group(); scene.add(G); const O = { g: G }, Wd = 9, r = rng(901);
  const layer = (y0, y1, col, seed) => { const [c, g] = canvas(1024, 256); paint(g, 1024, 256, col, rng(seed), { dabs: 420, size: [6, 30], var: 0.14 }); for (let i = 0; i < 26; i++) { g.fillStyle = shade(col, 1.5); g.strokeStyle = shade(col, 0.55); g.lineWidth = 4; const q = rng(seed * 7 + i); g.beginPath(); g.ellipse(q() * 1024, q() * 256, 7 + q() * 13, 5 + q() * 8, q() * 3, 0, 7); g.fill(); g.stroke(); } const t = tex(c, [Wd / 4, 1]); const m = box(Wd, y0 - y1, 3, lit(t, 0.16), 0, (y0 + y1) / 2, -1.5, 0); G.add(m); return m; };
  layer(-0.42, -1.25, '#8A5528', 903); layer(-1.25, -2.35, '#A66E3C', 904); layer(-2.35, -3.6, '#C48E62', 905); layer(-3.6, -7, '#B07C54', 906);
  // topsoil in chunks that can lift away
  const [tc, tg] = canvas(1024, 256); paint(tg, 1024, 256, '#5A3420', rng(902), { dabs: 420, size: [6, 26], var: 0.2 }); const tt = tex(tc); O.chunks = [];
  const n = 12, cw = 0.42; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * cw; const t2 = tt.clone(); t2.repeat.set(0.12, 1); t2.offset.x = i * 0.083; const m = box(cw + 0.004, 0.42, 3, lit(t2, 0.16), x, -0.21, -1.5, 0); m.userData = { x, y: -0.21, d: r(), i }; G.add(m); O.chunks.push(m); }
  for (const s of [-1, 1]) G.add(box(3, 0.42, 3, lit(tt, 0.16), s * (n * cw / 2 + 1.5), -0.21, -1.5, 0));
  G.add(flat(200, 60, paintTex('#A5703E', 907, [20, 6]), 0, -0.44, -33));
  // grass per chunk + roots
  const gt = plantTexture('grass'); O.tufts = []; for (let i = 0; i < 34; i++) { const x = (i / 33 - 0.5) * 4.9, m = plane(0.5, 0.62, std({ map: gt, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 1, emissive: '#FFFFFF', emissiveMap: gt, emissiveIntensity: 0.12 }), x, 0.27, -0.08 - (i % 3) * 0.12); m.geometry.translate(0, 0, 0); m.userData = { x, y: 0.27 }; G.add(m); O.tufts.push(m); }
  const [rc, rg] = canvas(1400, 1800); rg.lineCap = 'round'; const q = rng(909), px = 1400 / 3.6;       // 3.6 m wide × 4.63 m deep
  const root = (x, y, len, w, a, dep) => { let segs = []; for (let k = 0; k < 14; k++) { const nx = x + Math.cos(a) * len / 14, ny = y + Math.sin(a) * len / 14; segs.push([x, y, nx, ny, w * (1 - k / 15)]); x = nx; y = ny; a += (q() - 0.5) * 0.42; a += (Math.PI / 2 - a) * 0.12; if (dep && k % 3 === 1) segs = segs.concat(root(x, y, len * (0.25 + q() * 0.22), w * 0.5, a + (q() > 0.5 ? 1 : -1) * (0.6 + q() * 0.5), dep - 1)); } return segs; };
  let all = []; for (let i = 0; i < 13; i++) all = all.concat(root(70 + i * 105 + (q() - 0.5) * 40, 0, (2.55 + q() * 0.75) * px, 15 + q() * 6, Math.PI / 2 + (q() - 0.5) * 0.3, 2));
  for (const [ex, col] of [[9, '#4A2A16'], [0, '#FBF3DC']]) { rg.strokeStyle = col; for (const [a, b, c, d, w] of all) { rg.lineWidth = w + ex; rg.beginPath(); rg.moveTo(a, b); rg.lineTo(c, d); rg.stroke(); } }
  const rt = tex(rc), rm = new THREE.ShaderMaterial({ transparent: true, uniforms: { map: { value: rt }, grow: { value: 1 }, cut: { value: 0 }, wither: { value: 0 }, tint: { value: new THREE.Color('#FFFFFF') } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 vUv; uniform sampler2D map; uniform float grow,cut,wither; uniform vec3 tint; void main(){ vec4 c=texture2D(map,vUv); float d=(1.-vUv.y)*4.63; if(d>grow*4.7*(.87+.13*sin(vUv.x*43.))) discard; if(cut>0. && d<.44 && vUv.x<cut) discard; vec3 k=mix(c.rgb, vec3(.30,.17,.08), wither*.75); gl_FragColor=vec4(k*tint*.93, c.a*(1.-wither*.35)); }' });
  const roots = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.63), rm); roots.geometry.translate(0, -4.63 / 2, 0); roots.position.set(-0.35, 0, 0.03); G.add(roots); O.roots = rm.uniforms;
  // 6 ft man silhouette + ruler
  const [mc, mg] = canvas(512, 1024); const man = (col, ex) => { mg.strokeStyle = col; mg.fillStyle = col; mg.lineWidth = 34 + ex; mg.lineCap = 'round'; const L = (...p) => { mg.beginPath(); mg.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) mg.lineTo(p[i], p[i + 1]); mg.stroke(); }; mg.beginPath(); mg.arc(256, 150, 122 + ex / 2, 0, 7); mg.fill(); mg.beginPath(); mg.roundRect(168 - ex / 2, 286 - ex / 2, 176 + ex, 380 + ex, 70); mg.fill(); L(214, 640, 200, 985); L(298, 640, 312, 985); L(180, 340, 110, 500, 120, 620); L(332, 340, 402, 500, 392, 620); }; man('#141414', 26); man('#FFF6DE', 0);
  const mt = tex(mc); O.man = plane(0.915, 1.83, new THREE.MeshBasicMaterial({ map: mt, color: '#D2D2D2', transparent: true, alphaTest: 0.05 }), 0.62, -1.05, 0.07); G.add(O.man);
  const [uc, ug] = canvas(160, 1024); ug.fillStyle = '#FFE45C'; ug.fillRect(0, 0, 160, 1024); ug.strokeStyle = '#141414'; ug.lineWidth = 14; ug.strokeRect(7, 7, 146, 1010); ug.fillStyle = '#141414'; ug.font = '900 78px "Arial Black", Impact'; ug.textAlign = 'center'; ug.textBaseline = 'middle'; for (let i = 0; i <= 6; i++) { const y = 1024 - i * 1024 / 6; ug.fillRect(0, y - 5, 70, 10); if (i) ug.fillText(String(i), 112, y + 62); }
  O.ruler = plane(0.26, 1.83, new THREE.MeshBasicMaterial({ map: tex(uc), color: '#D8D8D8' }), 1.16, -1.05, 0.075); G.add(O.ruler); O.tag = plane(0.56, 0.24, new THREE.MeshBasicMaterial({ map: signTexture([['6 FT', 150, 104]], { w: 448, h: 192, bg: '#FFF6DE', fg: '#D7262E', border: '#141414' }) }), 1.0, -0.02 - 0.2, 0.09); O.tag.visible = false; G.add(O.tag);
  // SOD sign staked in the turf
  const sg = new THREE.Group(); sg.position.set(-0.55, 0, -0.35); G.add(sg); const wood = std({ color: '#9A6A3A' }); sg.add(box(0.08, 1.2, 0.06, wood, 0, 0.55, -0.05, 0.01), box(1.02, 0.56, 0.05, wood, 0, 1.12, 0, 0.02), plane(0.94, 0.48, lit(signTexture([['SOD', 250, 138, '#3F7A2C']], { w: 512, h: 262 }), 0.15), 0, 1.12, 0.035)); O.sign = sg;
  return O;
}

// ---------- H. storm map insert ----------
function buildMap(scene) {
  const G = new THREE.Group(); scene.add(G); const M = { g: G }; const wood = std({ map: plankTexture('#8A4A2A', 950) });
  G.add(plane(12, 12, std({ map: paintTex('#2F8F82', 951, [3, 3], { var: 0.05 }) }), 0, 0, -0.12), box(2.5, 1.86, 0.08, wood, 0, 0, -0.03, 0.03));
  const [c, g] = canvas(1440, 1050); paint(g, 1440, 1050, '#8FC1E8', rng(952), { dabs: 200, var: 0.05 });
  const us = [[90, 130], [470, 150], [760, 150], [840, 200], [905, 180], [930, 260], [1000, 250], [1090, 250], [1180, 190], [1290, 110], [1335, 170], [1260, 250], [1235, 340], [1195, 420], [1165, 480], [1200, 560], [1130, 650], [1085, 730], [1120, 860], [1090, 910], [1040, 800], [950, 770], [840, 800], [760, 790], [690, 900], [620, 830], [560, 760], [430, 740], [330, 730], [200, 690], [120, 540], [70, 360]];
  g.lineJoin = 'round'; g.beginPath(); us.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.save(); g.clip(); paint(g, 1440, 1050, '#F0D69A', rng(953), { dabs: 420, var: 0.06 }); g.strokeStyle = 'rgba(122,72,38,0.45)'; g.lineWidth = 4; for (const x of [330, 520, 860, 1010]) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x + 12, 960); g.stroke(); } for (const y of [290, 430, 600]) { g.beginPath(); g.moveTo(0, y); g.lineTo(1440, y + 14); g.stroke(); } g.restore(); g.beginPath(); us.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.strokeStyle = '#3A2216'; g.lineWidth = 12; g.stroke();
  g.fillStyle = '#E3B23C'; g.strokeStyle = '#3A2216'; g.lineWidth = 9; g.fillRect(535, 440, 250, 142); g.strokeRect(535, 440, 250, 142); g.fillStyle = '#7A2A1E'; g.font = '900 52px "Arial Black", Impact'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KANSAS', 660, 513, 226);
  const star = (x, y, R) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? R * 0.45 : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.stroke(); }; g.fillStyle = '#D7262E'; star(1172, 440, 46); g.font = '900 74px "Arial Black", Impact'; g.lineWidth = 16; g.strokeStyle = '#FFFFFF'; g.strokeText('D.C.', 1268, 520); g.fillStyle = '#26407E'; g.fillText('D.C.', 1268, 520);
  const mt = tex(c); G.add(plane(2.36, 1.72, lit(mt, 0.02, { color: '#D6D6D6' }), 0, 0, 0.02)); M.toMap = (px, py) => [(px / 1440 - 0.5) * 2.36, (0.5 - py / 1050) * 1.72];
  const [bc, bg] = canvas(512, 512); const br = rng(954); for (const [col, R0, n] of [['#4A2814', 165, 15], ['#8A5428', 140, 14], ['#B87B42', 96, 11], ['#D9A868', 46, 7]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283; bg.fillStyle = col; bg.beginPath(); bg.arc(256 + Math.cos(a) * R0, 256 + Math.sin(a) * R0 * 0.8, R0 * 0.42 + br() * 14, 0, 7); bg.fill(); if (i === 0) { bg.beginPath(); bg.ellipse(256, 256, R0 * 1.1, R0 * 0.9, 0, 0, 7); bg.fill(); } }
  bg.strokeStyle = '#4A2814'; bg.lineWidth = 15; bg.lineCap = 'round'; bg.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.24, q = 8 + i * 1.9; bg.lineTo(256 + Math.cos(a) * q, 256 + Math.sin(a) * q * 0.8); } bg.stroke();
  const bt = tex(bc); M.blob = plane(0.62, 0.62, new THREE.MeshBasicMaterial({ map: bt, transparent: true, alphaTest: 0.05 }), 0, 0, 0.07); G.add(M.blob);
  M.dots = []; for (let i = 0; i < 9; i++) { const d = mesh(new THREE.CircleGeometry(0.018, 16), new THREE.MeshBasicMaterial({ color: '#D7262E' }), { cast: false }); d.position.z = 0.045; G.add(d); M.dots.push(d); }
  const tg = new THREE.Group(); G.add(tg); M.telegram = tg; tg.add(plane(1.3, 0.62, lit(signTexture([['TELEGRAM', 62, 62, '#26407E'], ['STORM ROLLING EAST', 92, 178, '#D7262E']], { w: 900, h: 270, bg: '#F2E2B4', border: '#A8623A' }), 0.02, { color: '#D0D0D0' }), 0, 0, 0)); tg.children[0].scale.y = 0.39 / 0.62; tg.add(box(0.05, 0.05, 0.05, std({ color: '#D7262E' }), 0, 0.16, 0.03, 0.02));
  return M;
}

function buildClouds(scene) { const g = new THREE.Group(); scene.add(g); const mats = []; [[-90, 74, -300, 90], [70, 118, -320, 120], [10, 52, -340, 70], [150, 62, -300, 90], [-170, 128, -310, 120], [-30, 165, -300, 100]].forEach(([x, y, z, s], i) => { const [c, q] = canvas(512, 256), r = rng(33 + i); for (const [col, dy] of [['#BFD6F4', 14], ['#FFFFFF', 0]]) { q.fillStyle = col; const rr = rng(33 + i); for (let k = 0; k < 9; k++) { const R = 32 + rr() * 34 * Math.sin((k + 1) / 10 * Math.PI) + 12; q.beginPath(); q.arc(70 + k * 46, 168 - R * 0.55 + dy, R, 0, 7); q.fill(); } q.fillRect(70, 150 + dy, 370, 40); } const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s / 2), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, fog: false })); m.position.set(x, y, z); g.add(m); mats.push(m.material); });
  return { g, set(op, color, t) { g.visible = op > 0.01; g.position.x = t * 0.8; mats.forEach((m) => { m.opacity = op; m.color.set(color); }); } }; }

export function buildWorld(scene) {
  const W = {};
  // sky dome
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#2F6FE0') }, bot: { value: new THREE.Color('#BFE0FF') } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top, bot; varying vec3 vP; void main(){ float k = smoothstep(-0.05, 0.6, vP.y); gl_FragColor = vec4(mix(bot, top, k), 1.); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), skyMat); scene.add(sky); W.skyMat = skyMat; W.sky = sky;

  // sun disc + rotating ray-burst card
  W.sunDir = new THREE.Vector3(0.62, 0.62, 0.48).normalize();
  const [rc, rg] = canvas(1024, 1024);
  for (let i = 0; i < 18; i++) {
    const a0 = (i / 18) * Math.PI * 2, a1 = a0 + Math.PI / 18;
    const grd = rg.createRadialGradient(512, 512, 40, 512, 512, 512);
    grd.addColorStop(0, 'rgba(255,240,190,0.55)'); grd.addColorStop(1, 'rgba(255,240,190,0)');
    rg.fillStyle = grd; rg.beginPath(); rg.moveTo(512, 512); rg.arc(512, 512, 512, a0, a1); rg.closePath(); rg.fill();
  }
  const glow = rg.createRadialGradient(512, 512, 0, 512, 512, 330); glow.addColorStop(0, 'rgba(255,250,220,0.9)'); glow.addColorStop(1, 'rgba(255,230,160,0)');
  rg.fillStyle = glow; rg.fillRect(0, 0, 1024, 1024);
  const rays = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex(rc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFF6D8').multiplyScalar(4), fog: false }));
  const sunG = new THREE.Group(); sunG.add(rays); sunG.add(sunDisc); sunDisc.position.z = 0.1; scene.add(sunG);
  W.sun = { group: sunG, rays, disc: sunDisc };


  const roof = std({ map: corrugated('#8E3A32', 21), roughness: 0.55, metalness: 0.3 });
  W.clouds = buildClouds(scene); W.storm = buildStorm(scene); W.dust = buildDust(scene); W.rain = buildRain(scene);
  W.room = buildRoom(scene); W.plains = buildPlains(scene, roof); W.field = buildField(scene); W.fence = buildFence(scene, roof); W.ship = buildShip(scene); W.capitol = buildCapitol(scene); W.soil = buildSoil(scene); W.map = buildMap(scene);
  const sets = ['room', 'plains', 'field', 'fence', 'ship', 'capitol', 'soil', 'map'];
  W.show = (name) => sets.forEach((s) => { W[s].g.visible = s === name; });
  W.wind = (t, sway = 0.16) => plantMats.forEach((m) => { m.userData.uT.value = t; m.userData.uSway.value = sway; });
  return W;
}
export { SEN_X, SEN_Y, SEN_Z };
