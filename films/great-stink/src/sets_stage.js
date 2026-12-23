// Bare test stage (used only by src/test_cast.js).
import { THREE, flat, paintTex } from './kit.js';
export const stage = (scene) => { const g = new THREE.Group(); scene.add(g); g.add(flat(40, 40, paintTex('#D9B98A', 3, [8, 8]), 0, 0, 0)); return { g }; };
