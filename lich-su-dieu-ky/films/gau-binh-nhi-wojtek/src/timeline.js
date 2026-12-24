// Every shot's cue phrase and how it is entered (dissolve frames). Phrases are matched in script order, so nothing depends on counted indices.
import { words, S, ws, we, FRAMES, FPS } from './engine.js';
import { CUTS } from './cuts.js';
const bare = (s) => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').trim(), W = words.map((w) => bare(w.w ?? w.text ?? w.word));
export function find(phrase, from = 0) { const p = bare(phrase).split(/\s+/); for (let i = from; i + p.length <= W.length; i++) if (p.every((x, k) => W[i + k] === x)) return i; throw new Error(`cue not found: "${phrase}" after ${from}`); }
let last = 0; const idx = CUTS.map(([, ph], i) => (last = i ? find(ph, last + 1) : 0));
const at = (i) => (i >= CUTS.length ? FRAMES / FPS : i === 0 ? 0 : S(idx[i]));
// setup(t, lt, dur, q): q('từ') = start time of that phrase at or after the shot's cue; q.end('từ') = its end; q.say(t, a, b) = is the quote from phrase a to phrase b being spoken
export function shot(name, setup, o = {}) {
  const i = CUTS.findIndex((c) => c[0] === name.split(' ')[0]); if (i < 0) throw new Error('not in the cut list: ' + name);
  const memo = {}, ix = (p) => (memo[p] ??= (() => { try { return find(p, idx[i]); } catch (e) { console.warn('CUE ' + name + ': ' + e.message); return idx[i]; } })()), q = (p) => ws(ix(p));
  q.end = (p) => we(ix(p) + bare(p).split(/\s+/).length - 1); q.say = (t, a, b) => t >= q(a) && t < q.end(b) - 0.04;
  return { name, setup: (t, lt, dur) => setup(t, lt, dur, q), start: at(i), end: at(i + 1), inFrames: CUTS[i][2] || 0, ...o };
}
