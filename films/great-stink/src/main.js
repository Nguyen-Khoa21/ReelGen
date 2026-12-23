// "The Smell That Cured Cholera": gathers the four shot modules. Timing lives in timeline.js, the cast in cast.js, looks in engine.js.
import { initWorld, startFilm } from './engine.js';
import { cast, props } from './cast.js';
import * as ground from './shots_ground.js';
import * as river from './shots_river.js';
import * as interior from './shots_interior.js';
import * as diagram from './shots_diagram.js';
const parts = [ground, river, interior, diagram];
initWorld(Object.assign({}, ...parts.map((p) => p.builders)));
startFilm({ cast, props, shots: parts.flatMap((p) => p.shots).sort((a, b) => a.start - b.start) });
import './cover.js';                                  // window.renderCover, used by cover.py only
