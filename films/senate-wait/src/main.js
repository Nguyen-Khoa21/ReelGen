// "Why He Made the Senate Wait" — short in the Ink Stickmen / Painted World style (Variant B), timed to the VO in words.json.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, SEN_X, SEN_Y, SEN_Z } from './world.js';
import { makePuppet, makeHorse, animatePuppet, billboard, setTint, part, canvas2d, toTexture, INK } from './puppets.js';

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
const ben = makePuppet({ kind: 'bennett', hat: 'hair', seed: 3, scale: 1.04 });
const chair = makePuppet({ kind: 'chairman', hat: 'tophat', mustache: true, seed: 9 });
const sen = [makePuppet({ kind: 'navy', hat: 'fedoraNavy', seed: 11 }), makePuppet({ kind: 'grey', hat: 'fedoraGrey', mustache: true, seed: 12 }), chair,
  makePuppet({ kind: 'plum', hat: 'fedoraBrown', seed: 13 }), makePuppet({ kind: 'navy', hat: 'bald', mustache: true, seed: 14 })];
const farmer = makePuppet({ kind: 'farmer', hat: 'straw', seed: 21 });
const red = makePuppet({ kind: 'farmerRed', hat: 'straw', mustache: true, seed: 22 });
const green = makePuppet({ kind: 'farmerGreen', hat: 'cap', seed: 23, scale: 0.97 });
const land = makePuppet({ kind: 'landman', hat: 'bowler', mustache: true, seed: 24 });
const sailor = makePuppet({ kind: 'sailor', hat: 'sailorcap', seed: 25 });
const horse = makeHorse();
const cast = [ben, ...sen, farmer, red, green, land, sailor];
cast.forEach((P) => scene.add(P.root)); scene.add(horse.root);
const clump = ben.holdProp('clump', 1, { w: 0.3, h: 0.6, y: -0.08 }), sheet = ben.holdProp('sheet', 0, { w: 0.24, h: 0.48, y: 0.02 }), kase = ben.holdProp('case', 1, { w: 0.36, h: 0.72, y: -0.12 });
const watches = sen.map((P) => P.holdProp('watch', 1, { w: 0.2, h: 0.4, y: -0.1 }));
const gavel = chair.holdProp('gavel', 1, { w: 0.24, h: 0.48, y: 0.16 }), pen = chair.holdProp('pen', 0, { w: 0.09, h: 0.18, y: -0.04 });
const props = [clump, sheet, kase, ...watches, gavel, pen];
// dust that piles up on the sailor's cap
const [pc, pg] = canvas2d(512, 256); pg.beginPath(); pg.moveTo(20, 246); pg.quadraticCurveTo(110, 200, 170, 96); pg.quadraticCurveTo(250, -20, 330, 92); pg.quadraticCurveTo(400, 200, 492, 246); pg.closePath(); pg.fillStyle = '#C98F52'; pg.fill(); pg.strokeStyle = INK; pg.lineWidth = 14; pg.stroke();
pg.fillStyle = '#8A5428'; for (const [x, y] of [[180, 180], [250, 110], [300, 200], [360, 190], [220, 215], [280, 150], [120, 225]]) { pg.beginPath(); pg.arc(x, y, 8, 0, 7); pg.fill(); }
const pile = part(toTexture(pc), 0.46, 0.24, 0.02); pile.geometry = pile.geometry.clone(); pile.geometry.translate(0, 0.12, 0); pile.position.set(0, 0.43, 0.02); sailor.headG.add(pile);

// ---------- presets (§4.1), always lerped ----------
const PRESETS = {
  day: { skyTop: '#2F6FE0', skyBot: '#BFE0FF', sun: '#FFF4E0', sunI: 3.2, hs: '#BFD9FF', hg: '#C98B5A', hI: 0.9, fog: '#CFE3FF', fogN: 60, fogF: 420, bloom: 0.22, tint: '#FFFFFF', gain: 0.86, lift: '#3A3A80', vig: 0.22, cloud: '#FFFFFF', cOp: 1, disc: '#FFF6D8', discK: 4, rays: 1 },
  dust: { skyTop: '#7A4A22', skyBot: '#D09A55', sun: '#E8A860', sunI: 1.7, hs: '#D9A868', hg: '#8A5528', hI: 0.95, fog: '#C08A4C', fogN: 12, fogF: 140, bloom: 0.15, tint: '#F2D2A0', gain: 0.84, lift: '#5A2A1A', vig: 0.34, cloud: '#B07A42', cOp: 0, disc: '#F0B060', discK: 1.1, rays: 0 },
  drought: { skyTop: '#4F86E0', skyBot: '#F6CF94', sun: '#FFE6C0', sunI: 3.6, hs: '#FFE2B8', hg: '#C9703A', hI: 1.0, fog: '#F3D9B4', fogN: 80, fogF: 420, bloom: 0.14, tint: '#FFF0DC', gain: 0.84, lift: '#5A2A1A', vig: 0.3, cloud: '#FFF3E0', cOp: 0, disc: '#FFF0C0', discK: 2.6, rays: 0.6 },
  room: { skyTop: '#2F6FE0', skyBot: '#BFE0FF', sun: '#FFF1DA', sunI: 2.7, hs: '#D6E4FF', hg: '#C98B5A', hI: 1.05, fog: '#CFE3FF', fogN: 60, fogF: 420, bloom: 0.16, tint: '#FFFFFF', gain: 0.86, lift: '#3A3A80', vig: 0.24, cloud: '#FFFFFF', cOp: 0, disc: '#FFF6D8', discK: 4, rays: 0 },
  amber: { skyTop: '#7A4A22', skyBot: '#D09A55', sun: '#F0A04E', sunI: 2.0, hs: '#E8B070', hg: '#8A4A28', hI: 0.85, fog: '#C08A4C', fogN: 40, fogF: 300, bloom: 0.2, tint: '#FFD9A0', gain: 0.85, lift: '#5A2A1A', vig: 0.36, cloud: '#B07A42', cOp: 0, disc: '#F0B060', discK: 1, rays: 0 },
};
const _c1 = new THREE.Color(), _c2 = new THREE.Color();
const mixC = (a, b, k, out) => out.set(a).lerp(_c2.set(b), k);
let bloomStrength = 0.22, liftCol = new THREE.Color(), vig = 0.22, rays = 1, cloudOp = 1, cloudCol = new THREE.Color();
function applyPreset(k, from = 'day', to = 'dust') {
  k = clamp01(k); const a = PRESETS[from], b = PRESETS[to], n = (key) => lerp(a[key], b[key], k);
  mixC(a.skyTop, b.skyTop, k, world.skyMat.uniforms.top.value); mixC(a.skyBot, b.skyBot, k, world.skyMat.uniforms.bot.value);
  mixC(a.sun, b.sun, k, sun.color); sun.intensity = n('sunI');
  mixC(a.hs, b.hs, k, hemi.color); mixC(a.hg, b.hg, k, hemi.groundColor); hemi.intensity = n('hI');
  mixC(a.fog, b.fog, k, scene.fog.color); scene.fog.near = n('fogN'); scene.fog.far = n('fogF');
  bloomStrength = n('bloom'); mixC(a.lift, b.lift, k, liftCol); vig = n('vig'); rays = n('rays'); cloudOp = n('cOp'); mixC(a.cloud, b.cloud, k, cloudCol);
  mixC(a.disc, b.disc, k, world.sun.disc.material.color).multiplyScalar(n('discK'));
  const tint = '#' + mixC(a.tint, b.tint, k, _c1).getHexString(), gain = n('gain');
  cast.forEach((P) => setTint(P, tint, gain)); setTint(horse, tint, gain); world.soil.roots.tint.value.set(tint);
}

// ---------- helpers ----------
function camMove(p0, p1, t0, t1, fov0, fov1, u) {
  camera.position.set(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), lerp(p0[2], p1[2], u));
  camera.fov = lerp(fov0, fov1, u); camera.updateProjectionMatrix();
  camera.lookAt(lerp(t0[0], t1[0], u), lerp(t0[1], t1[1], u), lerp(t0[2], t1[2], u));
}
function fitShadow(cx, cy, cz, R, dir = SUN_DIR) {
  sun.target.position.set(cx, cy, cz); sun.position.copy(sun.target.position).addScaledVector(dir, 90);
  const c = sun.shadow.camera; c.left = c.bottom = -R; c.right = c.top = R; c.updateProjectionMatrix();
}
const ROOM_SUN = new THREE.Vector3(-0.32, 0.62, 0.72).normalize();
let sunAt = [80, 92, -300], sunS = 26, sunRays = 6, sunDim = 1;
function resetPose() {
  cast.forEach((P) => { P.pose = { blink: true }; P.root.visible = false; P.root.position.set(0, -50, 0); });
  horse.root.visible = false; props.forEach((p) => { p.visible = false; }); pile.visible = false;
  world.storm.set(0, 0); world.rain.set(0, 0); world.dust.set({}, 0); sunAt = [80, 92, -300]; sunS = 26; sunRays = 6; sunDim = 1;
}
const put = (P, x, y, z, pose = {}) => { P.root.visible = true; P.root.position.set(x, y, z); P.pose = { blink: true, ...pose }; };
// Keep a held prop upright whatever the arm does (it inherits upper + lower rotation).
const counter = (prop, armDeg, elbowDeg, side, extra = 0) => { prop.visible = true; prop.rotation.z = (side === 0 ? 1 : -1) * d2r(armDeg + elbowDeg) + d2r(extra); };
const said = (t, a, b) => t >= ws(a) && t < we(b) - 0.04;                  // mouth moves only on quoted lines
const step = (t, a, b, k0 = 0, k1 = 1) => lerp(k0, k1, easeIO((t - a) / (b - a)));

const BX = -0.36, BY = 0.35, BZ = 1.72;                                      // Bennett's mark behind the lectern
function room(t, { k = 0, ticks = 0, hours = 2, stack = 34, amber = 0 } = {}) {
  world.show('room'); applyPreset(amber, 'room', 'amber'); world.room.setWindow(k, t, ticks); world.room.setClock(hours + t / 3600); world.room.setStack(stack); world.room.lectern.visible = true; world.room.stack.visible = true;
}
function senators(t, pose) { sen.forEach((P, i) => put(P, SEN_X[i], SEN_Y, SEN_Z + (i % 2) * 0.05, pose(i))); }

// ---------- shots: start = cue word start − 2 frames (§6.2) ----------
const S = (i) => ws(i) - 2 / FPS;
const shots = [
  { name: 'S1 hook: the witness stalls', start: 0, inFrames: 0, setup(t, lt, dur) {
      room(t); senators(t, (i) => ({ expr: i === 2 ? 'stern' : i % 2 ? 'neutral' : 'smug', armL: 20, elbowL: 40, armR: 20, elbowR: 40, tilt: [4, -3, 0, 3, -4][i] }));
      const on = t >= ws(9); put(ben, BX, BY, BZ, { expr: on ? 'smug' : 'content', hitAt: ws(9), armL: 26, elbowL: 70, armR: 30, elbowR: t > ws(6) ? 78 : 60 }); counter(sheet, 26, 70, 0, 6);
      const u = easeIO(lt / dur);
      camMove([0.5, 2.55, 9.6], [0.05, 2.0, 5.3], [0.0, 2.95, -2], [-0.12, 2.3, -2], 46, 46, u); fitShadow(0, 2, 0, 7, ROOM_SUN);
    } },
  { name: 'S2 Kansas blowing away', start: S(15), inFrames: 8, setup(t, lt, dur) {
      world.show('plains'); applyPreset(0.08); world.wind(t, 0.3); world.plains.rotor.rotation.z = -t * 3.2;
      const gust = step(t, ws(22), ws(24), 0.25, 1);
      world.dust.set({ c: [0, 0.7, -2.5], box: [13, 1.5, 9], amount: 1.25 * gust, streak: 1.3 * gust, grain: 0.8 * gust, wind: 5, size: 1.5, color: '#EBC892', gsize: 0.022 }, t);
      put(farmer, -0.62, 0, 1.0, { expr: t > ws(24) ? 'worried' : 'neutral', armR: 150, elbowR: 25, armL: 14, tilt: -5, hitAt: ws(24) });
      const u = easeIO(clamp01(lt / dur) ** 0.6);
      camMove([0.35, 5.2, 9.2], [0.35, 1.75, 8.4], [0.5, 8.4, -10], [0.5, 2.45, -10], 54, 54, u); fitShadow(0, 1, -6, 18); sunAt = [70, 150, -300];
    } },
  { name: 'S3a the plow', start: S(26), inFrames: 0, setup(t, lt, dur) {
      world.show('field'); applyPreset(0.03); world.wind(t, 0.12);
      const hx = 2 + 1.35 * lt; horse.root.visible = true; horse.root.position.set(hx, 0, -0.42); horse.animate(t, 1.9); world.field.setFurrow(hx - 1.85);
      put(farmer, hx - 2.62, 0, -0.38, { walk: 1.9, expr: 'content', armR: 52, elbowR: 22, armL: -30, elbowL: -30 });
      world.dust.set({ c: [hx - 2.1, 0.2, -0.3], box: [2.4, 0.5, 0.6], amount: 0.5, grain: 0.25, wind: -1.6, size: 0.32, color: '#A5703E', gcolor: '#5A3420', gsize: 0.02 }, t);
      camMove([hx - 1.02, 1.95, 9.1], [hx - 1.0, 1.85, 8.7], [hx - 1.02, 1.2, -1], [hx - 1.0, 1.2, -1], 50, 50, ease(lt / dur)); fitShadow(hx, 1, -2, 12); sunAt = [60, 128, -300];
    } },
  { name: 'S3b rain follows the plow', start: S(34), inFrames: 0, setup(t, lt, dur) {
      world.show('field'); applyPreset(0.03); world.wind(t, 0.12); const x = world.field.bx, up = t > ws(38);
      put(land, x - 0.42, 0, 0.35, { talk: said(t, 39, 42), expr: 'smug', exprTalk: 'smugTalk', armR: up ? 150 : 40, elbowR: up ? 4 : 60, armL: 30, elbowL: 95, tilt: up ? 5 : 0, hitAt: ws(38) });
      camMove([x + 0.25, 1.25, 6.4], [x + 0.12, 1.35, 5.7], [x + 0.02, 1.85, -1], [x, 1.95, -1], 48, 48, ease(lt / dur)); fitShadow(x, 1, -2, 9);
    } },
  { name: 'S4a stop plowing', start: S(43), inFrames: 0, setup(t, lt, dur) {
      world.show('field'); applyPreset(0.04); world.wind(t, 0.12); const x = world.field.mx, ha = t >= ws(55), L = { laugh: true, expr: 'laugh', hitAt: ws(56) };
      put(ben, x - 0.42, 0, 0.75, { talk: said(t, 52, 54), expr: ha ? 'stern' : 'neutral', exprTalk: 'talk', armR: 42, elbowR: 88, armL: 14, hitAt: ws(54), lean: 0 }); counter(clump, 42, 88, 1, -4);
      put(red, x + 0.86, 0, 0.3, ha ? { ...L, armL: 28, elbowL: 95, armR: 40 } : { expr: 'neutral', armR: 24, elbowR: 60 });
      put(green, x + 0.62, 0, -2.6, ha ? { ...L, armL: 140, armR: 20 } : { expr: 'neutral' });
      put(farmer, x - 1.2, 0, -0.9, ha ? { ...L, armR: 60, elbowR: 60, lean: -4 } : { expr: 'neutral', armL: 22, elbowL: 50 });
      camMove([x + 0.05, 1.45, 5.9], [x + 0.02, 1.5, 5.5], [x, 1.22, -1], [x, 1.24, -1], 48, 48, ease(lt / dur)); fitShadow(x, 1, 0, 8);
    } },
  { name: 'S4b in a wheat boom?', start: S(57), inFrames: 0, setup(t, lt, dur) {
      world.show('field'); applyPreset(0.04); world.wind(t, 0.12); const x = world.field.mx;
      put(red, x + 0.1, 0, 0.7, { talk: said(t, 57, 58) || said(t, 59, 62), expr: 'smug', exprTalk: 'smugTalk', lean: 12, tilt: -6, armL: 62 + 8 * Math.sin(t * 5), elbowL: 55, armR: 24, elbowR: 85, hitAt: t < ws(60) ? ws(58) : ws(61) });
      put(green, x + 0.95, 0, -1.2, { laugh: true, expr: 'laugh', armL: 26, elbowL: 95 }); put(farmer, x - 0.82, 0, -1.4, { laugh: true, expr: 'laugh', armR: 130 });
      camMove([x - 0.25, 0.8, 3.7], [x - 0.12, 0.86, 3.3], [x + 0.08, 1.5, -1.5], [x + 0.08, 1.56, -1.5], 54, 52, ease(lt / dur)); fitShadow(x, 1, 0, 8);
    } },
  { name: 'S5 the rain stops', start: S(63), inFrames: 6, setup(t, lt, dur) {
      world.show('plains'); const k = step(t, ws(64), S(67), 0, 0.62); applyPreset(k); world.wind(t, 0.2);
      world.rain.set(1 - clamp01((t - ws(65)) / (ws(66) - ws(65))), t, [-30, 4.5, 1], [9, 10, 12]);
      put(farmer, -30.1, 0, 1.2, { expr: t > ws(66) ? 'worried' : 'happy', armL: 95 - step(t, ws(66), ws(66) + 0.3, 0, 75), elbowL: 25, armR: 95 - step(t, ws(66), ws(66) + 0.3, 0, 75), elbowR: 25, tilt: 4, hitAt: ws(66) });
      world.storm.set(0.2 * k, t, { x: -30, z: -230 });
      camMove([-30, 1.5, 7.6], [-30, 1.5, 7.6], [-30, 3.3, -10], [-30, 3.3, -10], 58, 58, 0); fitShadow(-30, 1, -2, 12); sunAt = [34, 128, -300];
    } },
  { name: 'S6a blots out the sun', start: S(67), inFrames: 0, setup(t, lt, dur) {
      world.show('plains'); const k = step(t, ws(68), ws(72), 0.3, 1), x = world.plains.towerX; applyPreset(k * 0.92); world.wind(t, 0.4);
      world.storm.set(lerp(0.32, 1.25, k), t, { x, z: -210, s: 1.25 }); sunAt = [-22, 118, -300]; sunS = 34;
      world.dust.set({ c: [x, 3, -4], box: [14, 7, 8], amount: 0.7 * k, streak: 0.8 * k, wind: 8, size: 2 }, t);
      put(farmer, x - 1.2, 0, -1, { expr: 'worried', armL: 130, elbowL: 15, tilt: 6 });
      camMove([x - 0.6, 1.2, 6.5], [x - 0.6, 1.35, 5.2], [x - 0.2, 5.0, -14], [x - 0.2, 5.9, -14], 58, 58, easeIO(lt / dur)); fitShadow(x, 3, -10, 16);
    } },
  { name: 'S6b buried fences', start: S(75), inFrames: 0, setup(t, lt, dur) {
      world.show('fence'); applyPreset(0.72); const k = step(t, ws(76), ws(82), 0, 1); world.fence.g.children[0].position.y = lerp(-0.62, 0, k);
      world.dust.set({ c: [0, 1.2, -0.6], box: [7, 2.4, 3], amount: 0.28, streak: 0.8, grain: 0.7, wind: 7, size: 0.9, gsize: 0.009 }, t);
      put(farmer, 0.72, lerp(0.1, 0.42, k), -1.35, { expr: 'worried', armR: 120, elbowR: 30, armL: 95, elbowL: 20, tilt: -4, hitAt: ws(81) }); world.storm.set(0.55, t, { z: -170 });
      camMove([-0.2, 1.75, 4.6], [-0.14, 1.72, 4.15], [-0.1, 1.36, -1], [-0.06, 1.38, -1], 50, 50, ease(lt / dur)); fitShadow(0, 1, -2, 10); sunAt = [40, 96, -300]; sunS = 22;
    } },
  { name: 'S6c to the Atlantic', start: S(83), inFrames: 0, setup(t, lt, dur) {
      world.show('ship'); world.ship.ship.visible = true; world.ship.animate(t); applyPreset(0.78); world.storm.set(0.55, t, { x: -250, z: -180, s: 1.7 });
      world.dust.set({ c: [4, 8, 6], box: [30, 13, 14], amount: 0.4, streak: 0.8, grain: 0.8, wind: 7, fall: 1.2, size: 3, gsize: 0.03 }, t);
      camMove([27, 4.2, 22], [25, 4.2, 20.5], [1.6, 4.4, 0], [1.6, 4.4, 0], 50, 50, ease(lt / dur)); fitShadow(1, 4, 0, 18); sunAt = [-215, 142, -190]; sunS = 24;
    } },
  { name: 'S6d dust on the deck', start: S(94), inFrames: 0, setup(t, lt, dur) {
      world.show('ship'); world.ship.ship.visible = false; world.ship.animate(t); applyPreset(0.6); const x = world.ship.dx, k = step(t, ws(95), ws(99), 0.15, 1);
      world.dust.set({ c: [x, 4.6, 0.3], box: [3.6, 2.8, 1.6], amount: 0.5, grain: 1, wind: 0.5, fall: 0.8, size: 0.6, gsize: 0.007 }, t); world.storm.set(0.4, t, { x, z: -210 });
      put(sailor, x - 0.18, world.ship.deckY, 0.1, { expr: t > ws(98) ? 'worried' : 'neutral', armR: 20, armL: 22, elbowL: 80, tilt: 2, hitAt: ws(98) }); pile.visible = true; pile.scale.set(0.5 + 0.5 * k, k, 1);
      camMove([x + 0.35, 4.5, 3.4], [x + 0.2, 4.55, 3.0], [x - 0.02, 4.3, -1], [x - 0.04, 4.34, -1], 46, 46, ease(lt / dur)); fitShadow(x, 4, 0, 7); sunAt = [x - 40, 100, -300];
    } },
  { name: 'S7a Washington', start: S(101), inFrames: 8, setup(t, lt, dur) {
      world.show('capitol'); applyPreset(0); const u = easeIO(lt / dur), bx = lerp(-1.5, -0.25, lt / dur);
      put(ben, bx, 0, 1.0, { walk: 2, expr: 'content', armR: 12 }); counter(kase, 12, 0, 1);
      camMove([0.1, 1.5, 8.6], [0.1, 6.0, 8.6], [0.1, 1.9, -30], [0.1, 15.5, -30], 54, 54, u); fitShadow(0, 6, -14, 34); sunAt = [105, 170, -300];
    } },
  { name: 'S7b checking watches', start: S(110), inFrames: 0, setup(t, lt, dur) {
      room(t, { hours: 2.5 }); const c = t > ws(113);
      senators(t, (i) => ({ expr: c ? 'smug' : 'neutral', armR: c ? 32 : 14, elbowR: c ? 92 : 40, armL: 18, elbowL: 40, tilt: c ? 6 : 0, hitAt: ws(113) + i * 0.05 })); if (c) watches.forEach((w) => counter(w, 32, 92, 1));
      camMove([0.9, 3.05, 2.7], [0.55, 3.05, 2.5], [0.36, 2.78, -2.5], [0.3, 2.8, -2.5], 46, 46, ease(lt / dur)); fitShadow(0, 2, 0, 7, ROOM_SUN);
    } },
  { name: 'S7c a farm problem', start: S(116), inFrames: 0, setup(t, lt, dur) {
      room(t, { hours: 2.5 }); senators(t, (i) => i === 2 ? { talk: said(t, 116, 116) || said(t, 117, 120), expr: 'smug', exprTalk: 'smugTalk', lean: 10, tilt: 5, armL: 60 + 9 * Math.sin(t * 5), elbowL: 60, armR: 20, elbowR: 40, hitAt: t < ws(117) ? ws(116) : ws(119) } : { expr: 'smug', laugh: t > ws(120), armL: 20, elbowL: 40, armR: 20, elbowR: 40 });
      camMove([-0.22, 2.42, 0.2], [-0.12, 2.46, -0.15], [0, 3.02, -2.6], [0, 3.05, -2.6], 54, 52, ease(lt / dur)); fitShadow(0, 2, 0, 7, ROOM_SUN);
    } },
  { name: 'S8a storm rolling east', start: S(121), inFrames: 0, setup(t, lt, dur) {
      world.show('map'); applyPreset(0); const u = step(t, ws(126), S(131) + 0.1), M = world.map, bx = lerp(-0.12, 0.42, u), by = lerp(0.02, 0.1, u);
      M.blob.position.set(bx, by, 0.07); M.blob.rotation.z = t * 1.1; M.blob.scale.setScalar(lerp(0.75, 1.1, u)); M.dots.forEach((d, i) => { const f = (i + 1) / 10; d.position.set(lerp(-0.12, 0.7, f), lerp(0.02, 0.13, f), 0.045); d.visible = t > ws(124) + i * 0.05; });
      const cx = lerp(0.0, 0.42, u), drop = ease((t - ws(123)) / 0.3); M.telegram.visible = t > ws(123); M.telegram.position.set(cx - 0.02, 0.62 + (1 - drop) * 0.9, 0.12); M.telegram.rotation.z = lerp(0.2, -0.04, drop);
      camMove([-0.02, -0.28, 3.6], [0.4, -0.28, 3.6], [0.0, -0.28, 0], [0.42, -0.28, 0], 42, 42, u); fitShadow(0, 0, 0, 5, ROOM_SUN);
    } },
  { name: 'S8b so he talks', start: S(131), inFrames: 0, setup(t, lt, dur) {
      const jump = Math.floor(lt / 0.8), h = 2.6 + lt * 0.72, left = Math.round(34 - 3 * jump);
      room(t, { hours: h, stack: Math.max(12, left), k: step(t, ws(138), S(148), 0, 0.13) });
      const tap = 9 * Math.abs(Math.sin(t * 13)) * (t > ws(144) - 0.1 ? 1 : 0);
      senators(t, (i) => i === 2 ? { expr: 'stern', armL: 26 + tap, elbowL: 62, armR: 18, elbowR: 50, tilt: jump % 2 ? 4 : -4, blink: true } : { expr: ['neutral', 'stern', 0, 'smug', 'neutral'][(i + jump) % 5] || 'stern', armL: 20, elbowL: 40, armR: 24, elbowR: 95, tilt: ((jump * 7 + i * 5) % 5 - 2) * 4 });
      counter(pen, 26 + tap, 62, 0, 10 + tap);
      put(ben, BX, BY, BZ, { talk: t < S(148) - 0.1, expr: 'content', exprTalk: 'talk', armL: 28, elbowL: 84, armR: 24 + (jump % 2) * 60, elbowR: 70 - (jump % 2) * 40, tilt: (jump % 3 - 1) * 4 }); counter(sheet, 28, 84, 0, (jump % 2) * 10 - 5);
      camMove([0.0, 1.75, 5.1], [0.35, 2.6, 9.4], [0.0, 1.95, -2], [0.0, 3.0, -2], 46, 46, easeIO(lt / dur)); fitShadow(0, 2, 0, 7, ROOM_SUN);
    } },
  { name: 'S9a why did it blow away', start: S(148), inFrames: 8, setup(t, lt, dur) {
      world.show('plains'); applyPreset(0.34); world.wind(t, 0.3); const x = -30;
      world.dust.set({ c: [x, 0.7, -0.5], box: [8, 2, 4], amount: 0.8, streak: 1.3, grain: 0.9, wind: 6, size: 1.0, color: '#E6C08A' }, t);
      put(ben, x + 0.1, 0, 1.0, { expr: t > ws(154) ? 'worried' : 'neutral', armR: 70, elbowR: 40, armL: 70, elbowL: 40, tilt: 5, hitAt: ws(154) });
      camMove([x - 0.75, 1.25, 5.4], [x - 0.3, 1.3, 5.0], [x + 0.05, 1.42, -2], [x + 0.05, 1.45, -2], 48, 48, ease(lt / dur)); fitShadow(x, 1, 0, 9); sunAt = [x + 70, 120, -300];
    } },
  { name: 'S9b a name for prairie grass', start: S(156), inFrames: 0, setup(t, lt, dur) {
      world.show('field'); applyPreset(0.05); world.wind(t, 0.22); const x = world.field.px;
      put(farmer, x + 0.45, 0, -0.75, { expr: 'content', armL: 60, elbowL: 10, armR: 22, elbowR: 75, tilt: -3, hitAt: ws(160) }); put(red, x - 1.0, 0, -3.2, { expr: 'content', armR: 30, elbowR: 40 });
      camMove([x - 0.15, 1.9, 4.9], [x + 0.12, 1.35, 3.9], [x + 0.05, 1.75, -2], [x + 0.12, 1.3, -2], 50, 50, easeIO(lt / dur)); fitShadow(x, 1, -2, 10); sunAt = [x - 60, 130, -300];
    } },
  { name: 'S9c sod', start: S(165), inFrames: 0, setup(t, lt, dur) {
      soil(t, { grow: 0.12 + 0.88 * easeIO((t - ws(166)) / (ws(174) - ws(166))) }); applyPreset(0.03); world.wind(t);
      const O = world.soil; O.man.visible = O.ruler.visible = t > ws(170); const pop = ease((t - ws(170)) / 0.25); O.man.scale.setScalar(pop || 0.001); O.ruler.scale.y = pop || 0.001;
      camMove([0.18, 1.0, 5.2], [0.18, -1.42, 5.7], [0.18, 0.62, 0], [0.18, -1.42, 0], 42, 42, easeIO((lt - 0.35) / (dur * 0.72))); fitShadow(0, 0, -1, 8);
    } },
  { name: 'S10 plow it under', start: S(182), inFrames: 0, setup(t, lt, dur) {
      const dry = step(t, ws(185), ws(187)), wind = step(t, ws(187), ws(189));
      soil(t, { cut: 1.02 * clamp01((t - ws(182)) / (ws(185) - ws(182))), wither: dry, lift: (i, d) => Math.max(0, t - (ws(190) - 0.25 + (11 - i) * 0.045 + d * 0.1)) });
      applyPreset(dry, 'day', 'drought'); const O = world.soil; O.man.visible = O.ruler.visible = false; world.wind(t, 0.3);
      if (wind > 0) { applyPreset(wind * 0.35, 'drought', 'dust'); world.dust.set({ c: [0, 1.3, 0.5], box: [7, 2.8, 2], amount: 0.1 * wind, streak: 0.8 * wind, grain: 0.8 * wind, wind: 7, size: 0.9, gsize: 0.012 }, t); }
      const drop = clamp01((t - ws(190) - 0.12) * 5); put(farmer, 1.12, -0.42 * drop, 0.1, { expr: t > ws(186) ? 'worried' : 'content', armL: 20 + 100 * drop, elbowL: 20, armR: 20 + 100 * drop, hitAt: ws(190) + 0.3 });
      const pulse = 1 + 0.22 * dry * (0.5 + 0.5 * Math.sin((t - ws(185)) * 9)); sunAt = [-38, 82, -300]; sunS = 30 * pulse; sunRays = 6;
      camMove([0.05, 0.75, 7.6], [0.05, 0.75, 7.6], [0.05, 0.42, 0], [0.05, 0.42, 0], 46, 46, 0); fitShadow(0, 0, -1, 9);
    } },
  { name: 'S11 the windows go brown', start: S(195), inFrames: 0, setup(t, lt, dur) {
      const k = step(t, ws(204), ws(207) + 0.25, 0.14, 1), br = clamp01((k - 0.25) / 0.75); room(t, { hours: 7.2, stack: 10, k, amber: br, ticks: 0 });
      const lifted = t > ws(200), seen = t > ws(205) + 0.1;
      senators(t, (i) => i === 2 ? { expr: seen ? 'worried' : 'stern', armR: lifted ? 128 : 40, elbowR: lifted ? 22 : 60, armL: 20, elbowL: 40, tilt: seen ? 9 : 0, hitAt: seen ? ws(207) : ws(203) } : { expr: seen ? 'worried' : 'stern', armL: seen ? 85 : 20, elbowL: 45, armR: 20, elbowR: 40, tilt: seen ? (i < 2 ? -10 : 10) : 0, hitAt: ws(207) }); counter(gavel, lifted ? 128 : 40, lifted ? 22 : 60, 1, lifted ? -18 : 0);
      put(ben, BX, BY, BZ, { expr: seen ? 'smug' : 'neutral', armL: 20, elbowL: 60, armR: 20, elbowR: 60 });
      camMove([0.0, 3.1, 5.2], [0.0, 3.45, 2.3], [0.0, 3.25, -2.6], [0.0, 3.95, -3.9], 50, 50, easeIO((lt - 0.5) / (dur - 0.7))); fitShadow(0, 2, 0, 7, ROOM_SUN);
    } },
  { name: 'S12 Kansas has arrived', start: S(208), inFrames: 0, setup(t, lt, dur) {
      room(t, { hours: 7.2, stack: 0, k: 1, amber: 1, ticks: 0.35 + 0.65 * clamp01(lt) }); world.room.lectern.visible = false; world.room.stack.visible = false; senators(t, (i) => ({ expr: 'worried', armL: 20, elbowL: 40, armR: 20, elbowR: 40, tilt: i < 2 ? -9 : 9 }));
      put(ben, BX, BY, BZ, { expr: 'smug', armR: 40, elbowR: 88, armL: 14, tilt: -3, hitAt: ws(210), blink: true }); counter(clump, 40, 88, 1, -4);
      camMove([-0.32, 0.95, 4.75], [-0.32, 0.98, 4.5], [-0.12, 2.25, -0.2], [-0.12, 2.28, -0.2], 52, 52, ease(lt / dur)); fitShadow(0, 2, 0, 7, ROOM_SUN);
    } },
];
function soil(t, { grow = 1, cut = 0, wither = 0, lift = () => 0 } = {}) {
  world.show('soil'); const O = world.soil, R = O.roots; R.grow.value = grow; R.cut.value = cut; R.wither.value = wither; O.sign.visible = cut === 0;
  O.chunks.forEach((m) => { const s = lift(m.userData.i, m.userData.d), q = m.userData; m.position.set(q.x + 3.2 * s * s + 0.5 * s, q.y + 5.5 * s * s + 0.4 * s, -1.5); m.rotation.z = -(1.6 + q.d) * s * s; m.visible = m.position.y < 9; });
  O.tufts.forEach((m) => { const q = m.userData, i = Math.min(11, Math.max(0, Math.round(q.x / 0.42 + 5.5))), c = O.chunks[i], down = cut > (q.x + 2.1) / 4.2 ? 1 : 0; m.position.set(q.x + (c.position.x - c.userData.x), q.y - down * 0.17 + (c.position.y - c.userData.y), m.position.z); m.rotation.z = -down * 1.25 + c.rotation.z + 0.05 * Math.sin(t * 3 + q.x * 3); m.scale.setScalar(down ? 0.8 : 1); m.visible = c.visible; m.material.color.set('#FFFFFF').lerp(_c2.set('#B08A4A'), wither * 0.8 + down * 0.2); m.material.emissiveIntensity = 0.12 * (1 - wither * 0.7); });
}
shots.forEach((s, i) => s.end = i + 1 < shots.length ? shots[i + 1].start : FRAMES / FPS);

// Lens shift (fraction of frame height, + = picture up). Keeps faces and signs out of the caption band without touching the camera moves.
const SHIFT = { S1: 0.065, S6a: 0.09, S7b: -0.055, S7c: 0.1, S8b: 0.065, S11: 0.09, S12: 0.05 };
function setupShot(i, t) {
  resetPose(); const s = shots[i]; world.room.plate.visible = !/^S1[12] /.test(s.name); s.setup(t, t - s.start, s.end - s.start);
  camera.setViewOffset(W, H, 0, (SHIFT[s.name.split(' ')[0]] || 0) * H, W, H);
  cast.forEach((P) => { if (P.root.visible) { animatePuppet(P, t); billboard(P, camera); } });
  const g = world.sun.group; g.position.set(...sunAt); g.scale.setScalar(sunS); g.lookAt(camera.position);
  world.sun.rays.scale.setScalar(sunRays); world.sun.rays.rotation.z = t * 0.06; world.sun.rays.material.opacity = Math.min(1, rays);
  world.sky.position.copy(camera.position); world.clouds.set(cloudOp, cloudCol, t); world.clouds.g.position.x += camera.position.x; world.clouds.g.visible &&= s.name !== 'S8a storm rolling east';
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
