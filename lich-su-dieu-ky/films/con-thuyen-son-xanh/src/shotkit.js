// Shared shot helpers: shot(), camMove(), day(), hold(), pop(), puff(). Both shot files import from here.
import * as E from './engine.js';
import { shot as rawShot } from './timeline.js';
import * as THREE from 'three';
import { fg, TALL, rows as ROWS, life } from './setkit.js';
const { put, camMove: rawCam, fitShadow, applyPreset, ease, easeIO, lerp, step, sky, ROOM_SUN, clamp01 } = E;
const W = E.world; W.life = life;
let cam = null; const camMove = (...a) => { cam = a; rawCam(...a); };
const fore = (t, o) => { const [p0, p1, l0, l1, f0, f1, now] = cam, rows = o.fg.some((e) => ROWS.has(e[0])), u = o.at === 'follow' ? now : rows ? lerp(o.at ?? 0.6, now, 0.85) : o.at ?? 0.6, mix = (a, b) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), u), p = mix(p0, p1), f = mix(l0, l1).sub(p).normalize(), r = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), up = new THREE.Vector3().crossVectors(r, f), T = Math.tan(E.d2r(lerp(f0, f1, u) / 2));
  fg(o.fg.map(([k, x, top, d, s = 1, ry = 0]) => { const v = p.clone().addScaledVector(f, d).addScaledVector(r, x * T * d * 9 / 16).addScaledVector(up, (1 - 2 * (top + (o.shift || 0))) * T * d), row = ROWS.has(k); if (row) v.addScaledVector(up, 0.2 * T * d); return [k, v.x, v.y - TALL[k] * s * (row ? 0.5 : 1) + (row ? 0.035 * s * Math.abs(Math.sin(t * 6.2 + d)) : 0), v.z, s, ry - Math.atan2(f.x, -f.z)]; })); };
const shot = (name, fn, o = {}) => rawShot(name, (t, lt, dur, q) => { fn(t, lt, dur, q); if (o.fg) fore(t, o); }, o);
const hold = (m, arm, elbow, side, g, extra = 0) => { const a = (side ? 1 : -1) * E.d2r(arm + elbow); m.visible = true; m.rotation.z = -a + E.d2r(extra); m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
const pop = (t, a, d = 0.16) => { const k = clamp01((t - a) / d); return k <= 0 ? 0 : k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) - (1 - k) * (1 - k) : 1; };
const day = (name, preset = 'day') => { W.show(name); applyPreset(0, preset, preset); sky.at = [80, 92, -300]; sky.size = 26; };
const puff = (t, x, z, amount, size = 0.8, w = 0.8) => W.dust.set({ c: [x, 0.5, z], box: [3.4, 1.1, 1.4], amount, size, wind: w, color: '#E9C38C' }, t);
export { E, W, THREE, put, camMove, shot, hold, pop, day, puff, fitShadow, applyPreset, ease, easeIO, lerp, step, sky, ROOM_SUN, clamp01 };
