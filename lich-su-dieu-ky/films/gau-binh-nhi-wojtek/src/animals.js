// WOJTEK. Painted flat cards, thick ink outline, warm fur dabs; every card has wide empty margins, so nothing is clipped.
// const b = makeBear('adult' | 'old' | 'cub')            (makeBear({ size }) works too)   b.root goes into the scene and into props.
// b.put(t, x, y, z, { pose, face, s = 1, dir = 1, tilt = 0, bob = 1, arm = 0..1, k = 0..1, walk = 0, cap = false, hold, turn, nod, ear, ry = 0 })
//   origin = ground under the feet; always turns to the camera (ry adds to that); dir -1 mirrors; tilt in degrees; bob = how lively; walk = steps per second
//   heights at s = 1: standing 2.5, all fours 1.6 (2.5 long), sitting 1.8, asleep 1.1 (2.4 long), cub sitting 0.62
//   pose  stand | salute (arm 0..1 raises it) | wave (arm 0..1) | back (seen from behind) | carry (hold 'crate' | 'shell') | hug (= wrestle, arms in front of a
//         puppet put at the same x and z + 0.05) | sit | sitwave (arm) | sitdrink (k 0..1 tips the bottle; hold 'bottle' | 'milk') | siteat | walk (all fours, faces +x)
//         sleep (curled, faces +x) | head (bust, 1.75 high, 1.7 wide) | cub: bundle (head out of a sack), suckle, sit, walk
//   face  neutral happy sad surprised sleep chew cheeky proud shout
import { THREE, canvas, tex, shade, rng } from './kit.js';
import { camera } from './engine.js';
const INK = '#141414', mats = [];
export const tintAnimals = (hex, gain) => mats.forEach((m) => m.color.set(hex).multiplyScalar(gain));
const cache = new Map(), once = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
const PAL = {
  adult: { c: '#A5672F', d: '#6B3C1A', l: '#CF9150', m: '#EBC58C', b: '#C98E50', n: '#2A1710' },
  cub:   { c: '#B2743A', d: '#77461F', l: '#DBA262', m: '#F2D3A0', b: '#D7A264', n: '#2A1710' },
  old:   { c: '#957256', d: '#5F4636', l: '#BFA48A', m: '#EFE7DA', b: '#BCA58E', n: '#2B211D' },
};
// ---- drawing in metres, y up, x = 0 in the middle, y = 0 on the ground ----
const PAD = 0.2;
function sheet(w, h, k, fn) {
  const [c, g] = canvas(Math.round(w * k), Math.round(h * k)); g.setTransform(k, 0, 0, -k, c.width / 2, c.height - PAD * k); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.U = { w, h, k }; fn(g);
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide }); mats.push(m); m.userData = { w, h }; return m;
}
const el = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; };
const pth = (pts) => { const p = new Path2D(); pts.forEach((q, i) => i ? (q.length === 2 ? p.lineTo(...q) : q.length === 4 ? p.quadraticCurveTo(...q) : p.bezierCurveTo(...q)) : p.moveTo(...q)); p.closePath(); return p; };
const cap = (x0, y0, r0, x1, y1, r1) => { const a = Math.atan2(y1 - y0, x1 - x0), p = new Path2D(); p.arc(x0, y0, r0, a + Math.PI / 2, a - Math.PI / 2, false); p.arc(x1, y1, r1, a - Math.PI / 2, a + Math.PI / 2, false); p.closePath(); return p; };
const fil = (g, p, f, lw = 0, ink = INK) => { if (f) { g.fillStyle = f; g.fill(p); } if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.stroke(p); g.strokeStyle = INK; } };
const ln = (g, pts, lw, col = INK) => { g.beginPath(); pts.forEach((q, i) => i ? (q.length === 2 ? g.lineTo(...q) : g.quadraticCurveTo(...q)) : g.moveTo(...q)); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); g.strokeStyle = INK; };
// a furry mass: one ink outline round the union of the shapes, painted fur inside, `inside(layer)` adds belly, pads...
function fur(g, pal, shapes, { lw = 0.034, seed = 1, base = pal.c, inside, dabs = 1 } = {}) {
  g.lineWidth = lw * 2; shapes.forEach((s) => g.stroke(s));
  const { w, h, k } = g.U, [c, l] = canvas(g.canvas.width, g.canvas.height); l.setTransform(k, 0, 0, -k, c.width / 2, c.height - PAD * k); l.lineCap = l.lineJoin = 'round'; l.fillStyle = base; shapes.forEach((s) => l.fill(s)); l.globalCompositeOperation = 'source-atop';
  const r = rng(seed * 77 + 5), n = Math.round(w * h * 95 * dabs);
  for (const [dx, dy, col, a, W] of [[0.05, -0.045, pal.d, 0.34, 0.16], [-0.03, 0.03, pal.l, 0.42, 0.1]]) { const [c2, q] = canvas(c.width, c.height); q.setTransform(k, 0, 0, -k, c.width / 2, c.height - PAD * k); q.fillStyle = col; q.fillRect(-w, -1, 2 * w, h + 2); q.globalCompositeOperation = 'destination-out'; q.translate(-dx * 1.3, -dy * 1.3); shapes.forEach((s) => { q.fill(s); }); l.save(); l.setTransform(1, 0, 0, 1, 0, 0); l.globalAlpha = a; l.filter = `blur(${W * k * 0.12}px)`; l.drawImage(c2, 0, 0); l.restore(); }
  inside?.(l);
  for (let i = 0; i < n; i++) { const x = (r() - 0.5) * w, y = r() * h - PAD, L = 0.045 + r() * 0.06, a = (r() - 0.5) * 0.7; l.globalAlpha = 0.16 + r() * 0.26; ln(l, [[x, y], [x + Math.sin(a) * L * 0.5 + 0.012, y - L * 0.5, x + Math.sin(a) * L, y - L]], 0.012 + r() * 0.016, r() < 0.5 ? pal.d : pal.l); }
  l.globalAlpha = 1; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
}
const soft = (l, p, col, a = 0.9) => { l.globalAlpha = a; l.fillStyle = col; l.fill(p); l.globalAlpha = 1; };
const claws = (g, x, y, a, s = 1) => { for (const i of [-1, 0, 1]) { const b = a + i * 0.42, cx = x + Math.cos(b) * 0.145 * s, cy = y + Math.sin(b) * 0.145 * s; fil(g, el(cx, cy, 0.05 * s, 0.026 * s, b), '#F6EBD2', 0.014); } };
const pads = (g, x, y, a, s = 1) => { const f = '#5A3324'; fil(g, el(x - Math.cos(a) * 0.03 * s, y - Math.sin(a) * 0.03 * s, 0.07 * s, 0.085 * s, a), f); for (const i of [-1.1, -0.37, 0.37, 1.1]) fil(g, el(x + Math.cos(a + i * 0.8) * 0.1 * s, y + Math.sin(a + i * 0.8) * 0.1 * s, 0.028 * s), f); };
const D2 = Math.PI / 180;
// an arm: shoulder, two angles counted from hanging straight down, positive = outwards
function arm(g, pal, sd, sx, sy, u, l, { palm = false, seed = 3, r = 1, L = 0.5 } = {}) {
  const ex = sx + sd * Math.sin(u * D2) * L, ey = sy - Math.cos(u * D2) * L, hx = ex + sd * Math.sin(l * D2) * L, hy = ey - Math.cos(l * D2) * L, a = Math.atan2(hy - ey, hx - ex);
  if (!palm) claws(g, hx + Math.cos(a) * 0.05, hy + Math.sin(a) * 0.05, a, 1.15);
  fur(g, pal, [cap(sx, sy, 0.2 * r, ex, ey, 0.17 * r), cap(ex, ey, 0.17 * r, hx, hy, 0.15 * r), el(hx, hy, 0.175 * r)], { seed });
  if (palm) { claws(g, hx + Math.cos(a) * 0.04, hy + Math.sin(a) * 0.04, a, 1.1); pads(g, hx, hy, a, 1.15); } return [hx, hy, a];
}
// ---- head: 0,0 = middle of the skull, 1.0 wide with the ears ----
function eyes(g, pal, f, tx) {
  const y = 0.075;
  for (const s of [-1, 1]) {
    const x = s * 0.175 + tx, o = f === 'cheeky' && s === 1;
    const arcUp = (d, w = 0.03) => ln(g, [[x - 0.085, y - d * 0.4], [x, y + d, x + 0.085, y - d * 0.4]], w);
    if (f === 'happy' || f === 'proud' || o) arcUp(0.1); else if (f === 'sleep' || f === 'blink' || f === 'sipping') arcUp(-0.075);
    else { const b = f === 'surprised' || f === 'shout' ? 1.28 : f === 'sad' ? 1.12 : 1; fil(g, el(x, y, 0.078 * b, 0.088 * b), '#FFFFFF', 0.022); const px = tx * 0.35 + (f === 'chew' ? 0.012 : 0), py = f === 'sad' ? 0.012 : 0; fil(g, el(x + px, y + py, 0.05, 0.057), INK); fil(g, el(x + px - 0.017, y + py + 0.022, 0.019), '#FFFFFF'); }
    const B = { neutral: [0.19, 0.19], happy: [0.215, 0.215], sad: [0.25, 0.16], surprised: [0.27, 0.27], shout: [0.17, 0.26], sleep: [0.14, 0.15], blink: [0.18, 0.18], chew: [0.2, 0.2], cheeky: [s > 0 ? 0.2 : 0.23, s > 0 ? 0.17 : 0.27], proud: [0.23, 0.21], sipping: [0.22, 0.22] }[f] || [0.19, 0.19];
    ln(g, [[x - s * 0.075, y + B[0]], [x, y + (B[0] + B[1]) / 2 + 0.025, x + s * 0.085, y + B[1]]], 0.036, pal.d);
  }
}
function headArt(g, pal, f, { turn = 0, back = false, beret = false, cy = 0, seed = 2 } = {}) {
  g.save(); g.translate(0, cy); const tx = turn * 0.085; const sk = [el(0, 0.03, 0.44, 0.4), el(-0.2, -0.13, 0.27, 0.24), el(0.2, -0.13, 0.27, 0.24), pth([[-0.42, -0.02], [-0.5, -0.1], [-0.45, -0.14], [-0.49, -0.23], [-0.36, -0.28], [-0.2, -0.1]]), pth([[0.42, -0.02], [0.5, -0.1], [0.45, -0.14], [0.49, -0.23], [0.36, -0.28], [0.2, -0.1]])];
  const U = g.U; g.U = { ...U }; g.restore();
  // the fur layer works in sheet coordinates, so move the shapes instead of the canvas
  const M = new DOMMatrix([1, 0, 0, 1, 0, cy]), mv = (p) => { const q = new Path2D(); q.addPath(p, M); return q; };
  fur(g, pal, sk.map(mv), { seed, dabs: 1.5, inside: (l) => { if (back) { soft(l, mv(el(0, -0.3, 0.34, 0.16)), pal.d, 0.35); return; } for (const s of [-1, 1]) soft(l, mv(el(s * 0.175 + tx, 0.13, 0.125, 0.13)), pal.l, 0.6); soft(l, mv(pth([[tx - 0.05, 0.4], [tx, 0.46, tx + 0.05, 0.4], [tx * 1.4 + 0.09, 0.02], [tx * 1.4 - 0.09, 0.02]])), pal.l, 0.5); if (pal === PAL.old) for (const s of [-1, 1]) soft(l, mv(el(s * 0.36, -0.2, 0.13, 0.14)), pal.m, 0.6); } });
  g.save(); g.translate(0, cy);
  if (!back) {
    const mx = tx * 1.75, dy = f === 'proud' ? 0.02 : 0;
    fil(g, el(mx, -0.165 + dy, 0.235, 0.19), pal.m, 0.02, pal.d); ln(g, [[mx - 0.17, -0.26], [mx, -0.36, mx + 0.17, -0.26]], 0.03, shade(pal.m, 0.78));
    if (f === 'chew') { fil(g, el(mx + 0.16, -0.17, 0.12, 0.115), pal.m, 0.02, pal.d); }
    if (f === 'happy' || f === 'shout') { const o = f === 'shout' ? 0.115 : 0.085, m = f === 'shout' ? pth([[mx - 0.1, -0.2], [mx, -0.16, mx + 0.1, -0.2], [mx + 0.13, -0.36, mx, -0.2 - o * 1.7], [mx - 0.13, -0.36, mx - 0.1, -0.2]]) : pth([[mx - 0.13, -0.18], [mx, -0.24, mx + 0.13, -0.18], [mx + 0.11, -0.33, mx, -0.335], [mx - 0.11, -0.33, mx - 0.13, -0.18]]); fil(g, m, '#7A1E22', 0.022); g.save(); g.clip(m); fil(g, el(mx, -0.35, 0.09, 0.06), '#F08A8A'); g.restore(); }
    else if (f === 'surprised') fil(g, el(mx, -0.265, 0.05, 0.062), '#7A1E22', 0.022);
    else if (f === 'sipping') fil(g, el(mx, -0.24, 0.045, 0.04), '#7A1E22', 0.022);
    else if (f === 'sad') ln(g, [[mx - 0.1, -0.285], [mx, -0.2, mx + 0.1, -0.285]], 0.026);
    else if (f === 'chew') { ln(g, [[mx - 0.09, -0.24], [mx + 0.02, -0.28, mx + 0.13, -0.235]], 0.026); for (const [x, y] of [[-0.12, -0.3], [-0.17, -0.25], [-0.06, -0.33]]) fil(g, el(mx + x, y, 0.016, 0.01, 0.6), '#C98A3A'); }
    else if (f === 'cheeky') { fil(g, pth([[mx + 0.0, -0.24], [mx + 0.1, -0.23], [mx + 0.1, -0.34, mx + 0.05, -0.34], [mx, -0.34, mx, -0.24]]), '#F08A8A', 0.018); ln(g, [[mx - 0.1, -0.225], [mx + 0.02, -0.29, mx + 0.15, -0.19]], 0.026); }
    else { ln(g, [[mx, -0.13], [mx, -0.2]], 0.022); ln(g, [[mx - 0.115, -0.21], [mx - 0.06, -0.275, mx, -0.205], [mx + 0.06, -0.275, mx + 0.115, -0.21]], 0.026); }
    fil(g, pth([[mx - 0.088, -0.045 + dy], [mx, -0.015 + dy, mx + 0.088, -0.045 + dy], [mx + 0.09, -0.105 + dy, mx, -0.145 + dy], [mx - 0.09, -0.105 + dy, mx - 0.088, -0.045 + dy]]), pal.n, 0.012); fil(g, el(mx - 0.03, -0.055 + dy, 0.026, 0.013), '#FFFFFF');
    eyes(g, pal, f, tx);
    if (f === 'happy' || f === 'cheeky' || f === 'proud') for (const s of [-1, 1]) { g.globalAlpha = 0.55; fil(g, el(s * 0.34 + tx * 0.6, -0.08, 0.07, 0.045), '#E8705A'); g.globalAlpha = 1; }
  }
  if (beret) { const K = '#8F8350'; fil(g, pth([[-0.33, 0.25], [-0.36, 0.52, 0.02, 0.56], [0.36, 0.58, 0.5, 0.36], [0.54, 0.24, 0.4, 0.22], [0.3, 0.3, 0.3, 0.27], [0, 0.36, -0.33, 0.25]]), K, 0.034); ln(g, [[0.02, 0.5], [0.24, 0.5, 0.42, 0.36]], 0.03, shade(K, 1.3)); fil(g, pth([[-0.34, 0.25], [0, 0.375, 0.32, 0.27], [0.33, 0.21], [0, 0.31, -0.35, 0.19]]), '#4A3A22', 0.022);
    if (!back) { fil(g, pth([[-0.16, 0.44], [-0.24, 0.47, -0.27, 0.42], [-0.22, 0.4, -0.2, 0.36], [-0.16, 0.31], [-0.12, 0.36], [-0.1, 0.4, -0.05, 0.42], [-0.08, 0.47, -0.16, 0.44]]), '#F4F2EA', 0.014); fil(g, el(-0.16, 0.455, 0.022), '#F4F2EA', 0.01); } }
  g.restore();
}
const headM = (kd, f, turn, back, beret, big) => once(['h', kd, f, turn, back, beret, big].join(), () => sheet(1.4, 1.5, big ? 900 : 440, (g) => headArt(g, PAL[kd], f, { turn, back, beret, cy: 0.55 })));
const earM = (kd, back, big) => once(['ear', kd, back, big].join(), () => sheet(0.7, 0.8, big ? 900 : 440, (g) => fur(g, PAL[kd], [el(0, 0.17, 0.16, 0.165), el(0, 0.05, 0.13, 0.12)], { seed: 9, inside: (l) => { if (!back) { soft(l, el(0, 0.17, 0.095, 0.1), '#6B3A26', 0.95); soft(l, el(0, 0.13, 0.08, 0.075), '#D59A72', 0.9); } } })));
// ---- things it holds ----
function bottle(g, x, y, a, kind) { g.save(); g.translate(x, y); g.rotate(a); if (kind === 'milk') { fil(g, pth([[-0.13, -0.32], [0.13, -0.32], [0.14, 0.1], [0.06, 0.2, 0.06, 0.24], [-0.06, 0.24], [-0.06, 0.2, -0.14, 0.1]]), '#FDFBF4', 0.03); fil(g, el(0, 0.29, 0.055, 0.075), '#E8A07A', 0.024); ln(g, [[-0.08, -0.22], [-0.08, 0.05]], 0.03, '#D8E4F0'); } else { fil(g, pth([[-0.11, -0.36], [0.11, -0.36], [0.115, 0.02], [0.1, 0.12, 0.048, 0.18], [0.048, 0.4], [-0.048, 0.4], [-0.048, 0.18], [-0.1, 0.12, -0.115, 0.02]]), '#7A4A1E', 0.03); fil(g, pth([[-0.11, -0.26], [0.11, -0.26], [0.11, -0.04], [-0.11, -0.04]]), '#F3E2B8', 0.018); fil(g, el(0, -0.15, 0.055), '#D7262E'); ln(g, [[-0.065, -0.32], [-0.068, 0.02]], 0.022, '#D9A25A'); } g.restore(); }
function load(g, kind, x, y) { g.save(); g.translate(x, y); if (kind === 'shell') { g.rotate(0.25); fil(g, pth([[-0.16, -0.5], [0.16, -0.5], [0.16, 0.12], [0.15, 0.42, 0, 0.62], [-0.15, 0.42, -0.16, 0.12]]), '#7C8A4A', 0.034); fil(g, pth([[-0.16, -0.5], [0.16, -0.5], [0.16, -0.36], [-0.16, -0.36]]), '#D9A03A', 0.024); fil(g, pth([[-0.158, 0.06], [0.158, 0.06], [0.158, 0.14], [-0.158, 0.14]]), '#D7262E', 0.018); ln(g, [[-0.08, -0.28], [-0.08, 0.02]], 0.04, '#A9B870'); }
  else { fil(g, pth([[-0.46, -0.3], [0.46, -0.3], [0.46, 0.3], [-0.46, 0.3]]), '#C98F4A', 0.036); for (const v of [-0.1, 0.1]) ln(g, [[-0.45, v], [0.45, v]], 0.018, '#7A4E22'); for (const u of [-0.36, 0.36]) fil(g, pth([[u - 0.06, -0.3], [u + 0.06, -0.3], [u + 0.06, 0.3], [u - 0.06, 0.3]]), '#A8703A', 0.022); fil(g, pth([[-0.17, -0.14], [0.17, -0.14], [0.17, 0.14], [-0.17, 0.14]]), '#F3E2B8', 0.016); fil(g, pth([[-0.05, -0.1], [0.05, -0.1], [0.05, 0.02], [0, 0.11], [-0.05, 0.02]]), '#D7262E'); } g.restore(); }
// ---- upright body: head centre (0, 1.95), shoulders (+-0.5, 1.42) ----
const HS = { stand: [0, 1.95], sit: [0, 1.27], walk: [0.98, 1.08], sleep: [0.62, 0.45], bundle: [0, 0.98] };
function upright(g, pal, { st = 0, back = false } = {}) {
  const lift = (s) => (st === s ? 0.1 : 0);
  for (const s of [-1, 1]) claws(g, s * 0.36, 0.1 + lift(s), s > 0 ? -0.5 : Math.PI + 0.5, 1);
  fur(g, pal, [cap(-0.3, 0.6, 0.28, -0.33, 0.2 + lift(-1), 0.2), cap(0.3, 0.6, 0.28, 0.33, 0.2 + lift(1), 0.2), el(-0.37, 0.1 + lift(-1), 0.25, 0.115), el(0.37, 0.1 + lift(1), 0.25, 0.115)], { seed: 4, base: shade(pal.c, 0.9) });
  fur(g, pal, [pth([[-0.34, 1.72], [-0.66, 1.5, -0.62, 1.2], [-0.78, 0.86, -0.6, 0.58], [-0.4, 0.34, 0, 0.36], [0.4, 0.34, 0.6, 0.58], [0.78, 0.86, 0.62, 1.2], [0.66, 1.5, 0.34, 1.72], [0, 1.86, -0.34, 1.72]])], { seed: 1, inside: (l) => { if (back) { soft(l, pth([[-0.06, 1.7], [0.06, 1.7], [0.1, 0.7], [-0.1, 0.7]]), pal.d, 0.3); soft(l, el(0, 0.72, 0.42, 0.26), pal.d, 0.22); } else { soft(l, el(0, 0.92, 0.42, 0.5), pal.b, 0.8); soft(l, el(0, 0.98, 0.32, 0.4), pal.l, 0.6); soft(l, pth([[-0.3, 1.55], [0, 1.28, 0.3, 1.55], [0.2, 1.42, 0, 1.38], [-0.2, 1.42, -0.3, 1.55]]), pal.m, 0.6); } } });
  if (back) fil(g, el(0, 0.6, 0.11, 0.095), pal.c, 0.03); else { ln(g, [[-0.3, 0.52], [-0.14, 0.4, 0, 0.42]], 0.02, pal.d); ln(g, [[0.3, 0.52], [0.14, 0.4, 0, 0.42]], 0.02, pal.d); }
}
function sitter(g, pal) {
  fur(g, pal, [pth([[-0.32, 1.14], [-0.6, 1.0, -0.6, 0.72], [-0.82, 0.3, -0.62, 0.08], [-0.3, -0.02, 0, 0.0], [0.3, -0.02, 0.62, 0.08], [0.82, 0.3, 0.6, 0.72], [0.6, 1.0, 0.32, 1.14], [0, 1.24, -0.32, 1.14]])], { seed: 1, inside: (l) => { soft(l, el(0, 0.5, 0.42, 0.42), pal.b, 0.8); soft(l, el(0, 0.55, 0.32, 0.33), pal.l, 0.6); soft(l, pth([[-0.3, 0.98], [0, 0.74, 0.3, 0.98], [0.2, 0.88, 0, 0.84], [-0.2, 0.88, -0.3, 0.98]]), pal.m, 0.6); } });
  for (const s of [-1, 1]) { fur(g, pal, [cap(s * 0.44, 0.24, 0.23, s * 0.62, 0.2, 0.21)], { seed: 5 + s }); claws(g, s * 0.68, 0.32, Math.PI / 2 - s * 0.25, 1.05); fil(g, el(s * 0.67, 0.2, 0.19, 0.2), pal.l, 0.034); pads(g, s * 0.67, 0.19, Math.PI / 2, 1.35); }
}
const bodyM = (kd, pose, fr, o = '') => once(['b', kd, pose, fr, o].join(), () => { const p = PAL[kd];
  if (pose === 'stand') return sheet(2.4, 2.4, 420, (g) => upright(g, p, { st: fr }));
  if (pose === 'back') return sheet(2.4, 2.4, 420, (g) => { upright(g, p, { st: fr, back: true }); arm(g, p, -1, -0.52, 1.42, 14, 2, { seed: 3 }); arm(g, p, 1, 0.52, 1.42, 14, 2, { seed: 6 }); });
  if (pose === 'sit') return sheet(2.4, 1.7, 420, (g) => sitter(g, p));
  if (pose === 'head') return sheet(2.6, 1.6, 640, (g) => fur(g, p, [pth([[-0.36, 1.0], [-0.72, 0.86, -0.84, 0.5], [-0.9, 0.2, -0.9, -0.1], [0.9, -0.1], [0.9, 0.2, 0.84, 0.5], [0.72, 0.86, 0.36, 1.0]])], { seed: 1, inside: (l) => { soft(l, el(0, 0.0, 0.5, 0.5), p.b, 0.8); soft(l, pth([[-0.42, 0.66], [0, 0.3, 0.42, 0.66], [0.26, 0.46, 0, 0.42], [-0.26, 0.46, -0.42, 0.66]]), p.m, 0.65); } }));
  if (pose === 'walk') return sheet(3.2, 2.0, 420, (g) => {
    const ph = fr / 8 * Math.PI * 2, still = o === 'still', leg = (x, f, near) => { const dx = still ? 0 : 0.26 * Math.sin(f), up = still ? 0 : 0.13 * Math.max(0, Math.cos(f)), q = near ? p : { ...p, c: shade(p.c, 0.72), l: shade(p.l, 0.72), d: shade(p.d, 0.8) }; claws(g, x + dx + 0.1, 0.09 + up, -0.25, 0.9); fur(g, q, [cap(x, 0.78, 0.25, x + dx * 0.55 + 0.02, 0.44 + up * 0.5, 0.19), cap(x + dx * 0.55 + 0.02, 0.44 + up * 0.5, 0.19, x + dx, 0.17 + up, 0.15), el(x + dx + 0.06, 0.1 + up, 0.2, 0.105)], { seed: near ? 5 : 6 }); };
    leg(0.66, ph + Math.PI, false); leg(-0.48, ph, false);
    fil(g, el(-1.1, 0.98, 0.1, 0.085), p.c, 0.03);
    fur(g, p, [pth([[-1.08, 0.82], [-1.1, 1.22, -0.62, 1.3], [-0.2, 1.24, 0.1, 1.32], [0.46, 1.5, 0.76, 1.34], [1.1, 1.2, 1.08, 0.86], [1.0, 0.56, 0.6, 0.52], [0, 0.4, -0.62, 0.5], [-1.04, 0.54, -1.08, 0.82]])], { seed: 1, inside: (l) => { soft(l, pth([[-0.9, 0.62], [0, 0.4, 0.9, 0.6], [0.9, 0.3], [-0.9, 0.3]]), p.d, 0.4); soft(l, el(0.4, 1.2, 0.36, 0.14, 0.1), p.l, 0.45); soft(l, el(-0.6, 1.16, 0.3, 0.1), p.l, 0.4); } });
    leg(0.44, ph, true); leg(-0.7, ph + Math.PI, true); ln(g, [[0.2, 0.96], [0.26, 0.66, 0.24, 0.6]], 0.022, p.d); ln(g, [[-0.46, 1.0], [-0.36, 0.76, -0.44, 0.62]], 0.022, p.d); });
  if (pose === 'sleep') return sheet(3.0, 1.7, 420, (g) => {
    fur(g, p, [pth([[-1.18, 0.3], [-1.24, 0.95, -0.5, 1.08], [0.2, 1.16, 0.62, 0.8], [0.98, 0.5, 0.9, 0.12], [0.6, -0.02, 0, 0.0], [-0.9, -0.04, -1.12, 0.08], [-1.2, 0.16, -1.18, 0.3]])], { seed: 1, inside: (l) => { soft(l, el(-0.5, 0.95, 0.5, 0.14, 0.08), p.l, 0.5); soft(l, pth([[-1.2, 0.2], [0, 0.0, 0.9, 0.2], [0.9, -0.2], [-1.2, -0.2]]), p.d, 0.4); } });
    claws(g, -0.12, 0.13, -0.1, 1.1); fur(g, p, [cap(-0.74, 0.42, 0.34, -0.46, 0.16, 0.17), cap(-0.46, 0.15, 0.15, -0.16, 0.13, 0.13)], { seed: 5 }); });
  if (pose === 'bundle') return sheet(2.4, 1.9, 420, (g) => { fil(g, pth([[-0.5, 0.86], [-0.86, 0.5, -0.76, 0.06], [-0.4, -0.04, 0, 0], [0.4, -0.04, 0.76, 0.06], [0.86, 0.5, 0.5, 0.86]]), '#D6B27A', 0.036); const r = rng(4); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 1.3, y = 0.08 + r() * 0.66; ln(g, [[x, y], [x + 0.07, y]], 0.012, r() < 0.5 ? '#A8824A' : '#EBCF9C'); } ln(g, [[-0.5, 0.6], [-0.56, 0.3, -0.44, 0.1]], 0.024, '#8A6638'); ln(g, [[0.46, 0.62], [0.52, 0.36, 0.4, 0.12]], 0.024, '#8A6638'); fil(g, el(0, 0.84, 0.56, 0.15), '#7A5A30', 0.034); });
  throw new Error('no body ' + pose); });
// ---- arms and what they hold: one card in front of body and head ----
const armM = (kd, set, q, hold) => once(['a', kd, set, q, hold].join(), () => { const p = PAL[kd], f = q / 8, mx = (a, b) => a + (b - a) * f;
  const S = (fn) => sheet(3.0, 3.2, 420, fn), y = set.startsWith('sit') ? 0.92 : 1.42, X = 0.5;
  const rest = (g, sd) => y < 1 ? arm(g, p, sd, sd * X, y, 18, -14, { seed: 6 + sd, L: 0.36 }) : arm(g, p, sd, sd * X, y, 16, 3, { seed: 6 + sd });
  switch (set) {
    case 'down': return S((g) => { rest(g, -1); rest(g, 1); });
    case 'sitdown': return S((g) => { rest(g, -1); rest(g, 1); });
    case 'salute': return S((g) => { rest(g, 1); arm(g, p, -1, -X, y, mx(16, 118), mx(3, 222), { seed: 5 }); });
    case 'wave': return S((g) => { rest(g, 1); arm(g, p, -1, -X, y, mx(16, 132), mx(3, 176), { seed: 5, palm: f > 0.45 }); });
    case 'sitwave': return S((g) => { rest(g, 1); arm(g, p, -1, -X, y, mx(18, 130), mx(-14, 176), { seed: 5, palm: f > 0.45, L: mx(0.36, 0.46) }); });
    case 'carry': return S((g) => { load(g, hold, 0, hold === 'shell' ? 1.12 : 1.04); const e = hold === 'shell' ? 8 : 0; arm(g, p, 1, X, y, 22 - e, -42 - e, { seed: 5, L: 0.42 }); arm(g, p, -1, -X, y, 20 - e, -40 - e, { seed: 7, L: 0.42 }); });
    case 'hug': return S((g) => { arm(g, p, 1, X, y, 26, -58, { seed: 5, L: 0.5 }); arm(g, p, -1, -X, y, 22, -72, { seed: 7, L: 0.5 }); });
    case 'sitdrink': return S((g) => { const a = mx(0.1, -2.35), bx = mx(-0.3, -0.3), by = mx(0.78, 1.34); rest(g, 1); bottle(g, bx, by, a, hold); fur(g, p, [cap(-X, y, 0.2, -X - 0.26, mx(0.72, 0.98), 0.17), cap(-X - 0.26, mx(0.72, 0.98), 0.17, bx - 0.13, by - 0.1, 0.135), el(bx - 0.09, by - 0.06, 0.15)], { seed: 5 }); });
    case 'siteat': return S((g) => { rest(g, 1); fur(g, p, [cap(-X, y, 0.2, -X - 0.22, y - 0.14, 0.17), cap(-X - 0.22, y - 0.14, 0.17, -0.26, mx(0.72, 0.98), 0.14), el(-0.22, mx(0.74, 1.0), 0.165)], { seed: 5 }); });
    case 'sucklemilk': return sheet(3.0, 3.2, 420, (g) => { bottle(g, 0.03, 0.72, -0.08, 'milk'); for (const s of [-1, 1]) fur(g, p, [cap(s * 0.46, 0.9, 0.2, s * 0.56, 0.62, 0.17), cap(s * 0.56, 0.62, 0.17, s * 0.17, 0.58, 0.14)], { seed: 6 + s }); });
    case 'bundle': return S((g) => { for (const s of [-1, 1]) { claws(g, s * 0.3, 0.74, -Math.PI / 2, 0.9); fur(g, p, [el(s * 0.3, 0.82, 0.14, 0.13)], { seed: 6 + s }); } });
    case 'paws': return S((g) => { claws(g, 1.05, 0.11, -0.05, 1.15); fur(g, p, [cap(0.4, 0.15, 0.17, 0.98, 0.12, 0.14)], { seed: 7 }); });
  } throw new Error('no arms ' + set); });
const BODY = { stand: 'stand', salute: 'stand', wave: 'stand', carry: 'stand', hug: 'stand', wrestle: 'stand', back: 'back', sit: 'sit', sitwave: 'sit', sitdrink: 'sit', siteat: 'sit', suckle: 'sit', walk: 'walk', sleep: 'sleep', head: 'head', bundle: 'bundle' };
const ARMS = { stand: 'down', salute: 'salute', wave: 'wave', carry: 'carry', hug: 'hug', wrestle: 'hug', sit: 'sitdown', sitwave: 'sitwave', sitdrink: 'sitdrink', siteat: 'siteat', suckle: 'sucklemilk', sleep: 'paws', bundle: 'bundle' };
const KIND = { adult: { s: 1, head: 1 }, old: { s: 1.03, head: 1 }, cub: { s: 0.335, head: 1.22 } };
const _p = new THREE.Vector3();
export function makeBear(kind = 'adult') {
  const kd = typeof kind === 'string' ? kind : kind.size || kind.kind || 'adult', K = KIND[kd];
  const root = new THREE.Group(), pose = new THREE.Group(), headG = new THREE.Group(); root.add(pose); pose.add(headG);
  const mk = (par, z, ro) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), undefined); m.position.z = z; m.castShadow = true; m.userData.ro = ro; par.add(m); return m; };
  const body = mk(pose, 0), front = mk(pose, 0.05), headP = mk(headG, 0.012), ears = [mk(headG, -0.004), mk(headG, -0.004)];
  const set = (m, mat, oy = 0) => { m.material = mat; const { w, h } = mat.userData; m.scale.set(w, h, 1); m.position.y = h / 2 - PAD - oy; };
  let ry = 0; const plain = root.updateMatrixWorld;       // turn to the camera at the last moment, whatever order the shot calls things in
  root.updateMatrixWorld = function (f) { _p.setFromMatrixPosition(root.matrixWorld); root.parent && _p.copy(root.position).applyMatrix4(root.parent.matrixWorld); root.rotation.set(0, Math.atan2(camera.position.x - _p.x, camera.position.z - _p.z) + ry, 0); plain.call(this, f); };
  const id = { adult: 0.4, old: 1.7, cub: 2.9 }[kd];
  function put(t, x, y, z, o = {}) {
    const { pose: ps = 'stand', face = 'neutral', s = 1, dir = 1, tilt = 0, bob = 1, arm: am = 1, k = 0, walk = 0, cap: hat = false, hold, turn, nod = 0, ear = 0, gap = 0.05 } = o, B = BODY[ps]; if (!B) throw new Error('bear pose ' + ps);
    root.visible = true; root.position.set(x, y, z); root.scale.setScalar(1); ry = o.ry || 0;
    const big = B === 'head', T = Math.PI * 2, br = Math.sin(t * T * (B === 'sleep' ? 0.32 : 0.5) + id), S = s * K.s, w = walk || 0; let fr = 0, by = 0, sway = 0;
    if (B === 'walk') { const sp = o.walk ?? 1.4 * bob; fr = sp ? ((Math.floor(t * sp * 4 + 1e-6) % 8) + 8) % 8 : 0; by = sp ? 0.03 * Math.abs(Math.sin(t * sp * Math.PI)) : 0; set(body, bodyM(kd, 'walk', sp ? fr : 0, sp ? '' : 'still')); }
    else { if (w && (B === 'stand' || B === 'back')) { const c = Math.sin(t * Math.PI * w); fr = c > 0.3 ? 1 : c < -0.3 ? -1 : 0; by = 0.03 * Math.abs(c); sway = -2.6 * c; } set(body, bodyM(kd, B, fr)); }
    pose.scale.set(S * dir * (1 - 0.006 * br * bob), S * (1 + (B === 'sleep' ? 0.022 : 0.012) * br * bob), S); pose.position.y = by * S; pose.rotation.z = (tilt * dir + sway) * D2;
    const A = ARMS[ps]; front.visible = !!A; if (A) { const moving = ['salute', 'wave', 'sitwave'].includes(A), q = Math.round(Math.max(0, Math.min(1, moving ? am : k)) * 8); set(front, armM(kd, A, q, A === 'carry' ? hold || 'crate' : A === 'sitdrink' ? hold || 'bottle' : '')); front.position.z = A === 'hug' ? 0.16 : gap;
      if (moving && q === 8 && A !== 'salute') { const a = (3.5 * Math.sin(t * T * 1.25)) * D2 * bob, sy = B === 'sit' ? 0.92 : 1.42; front.rotation.z = a; const h = front.position.y - sy; front.position.x = -0.5 + 0.5 * Math.cos(a) - h * Math.sin(a); front.position.y = sy + 0.5 * Math.sin(a) + h * Math.cos(a); } else { front.rotation.z = 0; front.position.x = 0; } }
    // head
    const back = B === 'back', hb = B === 'head' ? [0, 1.12] : HS[B === 'back' ? 'stand' : B], hs = (big ? 1.32 : B === 'walk' ? 0.94 : 1) * K.head; let ex = B === 'sleep' && face === 'neutral' ? 'sleep' : face;
    const tn = turn ?? (B === 'walk' || B === 'sleep' ? 1 : A === 'carry' ? 1 : 0), per = 3.1 + id * 0.3, ph = (t + id * 1.3) % per; if (['neutral', 'sad', 'chew', 'surprised'].includes(ex) && ph < 0.09) ex = 'blink'; if (ps === 'sitdrink' && k > 0.5 && face === 'neutral') ex = 'sipping'; if (ps === 'suckle' && face === 'neutral') ex = 'sipping';
    set(headP, headM(kd, ex, tn, back, hat, big), 0.55); headP.position.x = 0; headG.scale.setScalar(hs);
    const nd = (B === 'walk' ? 2.2 * Math.sin(t * Math.PI * 1.4) : 1.6 * Math.sin(t * T * 0.27 + id)) * bob, chew = face === 'chew' ? 0.02 * Math.sin(t * T * 3.2) : 0;
    headG.position.set(hb[0], hb[1] + (K.head - 1) * 0.42 + 0.012 * br * bob + chew + (B === 'sleep' ? 0.01 * br : 0), 0.02); headG.rotation.z = (nd + nod + (B === 'sleep' ? -9 : 0) + (ps === 'sitdrink' ? 9 * k : 0)) * D2; headP.scale.y *= 1 + chew;
    const tw = ((t + id) % 2.6) < 0.22 ? Math.sin(((t + id) % 2.6) / 0.22 * T) : 0;
    ears.forEach((e, i) => { const sd = i ? 1 : -1; set(e, earM(kd, back, big)); const a = (-sd * 32 + (i ? tw * 9 * bob + ear * 26 : -tw * 2)) * D2; e.rotation.z = a; const h = e.position.y; e.position.x = sd * 0.31 + tn * (sd > 0 ? 0.0 : 0.05) - Math.sin(a) * h; e.position.y = 0.27 + Math.cos(a) * h; });
  }
  return { root, put, kind: kd };
}
// A bear's forearm and paw as one card, 1.5 wide x 3 long: the arm comes up from the bottom edge, claws point up. pads = palm side. Origin = middle of the paw.
export const makePaw = (kind = 'adult', pads = false) => { const p = PAL[kind], m = sheet(1.9, 3.4, 300, (g) => {
  const claw = (x, a) => { g.save(); g.translate(x, 2.62 - Math.abs(x) * 0.24); g.rotate(-a); fil(g, pth([[-0.075, 0], [-0.07, 0.2, 0.01, 0.4], [0.075, 0.2, 0.075, 0]]), '#F6EBCF', 0.03); ln(g, [[-0.02, 0.05], [-0.02, 0.18, 0.0, 0.28]], 0.02, '#C9B58A'); g.restore(); };
  [-0.48, -0.24, 0, 0.24, 0.48].forEach((x) => claw(x, x * 0.5));
  fur(g, p, [cap(0, -0.6, 0.36, 0, 1.7, 0.4), el(0, 2.12, 0.62, 0.5), ...[-0.48, -0.24, 0, 0.24, 0.48].map((x) => el(x, 2.55 - Math.abs(x) * 0.3, 0.16, 0.18))], { lw: 0.04, seed: 11, inside: pads ? (l) => { l.fillStyle = '#5A3524'; l.fill(el(0, 2.0, 0.34, 0.24)); [-0.42, -0.15, 0.15, 0.42].forEach((x) => l.fill(el(x, 2.46 - Math.abs(x) * 0.26, 0.095, 0.115))); } : null });
  if (!pads) for (const x of [-0.36, -0.12, 0.12, 0.36]) ln(g, [[x, 2.62 - Math.abs(x) * 0.3], [x, 2.36 - Math.abs(x) * 0.2]], 0.03);
}); const q = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.4).translate(0, 1.7 - PAD - 2.15, 0), m); q.castShadow = true; return q; };
