// "Short Stories" channel art: profile picture and banner, built from the Ink Stickmen cast and sets of the film "Why He Made the Senate Wait" (world.js and puppets.js here are its own copies, never changed).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildWorld, SEN_X, SEN_Y, SEN_Z } from './world.js';
import { makePuppet, makeHorse, animatePuppet, billboard, setTint, part, canvas2d, toTexture, INK } from './puppets.js';

const RED = '#C9252D', GOLD = '#E0A93A', NAVY = '#26407E', PAGE = '#FBF3DC';
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.05, 1200);
scene.fog = new THREE.Fog('#CFE3FF', 60, 420);
const sun = new THREE.DirectionalLight('#FFF4E0', 3.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; sun.shadow.camera.near = 1; sun.shadow.camera.far = 220;
const hemi = new THREE.HemisphereLight('#BFD9FF', '#C98B5A', 0.9); scene.add(sun, sun.target, hemi);
const world = buildWorld(scene);

// ---------- cast ----------
const host = makePuppet({ kind: 'navy', hat: 'tophat', seed: 9 });                         // the storyteller: the channel's mascot
const ben = makePuppet({ kind: 'bennett', hat: 'hair', seed: 3 }), farmer = makePuppet({ kind: 'farmer', hat: 'straw', seed: 21 });
const red = makePuppet({ kind: 'farmerRed', hat: 'straw', mustache: true, seed: 22 }), sailor = makePuppet({ kind: 'sailor', hat: 'sailorcap', seed: 25 });
const plum = makePuppet({ kind: 'plum', hat: 'fedoraBrown', seed: 13 }), horse = makeHorse();
// hearing room, for the cover of "Why He Made the Senate Wait"
const senators = [makePuppet({ kind: 'navy', hat: 'fedoraNavy', seed: 11 }), makePuppet({ kind: 'grey', hat: 'fedoraGrey', mustache: true, seed: 12 }), makePuppet({ kind: 'chairman', hat: 'tophat', mustache: true, seed: 9 }),
  makePuppet({ kind: 'plum', hat: 'fedoraBrown', seed: 13 }), makePuppet({ kind: 'navy', hat: 'bald', mustache: true, seed: 14 })];
const cast = [host, ben, farmer, red, sailor, plum, ...senators]; cast.forEach((P) => scene.add(P.root)); scene.add(horse.root);
const clump = ben.holdProp('clump', 0, { w: 0.3, h: 0.6, y: -0.08 }), watch = ben.holdProp('watch', 1, { w: 0.3, h: 0.6, y: -0.15 });

// red storybook, open, seen from the cover side (held by the storyteller)
function coverTexture() {
  const [c, g] = canvas2d(1400, 760), cx = 700; g.strokeStyle = INK; g.lineWidth = 26;
  const half = (s, inset, y0, y1, dip) => { g.beginPath(); g.moveTo(cx, y0 + dip); g.lineTo(cx + s * (650 - inset), y0); g.lineTo(cx + s * (650 - inset), y1); g.lineTo(cx, y1 + dip); g.closePath(); };
  for (const s of [-1, 1]) { half(s, 34, 30, 400, 44); g.fillStyle = PAGE; g.fill(); g.stroke(); }              // page block peeping over the cover
  for (const s of [-1, 1]) { half(s, 0, 84, 676, 44); g.fillStyle = RED; g.fill(); g.stroke();
    g.save(); g.lineWidth = 15; g.strokeStyle = GOLD; g.beginPath(); g.moveTo(cx + s * 88, 162); g.lineTo(cx + s * 592, 128); g.lineTo(cx + s * 592, 632); g.lineTo(cx + s * 88, 668); g.closePath(); g.stroke(); g.restore(); }
  g.fillStyle = '#9E1B23'; g.beginPath(); g.roundRect(cx - 38, 118, 76, 612, 22); g.fill(); g.lineWidth = 22; g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, R = i % 2 ? 66 : 150; g.lineTo(cx + s * 342 + Math.cos(a) * R, 408 + Math.sin(a) * R); } g.closePath(); g.fillStyle = '#F2C230'; g.fill(); g.lineWidth = 16; g.stroke(); }
  return toTexture(c);
}
const book = part(coverTexture(), 0.92, 0.5, 0.02); book.position.set(0, 0.79, 0.03); host.puppet.add(book);

// giant open storybook: the banner's sign
function pageTexture(word, col, sub, side) {
  const W = 1536, H = 1024, [c, g] = canvas2d(W, H); g.fillStyle = PAGE; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(side < 0 ? W : 0, 0, side < 0 ? W - 330 : 330, 0); gr.addColorStop(0, 'rgba(122,72,30,0.55)'); gr.addColorStop(1, 'rgba(122,72,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = GOLD; g.lineWidth = 14; g.strokeRect(52, 52, W - 104, H - 104);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const tall = word === 'STORIES' ? 1.17 : 1; let s = 330; g.font = `900 ${s}px "Arial Black"`; s = Math.min(s, Math.floor(s * (W - 200) / g.measureText(word).width)); g.font = `900 ${s}px "Arial Black"`;
  g.lineWidth = 40; g.strokeStyle = INK; g.save(); g.translate(W / 2, 430); g.scale(1, tall); g.strokeText(word, 0, 0); g.fillStyle = col; g.fillText(word, 0, 0); g.restore();
  g.fillStyle = '#4A2A18'; g.font = '900 122px "Arial Black"'; g.fillText(sub, W / 2, 770, W - 200);
  return toTexture(c);
}
const big = new THREE.Group(); scene.add(big);
const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o }), PW = 2.2, PH = 1.5;
for (const [side, word, col, sub] of [[-1, 'SHORT', NAVY, 'TALL TALES'], [1, 'STORIES', RED, 'ABOUT A MINUTE EACH']]) {
  const half = new THREE.Group(); half.rotation.y = -side * 0.16; big.add(half);
  const add = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.02), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; half.add(m); return m; };
  add(PW + 0.08, PH + 0.14, 0.06, std({ color: RED }), side * (PW / 2 + 0.03), PH / 2 + 0.07, -0.13);
  for (let i = 0; i < 5; i++) add(PW - i * 0.012, PH, 0.022, std({ color: i % 2 ? '#E9DDBB' : PAGE }), side * PW / 2, PH / 2 + 0.07, -0.085 + i * 0.022);
  const map = pageTexture(word, col, sub, side), p = new THREE.Mesh(new THREE.PlaneGeometry(PW - 0.05, PH), std({ map, emissive: '#FFFFFF', emissiveMap: map, emissiveIntensity: 0.12 }));
  p.position.set(side * (PW / 2 - 0.01), PH / 2 + 0.07, 0.018); p.receiveShadow = true; half.add(p);
}

// tidier field for stills: no house, no ground-tile seam mid-frame, extra foreground tufts for the TV crop
const F = world.field, FG = F.g;
FG.children.forEach((o) => { if (o.isGroup && Math.abs(o.position.x - 162.5) < 0.1) o.visible = false; });
FG.children[0].position.x += 5;
FG.traverse((o) => { if (o.isInstancedMesh && o.material.map) { const t = o.material.map; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; } });   // no stray lines over the blades
const tuft = FG.children.find((o) => o.isInstancedMesh && o.count === 1820);
for (const [dx, z] of [[1.7, 2.4], [-2.3, 4.3]]) { const m = new THREE.InstancedMesh(tuft.geometry, tuft.material, 420), M = new THREE.Matrix4(); for (let i = 0; i < 420; i++) { tuft.getMatrixAt(1400 + i, M); m.setMatrixAt(i, M); } m.position.set(dx, 0, z); m.frustumCulled = false; m.receiveShadow = true; FG.add(m); }

// flat gold sunburst behind the profile picture: stays readable at 48 px
const burst = (() => { const [c, g] = canvas2d(1600, 1600), C = 800, N = 18; g.fillStyle = '#F6B62E'; g.fillRect(0, 0, 1600, 1600); g.fillStyle = '#FFD25A';
  for (let i = 0; i < N; i++) { const a = (i + 0.25) / N * Math.PI * 2; g.beginPath(); g.moveTo(C, C - 150); g.arc(C, C - 150, 1700, a, a + Math.PI / N); g.closePath(); g.fill(); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: toTexture(c), fog: false })); scene.add(m); return m; })();

// ---------- shared look ("day" preset of the film, no grain) ----------
const Grade = { uniforms: { tDiffuse: { value: null }, asp: { value: 1 }, vig: { value: 0.2 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float asp, vig; varying vec2 vUv; void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; float l = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(l), c, 1.14);
    c += vec3(.042,.042,.216) * .12 * (1. - clamp(c, 0., 1.)); float r = length((vUv - .5) * vec2(min(asp, 1.3), 1.)) * 1.5; c *= 1. - vig * smoothstep(.45, 1.15, r); gl_FragColor = vec4(max(c, 0.), 1.); }` };
function shoot(W, H, type, bloom = 0.2) {
  renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
  const comp = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 8 })); comp.setPixelRatio(1); comp.setSize(W, H);
  comp.addPass(new RenderPass(scene, camera)); comp.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), bloom, 0.6, 0.88)); const gp = new ShaderPass(Grade); gp.uniforms.asp.value = W / H; comp.addPass(gp); comp.addPass(new OutputPass());
  comp.render(); return renderer.domElement.toDataURL(type || 'image/png');
}
const DIR = new THREE.Vector3(0.45, 0.82, 0.55).normalize();
function light(x, y, z, R) { sun.target.position.set(x, y, z); sun.position.copy(sun.target.position).addScaledVector(DIR, 90); const c = sun.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.updateProjectionMatrix(); }
function reset() { cast.forEach((P) => { P.root.visible = false; P.pose = {}; }); horse.root.visible = big.visible = book.visible = clump.visible = watch.visible = burst.visible = false; world.storm.set(0, 0); world.rain.set(0, 0); world.dust.set({}, 0); world.wind(1.3, 0.12);
  cast.forEach((P) => setTint(P, '#FFFFFF', 0.92)); setTint(horse, '#FFFFFF', 0.9); }
const put = (P, x, y, z, s, pose) => { P.root.visible = true; P.root.position.set(x, y, z); P.root.scale.setScalar(s); P.pose = pose; };
function finish(sunAt, sunS, rays, cloudX) { cast.forEach((P) => { if (P.root.visible) { animatePuppet(P, 0.4); billboard(P, camera); } });
  const g = world.sun.group; g.position.set(...sunAt); g.scale.setScalar(sunS); g.lookAt(camera.position); world.sun.rays.scale.setScalar(rays); world.sun.rays.rotation.z = 0.12;
  world.sky.position.copy(camera.position); world.clouds.set(1, '#FFFFFF', 0); world.clouds.g.position.x = cloudX; }

window.art = {
  avatar() {
    reset(); world.show('field'); const x = F.mx; book.visible = burst.visible = true;
    put(host, x, 0, 2.2, 1, { expr: 'smug', armL: 48, elbowL: -62, armR: 48, elbowR: -62, tilt: -3 });
    camera.fov = 22; camera.position.set(x, 1.12, 5.62); camera.lookAt(x, 1.2, 2.2); light(x, 1, 1, 6);
    finish([x - 400, 200, -300], 10, 1, x + 1000); burst.position.set(x, 1.24, 1.2); burst.scale.setScalar(2.4); burst.quaternion.copy(camera.quaternion);
    return shoot(1600, 1600);
  },
  banner() {
    reset(); world.show('field'); const x = world.field.mx; big.visible = clump.visible = true; big.position.set(x, 0, 0);
    put(host, x - 2.58, 0, 0.35, 0.98, { expr: 'smug', armR: 98, elbowR: 14, armL: 26, elbowL: 70, tilt: -4 });
    put(farmer, x + 2.58, 0, 0.35, 0.98, { expr: 'happy', armL: 98, elbowL: 14, armR: 24, elbowR: 60, tilt: 4 });
    put(ben, x - 3.75, 0, 0.1, 1, { expr: 'content', armL: 40, elbowL: 88, armR: 14 }); clump.rotation.z = THREE.MathUtils.degToRad(128);
    put(red, x - 4.6, 0, 0.3, 1, { laugh: true, expr: 'laugh', armR: 28, elbowR: 95, armL: 20 });
    put(sailor, x + 3.6, 0, 0.1, 1, { expr: 'awe', armR: 130, elbowR: 15, armL: 14, tilt: 3 });
    put(plum, x + 4.5, 0, 0.3, 1, { expr: 'smug', armL: 28, elbowL: 90, armR: 14, tilt: -3 });
    camera.fov = 30; camera.position.set(x, 1.25, 11.2); camera.lookAt(x, 0.9, 0); light(x, 1, 0, 9);
    finish([x - 95, 92, -300], 26, 6, x); return shoot(2560, 1440);
  },
  senateCover() {   // 9:16 cover: the dust is climbing the window, the senators are fed up, Bennett checks his watch
    reset(); world.show('room'); const R = world.room; R.setWindow(0.5, 3.1, 0); R.setClock(4); R.setStack(0); R.lectern.visible = R.stack.visible = R.plate.visible = false;
    senators.forEach((P, i) => put(P, SEN_X[i], SEN_Y, SEN_Z, 1, { expr: 'stern', armL: 20, elbowL: 40, armR: 20, elbowR: 40, tilt: [5, -4, 0, 4, -5][i] }));
    put(ben, -0.36, 0.42, 2.6, 1.06, { expr: 'smug', armR: 66, elbowR: 80, armL: 14, tilt: -4 });
    const a = THREE.MathUtils.degToRad(66 + 80); watch.visible = true; watch.rotation.z = -a; watch.position.set(-0.288 * Math.sin(a), -0.288 * Math.cos(a), 0.006);   // hangs straight down from the hand by its chain
    if (!watch.userData.crown) {   // stem that joins the chain to the case
      const bit = (w, h, col, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col })); m.position.set(0, 0.084, z); watch.add(m); };
      bit(0.036, 0.046, INK, 0.002); bit(0.018, 0.046, '#E0A93A', 0.003); watch.userData.crown = true; }
    const nameplates = []; scene.traverse((o) => { const q = o.geometry?.parameters; if (q && q.width === 0.5 && q.height === 0.125) nameplates.push(o); }); nameplates.forEach((o) => { o.visible = false; });
    sun.color.set('#FFF1DA'); sun.intensity = 2.7; hemi.color.set('#D6E4FF'); hemi.intensity = 1.05;
    camera.fov = 52; camera.position.set(-0.12, 1.5, 6.1); camera.lookAt(-0.02, 3.165, -0.2);
    const keep = DIR.clone(); DIR.set(-0.32, 0.62, 0.72).normalize(); light(0, 2, 0, 7); DIR.copy(keep);
    finish([80, 92, -300], 1, 1, 0);
    const W = 2160, H = 3840; shoot(W, H, 'image/png', 0.05); const [c, g] = canvas2d(W, H); g.drawImage(renderer.domElement, 0, 0, W, H);
    const sh = g.createLinearGradient(0, 0, 0, H * 0.42); sh.addColorStop(0, 'rgba(10,30,40,0.55)'); sh.addColorStop(1, 'rgba(10,30,40,0)'); g.fillStyle = sh; g.fillRect(0, 0, W, H * 0.42);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    for (const [txt, size, y, col] of [['WAIT', 500, 925, '#FFFFFF'], ['FOR IT...', 328, 1232, '#FFD25A']]) {
      g.save(); g.translate(W / 2, y); g.rotate(-0.035); g.font = `900 ${size}px "Arial Black"`; g.strokeStyle = g.fillStyle = INK; g.lineWidth = 76; g.strokeText(txt, 0, 26); g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); }
    sun.color.set('#FFF4E0'); sun.intensity = 3.2; hemi.color.set('#BFD9FF'); hemi.intensity = 0.9; nameplates.forEach((o) => { o.visible = true; }); return c.toDataURL('image/png');
  },
};
window.ready = true;
