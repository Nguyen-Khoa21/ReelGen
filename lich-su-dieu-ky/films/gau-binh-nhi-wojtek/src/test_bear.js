import * as E from './engine.js';
import { THREE } from './kit.js';
import { makeBear, tintAnimals } from './animals.js';
const blank = (sc) => { const g = new THREE.Group(); sc.add(g); const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#C9B48A' })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; g.add(m); return { g, set() {} }; };
E.initWorld({ blank });
const props = [], mk = (k) => { const b = makeBear(k); E.scene.add(b.root); props.push(b.root); return b; };
const P = [
 [['adult', { pose: 'stand' }], ['adult', { pose: 'salute', face: 'proud', cap: true }], ['adult', { pose: 'wave', face: 'happy' }], ['adult', { pose: 'back', cap: true }], ['adult', { pose: 'carry', hold: 'crate' }], ['adult', { pose: 'carry', hold: 'shell', face: 'proud' }], ['adult', { pose: 'hug', face: 'happy' }], ['adult', { pose: 'salute', arm: 0.4, face: 'surprised' }], ['adult', { pose: 'stand', face: 'sad' }]],
 [['adult', { pose: 'sit' }], ['adult', { pose: 'sitdrink', k: 1 }], ['adult', { pose: 'sitdrink', k: 0.1, face: 'cheeky' }], ['adult', { pose: 'siteat', k: 0.8, face: 'chew' }], ['adult', { pose: 'sitwave', face: 'happy' }], ['old', { pose: 'sit', face: 'sad' }], ['adult', { pose: 'walk' }], ['old', { pose: 'walk', dir: -1 }], ['adult', { pose: 'sleep' }]],
 [['cub', { pose: 'sit', s: 2.6 }], ['cub', { pose: 'bundle', s: 2.6, face: 'surprised' }], ['cub', { pose: 'suckle', s: 2.6 }], ['cub', { pose: 'sitwave', s: 2.6, face: 'happy' }], ['cub', { pose: 'walk', s: 2.6, face: 'happy' }], ['cub', { pose: 'sleep', s: 2.6 }], ['old', { pose: 'wave', face: 'happy' }], ['old', { pose: 'stand', face: 'shout' }], ['old', { pose: 'back' }]],
 [['adult', { pose: 'head' }], ['adult', { pose: 'head', face: 'chew' }], ['old', { pose: 'head', face: 'sleep' }], ['old', { pose: 'head', face: 'surprised' }], ['adult', { pose: 'head', face: 'cheeky', cap: true }], ['adult', { pose: 'head', face: 'happy' }], ['adult', { pose: 'head', face: 'sad' }], ['cub', { pose: 'head', s: 2.6 }], ['adult', { pose: 'head', face: 'proud' }]]];
const G = P.map((r) => r.map(([k, o]) => [mk(k), o]));
const shots = G.map((r, i) => ({ name: 'T' + i, start: i, end: i + 1, inFrames: 0, setup: (t) => { E.world.show('blank'); E.applyPreset(0, 'day', 'day'); r.forEach(([b, o], j) => b.put(t, (j % 3 - 1) * 2.3, 0.05 + (2 - Math.floor(j / 3)) * 2.9, 0, o)); E.camMove([0, 4.6, 15.5], [0, 4.6, 15.5], [0, 4.6, 0], [0, 4.6, 0], 35, 35, 0); } }));
E.startFilm({ cast: [], props, shots, onTint: tintAnimals });
