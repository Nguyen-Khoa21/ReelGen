// Các cảnh của tập 6. Mỗi cảnh: dựng (chạy một lần) rồi trả về hàm (t giây) => { c: máy quay, ve: vẽ đè 2D }.
// Trục: tường có cửa ở z 0, trong nhà là z dương. Cửa x -.95..0, cửa sổ có màn "con ma" x .22..0.88.
import * as THREE from 'three';
import { toon, noInk, tex, mesh, group, ball, box } from '../../../nhan-vat/src/kit.js';
import { baTu, beBun, phuot, gio, mam, INK } from '../../../nhan-vat/src/ba-tu.js';
import { stage, cam, snap } from '../../../nhan-vat/src/canh.js';
import { V, cl, em, K, bat, rung, giot, mui, dongho, chieu, nhan, chu, tia, may } from './do.js';
import { phang, ngau, OK, chia, bao, xien, nha, treoNon, tham, mayDo, camTay, di, xom, dung, tay, chan, o, banTay } from './nha-ma.js';
const { sin, cos, PI, max, min, abs, hypot } = Math, A = 9 / 16;
const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);
const L3 = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
const may_ = (fov, p0, t0, p1, t1) => (u, dx = 0, dy = 0) => { const p = L3(p0, p1 || p0, em(u)), q = L3(t0, t1 || t0, em(u)); return cam(fov, A, [p[0] + dx, p[1] + dy, p[2]], [q[0] + dx, q[1] + dy, q[2]]); };
const chop = (t, ph = 0) => ((t + ph) % 2.6) < .13;
const DO = '#E23B34', XANH = '#2E9BD6', LUC = '#4FA64F', VANG = '#FFD25A';
const gach = (x, cx, cy, r, k) => { if (k <= 0) return; x.save(); x.translate(cx, cy); x.scale(k, k); x.lineCap = 'round'; for (const [w, c] of [[52, INK], [34, DO]]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(-r, -r); x.lineTo(r, r); x.moveTo(r, -r); x.lineTo(-r, r); x.stroke(); } x.restore(); };
const dau_ = (x, cx, cy, r, k) => { if (k <= 0) return; x.save(); x.translate(cx, cy); x.scale(k, k); x.lineCap = x.lineJoin = 'round'; for (const [w, c] of [[52, INK], [34, LUC]]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(-r, 0); x.lineTo(-r * .25, r * .75); x.lineTo(r * 1.1, -r * .85); x.stroke(); } x.restore(); };
const phang_ = (S, c) => { const s = S.scene = stage([2.5, 6, 6], 3); s.background = new THREE.Color(c); return s; };
const datN = (J, x, z, ry = 0) => { J.g.position.set(x, 0, z); J.g.rotation.y = ry; };
const bamTay = (J, tr, ph) => { tay(J, 'L', tr); tay(J, 'R', ph); };

// ---- lò than nướng thịt ----
function loNuong(s, p) {
  const g = group(s, p); mesh(box(.62, .15, .36, .03), toon('#4A5563'), g, [0, .075, 0]); mesh(box(.55, .02, .29, .005), noInk(toon('#2B2530')), g, [0, .15, 0]);
  const rn = ngau(9), than = [...Array(22)].map(() => mesh(ball(.024 + .012 * rn()), phang('#FF7A2E'), g, [(rn() - .5) * .5, .155, (rn() - .5) * .24])); than.forEach((m) => { m.castShadow = false; });
  for (let i = 0; i < 9; i++) mesh(cyl(.0045, .0045, .33, 8), toon('#C3CDDA'), g, [-.26 + i * .065, .19, 0], [PI / 2, 0, 0]);
  const X = [...Array(5)].map((_, i) => { const k = xien(5); k.position.set(-.2 + i * .1, .222, .05); k.rotation.y = PI; g.add(k); return k; });
  return (t) => { than.forEach((m, i) => m.material.color.set(sin(t * 6 + i * 1.9) > .1 ? '#FF7A2E' : '#E2452A')); X.forEach((k, i) => { k.rotation.z = .05 * sin(t * 9 + i); }); };
}
// ---- bếp nhà ----
function bep(S) {
  const s = S.scene = stage([2.5, 5, 5], 3.5); s.background = new THREE.Color('#F6C98A');
  const gach = tex(512, 512, (x) => { x.fillStyle = '#FBE7BE'; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#E9C68C'; x.lineWidth = 8; x.strokeRect(0, 0, 512, 512); x.fillStyle = '#F3B77A'; for (const [a, b] of [[0, 0], [512, 0], [0, 512], [512, 512]]) { x.beginPath(); x.arc(a, b, 60, 0, 7); x.fill(); } }, 14, 8);
  mesh(new THREE.PlaneGeometry(7, 4), noInk(toon('#fff', { map: gach })), s, [0, 2, -1]); const nen = tex(512, 512, (x) => { x.fillStyle = '#C8674B'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#B4563E'; x.fillRect(0, 0, 256, 256); x.fillRect(256, 256, 256, 256); }, 7, 5);
  mesh(new THREE.PlaneGeometry(7, 5), noInk(toon('#fff', { map: nen })), s, [0, 0, 1.4], [-PI / 2, 0, 0]);
  mesh(box(2.6, .62, .55, .02), toon('#8FBF9F'), s, [-.9, .31, -.7]); mesh(box(2.7, .06, .62, .02), toon('#F4F0E4'), s, [-.9, .64, -.68]); for (const x of [-1.5, -.78, -.06]) { mesh(box(.62, .46, .03, .015), toon('#A9D3B4'), s, [x, .32, -.42]); mesh(ball(.02), toon('#F4F0E4'), s, [x + .22, .42, -.39]); }
  
  const lo = loNuong(s, [-.32, .73, -.6]); const h = dongho(.21, 4, 55); h.position.set(-.3, 1.78, -.94); s.add(h);
  const t = mam(); t.scale.setScalar(.72); t.position.set(.55, 1.62, -.95); t.rotation.x = PI / 2; s.add(t); mesh(ball(.022), toon('#7A4A28'), s, [.55, 1.93, -.94]);
  mesh(box(.42, .3, .05, .02), toon('#BDE8F2'), s, [-1.05, 1.75, -.96]);
  const hoi = [...Array(7)].map(() => { const m = mesh(ball(1), noInk(new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })), s); m.castShadow = false; return m; });
  s.soi = (t, k = 1) => { lo(t); hoi.forEach((m, i) => { const u = (t * .8 + i / 7) % 1; m.position.set(-.32 + (i % 2 ? .1 : -.1) + .08 * sin(u * 6 + i), 1.05 + u * .5, -.6); m.scale.setScalar((.03 + .06 * u) * (.4 + .6 * k)); m.material.opacity = sin(u * PI) * .75 * k; }); h.dat(4, 55, 10 + (t | 0)); };
  s.soi(0); return s;
}
const baBep = (s, x = .42, z = -.05) => { const b = baTu({ hat: false, sandals: [true, true] }); b.g.position.set(x, 0, z); s.add(b.g); const v = group(b.handR, [0, -.04, .02]); mesh(new THREE.CylinderGeometry(.011, .011, .34, 12), toon('#B98A4C'), v, [0, -.08, -.058], [.5, 0, 0]); mesh(ball(.045), toon('#B98A4C'), v, [0, -.235, -.142], [0, 0, 0], [1, .5, 1]); b.pose({ armR: [-.5, 0, -.3], elbowR: [-1.1, 0, 0], armL: [.1, 0, .35], elbowL: [-.3, 0, -1.5] }); return b; };
// Bé Bún bưng dĩa thịt nướng
const diaThit = (n = 3) => { const g = new THREE.Group(); mesh(cyl(.15, .11, .022, 40), toon('#F4F0E4'), g, [0, .011, 0]); mesh(new THREE.TorusGeometry(.145, .008, 10, 40), toon('#2E9BD6'), g, [0, .022, 0], [PI / 2, 0, 0]); for (let i = 0; i < n; i++) { const k = xien(4); k.scale.setScalar(.85); k.position.set((i - (n - 1) / 2) * .062, .045, 0); k.rotation.y = PI + (i - 1) * .12; g.add(k); } return g; };
const bunDia = (s, x, z, ry, n) => { const e = beBun(), T = diaThit(n); e.g.position.set(x, 0, z); e.g.rotation.y = ry; s.add(e.g, T); return { e, T, to: (dy = 0) => { const p = o(e, 0, .5 + dy, .3); T.position.set(...p); T.rotation.y = ry; tay(e, 'L', o(e, .14, .51 + dy, .27), .2); tay(e, 'R', o(e, -.14, .51 + dy, .27), -.2); } }; };

// ---- người và đồ dùng chung ----
// bỏ ba lô thì bỏ luôn hai quai đeo
const boBalo = (a) => { a.pack.visible = false; a.torso.children.forEach((m) => { if (m.geometry && m.geometry.type === 'TubeGeometry') m.visible = false; }); return a; };
const anhP = (s, x, z, ry = 0) => { const a = boBalo(phuot()); datN(a, x, z, ry); s.add(a.g); return a; };
const baNgoi = (s, hat = true) => { const b = baTu({ hat }), B = bao(.62, .46), g = gio(true); s.add(b.g, B, g); datN(b, -.35, .55); B.position.set(-.35, 0, 1.05); g.position.set(.36, 0, .85); return { b, B, g }; };
const vuot = (b, t, k = 1) => { xom(b, 1, .5); const u = sin(t * 3.4) * k; bamTay(b, [-.13, .05, 1.0], [-.55 + .13 * u, .05, .98 + .05 * cos(t * 3.4) * k]); }; // vuốt tờ báo cho thẳng
const CAM1 = [[.05, 1.3, 5.9], [0, 1.02, 0]];
const bui = (s, n = 9) => { const L = [...Array(n)].map((_, i) => { const m = mesh(ball(.07), noInk(new THREE.MeshBasicMaterial({ color: '#D8CDE8', transparent: true, depthWrite: false })), s); m.castShadow = false; return m; }); return (t, p, r = .5) => L.forEach((m, i) => { const a = i / n * 6.283 + i * .7, u = cl(t / .55); m.visible = t > 0 && u < 1; m.position.set(p[0] + cos(a) * r * em(u), p[1] + .05 + .16 * u * (1 + (i % 3) * .4), p[2] + sin(a) * r * .5 * em(u)); m.scale.setScalar(.5 + 1.1 * u); m.material.opacity = (1 - u) * .85; }); };
// Bà ngồi xổm một bên tờ báo, mặt hướng cửa; anh Phượt ở bên kia. Tờ báo nằm dưới cửa.
const XB = -.42, baCua = (s, x = -.98, z = .52, ry = 2.0) => { const b = baTu({ hat: false }); datN(b, x, z, ry); s.add(b.g); treoNon(s); return b; };
const mep = (B, h) => B.cong((x, q) => h * cl((.15 - x) / .6) * cl((q + .1) / .6) ** 2);
const trucP = (s, x, z, ry) => { const w = group(s, [x, 0, z]), a = boBalo(phuot()); a.g.rotation.y = ry; w.add(a.g); return { w, a }; };
// mũi tên 2D
const ten2 = (x, a, b, k, col, w = 34) => { if (k <= .02) return; const dx = (b[0] - a[0]) * k, dy = (b[1] - a[1]) * k, L = hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, e = [a[0] + dx, a[1] + dy], h = min(w * 1.7, L * .6), g = [e[0] - ux * h, e[1] - uy * h]; x.save(); x.lineJoin = 'round'; for (const [p, c] of [[20, INK], [0, col]]) { x.strokeStyle = x.fillStyle = c; x.lineWidth = w + p; x.lineCap = 'round'; x.beginPath(); x.moveTo(...a); x.lineTo(...g); x.stroke(); x.lineWidth = p + 4; x.beginPath(); x.moveTo(...e); x.lineTo(g[0] - uy * w * 1.25, g[1] + ux * w * 1.25); x.lineTo(g[0] + uy * w * 1.25, g[1] - ux * w * 1.25); x.closePath(); x.fill(); x.stroke(); } x.restore(); };

export const CANH = {
  // 1. Mở đầu: con ma phất phơ, bà ngồi trải báo
  '1a'(S) { const s = nha(S), { b } = baNgoi(s); const c = may_(34, ...CAM1, [.03, 1.22, 5.5], [0, .98, 0]);
    return (t) => { s.nhay(t, .55 + .1 * sin(t * 2.1)); vuot(b, t); b.pose({ head: [-.3, .05 * sin(t * 1.7), 0] }).face(chop(t, 1.2) ? 'chop' : 'tinh'); return { c: c(t / S.d) }; }; },
  '1b'(S) { const s = nha(S), { b } = baNgoi(s); const T = S.w('báo'), c = may_(27, [-.1, .95, 4.6], [-.08, .62, .4], [-.12, .92, 4.2], [-.1, .6, .4]);
    return (t) => { s.nhay(t + 1.4, .7 + .3 * em((t - .3) / .8), -.2 * em((t - .3) / .8)); vuot(b, t); b.pose({ head: [-.34, .04 * sin(t * 2), 0] }).face(chop(t, 1.9) ? 'chop' : 'tinh'); return { c: c(t / S.d) }; }; },

  // 2. Anh Phượt săn ma
  '2a'(S) { const s = nha(S), a = anhP(s, 0, 1.4), m = mayDo(); s.add(m); const c = may_(29, [.1, 1.45, 5.6], [.05, 1.12, 0], [.1, 1.45, 5.2], [.05, 1.14, 0]);
    return (t) => { s.nhay(t, .3); const u = cl(t / 1.05), x = 1.5 - 1.6 * u, w = em((t - .95) / .3); datN(a, x, 1.4, -PI / 2 * (1 - w) + .1 * w); if (u < 1) di(a, 1.5 - x, { a: .2 }); else dung(a); tay(a, 'L', o(a, .24, .8, .1)); tay(a, 'R', o(a, -.16, 1.12, .4)); camTay(a, 'R', m, [0, (1 - w) * PI * .35, 0]); m.keu(t, .12); a.pose({ head: [0, (1 - w) * .3, 0] }).face('tin'); return { c: c(t / S.d) }; }; },
  '2b'(S) { const s = nha(S), a = anhP(s, -.22, 1.4, .1), m = mayDo(); s.add(m); m.scale.setScalar(1.25); const c = may_(18, [-.09, 1.45, 5.4], [-.27, 1.22, 1.4], [-.09, 1.45, 5.0], [-.29, 1.22, 1.4]), T = S.w('sáu');
    return (t) => { s.nhay(t, .3); dung(a); tay(a, 'L', o(a, .24, .8, .1)); tay(a, 'R', o(a, -.25, .84 + .05 * em(t / .3), .34)); camTay(a, 'R', m, [0, 0, .3 + .08 * sin(t * 4)]); m.keu(t, .15); a.pose({ head: [.1, -.2, .05] }).face(chop(t, 1) ? 'chop' : 'tin'); return { c: c(t / S.d), ve: (x) => nhan(x, '60 TRIỆU', 740, 1130, bat(t, T - .05), VANG, 118) }; }; },

  // 3. Máy kêu, con ma sau lưng
  '3a'(S) { const s = nha(S), a = anhP(s, -.15, 1.4, .1), m = mayDo(); s.add(m); m.scale.setScalar(1.2); const c = may_(20.5, [-.03, 1.5, 5.4], [-.18, 1.22, 1.0], [-.03, 1.5, 5.0], [-.18, 1.24, 1.0]);
    return (t) => { s.nhay(t, .35); dung(a); tay(a, 'L', o(a, .1, 1.1, .3)); tay(a, 'R', o(a, -.24, .86 + .008 * sin(t * 60), .34)); camTay(a, 'R', m, [0, 0, .3 + .06 * sin(t * 40)]); m.keu(t, .9); a.pose({ head: [.28, -.12, 0] }).face('tron'); return { c: c(t / S.d), ve: (x) => { for (let i = 0; i < 3; i++) { const k = bat(t, .12 + i * .28, .18); if (k) chu(x, 'TÍT', 220 + i * 300, 330 - (i % 2) * 90, 110 * k, i % 2 ? '#fff' : '#FF6B5E', 1, -.12 + i * .1); } } }; }; },
  '3b'(S) { const s = nha(S), a = anhP(s, -.2, 1.5, .1), m = mayDo(); s.add(m); const T = S.w('phất'), Q = S.w('trắng'), c = may_(31, [-.02, 1.45, 5.7], [-.02, 1.18, 0], [.02, 1.45, 5.2], [.02, 1.2, 0]);
    return (t) => { s.nhay(t + .6, K(t, [.1, .25], [Q + .3, .95]) , -.42 * em((t - .1) / (Q + .4))); dung(a); const k = em((t - T + .1) / .3); a.torso.rotation.set(.05, .45 * k, 0); tay(a, 'L', o(a, .16, 1.1 + .2 * k, .28)); tay(a, 'R', o(a, -.22, .92, .36)); camTay(a, 'R', m, [0, 0, .28 + .06 * sin(t * 40)]); m.keu(t, 1); a.pose({ head: [.05, K(t, [0, 0], [Q, -.12], [Q + .4, -.12], [T + .1, .75]), 0] }).face(t > T - .05 ? 'hoang' : 'tron'); return { c: c(t / S.d, rung(t, T, .02), 0) }; }; },

  // 4. Tông cửa ba cái
  '4a'(S) { const s = nha(S), { b, B, g } = baNgoi(s, true); datN(b, -1.35, 1.5, 1.2); B.visible = false; g.position.set(-1.75, 0, 1.9); const a = anhP(s, .6, 3, PI), c = may_(40, [1.95, 1.35, 3.4], [-.35, .95, .9], [1.85, 1.35, 3.1], [-.45, .95, .6]);
    return (t) => { s.nhay(t, .35, .1); xom(b, 1, .2); bamTay(b, o(b, .15, .35, .3), o(b, -.15, .35, .3)); b.pose({ head: [-.15, 0, 0] }).face('liec'); const u = cl(t / S.d), z = 3.0 - 2.15 * u, x = .55 - 1.0 * em(u); datN(a, x, z, PI + .35 * (1 - u)); di(a, (3 - z) * 1.25, { a: .22, nga: .3, cao: .16 }); const w = sin(t * 13); tay(a, 'L', o(a, .3, 1.15 + .15 * w, .25)); tay(a, 'R', o(a, -.3, 1.15 - .15 * w, .25)); a.pose({ head: [-.1, 0, 0] }).face('hoang'); return { c: c(t / S.d) }; }; },
  '4b'(S) { const s = nha(S), a = anhP(s, -.45, .9, PI), B = bui(s), T1 = S.w('vô'), T2 = S.w('tông', 2) + .16, H = [T1 + .12, T2, S.w('ba') + .16, S.w('cái') + .26], c = may_(33, [1.75, 1.45, 3.1], [-.38, 1.02, .5], [1.6, 1.42, 2.9], [-.38, 1.02, .45]);
    return (t) => { s.nhay(t, .25, .1); let z = .95, n = -1; H.forEach((h, i) => { if (t >= h) n = i; const d = t - h; z = min(z, d < 0 ? .36 + 6.5 * -d : .36 + 1.9 * d); }); z = min(z, .82); const q = n < 0 ? 9 : t - H[n]; datN(a, -.48, z, PI - .95); dung(a); a.torso.rotation.set(.22, -.35, 0); chan(a, 'L', [-.40, .09, z + .3]); chan(a, 'R', [-.62, .09, z + .12]); tay(a, 'L', o(a, .02, .98, .26)); tay(a, 'R', o(a, .1, 1.02, .2)); a.pose({ head: [0, .1, .1] }).face(q < .16 ? 'tron' : 'hoang'); s.cua.position.z = -.012 * Math.exp(-q * 14); s.cua.rotation.z = .006 * Math.exp(-q * 7) * sin(q * 60); B(q, [-.45, .02, .25], .55); const C = c(t / S.d, .03 * Math.exp(-q * 9) * sin(q * 70), 0); return { c: C, ve: (x) => { if (n >= 1 && q < .5) chu(x, String(n), 300, 470, 250 * bat(q, 0, .15), n === 3 ? '#FF6B5E' : VANG, 1, -.1); } }; }; },

  // 5. Vì sao tông hổng ra: nhìn từ trên xuống
  '5a'(S) { const f = matCat(S), T = S.w('mở'); const c = may_(33, [0, 3.7, 2.15], [0, 0, .16], [0, 3.55, 2.05], [0, 0, .18]);
    return (t) => { const k = K(t, [T - .1, 0], [T + .6, 1.15], [S.d - .15, 1.15]); f.cua.rotation.y = -k; const C = c(t / S.d); return { c: C, ve: (x) => { chu(x, 'NGOÀI SÂN', 540, 330, 84, '#fff'); chu(x, 'TRONG NHÀ', 730, 1240, 84, '#fff'); const p = chieu(C, [.40, .2, .14]), q = chieu(C, [.27, .2, .46]); ten2(x, p, q, em((t - T) / .4), LUC); } }; }; },
  '5b'(S) { const f = matCat(S), T = S.w('ép'); const c = may_(33, [0, 3.55, 2.05], [0, 0, .18], [.04, 3.1, 1.8], [.04, 0, .14]);
    return (t) => { const h = [.15, .62, 1.09, T + .1], n = h.filter((v) => t >= v).length, q = n ? t - h[n - 1] : 9, e = Math.exp(-q * 8); f.cua.position.z = -.004 * e; f.go.forEach((m) => { m.material.color.set(e > .25 || t > T ? '#FF5A4A' : '#F29A38'); m.scale.set(1 + .12 * e, 1, 1 + .12 * e); }); const C = c(t / S.d, .012 * e * sin(q * 70), 0); return { c: C, ve: (x) => { const d = 46 * (1 - em(q / .1)) + 0; for (const X of [-.32, .32]) { const p = chieu(C, [X, .2, .66]), r = chieu(C, [X, .2, .14]); ten2(x, [p[0], p[1] + d], [r[0], r[1] + d], em(t / .2), DO); } const g = chieu(C, [.5, .2, -.1]); nhan(x, 'GỜ CHẶN', 740, g[1] - 250, bat(t, .45), VANG, 76); chu(x, 'TÔNG', 540, 1235, 104, '#fff'); gach(x, 540, g[1] - 60 + 0, 70, bat(t, T)); } }; }; },

  // 6. Tay nắm gãy, chìa ở bên kia
  '6a'(S) { const s = nha(S), a = anhP(s, -.52, .5, .25), n = s.nam, T = S.w('gãy'), c = may_(24, [.15, 1.35, 4.6], [-.36, 1.08, .2], [.1, 1.35, 4.2], [-.36, 1.1, .2]);
    return (t) => { s.nhay(t, .3); dung(a); const k = em((t - T + .12) / .28); a.torso.rotation.set(.05, .3 * (1 - k), 0); const H = L3([-.2, .97, .2], o(a, .1, 1.18, .42), k); tay(a, 'L', H); tay(a, 'R', o(a, -.24, .8 + .3 * k, .16 + .12 * k)); const p = banTay(a, 'L'); n.position.set(p[0] + .0, p[1] + .0, p[2] + .06); n.scale.setScalar(1.25); a.pose({ head: [.25, .35 - .15 * k, 0] }).face(t > T ? 'tron' : 'hoang'); return { c: c(t / S.d, rung(t, T - .05, .015, 12)) }; }; },
  '6b'(S) { const s = nha(S, { cs: false }), T = S.w('cắm'); s.nam.visible = false; const M = []; s.cua.traverse((m) => { if (m.isMesh && !s.chia.getObjectById(m.id)) M.push(m); }); const c = may_(24, [.1, .95, 1.7], [-.16, .84, 0], [.12, .92, 1.35], [-.15, .82, 0]);
    return (t) => { const k = 1 - .8 * em((t - T + .15) / .35); M.forEach((m) => { for (const q of [].concat(m.material)) { q.transparent = true; q.opacity = k; q.depthWrite = k > .9; } }); s.cam(0, .06 * sin(t * 9)); const C = c(t / S.d), p = chieu(C, [-.13, .8, -.1]); return { c: C, ve: (x) => { const g = em((t - T) / .25); if (g > 0) { x.save(); x.lineWidth = 16; x.strokeStyle = INK; x.beginPath(); x.arc(p[0], p[1], 175 * bat(t, T), 0, 7); x.stroke(); x.lineWidth = 9; x.strokeStyle = VANG; x.stroke(); x.restore(); } } }; }; },
  '6c'(S) { const s = nha(S, { cs: false, ngoai: true }), c = may_(30, [-1.35, .95, -2.7], [-.42, .78, 0], [-.85, .9, -2.1], [-.3, .78, 0]), T = S.w('kia');
    return (t) => { s.cam(0, .05 * sin(t * 10)); const C = c(t / S.d), p = chieu(C, [-.13, .8, -.2]); return { c: C, ve: (x) => { ten2(x, [p[0] + 330, p[1] - 330], [p[0] + 70, p[1] - 70], bat(t, .15), VANG); nhan(x, 'BÊN KIA', 540, 330, bat(t, T - .35), '#fff', 110); } }; }; },

  // 7. Bốn giờ, nhớ thịt nướng
  '7a'(S) { const s = nha(S), b = baTu({ hat: true }), h = dongho(.085, 4, 0); s.add(b.g, h); datN(b, -.4, 1.2, .1); const c = may_(23, [-.2, 1.2, 5.6], [-.35, .92, 0], [-.22, 1.2, 5.2], [-.35, .95, 0]);
    return (t) => { s.nhay(t, .6, -.1); dung(b); const k = em(t / .3); tay(b, 'R', o(b, -.14, .7 + .1 * k, .32)); tay(b, 'L', o(b, .2, .6, .16)); const p = banTay(b, 'R'); h.position.set(p[0] + .02, p[1] + .09, p[2] + .05); h.rotation.set(-.15, .1, .05); b.pose({ head: [.26 * k, -.28 * k, .04] }).face('tinh'); return { c: c(t / S.d) }; }; },
  '7b'(S) { const s = phang_(S, '#6A589E'), h = dongho(.62, 4, 0); s.add(h); h.position.set(0, .0, 0); const c = may_(31, [0, .1, 4.6], [0, 0, 0], [0, .1, 4.2], [0, 0, 0]);
    return (t) => { h.dat(4, 0, 10 + t * 6); h.rotation.z = rung(t, .02, .08, 6, 5); return { c: c(t / S.d), ve: (x) => nhan(x, '4 GIỜ', 540, 150, bat(t, .05, .2), VANG, 150) }; }; },
  '7c'(S) { const s2 = stage([2, 4, 6], 2), D = diaThit(4); s2.add(D); const nc = snap(s2, cam(11.5, 1, [.25, 1.2, 1.3], [0, .02, .0]), 460, 460), s = nha(S), b = baTu({ hat: true }); s.add(b.g); datN(b, -.4, 1.2, .1); const c = may_(27, [-.2, 1.35, 5.4], [-.3, 1.15, 0], [-.2, 1.35, 5.1], [-.3, 1.15, 0]);
    return (t) => { s.nhay(t, .6, -.1); dung(b); bamTay(b, o(b, .2, .62, .2), o(b, -.2, .62, .2)); b.pose({ head: [-.14, .12, -.08] }).face('nghi'); return { c: c(t / S.d), ve: (x) => { const k = bat(t, .05, .22); may(x, 540, 340, 850, 460, k, '#fff'); if (k) { x.drawImage(nc, 540 - 385 * k, 340 - 205 * k, 410 * k, 410 * k); chu(x, '5 GIỜ', 540 + 195 * k, 345, 108 * k, DO, 1, -.04); } } }; }; },

  // 8. Con ma tới sát bên, bà lấy tờ báo gói rau
  '8a'(S) { const s = nha(S), b = baTu({ hat: true }), g = gio(true); s.add(b.g, g); datN(b, -.42, 1.0, .1); g.position.set(-.9, 0, 1.25); g.rotation.y = .3; const c = may_(30, [.0, 1.3, 5.6], [-.05, .98, 0], [.0, 1.25, 5.2], [-.08, .96, 0]);
    return (t) => { const k = em(t / (S.d * .8)); s.nhay(t + .8, .4 + .34 * k, -.5 * k); xom(b, em((t - .1) / .5), .2); tay(b, 'L', o(b, .2, .34, .24)); tay(b, 'R', o(b, -.22, .4, .24)); b.pose({ head: [.05, -.25 * k, 0] }).face(chop(t, 1.6) ? 'chop' : 'tinh'); return { c: c(t / S.d) }; }; },
  '8b'(S) { const s = nha(S), b = baTu({ hat: true }), g = gio(true), B = bao(.24, .34); s.add(b.g, g, B); datN(b, -.42, 1.0, .1); g.position.set(-.82, 0, 1.32); g.rotation.y = .3; const T = S.w('lấy'), c = may_(29, [-.15, 1.05, 5.2], [-.36, .72, .4], [-.18, 1.0, 4.8], [-.4, .72, .4]);
    return (t) => { s.nhay(t + 2.2, .74 + .04 * sin(t * 3), -.5 + .04 * sin(t * 2)); xom(b, 1, .2); const v = em(t / .35), k = em((t - T - .05) / .45); tay(b, 'L', o(b, .2, .34, .24)); const H = L3(L3(o(b, -.22, .4, .24), [-.73, .36, 1.32], v), [-.55, .62, 1.34], k); tay(b, 'R', H); const p = banTay(b, 'R'); B.visible = t > T - .1; B.position.set(p[0], p[1] - .14, p[2] + .03); B.rotation.set(PI / 2, .08 * sin(t * 7) * k, 0); b.pose({ head: [K(t, [0, -.12], [.35, .02], [T + .1, .02], [T + .5, -.12]), -.35 * (1 - .5 * k), 0] }).face('tinh'); return { c: c(t / S.d) }; }; },
  '9a'(S) { const s = nha(S), b = baTu({ hat: true }), B = bao(.26, .36); s.add(b.g, B); datN(b, -.42, 1.0, .1); const c = may_(17, [-.25, 1.02, 5.2], [-.36, .8, .9], [-.27, 1.02, 4.7], [-.36, .82, .9]);
    return (t) => { s.nhay(t + 3.5, .72, -.48 + .04 * sin(t * 2.4)); xom(b, 1, .1); bamTay(b, o(b, .13, .5, .3), o(b, -.13, .5, .3)); const p = o(b, 0, .49, .345); B.position.set(...p); B.rotation.set(PI / 2 - .25, 0, -.06); b.pose({ head: [-.06, K(t, [0, -.1], [.5, .04]), 0] }).face(t > S.d - .55 ? 'cuoi' : 'tinh', S.noi('ba', t)); return { c: c(t / S.d) }; }; },

  // 10. Luồn báo, thọc xiên
  '10a'(S) { const s = nha(S), b = baCua(s, -.8, .6), B = bao(.52, .74); s.add(B); mep(B, .17); const T = S.w('khe'), c = may_(31, [.75, 1.25, 4.0], [-.52, .5, .2], [.6, 1.05, 3.5], [-.5, .42, .2]);
    return (t) => { s.nhay(t, .3, .1); const k = em((t - .15) / (T + .15)), z = .16 - .26 * k; B.position.set(XB, 0, z); xom(b, 1, .5); tay(b, 'L', [XB - .24, .19, z + .35]); tay(b, 'R', o(b, -.2, .34, .24)); b.pose({ head: [.22, 0, 0] }).face('tinh'); return { c: c(t / S.d) }; }; },
  '10b'(S) { const s = nha(S), b = baTu({ hat: false }), X = xien(0); datN(b, -.35, .75, .5); s.add(b.g, X); treoNon(s); X.scale.setScalar(1.15); const c = may_(23, [.2, 1.15, 5.0], [-.36, .92, .3], [.15, 1.15, 4.6], [-.36, .94, .3]);
    return (t) => { s.nhay(t, .35); dung(b); const k = em(t / .32); tay(b, 'R', o(b, -.27, .6 + .2 * k, .28)); tay(b, 'L', o(b, .2, .62, .2)); const p = banTay(b, 'R'); X.position.set(p[0] - .04, p[1] + .12, p[2] + .02); X.rotation.set(PI / 2 - .1, .32 + .06 * sin(t * 8), 0); b.pose({ head: [-.05, -.35 * k, 0] }).face('liec'); return { c: c(t / S.d) }; }; },
  '10c'(S) { const f = thoc(S), T = S.w('lỗ'), c = may_(22, [.62, 1.08, 2.0], [-.22, .84, .15], [.55, 1.04, 1.7], [-.2, .83, .12]);
    return (t) => { f(t, .56 - .22 * em(t / (T + .15)), sin(t * 9) * .003); return { c: c(t / S.d) }; }; },

  // 11. Keng! chìa rớt trúng tờ báo
  '11a'(S) { const f = thoc(S), T = S.w('đẩy'), c = may_(22, [.55, 1.04, 1.7], [-.2, .83, .12], [.5, 1.02, 1.5], [-.18, .82, .1]);
    return (t) => { f(t, .34 - .10 * em((t - .12) / .3), 0, 'tinh'); return { c: c(t / S.d) }; }; },
  '11b'(S) { const s = nha(S, { cs: false, ngoai: true }), B = bao(.52, .74), k = chia(1.15), X = xien(0); s.add(B, k, X); s.chia.visible = false; B.position.set(XB + .12, 0, -.1); X.position.set(OK[0], OK[1], .06); const T = S.w('keng'), t0 = T - .26, Z = [-.115, -.33], c = may_(30, [-.95, .85, -2.4], [-.25, .52, -.1], [-.78, .62, -1.9], [-.26, .34, -.15]);
    return (t) => { const u = cl((t - t0) / .28), d = t - T - .02, n = d > 0 ? .10 * abs(sin(min(d * 11, PI * 2))) * Math.exp(-d * 5) : 0; k.position.set(OK[0] - .07 * u, u < 1 ? OK[1] - (OK[1] - .02) * u * u : .02 + n, Z[0] + (Z[1] - Z[0]) * u); k.rotation.set(PI / 2 * u + n * 4, -PI / 2 * (1 - u), .7 * u); X.position.z = .06 - .1 * em((t - t0 + .12) / .15); X.visible = true; const C = c((t - .1) / (T + .5), rung(t, T, .012, 14), 0); const p = chieu(C, [k.position.x, .05, k.position.z]); return { c: C, ve: (x) => { const q = bat(t, T, .16); if (q) { tia(x, 'rgba(255,255,255,.55)', cl(1 - d / .5), p[0], p[1], 260, 18); chu(x, 'KENG!', 540, 420, 230 * q, VANG, 1, -.08); } } }; }; },

  // 12. Anh Phượt tính giật, bà khẽ tay
  '12a'(S) { const f = haiNguoi(S), T = S.w('nhào'), c = may_(40, [-.1, 1.2, 4.7], [-.27, .8, 0], [-.12, 1.1, 4.3], [-.27, .74, 0]);
    return (t) => { f.s.nhay(t, .3, .1); const k = em((t - .1) / (T + .25)); f.P(t, k, L3([.1, .7, .5], [-.17, .2, .36], k), 'hoang'); f.Ba(t, [-.72, .16, .5], [-.8, .1, .35]); f.b.pose({ head: [.15, .3 * k, 0] }).face('tinh'); return { c: c(t / S.d) }; }; },
  '12b'(S) { const f = haiNguoi(S), T = S.w('khẽ') + .12, B = bui(f.s, 7), c = may_(37, [-.1, 1.0, 4.1], [-.27, .68, 0], [-.12, .95, 3.8], [-.27, .66, 0]);
    return (t) => { f.s.nhay(t, .3, .1); const q = t - T, g = em((q - .06) / .22); f.P(t, 1, L3([-.31, .22, .38], [.14, .6, .5], g), q > 0 ? 'buon' : 'tron', g); const H = q < 0 ? L3([-.62, .55, .45], [-.31, .25, .40], cl((q + .14) / .12) ** 2) : L3([-.31, .25, .40], [-.68, .34, .45], em(q / .4)); f.b.g.position.x = -.72 + .13 * (q < 0 ? em((q + .16) / .14) : 1 - em(q / .45)); f.Ba(t, H, [-.8, .1, .35]); f.b.pose({ head: [.05, .35, 0] }).face(q > .1 ? 'liec' : 'tinh'); B(q, [-.19, .24, .42], .2); const C = c(t / S.d, rung(t, T, .02, 12)), p = chieu(C, [-.19, .24, .4]); return { c: C, ve: (x) => { if (q > 0 && q < .28) tia(x, 'rgba(255,240,170,.9)', 1 - q / .28, p[0], p[1], 90, 14); const k = bat(t, T, .14); if (k && q < .9) chu(x, 'CHÁCH!', 540, 420, 200 * k, '#fff', 1, -.07); } }; }; },

  // 13. Giật mạnh với kéo từ từ
  '13a'(S) { const s = phang_(S, '#7CCBE8'), B = bao(.5, .74), k = chia(1.9); s.add(B, k); B.rotation.y = PI / 2; const T = S.w('chạy') - .1, c = may_(37, [.0, 1.9, 3.2], [.0, .06, 0], [.0, 1.8, 3.0], [.0, .06, 0]);
    return (t) => { const q = t - T, u = cl(q / .2), kx = -.16 + .10 * em(q / .18); B.position.x = -.14 + 2.0 * u * u; B.cong((x, z) => q > 0 && u < 1 ? .06 * abs(sin(z * 9 + t * 40)) : 0); k.position.set(kx, .03 + .05 * max(0, sin(cl(q / .22) * PI)), .02); k.rotation.set(PI / 2, 0, .5 * em(q / .25)); const C = c(t / S.d, rung(t, T, .02, 12)); return { c: C, ve: (x) => { chu(x, 'GIẬT MẠNH', 540, 330, 130, '#fff', 1, -.03); const a = chieu(C, [.1, .1, .34]); ten2(x, [a[0], a[1] + 60], [a[0] + 400, a[1] + 60], bat(t, max(.1, T - .35)) * (q < .5 ? 1 : 0), DO); const p = chieu(C, [kx, .05, 0]); gach(x, p[0], p[1] - 230, 75, bat(t, S.w('nằm') + .1)); } }; }; },
  '13b'(S) { const s = phang_(S, '#7CCBE8'), B = bao(.5, .74), k = chia(1.9); s.add(B, k); B.rotation.y = PI / 2; k.rotation.set(PI / 2, 0, .5); const T = S.w('ma'), G = S.w('giữ'), c = may_(37, [.0, 1.9, 3.2], [.0, .06, 0], [.0, 1.8, 3.0], [.0, .06, 0]);
    return (t) => { const X = -.18 + .32 * cl((t - .25) / (S.d - .5)); B.position.x = X; k.position.set(X, .03, .02); const C = c(t / S.d), p = chieu(C, [X, .05, .02]); return { c: C, ve: (x) => { chu(x, 'KÉO TỪ TỪ', 540, 330, 130, '#fff', 1, -.03); const a = chieu(C, [X + .1, .02, .34]); ten2(x, [a[0], a[1] + 70], [a[0] + 260, a[1] + 70], bat(t, .15), LUC); nhan(x, 'MA SÁT', p[0], p[1] - 330, bat(t, T - .05), VANG, 100); ten2(x, [p[0] - 100, p[1] - 190], [p[0] + 130, p[1] - 190], bat(t, T + .1), VANG, 26); } }; }; },

  // 14. Chìa chui qua khe, vô tay bà
  '14a'(S) { const s = nha(S), b = baCua(s, -.8, .6), B = bao(.52, .74); s.add(B); mep(B, .17); const a = anhP(s, .3, .78, -PI / 2 - .3), T1 = S.w('kéo'), T2 = S.w('kéo', 2), c = may_(43, [.1, 1.15, 4.3], [-.27, .72, .2], [.05, 1.05, 4.1], [-.29, .68, .2]);
    return (t) => { s.nhay(t, .3, .1); const z = -.1 + .11 * em((t - T1) / .5) + .1 * em((t - T2) / .6); B.position.set(XB, 0, z); xom(b, 1, .5); tay(b, 'L', [XB - .24, .19, z + .35]); tay(b, 'R', o(b, -.2, .34, .24)); b.pose({ head: [.2, 0, 0] }).face('tinh'); dung(a); a.torso.rotation.x = .3; bamTay(a, o(a, .12, .98, .28), o(a, -.12, .98, .28)); a.pose({ head: [.2, 0, 0] }).face('tron'); return { c: c(t / S.d) }; }; },
  '14b'(S) { const s = nha(S, { cs: false }), B = bao(.52, .74), k = chia(1.1); s.nam.visible = false; s.chia.visible = false; s.add(B, k); const c = may_(24, [.05, .3, 1.35], [-.37, .05, .02], [.0, .28, 1.2], [-.37, .04, .06]);
    return (t) => { const z = .11 + .36 * em(t / S.d) ; B.position.set(XB, 0, z); k.position.set(XB + .08, .021, z - .3); k.rotation.set(PI / 2, 0, 1.25); const C = c(t / S.d), p = chieu(C, k.position.toArray()); return { c: C, ve: (x) => { if (k.position.z > .06) tia(x, 'rgba(255,225,120,.6)', .5 + .3 * sin(t * 9), p[0], p[1], 190, 14, 2); } }; }; },
  '14c'(S) { const s = nha(S), b = baCua(s, -.45, .75, .15), k = chia(1.25); s.chia.visible = false; s.add(k); const c = may_(23, [-.2, 1.1, 5.0], [-.48, .92, .4], [-.2, 1.1, 4.5], [-.48, .94, .4]);
    return (t) => { s.nhay(t, .4); dung(b); const v = em(t / .35); tay(b, 'R', o(b, -.25, .6 + .2 * v, .28)); tay(b, 'L', o(b, .2, .6, .2)); const p = banTay(b, 'R'); k.position.set(p[0] + .02, p[1] + .1, p[2] + .03); k.rotation.set(0, .3 * sin(t * 4), PI / 2 + .1); b.pose({ head: [-.06, -.2, .04] }).face('cuoi'); const C = c(t / S.d), q = chieu(C, k.position.toArray()); return { c: C, ve: (x) => { tia(x, 'rgba(255,225,120,.75)', .8 * v, q[0], q[1], 150, 14, 1 + ((t * 6) | 0)); } }; }; },

  // 15. Anh Phượt thấy con ma, xỉu
  '15a'(S) { const s = nha(S), { a } = trucP(s, -.38, 1.2, 0), T = S.w('con'), c = may_(37, [.1, 1.4, 5.5], [.14, 1.12, 0], [.12, 1.4, 5.0], [.16, 1.14, 0]);
    return (t) => { const k = em((t - .15) / .5), z = em((t - T + .1) / .25); s.nhay(t + 2, .75 + .35 * k, -.35 * k); dung(a); a.g.rotation.y = -.5 + 1.75 * k; bamTay(a, o(a, .22, .85 + .35 * z, .15 + .2 * z), o(a, -.22, .85 + .35 * z, .15 + .2 * z)); a.pose({ head: [-.05 * z, -.45 * z, 0] }).face(z > .3 ? 'hoang' : 'tin'); return { c: c(t / S.d, rung(t, T, .02)) }; }; },
  '15b'(S) { const s = nha(S), { w, a } = trucP(s, .5, 1.5, PI / 2), T = .12, R = .42, B = bui(s, 12), c = may_(48, [-.38, 1.3, 5.6], [-.38, .85, 0], [-.4, 1.15, 5.2], [-.4, .74, 0]);
    return (t) => { s.nhay(t + 3, .9, -.3); const u = cl((t - T) / R), q = t - T - R, n = q > 0 ? .06 * abs(sin(min(q * 10, PI))) * Math.exp(-q * 3) : 0; dung(a); a.pose({ head: [.0, 0, 0], armL: [-.2, 0, .5 + .9 * u], armR: [-.2, 0, -.5 - .9 * u], elbowL: [-.2, 0, 0], elbowR: [-.2, 0, 0] }); w.rotation.z = PI / 2 * u * u; w.position.y = .2 * u * u + n; a.face('chop'); B(q, [-.38, 0, 1.5], .8); const C = c(t / S.d, rung(t, T + R, .035, 11), 0), p = chieu(C, [-.88, .62, 1.5]); return { c: C, ve: (x) => { if (q > .1) saoQuay(x, p[0], p[1], t, bat(q, .1)); if (q > 0 && q < 1.2) chu(x, 'ĐÙNG!', 540, 330, 200 * bat(q, 0, .15), '#fff', 1, .06); } }; }; },

  // 16. Kéo anh Phượt trên tấm thảm
  '16a'(S) { const s = nha(S), T0 = tham(.8, 1.9), { w, a } = trucP(s, 0, 0, 0), b = baTu({ hat: false }); s.add(T0, b.g); treoNon(s); s.chia.visible = false; s.cua.mo(1.45); datN(b, -1.02, 1.5, 1.35); T0.position.set(-.42, 0, 1.5); const T = S.w('lên'), c = may_(43, [.2, 2.0, 5.3], [-.52, .6, .6], [.1, 1.9, 5.0], [-.54, .56, .6]);
    return (t) => { s.nhay(t, .4, .1); const u = cl(t / (T + .12)), h = .28 * (1 - u * u); nam(w, a, -.42, .235 + h, 2.38); w.rotation.z = .1 * (1 - u); a.face('chop'); xom(b, .8, .35); const k = em((t - T - .2) / .3); bamTay(b, L3([-.72, .3 + h, 1.45], [-.8, .5, 1.5], k), L3([-.72, .3 + h, 1.65], [-.82, .52, 1.62], k)); b.pose({ head: [.15, .1, 0] }).face('tinh'); return { c: c(t / S.d, rung(t, T + .1, .012)) }; }; },
  '16b'(S) { const s = nha(S, {}), T0 = tham(.8, 1.9), { w, a } = trucP(s, 0, 0, 0), b = baTu({ hat: false }), g = gio(true), doc_ = mesh(box(.8, .02, .5, .008), toon('#B4322E'), T0, [0, .2, -1.1], [.82, 0, 0]); s.add(T0, b.g, g); s.nam.visible = false; treoNon(s); s.chia.visible = false; s.cua.mo(1.5); const c = may_(33, [-.2, 2.3, 4.9], [-.46, .52, 0], [-.25, 2.2, 4.5], [-.47, .5, 0]);
    return (t) => { s.nhay(t, .45, .15); const X = -.47, D = .62 * (t / S.d), z = .72 - D; T0.position.set(X, 0, z); nam(w, a, X, .235, z + .88); a.face('chop'); datN(b, X, z - 1.52, 0); di(b, -D, { a: .07, ha: .06, nga: .42 }); const E = z - 1.27; bamTay(b, [X + .24, .4, E], [X - .24, .4, E]); b.pose({ head: [-.25, 0, 0] }).face('tinh'); g.visible = false; return { c: c(t / S.d) }; }; },

  // 17. Thịt nướng
  '17a'(S) { const s = bep(S), b = baBep(s), c = may_(23, [.1, 1.45, 6.4], [.06, 1.22, -.4], [.05, 1.35, 5.8], [.02, 1.14, -.4]); b.g.rotation.y = -.55; const q = quat(b);
    return (t) => { s.soi(t, .8); q(t); b.pose({ head: [.1, -.25, 0], torso: [.07, 0, 0] }).face(chop(t, 1.4) ? 'ngu' : 'tinh'); return { c: c(t / S.d), ve: (x) => nhan(x, '4:55', 730, 165, bat(t, .15), VANG, 110) }; }; },
  '17b'(S) { const s = bep(S), b = baBep(s, .42, .1), { e, to } = bunDia(s, -.3, .7, .2), c = may_(19, [0, 1.1, 6.7], [.03, .76, .3], [0, 1.05, 6.4], [.02, .75, .3]); b.g.rotation.y = -.4; const q = quat(b);
    return (t) => { s.soi(t, .7); q(t); b.pose({ head: [.2, -.3, 0] }).face('tinh'); e.pose({ head: [-.2, .4, .05 * sin(t * 3)] }).face('tinh'); to(); return { c: c(t / S.d) }; }; },
  '18a'(S) { const s = bep(S), { e, to } = bunDia(s, -.02, .6, -.1), c = may_(16, [.08, .98, 4.9], [.0, .74, .5], [.08, .95, 4.4], [.0, .74, .5]), T = S.w('cửa');
    return (t) => { s.soi(t, .6); to(); e.pose({ head: [-.06, K(t, [0, .2], [T, .2], [T + .3, -.12]), .07 * sin(t * 2.6)] }).face(chop(t, 1.9) ? 'chop' : 'tinh', S.noi('bun', t)); return { c: c(t / S.d) }; }; },

  // 19. Bà đứng hình: cửa sổ mở toang
  '19a'(S) { const s = bep(S), b = baBep(s, 0, .25), c = may_(17, [.0, 1.15, 5.4], [0, .98, .2], [0, 1.12, 4.6], [0, 1.02, .2]); b.g.rotation.y = 0; quat(b)(.3);
    return (t) => { s.soi(t, .5); b.pose({ head: [-.02, 0, 0] }).face('tron'); return { c: c(t / S.d), ve: (x) => { x.save(); x.globalAlpha = .35 * em(t / .5); x.fillStyle = '#5B6BB0'; x.fillRect(0, 0, 1080, 1920); x.restore(); } }; }; },
  '19b'(S) { const s = nha(S); s.chia.visible = false; const T = S.w('toang'), c = may_(34, [.35, 1.35, 5.2], [.2, 1.12, 0], [.45, 1.3, 4.2], [.42, 1.14, 0]);
    return (t) => { s.nhay(t, .6 * (1 - em(t / T)) + .06, 0, em((t - .05) / (T + .1))); const C = c(t / S.d); return { c: C, ve: (x) => { const k = bat(t, T); if (k) { const p = chieu(C, [.55, 1.2, 0]); tia(x, 'rgba(255,240,170,.55)', .8, p[0], p[1], 420, 22, 1); nhan(x, 'MỞ TOANG', 540, 170, k, VANG, 118); } } }; }; },

  // 20. Quên cái nón, quay lại, cửa sập: nối vô khung đầu
  '20a'(S) { const s = nha(S), n = treoNon(s); s.cua.mo(1.3); const c = may_(33, [-.85, 1.4, 3.2], [-1.2, 1.26, 0], [-.95, 1.4, 2.8], [-1.24, 1.28, 0]);
    return (t) => { s.nhay(t, .5); n.rotation.z = .10 * sin(t * 3.2); return { c: c(t / S.d) }; }; },
  '20b'(S) { const s = nha(S), { b, B, g } = baNgoi(s), E = S.d, D = E - 1.62, c = may_(36, [-.25, 1.45, 6.0], [-.2, 1.05, 0], ...CAM1); let f = null;
    return (t) => { const u = em((t - D + .16) / .16), q = t - D, v = em((q - .5) / .4), w = em((q - .85) / .35); s.cua.mo(1.35 * (1 - u * u)); s.cua.position.z = -.01 * Math.exp(-max(0, q) * 9) * (q > 0 ? 1 : 0); s.nhay(t - E, .55 + .1 * sin((t - E) * 2.1)); const vz = em((q - .15) / .45), x = -.8 + .45 * em(t / max(.3, D)); datN(b, x, 1.12 - .57 * vz, 0); B.scale.setScalar(max(.001, w)); B.visible = w > .01; if (v < .01) { if (q > .1) di(b, -.57 * vz, { a: .06, ha: .02 }); else if (t < D) di(b, x, { a: .06, ha: .02 }); else dung(b); const h = 1 - em(t / .5); bamTay(b, o(b, .22, .55, .18), o(b, -.2, .6 + .45 * h, .2)); b.g.rotation.y = q > 0 ? -.5 * em(q / .2) * (1 - em((q - .35) / .2)) : .5 * (1 - em(t / D)); b.pose({ head: [q > 0 ? -.1 : 0, q > 0 ? -.4 * em(q / .15) : 0, 0] }).face(q > 0 ? 'tron' : 'cuoi'); } else { b.g.rotation.y = 0; xom(b, v, .5 / .3 * .3); const H = sin((t - E) * 3.4), y = .05; const L = [-.13, y, 1.0], R = [-.55 + .13 * H, y, .98 + .05 * cos((t - E) * 3.4)]; bamTay(b, L3(o(b, .2, .5, .2), L, w), L3(o(b, -.2, .5, .2), R, w)); b.pose({ head: [-.3 * v, .05 * sin((t - E) * 1.7), 0] }).face('tinh'); } const C = cam(c(0).fov + (34 - 36) * em(t / (E * .8)), A, L3([-.25, 1.45, 6.0], CAM1[0], em(t / (E * .85))), L3([-.2, 1.05, 0], CAM1[1], em(t / (E * .85)))); C.position.x += rung(t, D, .03, 12); return { c: C, ve: (x) => { if (q > 0 && q < .6) chu(x, 'RẦM!', 470, 420, 210 * bat(q, 0, .14), '#FF6B5E', 1, -.08); } }; }; },
};

// ---- mặt cắt cửa nhìn từ trên xuống. z dương là trong nhà ----
function matCat(S) {
  const s = phang_(S, '#7CCBE8'); const san = noInk(toon('#C98F5E')), ngoai = noInk(toon('#7DBB72')); mesh(new THREE.PlaneGeometry(6, 3), san, s, [0, .001, 1.5], [-PI / 2, 0, 0]); mesh(new THREE.PlaneGeometry(6, 3), ngoai, s, [0, .001, -1.5], [-PI / 2, 0, 0]);
  for (const q of [1, -1]) mesh(box(1.4, .22, .2, .01), toon('#6A589E'), s, [q * (1.4 / 2 + .475), .11, 0]);
  const go = [1, -1].map((q) => mesh(box(.12, .22, .07, .006), toon('#F29A38'), s, [q * .415, .11, -.065])); // gờ chặn phía ngoài
  const cua = group(s, [-.47, 0, 0]); mesh(box(.935, .2, .055, .008), toon('#8A5530'), cua, [.468, .1, 0]); mesh(cyl(.03, .03, .24, 18), toon('#3B4552'), cua, [0, .12, .02]);
  return { s, cua, go };
}
// ---- bà cầm xiên thọc ổ khoá. z là chỗ bàn tay cầm ----
function thoc(S) {
  const s = nha(S), b = baTu({ hat: false }), X = xien(0); s.add(b.g, X); treoNon(s); s.nam.visible = false; datN(b, -.5, .72, 2.45);
  return (t, z, r = 0) => { s.nhay(t, .25, .1); datN(b, -.42, z + .14, 2.45); dung(b); b.torso.rotation.set(.12, 0, 0); tay(b, 'R', [OK[0] - .02, OK[1] - .0, z + .02]); tay(b, 'L', o(b, .2, .6, .2)); const p = banTay(b, 'R'); X.position.set(OK[0] + r, OK[1] + r, z - .13); X.rotation.set(0, 0, 0); b.pose({ head: [.12, -.1, 0] }).face('nghi'); };
}
// ---- bà và anh Phượt hai bên tờ báo ----
function haiNguoi(S) {
  const s = nha(S), b = baCua(s, -.7, .56), B = bao(.52, .74), a = anhP(s, .38, .72, -PI / 2 - .25); s.add(B); B.position.set(XB, 0, -.1); s.chia.visible = false;
  return { s, b, a, P: (t, k, H, m, lui = 0) => { a.g.position.x = .95 - .66 * k + .14 * lui; xom(a, .85 * k, .75); if (k < .05) dung(a); tay(a, 'R', H); tay(a, 'L', o(a, .2, .6, .25)); a.pose({ head: [-.1, 0, 0] }).face(m); }, Ba: (t, H, L) => { xom(b, 1, .55); tay(b, 'L', H); tay(b, 'R', L); } };
}
const nam = (w, a, x, y, z) => { dung(a); w.position.set(x, y, z); w.rotation.x = -PI / 2; a.pose({ head: [-.05, 0, 0], armL: [0, 0, .12], armR: [0, 0, -.12], elbowL: [0, 0, 0], elbowR: [0, 0, 0] }); };
const saoQuay = (x, cx, cy, t, k) => { for (let i = 0; i < 4; i++) { const a = t * 4 + i * PI / 2; chu(x, '★', cx + 120 * cos(a), cy + 34 * sin(a), 74 * k, VANG); } };
const quat = (b) => { const q = group(b.handR, [0, -.05, .02]); mesh(new THREE.CircleGeometry(.15, 32, .35, 2.45), toon('#E9C46A', { side: THREE.DoubleSide }), q, [0, .02, .02], [-1.2, 0, 0]); return (t) => { tay(b, 'R', o(b, -.18, .66 + .05 * sin(t * 15), .3)); tay(b, 'L', o(b, .2, .6, .2)); }; };
