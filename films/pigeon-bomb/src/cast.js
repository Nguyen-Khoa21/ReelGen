// Everyone in "The Pigeon Bomb".
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
import { makePigeon } from './pigeon.js';
export const skinner = makePuppet({ kind: 'skinner', hat: 'skinnerhair', glasses: '#3A2216', seed: 3 });
export const skinnerOld = makePuppet({ kind: 'skinnerOld', hat: 'skinnergrey', glasses: '#3A2216', seed: 3 });     // six years later
export const scientists = [
  makePuppet({ kind: 'labA', hat: 'bald', glasses: '#1E1E2A', mustache: true, seed: 11 }),
  makePuppet({ kind: 'labB', hat: 'clerkhair', seed: 12, scale: 0.97 }),
  makePuppet({ kind: 'labC', hat: 'greyhair', glasses: '#8E2438', seed: 13, scale: 1.04 }),
  makePuppet({ kind: 'labD', hat: 'hair', mustache: true, seed: 14 }),
];
export const general = makePuppet({ kind: 'general', hat: 'officercap', mustache: true, seed: 21, scale: 1.08 });
export const soldier = makePuppet({ kind: 'soldier', hat: 'garrison', seed: 22 });
export const boss = makePuppet({ kind: 'boss', hat: 'homburg', mustache: true, seed: 23, scale: 1.05 });
export const cast = [skinner, skinnerOld, ...scientists, general, soldier, boss];
cast.forEach((P) => scene.add(P.root));
export const JACKETS = ['#D7262E', '#2F6FC8', '#F2C230', '#3FA06A', '#8A4FB0', '#F2812E'];
export const birds = JACKETS.map((jacket, i) => makePigeon({ jacket, seed: 31 + i, scale: 1 }));
export const heroes = [1, 0].map((i) => makePigeon({ jacket: JACKETS[i], seed: 31 + i, scale: 1.15 }));     // the payoff pair
export const extras = Array.from({ length: 20 }, (_, i) => makePigeon({ jacket: null, seed: 50 + i, scale: 0.95 }));     // plain birds that fill the loft
export const prop = {
  scoopL: skinner.holdProp('scoop', 0, { w: 0.36, h: 0.206 }), bossBagL: boss.holdProp('moneybag', 0, { w: 0.36, h: 0.42 }),
  scoop: skinner.holdProp('scoop', 1, { w: 0.36, h: 0.206 }), jacket: skinner.holdProp('jacket', 1, { w: 0.34, h: 0.291 }), letter: skinner.holdProp('letter', 1, { w: 0.36, h: 0.45 }), crate: skinner.holdProp('crate', 1, { w: 0.6, h: 0.48 }),
  target: skinner.holdProp('target', 1, { w: 0.5, h: 0.5 }), cheque: skinner.holdProp('cheque', 1, { w: 0.74, h: 0.347 }), targetOld: skinnerOld.holdProp('target', 1, { w: 0.6, h: 0.6 }), scoopOld: skinnerOld.holdProp('scoop', 1, { w: 0.36, h: 0.206 }),
  bossBag: boss.holdProp('moneybag', 1, { w: 0.36, h: 0.42 }), genCheque: general.holdProp('cheque', 1, { w: 0.8, h: 0.375 }), clip: scientists[0].holdProp('clipboard', 0, { w: 0.3, h: 0.43 }), clip2: scientists[2].holdProp('clipboard', 0, { w: 0.3, h: 0.43 }),
};
export const props = [...Object.values(prop), ...birds.map((b) => b.root), ...heroes.map((b) => b.root), ...extras.map((b) => b.root)];
