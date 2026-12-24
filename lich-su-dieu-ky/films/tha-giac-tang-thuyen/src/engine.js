// Renderer, presets, camera helpers, grade and the shot scheduler. Film-specific things live in main.js.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld } from './world.js';
import { animatePuppet, billboard, setTint } from './puppets.js';

export const W = 1080, H = 1920, FPS = 30;
export const d2r = THREE.MathUtils.degToRad, clamp01 = (x) => Math.min(1, Math.max(0, x));
export const lerp = THREE.MathUtils.lerp, ease = (x) => 1 - (1 - clamp01(x)) ** 3, easeIO = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };

// ---------- renderer ----------
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 1200);
scene.fog = new THREE.Fog('#CFE3FF', 60, 420);

const sun = new THREE.DirectionalLight('#FFF4E0', 3.2);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; sun.shadow.camera.near = 1; sun.shadow.camera.far = 220;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#BFD9FF', '#C98B5A', 0.9); scene.add(hemi);
export const SUN_DIR = new THREE.Vector3(0.45, 0.82, 0.36).normalize();

export let world;
export const words = await (await fetch('./words.json')).json();
export const FRAMES = (await (await fetch('./timing.json')).json()).frames;   // set by build_vo.py from the narration length
export const ws = (i) => words[i].start, we = (i) => words[i].end;
export const film = { cast: [], props: [], shots: [], onTint: null };

// ---------- presets (§4.1), always lerped ----------
export const PRESETS = {
  day:     { skyTop: '#2F6FE0', skyBot: '#BFE0FF', sun: '#FFF4E0', sunI: 3.2, hs: '#BFD9FF', hg: '#C98B5A', hI: 0.9, fog: '#CFE3FF', fogN: 60, fogF: 420, bloom: 0.22, tint: '#FFFFFF', gain: 0.86, lift: '#3A3A80', vig: 0.22, cloud: '#FFFFFF', cOp: 1, disc: '#FFF6D8', discK: 4, rays: 1 },
  stink:   { skyTop: '#86A63C', skyBot: '#F0EFA6', sun: '#F6F0A6', sunI: 2.9, hs: '#DDEBAE', hg: '#7C8440', hI: 1.0, fog: '#D0DA86', fogN: 24, fogF: 260, bloom: 0.18, tint: '#F3F4CC', gain: 0.86, lift: '#34481F', vig: 0.3, cloud: '#CBD67C', cOp: 0.6, disc: '#F8F3A0', discK: 2.2, rays: 0.7 },
  room:    { skyTop: '#2F6FE0', skyBot: '#BFE0FF', sun: '#FFF1DA', sunI: 2.7, hs: '#D6E4FF', hg: '#C98B5A', hI: 1.05, fog: '#CFE3FF', fogN: 60, fogF: 420, bloom: 0.16, tint: '#FFFFFF', gain: 0.86, lift: '#3A3A80', vig: 0.24, cloud: '#FFFFFF', cOp: 0, disc: '#FFF6D8', discK: 4, rays: 0 },
  sickroom:{ skyTop: '#7F8F2E', skyBot: '#E6DC86', sun: '#F3E79A', sunI: 2.5, hs: '#E2E7A8', hg: '#A98A4A', hI: 1.0, fog: '#CFC96E', fogN: 40, fogF: 300, bloom: 0.18, tint: '#F6F2C4', gain: 0.86, lift: '#3E4A1A', vig: 0.3, cloud: '#C9C46A', cOp: 0, disc: '#FFE88A', discK: 2, rays: 0 },
  tunnel:  { skyTop: '#1A2036', skyBot: '#3A3350', sun: '#FFDCA0', sunI: 2.3, hs: '#FFD9A0', hg: '#6A4A6A', hI: 0.85, fog: '#3A2A3C', fogN: 14, fogF: 70, bloom: 0.26, tint: '#FFF0D6', gain: 0.86, lift: '#3A2A60', vig: 0.34, cloud: '#FFFFFF', cOp: 0, disc: '#FFF6D8', discK: 0, rays: 0 },
  diagram: { skyTop: '#F0DDB0', skyBot: '#F7EACB', sun: '#FFF6E6', sunI: 2.6, hs: '#FFFFFF', hg: '#E8D2A4', hI: 1.2, fog: '#F3E2B8', fogN: 80, fogF: 420, bloom: 0.1, tint: '#FFFFFF', gain: 0.88, lift: '#3A3A60', vig: 0.2, cloud: '#FFFFFF', cOp: 0, disc: '#FFF6D8', discK: 0, rays: 0 },
  gloom:   { skyTop: '#3D4A5E', skyBot: '#A9B08A', sun: '#D8D6A8', sunI: 2.5, hs: '#A8B8B0', hg: '#5E5A48', hI: 1.15, fog: '#7F886E', fogN: 10, fogF: 90, bloom: 0.16, tint: '#E4E2D2', gain: 0.9, lift: '#2A3A3A', vig: 0.34, cloud: '#6E7664', cOp: 0.8, disc: '#D8D6A8', discK: 0, rays: 0 },
};
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (a, b, k, out) => out.set(a).lerp(_c2.set(b), k);
let bloomStrength = 0.22, liftCol = new THREE.Color(), vig = 0.22, rays = 1, cloudOp = 1, cloudCol = new THREE.Color();
export function applyPreset(k, from = 'day', to = 'stink') {
  k = clamp01(k); const a = PRESETS[from], b = PRESETS[to], n = (key) => lerp(a[key], b[key], k);
  mixC(a.skyTop, b.skyTop, k, world.skyMat.uniforms.top.value); mixC(a.skyBot, b.skyBot, k, world.skyMat.uniforms.bot.value);
  mixC(a.sun, b.sun, k, sun.color); sun.intensity = n('sunI');
  mixC(a.hs, b.hs, k, hemi.color); mixC(a.hg, b.hg, k, hemi.groundColor); hemi.intensity = n('hI');
  mixC(a.fog, b.fog, k, scene.fog.color); scene.fog.near = n('fogN'); scene.fog.far = n('fogF');
  bloomStrength = n('bloom'); mixC(a.lift, b.lift, k, liftCol); vig = n('vig'); rays = n('rays'); cloudOp = n('cOp'); mixC(a.cloud, b.cloud, k, cloudCol);
  mixC(a.disc, b.disc, k, world.sun.disc.material.color).multiplyScalar(n('discK'));
  const tint = '#' + mixC(a.tint, b.tint, k, _c1).getHexString(), gain = n('gain');
  film.cast.forEach((P) => setTint(P, tint, gain)); film.onTint?.(tint, gain);
}

// ---------- helpers ----------
export function camMove(p0, p1, t0, t1, fov0, fov1, u) {
  camera.position.set(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), lerp(p0[2], p1[2], u));
  camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix();
  camera.lookAt(lerp(t0[0], t1[0], u), lerp(t0[1], t1[1], u), lerp(t0[2], t1[2], u));
}
export function fitShadow(cx, cy, cz, R, dir = SUN_DIR) {
  sun.target.position.set(cx, cy, cz); sun.position.copy(sun.target.position).addScaledVector(dir, 90);
  const c = sun.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.updateProjectionMatrix();
}
export const ROOM_SUN = new THREE.Vector3(-0.32, 0.62, 0.72).normalize();
// where the sun disc sits, its size and rays; set inside a shot's setup()
export const sky = { at: [80, 92, -300], size: 26, rays: 6 };
export const put = (P, x, y, z, pose = {}) => { P.root.visible = true; P.root.position.set(x, y, z); P.pose = { blink: true, ...pose }; };
// Keep a held prop upright whatever the arm does (it inherits upper + lower rotation).
export const counter = (prop, armDeg, elbowDeg, side, extra = 0) => { prop.visible = true; prop.rotation.z = (side === 0 ? 1 : -1) * d2r(armDeg + elbowDeg) + d2r(extra); };
export const said = (t, a, b) => t >= ws(a) && t < we(b) - 0.04;                  // mouth moves only on quoted lines
export const step = (t, a, b, k0 = 0, k1 = 1) => lerp(k0, k1, easeIO((t - a) / (b - a)));
export const S = (i) => ws(i) - 2 / FPS;                                          // shot start = cue word start − 2 frames

function resetPose() {
  film.cast.forEach((P) => { P.pose = { blink: true }; if (P.puppet) P.puppet.rotation.z = 0; P.root.visible = false; P.root.position.set(0, -500, 0); });
  film.props.forEach((p) => { p.visible = false; });
  world.dust.set({}, 0); world.dust2.set({}, 0); sky.at = [80, 92, -300]; sky.size = 26; sky.rays = 6;
}
function setupShot(i, t) {
  resetPose(); const s = film.shots[i]; s.setup(t, t - s.start, s.end - s.start);
  // Lens shift (fraction of frame height, + = picture up). Keeps faces and signs out of the caption band without touching the camera moves.
  camera.setViewOffset(W, H, 0, (s.shift || 0) * H, W, H);
  film.cast.forEach((P) => { if (P.root.visible) { animatePuppet(P, t); billboard(P, camera); } });
  const g = world.sun.group; g.position.set(...sky.at).add(s.sunFollows ? camera.position : _zero); g.scale.setScalar(sky.size); g.lookAt(camera.position);
  world.sun.rays.scale.setScalar(sky.rays); world.sun.rays.rotation.z = t * 0.06; world.sun.rays.material.opacity = Math.min(1, rays); g.visible = rays > 0;
  world.sky.position.copy(camera.position); world.clouds.set(cloudOp, cloudCol, t); world.clouds.g.position.x += camera.position.x;
  world.life?.(t); for (const k in world) { const o = world[k]; if (o && o.tick && o.g.visible) o.tick(t); }
}
const _zero = new THREE.Vector3();

// ---------- post: two graded composers → crossfade mix → OutputPass (§5, §6.3) ----------
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, sat: { value: 1.12 }, lift: { value: new THREE.Color() }, vig: { value: 0.22 }, grain: { value: 0.025 }, seed: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float sat, vig, grain, seed; uniform vec3 lift; varying vec2 vUv;
    float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32+seed); return fract(p.x*p.y); }
    void main(){ vec4 s = texture2D(tDiffuse, vUv); vec3 c = s.rgb;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, sat);
      c += lift * (1.0 - clamp(c, 0.0, 1.0));
      float r = length((vUv - 0.5) * vec2(0.5625, 1.0)) * 1.9;
      c *= 1.0 - vig * smoothstep(0.45, 1.15, r);
      c *= 1.0 + (hash(vUv * vec2(1080.0, 1920.0)) - 0.5) * grain * 2.0;
      gl_FragColor = vec4(max(c, 0.0), 1.0); }`,
};
const MixShader = {
  uniforms: { tA: { value: null }, tB: { value: null }, uMix: { value: 0 } },
  vertexShader: GradeShader.vertexShader,
  fragmentShader: `uniform sampler2D tA, tB; uniform float uMix; varying vec2 vUv;
    void main(){ gl_FragColor = mix(texture2D(tA, vUv), texture2D(tB, vUv), uMix); }`,
};
function makeComposer() {
  const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
  const c = new EffectComposer(renderer, rt); c.setPixelRatio(1); c.setSize(W, H);
  c.renderToScreen = false;
  c.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.22, 0.6, 0.85); c.addPass(bloom);
  const grade = new ShaderPass(GradeShader); c.addPass(grade);
  return { c, bloom, grade };
}
const A = makeComposer(), B = makeComposer();
const final = new EffectComposer(renderer); final.setPixelRatio(1); final.setSize(W, H);
const mixPass = new ShaderPass(MixShader, 'none'); final.addPass(mixPass); final.addPass(new OutputPass());

function renderInto(comp, i, t, n) {
  setupShot(i, t);
  comp.bloom.strength = bloomStrength;
  const g = comp.grade.uniforms; g.lift.value.copy(liftCol).multiplyScalar(0.03 / 0.25); g.vig.value = vig; g.seed.value = (n * 7.13) % 97;
  comp.c.render();
  return comp.c.readBuffer.texture;
}


export function initWorld(builders) { world = buildWorld(scene, builders); return world; }
export function startFilm({ cast, props, shots, onTint = null }) {
  Object.assign(film, { cast, props, shots, onTint });
  shots.forEach((s, i) => { s.end ??= i + 1 < shots.length ? shots[i + 1].start : FRAMES / FPS; });
  window.renderFrame = (n) => {
  const t = n / FPS;
  let i = 0; while (i + 1 < film.shots.length && t >= film.shots[i + 1].start - (film.shots[i + 1].inFrames / 2) / FPS) i++;
  const s = film.shots[i];
  // Dissolve window centred on the incoming shot's start.
  let mix = 1, prev = -1;
  if (s.inFrames && i > 0) {
    const half = s.inFrames / 2 / FPS, k = (t - (s.start - half)) / (2 * half);
    if (k < 1) { mix = clamp01(k); prev = i - 1; }
  }
  if (prev >= 0) {
    mixPass.uniforms.tA.value = renderInto(A, prev, t, n);
    mixPass.uniforms.tB.value = renderInto(B, i, t, n);
    mixPass.uniforms.uMix.value = easeIO(mix);
  } else {
    mixPass.uniforms.tA.value = mixPass.uniforms.tB.value = renderInto(A, i, t, n);
    mixPass.uniforms.uMix.value = 1;
  }
  final.render();
  return renderer.domElement.toDataURL('image/jpeg', 0.95);
};
window.shotsInfo = film.shots.map(s => ({ name: s.name, start: +s.start.toFixed(3), end: +s.end.toFixed(3) }));
window.FRAMES = FRAMES;
window.ready = true;
}


// ---------- cover image (playbook §17): a staged still at 2160×3840, never part of the video. Staging lives in cover.js ----------
export function renderStill(setup, CW, CH, bloom = 0.05) {
  const size = (w, h) => { renderer.setSize(w, h, false); A.c.setSize(w, h); final.setSize(w, h); };
  const shot = { name: 'cover', start: 0, end: 1, setup(t) { setup(t); bloomStrength = bloom; } };
  film.shots.push(shot); size(CW, CH);
  mixPass.uniforms.tA.value = mixPass.uniforms.tB.value = renderInto(A, film.shots.length - 1, 0.4, 0); mixPass.uniforms.uMix.value = 1;
  final.render(); const c = document.createElement('canvas'); c.width = CW; c.height = CH; c.getContext('2d').drawImage(renderer.domElement, 0, 0);
  film.shots.pop(); size(W, H); return c;
}
