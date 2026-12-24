// Shorthands for this film's own sets.
import { W, day, fitShadow, clamp01, hold, ease } from './shotkit.js';
import { HIGH } from './shot_tools.js';
import * as C from './cast.js';
export { at, hang } from './cards.js';
export const u01 = (t, a, d) => clamp01((t - a) / d);
export const gift = (t, list, lt, v = 0.15) => list.forEach(([x, z, k, f], i) => W.song.ship('ta', i, x + v * (f ? -1 : 1) * lt, HIGH, z, { k, flip: !!f, row: 1, bob: 0.05, sail: 1, crew: 1, tilt: 0.02 * Math.sin(t * 2 + i) }, t));
const M = new Map(); for (const P of [C.s1, C.s2, C.s3, C.s4, C.s5, C.m1, C.m2, C.m3, C.m4, C.m5, C.lt1]) M.set(P, C.mine(P, 'spear', 1, 0.17, 1.9));
// the pose that goes with a spear held upright, and the spear itself
export const SP = { armR: 62, elbowR: 118, armL: 14 };
export const spear = (...list) => list.forEach((P) => hold(M.get(P), 62, 118, 1, 0.1, 0));
export const spearMesh = (P) => M.get(P);
// a painted card as a hand prop: it follows the hand like the spear does
export const handCard = (P, from, w, h, side = 1) => { const m = C.mine(P, 'spear', side, w, h); m.material = m.material.clone(); m.material.map = from.material.map; m.material.needsUpdate = true; return m; };
export const thanh = (preset, o = {}, sh = [0, 1.5, 1, 9]) => { day('thanh', preset); W.thanh.set(o); fitShadow(...sh); };
export const lang = (preset, o = {}, sh = [0, 1.5, 1.5, 7]) => { day('lang', preset); W.lang.set(o); fitShadow(...sh); };
export const nui = (preset = 'nui', sh = [0, 1.5, 1, 6]) => { day('nui', preset); W.nui.set({ gold: 0 }); fitShadow(...sh); };
export const nha = () => { day('nha', 'nha'); W.nha.set({}); fitShadow(0, 1.5, 0, 5); };
