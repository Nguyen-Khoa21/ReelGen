// S4e-S6b: the stink gets into Parliament, the MPs' remedies, the money, and Bazalgette's doubled pipe.
import { THREE } from './kit.js';
import * as E from './engine.js';
import { INK } from './puppets.js';
import { shot } from './timeline.js';
import { baz, gents, clerk, prop, props } from './cast.js';
import { buildCommons, buildLobby, buildBill, buildDrafting, buildDrawing } from './sets_interior.js';
const { put, counter, camMove, fitShadow, applyPreset, ease, easeIO, clamp01, lerp, ws, ROOM_SUN, FPS } = E;

export const builders = { commons: buildCommons, lobby: buildLobby, bill: buildBill, drafting: buildDrafting, drawing: buildDrawing };

// Handkerchiefs fixed to the face (children of the head, so they never drift off it), and a loose pencil for the drawing.
const mask = gents.map((P, i) => { const m = prop.hankies[i].clone(); m.visible = false; m.scale.set(i % 2 ? 1.32 : 1.72, 1.32, 1); m.position.set(i === 0 ? -0.012 : 0.01, 0.085, 0.009); m.rotation.z = 0.05 * (i % 2 ? 1 : -1); P.headG.add(m); props.push(m); return m; });
// the puppet's own arm passes behind its head, so the forearm and fist holding the handkerchief are drawn again in front
const inkMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.DoubleSide });
const grip = gents.map((P) => { const g = new THREE.Group(), a = [0.1, 0.1], b = [0.309, 0.071], len = Math.hypot(b[0] - a[0], b[1] - a[1]); const l = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.024, 0.024), inkMat); l.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); l.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); const f = new THREE.Mesh(new THREE.CircleGeometry(0.019, 20), inkMat); f.position.set(a[0], a[1], 0); g.add(l, f); g.position.z = 0.013; g.visible = false; P.headG.add(g); props.push(g); return g; });
// pins a prop's grip point (g above its centre) to the hand at any arm angle
const hold = (m, arm, elbow, side, g, extra = 0) => { const r = (side ? -1 : 1) * E.d2r(arm + elbow) + E.d2r(extra); m.visible = true; m.rotation.z = r; m.position.set(g * Math.sin(r), -g * Math.cos(r), 0.006); };
const pencil = prop.bazPencil.clone(); pencil.visible = false; pencil.scale.setScalar(3.4); E.scene.add(pencil); props.push(pencil);
const toNose = { armR: 130, elbowR: 132 };                                      // forearm folded up so the hand pinches the handkerchief's corner
const showMask = (i, on) => { mask[i].visible = grip[i].visible = on; grip[i].rotation.z = -gents[i].headG.rotation.z; };   // the arm does not tilt with the head
const masked = (i, x, y, z, pose = {}) => { put(gents[i], x, y, z, { expr: 'worried', ...toNose, ...pose }); showMask(i, true); };

export const shots = [
  shot('S4e stink curls into the chamber', (t, lt, dur) => {
    const W = E.world; W.show('commons'); applyPreset(0.85, 'room', 'sickroom'); W.commons.benches(false); W.commons.soak(0); W.commons.slosh(0, [0, 0, 0], [0, 0, 0]);
    put(gents[1], -0.74, 0.43, -1.12, { expr: 'awe', tilt: 6, armL: 60, elbowL: 70, armR: 20, elbowR: 30 }); put(gents[0], 0.02, 0.43, -0.99, { expr: lt > 0.55 ? 'sick' : 'awe', tilt: -5, armL: 70, elbowL: 60, armR: 70, elbowR: 60, hitAt: ws(101) }); put(gents[3], 0.78, 0.43, -1.12, { expr: 'worried', tilt: -8, armR: 95, elbowR: 95 });
    const k = (d) => 0.42 + 0.58 * ease((lt + 0.1 - d) / 0.95);
    W.commons.wisps([{ a: [-0.1, 2.0, -2.9], b: [-0.62, 2.2, -0.95], k: k(0), w: 0.075, amp: 0.15, curl: 0.2, ph: 0 }, { a: [0.15, 2.3, -2.9], b: [0.5, 2.5, -1.0], k: k(0.08), w: 0.075, amp: 0.16, curl: 0.21, ph: 2 }, { a: [0, 2.6, -2.95], b: [-0.3, 2.95, -1.5], k: k(0.16), w: 0.06, amp: 0.13, curl: 0.2, ph: 4 }], t);
    W.dust.set({ c: [0, 2.3, -1.8], box: [3.4, 1.8, 1.6], amount: 0.22, wind: 0.5, size: 0.7, color: '#B9CC4A' }, t);
    camMove([0, 1.75, 3.9], [0, 1.85, 3.3], [0, 2.12, -1.5], [0, 2.12, -1.5], 50, 50, ease(lt / dur)); fitShadow(0, 1.5, -1.5, 5, ROOM_SUN);
  }, { shift: 0.07 }),

  shot('S5a lime on the curtains', (t, lt, dur) => {
    const W = E.world; W.show('commons'); applyPreset(0.7, 'room', 'sickroom'); W.commons.benches(true); W.commons.wisps([], t);
    const T0 = ws(105) - 0.32, sw = clamp01((t - T0) / 0.3), back = clamp01((t - T0 - 0.42) / 0.5), arm = lerp(-28, 74, easeIO(sw)) - 34 * easeIO(back), el = lerp(4, 26, sw);
    const x = 0.42; put(clerk, x, 0.43, -1.1, { expr: sw > 0.5 ? 'happy' : 'stern', armR: arm, elbowR: el, armL: 30 + 25 * sw, elbowL: 40, tilt: -6 * sw, hitAt: T0 + 0.3 }); hold(prop.clerkLime, arm, el, 1, 0.19, -58 * Math.sin(Math.PI * clamp01((t - T0 - 0.12) / 0.62)));
    W.commons.slosh(clamp01((t - T0 - 0.24) / 0.6), [x + 0.45, 1.31, -1.05], [1.2, 2.35, -2.2]); W.commons.soak(0.86 * ease((t - T0 - 0.4) / 1.6));
    masked(1, 1.74, 0.43, -1.1, { expr: 'awe', tilt: 5, armL: 20 });
    camMove([1.02, 1.75, 2.75], [1.06, 1.85, 2.4], [1.05, 1.75, -1.6], [1.08, 1.8, -1.6], 48, 48, ease(lt / dur)); fitShadow(1, 1.5, -1.5, 5, ROOM_SUN);
  }, { shift: 0.05 }),

  shot('S5b row of handkerchiefs', (t, lt, dur) => {
    const W = E.world; W.show('commons'); applyPreset(1, 'room', 'sickroom'); W.commons.benches(false); W.commons.soak(1); W.commons.slosh(0, [0, 0, 0], [0, 0, 0]);
    const on = (i) => t > ws(110) + 0.07 * i;                                   // handkerchiefs go up one after another on "press"
    [[2, -0.27, 0.43, -1.3], [4, 0.27, 0.47, -1.32], [1, -0.47, 0.43, -0.9], [0, 0.02, 0.43, -0.72], [3, 0.5, 0.43, -0.92]].forEach(([i, x, y, z], n) => { const P = gents[i]; put(P, x, y + (n < 2 ? 0.42 : 0), z, { expr: 'worried', ...(on(n) ? toNose : { armR: 60, elbowR: 100 }), hitAt: ws(110) + 0.07 * n, tilt: (n % 2 ? 4 : -4) + 2.5 * Math.sin(t * 5 + n) }); showMask(i, on(n)); });
    W.commons.wisps([{ a: [-1.4, 2.25, -1.2], b: [0.1, 2.5, -1.1], k: 0.55 + 0.45 * lt / dur, w: 0.045, amp: 0.09, curl: 0.12, ph: 1 }], t);
    W.dust.set({ c: [0, 2.1, -2.1], box: [3, 1.4, 0.6], amount: 0.2, wind: 0.5, size: 0.5, color: '#B9CC4A' }, t);
    camMove([0.0, 1.62, 1.55], [0.02, 1.64, 1.3], [0.02, 1.66, -0.9], [0.02, 1.68, -0.9], 46, 46, ease(lt / dur)); fitShadow(0, 1.5, -1.2, 4, ROOM_SUN);
  }, { shift: 0.08 }),

  shot('S5c off to Oxford', (t, lt, dur) => {
    const W = E.world; W.show('lobby'); applyPreset(0.6, 'room', 'sickroom'); W.lobby.post.position.set(0.1, 0, -1.15); W.lobby.ox.rotation.z = 0.05 * Math.exp(-lt * 3) * Math.sin(lt * 16);
    const pt = 118 + 4 * Math.sin(t * 9); put(gents[0], -0.4, 0, -0.45, { expr: 'smug', armR: pt, elbowR: 8, armL: 20, elbowL: 30, tilt: 4, hitAt: ws(121) });
    put(gents[1], 0.62, 0, -0.55, { expr: 'content', armL: 10, elbowL: 4, armR: 30, elbowR: 60, tilt: 5 + 5 * Math.sin(t * 6) }); counter(prop.gentBag, 10, 4, 0);
    put(gents[3], -0.98, 0, -1.2, { expr: 'worried', armL: 8, elbowL: 4, tilt: -4 }); counter(prop.gent2Bag, 8, 4, 0);
    W.lobby.wisps([{ a: [-1.5, 1.7, -2.9], b: [-0.95, 2.75, -1.75], k: 0.6 + 0.4 * lt / dur, w: 0.05, amp: 0.1, curl: 0.13, ph: 3 }], t);
    camMove([-0.1, 1.35, 4.0], [0.02, 1.5, 3.6], [-0.02, 1.5, -0.6], [0.0, 1.55, -0.6], 48, 48, ease(lt / dur)); fitShadow(0, 1.3, -1, 5, ROOM_SUN);
  }, { shift: 0.05 }),

  shot('S5d the money is stamped', (t, lt, dur) => {
    const W = E.world; W.show('bill'); applyPreset(0); const d = clamp01((t - ws(122)) / (ws(126) - 0.18 - ws(122))) * 17, day = Math.min(18, 1 + Math.floor(d)), hit = t - ws(128);
    W.bill.set({ day, flip: day < 18 ? d % 1 : clamp01((t - (ws(126) - 0.18)) / 0.12) % 1, hit });
    const push = 0.08 * ease(lt / 1.2) + 0.92 * ease(hit / 0.3) + 0.12 * Math.max(0, hit), sh = hit >= 0 ? 0.022 * Math.exp(-hit * 12) : 0;
    camMove([0.0, 1.93, 5.3], [0.06, 1.52, 4.0], [0.0, 1.9, 0], [0.06, 1.48, 0], 42, 42, push); E.camera.position.x += sh * Math.sin(hit * 95); E.camera.position.y += sh * Math.cos(hit * 80); fitShadow(0, 1.5, 0, 4, ROOM_SUN);
  }, { shift: 0.08 }),

  shot('S6a Bazalgette at the drafting table', (t, lt, dur) => {
    const W = E.world; W.show('drafting'); applyPreset(0); W.drafting.flicker(t); const sk = 6 * Math.sin(t * 13);
    put(baz, 0.0, 0.2, -0.5, { expr: t > ws(135) && t < ws(136) ? 'content' : 'neutral', armR: 82 + sk, elbowR: -48, armL: 56, elbowL: 52, tilt: -5, lean: 8, hitAt: ws(135) }); hold(prop.bazPencil, 82 + sk, -48, 1, 0.05, -24); hold(prop.bazDividers, 56, 52, 0, 0.17);
    camMove([0.18, 1.75, 3.5], [0.06, 1.85, 2.95], [0.06, 1.68, -0.6], [0.04, 1.62, -0.5], 46, 46, easeIO(lt / dur)); fitShadow(0, 1.2, -0.6, 4, ROOM_SUN);
  }, { shift: 0.04 }),

  shot('S6b the pipe, doubled', (t, lt, dur) => {
    const W = E.world; W.show('drawing'); applyPreset(0); const D = W.drawing, c1 = 0.18 + 0.82 * easeIO((t - (ws(138) - 0.1)) / 0.5), a1 = ease((t - ws(139)) / 0.4), T2 = ws(147) - 0.26, cross = clamp01((t - (T2 - 0.3)) / 0.26), c2 = easeIO((t - T2) / 0.3), pop = ease((t - ws(147) - 0.02) / 0.14);
    D.set({ c1, a1, cross, c2, pop });
    let p = t < ws(139) - 0.05 ? D.tip(c1, D.R1) : t < T2 - 0.3 ? D.at(D.CX + D.R1 * a1 + 40, D.CY + D.R1 + 70) : c2 > 0 ? D.tip(c2, D.R2) : (() => { const s = 215, u = cross * 2 % 1.0001, k2 = cross >= 0.5; return D.at(D.CX + (k2 ? 1 : -1) * (s - 2 * s * (cross >= 1 ? 1 : u)), D.CY - s + 2 * s * (cross >= 1 ? 1 : u)); })();
    pencil.visible = true; const off = ease((t - ws(147) - 0.02) / 0.2); p = [p[0] + 0.7 * off, p[1] + 1.3 * off]; const q = 0.6; pencil.position.set(p[0] + Math.sin(q) * 0.345, p[1] + Math.cos(q) * 0.345, 0.16); pencil.rotation.z = -q;
    const z = 0.55 * ease(lt / dur) + 0.45 * easeIO((t - T2) / 0.5); camMove([0, 1.5, 4.35], [0, 1.5, 4.0], [0, 1.5, 0], [0, 1.5, 0], 42, 42, z); fitShadow(0, 1.5, 0, 4, ROOM_SUN);
  }, { shift: 0.115 }),
];
