// Bối cảnh và đồ vật tập 3: sợi cáp trên cao, thành phố, sân thượng, cây sào cong, thúng bí, chuồn chuồn tre.
import * as THREE from 'three';
import { toon, noInk, tex, mesh, group, ball, box, tube, lathe } from '../../../nhan-vat/src/kit.js';
import { baTu, INK } from '../../../nhan-vat/src/ba-tu.js';
import { stage } from '../../../nhan-vat/src/canh.js';
import { V, cl, day } from './do.js';
// Gộp nhiều hình thành một (bản node_modules ở đây không có BufferGeometryUtils)
function mergeGeometries(L) {
  const M = L.map((g) => g.index ? g.toNonIndexed() : g), r = new THREE.BufferGeometry();
  for (const k of Object.keys(M[0].attributes)) { if (!M.every((g) => g.attributes[k])) continue; const z = M[0].attributes[k].itemSize, A = new Float32Array(M.reduce((n, g) => n + g.attributes[k].array.length, 0)); let i = 0; for (const g of M) { A.set(g.attributes[k].array, i); i += g.attributes[k].array.length; } r.setAttribute(k, new THREE.BufferAttribute(A, z)); }
  return r;
}
const { sin, cos, PI, max, min, abs, acos } = Math;
const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);
const phang = (color, o = {}) => noInk(new THREE.MeshBasicMaterial({ color, ...o }));
const DAT = -60; // mặt đường, thấp hơn sợi cáp ba mươi tầng

// ---- thành phố ----
const cuaso = () => tex(256, 256, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#8FC3DA'; for (const a of [34, 150]) { x.beginPath(); x.roundRect(a, 56, 72, 120, 10); x.fill(); } x.fillStyle = 'rgba(35,26,38,.14)'; x.fillRect(0, 236, 256, 20); });
function khoi(w, h, d, x, y, z, k = 3) { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const f = i >> 2, W = f < 2 ? d : w; if (f === 2 || f === 3) u.setXY(i, .02, .5); else u.setXY(i, u.getX(i) * max(1, Math.round(W / k)), u.getY(i) * max(1, Math.round(h / k))); } g.translate(x, y, z); return g; }
export function troi(S, { zA = -16, sau = 'A', sun = [3.5, 6, 5], span = 3.4, tron = false } = {}) {
  const s = S.scene = stage(sun, span);
  s.background = tex(16, 1024, (x) => { const g = x.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, '#2F9BDD'); g.addColorStop(.42, '#8FD3F0'); g.addColorStop(.6, '#FFE9C4'); g.addColorStop(1, '#FFE9C4'); x.fillStyle = g; x.fillRect(0, 0, 16, 1024); });
  s.fog = new THREE.Fog('#CFE9F2', 45, 210);
  const duong = tex(512, 512, (x) => { x.fillStyle = '#7F8896'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#C9CFC0'; x.fillRect(118, 118, 394, 394); x.fillStyle = '#A9C48A'; x.fillRect(132, 132, 366, 366); x.fillStyle = '#F6F3EA'; for (let i = 0; i < 6; i++) { x.fillRect(55, 128 + i * 66, 8, 36); x.fillRect(128 + i * 66, 55, 36, 8); } for (let i = 0; i < 5; i++) { x.fillRect(10 + i * 22, 100, 12, 16); } }, 24, 24);
  duong.offset.set(.115, .115); const dat = mesh(new THREE.PlaneGeometry(24 * 14, 24 * 14), noInk(toon('#fff', { map: duong })), s, [0, DAT, 0], [-PI / 2, 0, 0]); dat.receiveShadow = dat.castShadow = false;
  let k = 7; const rn = () => (k = (k * 16807) % 2147483647) / 2147483647, L = [[], [], [], [], []], N = [], mau = ['#F2A88C', '#F7D08A', '#9CCBB0', '#B9B4DD', '#F3E6CF'], M = cuaso();
  for (let i = -11; i < 11; i++) for (let j = -11; j < 11; j++) { const X = i * 14 + 8.6, Z = j * 14 + 8.6, r = Math.hypot(X, Z), h = 12 + rn() * 26 + (r > 70 ? 16 * rn() : 0), w = 7.5 + rn() * 2.4, c = Math.floor(rn() * 5); if (abs(X) < 9 && abs(Z) < 24 && h > 24) continue; L[c].push(khoi(w, h, w, X, DAT + h / 2, Z)); N.push(khoi(w * .4, 1.4, w * .3, X - 1, DAT + h + .7, Z)); }
  L.forEach((g, i) => { const m = mesh(mergeGeometries(g), toon(mau[i], { map: M }), s); m.castShadow = m.receiveShadow = false; }); { const m = mesh(mergeGeometries(N), toon('#D8D2C4'), s); m.castShadow = m.receiveShadow = false; }
  const xe = s.xe = [...Array(16)].map((_, i) => { const m = mesh(new THREE.BoxGeometry(i % 5 ? 1.5 : 2, 1.1, i % 5 ? 3 : 5.5), toon(['#E23B34', '#FFD25A', '#fff', '#2F6FB3'][i % 4]), s, [i % 2 ? 1.5 : -1.7, DAT + .6, -60 + i * 8.3]); m.castShadow = false; return m; });
  const may = (x, y, z, k) => { for (const [a, b, r] of [[0, 0, 1], [1.1, -.15, .75], [-1.1, -.2, .7], [.4, .5, .7]]) { const m = mesh(ball(r * k), phang('#fff', { fog: false }), s, [x + a * k, y + b * k, z], [0, 0, 0], [1.3, .8, .4]); m.castShadow = false; } };
  may(-15, 19, -95, 4); may(14, 27, -100, 5); may(4, 40, -100, 4); may(-13, 26, 95, 5); may(15, 17, 95, 4);
  if (!tron) { const cap = mesh(cyl(.028, .028, 60, 14), toon('#4A5361'), s, [0, -.028, zA + 30], [PI / 2, 0, 0]); cap.castShadow = true; }
  s.A = nha(s, sau, zA, 1); s.B = nha(s, sau === 'A' ? 'B' : 'A', zA + 26, -1);
  s.gioi = (t) => xe.forEach((m, i) => { m.position.z = -60 + ((i * 8.3 + (i % 2 ? 1 : -1) * t * 6 + 266) % 133); });
  return s;
}
// ---- toà nhà ở hai đầu cáp: mép trước ở z, sàn thượng y -1, bệ y 0 ----
export function nha(s, ten, z, huong) {
  const g = group(s, [0, 0, z]); g.rotation.y = huong > 0 ? 0 : PI; const A = ten === 'A', tuong = toon(A ? '#F5C9A2' : '#A9D8BE', { map: cuaso() });
  const than = mesh(khoi(5.6, 56, 6, 0, -29.12, -3, 1.4), tuong, g); than.castShadow = false; mesh(box(6, .24, 6.4, .02), toon(A ? '#E8E0D0' : '#F4F0E4'), g, [0, -1.12, -3]);
  const tw = toon(A ? '#E39A6B' : '#7DB894'); for (const x of [-1.72, 1.72]) mesh(box(2.4, .34, .14, .02), tw, g, [x, -.83, .02]).name = 'be'; for (const x of [-2.9, 2.9]) mesh(box(.14, .34, 6, .02), tw, g, [x, -.83, -3]);
  mesh(box(.72, 1, .72, .03), toon('#CFC7BA'), g, [0, -.5, -.3]).name = 'be'; mesh(new THREE.TorusGeometry(.075, .024, 10, 28), toon('#6B7480'), g, [0, -.03, -.02]).name = 'be'; 
  const bien = (chu, w, h, nen, mau, size) => tex(w * 400, h * 400, (x, W, H) => { x.fillStyle = nen; x.fillRect(0, 0, W, H); x.lineWidth = 16; x.strokeStyle = INK; x.strokeRect(8, 8, W - 16, H - 16); x.fillStyle = mau; x.font = `900 ${size}px "Segoe UI Black"`; x.textAlign = 'center'; x.textBaseline = 'middle'; chu.forEach((c, i) => x.fillText(c, W / 2, H * (i + .5) / chu.length + 6)); });
  const nhaNho = group(g, [A ? 1.45 : 0, -1, -4.9]); mesh(box(A ? 1.7 : 3.4, 2.3, 1.5, .04), toon(A ? '#F2D3A8' : '#FFE9C4'), nhaNho, [0, 1.15, 0]); mesh(box(A ? 1.9 : 3.7, .14, 1.8, .03), toon('#E2674A'), nhaNho, [0, 2.36, 0]);
  if (A) { for (const x of [-.29, .29]) mesh(box(.56, 1.45, .06, .01), toon('#9FB0BF'), nhaNho, [x, .74, .76]); const b = group(nhaNho, [0, 1.12, .84]); mesh(box(1.32, .6, .04, .01), toon('#FFD25A'), b); mesh(new THREE.PlaneGeometry(1.3, .58), noInk(new THREE.MeshBasicMaterial({ map: bien(['THANG MÁY', 'HƯ RỒI'], 1.3, .58, '#FFD25A', '#B4261E', 72) })), b, [0, 0, .026]); b.rotation.z = -.06;
    const bon = group(g, [-1.75, -1, -5.1]); mesh(cyl(.5, .5, 1.3, 40), toon('#C9D6E0'), bon, [0, 1.1, 0]); mesh(new THREE.SphereGeometry(.5, 32, 12, 0, 6.3, 0, PI / 2), toon('#DCE6EE'), bon, [0, 1.75, 0], [0, 0, 0], [1, .35, 1]); for (const y of [.7, 1.1, 1.5]) mesh(new THREE.TorusGeometry(.5, .018, 8, 48), toon('#93A5B4'), bon, [0, y, 0], [PI / 2, 0, 0]); for (const a of [.8, 2.4, 3.9, 5.5]) mesh(cyl(.04, .04, .5, 10), toon('#6B7480'), bon, [.4 * sin(a), .22, .4 * cos(a)]); }
  else { mesh(box(.86, 1.62, .06, .01), toon('#B9703F'), nhaNho, [-.95, .82, .76]); const cs = mesh(box(1.25, .8, .06, .01), phang('#FFE07A'), nhaNho, [.55, 1.05, .76]); mesh(box(1.4, .08, .12, .01), toon('#8D5A33'), nhaNho, [.55, .62, .79]); mesh(box(.05, .8, .08, .01), toon('#8D5A33'), nhaNho, [.55, 1.05, .78]);
    const b = group(nhaNho, [0, 2.86, .5]); mesh(box(2.1, .86, .08, .02), toon('#E23B34'), b); mesh(new THREE.PlaneGeometry(2.04, .8), noInk(new THREE.MeshBasicMaterial({ map: bien(['BẾP'], 2.04, .8, '#E23B34', '#fff', 270) })), b, [0, 0, .045]); const ok = mesh(cyl(.13, .13, .8, 20), toon('#93A5B4'), nhaNho, [1.35, 2.7, -.3]); mesh(new THREE.ConeGeometry(.22, .18, 20), toon('#6B7480'), nhaNho, [1.35, 3.18, -.3]); }
  return g;
}
// ---- đồ phơi: treo ngay dưới gốc (0,0,0), quay mặt về +z ----
export function doPhoi(loai, mau) { const g = new THREE.Group(), sh = new THREE.Shape(), P = loai === 'ao' ? [[-.13, 0], [-.05, -.03], [.05, -.03], [.13, 0], [.27, -.1], [.21, -.2], [.15, -.16], [.16, -.48], [-.16, -.48], [-.15, -.16], [-.21, -.2], [-.27, -.1]] : loai === 'quan' ? [[-.13, 0], [.13, 0], [.16, -.52], [.04, -.52], [0, -.17], [-.04, -.52], [-.16, -.52]] : [[-.17, 0], [.17, 0], [.17, -.42], [-.17, -.42]]; P.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); mesh(new THREE.ExtrudeGeometry(sh, { depth: .012, bevelSize: .008, bevelThickness: .008, bevelSegments: 2 }), toon(mau), g, [0, .02, -.006]); for (const x of [-.09, .09]) kep(g, x); return g; }
export function kep(p, x = 0, y = .02, z = 0) { const g = group(p, [x, y, z]); for (const s of [1, -1]) mesh(box(.026, .1, .016, .006), toon('#E9C46A'), g, [0, -.01, s * .017], [s * .13, 0, 0]); return g; }

// ---- cây sào cong: nửa sào dài L, tải đặt ở quãng s0 (tính từ giữa), m = góc cong ở đầu tải ----
export const SAO = 1.45;
export function sao(p, L = SAO) {
  const g = group(p), da = toon('#D9A94E'), m = mesh(new THREE.BufferGeometry(), da, g), dot = [...Array(8)].map(() => mesh(new THREE.TorusGeometry(.029, .009, 8, 20), toon('#A87A2C'), g)), dau = [1, -1].map(() => mesh(ball(.036), toon('#E23B34'), g)); let cu = '';
  let M = 0, s0 = L; const goc = (s) => { const u = min(1, s / s0); return M * (2 * u - u * u) * (s0 / L) ** .5; };
  g.diem = (s) => { const k = Math.sign(s) || 1, S = abs(s); let x = 0, y = 0; const n = 24; for (let i = 0; i < n; i++) { const a = goc((i + .5) / n * S); x += cos(a) * S / n; y -= sin(a) * S / n; } return [k * x, y, 0]; };
  g.cong = (mm, ss = L) => { const key = mm.toFixed(4) + ss.toFixed(4); if (key === cu) return; cu = key; M = mm; s0 = max(.05, ss); const P = []; for (let i = -16; i <= 16; i++) P.push(V(...g.diem(i / 16 * L))); m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 72, .025, 12);
    dot.forEach((d, i) => { const s = (i - 3.5) * L / 4.2; d.position.set(...g.diem(s)); d.rotation.set(0, PI / 2, 0); d.rotation.order = 'ZYX'; d.rotation.z = -Math.sign(s) * goc(abs(s)); }); dau.forEach((d, i) => d.position.set(...g.diem(i ? -L : L))); };
  g.cong(0); return g;
}
// ---- bí rợ và thúng (gốc ở chỗ móc dây, đáy thúng ở y -.68) ----
export function biro(r = .12, mau = '#EE8A2A') { const g = new THREE.Group(), q = new THREE.SphereGeometry(r, 64, 32), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1.12 * (.86 + .14 * abs(cos(a * 4.5)) ** .6), h = Math.hypot(p.getX(i), p.getZ(i)) / r; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) * (.74 + .05 * h)); } q.computeVertexNormals(); mesh(q, toon(mau), g); mesh(cyl(r * .12, r * .2, r * .42, 8), toon('#5C8A3C'), g, [0, r * .82, 0], [.2, 0, .25]); return g; }
export const DAY = .44;
export function thung() {
  const g = new THREE.Group(), dan = tex(128, 128, (x) => { x.fillStyle = '#D9A860'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#A8743A'; for (const [a, b] of [[4, 4], [68, 68]]) x.fillRect(a, b, 56, 56); x.fillStyle = '#EBC381'; for (const [a, b] of [[68, 4], [4, 68]]) x.fillRect(a, b, 56, 24); }, 12, 3);
  mesh(lathe([[0, -.24], [.17, -.24], [.2, -.22], [.255, 0], [.235, 0], [.18, -.2], [0, -.2]]), toon('#fff', { map: dan }), g, [0, -DAY, 0]); mesh(new THREE.TorusGeometry(.25, .018, 10, 48), toon('#8D5A2B'), g, [0, -DAY, 0], [PI / 2, 0, 0]);
  for (const a of [.785, 2.356, 3.927, 5.498]) { const A = V(0, 0, 0), B = V(.25 * sin(a), -DAY, .25 * cos(a)), d = B.clone().sub(A), m = mesh(cyl(.009, .009, d.length(), 8), toon('#8D5A2B'), g); m.position.copy(A).add(B).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); } mesh(new THREE.TorusGeometry(.036, .01, 8, 24), toon('#6B7480'), g, [0, 0, 0]);
  for (const [x, y, z, r, c] of [[.09, .03, .08, .118, '#EE8A2A'], [-.1, .02, .06, .11, '#F2A03A'], [.0, .03, -.1, .115, '#E57A1F'], [-.01, .15, .02, .105, '#F08F2E']]) { const b = biro(r, c); b.position.set(x, -DAY + y, z); b.rotation.set(.25 * z / .1, x * 9, -x * 2); g.add(b); }
  return g;
}
// ---- Bà Tư trên dây: r.dat({...}) đặt cả người, sào và hai món treo ở đầu ----
export function bacap(s, p = [0, 0, 0], { hat = true } = {}) {
  const g = group(s, p), b = baTu({ hat }), c = sao(g); g.add(b.g); const r = { g, b, c, treo: [null, null], pha: 0 };
  // ng: nghiêng, m: độ cong, s0: quãng treo, cao/truoc: chỗ cầm, buoc: nhịp bước (rad), lac: thúng đung đưa
  r.dat = ({ ng = 0, m = 1.08, s0 = SAO, cao = .67, truoc = .23, buoc = null, lac = 0, xoayS = 0, chan_ = true, nhun = 0, cam = .2 } = {}) => {
    g.rotation.z = ng; b.hips.position.y = .52 - (chan_ ? .012 : 0) - nhun; b.torso.rotation.set(.07, 0, -ng * .35); b.head.rotation.set(-.06, 0, -ng * .45); g.updateWorldMatrix(true, true);
    if (chan_) for (const [k, q] of [['L', 0], ['R', PI]]) { const a = buoc === null ? (q ? -.1 : .1) : .15 * cos(buoc + q), h = buoc === null ? 0 : max(0, sin(buoc + q)) * .09; chan(b, k, o({ g }, h * .8 * (q ? -1 : 1), .09 + h, a), 0, 0); }
    c.position.set(0, cao, truoc); c.rotation.set(0, 0, xoayS); c.cong(m, s0); c.updateWorldMatrix(true, false);
    for (const [k, q] of [['L', 1], ['R', -1]]) tay(b, k, c.localToWorld(V(...c.diem(q * cam)).add(V(0, .0, 0))).toArray(), q * .3);
    r.treo.forEach((T, i) => { if (!T) return; const P = c.localToWorld(V(...c.diem((i ? -1 : 1) * s0))); r.dau = r.dau || []; r.dau[i] = P.toArray(); (T.dat || ((q) => { T.position.set(...q); T.rotation.z = lac * (i ? 1 : 1); }))(P.toArray(), lac); });
    return r; };
  r.hai = () => { r.treo = [thung(), thung()]; s.add(...r.treo); return r; };
  return r;
}
// Treo người ở đầu sào: sợi dây choàng ngang ngực, luồn sau gáy
export function buocNguoi(s, a) { const d = day(s, .014, '#8D5A2B'); mesh(new THREE.TorusGeometry(.205, .02, 10, 40), toon('#8D5A2B'), a.torso, [0, .27, 0], [PI / 2, 0, 0], [1.02, .84, 1]); a.pack.visible = false; return { dat: (p, lac = 0) => { a.g.rotation.z = lac; const L = 2.02; a.g.position.set(p[0] + sin(lac) * L, p[1] - cos(lac) * L, p[2] + .12); const q = o(a, 0, 1.06, -.2); d([p, [p[0] * .5 + q[0] * .5, p[1] * .5 + q[1] * .5, p[2] * .5 + q[2] * .5 - .05], q]); } }; }
export function balo(s) { // ba lô anh Phượt tháo rời, gốc ở quai
  const g = group(s), b = group(g, [0, -.95, 0]), blue = toon('#2F6FB3'); mesh(box(.44, .62, .26, .07), blue, b); mesh(box(.36, .24, .09, .04), toon('#3E86D1'), b, [0, -.12, .15]); mesh(cyl(.085, .085, .5, 28), toon('#7FB04F'), b, [0, .39, 0], [0, 0, PI / 2]); for (const q of [1, -1]) mesh(cyl(.06, .06, .24, 20), toon(q > 0 ? '#E23B34' : '#D5DFE8'), b, [q * .27, -.1, 0]); mesh(new THREE.TorusGeometry(.075, .02, 10, 32), toon('#E9C46A'), b, [.14, .1, .15]); mesh(lathe([[0, 0], [.09, 0], [.09, .09], [0, .09]]), toon('#5c6470'), b, [-.2, .42, .1], [-.3, 0, .3]);
  for (const q of [1, -1]) mesh(tube([[0, 0, 0], [q * .12, -.3, 0], [q * .19, -.62, 0]], .013), toon('#3B4552'), g); return g; }
// ---- chuồn chuồn tre: mỏ ở gốc (0,0,0), đuôi về -z, hai cánh vươn tới trước và chúc xuống ----
export function chuon(k = 1) { const g = new THREE.Group(), t = toon('#F2C14E'), d = toon('#E23B34'); mesh(new THREE.ConeGeometry(.02, .1, 14), toon('#7A4A28'), g, [0, .018, -.035], [2.05, 0, 0]); mesh(ball(.052), t, g, [0, .055, -.095]); for (const s of [1, -1]) mesh(ball(.022), toon('#231a26'), g, [s * .04, .078, -.07]); mesh(tube([[0, .055, -.1], [0, .07, -.2], [0, .06, -.34], [0, .02, -.52]], .021), t, g); for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.021, .007, 8, 20), d, g, [0, .068 - .008 * i, -.22 - i * .07]);
  for (const s of [1, -1]) for (const [z, l, w] of [[-.13, 1, '#4FB06A'], [-.2, .85, '#7CC55B']]) { const sh = new THREE.Shape(); sh.moveTo(0, -.03); sh.quadraticCurveTo(.25 * l, -.085, .46 * l, -.02); sh.quadraticCurveTo(.5 * l, .03, .42 * l, .045); sh.quadraticCurveTo(.2 * l, .05, 0, .03); const c = group(g, [0, .07, z]); c.rotation.set(0, s > 0 ? -.55 : PI + .55, 0); const e = mesh(new THREE.ExtrudeGeometry(sh, { depth: .008, bevelSize: .005, bevelThickness: .004, bevelSegments: 2 }), toon(w), c, [0, 0, 0], [-PI / 2, 0, 0]); e.rotation.set(-PI / 2, .36, 0); for (const u of [.36]) mesh(ball(.02), d, c, [u * l * cos(.36) + .04, -u * l * sin(.36), 0]); }
  g.scale.setScalar(k); return g; }
export function tocanh() { const g = new THREE.Group(); mesh(lathe([[0, 0], [.16, 0], [.17, .03], [.3, .13], [.36, .25], [.345, .25], [.29, .14], [0, .13]]), toon('#FFFDF5'), g); mesh(new THREE.TorusGeometry(.353, .014, 8, 60), toon('#2E9BD6'), g, [0, .25, 0], [PI / 2, 0, 0]); mesh(cyl(.33, .3, .02, 48), toon('#F6C560'), g, [0, .225, 0]); let k = 5; const rn = () => (k = (k * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .05 + .022 * i; mesh(box(.105, .075, .085, .018), toon(i % 3 ? '#F08F2E' : '#E57A1F'), g, [r * sin(a), .245 + .02 * rn(), r * cos(a)], [rn(), rn() * 3, rn() * .6]); } for (let i = 0; i < 10; i++) mesh(cyl(.014, .014, .02, 10), toon('#4FA64F'), g, [.25 * sin(i * 2.1), .245, .25 * cos(i * 2.1)], [.3, 0, 0]); return g; }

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
