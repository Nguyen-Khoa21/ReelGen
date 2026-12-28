// Phòng laser: gian trưng bày, tia laser chỉ hiện ở chỗ có bột, bột năng rơi, hũ bột, cửa cuốn, kính điệp viên, khớp tay chân.
// Trục: Bà Tư đứng ở z 0 nhìn về +z, cửa ra ở z 8, viên kim cương ở z âm. Tường trái phải ở x -2.3 và 2.3.
import * as THREE from 'three';
import { toon, noInk, tex, mesh, group, ball, box, tube, lathe } from '../../../nhan-vat/src/kit.js';
import { baTu, phuot, gio, INK } from '../../../nhan-vat/src/ba-tu.js';
import { stage } from '../../../nhan-vat/src/canh.js';
import { V, cl, em, dongho } from './do.js';
const { sin, cos, PI, max, min, abs, acos, exp, hypot } = Math;
const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);
export const phang = (c, k = {}) => noInk(new THREE.MeshBasicMaterial({ color: c, ...k }));
export const ngau = (k = 7) => () => (k = (k * 16807) % 2147483647) / 2147483647;
const LV = 2.3, CAO = 3.4, CUA = 8, SAU = -2.8;

// ---- lưới tia: [z trái, y trái, z phải, y phải], chạy ngang từ tường này sang tường kia ----
export const NHO = [1.75, 1.2, 1.6, 1.12], THAP = [2.75, .15, 2.65, .2], MUI = [4.64, 1.49, 4.54, 1.45];
export const LUOI = [NHO, THAP, MUI, [.9, 2.35, 1.15, 1.75], [.95, .2, .75, .75], [2.1, 2.5, 2.3, 1.55], [2.2, 1.5, 3.2, 2.2], [3.35, .3, 3.2, 1.0], [3.5, 2.3, 3.45, 1.95], [3.75, .15, 3.6, .55], [5.1, 1.0, 5.3, 1.7], [5.5, 2.2, 5.3, .5], [5.9, .4, 6.1, 1.25], [6.4, 1.8, 6.3, .9], [6.9, .5, 6.8, .7], [.66, .3, .58, .66], [-.6, 1.75, -.5, 1.1], [-1.6, 2.2, -1.9, .6], [-2.1, .5, -2.0, 1.9]];
export const doan = (L) => L.map(([a, b, c, d]) => [[-LV, b, a], [LV, d, c]]);
// Tia chỉ sáng trong hai quả cầu bột (tâm, bán kính). k: độ sáng chung.
export function chumTia(s, ds, r = .021) {
  const U = { c1: { value: V(0, 0, 0) }, r1: { value: 0 }, c2: { value: V(0, 0, 0) }, r2: { value: 0 }, k: { value: 1 }, t: { value: 0 }, dac: { value: 0 } };
  const mat = noInk(new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 w,n,e; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=normalize(mat3(modelMatrix)*normal); e=normalize(cameraPosition-p.xyz); gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `uniform vec3 c1,c2; uniform float r1,r2,k,t,dac; varying vec3 w,n,e;
      float h(vec3 p){ return fract(sin(dot(floor(p),vec3(12.98,78.23,37.71)))*43758.5453); }
      void main(){ float a=max(1.-smoothstep(r1*.6,r1+.001,distance(w,c1)), 1.-smoothstep(r2*.6,r2+.001,distance(w,c2)));
        float g=h(w*26.+vec3(0.,t*7.,0.)), q=h(w*61.+vec3(0.,t*11.,3.)); a=mix(a*(.62+.38*g)*(.75+.25*q), 1., dac);
        float f=abs(dot(normalize(n),normalize(e))), tam=smoothstep(.93,.99,f); vec3 col=mix(vec3(1.,.05,.14), vec3(1.,.55,.50), tam);
        gl_FragColor=vec4(col, a*k*mix(.30+.62*f*f, 1., tam)); if(gl_FragColor.a<.01) discard; #include <colorspace_fragment>
      }` }));
  mat.fragmentShader = mat.fragmentShader.replace('discard; #include', 'discard;\n#include');
  const g = group(s); g.ds = ds; g.M = ds.map(([a, b]) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), m = mesh(cyl(r, r, d.length(), 18), mat, g); m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.castShadow = m.receiveShadow = false; m.renderOrder = 4; return m; });
  g.sang = ({ c1, r1 = 0, c2, r2 = 0, k = 1, t = 0, dac = 0 }) => { if (c1) U.c1.value.set(...c1); if (c2) U.c2.value.set(...c2); U.r1.value = r1; U.r2.value = r2; U.k.value = k; U.t.value = t; U.dac.value = dac; g.visible = k > .01; return g; };
  return g.sang({});
}
const gan = (p, [a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = dx * dx + dy * dy + dz * dz, u = cl(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / L); return hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy, p[2] - a[2] - u * dz); };

// ---- bột: n hạt, mỗi khung gọi set(f) với f(i, r) -> [x, y, z, cỡ] hoặc null. Hạt lọt vào tia thì đỏ rực. ----
export function hat(s, n, ds = [], r = .0066, seed = 11) {
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), phang('#fff'), n), rn = ngau(seed), R = [...Array(n)].map(() => [rn(), rn(), rn(), rn()]), M = new THREE.Matrix4(), c = new THREE.Color(), tr = new THREE.Color('#FFF6E0'), do_ = new THREE.Color('#FF5A5A'); m.castShadow = m.receiveShadow = false; m.frustumCulled = false; s.add(m);
  for (let i = 0; i < n; i++) m.setColorAt(i, tr);
  return (f, tia = true) => { for (let i = 0; i < n; i++) { const p = f(i, R[i]); if (!p || p[3] <= 0) { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); continue; } let d = 9; if (tia) for (const L of ds) d = min(d, gan(p, L)); const k = d < .06 ? 1 : 0, q = r * p[3] * (.65 + .7 * R[i][3]) * (k ? 1.7 : 1); M.makeScale(q, q, q).setPosition(p[0], p[1], p[2]); m.setMatrixAt(i, M); m.setColorAt(i, c.copy(tr).lerp(do_, k)); } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; };
}
// Quỹ đạo hạt bột: tung lên rồi bị không khí ghì lại, rơi chậm đều
export const roi = (o, v, a, vr = .42, k = 3) => { const e = (1 - exp(-k * a)) / k; return [o[0] + v[0] * e, o[1] + (v[1] + vr) * e - vr * a, o[2] + v[2] * e]; };
// Rắc liên tục từ tay p; tung(t0): ném một nhúm lên trời
export const rac = (t, p, i, n, r, P = 1.7) => { const a = ((t + 9 - i / n * P) % P), q = roi([p[0] + (r[0] - .5) * .05, p[1] - .02, p[2] + (r[1] - .5) * .05], [(r[0] - .5) * .55, -.1, (r[1] - .5) * .55], a, .62); return [...q, q[1] > .02 ? 1 : 0]; };
export const tung = (a, p, r, R = 1, cao = 1) => { a -= r[3] * .12; if (a < 0) return null; const g = r[0] * 6.283, v = Math.sqrt(r[1]) * 5.2 * R; const q = roi([p[0], p[1], p[2]], [cos(g) * v, (3.2 + 3.4 * r[2]) * cao, sin(g) * v], a, .2 + .16 * r[3]); return [...q, q[1] > .02 ? 1 : 0]; };
// Khói bột: vài cụm mờ
export function khoiBot(s, n = 12, seed = 5) { const map = tex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,246,232,1)'); g.addColorStop(.55, 'rgba(255,240,225,.45)'); g.addColorStop(1, 'rgba(255,240,225,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }), rn = ngau(seed), L = [...Array(n)].map(() => { const m = new THREE.Sprite(noInk(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }))); m.renderOrder = 3; s.add(m); return [m, rn(), rn(), rn()]; });
  return (c, R, k, t = 0) => L.forEach(([m, a, b, d], i) => { m.visible = k > .01; const g = a * 6.283 + t * .15; m.position.set(c[0] + cos(g) * R * (.25 + .6 * b), c[1] + (d - .5) * R * .9 + .04 * sin(t + i), c[2] + sin(g) * R * (.25 + .6 * b)); m.scale.setScalar(R * (.7 + .5 * d)); m.material.opacity = k; }); }

// ---- tranh treo tường ----
const TRANH = [(x) => { x.fillStyle = '#8FD0C8'; x.fillRect(0, 0, 400, 300); x.fillStyle = '#4E9A62'; x.beginPath(); x.ellipse(200, 270, 230, 60, 0, 0, 7); x.fill(); x.fillStyle = '#F59AC0'; for (const a of [-.9, -.45, 0, .45, .9]) { x.save(); x.translate(200, 235); x.rotate(a); x.beginPath(); x.ellipse(0, -80, 30, 85, 0, 0, 7); x.fill(); x.strokeStyle = '#C94F86'; x.lineWidth = 6; x.stroke(); x.restore(); } },
  (x) => { x.fillStyle = '#F6C860'; x.fillRect(0, 0, 400, 300); x.fillStyle = '#6BB377'; x.fillRect(0, 205, 400, 95); x.fillStyle = '#5A5262'; x.beginPath(); x.ellipse(215, 175, 95, 50, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(110, 145, 42, 36, 0, 0, 7); x.fill(); for (const a of [150, 190, 245, 285]) x.fillRect(a, 200, 20, 60); x.strokeStyle = '#F0E6D0'; x.lineWidth = 14; x.beginPath(); x.arc(110, 95, 48, .25, PI - .25); x.stroke(); },
  (x) => { x.fillStyle = '#233A7A'; x.fillRect(0, 0, 400, 300); x.fillStyle = '#FFE9A8'; x.beginPath(); x.arc(280, 95, 48, 0, 7); x.fill(); x.fillStyle = '#4FA0C8'; x.fillRect(0, 190, 400, 110); x.fillStyle = '#7A4A28'; x.beginPath(); x.moveTo(90, 205); x.lineTo(270, 205); x.quadraticCurveTo(230, 250, 180, 250); x.quadraticCurveTo(120, 250, 90, 205); x.fill(); x.fillStyle = '#F3DDA4'; x.beginPath(); x.moveTo(140, 165); x.lineTo(180, 130); x.lineTo(220, 165); x.fill(); }];
// ---- căn phòng ----
export function phong(S, { cua = 2.35, tia = LUOI, tr = true, ph = true } = {}) {
  const s = stage([1.6, 6, 3.2], 6); if (S) S.scene = s; s.background = new THREE.Color('#1B1F3F'); const [tren, nang] = s.children; tren.intensity = 1.35; tren.color.set('#DCE2FF'); tren.groundColor.set('#8C7FC8'); nang.intensity = 1.85; nang.target.position.set(0, 0, 2.6); nang.position.set(1.8, 6.5, 6.2);
  const D = CUA - SAU, G = (SAU + CUA) / 2;
  const van = (rx, ry) => tex(256, 256, (x) => { x.fillStyle = '#3F4888'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#454F93'; x.fillRect(0, 0, 128, 256); }, rx, ry);
  const san = tex(512, 512, (x) => { x.fillStyle = '#545B99'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#4A508B'; x.fillRect(0, 0, 256, 256); x.fillRect(256, 256, 256, 256); x.strokeStyle = '#6A72B4'; x.lineWidth = 5; x.strokeRect(0, 0, 256, 256); x.strokeRect(256, 256, 256, 256); }, 4, 9);
  const khong = (m) => { m.castShadow = false; return m; };
  khong(mesh(new THREE.PlaneGeometry(LV * 2, D), noInk(toon('#fff', { map: san })), s, [0, 0, G], [-PI / 2, 0, 0]));
  s.tuong = [[1, -LV, PI / 2, tr], [-1, LV, -PI / 2, ph]].map(([q, X, ry, co]) => { const w = group(s, [X, 0, G]); w.visible = co; w.rotation.y = ry; khong(mesh(new THREE.PlaneGeometry(D, CAO), noInk(toon('#fff', { map: van(12, 1) })), w, [0, CAO / 2, 0])); khong(mesh(box(D, .2, .05, .01), toon('#2B3166'), w, [0, .1, .02])); khong(mesh(box(D, .1, .07, .02), toon('#E0B24C'), w, [0, 2.92, .02]));
    [-2.4, .5, 3.3].forEach((z, i) => { const f = group(w, [z * (q > 0 ? -1 : 1) + (q > 0 ? .9 : -.4), 1.72, .03]); khong(mesh(box(1.02, .8, .06, .02), toon('#E0B24C'), f)); khong(mesh(new THREE.PlaneGeometry(.84, .62), phang('#fff', { map: tex(400, 300, TRANH[(i + (q > 0 ? 0 : 1)) % 3]) }), f, [0, 0, .035])); }); return w; });
  khong(mesh(new THREE.PlaneGeometry(LV * 2, CAO), noInk(toon('#fff', { map: van(4, 1) })), s, [0, CAO / 2, SAU])); khong(mesh(box(LV * 2, .1, .07, .02), toon('#E0B24C'), s, [0, 2.92, SAU + .03])); khong(mesh(box(LV * 2, .2, .05, .01), toon('#2B3166'), s, [0, .1, SAU + .02]));
  // viên kim cương
  const kc = s.kc = group(s, [.72, 0, -1.7]); mesh(box(.5, .92, .5, .03), toon('#E9E3F2'), kc, [0, .46, 0]); mesh(box(.58, .07, .58, .02), toon('#E0B24C'), kc, [0, .94, 0]); mesh(cyl(.11, .15, .07), toon('#C9291F'), kc, [0, 1.0, 0]);
  const da = s.da = mesh(new THREE.LatheGeometry([[0, -.17], [.17, .02], [.115, .1], [0, .1]].map((p) => new THREE.Vector2(...p)), 8), toon('#7FE3FF', { flatShading: true }), kc, [0, 1.24, 0]); const hq = mesh(new THREE.ConeGeometry(.5, 2.2, 40, 1, true), phang('#BFE9FF', { transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false }), kc, [0, 2.1, 0]); hq.castShadow = false;
  // tường có cửa cuốn
  const w = s.tCua = group(s, [0, 0, CUA]); w.rotation.y = PI; const R = .85, H = 2.35, vt = noInk(toon('#465093')); for (const q of [1, -1]) khong(mesh(new THREE.PlaneGeometry(LV - R, CAO), vt, w, [q * (R + (LV - R) / 2), CAO / 2, 0])); khong(mesh(new THREE.PlaneGeometry(R * 2, CAO - H), vt, w, [0, (CAO + H) / 2, 0]));
  for (const q of [1, -1]) mesh(box(.12, H, .14, .02), toon('#E0B24C'), w, [q * (R + .04), H / 2, .03]); mesh(box(R * 2 + .3, .22, .26, .04), toon('#8D97A8'), w, [0, H + .1, .06]);
  const ngoai = khong(mesh(new THREE.PlaneGeometry(5, 4), phang('#fff', { map: tex(512, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#8FD8F5'); g.addColorStop(.62, '#FFF1C4'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.fillStyle = '#6BB377'; x.fillRect(0, 330, 512, 190); x.fillStyle = '#F0CF8E'; x.beginPath(); x.moveTo(225, 330); x.lineTo(287, 330); x.lineTo(420, 512); x.lineTo(92, 512); x.fill(); }) }), w, [0, 1.6, -1.6])); const nenN = khong(mesh(new THREE.PlaneGeometry(4, 1.8), phang('#F0CF8E'), w, [0, .002, -.9], [-PI / 2, 0, 0]));
  s.ngoai = [ngoai, nenN];
  const la = tex(64, 256, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#A9B4C4' : '#C3CDDA'; x.fillRect(0, i * 32, 64, 32); x.fillStyle = '#7F8A9B'; x.fillRect(0, i * 32, 64, 5); } }, 1, 1), tam = group(w, [0, 0, .015]); const cv = mesh(new THREE.PlaneGeometry(R * 2, 1), toon('#fff', { map: la }), tam), soc = tex(256, 32, (x) => { x.fillStyle = '#FFD25A'; x.fillRect(0, 0, 256, 32); x.fillStyle = INK; for (let i = -1; i < 9; i++) { x.beginPath(); x.moveTo(i * 32, 32); x.lineTo(i * 32 + 16, 32); x.lineTo(i * 32 + 32, 0); x.lineTo(i * 32 + 16, 0); x.fill(); } }), day_ = mesh(box(R * 2, .11, .07, .015), toon('#fff', { map: soc }), tam);
  s.cua = (h) => { const L = max(.02, H - h); cv.scale.y = L; cv.position.y = h + L / 2; la.repeat.y = L / .8; day_.position.y = h + .03; s.cuaH = h; return s; }; s.cua(cua);
  mesh(box(.92, .36, .06, .02), toon('#1FA35B'), w, [0, 2.76, .07]); const bien = mesh(new THREE.PlaneGeometry(.86, .3), phang('#fff', { map: tex(512, 180, (x) => { x.fillStyle = '#1FA35B'; x.fillRect(0, 0, 512, 180); x.fillStyle = '#fff'; x.font = '900 118px "Segoe UI Black"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LỐI RA', 256, 98); }) }), w, [0, 2.76, .102]); bien.castShadow = false;
  // đèn báo động
  const den = group(w, [1.35, 2.62, .1]); mesh(cyl(.13, .15, .07), toon('#3B4552'), den, [0, -.02, 0]); const bong = mesh(new THREE.SphereGeometry(.11, 28, 18, 0, 6.283, 0, PI / 2), toon('#8E2A2A'), den); const quet = [0, 1].map((i) => { const m = mesh(new THREE.ConeGeometry(.5, 2.4, 28, 1, true), phang('#FF2B3A', { transparent: true, opacity: .3, side: THREE.DoubleSide, depthWrite: false }), den); m.castShadow = false; m.geometry.translate(0, -1.2, 0); return m; });
  s.baoDong = (t, k = 1) => { const n = k * (.55 + .45 * sin(t * 9)); tren.color.set('#DCE2FF').lerp(new THREE.Color('#FF5A5A'), .72 * n); nang.color.set('#fff3dd').lerp(new THREE.Color('#FF8A7A'), .5 * n); bong.material.color.set(k > .1 ? '#FF3B3B' : '#8E2A2A'); quet.forEach((m, i) => { m.visible = k > .02; m.rotation.set(0, 0, 0); m.rotation.order = 'YXZ'; m.rotation.y = t * 5 + i * PI; m.rotation.x = PI / 2; m.material.opacity = .3 * k; }); };
  s.baoDong(0, 0);
  // mắt laser trên tường
  s.ds = doan(tia); const vo = toon('#232743'), dd = s.matDo = phang('#FF2B3A'), qu = phang('#FF2B3A', { transparent: true, opacity: .35, depthWrite: false });
  for (const [a, b] of s.ds) for (const [p, q, W] of [[a, 1, s.tuong[0]], [b, -1, s.tuong[1]]]) { const e = group(s, p); e.visible = W.visible; mesh(box(.09, .15, .15, .025), vo, e, [q * .02, 0, 0]); khong(mesh(cyl(.034, .034, .03, 20), dd, e, [q * .07, 0, 0], [0, 0, PI / 2])); khong(mesh(cyl(.062, .062, .012, 20), qu, e, [q * .075, 0, 0], [0, 0, PI / 2])); }
  s.tia = chumTia(s, s.ds); s.tia.sang({ k: 0 });
  s.nhay = (t) => { da.rotation.y = t * .9; }; s.nhay(0);
  return s;
}
// Đốm laser rọi lên người
export function dom(s) { const g = group(s), a = mesh(ball(.03), phang('#FFD9D2'), g), b = mesh(ball(.062), phang('#FF2B3A', { transparent: true, opacity: .55, depthWrite: false }), g); a.castShadow = b.castShadow = false; return (p, k = 1) => { g.visible = k > .02; g.position.set(...p); g.scale.setScalar(max(.01, k)); }; }

// ---- hũ bột năng, gốc ở đáy ----
export function huBot(day_ = .72, nap = false) {
  const g = new THREE.Group(), h = .2, r = .095; const th = mesh(lathe([[0, .004], [r - .008, .004], [r - .008, h * day_], [0, h * day_ + .012]]), toon('#FFF8EA'), g); th.castShadow = false;
  const k = mesh(lathe([[0, 0], [r, 0], [r + .004, .012], [r + .004, h - .03], [r - .012, h], [r - .012, h + .018]]), noInk(toon('#CFF0FA', { transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide })), g); k.castShadow = k.receiveShadow = false; k.renderOrder = 5;
  mesh(new THREE.TorusGeometry(r - .012, .008, 10, 48), toon('#BFEAF5'), g, [0, h + .018, 0], [PI / 2, 0, 0]);
  const nh = tex(1024, 256, (x) => { x.fillStyle = '#FFD25A'; x.fillRect(0, 0, 1024, 256); x.lineWidth = 16; x.strokeStyle = '#B4261E'; for (const X of [-256, 256, 768]) { x.strokeRect(X + 12, 14, 488, 228); x.fillStyle = '#B4261E'; x.font = '900 68px "Segoe UI Black"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BỘT NĂNG', X + 256, 134); } });
  const n = mesh(cyl(r + .007, r + .007, .105, 48), noInk(toon('#fff')), g, [0, .095, 0]); n.material = [noInk(toon('#fff', { map: nh })), noInk(toon('#FFD25A')), noInk(toon('#FFD25A'))]; n.geometry = new THREE.CylinderGeometry(r + .007, r + .007, .105, 48, 1, true); n.material = n.material[0]; n.renderOrder = 6;
  if (nap) mesh(cyl(r - .002, r - .002, .035), toon('#E23B34'), g, [0, h + .03, 0]); return g;
}
// ---- Bà Tư xách giỏ ở khuỷu tay trái, bưng hũ bột trên bàn tay trái, tay phải bốc rắc ----
const q3 = new THREE.Quaternion(), q4 = new THREE.Quaternion();
const treo = (b, g, p, r) => { b.g.getWorldQuaternion(q3); q4.setFromEuler(new THREE.Euler(...r)); g.quaternion.copy(q3.multiply(q4)); const u = V(0, .415, 0).applyQuaternion(g.quaternion); g.position.set(p[0] - u.x, p[1] - u.y, p[2] - u.z); };
export const xach = (b, k = 'L', r = [0, PI / 2, 0]) => treo(b, b.gio, banTay(b, k), r);
export const xachKhuyu = (b, r = [0, PI / 2, 0]) => { b.g.updateMatrixWorld(true); treo(b, b.gio, b.elbowL.localToWorld(V(.02, -.045, 0)).toArray(), r); };
export function baLaser(s, { hu = true, gio: co = true } = {}) { const b = baTu({ hat: true }); s.add(b.g); if (co) { b.gio = gio(true); s.add(b.gio); } if (hu) { b.hu = huBot(); s.add(b.hu); } return b; }
export const bung = (b) => { const p = banTay(b, 'L'); b.hu.position.set(p[0], p[1] + .045, p[2]); b.g.getWorldQuaternion(q3); b.hu.quaternion.copy(q3); };
// Đứng bưng hũ: tay trái cố định, tay phải tới điểm R (toạ độ người)
export const dungBung = (b, R = [-.16, .86, .34], L = [.24, .68, .3]) => { tay(b, 'L', o(b, ...L), -.25); tay(b, 'R', o(b, ...R), .1); if (b.gio) xachKhuyu(b); if (b.hu) bung(b); };

// ---- kính điệp viên trên trán anh Phượt ----
export function diepVien() { const a = phuot(), g = a.kinh = group(a.head, [0, .09, .19]); mesh(box(.27, .1, .07, .03), toon('#2B2F4A'), g); for (const q of [1, -1]) { mesh(cyl(.05, .056, .1, 28), toon('#2B2F4A'), g, [q * .07, .0, .055], [PI / 2, 0, 0]); const m = mesh(cyl(.041, .041, .012, 28), phang('#5CFF8F'), g, [q * .07, 0, .108], [PI / 2, 0, 0]); m.castShadow = false; } mesh(cyl(.008, .008, .16, 10), toon('#8D97A8'), g, [.125, .1, 0]); mesh(ball(.018), toon('#E23B34'), g, [.125, .185, 0]); for (const q of [1, -1]) mesh(box(.02, .05, .2, .008), toon('#2B2F4A'), a.head, [q * .197, .09, .08]); return a; }
// Đi: s là quãng đường đã đi, bàn chân đặt đất không trượt. nga: chúi người, ha: khuỵu gối
export function di(J, s, { a = .14, ha = .02, nga = 0, cao = .06, rong = .085, lac = .03 } = {}) { const L = -J.kneeL.position.y - J.footL.position.y, ph = s / (4 * a); J.hips.position.set(0, L + .09 - ha + .012 * abs(sin(ph * 2 * PI)), -.25 * nga * .3); J.torso.rotation.set(.07 + nga, lac * sin(ph * 2 * PI), 0); for (const [k, q, f0] of [['L', 1, 0], ['R', -1, .5]]) { const f = ((ph + f0) % 1 + 1) % 1, u = (f - .5) * 2; chan(J, k, o(J, q * rong, f < .5 ? .09 : .09 + cao * sin(PI * u), f < .5 ? a - 4 * a * f : -a + 2 * a * em(u)), 0, f < .5 ? 0 : .35 * sin(2 * PI * u)); } }
// Phượt đứng một chân, hai tay dang, cứng ngắc
export const motChan = (a, t = 0, k = 1) => { dung(a); a.torso.rotation.set(-.05, 0, .1 + .015 * k * sin(t * 13)); chan(a, 'R', o(a, -.05, .09, 0)); a.pose({ legL: [-1.35, 0, .25], kneeL: [1.75, 0, 0], footL: [.3, 0, 0], armL: [0, 0, 1.75 + .03 * k * sin(t * 15)], elbowL: [0, 0, 1.0], armR: [0, 0, -1.55 - .03 * k * sin(t * 14)], elbowR: [0, 0, 1.0] }); };

// ---- tô chè ----
export function toche() { const g = new THREE.Group(); mesh(lathe([[0, 0], [.16, 0], [.17, .03], [.3, .13], [.36, .25], [.345, .25], [.29, .14], [0, .13]]), toon('#FFFDF5'), g); mesh(new THREE.TorusGeometry(.353, .014, 8, 60), toon('#2E9BD6'), g, [0, .25, 0], [PI / 2, 0, 0]); mesh(cyl(.33, .3, .02, 48), toon('#D9F0C8'), g, [0, .222, 0]); const xoan = tex(256, 256, (x) => { x.clearRect(0, 0, 256, 256); x.strokeStyle = '#fff'; x.lineWidth = 20; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i < 60; i++) { const a = i * .22, r = 12 + i * 1.6; x.lineTo(128 + r * cos(a), 128 + r * sin(a)); } x.stroke(); }); const m = mesh(new THREE.CircleGeometry(.27, 40), phang('#fff', { map: xoan, transparent: true }), g, [0, .2335, 0], [-PI / 2, 0, 0]); m.castShadow = false; const rn = ngau(9); for (let i = 0; i < 8; i++) { const a = i * 2.4, r = .06 + .025 * i; mesh(ball(.026), toon(i % 2 ? '#8E2A2A' : '#F2C14E'), g, [r * sin(a), .232, r * cos(a)], [0, rn() * 3, 0], [1.3, .7, .9]); } return g; }

// ---- con mắt to để giải thích: nhìn về -x ----
export function mat(s, p, r = .6) { const g = group(s, p), da = toon('#F0B98D'); mesh(ball(r), toon('#fff'), g); mesh(ball(r * .56), toon('#7A4A28'), g, [-r * .56, 0, 0], [0, 0, 0], [.86, 1, 1]); mesh(ball(r * .3), toon(INK), g, [-r * .86, 0, 0], [0, 0, 0], [.7, 1, 1]); const dm = mesh(ball(r * .1), phang('#fff'), g, [-r * 1.02, r * .16, r * .14]); dm.castShadow = false; const mi = (q) => { const m = group(g); mesh(new THREE.SphereGeometry(r * 1.07, 40, 24, 0, 6.283, 0, 1.12), da, m); m.q = q; for (let i = -2; i <= 2; i++) mesh(cyl(.014, .008, r * .36, 8), toon(INK), m, [-r * 1.02, r * .52, i * r * .24], [i * .22, 0, 1.0]); return m; }; const a = mi(1), b = mi(-1); g.mo = (k) => { a.rotation.z = -.35 + .75 * (1 - k); b.rotation.set(0, 0, 0); b.scale.y = -1; b.rotation.z = .3 - .6 * (1 - k); }; g.mo(1); return g; }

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
