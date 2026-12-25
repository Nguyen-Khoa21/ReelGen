// Cast, pigeons and held props.
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
import { makePigeon } from './pigeon.js';
import { gears } from './gear.js';
export const tom = [['tommy', 'brodie', 11, true], ['tommyB', 'brodieNet', 13, false], ['tommy', 'brodieNet', 15, 'grey'], ['tommyB', 'brodie', 19, false], ['tommy', 'brodie', 21, false], ['tommyB', 'brodie', 29, true]].map(([kind, hat, seed, mustache], i) => makePuppet({ kind, hat, seed, mustache, scale: [1, 0.97, 1.03, 1.02, 0.96, 1][i] }));
export const officer = makePuppet({ kind: 'brit', hat: 'britcap', mustache: true, seed: 17, scale: 1.02 });
export const ger = [23, 25, 27].map((seed, i) => makePuppet({ kind: 'german', hat: 'stahl', seed, mustache: i === 1, scale: [1, 1.03, 0.96][i] }));
export const vil = [['farmerRed', 'flatcap', 31, 'grey'], ['woman', 'bun', 33, false], ['farmerGreen', 'greyhair', 35, 'grey'], ['coatPlum', 'bun', 39, false]].map(([kind, hat, seed, mustache], i) => makePuppet({ kind, hat, seed, mustache, scale: [1, 0.95, 0.98, 0.9][i] })), kid = makePuppet({ kind: 'kid', hat: 'hair', seed: 37, scale: 0.72 });
export const joe = makePuppet({ kind: 'gi', hat: 'm1', seed: 41 }), mech = makePuppet({ kind: 'mech', hat: 'gicap', seed: 43 }), mechB = makePuppet({ kind: 'mech', hat: 'gicap', mustache: true, seed: 45, scale: 0.98 }), pilot = makePuppet({ kind: 'flyer', hat: 'flycap', seed: 47, scale: 1.02 }), copilot = makePuppet({ kind: 'flyer', hat: 'flycap', seed: 49 });
export const gen = makePuppet({ kind: 'gen46', hat: 'gencap', mustache: 'grey', seed: 53, scale: 1.04 }), beef = [55, 57].map((seed) => makePuppet({ kind: 'beef', hat: 'beefhat', seed, mustache: 'grey' }));
export const cast = [...tom, officer, ...ger, ...vil, kid, joe, mech, mechB, pilot, copilot, gen, ...beef];
cast.forEach((P) => scene.add(P.root));
export const pigs = [1, 2, 3, 4].map((seed) => makePigeon({ seed }));
export const prop = {
  mug0: tom[0].holdProp('mug', 1, { w: 0.2, h: 0.19, x: 0.05, y: 0.03 }), mug1: tom[1].holdProp('mug', 1, { w: 0.2, h: 0.19, x: 0.05, y: 0.03 }), phone: officer.holdProp('handset', 1, { w: 0.13, h: 0.33, y: 0 }), slip: joe.holdProp('slip', 0, { w: 0.34, h: 0.243, y: 0.06 }), slipT: tom[2].holdProp('slip', 0, { w: 0.34, h: 0.243, y: 0.06 }),
  flag: mech.holdProp('flag', 1, { w: 0.62, h: 0.734, x: 0.24, y: 0.22 }), case0: ger[0].holdProp('suitcase', 1, { w: 0.42, h: 0.355, y: -0.15 }), case1: ger[1].holdProp('suitcase', 0, { w: 0.42, h: 0.355, y: -0.15 }), bowl: joe.holdProp('bowl', 0, { w: 0.3, h: 0.186, y: 0.02 }), medalP: gen.holdProp('medalP', 1, { w: 0.15, h: 0.23, y: -0.06 }), hs: tom[3].holdProp('handset', 0, { w: 0.13, h: 0.33, y: 0 }),
};
export const props = [...Object.values(prop), ...pigs.map((p) => p.root), ...gears.map((o) => o.root)];
