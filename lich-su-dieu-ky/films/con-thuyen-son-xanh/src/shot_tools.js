// Shared framing helpers for the river shots.
import { W, put, camMove, day, fitShadow, clamp01, sky, E } from './shotkit.js';
import { waterY, HIGH, LOW } from './sets_a.js';
export { waterY, HIGH, LOW };
export const river = (t, preset, o = {}, sh = [0, 2, 0, 9]) => { day('song', preset); W.song.set(t, { level: 1, stakes: false, ...o }); fitShadow(...sh); sky.at = [70, 92, -300]; sky.size = 30; };
export const shore = (t, preset, o = {}, sh = [0, 2.5, 2, 8]) => river(t, preset, { shore: { z: 1.6, y: 0.9 }, flow: -0.5, ...o }, sh);
const DECK = { cham: 0.42, vua: 0.42, tang: 0.45, tran: 0.12, nguyen: 0.5 };
export const onDeck = (P, kind, X, Y, Z, a, k, dx, pose = {}, flip = 1, extra = 0) => { const h = DECK[kind], x = X + k * flip * (dx * Math.cos(a) - h * Math.sin(a)), y = Y + k * (h * Math.cos(a) + dx * Math.sin(a)); put(P, x, y + extra, Z - 0.05 * k, pose); P.puppet.rotation.z = flip * a * 0.8; return [x, y]; };
export const lean = (P, a) => { P.puppet.rotation.z = a; };
export const shake = (t, t0, a = 0.09, d = 0.35) => { const u = (t - t0) / d; return u > 0 && u < 1 ? a * (1 - u) * Math.sin(t * 75) : 0; };
export const cam = (p0, p1, l0, l1, u, f = 52, s = 0) => camMove([p0[0] + s, p0[1] + s * 0.7, p0[2]], [p1[0] + s, p1[1] + s * 0.7, p1[2]], [l0[0] + s, l0[1], l0[2]], [l1[0] + s, l1[1], l1[2]], f, f, u);
export const row = (kind = 'linh', x = 0, top = 0.7, d = 4.6, s = 1) => [kind, x, top, d, s];
export const flail = (t, i = 0) => ({ armL: 105 + 30 * Math.sin(t * 13 + i), elbowL: 40, armR: 110 + 30 * Math.sin(t * 12 + i * 2), elbowR: 35 });
export const PROUD = { armL: 38, elbowL: 100, armR: 38, elbowR: 100 };
export const SPEAR = { armR: 62, elbowR: 70 };
export const bob = (t, i = 0, a = 0.04) => a * Math.abs(Math.sin(t * 7 + i * 1.3));
export const stage = (o, preset) => { day('stage', preset); W.stage.set(o); fitShadow(0, 2, 0, 6); };
export const stageCam = (u) => cam([0, 2.95, 7.9], [0, 2.98, 7.2], [0, 2.98, 0], [0, 2.98, 0], u);
