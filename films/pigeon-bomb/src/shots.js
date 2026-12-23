// The cut: both halves in script order.
import { labShots } from './shots_lab.js';
import { techShots } from './shots_tech.js';
import { CUTS } from './cuts.js';
export const shots = [...labShots, ...techShots].sort((a, b) => a.start - b.start);
const have = new Set(shots.map((s) => s.name.split(' ')[0])), miss = CUTS.filter((c) => !have.has(c[0])).map((c) => c[0]);
if (miss.length || shots.length !== CUTS.length) console.error('shot list mismatch, missing: ' + miss.join(' '));
