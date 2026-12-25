// Cast, animals and held props for "The Parachute Beavers".
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
import { makeBeaver, makeMule, makeFish, makeDuck } from './beaver.js';
import { drops, plane, pops } from './gear.js';
export const heter = makePuppet({ kind: 'heter', hat: 'ranger', mustache: true, seed: 17 });
export const wardens = [['wardenA', 'ranger', 19], ['wardenB', 'ranger', 23], ['wardenA', 'hair', 27]].map(([kind, hat, seed], i) => makePuppet({ kind, hat, seed, scale: [1.03, 0.97, 1][i] }));
export const pilot = makePuppet({ kind: 'pilot', hat: 'leather', seed: 31 });
export const packer = makePuppet({ kind: 'packer', hat: 'cowboy', mustache: 'walrus', seed: 37, scale: 1.04 });
export const farmers = [['farmer', 'straw', 41], ['farmerRed', 'straw', 43]].map(([kind, hat, seed]) => makePuppet({ kind, hat, seed }));
export const cast = [heter, ...wardens, pilot, packer, ...farmers];
cast.forEach((P) => scene.add(P.root));
export const ger = makeBeaver({ old: 1, seed: 5 }), ladies = [1, 2, 3].map((seed) => makeBeaver({ lady: 1, seed })), bvs = [0, 1, 2, 3, 4, 6, 7, 8].map((seed) => makeBeaver({ seed }));
export const mules = [['#8E7466', 1], ['#A98A6E', 2], ['#6E6470', 3]].map(([col, seed]) => makeMule({ col, seed })), fish = [0, 1, 2].map(() => makeFish()), ducks = [0, 1, 2].map(() => makeDuck());
export const prop = {
  report: packer.holdProp('report', 1, { w: 0.56, h: 0.7, y: 0.1 }), clip: heter.holdProp('clip', 0, { w: 0.4, h: 0.5, y: 0.05 }), clipW: wardens[1].holdProp('clip', 0, { w: 0.4, h: 0.5, y: 0.05 }), plan: heter.holdProp('plan', 1, { w: 0.9, h: 0.64, y: 0.1 }),
  hatH: wardens[2].holdProp('hatHeld', 1, { w: 0.5, h: 0.268, y: 0 }), hammer: heter.holdProp('hammer', 1, { w: 0.24, h: 0.4, y: 0.14 }),
};
export const props = [...Object.values(prop), ...[ger, ...ladies, ...bvs, ...mules, ...fish, ...ducks, ...drops, plane, ...pops].map((b) => b.root)];
