// S7a-S7d (how fixing a smell stopped a plague) and S8a (the 1866 map).
import * as E from './engine.js';
import { shot } from './timeline.js';
import { baz, snow, kid, lady, newsboy, waterman, prop, props } from './cast.js';
import { buildCourt, buildSection, buildBooths, buildLondonMap, SEC, germ, wriggle } from './sets_diagram.js';
const { put, counter, camMove, fitShadow, applyPreset, ease, easeIO, clamp01, lerp, step, ws, d2r } = E;
export const builders = { court: buildCourt, section: buildSection, booths: buildBooths, londonmap: buildLondonMap };

// clean glasses for the people at the taps, registered with the film's props so every other shot hides them
const ladyClean = lady.holdProp('jarClean', 1, { w: 0.16, h: 0.32, y: -0.02 }), waterClean = waterman.holdProp('jarClean', 1, { w: 0.2, h: 0.4, y: -0.02 }), boyClean = newsboy.holdProp('jarClean', 1, { w: 0.2, h: 0.4, y: -0.02 });
props.push(ladyClean, waterClean, boyClean);
// germs swimming inside the kid's glass, shown only in S7a
const inGlass = [[-0.035, -0.02], [0.04, -0.1], [-0.02, -0.16]].map(([x, y]) => { const m = germ(0.105, x, y, 0.012); m.visible = false; prop.kidGerm.add(m); return m; });

const T_CATCH = ws(175), T_DOWN = ws(187), T_TAPS = ws(191);
const DIST = 1 / (2 * Math.tan(d2r(21)));                                         // camera distance per metre of frame height at FOV 42
const frame = (cx, cy, h, up = 1.5) => { const d = h * DIST; camMove([cx, cy + up, d], [cx, cy + up, d], [cx, cy, 0], [cx, cy, 0], 42, 42, 0); };

export const shots = [
  shot('S7a germs in the glass', (t, lt, dur) => {
    const w = E.world.court; E.world.show('court'); applyPreset(0.12, 'day', 'stink'); w.animate(t);
    const k = step(t, ws(156), ws(161)), arm = lerp(26, 34, k), el = lerp(118, 124, k);
    put(kid, -0.12, 0, 0, { expr: 'worried', armR: arm, elbowR: el, armL: 14, elbowL: 12, tilt: -5 }); counter(prop.kidGerm, arm, el, 1, 0);
    inGlass.forEach((m, i) => { m.visible = true; wriggle(m, t, i, [-0.035, 0.04, -0.02][i], [-0.03, -0.085, -0.135][i]); });
    const P = [[0.2, 1.3, 0.1], [0.34, 1.16, 0.08], [0.02, 1.36, 0.06], [0.38, 1.36, -0.02]]; w.loose.forEach((m, i) => { const q = ease((lt - 0.15 - i * 0.22) / 0.35); m.visible = q > 0.01; wriggle(m, t, i + 3, P[i][0], P[i][1] - (1 - q) * 0.15, q); m.position.z = P[i][2]; });
    camMove([0.06, 1.0, 2.2], [0.05, 1.02, 1.78], [0.02, 0.84, 0], [0.03, 0.87, 0], 46, 46, ease(lt / dur)); fitShadow(0, 0.8, -1, 3.5);
  }),
  shot('S7b sewage to cup', (t, lt, dur) => {
    const w = E.world.section; E.world.show('section'); applyPreset(1, 'day', 'diagram'); w.set(t, { labels: 1 });
    const drink = step(t, ws(171) - 0.35, ws(171)), ill = t > ws(171) + 0.3, a = lerp(30, 42, drink), e = lerp(70, 108, drink);
    put(lady, 1.7, 0, 0.12, { expr: ill ? 'sick' : 'content', armR: a, elbowR: e, hitAt: ws(171) + 0.3, tilt: ill ? 5 : 0 }); counter(prop.ladyGlass, a, e, 1, 0);
    const u = easeIO(lt / (dur * 0.92)); frame(lerp(-0.82, 0.12, u), lerp(-0.62, -0.75, u), lerp(5.0, 8.2, u)); fitShadow(0, 0, -1, 7, E.ROOM_SUN);
  }),
  shot('S7c the sewer catches it', (t, lt, dur) => {
    const w = E.world.section; E.world.show('section'); applyPreset(1, 'day', 'diagram');
    const run = easeIO((t - T_CATCH - 0.15) / (T_DOWN + 0.35 - T_CATCH)), cx = lerp(0.12, 8.0, run) + 0.1 * clamp01((t - T_DOWN) / 1.6);
    const head = t < T_CATCH - 0.12 ? null : lerp(SEC.tx0, SEC.drain + 0.3, clamp01((t - T_CATCH + 0.12) / 0.2)) + run * 11.6 + clamp01((t - T_CATCH) / 0.5) * 1.1 + Math.max(0, t - T_DOWN - 0.35) * 1.5;
    w.set(t, { front: lerp(SEC.tx0 - 0.1, 11, clamp01((t - 46.42) / 1.15)), gate: ease((t - T_CATCH + 0.1) / 0.14), tGate: T_CATCH, dirt: 1 - clamp01((t - T_CATCH - 0.1) / 0.7), mainDirt: 1 - clamp01((t - T_CATCH - 0.35) / 0.8), head, labels: 1 - clamp01((lt - 0.05) / 0.2) });
    const come = clamp01(lt / 0.7); put(baz, lerp(-2.75, -1.24, ease(come)), 0, 0.1, { walk: come < 0.9 ? 1.6 : 0, expr: t > T_CATCH ? 'happy' : 'content', armL: 30, elbowL: 40, armR: 70, elbowR: 40, hitAt: T_CATCH });
    const well = t > T_CATCH + 0.5; put(lady, 1.7, 0, 0.12, { expr: well ? 'happy' : 'sick', armR: 42, elbowR: 108 - 8 * ease(lt / 0.3) }); counter(well ? ladyClean : prop.ladyGlass, 42, 100, 1);
    put(newsboy, 4.7, 0, 0.12, { expr: 'content', armR: 42, elbowR: 100 }); counter(boyClean, 42, 100, 1);
    const up = step(t, T_TAPS - 0.3, T_TAPS), a = lerp(24, 60, up), e = lerp(70, 100, up); put(waterman, 7.12, 0, 0.12, { expr: t > T_TAPS ? 'happy' : 'content', armR: a, elbowR: e, hitAt: T_TAPS }); counter(waterClean, a, e, 1);
    const h = lerp(8.2, 7.9, ease(lt / dur)); frame(cx, lerp(-0.75, -0.95, ease(lt / 0.8)), h); fitShadow(cx, 0, -1, 7, E.ROOM_SUN);
  }),
  shot('S7d stink and germ', (t, lt, dur) => {
    const w = E.world.booths; E.world.show('booths'); applyPreset(0.6, 'room', 'diagram');
    const sw = Math.sin((t - 51.6) * 5.2), a = 142 + 16 * sw; put(baz, -0.64, 0, 0, { expr: t < ws(198) ? 'happy' : 'worried', armR: a, elbowR: 18, armL: 34, elbowL: 40, tilt: -6 * sw }); counter(prop.bazNet, a, 18, 1, -30 - 9 * sw);
    w.wisp.position.set(-0.33 - 0.09 * Math.sin((t - 51.6) * 5.2 - 0.9), 1.8 + 0.06 * Math.sin(t * 9), 0.14); w.wisp.rotation.z = 0.2 * Math.sin(t * 6);
    const T = ws(201), k = clamp01((t - T) / 0.1); put(snow, 0.53, 0, 0, { expr: t >= T ? 'content' : 'stern', armL: 22, elbowL: 118, armR: t >= T ? 40 : 14, elbowR: t >= T ? 100 : 8, hitAt: T }); counter(prop.snowClean, 22, 118, 0);
    wriggle(w.germ, t >= T ? T : t, 2, 0.56, 1.82, 1); w.cross.visible = k > 0; w.cross.position.set(0.56, 1.82, 0.18); w.cross.scale.setScalar(lerp(1.9, 1, k)); if (t >= T) w.germ.scale.setScalar(lerp(1, 0.82, k));
    camMove([0, 1.15, 4.15], [0, 1.15, 3.9], [0, 0.98, 0], [0, 1.0, 0], 46, 46, ease(lt / dur)); fitShadow(0, 1, 0, 4, E.ROOM_SUN);
  }),
  shot('S8a the 1866 map', (t, lt, dur) => {
    const w = E.world.londonmap; E.world.show('londonmap'); const T = ws(209), sick = step(t, T, T + 0.45); applyPreset(0.35 * sick, 'diagram', 'gloom'); w.set(t, { sick, tHit: T }); w.year.scale.setScalar(Math.max(0.001, step(t, ws(207) - 0.12, ws(207) + 0.08) * (1 - ease((t - 55.85) / 0.25)))); w.year.visible = w.year.scale.x > 0.01;
    const u = 0.12 * clamp01(lt / dur) + 0.88 * easeIO((t - 55.1) / 1.7); camMove([0.1, 11.6, 7.2], [2.2, 5.6, 3.3], [0.1, 0, -0.9], [2.1, 0, -1.15], 48, 44, u); fitShadow(0.6, 0, -1, 9, E.ROOM_SUN);
    E.world.dust.set({ c: [2.1, 0.5, -1.6], box: [2.8, 0.7, 2.4], amount: 0.45 * sick, wind: 0.25, size: 0.6, color: '#8FA83A' }, t);
  }),
];
