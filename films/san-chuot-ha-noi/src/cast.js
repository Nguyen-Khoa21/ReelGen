// Everyone in the film. Hand props are created by the shots with mine().
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
import { makeRat } from './animals.js';
export const tho = makePuppet({ kind: 'bablue', hat: 'nonla', seed: 3, scale: 1.0 });                                   // the rat catcher
export const quan = makePuppet({ kind: 'linen', hat: 'pith', mustache: 'walrus', monocle: true, seed: 5, scale: 1.05 });  // the official
export const quan2 = makePuppet({ kind: 'linenNavy', hat: 'pith', mustache: true, seed: 6, scale: 1.02 });
export const tra = makePuppet({ kind: 'khaki', hat: 'pith', mustache: true, seed: 7, scale: 1.0 });                       // the inspector
export const ba = makePuppet({ kind: 'tuthan', hat: 'khanvan', seed: 8, scale: 0.95 });
export const kyluc = makePuppet({ kind: 'aothe', hat: 'khanxep', seed: 9, scale: 0.97 });                                 // the clerk
export const trai = makePuppet({ kind: 'batan', hat: 'nonlaOld', seed: 10, scale: 1.0 });                                 // the rat farmer
export const nau = makePuppet({ kind: 'babrown', hat: 'nonla', seed: 11, scale: 1.02 });
export const xam = makePuppet({ kind: 'bagrey', hat: 'khandau', seed: 12, scale: 0.98 });
export const cast = [tho, quan, quan2, tra, ba, kyluc, trai, nau, xam]; cast.forEach((P) => scene.add(P.root));
export const rats = Array.from({ length: 44 }, (_, i) => { const r = makeRat(i); scene.add(r); return r; });
export const props = [...rats];
export const mine = (P, kind, side, w, h) => { const m = P.holdProp(kind, side, { w, h }); m.visible = false; props.push(m); return m; };
export const pileMaps = { tail: mine(xam, 'tail', 0, 0.2, 0.4).material.map, deadrat: mine(xam, 'deadrat', 0, 0.2, 0.44).material.map };
