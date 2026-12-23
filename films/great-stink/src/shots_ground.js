// S1a-b, S3a-c, S6c, S8b: street, sewer, Broad Street pump, East End.
import * as E from './engine.js';
import { shot } from './timeline.js';
import { baz, snow, gents, lady, kid, props } from './cast.js';
export { builders } from './sets_ground.js';
const { put, camMove, fitShadow, applyPreset, ease, easeIO, lerp, said, ws, step, sky, ROOM_SUN, SUN_DIR } = E;

// own copies of the hand props, registered so every other shot hides them; hold() pins the grip point (g metres above the prop's centre) to the hand at any arm angle
const mine = (P, kind, side, w, h) => { const m = P.holdProp(kind, side, { w, h }); m.visible = false; props.push(m); return m; };
const lantern = mine(baz, 'lantern', 1, 0.24, 0.42), shovel = mine(baz, 'shovel', 0, 0.45, 0.9), jar = mine(snow, 'jar', 0, 0.21, 0.42), hanky = mine(gents[0], 'hanky', 1, 0.24, 0.24), pail = mine(kid, 'bucket', 0, 0.36, 0.48);
{ const im = hanky.material.map.image, q = im.getContext('2d'); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.24; q.fillStyle = '#5A6690'; q.fillRect(0, 0, im.width, im.height); hanky.material.map.needsUpdate = true; }   // off-white, so the bloom leaves it alone
const hold = (m, arm, elbow, side, g) => { const a = (side ? 1 : -1) * E.d2r(arm + elbow); m.visible = true; m.rotation.z = -a; m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };

export const shots = [
  shot('S1a poster: street over sewer', (t, lt, dur) => {
    const W = E.world; W.show('cutaway'); applyPreset(0); W.cutaway.animate(t);
    put(gents[1], -5.0 + t * 0.1, 0.02, -0.5, { walk: 1.6, expr: 'content' });
    put(gents[0], -4.25 + t * 0.1, 0.02, -0.35, { walk: 1.4, expr: 'smug', armR: 20, elbowR: 60 });
    put(lady, 2.95 + t * 0.08, 0.02, -0.4, { walk: 1.5, expr: 'content' });
    put(gents[2], 4.65 - t * 0.08, 0.02, -0.5, { walk: 1.6, expr: 'neutral' });
    put(baz, 1.25, -6.19, -1.6, { expr: 'happy', armR: 58, elbowR: 58, armL: 24, elbowL: 10 }); hold(lantern, 58, 58, 1, 0.17);
    const u = easeIO(lt / dur * 0.96);
    camMove([0, -0.6, 22.2], [0.35, -5.0, 13.6], [0, -3.5, 0], [0.35, -5.5, 0], 46, 46, u);
    fitShadow(0, 0, -3, 14); sky.at = [-34, 66, -300]; sky.size = 15;
  }),
  shot('S1b in the tunnel', (t, lt, dur) => {
    const W = E.world; W.show('tunnel'); applyPreset(0, 'tunnel', 'tunnel'); W.tunnel.animate(t); const acc = ws(17), a = step(t, acc - 0.12, acc + 0.1);
    put(baz, 0.28, 0.02, 0, { expr: t < acc - 0.03 ? 'happy' : 'awe', armR: lerp(56, 74, a), elbowR: 62, armL: lerp(14, 60, a), elbowL: lerp(10, 80, a), hitAt: acc }); hold(lantern, lerp(56, 74, a), 62, 1, 0.17);
    camMove([0.15, 1.25, 3.2], [0.25, 1.22, 2.8], [0.46, 1.0, 0], [0.47, 1.02, 0], 48, 48, ease(lt / dur)); fitShadow(0, 1, -2, 7, ROOM_SUN);
  }),
  shot('S3a Snow points at the pump', (t, lt, dur) => {
    const W = E.world; W.show('pump'); applyPreset(0); W.pump.animate(t); const p = step(t, ws(48) - 0.1, ws(48) + 0.25);
    put(snow, -0.4, 0, 0.1, { expr: 'stern', armR: lerp(20, 78, p), elbowR: lerp(30, 4, p), armL: 40, elbowL: 88, hitAt: ws(54) }); hold(jar, 40, 88, 0, 0.06);
    put(lady, 1.8, 0, -3.2, { expr: 'worried' });
    camMove([-0.05, 1.3, 5.3], [0.05, 1.25, 4.8], [0.06, 1.05, 0], [0.08, 1.07, 0], 48, 48, ease(lt / dur)); fitShadow(0, 1, -3, 9);
  }),
  shot('S3b the experts wave him off', (t, lt, dur) => {
    const W = E.world; W.show('pump'); applyPreset(0); W.pump.animate(t); const w = Math.sin(t * 13);
    put(snow, -0.98, 0, 0.1, { expr: 'worried', armL: 14, elbowL: 8, armR: 16, tilt: -5 });
    put(gents[1], 1.12, 0, -0.35, { expr: 'laugh', laugh: true, armR: 24, armL: 30, elbowL: 100 });
    put(gents[0], -0.05, 0, 0.1, { expr: 'smug', armL: 92 + 5 * w, elbowL: 48 + 28 * w, armR: 26, elbowR: 100, tilt: 5 });
    put(gents[2], 0.56, 0, -0.75, { expr: 'laugh', laugh: true, armR: 26, elbowR: 100, armL: 18 });
    W.pump.pump.g.visible = false;
    camMove([0, 1.35, 5.6], [0, 1.4, 5.95], [0, 1.05, 0], [0, 1.05, 0], 46, 46, ease(lt / dur)); fitShadow(0, 1, -3, 9);
  }),
  shot('S3c bad air, Doctor', (t, lt, dur) => {
    const W = E.world; W.show('pump'); applyPreset(0); W.pump.animate(t); W.pump.pump.g.visible = false;
    const fl = 6 * Math.sin(t * 7);
    put(gents[0], 0.12, 0, 0, { expr: 'smug', exprTalk: 'smugTalk', talk: said(t, 60, 65), lean: 13, tilt: 6, armR: 48 + fl, elbowR: 76 - fl, armL: 26, elbowL: 92, hitAt: ws(65) }); hold(hanky, 48 + fl, 76 - fl, 1, 0.08);
    put(gents[1], -0.62, 0, -2.0, { expr: 'laugh', laugh: true });
    camMove([-0.18, 0.8, 2.4], [-0.12, 0.82, 2.08], [0.17, 1.08, 0], [0.18, 1.12, 0], 56, 54, ease(lt / dur)); fitShadow(0, 1, -3, 9);
  }),
  shot('S6c only dig once', (t, lt, dur) => {
    const W = E.world; W.show('tunnelBig'); applyPreset(0, 'tunnel', 'tunnel');
    put(baz, 0.25, 0.012, 0, { expr: 'happy', armL: 30, elbowL: 12, armR: 30, elbowR: 105, hitAt: ws(155) }); hold(shovel, 30, 12, 0, 0.12);
    camMove([0.3, 0.75, 5.6], [0.3, 0.8, 6.5], [0.25, 1.35, 0], [0.25, 1.45, 0], 54, 54, ease(lt / dur)); fitShadow(0, 1, -2, 9, ROOM_SUN);
  }),
  shot('S8b still waiting for its pipes', (t, lt, dur) => {
    const W = E.world; W.show('eastend'); applyPreset(0, 'gloom', 'gloom'); W.eastend.animate(t); W.eastend.sign.position.set(-0.32, 1.98, -1.6);
    put(kid, -0.12, 0, 0, { expr: 'worried', armL: 14, elbowL: 6, armR: 10, tilt: -3 }); hold(pail, 14, 6, 0, 0.19);
    W.dust.set({ c: [0, 0.7, -1.5], box: [9, 1.4, 4], amount: 0.1, wind: 0.35, size: 1.5, color: '#B9BC86' }, t);
    camMove([0.25, 0.8, 4.3], [0.2, 0.8, 3.8], [0.18, 1.05, 0], [0.15, 1.04, 0], 53, 52, easeIO(lt / dur) * 0.6 + 0.4 * (lt / dur)); fitShadow(0, 1, -3, 9);
  }),
];
