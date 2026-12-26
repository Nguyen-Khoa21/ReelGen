// Bối cảnh và đồ vật tập 4: vũ trụ, con tàu, hũ dưa cải, khoai lang, bộ đồ phi hành gia, tên lửa.
import * as THREE from 'three';
import { toon, noInk, tex, mesh, group, ball, box, tube, lathe } from '../../../nhan-vat/src/kit.js';
import { baTu, phuot, gio, INK } from '../../../nhan-vat/src/ba-tu.js';
import { stage } from '../../../nhan-vat/src/canh.js';
import { V, cl, K } from './do.js';
const { sin, cos, PI, max, min, abs, acos } = Math;
const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);
const phang = (color, o = {}) => noInk(new THREE.MeshBasicMaterial({ color, ...o }));
const kinh = (o = .16) => noInk(new THREE.MeshBasicMaterial({ color: '#D8F6FF', transparent: true, opacity: o, depthWrite: false }));
const ngau = (k) => () => (k = (k * 16807) % 2147483647) / 2147483647;

// ---- nền trời, sao, Trái Đất ----
export const nenTroi = (a = '#10235A', b = '#2A66A8') => tex(16, 1024, (x) => { const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 16, 1024); });
export function traiDat(s, p = [12, -47, -80], r = 40, xoay = [.5, .6, .2]) {
  const m = tex(2048, 1024, (x) => { x.fillStyle = '#3FA9E0'; x.fillRect(0, 0, 2048, 1024); const rn = ngau(11);
    for (let i = 0; i < 15; i++) { const X = rn() * 2048, Y = 160 + rn() * 700; for (let j = 0; j < 9; j++) { x.fillStyle = j % 4 ? '#6BB377' : '#8CC97E'; x.beginPath(); x.ellipse(X + (rn() - .5) * 230, Y + (rn() - .5) * 170, 40 + rn() * 80, 30 + rn() * 55, rn() * 3, 0, 7); x.fill(); } }
    x.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { const X = rn() * 2048, Y = rn() * 1024; for (let j = 0; j < 4; j++) { x.beginPath(); x.ellipse(X + j * 44, Y + 10 * sin(j * 2), 58, 17 + rn() * 9, 0, 0, 7); x.fill(); } } });
  const g = group(s, p), e = mesh(new THREE.SphereGeometry(r, 96, 64), phang('#fff', { map: m }), g); e.rotation.set(...xoay); e.castShadow = e.receiveShadow = false;
  for (const [k, o] of [[1.035, .35], [1.08, .16]]) { const h = mesh(new THREE.SphereGeometry(r * k, 64, 48), phang('#9BE3FF', { transparent: true, opacity: o, side: THREE.BackSide, depthWrite: false }), g); h.castShadow = false; } return e;
}
export function vutru(S, { sun = [3.5, 5, 6], span = 2.6, dat = [12, -47, -80, 40], nen } = {}) {
  const s = S.scene = stage(sun, span); s.background = nenTroi(...(nen || []));
  const rn = ngau(5), N = 1500, I = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 1), phang('#fff'), N), M = new THREE.Matrix4(); I.frustumCulled = false;
  const huong = () => { const z = rn() * 2 - 1, a = rn() * 6.283, q = Math.sqrt(1 - z * z); return V(q * cos(a), z, q * sin(a)); };
  for (let i = 0; i < N; i++) { const d = huong().multiplyScalar(150), k = .1 + .24 * rn() ** 3; M.makeScale(k, k, k).setPosition(d); I.setMatrixAt(i, M); } s.add(I);
  const sh = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? .2 : 1; sh.lineTo(sin(a) * r, cos(a) * r); } const G = new THREE.ShapeGeometry(sh), L = [...Array(170)].map((_, i) => { const m = mesh(G, phang(i % 3 ? '#FFF3C4' : '#fff'), s, huong().multiplyScalar(145).toArray()); m.lookAt(0, 0, 0); m.castShadow = false; m.k = .7 + rn() * .9; return m; });
  s.nhay = (t) => L.forEach((m, i) => m.scale.setScalar(m.k * (1 + .28 * sin(t * 3.1 + i * 1.7)))); s.nhay(0);
  if (dat) s.dat = traiDat(s, dat.slice(0, 3), dat[3]); return s;
}

// ---- khoai lang, giỏ khoai, tô cà ri ----
export function khoai(k = 1, seed = 1, mau = '#D2558C') {
  const q = new THREE.SphereGeometry(.062, 40, 26), p = q.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i) / .062, y = p.getY(i), z = p.getZ(i); const f = 1 - .32 * abs(x) ** 2.2 + .07 * sin(x * 5 + seed * 2), u = .012 * sin(x * 2.4 + seed); p.setXYZ(i, x * .125, y * f + u, z * f); } q.computeVertexNormals();
  const g = new THREE.Group(); mesh(q, toon(mau), g); for (const [x, a] of [[-.05, .3], [.02, 1.6], [.06, -.4], [-.02, 2.8], [.045, 3.9]]) mesh(box(.026, .007, .007, .003), noInk(toon('#9A3563')), g, [x, .057 * cos(a), .057 * sin(a)]); mesh(new THREE.ConeGeometry(.01, .05, 8), toon('#B34A78'), g, [.138, .01 * sin(seed), 0], [0, 0, -PI / 2]);
  g.scale.setScalar(k); return g;
}
const XEP = [[-.1, .27, .04, .3, .2], [.09, .27, .03, -.4, 1], [0, .275, -.05, .1, 2], [-.03, .33, .0, 1.2, 3], [.1, .325, -.03, .7, 4], [-.11, .325, -.03, -.6, 5], [.02, .375, .02, -.2, 6]];
export function gioKhoai(n = 7) { const g = gio(false); g.khoai = XEP.map(([x, y, z, a, k], i) => { const m = khoai(1.12, k); m.position.set(x, y, z); m.rotation.set(.3 * i, a, .12 * (i % 3 - 1)); g.add(m); return m; }); g.con = (m) => g.khoai.forEach((q, i) => { q.visible = i < m; }); g.con(n); return g; }
export function tocari(coKhoai = true) { const g = new THREE.Group(); mesh(lathe([[0, 0], [.16, 0], [.17, .03], [.3, .13], [.36, .25], [.345, .25], [.29, .14], [0, .13]]), toon('#FFFDF5'), g); mesh(new THREE.TorusGeometry(.353, .014, 8, 60), toon('#E23B34'), g, [0, .25, 0], [PI / 2, 0, 0]); mesh(cyl(.33, .3, .02, 48), toon('#F0A81E'), g, [0, .225, 0]); const rn = ngau(5);
  if (coKhoai) for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .06 + .024 * i, q = group(g, [r * sin(a), .25 + .02 * rn(), r * cos(a)]); q.rotation.set(rn() * .5, rn() * 3, rn() * .5); mesh(cyl(.062, .062, .06, 20), toon('#F58A2B'), q); mesh(cyl(.066, .066, .052, 20), toon('#C94F86'), q); }
  for (let i = 0; i < 9; i++) mesh(cyl(.012, .012, .02, 10), toon('#4FA64F'), g, [.26 * sin(i * 2.1), .245, .26 * cos(i * 2.1)], [.3, 0, 0]); return g; }

// ---- hũ dưa cải úp đầu ----
export function hu(J) {
  J.head.children.forEach((m) => { if (m.material?.color?.getHexString(THREE.SRGBColorSpace) === 'f59ac0') m.visible = false; });
  const g = J.hu = group(J.head, [0, 0, -.025]), P = [[.27, -.235], [.275, -.2], [.335, -.15], [.345, -.1], [.345, .16], [.32, .23], [.25, .3], [0, .3]];
  const k = mesh(lathe(P), kinh(.17), g); k.castShadow = k.receiveShadow = false; k.renderOrder = 6;
  mesh(new THREE.TorusGeometry(.272, .017, 12, 64), toon('#BFEAF5'), g, [0, -.225, 0], [PI / 2, 0, 0]);
  for (const [a, w, o, y0, y1] of [[-.62, .17, .62, -.08, .16], [-.36, .05, .5, -.04, .14], [2.35, .12, .4, -.08, .16]]) { const m = mesh(new THREE.CylinderGeometry(.349, .349, y1 - y0, 20, 1, true, a - w / 2, w), phang('#fff', { transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false }), g, [0, (y0 + y1) / 2, 0]); m.castShadow = m.receiveShadow = false; m.renderOrder = 7; }
  const nh = tex(640, 300, (x) => { x.fillStyle = '#FFD25A'; x.fillRect(0, 0, 640, 300); x.lineWidth = 18; x.strokeStyle = '#B4261E'; x.strokeRect(16, 16, 608, 268); x.fillStyle = '#B4261E'; x.font = '900 128px "Segoe UI Black"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DƯA CẢI', 320, 160); });
  const n = mesh(new THREE.CylinderGeometry(.352, .352, .15, 24, 1, true, -PI / 2 - .62, 1.0), phang('#fff', { map: nh }), g, [0, -.035, 0]); n.castShadow = false; n.renderOrder = 8; const n2 = mesh(n.geometry, phang('#E9B93C', { side: THREE.BackSide }), g, [0, -.035, 0]); n2.castShadow = false; n2.renderOrder = 8;
  J.hat.position.set(0, .243, -.03); for (const q of [1, -1]) mesh(tube([[q * .375, .24, .0], [q * .368, .05, .02], [q * .362, -.12, .04], [q * .29, -.235, .08]], .009), toon('#F59AC0'), J.head); mesh(tube([[.29, -.235, .08], [.19, -.25, .2], [0, -.255, .26], [-.19, -.25, .2], [-.29, -.235, .08]], .009), toon('#F59AC0'), J.head); return J;
}
// Bà Tư ngoài vũ trụ. b.w = tâm người (xoay quanh bụng), b.gio = giỏ khoai
export function baVuTru(s, { n = 7, gio: co = true } = {}) { const b = hu(baTu({ hat: true })); b.w = group(s); b.g.position.y = -.72; b.w.add(b.g); if (co) { b.gio = gioKhoai(n); s.add(b.gio); } return b; }
// Xách giỏ: quai nằm trong tay k; giỏ xoay theo người, thêm góc r
const q3 = new THREE.Quaternion(), q4 = new THREE.Quaternion();
export function xach(b, g = b.gio, k = 'L', r = [0, PI / 2, 0]) { const p = banTay(b, k); b.g.getWorldQuaternion(q3); q4.setFromEuler(new THREE.Euler(...r)); g.quaternion.copy(q3.multiply(q4)); const u = V(0, .415, 0).applyQuaternion(g.quaternion); g.position.set(p[0] - u.x, p[1] - u.y, p[2] - u.z); }
export const chanLo = (b, t, k = 1, ph = 0) => b.pose({ legL: [-.5 + .12 * k * sin(t * 1.9 + ph), 0, .1], kneeL: [.85 + .14 * k * sin(t * 1.7 + 1 + ph), 0, 0], footL: [.35, 0, 0], legR: [-.12 + .12 * k * sin(t * 1.7 + 2 + ph), 0, -.1], kneeR: [.6 + .14 * k * sin(t * 1.9 + ph), 0, 0], footR: [.4, 0, 0] });
// Tay phải ném khoai: Ts = các lúc buông tay. Lấy ở giỏ -> vung ra sau -> buông -> đà
const LAY = [-.02, .76, .29], VUNG = [-.4, 1.08, -.1], BUONG = [-.27, .95, .3], DA = [-.12, .68, .33], NGHI = [-.36, .68, .16];
export function tayNem(b, t, Ts, { nhanh = 1 } = {}) { const k = []; Ts.forEach((T, i) => { const gap = i ? T - Ts[i - 1] : 9, q = min(1, gap / .8) / nhanh; k.push([T - .62 * q, i || T > .9 ? LAY : LAY], [T - .5 * q, LAY], [T - .16 * q, VUNG], [T - .1 * q, VUNG], [T, BUONG], [T + .12 * q, DA]); }); k.unshift([k[0][0] - .4, NGHI]); k.push([k.at(-1)[0] + .5, NGHI]); tay(b, 'R', o(b, ...[0, 1, 2].map((c) => K(t, ...k.map(([a, p]) => [a, p[c]])))), -.3); const T = Ts.find((T) => t < T + .3); const u = T === undefined ? 0 : K(t, [T - .4, 0], [T - .12, -1], [T + .04, 1], [T + .3, 0]); b.torso.rotation.y = -.28 * u * -1; b.torso.rotation.x = .07 + .1 * max(0, u); }
// Củ khoai nằm trong tay tới lúc buông, sau đó bay thẳng đều (không có gì cản). dat(t) đặt cả người bà.
export function bayKhoai(s, b, dat, Ts, v = [5, .3, 0], { nhanh = 1, xoay = 5 } = {}) { const L = Ts.map((_, i) => { const m = khoai(1.12, i + 1); s.add(m); return m; }), P = Ts.map((T) => { dat(T); return banTay(b, 'R'); }); return (t) => L.forEach((m, i) => { const T = Ts[i], gap = i ? T - Ts[i - 1] : 9, q = min(1, gap / .8) / nhanh; m.visible = t > T - .5 * q; if (t < T) { const h = b.handR.localToWorld(V(0, -.075, .02)); m.position.copy(h); b.handR.getWorldQuaternion(m.quaternion); } else { const e = t - T; m.position.set(P[i][0] + v[0] * e, P[i][1] + v[1] * e, P[i][2] + v[2] * e); m.rotation.set(xoay * e, i, xoay * .7 * e); } }); }

// ---- Anh Phượt mặc đồ phi hành gia ----
export function phiHanh(s) {
  const a = phuot(), doi = { f47b20: '#F4F7FB', '6b7b4b': '#F4F7FB', '7a4a28': '#A9B8C6' }; a.g.traverse((m) => { const h = m.material?.color?.getHexString(THREE.SRGBColorSpace); if (doi[h]) m.material.color.set(doi[h]); });
  const cam_ = toon('#F47B20'), xam = toon('#C6D2DD'); for (const k of ['L', 'R']) { a['hand' + k].children.forEach((m) => { if (m.isMesh) { m.material = cam_; m.scale.multiplyScalar(1.22); } }); for (const [j, y, r] of [['arm', -.13, .069], ['elbow', -.17, .063], ['leg', -.2, .083], ['knee', -.26, .074]]) mesh(new THREE.TorusGeometry(r, .017, 10, 32), j === 'elbow' || j === 'knee' ? xam : cam_, a[j + k], [0, y, 0], [PI / 2, 0, 0]); }
  const h = box(.2, .15, .08, .02), hop = group(a.torso, [0, .2, .17]); mesh(h, xam, hop); [['#E23B34', -.06], ['#FFD25A', 0], ['#35D07F', .06]].forEach(([c, x]) => mesh(ball(.018), toon(c), hop, [x, .03, .045])); mesh(box(.13, .03, .02, .006), toon('#3B4552'), hop, [0, -.03, .04]);
  const m = a.mu = group(a.head, [0, .045, -.01]), cau = mesh(ball(.325), kinh(.16), m); cau.castShadow = cau.receiveShadow = false; cau.renderOrder = 6; mesh(new THREE.TorusGeometry(.235, .035, 14, 56), toon('#F4F7FB'), m, [0, -.235, 0], [PI / 2, 0, 0]); mesh(new THREE.TorusGeometry(.328, .016, 10, 64), toon('#F4F7FB'), m, [0, 0, -.03], [0, 0, 0]);
  const b1 = mesh(new THREE.SphereGeometry(.329, 24, 16, PI / 2 + .45, .5, .8, .55), phang('#fff', { transparent: true, opacity: .6, side: THREE.DoubleSide, depthWrite: false }), m); b1.castShadow = false; b1.renderOrder = 7;
  a.head.children.forEach((x) => { if (x.geometry?.type === 'ConeGeometry') x.scale.setScalar(.8); });
  a.pack.scale.setScalar(1.12); a.pack.position.z = -.33; a.w = group(s); a.g.position.y = -.95; a.w.add(a.g); return a;
}
export function balo(s) { const g = group(s), b = group(g), blue = toon('#2F6FB3'); mesh(box(.44, .62, .26, .07), blue, b); mesh(box(.36, .24, .09, .04), toon('#3E86D1'), b, [0, -.12, .15]); mesh(cyl(.085, .085, .5, 28), toon('#7FB04F'), b, [0, .39, 0], [0, 0, PI / 2]); for (const q of [1, -1]) mesh(cyl(.06, .06, .24, 20), toon(q > 0 ? '#E23B34' : '#D5DFE8'), b, [q * .27, -.1, 0]); mesh(new THREE.TorusGeometry(.075, .02, 10, 32), toon('#E9C46A'), b, [.14, .1, .15]); mesh(lathe([[0, 0], [.09, 0], [.09, .09], [0, .09]]), toon('#5c6470'), b, [-.2, .42, .1], [-.3, 0, .3]); for (const q of [1, -1]) mesh(tube([[q * .12, .27, -.12], [q * .13, .2, -.24], [q * .13, -.1, -.24], [q * .14, -.27, -.12]], .017), toon('#3B4552'), b); g.scale.setScalar(1.12); return g; }

// ---- con tàu: gốc ở giữa miệng cửa, cửa quay về +x ----
const bienBep = () => tex(840, 330, (x, W, H) => { x.fillStyle = '#E23B34'; x.fillRect(0, 0, W, H); x.lineWidth = 16; x.strokeStyle = '#fff'; x.strokeRect(20, 20, W - 40, H - 40); x.fillStyle = '#fff'; x.font = '900 230px "Segoe UI Black"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BẾP', W / 2, H / 2 + 8); });
export function tau(s, p = [0, 0, 0]) {
  const g = group(s, p), q = group(g); q.rotation.z = -PI / 2; const trang = toon('#F4F7FB', { side: THREE.DoubleSide }), do_ = toon('#E23B34'), xam = toon('#A9B8C6');
  mesh(lathe([[.95, -.5], [.95, 0], [1.02, .07], [1.14, .05], [1.5, -.12], [1.72, -.5], [1.78, -1.2], [1.78, -5], [1.6, -5.7], [1.05, -6.2], [0, -6.25]]), trang, q);
  mesh(new THREE.TorusGeometry(1.05, .09, 16, 72), do_, q, [0, .03, 0], [PI / 2, 0, 0]); for (const y of [-1.15, -4.7]) mesh(new THREE.CylinderGeometry(1.8, 1.8, .3, 72, 1, true), do_, q, [0, y, 0]);
  const trongTau = mesh(new THREE.CylinderGeometry(.96, .96, 2.2, 48, 1, true), phang('#FFC766', { side: THREE.BackSide }), q, [0, -1.12, 0]); trongTau.castShadow = false; const day_ = mesh(new THREE.CircleGeometry(.96, 48), phang('#FFE3A3'), q, [0, -2.2, 0], [-PI / 2, 0, 0]); day_.castShadow = false; for (const y of [-.55, -1.1, -1.65]) { const v = mesh(new THREE.TorusGeometry(.95, .025, 8, 48), noInk(toon('#E09A3C')), q, [0, y, 0], [PI / 2, 0, 0]); v.castShadow = false; }
  mesh(new THREE.CylinderGeometry(.9, 1.25, .9, 40, 1, true), toon('#5C6470', { side: THREE.DoubleSide }), q, [0, -6.5, 0]);
  const c = group(g, [.06, 0, -1.02]), m = group(c, [0, 0, .98]); mesh(cyl(.98, .98, .12, 64), do_, m, [0, 0, 0], [0, 0, PI / 2]); mesh(cyl(.72, .72, .15, 48), toon('#F0564E'), m, [0, 0, 0], [0, 0, PI / 2]); mesh(new THREE.TorusGeometry(.26, .035, 12, 40), toon('#EEF4F8'), m, [.13, 0, 0], [0, PI / 2, 0]); g.cua = (u) => { c.rotation.y = 2.9 * u; }; g.cua(1);
  for (const x of [-2, -3.6]) { mesh(new THREE.TorusGeometry(.46, .08, 14, 48), xam, g, [x, .25, 1.72]); const w = mesh(cyl(.45, .45, .06, 40), phang('#FFE3A3'), g, [x, .25, 1.74], [PI / 2, 0, 0]); w.castShadow = false; }
  const luoi = tex(256, 256, (x) => { x.fillStyle = '#2F6FB3'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#BFE3FF'; x.lineWidth = 10; x.strokeRect(0, 0, 256, 256); x.fillStyle = '#3E86D1'; x.fillRect(20, 20, 100, 216); }, 3, 5); for (const y of [1, -1]) { mesh(cyl(.07, .07, 1.2, 14), xam, g, [-3, y * 2.2, 0]); mesh(box(1.7, 3, .07, .02), toon('#fff', { map: luoi }), g, [-3, y * 4.1, 0]); }
  const b = group(g, [-.55, 2.35, .35]); b.rotation.y = .75; for (const x of [-.7, .7]) mesh(cyl(.045, .045, .7, 12), xam, b, [x, -.55, 0]); mesh(box(2.1, .84, .1, .03), do_, b); const bb = mesh(new THREE.PlaneGeometry(2.04, .8), phang('#fff', { map: bienBep() }), b, [0, 0, .056]); bb.castShadow = false; return g;
}
// Vách tàu có cửa sổ tròn, nhìn sát từ bên ngoài: người đứng ở sau vách
export function vach(s, r = .62) {
  const sh = new THREE.Shape(); sh.moveTo(-4, -5); sh.lineTo(4, -5); sh.lineTo(4, 5); sh.lineTo(-4, 5); sh.closePath(); const h = new THREE.Path(); h.absarc(0, 0, r, 0, PI * 2, true); sh.holes.push(h); const m = mesh(new THREE.ShapeGeometry(sh, 64), noInk(toon('#EAF0F6')), s); m.castShadow = false;
  mesh(new THREE.TorusGeometry(r + .06, .09, 18, 80), toon('#A9B8C6'), s, [0, 0, .03]); for (let i = 0; i < 12; i++) mesh(ball(.026), toon('#5C6470'), s, [(r + .06) * cos(i * PI / 6 + .26), (r + .06) * sin(i * PI / 6 + .26), .115]); mesh(box(8, .34, .03, .01), toon('#E23B34'), s, [0, -1.25, .0]); for (const x of [-1.1, 1.1]) mesh(box(.02, 10, .012, .004), toon('#C2CEDA'), s, [x, 0, .004]); for (let i = 0; i < 14; i++) for (const x of [-1.2, 1.2]) mesh(ball(.016), noInk(toon('#A9B8C6')), s, [x, -2.6 + i * .4, .01]);
  const n = mesh(new THREE.PlaneGeometry(6, 6), phang('#FFD98A'), s, [0, 0, -1.6]); n.castShadow = false; const k = mesh(new THREE.CircleGeometry(r, 48), kinh(.12), s, [0, 0, .01]); k.castShadow = false; for (const [x, w] of [[-.3, .1], [-.16, .04]]) { const v = mesh(box(w, .55, .002, .001), phang('#fff', { transparent: true, opacity: .55 }), s, [x, .16, .02], [0, 0, -.5]); v.castShadow = false; }
}
// ---- tên lửa (đầu về +y, đáy ở y 0) và khói ----
export function tenLua() { const g = new THREE.Group(); mesh(lathe([[0, 0], [.2, 0], [.3, .12], [.36, .5], [.34, .95], [.22, 1.36], [0, 1.72]]), toon('#F4F7FB'), g); mesh(lathe([[.352, .93], [.235, 1.355], [.0, 1.74], [0, 1.7]]), toon('#E23B34'), g); mesh(new THREE.TorusGeometry(.13, .032, 12, 40), toon('#A9B8C6'), g, [0, .78, .34], [-.06, 0, 0]); mesh(cyl(.12, .12, .03, 32), toon('#8FD3F0'), g, [0, .78, .335], [PI / 2, 0, 0]); for (let i = 0; i < 4; i++) { const f = group(g); f.rotation.y = i * PI / 2 + PI / 4 * 0; const sh = new THREE.Shape(); sh.moveTo(.3, .55); sh.quadraticCurveTo(.62, .35, .62, -.12); sh.lineTo(.26, .1); mesh(new THREE.ExtrudeGeometry(sh, { depth: .05, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), toon('#E23B34'), f, [0, 0, -.025]); } mesh(new THREE.CylinderGeometry(.13, .19, .14, 32), toon('#5C6470'), g, [0, -.05, 0]); return g; }
export function khoi(s, n = 26, seed = 4) { const rn = ngau(seed), L = [...Array(n)].map(() => { const m = mesh(ball(1), toon('#fff'), s); m.castShadow = false; return [m, rn() - .5, rn(), rn()]; }); return (t, p, k = 1) => L.forEach(([m, x, u0, z], i) => { const u = ((t * 1.5 + i / n) % 1); m.visible = k > .02; m.position.set(p[0] + x * (.15 + .75 * u), p[1] - .08 - 1.5 * u, p[2] + (z - .5) * .5 * u); m.scale.setScalar(k * (.05 + .2 * u) * (1 - max(0, u - .75) * 3.6)); }); }

// ---- khớp tay chân với tới đúng điểm trong cảnh ----
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
function voi(goc, giua, tan, L1, L2, dich, gap, xoay) { const P = goc.parent; P.updateWorldMatrix(true, false); const v = P.worldToLocal(V(...dich)).sub(goc.position), d = cl(v.length(), abs(L1 - L2) + .01, (L1 + L2) * .999), th = PI - acos(cl((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)); giua.rotation.set(gap * th, 0, 0); const h = V(0, -L1 - L2 * cos(th), -gap * L2 * sin(th)).normalize(); v.normalize(); q1.setFromUnitVectors(h, v); if (xoay) q1.premultiply(q2.setFromAxisAngle(v, xoay)); goc.quaternion.copy(q1); }
export const tay = (J, k, dich, xoay = 0) => voi(J['arm' + k], J['elbow' + k], 0, -J['elbow' + k].position.y, -J['hand' + k].position.y + .035, dich, -1, xoay);
export const chan = (J, k, dich, xoay = 0, mui = 0) => { voi(J['leg' + k], J['knee' + k], 0, -J['knee' + k].position.y, -J['foot' + k].position.y, dich, 1, xoay); const f = J['foot' + k]; f.parent.updateWorldMatrix(true, false); f.parent.getWorldQuaternion(q1); J.g.getWorldQuaternion(q2); f.quaternion.copy(q1.invert().multiply(q2)).multiply(q1.setFromAxisAngle(V(1, 0, 0), mui)); };
export const o = (J, ...p) => { J.g.updateWorldMatrix(true, false); return J.g.localToWorld(V(...p)).toArray(); };
export const banTay = (J, k) => { J.g.updateWorldMatrix(true, true); return J['hand' + k].localToWorld(V(0, -.05, 0)).toArray(); };
// Ngồi xổm: u 0 đứng, 1 ngồi. Bàn chân đứng yên một chỗ.
export function xom(J, u, nga = .3) { const L = -J.kneeL.position.y - J.footL.position.y; J.hips.position.set(0, L + .09 - (L * .63) * u, -.12 * u); J.torso.rotation.set(.07 + nga * u, 0, 0); for (const [k, s] of [['L', 1], ['R', -1]]) chan(J, k, o(J, s * (.09 + .035 * u), .09, .02 * u), s * -.45 * u); }
export const dung = (J) => { J.hips.position.set(0, -J.kneeL.position.y - J.footL.position.y + .09, 0); };
