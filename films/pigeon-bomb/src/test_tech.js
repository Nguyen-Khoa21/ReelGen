// Tech half only: MOD=test_tech STILLS=tech python render.py <frames inside my shots>
import { initWorld, startFilm } from './engine.js';
import { techBuilders, techCards } from './sets_tech.js';
initWorld(techBuilders);
const { cast, props } = await import('./cast.js'), { tintPigeons } = await import('./pigeon.js'), { techShots } = await import('./shots_tech.js');
startFilm({ cast, props, shots: techShots, onTint: (tint, gain) => { techCards.forEach((m) => m.material.color.set(tint).multiplyScalar(gain)); tintPigeons(tint, gain); } });
