// "Lịch Sử Diệu Kỳ" channel art: profile picture and banner, built from the cast and engine of films/dau-ho-quyen (imported, never changed).
import * as E from '/films/dau-ho-quyen/src/engine.js';
import { THREE, rng, tex, std, lit, mesh, box, cyl, plane, flat, paintTex, plankTexture } from '/films/dau-ho-quyen/src/kit.js';
import { setTint, makePuppet, part, canvas2d, toTexture, INK } from '/films/dau-ho-quyen/src/puppets.js';
import { makeElephant, makeTiger, makeRat, putRat, tintAnimals } from '/films/dau-ho-quyen/src/animals.js';
import * as D from '/films/dau-ho-quyen/src/dress.js';

const RED = '#C4202B', DEEP = '#8E1420', GOLD = '#F3B52A', PALE = '#FFE08A', FONT = '"Segoe UI Black"';
const world = E.initWorld({}), scene = E.scene;
// The film engine is fixed at 9:16; here every still brings its own size.
let OUT = [1, 1]; const cam = E.camera, setView = cam.setViewOffset.bind(cam); cam.setViewOffset = () => setView(OUT[0], OUT[1], 0, 0, OUT[0], OUT[1]);
const still = (setup, w, h, bloom) => { OUT = [w, h]; cam.aspect = w / h; return E.renderStill(setup, w, h, bloom); };
const group = () => { const g = new THREE.Group(); g.visible = false; scene.add(g); return g; };

// ---------- cast ----------
const king = makePuppet({ kind: 'king', hat: 'crown', mustache: true, seed: 3, scale: 1.05 });
const official = makePuppet({ kind: 'linen', hat: 'pith', mustache: 'walrus', monocle: true, seed: 5, scale: 1.05 }), catcher = makePuppet({ kind: 'bablue', hat: 'nonla', seed: 3 });
const soldier = makePuppet({ kind: 'soldier', hat: 'nondau', mustache: true, seed: 6 }), lady = makePuppet({ kind: 'tuthan', hat: 'khanvan', seed: 12 });
const roman = makePuppet({ kind: 'linen', seed: 14, scale: 1.02 }), pharaoh = makePuppet({ kind: 'linen', seed: 17, scale: 1.02 });
const cast = [king, official, catcher, soldier, lady, roman, pharaoh]; cast.forEach((P) => scene.add(P.root));
const elephant = makeElephant({ tusks: true, dress: true }), tiger = makeTiger({}), rats = [0, 1, 2].map(makeRat);
[elephant.root, tiger.root, ...rats].forEach((m) => scene.add(m));

// outfits for the world-history guests
function wear(P, paintBody, paintHat) {
  const { width: w, height: h } = P.body.geometry.parameters, S = 1500, [c, g] = canvas2d(Math.round(w * S), Math.round(h * S)), W = c.width, H = c.height, lw = 0.016 * S;
  const shape = () => { g.beginPath(); g.moveTo(W * 0.27, lw); g.lineTo(W * 0.73, lw); g.quadraticCurveTo(W * 0.86, H * 0.4, W - lw, H - lw); g.lineTo(lw, H - lw); g.quadraticCurveTo(W * 0.14, H * 0.4, W * 0.27, lw); g.closePath(); };
  shape(); g.save(); g.clip(); paintBody(g, W, H, lw * 0.6); g.restore(); shape(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); P.body.material.map = toTexture(c);
  const [q, k] = canvas2d(1024, 1024); k.strokeStyle = INK; k.lineWidth = 18; paintHat(k, 512, 512, 0.25 / 1.0 * 1024); const m = part(toTexture(q), 1.0, 1.0, 0.004); m.position.y = 0.22; P.headG.add(m);
}
const fs = (g, col, w) => { g.fillStyle = col; g.fill(); if (w) g.lineWidth = w; g.strokeStyle = INK; g.stroke(); };
wear(roman, (g, W, H, l) => {
  g.fillStyle = '#C4202B'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { g.beginPath(); g.rect(-9, H * (0.04 + i * 0.105), W + 18, H * 0.105); fs(g, i % 2 ? '#B9C2CF' : '#D5DBE4', l); }
  g.beginPath(); g.rect(W * 0.46, H * 0.04, W * 0.08, H * 0.525); fs(g, '#8A5A34', l);
  g.beginPath(); g.rect(-9, H * 0.565, W + 18, H * 0.07); fs(g, '#7A4526', l); for (let i = 0; i < 6; i++) { g.beginPath(); g.rect(W * (i / 6 + 0.02), H * 0.635, W * 0.12, H * 0.2); fs(g, '#8A5A34', l); g.beginPath(); g.arc(W * (i / 6 + 0.08), H * 0.79, l, 0, 7); fs(g, GOLD, l * 0.5); }
}, (g, x, y, R) => {
  g.beginPath(); g.moveTo(x - R * 0.98, y - R * 0.55); g.bezierCurveTo(x - R * 1.15, y - R * 2.05, x + R * 1.15, y - R * 2.05, x + R * 0.98, y - R * 0.55); g.bezierCurveTo(x + R * 0.7, y - R * 1.4, x - R * 0.7, y - R * 1.4, x - R * 0.98, y - R * 0.55); g.closePath(); fs(g, '#D7262E');
  g.lineWidth = 9; for (let i = -5; i <= 5; i++) { const a = i * 0.21; g.beginPath(); g.moveTo(x + Math.sin(a) * R * 0.98, y - R * 0.1 - Math.cos(a) * R * 1.02); g.lineTo(x + Math.sin(a) * R * 1.12, y - R * 0.1 - Math.cos(a) * R * 1.42); g.stroke(); } g.lineWidth = 18;
  g.beginPath(); g.moveTo(x - R * 1.04, y + R * 0.62); g.lineTo(x - R * 1.06, y - R * 0.3); g.bezierCurveTo(x - R * 1.0, y - R * 1.42, x + R * 1.0, y - R * 1.42, x + R * 1.06, y - R * 0.3); g.lineTo(x + R * 1.04, y + R * 0.62); g.lineTo(x + R * 0.7, y + R * 0.72); g.lineTo(x + R * 0.78, y - R * 0.28); g.quadraticCurveTo(x, y - R * 0.46, x - R * 0.78, y - R * 0.28); g.lineTo(x - R * 0.7, y + R * 0.72); g.closePath(); fs(g, '#F0B63A');
  g.beginPath(); g.moveTo(x - R * 1.04, y - R * 0.34); g.quadraticCurveTo(x, y - R * 0.62, x + R * 1.04, y - R * 0.34); g.lineTo(x + R * 1.02, y - R * 0.56); g.quadraticCurveTo(x, y - R * 0.84, x - R * 1.02, y - R * 0.56); g.closePath(); fs(g, '#C98A1E', 12);
});
wear(pharaoh, (g, W, H, l) => {
  g.fillStyle = '#FBF6E6'; g.fillRect(0, 0, W, H);
  for (const [r, c] of [[0.62, GOLD], [0.52, '#2A5FB8'], [0.42, GOLD], [0.32, '#C4202B'], [0.22, GOLD]]) { g.beginPath(); g.ellipse(W / 2, 0, W * r, H * r * 0.6, 0, 0, 7); fs(g, c, l * 0.7); }
  g.beginPath(); g.rect(-9, H * 0.5, W + 18, H * 0.08); fs(g, GOLD, l); g.beginPath(); g.moveTo(W * 0.4, H * 0.58); g.lineTo(W * 0.6, H * 0.58); g.lineTo(W * 0.66, H); g.lineTo(W * 0.34, H); g.closePath(); fs(g, '#2A5FB8', l);
  g.lineWidth = l * 0.7; for (const y of [0.67, 0.77, 0.87]) { g.beginPath(); g.moveTo(W * 0.34, H * y); g.lineTo(W * 0.66, H * y); g.strokeStyle = GOLD; g.stroke(); }
}, (g, x, y, R) => {
  const outer = () => { g.beginPath(); g.moveTo(x - R * 0.72, y - R * 0.82); g.quadraticCurveTo(x, y - R * 1.5, x + R * 0.72, y - R * 0.82); g.quadraticCurveTo(x + R * 1.45, y + R * 0.1, x + R * 1.5, y + R * 0.75); g.lineTo(x + R * 1.0, y + R * 0.95); g.lineTo(x + R * 0.92, y + R * 1.62); g.lineTo(x + R * 0.44, y + R * 1.62); g.lineTo(x + R * 0.66, y + R * 0.7); g.quadraticCurveTo(x + R * 1.0, y + R * 0.1, x + R * 0.8, y - R * 0.42); g.quadraticCurveTo(x, y - R * 0.66, x - R * 0.8, y - R * 0.42); g.quadraticCurveTo(x - R * 1.0, y + R * 0.1, x - R * 0.66, y + R * 0.7); g.lineTo(x - R * 0.44, y + R * 1.62); g.lineTo(x - R * 0.92, y + R * 1.62); g.lineTo(x - R * 1.0, y + R * 0.95); g.lineTo(x - R * 1.5, y + R * 0.75); g.quadraticCurveTo(x - R * 1.45, y + R * 0.1, x - R * 0.72, y - R * 0.82); g.closePath(); };
  outer(); g.save(); g.clip(); g.fillStyle = GOLD; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = '#2A5FB8'; g.lineWidth = R * 0.13; for (let i = 0; i < 9; i++) { const yy = y - R * 1.15 + i * R * 0.33; g.beginPath(); g.moveTo(x - R * 1.7, yy + R * 0.35); g.quadraticCurveTo(x, yy - R * 0.35, x + R * 1.7, yy + R * 0.35); g.stroke(); } g.restore(); outer(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(x - R * 0.82, y - R * 0.4); g.quadraticCurveTo(x, y - R * 0.64, x + R * 0.82, y - R * 0.4); g.lineTo(x + R * 0.84, y - R * 0.62); g.quadraticCurveTo(x, y - R * 0.88, x - R * 0.84, y - R * 0.62); g.closePath(); fs(g, '#FFD25A', 12);
  g.beginPath(); g.ellipse(x, y - R * 0.95, R * 0.13, R * 0.24, 0, 0, 7); fs(g, '#C4202B', 12);
});

// the mascot's crown: gold court cap with two upright dragonfly wings, flaming pearl and scrolls (channel art only)
{ const [c, g] = canvas2d(1024, 1024), x = 512, y = 560, R = 0.25 * 1024, S = (px, py) => [x + px * R, y + py * R]; g.strokeStyle = INK; g.lineWidth = 17;
  for (const m of [-1, 1]) { g.beginPath(); g.moveTo(...S(m * 0.8, -0.78)); g.bezierCurveTo(...S(m * 1.15, -1.02), ...S(m * 1.6, -1.12), ...S(m * 1.86, -0.96)); g.quadraticCurveTo(...S(m * 1.98, -0.8), ...S(m * 1.84, -0.66)); g.bezierCurveTo(...S(m * 1.55, -0.52), ...S(m * 1.15, -0.5), ...S(m * 0.8, -0.56)); g.closePath(); fs(g, '#E8A01E', 17); g.lineWidth = 8; for (const [y0, y1] of [[-0.72, -0.9], [-0.62, -0.68]]) { g.beginPath(); g.moveTo(...S(m * 1.0, y0)); g.quadraticCurveTo(...S(m * 1.4, y1), ...S(m * 1.72, y1 + 0.05)); g.stroke(); } }
  g.beginPath(); g.moveTo(...S(-0.97, -0.3)); g.bezierCurveTo(...S(-1.06, -0.9), ...S(-0.86, -1.16), ...S(-0.62, -1.16)); g.bezierCurveTo(...S(-0.6, -1.72), ...S(0.6, -1.72), ...S(0.62, -1.16)); g.bezierCurveTo(...S(0.86, -1.16), ...S(1.06, -0.9), ...S(0.97, -0.3)); g.quadraticCurveTo(...S(0, -0.08), ...S(-0.97, -0.3)); g.closePath(); fs(g, '#FFC232', 17);
  g.lineWidth = 9; g.beginPath(); g.moveTo(...S(-0.62, -1.16)); g.quadraticCurveTo(...S(0, -0.94), ...S(0.62, -1.16)); g.stroke();
  g.beginPath(); g.moveTo(...S(-0.97, -0.3)); g.quadraticCurveTo(...S(0, -0.08), ...S(0.97, -0.3)); g.lineTo(...S(1.0, -0.53)); g.quadraticCurveTo(...S(0, -0.31), ...S(-1.0, -0.53)); g.closePath(); fs(g, '#C8222E', 11);
  for (const m of [-1, 1]) { g.lineWidth = 11; g.strokeStyle = '#C4202B'; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 7.5, q = 0.04 + 0.13 * i / 26; g.lineTo(...S(m * (0.58 + Math.cos(a) * q), -0.8 + Math.sin(a) * q)); } g.stroke(); } g.strokeStyle = INK;
  g.beginPath(); g.moveTo(...S(0, -1.42)); g.quadraticCurveTo(...S(0.34, -1.02), ...S(0.22, -0.7)); g.quadraticCurveTo(...S(0, -0.5), ...S(-0.22, -0.7)); g.quadraticCurveTo(...S(-0.34, -1.02), ...S(0, -1.42)); g.closePath(); fs(g, '#D7262E', 12); g.beginPath(); g.arc(...S(0, -0.8), 0.15 * R, 0, 7); fs(g, '#3FC48A', 12);
  g.beginPath(); g.arc(...S(0, -1.66), 0.11 * R, 0, 7); fs(g, '#D7262E', 12);
  const m = part(toTexture(c), 1.0, 1.0, 0.004); m.position.y = 0.22 + 48 / 1024; king.headG.add(m); king.hat.visible = false; }

// ---------- Đông Sơn drum: many-pointed star, rings of dots and flying lạc birds ----------
function drum(g, cx, cy, R, line, fill, k = [0.43, 0.47, 0.55, 0.8, 0.675, 10, 1]) {
  const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(cx, cy, r * R, 0, 7); g.stroke(); }; g.strokeStyle = line; g.fillStyle = fill;
  g.beginPath(); for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14 - Math.PI / 2, r = (i % 2 ? 0.4 : 1) * k[0] * R; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill();
  for (const [r, w] of [[k[1], 0.012], [k[2], 0.012], [k[3], 0.012], [0.87, 0.008], [0.97, 0.02]]) ring(r, w * R);
  for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24; g.beginPath(); g.arc(cx + Math.cos(a) * (k[1] + k[2]) / 2 * R, cy + Math.sin(a) * (k[1] + k[2]) / 2 * R, 0.013 * R, 0, 7); g.fill(); }
  for (let i = 0; i < 72; i++) { const a = i * Math.PI / 36; g.lineWidth = 0.012 * R; g.beginPath(); g.moveTo(cx + Math.cos(a) * 0.88 * R, cy + Math.sin(a) * 0.88 * R); g.lineTo(cx + Math.cos(a + 0.05) * 0.95 * R, cy + Math.sin(a + 0.05) * 0.95 * R); g.stroke(); }
  for (let i = 0; i < k[5]; i++) { g.save(); g.translate(cx, cy); g.rotate((i + 0.5) * 2 * Math.PI / k[5]); g.translate(0, -k[4] * R); g.scale(R * 0.0016 * k[6], R * 0.0016 * k[6]);     // a lạc bird: long beak, crest, spread wing, fan tail
    g.beginPath(); g.moveTo(-108, -4); g.lineTo(-58, -16); g.quadraticCurveTo(-46, -32, -14, -40); g.lineTo(-34, -18); g.quadraticCurveTo(-10, -10, 4, -8); g.lineTo(34, -58); g.lineTo(44, -8); g.lineTo(104, -26); g.lineTo(98, 22); g.lineTo(40, 8); g.lineTo(22, 52); g.lineTo(0, 10); g.quadraticCurveTo(-30, 8, -58, -4); g.closePath(); g.fill(); g.restore(); }
}

// ---------- profile picture ----------
const AV = group();
{ const [c, g] = canvas2d(2048, 2048), gr = g.createRadialGradient(1024, 900, 100, 1024, 1024, 1300); gr.addColorStop(0, '#E8323A'); gr.addColorStop(0.55, '#C41E2A'); gr.addColorStop(1, '#7E0F1C'); g.fillStyle = gr; g.fillRect(0, 0, 2048, 2048);
  drum(g, 1024, 1024, 700, '#F0A92A', '#FFC93C', [0.6, 0.64, 0.71, 0.9, 0.8, 14, 0.62]); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ map: tex(c), fog: false })); m.position.set(0, 1.2, -1); AV.add(m); }
function scrollTex() { const [c, g] = canvas2d(1200, 560); g.strokeStyle = INK; g.lineWidth = 24; g.beginPath(); g.rect(120, 80, 960, 400); g.fillStyle = '#FFF3D2'; g.fill(); g.stroke(); g.strokeStyle = '#D9A24A'; g.lineWidth = 10; g.strokeRect(190, 128, 820, 304);
  for (const x of [70, 1010]) { g.beginPath(); g.roundRect(x, 50, 120, 460, 40); fs(g, '#D7262E', 24); for (const y of [16, 500]) { g.beginPath(); g.roundRect(x + 26, y, 68, 44, 14); fs(g, GOLD, 18); } }
  g.fillStyle = '#B01822'; g.textAlign = 'center'; g.font = `900 270px ${FONT}`; g.fillText('SỬ', 600, 392); return toTexture(c); }
const scroll = part(scrollTex(), 0.75, 0.35, 0.03); scroll.position.set(0, 0.74, 0.03); king.puppet.add(scroll);
const setAvatar = () => { AV.visible = true; BN.visible = false; scroll.visible = true; E.applyPreset(0, 'diagram', 'diagram'); E.sky.size = 0.001; E.fitShadow(0, 1, 0, 3);
  E.put(king, 0, 0, 0, { expr: 'smug', armL: 30, elbowL: -52, armR: 30, elbowR: -52, tilt: -4, blink: false }); setTint(king, '#FFFFFF', 0.95); E.camMove([0, 1.2, 6], [0, 1.2, 6], [0, 1.2, 0], [0, 1.2, 0], 12.7, 12.7, 0); };

// ---------- banner ----------
const BN = group(), C = (color) => std({ color });
const ink = (g, col, pts, w = 12) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); fs(g, col, w); };
const card = (w, h, m, x, y, z, draw) => { const [c, g] = canvas2d(w, h); draw(g, w, h); const p = new THREE.Mesh(new THREE.PlaneGeometry(m * w / h, m), std({ map: toTexture(c), emissiveMap: null, alphaTest: 0.5, side: THREE.DoubleSide })); p.material.emissive.set('#FFFFFF'); p.material.emissiveMap = p.material.map; p.material.emissiveIntensity = 0.35; p.position.set(x, y + m / 2, z); BN.add(p); return p; };
{ // ground, hills, far country
  BN.add(flat(260, 200, paintTex('#7DB04A', 5, [60, 46], { dabs: 700, var: 0.12 }), 0, 0, -80)); { // trodden yard with a ragged edge, and a lotus pond in front
    const [c, g] = canvas2d(2048, 1024), q = rng(5), P = (rx, ry, wob, sd) => { g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, k = 1 + wob * (Math.sin(a * 5 + sd) + 0.6 * Math.sin(a * 11 + sd * 2)); g.lineTo(1024 + Math.cos(a) * rx * k, 512 + Math.sin(a) * ry * k); } g.closePath(); };
    P(980, 440, 0.018, 1); g.fillStyle = '#C99A58'; g.fill(); P(955, 415, 0.018, 1); g.fillStyle = '#E3BE7E'; g.fill(); g.save(); g.clip(); for (let i = 0; i < 500; i++) { g.fillStyle = i % 2 ? 'rgba(200,150,84,0.35)' : 'rgba(250,224,168,0.4)'; g.beginPath(); g.ellipse(q() * 2048, q() * 1024, 10 + q() * 46, 4 + q() * 8, 0, 0, 7); g.fill(); } g.restore();
    const yard = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.2), std({ map: tex(c), transparent: true })); yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.006, 0.4); yard.receiveShadow = true; BN.add(yard);
    const [e, w] = canvas2d(2048, 700); const Q = (k) => { w.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, f = k * (1 + 0.02 * Math.sin(a * 6 + 1)); w.lineTo(1024 + Math.cos(a) * 980 * f, 350 + Math.sin(a) * 320 * f); } w.closePath(); };
    Q(1); w.fillStyle = '#A9A291'; w.fill(); w.lineWidth = 8; w.strokeStyle = INK; w.stroke(); Q(0.955); w.fillStyle = '#3F9CC0'; w.fill(); w.stroke(); w.save(); w.clip(); for (let i = 0; i < 70; i++) { w.fillStyle = i % 3 ? 'rgba(150,214,236,0.55)' : 'rgba(255,255,255,0.6)'; w.beginPath(); w.ellipse(q() * 2048, q() * 700, 20 + q() * 70, 3 + q() * 4, 0, 0, 7); w.fill(); } w.restore();
    const pond = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 3.4), std({ map: tex(e), transparent: true })); pond.rotation.x = -Math.PI / 2; pond.position.set(0, 0.01, 4.9); pond.receiveShadow = true; BN.add(pond);
    for (const [x, z, k, a] of [[-2.3, 4.7, 1.0, 0], [-1.2, 5.5, 1.1, 2], [0.5, 4.5, 0.9, 1], [1.7, 5.3, 1.15, 3], [2.6, 4.5, 0.8, 5]]) BN.add(D.pads(x, 0.03, z, k, a)); for (const [x, z, k] of [[-3.5, 4.4, 0.8], [3.5, 4.4, 0.85], [-3.3, 5.4, 0.7], [3.25, 5.5, 0.7]]) BN.add(D.reeds(x, 0, z, k));
    BN.add(D.kite(-46, 62, -200, 13), D.kite(40, 64, -200, 12), D.birds(7, 4, 13, -60, 1.6)); }
  for (const [x, z, r, sy, col] of [[-34, -70, 20, 0.35, '#6FA552'], [2, -86, 26, 0.26, '#7FB060'], [38, -74, 22, 0.3, '#C9A95E'], [70, -90, 24, 0.4, '#B8A268'], [-72, -92, 26, 0.4, '#5F9A6A']]) { const m = mesh(new THREE.SphereGeometry(r, 40, 20), C(col), { cast: false }); m.scale.y = sy; m.position.set(x, -1.5, z); BN.add(m); }
  // left: Việt Nam. Karst peaks, Khuê Văn Các, a seven-storey pagoda tower, palms
  card(1400, 900, 8.2, -13, 0, -46, (g) => { for (const [x, w, h, c] of [[230, 300, 640, '#6F9E8E'], [560, 330, 820, '#5E9080'], [930, 300, 560, '#7BAA94'], [1200, 280, 700, '#6A9A88']]) { g.beginPath(); g.moveTo(x - w / 2, 900); g.bezierCurveTo(x - w * 0.55, 900 - h * 0.7, x - w * 0.3, 900 - h, x, 900 - h); g.bezierCurveTo(x + w * 0.35, 900 - h, x + w * 0.5, 900 - h * 0.6, x + w / 2, 900); g.closePath(); fs(g, c, 14); g.lineWidth = 7; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - w * 0.2 + i * w * 0.13, 900 - h * (0.75 - i * 0.1)); g.lineTo(x - w * 0.22 + i * w * 0.14, 900 - h * (0.5 - i * 0.06)); g.stroke(); } } });
  card(520, 1100, 6.3, -10.3, 0, -25, (g) => { for (let i = 0; i < 7; i++) { const w = 330 - i * 34, y = 1080 - i * 136; ink(g, '#F0D9A6', [[260 - w / 2, y], [260 - w / 2 + 8, y - 110], [260 + w / 2 - 8, y - 110], [260 + w / 2, y]]); g.beginPath(); g.roundRect(260 - 26, y - 82, 52, 74, [26, 26, 0, 0]); fs(g, '#7A3A26', 9); ink(g, '#B5402E', [[260 - w / 2 - 40, y - 96], [260 - w / 2 + 20, y - 140], [260 + w / 2 - 20, y - 140], [260 + w / 2 + 40, y - 96], [260, y - 108]]); } ink(g, GOLD, [[240, 128], [260, 20], [280, 128]]); });
  card(900, 900, 4.7, -7.0, 0, -24.5, (g) => { for (const x of [190, 610]) ink(g, '#EFE2C4', [[x, 890], [x, 500], [x + 100, 500], [x + 100, 890]]); ink(g, '#EFE2C4', [[160, 520], [160, 460], [740, 460], [740, 520]]); ink(g, '#B0302A', [[230, 460], [230, 250], [670, 250], [670, 460]]); g.beginPath(); g.arc(450, 356, 82, 0, 7); fs(g, PALE, 12); g.lineWidth = 12; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(450 + Math.cos(a) * 30, 356 + Math.sin(a) * 30); g.lineTo(450 + Math.cos(a) * 82, 356 + Math.sin(a) * 82); g.stroke(); } g.beginPath(); g.arc(450, 356, 30, 0, 7); fs(g, '#B0302A', 10);
    for (const [y, w, h] of [[262, 330, 84], [168, 240, 100]]) { g.beginPath(); g.moveTo(450 - w, y - 26); g.quadraticCurveTo(450 - w * 0.66, y - 14, 450 - w * 0.58, y - h); g.lineTo(450 + w * 0.58, y - h); g.quadraticCurveTo(450 + w * 0.66, y - 14, 450 + w, y - 26); g.quadraticCurveTo(450, y + 30, 450 - w, y - 26); g.closePath(); fs(g, '#C8643A', 12); } });
  for (const [x, z, h, f] of [[-8.7, -27, 6.2, 1], [-12.4, -27, 5.6, -1]]) BN.add(D.palm(x, 0, z, h, f));
  // right: the world. Pyramids, Colosseum, a clock tower
  card(1500, 760, 7.4, 14.2, 0, -46, (g) => { for (const [x, w, h] of [[1120, 700, 520], [470, 900, 730]]) { ink(g, '#E9C274', [[x - w / 2, 755], [x, 755 - h], [x + w * 0.16, 755]], 14); ink(g, '#C99A4C', [[x + w * 0.16, 755], [x, 755 - h], [x + w / 2, 755]], 14); g.lineWidth = 6; for (let i = 1; i < 8; i++) { const k = i / 8; g.beginPath(); g.moveTo(x - w / 2 * k, 755 - h * (1 - k)); g.lineTo(x + w * 0.16 * k, 755 - h * (1 - k)); g.stroke(); } } });
  card(1200, 640, 3.7, 7.0, 0, -24.5, (g) => { g.beginPath(); g.moveTo(20, 630); g.lineTo(20, 120); g.quadraticCurveTo(330, 10, 700, 40); g.lineTo(730, 200); g.lineTo(860, 220); g.lineTo(890, 370); g.lineTo(1180, 390); g.lineTo(1180, 630); g.closePath(); fs(g, '#EBD3A2', 14); for (const [y, x1] of [[590, 1150], [420, 860], [250, 700]]) for (let x = 60; x < x1 - 50; x += 96) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 74); g.arc(x + 29, y - 74, 29, Math.PI, 0); g.lineTo(x + 58, y); g.closePath(); fs(g, '#8A5A3A', 9); } g.lineWidth = 9; for (const [y, x1] of [[606, 1180], [438, 1180], [268, 730]]) { g.beginPath(); g.moveTo(20, y); g.lineTo(x1, y); g.stroke(); } });
  card(360, 1200, 6.6, 10.9, 0, -26, (g) => { ink(g, '#D9B46A', [[80, 1190], [80, 460], [280, 460], [280, 1190]], 14); g.lineWidth = 8; for (const x of [130, 180, 230]) { g.beginPath(); g.moveTo(x, 1180); g.lineTo(x, 480); g.stroke(); } ink(g, '#E8C780', [[56, 470], [56, 250], [304, 250], [304, 470]], 14); g.beginPath(); g.arc(180, 360, 84, 0, 7); fs(g, '#FFFDF2', 14); g.lineWidth = 14; g.beginPath(); g.moveTo(180, 300); g.lineTo(180, 360); g.lineTo(226, 384); g.stroke(); ink(g, '#4E6E86', [[50, 252], [110, 150], [250, 150], [310, 252]], 14); ink(g, '#4E6E86', [[126, 150], [180, 14], [234, 150]], 14); });
  const r = rng(8); for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 34, z = -30 - r() * 12, s = 0.9 + r() * 0.9; const b = mesh(new THREE.SphereGeometry(s, 14, 10), C(['#4E9A4A', '#6FAE4A', '#3F8A50'][i % 3])); b.position.set(x, s * 0.5, z); BN.add(b); }
  for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 12, z = 2.6 - r() * 9; if (Math.abs(x) < 2.0 && z > -2) continue; const b = mesh(new THREE.ConeGeometry(0.035, 0.16 + r() * 0.14, 4), C(i % 2 ? '#5E9A3A' : '#8FC04A')); b.position.set(x, 0.07, z); b.rotation.z = (r() - 0.5) * 0.5; BN.add(b); }
}
{ // the red lacquer board on a stone plinth, between lacquer posts, under a tiled roof
  const [c, g] = canvas2d(2560, 1130), W = 2560, H = 1130; g.fillStyle = GOLD; g.fillRect(0, 0, W, H); g.fillStyle = '#C98A1E'; for (let x = 20; x < W; x += 52) for (const y of [27, H - 27]) { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); } for (let y = 72; y < H - 50; y += 52) for (const x of [27, W - 27]) { g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); }
  const gr = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1400); gr.addColorStop(0, '#CE2430'); gr.addColorStop(1, '#8E1420'); g.beginPath(); g.rect(54, 54, W - 108, H - 108); g.fillStyle = gr; g.fill(); g.save(); g.clip(); g.globalAlpha = 0.34; drum(g, W / 2, H / 2, 980, '#F07A3A', '#F07A3A'); g.restore(); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(54, 54, W - 108, H - 108);
  g.textAlign = 'center'; g.lineJoin = 'round'; for (const [t, y, col] of [['LỊCH SỬ', 446, '#FFF8E6'], ['DIỆU KỲ', 860, '#FFD25A']]) { g.font = `900 384px ${FONT}`; g.save(); g.translate(W / 2, y); g.scale(1.34, 1); g.strokeStyle = INK; g.lineWidth = 52; g.strokeText(t, 0, 12); g.strokeText(t, 0, 0); g.fillStyle = col; g.fillText(t, 0, 0); g.restore(); }
  g.font = `900 116px ${FONT}`; g.fillStyle = PALE; g.strokeStyle = INK; g.lineWidth = 22; const s = 'CHUYỆN LẠ SỬ VIỆT & THẾ GIỚI'; g.strokeText(s, W / 2, 1040); g.fillText(s, W / 2, 1040);
  const m = plane(3.12, 3.12 * H / W, new THREE.MeshBasicMaterial({ map: tex(c), fog: false }), 0, 1.1, 0.07); BN.add(box(3.2, 3.12 * H / W + 0.08, 0.12, C('#6A1018'), 0, 1.1, 0, 0.02), m);
  for (const x of [-1.68, 1.68]) BN.add(cyl(0.085, 0.095, 2.2, C('#C4202B'), x, 1.1, 0, 24), cyl(0.15, 0.17, 0.2, C('#D8D2C4'), x, 0.1, 0, 24), cyl(0.1, 0.1, 0.07, C(GOLD), x, 2.0, 0, 24)); BN.add(box(3.3, 0.3, 0.55, std({ color: '#CFC8B8' }), 0, 0.15, 0, 0.04), box(3.75, 0.1, 0.16, C(GOLD), 0, 2.12, 0, 0.02));
  card(2400, 560, 1.0, 0, 2.1, 0.12, (q) => { q.beginPath(); q.moveTo(24, 300); q.quadraticCurveTo(300, 400, 470, 130); q.lineTo(1930, 130); q.quadraticCurveTo(2100, 400, 2376, 300); q.quadraticCurveTo(2300, 520, 2060, 500); q.lineTo(340, 500); q.quadraticCurveTo(100, 520, 24, 300); q.closePath(); fs(q, '#E0702E', 20); q.save(); q.clip(); q.lineWidth = 10; for (let x = 60; x < 2400; x += 62) { q.beginPath(); q.moveTo(1200 + (x - 1200) * 0.68, 130); q.lineTo(x, 520); q.stroke(); } q.restore(); q.beginPath(); q.rect(440, 96, 1520, 50); fs(q, GOLD, 18); q.beginPath(); q.arc(1200, 80, 62, 0, 7); fs(q, '#D7262E', 18); for (const s of [-1, 1]) { q.beginPath(); q.moveTo(1200 + s * 760, 110); q.quadraticCurveTo(1200 + s * 830, 60, 1200 + s * 800, 14); q.quadraticCurveTo(1200 + s * 700, 30, 1200 + s * 690, 100); q.closePath(); fs(q, GOLD, 16); } });
  for (const x of [-1.95, 1.95]) BN.add(D.lantern(x, 2.36, 0.2, 0.55));
}
const setBanner = (t) => { AV.visible = false; BN.visible = true; scroll.visible = false; E.applyPreset(0, 'day', 'day'); E.sky.at = [70, 70, -300]; E.fitShadow(0, 1, -2, 9);
  elephant.put(t, -4.45, 0, -1.6, { s: 0.74, trunk: 'up', face: 'calm' }); tiger.put(t, -3.55, 0, 0.6, { dir: 1, s: 0.56, face: 'roar' });
  E.put(king, -2.24, 0, 0.6, { expr: 'smug', armL: 34, elbowL: 96, armR: 34, elbowR: 96, blink: false });
  E.put(roman, 2.16, 0, 0.5, { expr: 'laugh', armL: 26, elbowL: 90, armR: 34, elbowR: 96, blink: false }); E.put(pharaoh, 2.98, 0, 0.5, { expr: 'smug', armL: 34, elbowL: 96, armR: 34, elbowR: 96, blink: false });
  E.put(official, 3.8, 0, 0.5, { expr: 'worried', armL: 60, elbowL: 80, armR: 60, elbowR: 80, blink: false });
  putRat(rats[0], t, 1.38, 0.3, 0.32, { s: 0.36, sit: true }); putRat(rats[1], t, 3.42, 0, 1.0, { s: 0.42, dir: 1, run: 1 }); putRat(rats[2], t, 2.5, 0, 1.0, { s: 0.42, dir: 1, run: 1, col: 'brown' });
  E.camMove([0, 1.5, 14.5], [0, 1.5, 14.5], [0, 1.1, 0], [0, 1.1, 0], 19.4, 19.4, 0); };

E.film.cast = cast; E.film.props = [elephant.root, tiger.root, ...rats]; E.film.onTint = tintAnimals; world.show ??= () => {};
await document.fonts.load(`900 100px ${FONT}`);
window.art = { avatar: () => still(setAvatar, 1600, 1600, 0).toDataURL('image/png'), banner: () => still(setBanner, 2560, 1440, 0.02).toDataURL('image/png') };
window.ready = true;
