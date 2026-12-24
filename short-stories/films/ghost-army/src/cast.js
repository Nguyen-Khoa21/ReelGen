// Cast and held props for "The Ghost Army".
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
export const gi = [3, 5, 7, 11, 13].map((seed, i) => makePuppet({ kind: 'gi', hat: 'm1', seed, scale: [1, 1.03, 0.97, 1.02, 1][i], glasses: i === 2 ? '#1F2A44' : undefined }));
export const painter = makePuppet({ kind: 'gi', hat: 'beretRed', mustache: true, seed: 17 });
export const radioman = makePuppet({ kind: 'giPlain', hat: 'headset', seed: 19 });
export const frenchA = makePuppet({ kind: 'frenchA', hat: 'beret', mustache: 'walrus', seed: 23 });
export const frenchB = makePuppet({ kind: 'frenchB', hat: 'flatcap', mustache: true, seed: 29, scale: 1.05 });
export const german = [31, 37, 41].map((seed, i) => makePuppet({ kind: 'german', hat: 'stahl', seed, mustache: i === 1, scale: [1, 1.05, 0.98][i] }));
export const spy = makePuppet({ kind: 'spy', hat: 'fedoraBrown', seed: 43 });
export const waiter = makePuppet({ kind: 'waiter', hat: 'bald', mustache: true, seed: 47 });
export const students = [['studentA', 'beretRed', 53], ['studentB', 'beretGreen', 59], ['studentC', 'beret', 61]].map(([kind, hat, seed]) => makePuppet({ kind, hat, seed }));
export const officer = makePuppet({ kind: 'giPlain', hat: 'officercap', seed: 67, scale: 1.05 });
export const cast = [...gi, painter, radioman, frenchA, frenchB, ...german, spy, waiter, ...students, officer];
cast.forEach((P) => scene.add(P.root));
export const prop = {
  brush: painter.holdProp('brush', 1, { w: 0.16, h: 0.64, y: 0.2 }), palette: painter.holdProp('palette', 0, { w: 0.56, h: 0.42, y: 0 }), mic: gi[0].holdProp('mic', 1, { w: 0.34, h: 0.85, y: 0.2 }),
  binocs: german[0].holdProp('binocs', 1, { w: 0.46, h: 0.2875, y: 0 }), journal: spy.holdProp('journal', 1, { w: 1.05, h: 0.75, y: 0 }), wine: [gi[1], gi[3]].map((c) => c.holdProp('wine', 1, { w: 0.22, h: 0.385, y: 0.08 })),
  orders: radioman.holdProp('orders', 1, { w: 0.5, h: 0.625, y: 0.1 }),
};
export const props = Object.values(prop).flat();
