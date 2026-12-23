// Sky, sun, clouds, airborne dust/stink, and the registry of sets. Set geometry lives in sets_*.js.
import { THREE, rng, canvas, tex } from './kit.js';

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
function buildClouds(scene) { const g = new THREE.Group(); scene.add(g); const mats = []; [[-90, 74, -300, 90], [70, 118, -320, 120], [10, 52, -340, 70], [150, 62, -300, 90], [-170, 128, -310, 120], [-30, 165, -300, 100]].forEach(([x, y, z, s], i) => { const [c, q] = canvas(512, 256), r = rng(33 + i); for (const [col, dy] of [['#BFD6F4', 14], ['#FFFFFF', 0]]) { q.fillStyle = col; const rr = rng(33 + i); for (let k = 0; k < 9; k++) { const R = 32 + rr() * 34 * Math.sin((k + 1) / 10 * Math.PI) + 12; q.beginPath(); q.arc(70 + k * 46, 168 - R * 0.55 + dy, R, 0, 7); q.fill(); } q.fillRect(70, 150 + dy, 370, 40); } const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s / 2), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, fog: false })); m.position.set(x, y, z); g.add(m); mats.push(m.material); });
  return { g, set(op, color, t) { g.visible = op > 0.01; g.position.x = t * 0.8; mats.forEach((m) => { m.opacity = op; m.color.set(color); }); } }; }

// builders: { name: (scene) => ({ g, ... }) }
export function buildWorld(scene, builders) {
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
  W.clouds = buildClouds(scene); W.dust = buildDust(scene); W.dust2 = buildDust(scene);
  const sets = Object.keys(builders); sets.forEach((s) => { W[s] = builders[s](scene); W[s].g.visible = false; });
  W.show = (name) => sets.forEach((s) => { W[s].g.visible = s === name; });
  return W;
}
