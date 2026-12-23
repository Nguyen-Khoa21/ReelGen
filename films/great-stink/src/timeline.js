// The cut list: every shot's cue word and how it is entered. A shot starts 2 frames before its cue and ends where the next one starts.
import { S, FRAMES, FPS } from './engine.js';
const CUTS = [
  ['S1a', 0, 0], ['S1b', 13, 0], ['S2a', 18, 8], ['S2b', 34, 0], ['S3a', 42, 0], ['S3b', 55, 0], ['S3c', 60, 0], ['S4a', 66, 8], ['S4b', 80, 0], ['S4c', 84, 0], ['S4d', 92, 0], ['S4e', 99, 0],
  ['S5a', 102, 0], ['S5b', 110, 0], ['S5c', 115, 0], ['S5d', 122, 0], ['S6a', 132, 0], ['S6b', 138, 0], ['S6c', 149, 6], ['S7a', 156, 0], ['S7b', 165, 8], ['S7c', 173, 0], ['S7d', 192, 0], ['S8a', 202, 8], ['S8b', 215, 0],
];
const at = (i) => (i >= CUTS.length ? FRAMES / FPS : i === 0 ? 0 : S(CUTS[i][1]));
// shot('S1a poster street', (t, lt, dur) => {...}, { shift: 0.04, sunFollows: false })
export function shot(name, setup, o = {}) {
  const i = CUTS.findIndex((c) => c[0] === name.split(' ')[0]); if (i < 0) throw new Error('not in the cut list: ' + name);
  return { name, setup, start: at(i), end: at(i + 1), inFrames: CUTS[i][2], ...o };
}
