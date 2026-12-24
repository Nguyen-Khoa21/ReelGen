// Merges the two shot files in cut order; a shot nobody has written yet renders as an empty stage.
import { CUTS } from './cuts.js';
import { shot, day, camMove } from './shotkit.js';
const load = async (f) => { try { return (await import(f)).shots; } catch (e) { console.warn('SKIPPED ' + f + ': ' + (e.stack || e)); return []; } };
const all = [...await load('./shots_a.js'), ...await load('./shots_b.js'), ...await load('./shots_c.js')], key = (s) => s.name.split(' ')[0];
export const missing = CUTS.filter(([n]) => !all.some((s) => key(s) === n)).map(([n]) => n); if (missing.length) console.warn('MISSING SHOTS ' + missing.join(' '));
export const shots = CUTS.map(([n]) => all.find((s) => key(s) === n) || shot(n + ' MISSING', () => { day('blank'); camMove([0, 1.5, 6], [0, 1.5, 6], [0, 1.2, 0], [0, 1.2, 0], 50, 50, 0); }));
