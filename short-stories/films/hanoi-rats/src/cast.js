// Cast, rats and held props for "Hanoi Rats".
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
import { makeRat } from './rat.js';
export const offA = makePuppet({ kind: 'official', hat: 'pith', mustache: true, seed: 3 });
export const offB = makePuppet({ kind: 'official2', hat: 'pith', mustache: 'walrus', monocle: true, seed: 5, scale: 1.05 });
export const insp = [7, 9].map((seed, i) => makePuppet({ kind: 'inspector', hat: 'pithGreen', mustache: i === 1, glasses: i ? undefined : '#1F2A44', seed, scale: i ? 1.04 : 0.98 }));
export const catchers = [['vietA', 'nonla', 11], ['vietB', 'khan', 13], ['vietC', 'nonla', 17]].map(([kind, hat, seed], i) => makePuppet({ kind, hat, seed, scale: [1, 1.05, 0.96][i] }));
export const folk = [['vietB', 'nonla', 19], ['vietC', 'khan', 23], ['vietD', 'nonlaPale', 29], ['vietA', 'khan', 31], ['vietC', 'nonla', 37]].map(([kind, hat, seed], i) => makePuppet({ kind, hat, seed, scale: [1, 0.97, 1.03, 1, 0.95][i] }));
export const farmer = makePuppet({ kind: 'vietD', hat: 'nonla', mustache: true, seed: 41 });
export const cast = [offA, offB, ...insp, ...catchers, ...folk, farmer];
cast.forEach((P) => scene.add(P.root));
export const rats = Array.from({ length: 64 }, (_, i) => makeRat({ seed: i + 1 }));
export const prop = {
  ratDead: folk[0].holdProp('ratDead', 1, { w: 0.42, h: 0.84, y: -0.3 }), cent: offA.holdProp('cent', 1, { w: 0.3, h: 0.3, y: 0.06 }), centL: offA.holdProp('cent', 0, { w: 0.3, h: 0.3, y: 0.06 }), report: offB.holdProp('report', 1, { w: 0.56, h: 0.7, y: 0.1 }),
  clubs: [catchers[0], catchers[2]].map((c) => c.holdProp('club', 1, { w: 0.2, h: 0.667, y: 0.24 })), bag: catchers[1].holdProp('ratBag', 1, { w: 0.6, h: 0.675, y: -0.24 }),
  scissors: folk[1].holdProp('scissors', 1, { w: 0.34, h: 0.68, y: 0.2 }), bunch: farmer.holdProp('tailBunch', 1, { w: 0.6, h: 0.75, y: -0.1 }), folkBunch: [folk[2], folk[3]].map((c) => c.holdProp('tailBunch', 1, { w: 0.5, h: 0.625, y: 0.0 })),
};
export const props = [...Object.values(prop).flat(), ...rats.map((r) => r.root)];
