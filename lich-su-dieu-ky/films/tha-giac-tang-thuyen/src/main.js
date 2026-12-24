// Entry point: timing in timeline.js + cuts.js, cast in cast.js, sets in sets_a/b.js, shots in shots_a/b.js.
import { initWorld, startFilm } from './engine.js';
import { cast, props } from './cast.js';
import { tintAnimals } from './animals.js';
import { builders } from './sets.js';
initWorld(builders);
const { shots } = await import('./shots.js');
await import('./cover.js').catch((e) => console.warn('cover: ' + e));   // window.renderCover, used by cover.py only
startFilm({ cast, props, shots, onTint: tintAnimals });
