// Đồ vật và công cụ chuyển động riêng cho phim.
import * as THREE from 'three';
import { toon, noInk, tex, mesh, group, ball, box, tube, lathe, human } from '../../../nhan-vat/src/kit.js';
import { INK } from '../../../nhan-vat/src/ba-tu.js';
export const V = (...a) => new THREE.Vector3(...a);
const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);

// ---- thời gian ----
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const em = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
export const K = (t, ...k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) { const [a, u] = k[i - 1], [b, v] = k[i]; return u + (v - u) * em((t - a) / (b - a)); } return k.at(-1)[1]; };
export const bat = (t, t0, d = .28) => { const x = (t - t0) / d; if (x <= 0) return 0; if (x >= 1) return 1; const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; }; // nảy lố rồi về 1
export const rung = (t, t0, a, f = 9, k = 6) => t < t0 ? 0 : a * Math.exp(-k * (t - t0)) * Math.sin(f * 2 * Math.PI * (t - t0));
export const mix = (A, B, u) => { const o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) { const a = A[k] || [0, 0, 0], b = B[k] || [0, 0, 0]; o[k] = a.map((v, i) => v + (b[i] - v) * u); } return o; };

// ---- hiệu ứng ----
export function giot(s, n, col, r = .035, seed = 3) { // hạt văng: set(t từ lúc nổ, gốc)
  let k = seed; const rn = () => (k = (k * 16807) % 2147483647) / 2147483647, L = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rn() * .5, v = .7 + rn() * 1.1; L.push([mesh(ball(r * (.5 + rn() * .8)), toon(col), s), Math.cos(a) * v * .8, 1.5 + rn() * 1.6, Math.sin(a) * v * .5]); }
  return (t, o, m = 1) => { for (const [b, x, y, z] of L) { const h = y * t * m - 4.6 * t * t; b.visible = t > 0 && h > -.05; b.position.set(o[0] + x * t * m, o[1] + h, o[2] + z * t * m); } };
}
export function gon(s, px, pz, r, col = '#A87B42', y = .026) { // vòng gợn lan ra
  const L = [0, 1, 2].map(() => { const m = mesh(new THREE.TorusGeometry(1, .035, 6, 56), noInk(new THREE.MeshBasicMaterial({ color: col, transparent: true })), s, [px, y, pz], [-Math.PI / 2, 0, 0]); m.castShadow = false; return m; });
  return (t, x = px, z = pz) => L.forEach((m, i) => { const u = ((t * .7 + i / 3) % 1 + 1) % 1; m.position.x = x; m.position.z = z; m.scale.set(r * (.6 + 1.1 * u), r * (.6 + 1.1 * u) * .8, .12); m.material.opacity = (1 - u) * .8; });
}
export function day(s, r = .022, col = '#E9C46A') { const m = mesh(new THREE.BufferGeometry(), toon(col), s); return (pts) => { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 70, r, 8); }; }
export function mui(s, col, r = .017) { // mũi tên: set(gốc, ngọn, cỡ)
  const g = group(s), a = mesh(cyl(1, 1, 1, 14), toon(col), g), b = mesh(new THREE.ConeGeometry(1, 1, 22), toon(col), g);
  return (o, e, k = 1) => { const A = V(...o), d = V(...e).sub(A), L = d.length() * cl(k); g.visible = k > .02; d.normalize(); g.position.copy(A); g.quaternion.setFromUnitVectors(V(0, 1, 0), d); const h = Math.min(r * 6, L * .5); a.scale.set(r, Math.max(.001, L - h), r); a.position.y = (L - h) / 2; b.scale.set(r * 3, h, r * 3); b.position.y = L - h / 2; };
}

// ---- đồ vật ----
export function dongho(r, h, m) { // mặt đồng hồ quay về +z
  const g = new THREE.Group(), map = tex(1024, 1024, (x) => { x.fillStyle = '#FFFBEF'; x.fillRect(0, 0, 1024, 1024); x.translate(512, 512); x.fillStyle = INK; x.font = '900 128px "Segoe UI Black"'; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; x.fillText(i, Math.sin(a) * 372, -Math.cos(a) * 372 + 8); } for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); x.fillRect(-4, -492, i % 5 ? 6 : 14, i % 5 ? 22 : 40); x.restore(); } });
  const d = mesh(new THREE.CircleGeometry(r, 72), noInk(new THREE.MeshBasicMaterial({ map })), g, [0, 0, .031 * r * 2]); d.castShadow = false;
  mesh(cyl(r * 1.06, r * 1.06, r * .1, 64), toon('#E23B34'), g, [0, 0, 0], [Math.PI / 2, 0, 0]); mesh(new THREE.TorusGeometry(r * 1.05, r * .075, 14, 72), toon('#E23B34'), g, [0, 0, r * .05]);
  const kim = (w, l, c, z) => { const p = group(g, [0, 0, r * z]); mesh(box(w * r, l * r, .03 * r, .01 * r), toon(c), p, [0, l * r * .42, 0]); return p; };
  g.gio = kim(.09, .5, INK, .1); g.phut = kim(.065, .78, INK, .13); g.giay = kim(.028, .84, '#E23B34', .16); mesh(ball(r * .055), toon('#E23B34'), g, [0, 0, r * .16]);
  g.dat = (h, m, s = 0) => { g.phut.rotation.z = -m * Math.PI / 30; g.gio.rotation.z = -(h + m / 60) * Math.PI / 6; g.giay.rotation.z = -s * Math.PI / 30; }; g.dat(h, m); return g;
}
export function noi() { const g = new THREE.Group(); mesh(lathe([[0, 0], [.17, 0], [.215, .03], [.225, .12], [.21, .2], [.2, .215]]), toon('#AEBBC6'), g); mesh(new THREE.TorusGeometry(.207, .012, 10, 48), toon('#EEF4F8'), g, [0, .215, 0], [Math.PI / 2, 0, 0]);
  for (const s of [1, -1]) mesh(new THREE.TorusGeometry(.045, .013, 8, 24), toon('#3B4552'), g, [s * .24, .15, 0], [Math.PI / 2, 0, 0]); const n = g.nap = group(g, [0, .22, 0]); mesh(lathe([[0, .06], [.1, .05], [.19, .012], [.205, 0], [0, 0]].reverse()), toon('#D5DFE8'), n); mesh(ball(.028), toon('#3B4552'), n, [0, .082, 0]); return g; }
function banh(p, x, y, z, r) { const g = group(p, [x, y, z]); mesh(cyl(r, r, .13, 32), toon('#2B2830'), g, [0, 0, 0], [Math.PI / 2, 0, 0]); mesh(cyl(r * .55, r * .55, .14, 24), toon('#D5DFE8'), g, [0, 0, 0], [Math.PI / 2, 0, 0]); return g; }
export function jeep() { // đầu xe về +x
  const g = new THREE.Group(), x = toon('#5E7F4B'), d = toon('#3B4552'), b = g.than = group(g);
  mesh(box(1.25, .26, .62, .05), x, b, [0, .38, 0]); mesh(box(.5, .16, .56, .05), x, b, [.4, .56, 0]); mesh(box(.12, .1, .7, .03), d, b, [.66, .3, 0]); mesh(box(.12, .1, .7, .03), d, b, [-.66, .3, 0]);
  mesh(box(.03, .28, .54, .012), toon('#BDE8F2'), b, [.13, .74, 0], [0, 0, .15]); for (const z of [.26, -.26]) { mesh(tube([[-.55, .5, z], [-.55, .95, z], [-.1, .98, z], [.1, .86, z]], .02), d, b); mesh(ball(.055), toon('#FFE9A8'), b, [.66, .5, z * .8], [0, 0, 0], [.4, 1, 1]); mesh(box(.42, .05, .1, .02), d, b, [.42, .47, z * 1.22]); }
  mesh(box(.5, .03, .56, .01), toon('#E9C46A'), b, [-.32, .98, 0]); mesh(box(.16, .22, .2, .04), toon('#8D6B3A'), b, [-.18, .6, .13]); mesh(cyl(.17, .17, .1, 32), toon('#2B2830'), b, [-.7, .55, 0], [0, 0, Math.PI / 2]);
  g.banh = []; for (const X of [.42, -.42]) for (const z of [.3, -.3]) g.banh.push(banh(g, X, .19, z, .19)); return g;
}
export function xehoi() { const g = new THREE.Group(), c = toon('#E23B34'); mesh(box(1.2, .24, .56, .1), c, g, [0, .28, 0]); mesh(box(.66, .26, .5, .11), c, g, [-.05, .48, 0]); mesh(box(.56, .16, .515, .05), toon('#BDE8F2'), g, [-.05, .5, 0]); mesh(box(.05, .24, .52, .02), c, g, [-.04, .49, 0]); for (const z of [.18, -.18]) mesh(ball(.05), toon('#FFE9A8'), g, [.59, .31, z], [0, 0, 0], [.4, 1, 1]); for (const X of [.35, -.35]) for (const z of [.25, -.25]) banh(g, X, .14, z, .14); return g; }
export function chuXe() { // người thả dây
  const da = toon('#C98D62'), ao = toon('#2F6FB3'); const J = human({ leg: [.32, .3], legR: [.08, .07, .062], hipW: .09, arm: [.22, .2], armR: [.062, .055, .05], shoulder: [.2, .4], headR: .19, headY: .67, torso: [[0, -.09], [.18, -.09], [.2, -.05], [.21, .1], [.2, .3], [.16, .43], [.07, .48], [0, .485]], skin: da, shirt: ao, sleeve: ao, pants: toon('#C9B48A'),
    face: (x) => { x.fillStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(512 + s * 170, 470, 34, 42, 0, 0, 7); x.fill(); x.fillRect(512 + s * 170 - 80, 350, 160, 26); } x.beginPath(); x.moveTo(380, 720); x.quadraticCurveTo(512, 620, 644, 720); x.quadraticCurveTo(512, 690, 380, 720); x.fill(); x.fillRect(450, 780, 124, 18); }, foot: (f) => mesh(box(.12, .08, .25, .03), toon('#7A4A28'), f, [0, -.05, .045]) });
  mesh(ball(.2), toon('#2E2226'), J.head, [0, .03, -.035]); mesh(new THREE.SphereGeometry(.205, 32, 16, 0, 6.283, 0, 1.45), toon('#E9C46A'), J.head, [0, .045, 0]); mesh(box(.24, .02, .17, .01), toon('#E9C46A'), J.head, [0, .07, .22]); return J.face('');
}
export function saobien() { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .035 : .085; sh.lineTo(Math.sin(a) * r, Math.cos(a) * r); } return mesh(new THREE.ExtrudeGeometry(sh, { depth: .012, bevelSize: .012, bevelThickness: .01, bevelSegments: 3 }), toon('#F47B20')); }

// ---- chữ và hình 2D đè lên khung (toạ độ 1080x1920) ----
export const chieu = (c, p) => { const v = V(...p).project(c); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
export function nhan(x, s, px, py, k, bg = '#FFD25A', size = 78, mau = INK) { if (k <= .02) return; x.save(); x.translate(px, py); x.rotate(-.04); x.scale(k, k); x.font = `900 ${size}px "Segoe UI Black"`; const w = x.measureText(s).width + size * .8, h = size * 1.45; x.fillStyle = bg; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 26); x.fill(); x.stroke(); x.fillStyle = mau; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 3); x.restore(); }
export function chu(x, s, px, py, size, col, a = 1, rot = 0) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(px, py); x.rotate(rot); x.font = `900 ${size}px "Segoe UI Black"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = INK; x.lineWidth = size * .2; x.strokeText(s, 0, 0); x.fillStyle = col; x.fillText(s, 0, 0); x.restore(); }
export function tia(x, col, a = 1, cx = 540, cy = 700, r0 = 620, n = 34, seed = 1) { x.save(); x.globalAlpha = a; x.fillStyle = col; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + Math.sin(i * 7.3 + seed * 5) * .07, d = .012 + .012 * Math.abs(Math.sin(i * 3.1 + seed)), r = r0 + 160 * Math.sin(i * 12.9 + seed * 3); x.beginPath(); x.moveTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r * 1.35); x.lineTo(cx + Math.cos(t - d) * 1900, cy + Math.sin(t - d) * 1900); x.lineTo(cx + Math.cos(t + d) * 1900, cy + Math.sin(t + d) * 1900); x.fill(); } x.restore(); }
export function may(x, cx, cy, w, h, k = 1, fill = '#fff') { x.save(); x.translate(cx, cy); x.scale(k, k); const n = 11, L = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283; L.push([Math.cos(a) * w * .42, Math.sin(a) * h * .4, w * .17]); } for (const [d, c] of [[9, INK], [0, fill]]) { x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, w * .44 + d, h * .42 + d, 0, 0, 7); x.fill(); for (const [a, b, r] of L) { x.beginPath(); x.arc(a, b, r + d, 0, 7); x.fill(); } } x.restore(); }
export function vienmay(x) { // khung mây: đang tưởng tượng
  const L = []; for (let i = 0; i <= 8; i++) { L.push([i * 135, 0, 95 + 22 * (i % 2)], [i * 135, 1920, 95 + 22 * ((i + 1) % 2)]); } for (let i = 1; i < 14; i++) { L.push([0, i * 137, 78 + 20 * (i % 2)], [1080, i * 137, 78 + 20 * ((i + 1) % 2)]); }
  for (const [d, c] of [[10, INK], [0, '#fff']]) { x.fillStyle = c; for (const [a, b, r] of L) { x.beginPath(); x.arc(a, b, r + d, 0, 7); x.fill(); } }
}
