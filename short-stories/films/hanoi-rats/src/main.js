import { initWorld, startFilm } from './engine.js';
import { cast, props } from './cast.js';
import { tintRats } from './rat.js';
import { builders, cards } from './sets.js';
initWorld(builders);
const { shots } = await import('./shots.js');
startFilm({ cast, props, shots, onTint: (tint, gain) => { tintRats(tint, gain); cards.forEach((m) => m.material.color.set(tint).multiplyScalar(gain)); } });
import './cover.js';
