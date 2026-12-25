import { initWorld, startFilm } from './engine.js';
import { cast, props } from './cast.js';
import { tintBirds } from './birdkit.js';
import { builders, cards } from './sets.js';
initWorld(builders);
const { shots } = await import('./shots.js');
startFilm({ cast, props, shots, onTint: (tint, gain) => { cards.forEach((m) => m.material.color.set(tint).multiplyScalar(gain)); tintBirds(tint, gain); } });
import './cover.js';
