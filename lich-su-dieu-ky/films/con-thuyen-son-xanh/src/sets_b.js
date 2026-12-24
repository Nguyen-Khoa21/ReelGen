// The paper stage where the idea is explained: a painted panel that moves, hanging signs, question marks, a red cross.
import { THREE, canvas, tex, box, cyl, plane, lit, std, mesh, flat, plankTexture, furrowTex, D, C, INK, RED, GOLD, sign } from './setkit.js';
import { askT } from './sea_props.js';
import { MODES, STAGE_SIGNS } from './stage_draw.js';
const { poly, dot } = D, TAU = Math.PI * 2;
const live = (w, h, W, H, draw) => { const [c, g] = canvas(W, H); g.lineJoin = g.lineCap = 'round'; const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, alphaTest: 0.4, color: 0xdedede })); m.userData.draw = (...a) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); draw(g, W, H, ...a); t.needsUpdate = true; }; return m; };
function buildStage(scene) {
  const g = new THREE.Group(); scene.add(g);
  const bd = D.cv(1400, 1800, (q, w, h) => { q.fillStyle = '#F6D58A'; q.fillRect(0, 0, w, h); q.fillStyle = '#F0B95E'; for (let i = 0; i < 20; i += 2) { const a = i / 20 * TAU; q.beginPath(); q.moveTo(700, 1000); q.lineTo(700 + Math.cos(a) * 2200, 1000 + Math.sin(a) * 2200); q.lineTo(700 + Math.cos(a + 0.314) * 2200, 1000 + Math.sin(a + 0.314) * 2200); q.fill(); }
    const hill = (x, y, s, c) => { poly(q, [[x - 190 * s, 1500], [x - 150 * s, y + 90, x - 60 * s, y + 20], [x, y - 40, x + 60 * s, y + 30], [x + 160 * s, y + 130, x + 190 * s, 1500]], c, 12); }; for (const [x, y, s, c] of [[130, 1040, 1.1, '#8FC0A0'], [420, 1130, 0.9, '#6FA98C'], [980, 1110, 1, '#8FC0A0'], [1280, 1000, 1.2, '#6FA98C']]) hill(x, y, s, c);
    const cl = (x, y, s) => { for (const k of [1, 0]) for (const [dx, dy, r] of [[-120, 20, 70], [-40, -30, 90], [60, -20, 80], [140, 24, 60]]) dot(q, x + dx * s, y + dy * s, r * s - (k ? 0 : 6), '#FFF3D4', k ? 12 : 0); q.fillStyle = '#FFF3D4'; q.fillRect(x - 170 * s, y + 20 * s, 340 * s, 60 * s); }; cl(270, 520, 1); cl(1130, 640, 1.1); cl(1060, 270, 0.8); cl(330, 220, 0.7);
    for (const [y, c] of [[1330, '#4FA8B0'], [1430, '#3E8E9C'], [1540, '#2F7486']]) { q.fillStyle = c; q.beginPath(); q.moveTo(0, h); q.lineTo(0, y); for (let x = 0; x < w; x += 140) { q.quadraticCurveTo(x + 40, y - 90, x + 90, y - 10); q.quadraticCurveTo(x + 116, y + 26, x + 140, y); } q.lineTo(w, h); q.closePath(); q.fill(); q.lineWidth = 11; q.stroke(); } });
  g.add(plane(14, 18, lit(bd, 0.3), 0, 4.4, -5), flat(40, 16, plankTexture('#C98A4E', 6), 0, 0, 1));
  { const cu = std({ map: furrowTex('#C8322E', '#8E1F22', 4, [1, 1], 7), side: THREE.DoubleSide }); cu.map.rotation = Math.PI / 2; cu.map.center.set(0.5, 0.5); for (const s of [-1, 1]) { const c = plane(2.6, 14, cu, s * 4.1, 6, -1.6); c.rotation.y = -s * 0.25; g.add(c, box(2.4, 0.2, 0.16, C(GOLD), s * 4.0, 2.3, -1.45, 0.03)); } g.add(D.swag(9.4, 1.7, 0, 7.4, -1.3, 2)); g.add(box(9, 0.2, 0.24, C(RED), 0, 0.02, 2.3, 0.03)); for (let i = 0; i < 13; i++) { const L = mesh(new THREE.SphereGeometry(0.13, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.45, 0.9) })); L.position.set(-3.6 + i * 0.6, 0.12, 2.2); g.add(L); } }
  const asks = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1), new THREE.MeshBasicMaterial({ map: askT(), alphaTest: 0.4 })); g.add(m); return m; });
  const x = new THREE.Group(); g.add(x); for (const s of [-1, 1]) { const o = box(3.3, 0.46, 0.05, C(INK), 0, 0, 0.0, 0.02), b = box(3.16, 0.32, 0.07, C('#E0262E', { emissive: '#7A1014' }), 0, 0, 0.02, 0.02); o.rotation.z = b.rotation.z = s * 0.8; x.add(o, b); }
  const S = (lines, w, h, o) => { const G = new THREE.Group(); g.add(G); sign(G, lines, w, h, 0, 0, 0, o); for (const s of [-1, 1]) G.add(cyl(0.025, 0.025, 6, C('#7A4526'), s * w * 0.4, 3 + h * 0.4, -0.05, 6)); return G; };
  const pod = new THREE.Group(); g.add(pod); pod.add(box(1.3, 1, 0.9, C('#B8322C'), 0, -0.5, 0, 0.04), box(1.42, 0.12, 1.0, C(GOLD), 0, -0.05, 0, 0.03), box(1.42, 0.12, 1.0, C(GOLD), 0, -0.93, 0, 0.03));
  const lans = [-2.7, 2.7].map((X) => { const l = D.lantern(X, 7.0, -1.0, 1.4); g.add(l); return l; });
  const signs = {}; for (const [k, lines, w, h, o] of STAGE_SIGNS) signs[k] = S(lines, w, h, o);
  const panel = live(3.75, 3.75, 1280, 1280, (q, W, H, mode, ...a) => { q.save(); q.beginPath(); q.roundRect(14, 14, W - 28, H - 28, 58); q.clip(); MODES[mode](q, W, H, ...a); q.restore(); q.strokeStyle = INK; q.lineWidth = 26; q.beginPath(); q.roundRect(16, 16, W - 32, H - 32, 58); q.stroke(); }); g.add(panel);
  // o = { ask: [[x, y, z, s, rz]], x: [x, y, z, s], signs: { key: [x, y, z, s] }, panel: [mode, ...args], at: [x, y, z, s] }
  return { g, podium(X, Y, z) { pod.visible = true; pod.position.set(X, Y, z); }, tick(t) { lans.forEach((l) => { l.rotation.z = 0.07 * Math.sin(t * 1.9 + l.position.x); }); }, set(o = {}) { pod.visible = false;
    asks.forEach((m, i) => { const a = (o.ask || [])[i]; m.visible = !!a && a[3] > 0.01; if (m.visible) { m.position.set(a[0], a[1], a[2]); m.scale.setScalar(a[3]); m.rotation.z = a[4] || 0; } });
    x.visible = !!o.x && o.x[3] > 0.01; if (x.visible) { x.position.set(...o.x.slice(0, 3)); x.scale.setScalar(o.x[3]); }
    for (const k in signs) { const a = (o.signs || {})[k]; signs[k].visible = !!a; if (a) { signs[k].position.set(a[0], a[1], a[2]); signs[k].scale.setScalar(a[3] || 1); } }
    panel.visible = !!o.panel; if (o.panel) { const a = o.at || [0, 3.7, -0.4, 1]; panel.position.set(a[0], a[1], a[2]); panel.scale.setScalar(a[3] || 1); panel.userData.draw(...o.panel); } } };
}
export const builders = { stage: buildStage };
