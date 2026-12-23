import { initWorld, startFilm } from './engine.js';
import { cast, props } from './cast.js';
import { tintPigeons } from './pigeon.js';
import { labBuilders, labCards } from './sets_lab.js';
initWorld(labBuilders);
const { labShots } = await import('./shots_lab.js');
startFilm({ cast, props, shots: labShots, onTint: (tint, gain) => { labCards.forEach((m) => m.material.color.set(tint).multiplyScalar(gain)); tintPigeons(tint, gain); } });
