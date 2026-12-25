// Cast, birds and held props.
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
import { makeEmu, makeHerd } from './emu.js';
import { gears } from './gear.js';
export const major = makePuppet({ kind: 'major', hat: 'cap', mustache: 'walrus', seed: 17, scale: 1.02 });
export const gunner = makePuppet({ kind: 'digger', hat: 'slouch', seed: 19 }), mate = makePuppet({ kind: 'diggerB', hat: 'slouchL', seed: 23, scale: 0.97 });
export const vets = [['vetA', 'akubra', 31, true], ['vetB', 'straw', 37, 'grey'], ['vetC', 'akubra', 41, false]].map(([kind, hat, seed, mustache], i) => makePuppet({ kind, hat, seed, mustache, scale: [1, 1.04, 0.97][i] }));
export const filmer = makePuppet({ kind: 'film', hat: 'flatcap', seed: 47 });
export const minister = makePuppet({ kind: 'coatNavy', hat: 'greyhair', mustache: 'grey', glasses: true, seed: 53 });
export const mps = [['coatGrey', 'bald'], ['coatPlum', 'hair'], ['coatBrown', 'greyhair'], ['coatBlack', 'clerkhair'], ['coatNavy', 'bald'], ['coatGrey', 'greyhair'], ['coatBrown', 'hair'], ['coatPlum', 'bald']].map(([kind, hat], i) => makePuppet({ kind, hat, seed: 61 + i * 3, mustache: [true, false, 'grey', false, 'walrus', false, true, false][i], glasses: i % 3 === 1 }));
export const cast = [major, gunner, mate, ...vets, filmer, minister, ...mps];
cast.forEach((P) => scene.add(P.root));
export const emus = [...Array(14)].map((_, i) => makeEmu({ seed: i + 1 }));
const r = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
export const herd = makeHerd(scene, [...Array(46)].map((_, i) => [-9 + (i % 9) * 2.2 + r(i, 1) * 1.4, -4 - Math.floor(i / 9) * 3.2 - r(i, 2) * 2, 0.92 + 0.16 * r(i, 3), 1, 0.8 + 0.4 * r(i, 4), 0]));
export const prop = {
  petition: vets[0].holdProp('petition', 1, { w: 0.4, h: 0.5, y: 0.12 }), stick: vets[1].holdProp('stick', 1, { w: 0.25, h: 2.0, y: 0.1 }), report: major.holdProp('report', 0, { w: 0.44, h: 0.55, y: 0.1 }), stamp: minister.holdProp('stampNo', 1, { w: 0.21, h: 0.294, y: -0.08 }), medal: mps[1].holdProp('medal', 1, { w: 0.2, h: 0.31, y: -0.12 }),
};
export const props = [...Object.values(prop), ...emus.map((e) => e.root), ...gears.map((o) => o.root)];
