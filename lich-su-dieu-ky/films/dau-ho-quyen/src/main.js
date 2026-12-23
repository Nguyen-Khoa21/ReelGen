// "Săn chuột ở Hà Nội": timing lives in timeline.js/cuts.js, the cast in cast.js, looks in engine.js + sets.js.
import { initWorld, startFilm } from './engine.js';
import { cast, props } from './cast.js';
import { tintAnimals } from './animals.js';
import { builders } from './sets.js';
initWorld(builders);
const { shots } = await import('./shots.js');
startFilm({ cast, props, shots, onTint: tintAnimals });
import './cover.js';                                  // window.renderCover, used by cover.py only
