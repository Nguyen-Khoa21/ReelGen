// Variant B "Sunlit Stylized" desert town (STYLE_GUIDE §3.1, §3.3). Real 3D, painted textures, high roughness.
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

// Strata vertex colours (Variant B §3.5)
const BANDS = ['#8E2F3A', '#C9452B', '#E3772F', '#F2A54A', '#D9653A', '#B23A33'].map(h => new THREE.Color(h));
function paintStrata(geo, bandHeight = 2.6) {
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const warp = Math.sin(x * 0.15) * 0.6 + Math.sin(z * 0.31 + x * 0.07) * 0.4;
    const k = Math.floor((y + warp) / bandHeight), c = BANDS[((k % BANDS.length) + BANDS.length) % BANDS.length];
    const s = 0.9 + 0.1 * Math.sin(y * 3.0 + x);
    col.set([c.r * s, c.g * s, c.b * s], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

export const HEAT = ['#000000', '#6A2BD9', '#E83FB4', '#FF9A2E', '#FFE45C'].map(h => new THREE.Color(h));
export function setHeat(mat, heat) {
  const f = THREE.MathUtils.clamp(heat, 0, 1) * (HEAT.length - 1), i = Math.min(Math.floor(f), HEAT.length - 2);
  mat.emissive.copy(HEAT[i]).lerp(HEAT[i + 1], f - i);
  mat.emissiveIntensity = THREE.MathUtils.lerp(0.0, 2.2, heat);
}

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

  // ground + street
  const ground = mesh(new THREE.PlaneGeometry(900, 900), std({ map: sandTexture(3), roughness: 1 }), { cast: false });
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const street = mesh(new THREE.PlaneGeometry(120, 7.5), std({ map: streetTexture(5), roughness: 1 }), { cast: false });
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0.01, 9.5); scene.add(street);

  // mesas (banded strata) ring the town
  const mr = rng(11);
  const mesaSpots = [[-40, -120], [35, -150], [110, -90], [-120, -60], [140, 20], [-150, 40], [70, -200], [-60, -210], [10, 150], [-90, 160], [120, 130]];
  for (const [mx, mz] of mesaSpots) {
    const R = 18 + mr() * 22, Hh = 22 + mr() * 26;
    const geo = new THREE.CylinderGeometry(R * 0.85, R * 1.15, Hh, 48, 24);
    const p = geo.attributes.position, seed = mr() * 10;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
      const n = 1 + 0.09 * Math.sin(a * 5 + seed) + 0.05 * Math.sin(a * 13 + y * 0.2 + seed) + 0.03 * Math.sin(y * 0.9 + a * 3);
      if (Math.abs(y - Hh / 2) > 0.01) { p.setX(i, x * n); p.setZ(i, z * n); } else { p.setX(i, x * n * 0.98); p.setZ(i, z * n * 0.98); }
    }
    geo.translate(0, Hh / 2, 0); paintStrata(geo); geo.computeVertexNormals();
    const m = mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), { cast: false });
    m.position.set(mx, -1, mz); scene.add(m);
  }

  // shared roof materials
  W.roofHot = std({ map: corrugated('#8E3A32', 21), emissiveMap: corrugated('#FFFFFF', 22), roughness: 0.55, metalness: 0.35, emissive: '#000000' });
  W.roofWhite = std({ map: corrugated('#F4F1EA', 23), roughness: 0.4, metalness: 0.1 });
  W.roofRust = std({ map: corrugated('#8E3A32', 21), roughness: 0.55, metalness: 0.35 });

  // HERO house (origin, faces +z). Front slab is split into white (painted) + rust (not yet).
  const hero = house(scene, { x: 0, z: 0, W: 6, D: 5, h: 3, wall: '#2F9C8C', roofMat: W.roofWhite, seed: 2, door: '#C0392B' });
  const front = hero.slabs[0];
  front.visible = false;
  const rustPart = mesh(new THREE.BoxGeometry(1, hero.T, hero.L), W.roofRust); rustPart.rotation.copy(front.rotation); rustPart.position.copy(front.position);
  const whitePart = mesh(new THREE.BoxGeometry(1, hero.T, hero.L), W.roofWhite); whitePart.rotation.copy(front.rotation); whitePart.position.copy(front.position);
  hero.group.add(rustPart, whitePart);
  hero.slabs[1].material = W.roofRust;
  W.hero = hero;
  W.setPaint = (p) => {               // p: 0..1 of the front slab painted white, left → right
    const x0 = -hero.ow / 2, xs = x0 + hero.ow * THREE.MathUtils.clamp(p, 0.001, 0.999);
    whitePart.scale.x = xs - x0; whitePart.position.x = (x0 + xs) / 2;
    rustPart.scale.x = hero.ow / 2 - xs; rustPart.position.x = (xs + hero.ow / 2) / 2;
    hero.slabs[1].material = p >= 1 ? W.roofWhite : W.roofRust;
  };
  // roof surface height at local (x, z) on the front slab
  W.roofY = (z) => hero.h + (hero.D / 2 - z) * Math.tan(TH) + 0.18 + 0.05;

  // ladder + paint bucket with a big label
  const wood = std({ color: '#9A6A3A' });
  const lad = new THREE.Group(); lad.position.set(2.4, 0, 3.4); lad.rotation.x = -0.32; hero.group.add(lad);
  for (const sx of [-0.25, 0.25]) { const r = mesh(new THREE.BoxGeometry(0.07, 3.6, 0.07), wood); r.position.set(sx, 1.8, 0); lad.add(r); }
  for (let i = 0; i < 9; i++) { const r = mesh(new THREE.BoxGeometry(0.5, 0.05, 0.06), wood); r.position.set(0, 0.3 + i * 0.38, 0); lad.add(r); }
  const bucket = new THREE.Group(); hero.group.add(bucket);
  const bk = mesh(new THREE.CylinderGeometry(0.26, 0.22, 0.42, 28), std({ color: '#C9CFDD', metalness: 0.6, roughness: 0.35 }));
  bk.position.y = 0.21; bucket.add(bk);
  const paintTop = mesh(new THREE.CircleGeometry(0.245, 28), std({ color: '#FFFFFF', roughness: 0.3 })); paintTop.rotation.x = -Math.PI / 2; paintTop.position.y = 0.4; bucket.add(paintTop);
  const label = mesh(new THREE.CylinderGeometry(0.245, 0.235, 0.2, 28, 1, true, -0.9, 1.8),
    std({ map: signTexture([['WHITE', 150, 128, '#1E4FD6']], { w: 512, h: 256, bg: '#FFFFFF', border: '#1E4FD6' }) }));
  label.position.y = 0.2; bucket.add(label);
  W.bucket = bucket;

  // neighbours: same side and across the street
  const walls = ['#E3B23C', '#C9452B', '#6E8FD0', '#B98B5E', '#D9653A', '#7FB07A'];
  W.others = [];
  [[-8.8, 0, 0], [19.2, 0, 0], [-17.6, 0, 0], [28, 0, 0], [-26.4, 0, 0], [-6, 21, Math.PI], [6, 21, Math.PI], [-16, 21, Math.PI], [16, 21, Math.PI], [26, 21, Math.PI]]
    .forEach(([x, z, r], i) => W.others.push(house(scene, { x, z, rotY: r, W: 5.5 + (i % 3) * 0.5, D: 5, h: 2.8 + (i % 2) * 0.4, wall: walls[i % walls.length], roofMat: W.roofHot, seed: 30 + i })));

  // HARDWARE shop next door (faces the street, sunlit): false-front facade + porch awning
  const shop = new THREE.Group(); shop.position.set(9.8, 0, -0.6); scene.add(shop);
  const shopWall = std({ map: plankTexture('#B9773E', 40) });
  const sb = mesh(new RoundedBoxGeometry(7, 3.6, 6, 3, 0.08), shopWall); sb.position.y = 1.8; shop.add(sb);
  const facade = mesh(new RoundedBoxGeometry(7.4, 4.9, 0.3, 2, 0.06), shopWall); facade.position.set(0, 2.45, 3.05); shop.add(facade);
  const sign = mesh(new THREE.PlaneGeometry(6.2, 1.55), std({ map: signTexture([["HANK'S HARDWARE", 112, 100], ['FENCE PAINT  5¢', 64, 186, '#1E4FD6']], { w: 1024, h: 256 }) }), { cast: false });
  sign.position.set(0, 3.95, 3.22); shop.add(sign);
  const sdoor = mesh(new RoundedBoxGeometry(1.2, 2.3, 0.1, 2, 0.04), std({ color: '#3B6FB6' })); sdoor.position.set(0, 1.15, 3.22); shop.add(sdoor);
  for (const sx of [-1, 1]) {
    const win = mesh(new THREE.PlaneGeometry(1.7, 1.5), std({ color: '#2B3F7A', roughness: 0.2, metalness: 0.2 }), { cast: false }); win.position.set(sx * 2.3, 1.6, 3.22); shop.add(win);
    const post = mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.8, 10), wood); post.position.set(sx * 3.4, 1.4, 5.2); shop.add(post);
  }
  const awn = mesh(new THREE.BoxGeometry(7.6, 0.12, 2.3), std({ map: corrugated('#D7262E', 41), roughness: 0.6 })); awn.position.set(0, 2.88, 4.3); awn.rotation.x = 0.12; shop.add(awn);
  const deck = mesh(new THREE.BoxGeometry(7.8, 0.22, 2.4), std({ map: plankTexture('#A0703F', 42) })); deck.position.set(0, 0.11, 4.3); shop.add(deck);
  W.shop = shop;

  // INSERT board on the facade (left of door): calendar + 3D thermometer
  const board = new THREE.Group(); board.position.set(-3.0, 2.15, 3.27); shop.add(board);   // shop-local, faces the street (+z)
  board.add(mesh(new RoundedBoxGeometry(0.72, 1.16, 0.06, 2, 0.02), std({ color: '#6B4426' })));
  const [cc, cg] = canvas(512, 512);
  cg.fillStyle = '#FFFFFF'; cg.fillRect(0, 0, 512, 512); cg.fillStyle = '#D7262E'; cg.fillRect(0, 0, 512, 140);
  cg.fillStyle = '#FFFFFF'; cg.font = '900 98px "Arial Black", Impact'; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText('AUGUST', 256, 74);
  cg.fillStyle = '#141414'; cg.font = '900 40px Arial';
  for (let i = 0; i < 31; i++) { const col = i % 7, row = Math.floor(i / 7); cg.fillText(String(i + 1), 46 + col * 70, 182 + row * 72); }
  cg.strokeStyle = '#D7262E'; cg.lineWidth = 9; cg.beginPath(); cg.arc(46 + 6 * 70, 182 + 2 * 72, 34, 0, 7); cg.stroke();
  const calTex = tex(cc);   // emissive copy of the print keeps the insert readable in the awning shade + heat grade
  const cal = mesh(new THREE.PlaneGeometry(0.58, 0.58), std({ map: calTex, emissiveMap: calTex, emissive: '#FFFFFF', emissiveIntensity: 0.3, roughness: 0.95 }), { cast: false }); cal.position.set(0, 0.255, 0.036); board.add(cal);
  const [tc, tg] = canvas(256, 512);
  tg.fillStyle = '#F4F1EA'; tg.fillRect(0, 0, 256, 512); tg.fillStyle = '#141414'; tg.font = '900 34px Arial'; tg.textAlign = 'right'; tg.textBaseline = 'middle';
  for (let i = 0; i <= 6; i++) { const y = 470 - i * 64; tg.fillRect(150, y - 3, 46, 6); tg.fillText(String(60 + i * 10), 140, y); }
  tg.fillStyle = '#D7262E'; tg.font = '900 40px "Arial Black"'; tg.textAlign = 'center'; tg.fillText('°F', 128, 30);
  // thermometer plate sits BELOW the calendar (no overlap): two coplanar planes overlapping z-fight and shimmer
  const PT = -0.04, PH = 0.5;                                     // plate top edge, plate height (board-local m)
  const tickY = (f) => PT - (470 - (f - 60) * 6.4) / 512 * PH;    // canvas tick y = 470 - (f-60)/10*64
  const thTex = tex(tc);
  const tplate = mesh(new THREE.PlaneGeometry(0.3, PH), std({ map: thTex, emissiveMap: thTex, emissive: '#FFFFFF', emissiveIntensity: 0.3 }), { cast: false });
  tplate.position.set(0, PT - PH / 2, 0.036); board.add(tplate);
  const base = tickY(60) - 0.004, tubeTop = tickY(124);
  const tube = mesh(new THREE.CylinderGeometry(0.018, 0.018, tubeTop - base, 16), std({ color: '#FFFFFF', roughness: 0.15, transparent: true, opacity: 0.45, depthWrite: false }), { cast: false });
  tube.position.set(0.075, (tubeTop + base) / 2, 0.06); tube.renderOrder = 2; board.add(tube);
  const merc = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 12), std({ color: '#E01E2A', emissive: '#E01E2A', emissiveIntensity: 0.4 }), { cast: false });
  merc.geometry.translate(0, 0.5, 0); merc.position.set(0.075, base, 0.06); board.add(merc);
  const bulb = mesh(new THREE.SphereGeometry(0.032, 16, 12), merc.material, { cast: false }); bulb.position.set(0.075, base - 0.004, 0.06); board.add(bulb);
  W.board = board; W.setMercury = (f) => { merc.scale.y = Math.max(0.01, tickY(f) - base); };

  // water tower, cacti, fence
  const tw = new THREE.Group(); tw.position.set(-15, 0, -9); scene.add(tw);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = mesh(new THREE.CylinderGeometry(0.12, 0.15, 7, 8), wood); l.position.set(a * 1.4, 3.5, b * 1.4); tw.add(l); }
  const tank = mesh(new THREE.CylinderGeometry(2.3, 2.3, 3, 28), std({ map: plankTexture('#8E5A34', 50) })); tank.position.y = 8.5; tw.add(tank);
  const cone = mesh(new THREE.ConeGeometry(2.6, 1.4, 28), std({ color: '#5A5F6B', metalness: 0.5, roughness: 0.45 })); cone.position.y = 10.7; tw.add(cone);
  const cactusMat = std({ color: '#4E8A47', roughness: 0.8 });
  const cr = rng(77);
  for (let i = 0; i < 26; i++) {
    const a = cr() * Math.PI * 2, d = 26 + cr() * 50, c = new THREE.Group();
    c.position.set(Math.cos(a) * d, 0, Math.sin(a) * d * 0.8 - 10); { const px = c.position.x, pz = c.position.z; if (Math.abs(pz - 9.5) < 6 || (Math.abs(px) < 33 && (Math.abs(pz) < 4.5 || Math.abs(pz - 21) < 4.5)) || Math.hypot(px + 15, pz + 9) < 4) continue; }
    const hh = 1.6 + cr() * 2.2, tr = mesh(new THREE.CapsuleGeometry(0.32, hh, 6, 12), cactusMat); tr.position.y = hh / 2 + 0.3; c.add(tr);
    for (const sx of [-1, 1]) if (cr() > 0.35) { const arm = mesh(new THREE.CapsuleGeometry(0.2, 0.7, 6, 10), cactusMat); arm.position.set(sx * 0.55, hh * 0.55, 0); c.add(arm);
      const el = mesh(new THREE.CapsuleGeometry(0.2, 0.3, 6, 10), cactusMat); el.rotation.z = Math.PI / 2; el.position.set(sx * 0.35, hh * 0.35, 0); c.add(el); }
    scene.add(c);
  }
  const picket = std({ color: '#F4EAD6' });
  for (let i = 0; i < 16; i++) { const p = mesh(new THREE.BoxGeometry(0.14, 1.0, 0.06), picket); p.position.set(-3.6 + i * 0.3 - 6.2, 0.5, 4.4); scene.add(p); }
  const rail = mesh(new THREE.BoxGeometry(4.8, 0.1, 0.05), picket); rail.position.set(-7.55, 0.7, 4.37); scene.add(rail);

  // heat-shimmer wisps above the hot roofs
  const [wc, wg] = canvas(128, 128); const wgrd = wg.createRadialGradient(64, 64, 0, 64, 64, 64);
  wgrd.addColorStop(0, 'rgba(255,235,200,0.9)'); wgrd.addColorStop(1, 'rgba(255,235,200,0)'); wg.fillStyle = wgrd; wg.fillRect(0, 0, 128, 128);
  const wispTex = tex(wc); W.wisps = [];
  const wr = rng(99);
  for (const hs of W.others) for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: wispTex, transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, fog: false }));
    const lx = (wr() - 0.5) * hs.W, lz = (wr() - 0.5) * hs.D * 0.8; const v = new THREE.Vector3(lx, hs.h + hs.gableH * 0.6, lz);
    hs.group.localToWorld(v); sp.userData = { base: v, ph: wr() * 3, s: 0.8 + wr() * 1.2 }; sp.visible = false; scene.add(sp); W.wisps.push(sp);
  }
  W.setWisps = (heat, t) => {
    for (const sp of W.wisps) {
      const u = sp.userData, k = ((t * 0.55 + u.ph) % 3) / 3;
      sp.visible = heat > 0.05;
      sp.position.set(u.base.x + Math.sin(t * 2 + u.ph * 4) * 0.3, u.base.y + k * 3.2, u.base.z);
      sp.scale.setScalar(u.s * (0.6 + k * 1.4)); sp.material.opacity = heat * 0.32 * Math.sin(k * Math.PI);
    }
  };
  return W;
}
