// S2a, S2b and S4a–S4d: the river that fed the city its own sewage, and the summer it stank.
import * as E from './engine.js';
import { THREE } from './kit.js';
import { shot } from './timeline.js';
import { gents, lady, waterman, boatman, newsboy, prop, props } from './cast.js';
import { buildThames, buildIntake, buildWestminster, buildNewsStreet } from './sets_river.js';
import { animatePuppet, billboard } from './puppets.js';
const { put, counter, camMove, fitShadow, applyPreset, ease, easeIO, lerp, ws, step, sky, clamp01, camera } = E;

export const builders = { thames: buildThames, intake: buildIntake, westminster: buildWestminster, newsstreet: buildNewsStreet };
const GREEN = { color: '#B7D04A', gcolor: '#6E8A1E' }, _h = new THREE.Vector3();
// World position of a hand once the pose is applied (for things that hang from it).
const handAt = (P, side, t) => { animatePuppet(P, t); billboard(P, camera); P.root.updateMatrixWorld(true); return P.arms[side].hand.getWorldPosition(_h); };

// Arm angles that put a hand at (dx, dy) metres from the shoulder (screen-right arm, elbow bent outward).
const reach = (dx, dy, L = 0.21) => { const d = Math.min(Math.hypot(dx, dy), 2 * L - 0.001), base = Math.atan2(dx, -dy), b = Math.acos(d / (2 * L)); let a = base - b; if (dx < 0.06 && base < 0) a += 2 * Math.PI; const k = 180 / Math.PI; return [a * k, 2 * b * k]; };
// Hold a prop upright (plus rot degrees) with its centre dx, dy from the hand, measured on screen.
const grip = (p, a, e, dx, dy, rot = 0) => { const q = -(a + e) * Math.PI / 180; p.visible = true; p.rotation.z = q + rot * Math.PI / 180; p.position.x = dx * Math.cos(q) - dy * Math.sin(q); p.position.y = dx * Math.sin(q) + dy * Math.cos(q); };

// Own copy of the lady's glass, so its size and grip never leak into other modules' shots.
const glass = lady.holdProp('jar', 1, { w: 0.2, h: 0.4, y: -0.02 }); glass.visible = false; props.push(glass);

export const shots = [
  shot('S2a outflows pour into the Thames', (t, lt, dur) => {
    const W = E.world.thames; E.world.show('thames'); applyPreset(0.04); W.animate(t, 0.4);
    W.stink.set({ amount: 0 }, t); W.fish.forEach((f, i) => { f.visible = true; f.position.set(i ? 2.2 : 0.9, 0.1 + 0.03 * Math.sin(t * 2 + i), i ? -5.2 : -1.4); f.quaternion.copy(camera.quaternion); f.rotateZ(0.12 * Math.sin(t * 2 + i * 2)); });
    W.boat.position.set(1.5, 0.19 + 0.04 * Math.sin(t * 2), -8.6 - lt * 0.3); W.boat.rotation.set(0.03 * Math.sin(t * 1.7), 1.25, 0);
    put(boatman, 1.5, 0.12 + 0.04 * Math.sin(t * 2), -8.6 - lt * 0.3, { expr: 'content', armR: 42 + 14 * Math.sin(t * 3), elbowR: 30, armL: 20, elbowL: 50 }); grip(prop.boatOar, 42 + 14 * Math.sin(t * 3), 30, 0, -0.1, 18);
    const y = W.wallTop + 0.01;
    put(gents[1], -5.0, y, -4.6 + lt * 0.35, { expr: 'content', walk: 1.7, armR: 10 }); put(lady, -5.7, y, -4.2 + lt * 0.35, { expr: 'content', walk: 1.7 });
    put(gents[2], -5.2, y, -10.5 - lt * 0.3, { expr: 'smug', walk: 1.6 }); put(gents[0], -5.0, y, -16.5 + lt * 0.3, { expr: 'smug', walk: 1.6 });
    camMove([3.3, 4.6, 9.5], [1.5, 3.7, 3.4], [-1.9, 2.5, -8], [-1.7, 2.5, -14], 54, 52, easeIO(lt / dur)); fitShadow(0, 1, -8, 22); sky.at = [90, 110, -260];
  }, { shift: 0.0 }),

  shot('S2b the drinking-water quay', (t, lt, dur) => {
    const W = E.world.intake, u = ease(lt / dur), y = W.top; E.world.show('intake'); applyPreset(0.08); W.animate(t, 0.6);
    camMove([0.12, 1.75, 6.6], [0.05, 2.25, 6.0], [0, 1.75, 0], [0, 2.2, 0], 48, 46, u);
    const haul = Math.sin(t * 5) * 4; put(waterman, -0.8, y, 0.0, { expr: 'content', armR: 62 + haul, elbowR: -10, armL: 30, elbowL: 60, tilt: -5 });
    W.hang(handAt(waterman, 1, t), lerp(0.02, 0.62, easeIO((lt - 0.35) / 1.5)) + 0.015 * Math.sin(t * 6));
    const sip = easeIO((t - ws(36)) / 0.4) * (1 - easeIO((t - ws(40) - 0.1) / 0.2)), gulp = t > ws(40) + 0.12, [a, e] = reach(lerp(0.2, -0.05, sip), lerp(0.04, 0.16, sip));
    put(lady, 0.42, y, 0.0, { expr: gulp ? 'sick' : 'content', armR: a, elbowR: e, tilt: gulp ? 3 : -5 * sip, hitAt: ws(40) + 0.12 }); grip(glass, a, e, 0.02, 0.05, 62 * sip);
    fitShadow(0, 1.5, -1, 7);
  }),

  shot('S4a the river starts to cook', (t, lt, dur) => {
    const W = E.world.westminster, k = easeIO((t - ws(68)) / (ws(76) - ws(68))), boil = step(t, ws(72), ws(79)); E.world.show('westminster'); applyPreset(k); W.animate(t, 0.25 + 0.75 * k, boil);
    W.fog.set({ op: 0 }); W.stink.set({ c: [0, 0, -8], box: [22, 1, 28], amount: boil, size: 2.3, rise: 4.2, life: 3 }, t);
    W.boat.position.set(-2.2 + lt * 0.12, 0.24 + 0.05 * Math.sin(t * 2), -3.5); W.boat.rotation.set(0.04 * Math.sin(t * 1.8), 0.25, 0.03 * Math.sin(t * 1.5));
    put(boatman, -2.2 + lt * 0.12, 0.17 + 0.05 * Math.sin(t * 2), -3.5, { expr: k > 0.6 ? 'worried' : 'content', armR: 40, elbowR: 40 }); grip(prop.boatOar, 40, 40, 0, -0.1, 16);
    const z = W.nearZ + 1.0, e = k > 0.75 ? 'worried' : 'content'; put(gents[1], 0.95, W.nearY, z, { expr: e, armR: 30, elbowR: 110 }); put(lady, 1.95, W.nearY, z + 0.1, { expr: e });
    E.world.dust.set({ c: [0, 3, -14], box: [40, 6, 30], amount: 0.25 * boil, wind: 0.6, size: 6, ...GREEN }, t);
    camMove([0.4, 4.2, 18.5], [0.2, 7.4, 21.5], [0.4, 9.2, -20], [0.4, 8.2, -20], 56, 60, easeIO(lt / dur)); fitShadow(0, 6, -24, 46); sky.at = [-13, 104, -290]; sky.size = 26;
  }),

  shot('S4b the boatmen gag', (t, lt, dur) => {
    const W = E.world.thames, B = [3.2, 0, -4]; E.world.show('thames'); applyPreset(0.9); W.animate(t, 1);
    const rock = 0.05 * Math.sin(t * 2.6), hit = clamp01((t - ws(83)) / 0.12);
    W.boat.position.set(B[0], 0.24 + rock * 0.5, B[2]); W.boat.rotation.set(rock, -0.12, rock * 0.4);
    put(boatman, B[0] - 0.12, 0.17 + rock * 0.5, B[2], { expr: hit ? 'gag' : 'sick', armR: 34, elbowR: 38, armL: 28, elbowL: lerp(30, 115, hit), tilt: lerp(4, -13, hit) + 2 * Math.sin(t * 16) * hit, lean: 10 * hit, hitAt: ws(83) }); grip(prop.boatOar, 34, 38, 0, 0.1, 5);
    W.fish[0].visible = W.fish[1].visible = true; W.fish[0].position.set(B[0] - 0.55, 0.09, B[2] + 1.15); W.fish[1].position.set(B[0] + 0.5, 0.07, B[2] + 1.5); W.fish.forEach((f, i) => { f.quaternion.copy(camera.quaternion); f.rotation.z = 0.12 * Math.sin(t * 2 + i * 2); });
    W.stink.set({ c: [B[0], 0.1, B[2] - 0.9], box: [2.6, 0.4, 1.2], amount: 0.75, size: 0.85, rise: 1.5, life: 2.4 }, t);
    E.world.dust.set({ c: [B[0], 1, B[2] - 4], box: [9, 3, 4], amount: 0.22, wind: 0.8, size: 1.8, ...GREEN }, t);
    camMove([B[0] + 0.2, 1.25, B[2] + 3.5], [B[0] + 0.1, 1.35, B[2] + 2.8], [B[0] + 0.06, 1.08, B[2]], [B[0] + 0.04, 1.16, B[2]], 48, 46, ease(lt / dur)); fitShadow(B[0], 1, B[2] - 2, 9);
  }),

  shot('S4c THE GREAT STINK', (t, lt, dur) => {
    const W = E.world.newsstreet; E.world.show('newsstreet'); applyPreset(0.7);
    const wave = 3 * Math.sin(t * 9), a = 96 + wave; put(newsboy, -0.42, 0, 0, { expr: 'talk', armR: a, elbowR: 26, armL: 26, elbowL: 50, tilt: 5, hitAt: ws(90) }); prop.news.scale.setScalar(1.5); grip(prop.news, a, 26, 0.34, 0.12, wave * 0.5);
    put(gents[2], -1.0 + lt * 0.25, 0.16, -5.7, { expr: 'sick', walk: 2, armR: 40, elbowR: 118 }); counter(prop.hankies[2], 40, 118, 1); put(lady, 1.3 - lt * 0.2, 0.16, -5.9, { expr: 'sick', walk: 2 });
    W.stink.set({ c: [0, 0.2, -3.2], box: [4.6, 0.4, 2.5], amount: 1, size: 1.0, rise: 2.0, life: 2.8 }, t); E.world.dust.set({ c: [0, 1.4, -4], box: [8, 3, 3], amount: 0.2, wind: 0.8, size: 1.8, ...GREEN }, t);
    camMove([0.05, 1.2, 3.5], [0.0, 1.24, 2.95], [0.02, 1.0, 0], [0.0, 1.04, 0], 48, 46, easeIO((t - ws(87)) / 0.8)); fitShadow(0, 1, -3, 9);
  }),

  shot('S4d the stink rolls to Parliament', (t, lt, dur) => {
    const W = E.world.westminster, u = lt / dur; E.world.show('westminster'); applyPreset(1); W.animate(t, 1, 1); W.boat.position.y = -20;
    W.fog.set({ front: lerp(-23, -40, ease(u)), h: lerp(3.5, 15, easeIO(u)), depth: lerp(13, 24, u), size: lerp(5, 7.5, u) }, t * 2.2); W.stink.set({ c: [0, lerp(1, 5, u), lerp(-20, -36, ease(u))], box: [24, 3, 5], amount: 0.6, size: 3, rise: 5, life: 2.2 }, t);
    for (const [i, x] of [[1, -3.2], [2, 0.2], [0, 2.4]]) put(gents[i], x + lt * (i === 1 ? -0.5 : 0.4), W.terraceY, W.facadeZ + 3.6, { expr: 'worried', walk: 4, armR: 130, armL: 130 });
    camMove([-3, 7.5, 6], [-2, 10, -2], [1, 11, -46], [2, 12.5, -46], 56, 54, ease(u)); fitShadow(0, 8, -40, 34); sky.at = [-28, 128, -290]; sky.size = 26;
  }),
];
