// Merges the two set files; a half that does not load yet is skipped, so each builder can work alone.
import { THREE, flat, plane, C, paintTex } from './setkit.js';
const blank = (scene) => { const g = new THREE.Group(); scene.add(g); g.add(flat(30, 30, paintTex('#C9B48A', 3, [4, 4])), plane(30, 20, C('#E9DDBE'), 0, 8, -6)); return { g, tick() {}, set() {} }; };
const load = async (f) => { try { return (await import(f)).builders; } catch (e) { console.warn('SKIPPED ' + f + ': ' + (e.stack || e)); return {}; } };
export const builders = { blank, ...await load('./sets_a.js'), ...await load('./sets_b.js'), ...await load('./sets_c.js'), ...await load('./sets_d.js') };
