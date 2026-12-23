// Everyone in the film and every hand prop. Shot modules import what they need; nothing is created per frame.
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';

export const baz = makePuppet({ kind: 'baz', hat: 'topBaz', mustache: 'walrus', seed: 3, scale: 1.02 });          // Joseph Bazalgette: teal coat, gold waistcoat
export const snow = makePuppet({ kind: 'snow', hat: 'snowhair', seed: 5, scale: 1.02 });                          // Dr John Snow: burgundy coat, side whiskers, no hat
// Scientific gentlemen / MPs. gents[0] is the smug one with the monocle.
export const gents = [
  makePuppet({ kind: 'coatBlack', hat: 'topBlack', mustache: true, monocle: true, seed: 11, scale: 1.04 }),
  makePuppet({ kind: 'coatPlum', hat: 'topPlum', seed: 12 }),
  makePuppet({ kind: 'coatGrey', hat: 'topGrey', mustache: true, seed: 13 }),
  makePuppet({ kind: 'coatNavy', hat: 'greyhair', seed: 14, scale: 0.98 }),
  makePuppet({ kind: 'coatBrown', hat: 'bald', mustache: true, seed: 15, scale: 0.97 }),
];
export const clerk = makePuppet({ kind: 'clerk', hat: 'clerkhair', seed: 21, scale: 0.96 });
export const boatman = makePuppet({ kind: 'boatman', hat: 'flatcap', seed: 22 });
export const newsboy = makePuppet({ kind: 'newsboy', hat: 'newscap', seed: 23, scale: 0.84 });
export const waterman = makePuppet({ kind: 'waterman', hat: 'bowler', mustache: true, seed: 24 });
export const lady = makePuppet({ kind: 'lady', hat: 'bonnet', seed: 25, scale: 0.96 });
export const kid = makePuppet({ kind: 'poorkid', hat: 'messy', seed: 26, scale: 0.74 });                           // the East End kid
export const cast = [baz, snow, ...gents, clerk, boatman, newsboy, waterman, lady, kid];
cast.forEach((P) => scene.add(P.root));

// side: 0 = screen-left arm (armL), 1 = screen-right arm (armR). All hidden at the start of every shot; show with counter(prop, armDeg, elbowDeg, side, extra).
export const prop = {
  bazLantern: baz.holdProp('lantern', 1, { w: 0.24, h: 0.42, y: -0.15 }), bazShovel: baz.holdProp('shovel', 0, { w: 0.4, h: 0.8, y: -0.08 }), bazPencil: baz.holdProp('pencil', 1, { w: 0.11, h: 0.22, y: -0.05 }),
  bazDividers: baz.holdProp('dividers', 0, { w: 0.2, h: 0.4, y: -0.12 }), bazNet: baz.holdProp('net', 1, { w: 0.5, h: 1.0, y: 0.34 }), bazPlan: baz.holdProp('plan', 0, { w: 0.42, h: 0.294, y: -0.08 }),
  snowJar: snow.holdProp('jar', 0, { w: 0.2, h: 0.4, y: -0.02 }), snowClean: snow.holdProp('jarClean', 0, { w: 0.2, h: 0.4, y: -0.02 }), snowGerm: snow.holdProp('jarGerm', 0, { w: 0.2, h: 0.4, y: -0.02 }),
  hankies: gents.map((P) => P.holdProp('hanky', 1, { w: 0.22, h: 0.22, y: -0.03 })), gentBag: gents[1].holdProp('bag', 0, { w: 0.42, h: 0.3675, y: -0.17 }), gent2Bag: gents[3].holdProp('bag', 0, { w: 0.42, h: 0.3675, y: -0.17 }),
  clerkLime: clerk.holdProp('limebucket', 1, { w: 0.33, h: 0.44, y: -0.14 }), boatOar: boatman.holdProp('oar', 1, { w: 0.9, h: 1.8, y: -0.3 }), boatHanky: boatman.holdProp('hanky', 0, { w: 0.2, h: 0.2, y: -0.03 }),
  news: newsboy.holdProp('paper', 1, { w: 0.54, h: 0.72, y: 0.02 }), waterBucket: waterman.holdProp('bucket', 1, { w: 0.33, h: 0.44, y: -0.14 }), ladyGlass: lady.holdProp('jar', 1, { w: 0.16, h: 0.32, y: -0.02 }),
  kidGerm: kid.holdProp('jarGerm', 1, { w: 0.22, h: 0.44, y: -0.02 }), kidBucket: kid.holdProp('bucket', 0, { w: 0.3, h: 0.4, y: -0.13 }),
};
export const props = Object.values(prop).flat();
