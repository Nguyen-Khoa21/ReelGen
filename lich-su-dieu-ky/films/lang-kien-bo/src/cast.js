// Cast of "Làng kiện bọ": weevils, their lawyer, the village and the court; held props.
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
import { makeWeevil, makeSwarm, rat } from './weevil.js';
import { gears } from './gear.js';
const P = (kind, hat, seed, scale = 1, o = {}) => makePuppet({ kind, hat, seed, scale, ...o });
export const lawG = P('lawG', 'capG', 11, 1.03, { mustache: true }), lawR = P('lawR', 'capR', 13, 1.0, { mustache: 'grey' }), judge = P('judge', 'biretta', 17, 1.04, { mustache: 'grey' }), clerk = P('clerk', 'tonsure', 19, 0.98), syndic = P('syndic', 'feltB', 23, 1.02, { mustache: true });
export const vil = [P('peasA', 'woolR', 31, 1, { mustache: true }), P('womA', 'coif', 33, 0.95), P('peasB', 'feltG', 35, 1.02), P('womB', 'coif', 37, 0.93), P('peasC', 'woolB', 39, 0.98, { mustache: 'grey' }), P('peasD', 'woolG', 41, 0.96), P('womC', 'coif', 43, 0.96)];
export const cast = [lawG, lawR, judge, clerk, syndic, ...vil]; cast.forEach((p) => scene.add(p.root));
export const bugs = [1, 2, 3, 4, 5].map((seed) => makeWeevil({ seed })), swarm = makeSwarm(26); export { rat };
const F = { w: 0.2, h: 0.9, x: 0, y: 0.05 };
export const prop = {
  bible: lawG.holdProp('bible', 1, { w: 0.46, h: 0.361, x: 0, y: 0 }), billG: lawG.holdProp('bill', 1, { w: 0.28, h: 0.34, x: 0, y: 0 }), scrollR: lawR.holdProp('scroll', 1, { w: 0.27, h: 0.378, x: 0, y: 0 }), quill: judge.holdProp('quill', 1, { w: 0.15, h: 0.33, x: 0, y: 0 }), lensJ: judge.holdProp('lensEye', 1, { w: 0.24, h: 0.42, x: 0, y: 0 }), lensC: clerk.holdProp('lens', 1, { w: 0.24, h: 0.42, x: 0, y: 0 }), billS: syndic.holdProp('bill', 1, { w: 0.28, h: 0.34, x: 0, y: 0 }),
  forkA: vil[0].holdProp('fork', 1, F), forkB: vil[2].holdProp('fork', 1, F), forkC: vil[4].holdProp('fork', 1, F), forkD: vil[5].holdProp('fork', 1, F), basket: vil[1].holdProp('basket', 1, { w: 0.42, h: 0.321, x: 0, y: 0 }), basketB: vil[6].holdProp('basket', 1, { w: 0.42, h: 0.321, x: 0, y: 0 }) };
export const props = [...Object.values(prop), ...bugs.map((b) => b.root), swarm.root, rat.root, ...gears.map((o) => o.root)];
