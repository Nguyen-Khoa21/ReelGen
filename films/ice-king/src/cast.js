// Cast and held props for "The Ice King".
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
export const tudor = makePuppet({ kind: 'tudor', hat: 'topTudor', seed: 3 });
export const editor = makePuppet({ kind: 'editor', hat: 'bald', mustache: 'walrus', monocle: true, seed: 7, scale: 1.04 });
export const sheriff = makePuppet({ kind: 'sheriff', hat: 'topSheriff', mustache: true, seed: 11, scale: 1.1 });
export const cutters = [['cutterA', 'beanieRed', 13], ['cutterB', 'beanieBlue', 17], ['cutterC', 'beanieYellow', 19]].map(([kind, hat, seed]) => makePuppet({ kind, hat, seed }));
export const kid = makePuppet({ kind: 'cutterC', hat: 'beanieRed', seed: 23, scale: 0.72 });
export const sailors = [makePuppet({ kind: 'sailor', hat: 'sailorcap', seed: 29 }), makePuppet({ kind: 'boatman', hat: 'beanieBlue', mustache: true, seed: 31 })];
export const island = [['islandA', 'straw', 37], ['islandC', 'madras', 41], ['islandB', 'straw', 43]].map(([kind, hat, seed]) => makePuppet({ kind, hat, seed }));
export const india = [['kurtaA', 'turbanA', 47, true], ['redcoat', 'shako', 53, true], ['kurtaB', 'turbanB', 59, false]].map(([kind, hat, seed, mustache]) => makePuppet({ kind, hat, seed, mustache }));
export const boston = [makePuppet({ kind: 'coatGrey', hat: 'topGrey', mustache: true, seed: 61 }), makePuppet({ kind: 'lady', hat: 'bonnet', seed: 67 })];
export const miller = makePuppet({ kind: 'waterman', hat: 'flatcap', mustache: true, seed: 71 });
export const cast = [tudor, editor, sheriff, ...cutters, kid, ...sailors, ...island, ...india, ...boston, miller];
cast.forEach((P) => scene.add(P.root));
export const prop = {
  block: tudor.holdProp('iceblock', 1, { w: 0.62, h: 0.54, y: -0.05 }), chunk: tudor.holdProp('icechunk', 1, { w: 0.3, h: 0.28, y: -0.08 }), drink: tudor.holdProp('drink', 1, { w: 0.24, h: 0.36, y: 0.02 }),
  fork: tudor.holdProp('hayfork', 1, { w: 0.5, h: 1.333, y: 0.2 }), pocketL: tudor.holdProp('pocket', 0, { w: 0.18, h: 0.2, y: -0.1 }), pocketR: tudor.holdProp('pocket', 1, { w: 0.18, h: 0.2, y: -0.1 }), bag: tudor.holdProp('moneybag', 0, { w: 0.34, h: 0.4, y: -0.16 }),
  gazette: editor.holdProp('gazette', 1, { w: 0.66, h: 0.88, y: 0 }), warrant: sheriff.holdProp('warrant', 1, { w: 0.4, h: 0.5, y: 0.1 }),
  saws: cutters.map((c) => c.holdProp('saw', 1, { w: 0.4, h: 1.0, y: -0.36 })), kidIce: kid.holdProp('icechunk', 1, { w: 0.34, h: 0.32, y: -0.08 }),
  isl: island.map((c) => c.holdProp('icechunk', 1, { w: 0.28, h: 0.26, y: -0.06 })), umb: island[2].holdProp('umbrella', 0, { w: 0.95, h: 0.95, y: 0.22 }), ind: india.map((c) => c.holdProp('icechunk', 1, { w: 0.28, h: 0.26, y: -0.06 })), shovel: miller.holdProp('shovel', 1, { w: 0.4, h: 0.8, y: 0 }),
};
export const props = Object.values(prop).flat();
for (const p of [prop.pocketL, prop.pocketR]) p.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.color.set('#CFC6B2'); if (m.material.emissive) m.material.emissiveIntensity = 0; } });
