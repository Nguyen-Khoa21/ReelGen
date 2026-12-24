// cast.js — Binh nhì Wojtek cast (gau-b owns this file)
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
import * as THREE from 'three';

// Guard: animals.js may not have makeBear yet (gau-a is building it)
let makeBear;
try {
  const anim = await import('./animals.js');
  makeBear = anim.makeBear;
} catch (_) {}
if (!makeBear) {
  makeBear = function ({ size = 'adult' } = {}) {
    const root = new THREE.Group();
    const W2 = { cub: 0.72, adult: 1.1, old: 1.18 }[size] ?? 1.1;
    const bm = new THREE.MeshStandardMaterial({ color: '#8A5A2A', roughness: 1 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(W2 * 0.42, 10, 8), bm); body.position.y = W2 * 0.52; root.add(body);
    const hm = new THREE.MeshStandardMaterial({ color: '#7A4820', roughness: 1 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(W2 * 0.26, 8, 6), hm); head.position.y = W2 * 1.1; root.add(head);
    for (const ex of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(W2*0.08,6,5), hm); ear.position.set(ex*W2*0.19, W2*1.3, 0); root.add(ear); }
    return { root, put: (t, x, y, z, o = {}) => { root.position.set(x, y, z); if (o.ry != null) root.rotation.y = o.ry; } };
  };
}

const mk = (kind, hat, o = {}) => makePuppet({ kind, hat, seed: o.seed ?? 1, scale: o.scale ?? 1, head: o.head ?? '#FBF8F1', mustache: o.mustache ?? false });

// --- Polish II Corps soldiers (battledress, silver eagle on the cap, POLAND flash). s1 = the bear's best friend, always with the moustache ---
export const s1  = mk('battledress', 'beret',         { seed: 1, mustache: true });
export const s2  = mk('battledress', 'beret',         { seed: 2 });
export const s3  = mk('battledress', 'sidecap',       { seed: 3 });
export const s4  = mk('battledress', 'sidecap',       { seed: 4 });
export const si  = mk('battledress', 'peakedofficer', { seed: 5, mustache: 'walrus' });
export const clerk = mk('battledress', 'sidecap',     { seed: 6 });
// --- Desert uniforms, Iran 1942 (d1 = s1 in the desert) ---
export const d1  = mk('desert', 'beret',   { seed: 7, mustache: true });
export const d2  = mk('desert', 'sidecap', { seed: 8 });
export const d3  = mk('desert', 'beret',   { seed: 19 });
export const be  = mk('iranboy', 'feltcap', { seed: 9, scale: 0.82, head: '#F6E3C8' });
export const cangQ = mk('portoff', 'navypeak', { seed: 10, mustache: 'walrus' });
// --- Cassino, steel helmets (h1 = s1) ---
export const h1  = mk('battledress', 'brodie', { seed: 11, mustache: true });
export const h2  = mk('battledress', 'brodie', { seed: 12 });
export const h3  = mk('battledress', 'brodie', { seed: 20 });
// --- Deportees ---
export const dan1 = mk('deportee', 'ushanka', { seed: 13 });
export const dan2 = mk('coatBrown', 'shawl',  { seed: 14 });
export const dan3 = mk('coatNavy', 'flatcap', { seed: 21 });
export const dan4 = mk('coatPlum', 'shawl',   { seed: 22, scale: 0.66 });
// --- 1947 civilians (c1 = s1, five years older) ---
export const c1  = mk('coatGrey',  'flatcap',   { seed: 15, mustache: 'grey' });
export const c2  = mk('coatBrown', 'clerkhair', { seed: 16 });
export const c3  = mk('coatNavy',  'fedoraBrown', { seed: 23 });
// --- Zoo ---
export const gac   = mk('zookeeper', 'keepercap', { seed: 17 });
export const khach = mk('tourist',   'straw',     { seed: 18 });

export const cast = [s1, s2, s3, s4, si, clerk, d1, d2, d3, be, cangQ, h1, h2, h3, dan1, dan2, dan3, dan4, c1, c2, c3, gac, khach];
cast.forEach((P) => scene.add(P.root));

export const props = [];
export const mine = (P, kind, side, w, h) => { const m = P.holdProp(kind, side, { w, h }); m.visible = false; props.push(m); return m; };

// --- Bear family ---
export const cub    = makeBear('cub');
export const wojtek = makeBear('adult');
export const old    = makeBear('old');
[cub, wojtek, old].forEach((a) => { scene.add(a.root); props.push(a.root); });
