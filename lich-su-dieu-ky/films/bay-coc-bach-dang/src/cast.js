// cast.js for "Cái bẫy trên sông Bạch Đằng"
// Contract: ngo, nh1/nh2, thd, tkd, t1–t4, g1–g3, omn, n1–n4, cu, v1–v3
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
import { makeCrab } from './animals.js';

// --- 938 era ---
export const ngo = makePuppet({ kind: 'ngoQuyen', hat: 'bui',      seed: 1 });            // Ngô Quyền
export const nh1 = makePuppet({ kind: 'namHan',   hat: 'sonHelm',   seed: 4 });            // Nam Hán soldier 1
export const nh2 = makePuppet({ kind: 'namHan',   hat: 'sonHelm',   mustache: true, seed: 6 }); // Nam Hán soldier 2

// --- 1288 era ---
export const thd = makePuppet({ kind: 'glBlue',   hat: 'phocdau',  mustache: 'beardG', seed: 2, scale: 1.05 }); // Trần Hưng Đạo (grey beard, dark blue)
export const tkd = makePuppet({ kind: 'glTeal',   hat: 'bui',      mustache: 'beard',  seed: 3 });               // Trần Khánh Dư (teal, short beard)
export const t1  = makePuppet({ kind: 'linhTran', hat: 'khandau',  seed: 7 });
export const t2  = makePuppet({ kind: 'linhTran', hat: 'khandau',  seed: 8 });
export const t3  = makePuppet({ kind: 'linhTran', hat: 'khandau',  seed: 9 });
export const t4  = makePuppet({ kind: 'linhTran', hat: 'khandau',  seed: 10 });
export const g1  = makePuppet({ kind: 'linhTran', hat: 'phocdau',  seed: 11, scale: 1.08 }); // general 1
export const g2  = makePuppet({ kind: 'linhTran', hat: 'phocdau',  mustache: true, seed: 12, scale: 1.08 });
export const g3  = makePuppet({ kind: 'linhTran', hat: 'phocdau',  seed: 13, scale: 1.08 });

// --- Yuan invaders ---
export const omn = makePuppet({ kind: 'omaNhi',   hat: 'omaNhiHelm', mustache: true, seed: 1, scale: 1.15 }); // Ô Mã Nhi
export const n1  = makePuppet({ kind: 'nguyen',   hat: 'mongHelm', mustache: true, seed: 14 });
export const n2  = makePuppet({ kind: 'nguyen',   hat: 'mongHelm', seed: 15 });
export const n3  = makePuppet({ kind: 'nguyen',   hat: 'mongHelm', mustache: true, seed: 16 });
export const n4  = makePuppet({ kind: 'nguyen',   hat: 'mongHelm', seed: 17 });

// --- Riverside stall lady ---
export const cu  = makePuppet({ kind: 'glBrown',  hat: 'khanDen',  head: '#D4B090', scale: 0.85, seed: 2 }); // bà cụ, betel-dark skin

// --- 1953 villagers ---
export const v1  = makePuppet({ kind: 'babrown',  hat: 'nonla',    seed: 18 });
export const v2  = makePuppet({ kind: 'babrown',  hat: 'nonla',    seed: 19 });
export const v3  = makePuppet({ kind: 'babrown',  hat: 'nonla',    seed: 20 });

export const cast = [ngo, nh1, nh2, thd, tkd, t1, t2, t3, t4, g1, g2, g3, omn, n1, n2, n3, n4, cu, v1, v2, v3];
cast.forEach((P) => scene.add(P.root));

export const props = [];
export const mine = (P, kind, side, w, h) => { const m = P.holdProp(kind, side, { w, h }); m.visible = false; props.push(m); return m; };

// crab for comedy in S6b
export const crab = makeCrab();
scene.add(crab.root);
props.push(crab.root);
