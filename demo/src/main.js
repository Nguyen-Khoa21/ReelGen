// "The White Roof" — short in the Ink Stickmen / Painted World style (Variant B), timed to the VO in words.json.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, setHeat } from './world.js';
import { makePuppet, animatePuppet, billboard, setTint } from './puppets.js';

const W = 1080, H = 1920, FPS = 30;
const d2r = THREE.MathUtils.degToRad, clamp01 = (x) => Math.min(1, Math.max(0, x));
const lerp = THREE.MathUtils.lerp, ease = (x) => 1 - (1 - clamp01(x)) ** 3, easeIO = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, W / H, 0.05, 1200);
scene.fog = new THREE.Fog('#CFE3FF', 60, 420);

const sun = new THREE.DirectionalLight('#FFF4E0', 3.2);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; sun.shadow.camera.near = 1; sun.shadow.camera.far = 220;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight('#BFD9FF', '#C98B5A', 0.9); scene.add(hemi);
const SUN_DIR = new THREE.Vector3(0.45, 0.82, 0.36).normalize();

const world = buildWorld(scene);
const words = await (await fetch('./words.json')).json();
const FRAMES = (await (await fetch('./timing.json')).json()).frames;   // set by build_vo.py from the narration length
const ws = (i) => words[i].start, we = (i) => words[i].end;

// ---------- cast ----------
const farmer = makePuppet({ kind: 'farmer', hat: 'straw', seed: 3 });
const woman = makePuppet({ kind: 'woman', hat: 'bun', seed: 5, scale: 0.95 });
const kid = makePuppet({ kind: 'kid', hat: 'cap', seed: 7, scale: 0.72 });
const hank = makePuppet({ kind: 'shopkeeper', hat: 'bald', mustache: true, seed: 9, scale: 1.05 });
const cast = [farmer, woman, kid, hank];
cast.forEach(P => scene.add(P.root));
const roller = farmer.holdProp('roller', 0, { w: 0.5, h: 1.0, x: 0, y: -0.2 });
const lemon = farmer.holdProp('lemonade', 1, { w: 0.15, h: 0.3, x: 0, y: 0.05 });

// ---------- presets (§4.1), lerped day → heat ----------
const PRESETS = {
  day: { skyTop: '#2F6FE0', skyBot: '#BFE0FF', sun: '#FFF4E0', sunI: 3.2, hs: '#BFD9FF', hg: '#C98B5A', hI: 0.9, fog: '#CFE3FF', fogN: 60, fogF: 420,
    bloom: 0.22, tint: '#FFFFFF', gain: 0.86, lift: '#3A3A80', vig: 0.22 },
  heat: { skyTop: '#4F86E0', skyBot: '#FFE3B5', sun: '#FFE6C0', sunI: 3.7, hs: '#FFE2B8', hg: '#C9703A', hI: 1.0, fog: '#F3D9B4', fogN: 80, fogF: 420,
    bloom: 0.45, tint: '#FFF0DC', gain: 0.84, lift: '#5A2A1A', vig: 0.3 },
};
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (a, b, k, out) => out.set(a).lerp(_c2.set(b), k);
let bloomStrength = 0.22, liftCol = new THREE.Color(), vig = 0.22;
function applyPreset(k) {
  const a = PRESETS.day, b = PRESETS.heat;
  mixC(a.skyTop, b.skyTop, k, world.skyMat.uniforms.top.value); mixC(a.skyBot, b.skyBot, k, world.skyMat.uniforms.bot.value);
  mixC(a.sun, b.sun, k, sun.color); sun.intensity = lerp(a.sunI, b.sunI, k);
  mixC(a.hs, b.hs, k, hemi.color); mixC(a.hg, b.hg, k, hemi.groundColor); hemi.intensity = lerp(a.hI, b.hI, k);
  mixC(a.fog, b.fog, k, scene.fog.color); scene.fog.near = lerp(a.fogN, b.fogN, k); scene.fog.far = lerp(a.fogF, b.fogF, k);
  bloomStrength = lerp(a.bloom, b.bloom, k); mixC(a.lift, b.lift, k, liftCol); vig = lerp(a.vig, b.vig, k);
  const tint = '#' + mixC(a.tint, b.tint, k, _c1).getHexString(), gain = lerp(a.gain, b.gain, k);
  cast.forEach(P => setTint(P, tint, gain));
}

// ---------- helpers ----------
const ROOF_Z = 1.25;
const onRoof = (P, x, z = ROOF_Z) => P.root.position.set(x, world.roofY(z) + 0.03, z);
const paintEdge = (p) => -world.hero.ow / 2 + world.hero.ow * p;
function camMove(p0, p1, t0, t1, fov0, fov1, u) {
  camera.position.set(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), lerp(p0[2], p1[2], u));
  camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix();
  camera.lookAt(lerp(t0[0], t1[0], u), lerp(t0[1], t1[1], u), lerp(t0[2], t1[2], u));
}
function fitShadow(cx, cy, cz, R) {
  sun.target.position.set(cx, cy, cz); sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, 90);
  const c = sun.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.updateProjectionMatrix();
}
function resetPose() {
  cast.forEach(P => { P.pose = { blink: true }; P.root.visible = true; P.root.position.set(0, -50, 0); });
  roller.visible = true; lemon.visible = false;
}
// Keep a held prop upright regardless of the arm angle (it inherits upper+lower rotation).
const counter = (prop, armDeg, elbowDeg, side, extra = 0) => { prop.rotation.z = (side === 0 ? 1 : -1) * d2r(armDeg + elbowDeg) + d2r(extra); };

function crowdInStreet(t, laughing) {
  woman.root.position.set(-0.95, 0, 8.6); kid.root.position.set(0.1, 0, 9.4); hank.root.position.set(1.0, 0, 8.8);
  if (laughing) {
    woman.pose = { laugh: true, expr: 'laugh', armR: 95, elbowR: -10, armL: 30, elbowL: 100, hitAt: ws(14) };
    kid.pose = { laugh: true, expr: 'laugh', armL: 150, elbowL: 0, armR: 20, hitAt: ws(14) };
    hank.pose = { laugh: true, expr: 'laugh', armL: 100, elbowL: 15, armR: 25, elbowR: 70, lean: -4, hitAt: ws(14) };
  } else {
    woman.pose = { blink: true, expr: 'neutral' }; kid.pose = { blink: true }; hank.pose = { blink: true, expr: 'smug' };
  }
}
function farmerPainting(t, p) {
  const x = paintEdge(p) + 0.42;
  onRoof(farmer, x);
  const stroke = Math.sin(t * Math.PI * 2 * 1.6);
  const armL = 40 + 12 * stroke, elbowL = 12;
  farmer.pose = { walk: 2.2, armL, elbowL, armR: 18, elbowR: 25, expr: t >= ws(6) ? 'happy' : 'content', blink: true, hitAt: ws(6), lean: 0 };
  counter(roller, armL, elbowL, 0, -18);
  world.bucket.position.set(x - 1.25, world.roofY(1.75) + 0.02, 1.75); world.bucket.rotation.set(d2r(30), 0, 0);
  return x;
}

// ---------- shots: start = cue word start − 2 frames (§6.2) ----------
const S = (i) => ws(i) - 2 / FPS;
const shots = [
  { name: 'S1 hook: farmer painting roof', start: 0, inFrames: 0, setup(t, lt, dur) {
      applyPreset(0); world.setPaint(lerp(0.30, 0.52, lt / 1.9)); setHeat(world.roofHot, 0);
      const fx = farmerPainting(t, lerp(0.30, 0.52, lt / 1.9)); crowdInStreet(t, false);
      const u = ease(lt / dur);
      camMove([fx + 1.3, 3.55, 6.1], [fx + 0.9, 3.75, 5.2], [fx, 4.7, 1.2], [fx, 4.75, 1.2], 46, 46, u);
      fitShadow(fx, 3.5, 1, 9);
    } },
  { name: 'S2 summer reveal crane', start: S(7), inFrames: 8, setup(t, lt, dur) {
      applyPreset(0.08); const p = lerp(0.52, 0.66, clamp01(lt / dur)); world.setPaint(p); setHeat(world.roofHot, 0);
      farmerPainting(t, p); crowdInStreet(t, false);
      const u = easeIO(lt / dur);
      camMove([1.5, 5.0, 9.0], [-6.5, 13.5, 23], [0.2, 4.6, 0], [4, 8.5, -12], 50, 62, u);
      fitShadow(0, 0, 4, 32);
    } },
  { name: 'S3 the town laughed', start: S(12), inFrames: 0, setup(t, lt, dur) {
      applyPreset(0.05); world.setPaint(1); setHeat(world.roofHot, 0);
      onRoof(farmer, 1.9); farmer.pose = { armR: 30, elbowR: 20, armL: 25, expr: 'content', blink: true }; counter(roller, 25, 0, 0, -10);
      world.bucket.position.set(2.7, world.roofY(1.75) + 0.02, 1.75);
      crowdInStreet(t, true);
      const u = ease(lt / dur);
      camMove([0.15, 1.3, 13.8], [0.3, 1.55, 14.8], [0, 1.4, 4], [0, 1.6, 4], 50, 50, u);   // aim low: kid's face sits above the caption band
      fitShadow(0, 1, 6, 12);
    } },
  { name: 'S4 shopkeeper close-up', start: S(15), inFrames: 0, setup(t, lt, dur) {
      applyPreset(0.05); world.setPaint(1); setHeat(world.roofHot, 0);
      onRoof(farmer, 1.9); farmer.pose = { armR: 30, armL: 25, expr: 'content' };
      hank.root.position.set(7.3, 0, 5.9);
      const talking = t >= ws(15) && t < we(19) - 0.05;
      hank.pose = t < ws(15) + 0.12 ? { laugh: true, expr: 'laugh', lean: 15, armL: 100, elbowL: 20, armR: 25, elbowR: 70 }
        : { talk: talking, expr: 'smug', exprTalk: 'smugTalk', lean: 15, tilt: -5, armL: 70 + 8 * Math.sin(t * 5), elbowL: 60, armR: 20, elbowR: 85, hitAt: ws(19), blink: true };
      woman.root.visible = kid.root.visible = false;
      const u = ease(lt / dur);
      camMove([6.65, 0.78, 9.3], [6.8, 0.82, 8.8], [7.2, 1.5, 2.6], [7.2, 1.55, 2.6], 56, 54, u);
      fitShadow(9, 1.5, 5, 12);
    } },
  { name: 'S5a August insert', start: S(20), inFrames: 8, setup(t, lt, dur) {
      const u = ease(lt / dur);
      applyPreset(lerp(0.35, 1, clamp01(lt / dur))); world.setPaint(1); setHeat(world.roofHot, 0.2);
      world.setMercury(lerp(84, 113, easeIO((lt - 0.1) / (dur - 0.1))));
      cast.forEach(P => P.root.visible = false);
      const bx = 6.8, by = 2.12, bz = 2.67 + 0.035;
      // board fills the top ~2/3 so the caption band (y ~70%) lands on wall, not on the mercury
      const ty = by - 0.25;
      camMove([bx + 0.06, ty + 0.03, bz + 2.85], [bx + 0.02, ty + 0.01, bz + 2.45], [bx, ty, bz], [bx, ty, bz], 42, 42, u);
      fitShadow(bx, by, bz, 6);
    } },
  { name: 'S5b every house baked', start: S(23), inFrames: 6, setup(t, lt, dur) {
      applyPreset(1); world.setPaint(1);
      const heat = lerp(0.25, 0.85, easeIO(lt / dur)); setHeat(world.roofHot, heat); world.setWisps(heat, t);
      farmer.root.position.set(0.8, 0, 3.4); farmer.pose = { expr: 'content', armR: 35, elbowR: 100 }; roller.visible = false; lemon.visible = true; counter(lemon, 35, 100, 1);
      crowdInStreet(t, false); woman.pose.expr = 'worried'; kid.pose.expr = 'worried'; hank.pose.expr = 'worried';
      world.bucket.position.set(2.0, 0, 3.7); world.bucket.rotation.set(0, 0, 0);
      const u = easeIO(lt / dur);
      camMove([-32, 14, 10.8], [-25, 11.5, 10.4], [10, 0.5, 9.0], [11, 0.8, 9.2], 60, 58, u);
      fitShadow(0, 0, 3, 34);
    } },
  { name: 'S6 except his', start: S(31), inFrames: 0, setup(t, lt, dur) {
      applyPreset(1); world.setPaint(1); setHeat(world.roofHot, 0.85); world.setWisps(0.85, t);
      farmer.root.position.set(0.28, 0, 5.2);
      farmer.pose = { expr: 'cool', armR: 35, elbowR: 100, armL: 12, lean: 6, tilt: 5, hitAt: ws(31), blink: false };
      roller.visible = false; lemon.visible = true; counter(lemon, 35, 100, 1);
      crowdInStreet(t, false); woman.root.visible = kid.root.visible = hank.root.visible = false;
      world.bucket.position.set(2.0, 0, 3.7); world.bucket.rotation.set(0, 0, 0);
      const u = ease(lt / dur);
      camMove([0.36, 0.8, 2.8], [0.32, 0.86, 3.1], [0.3, 2.0, 16], [0.3, 2.05, 16], 54, 52, u);
      fitShadow(0, 1.5, 12, 16);
    } },
];
shots.forEach((s, i) => s.end = i + 1 < shots.length ? shots[i + 1].start : FRAMES / FPS);

function setupShot(i, t) {
  resetPose(); world.setWisps(0, t); world.setMercury(84);
  const s = shots[i]; s.setup(t, t - s.start, s.end - s.start);
  cast.forEach(P => { if (P.root.visible) { animatePuppet(P, t); billboard(P, camera); } });
  world.sun.group.position.set(80, 92, -170); world.sun.group.scale.setScalar(20); world.sun.group.lookAt(camera.position);
  world.sun.rays.scale.setScalar(6); world.sun.rays.rotation.z = t * 0.06;
  world.sky.position.copy(camera.position);
}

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

window.renderFrame = (n) => {
  const t = n / FPS;
  let i = 0; while (i + 1 < shots.length && t >= shots[i + 1].start - (shots[i + 1].inFrames / 2) / FPS) i++;
  const s = shots[i];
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
window.shotsInfo = shots.map(s => ({ name: s.name, start: +s.start.toFixed(3), end: +s.end.toFixed(3) }));
window.FRAMES = FRAMES;
window.ready = true;
