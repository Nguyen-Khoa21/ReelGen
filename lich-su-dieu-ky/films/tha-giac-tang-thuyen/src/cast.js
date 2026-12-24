// The people of "Tặng thuyền cho giặc" (1427): Lê Lợi and his men, the Ming army, a memory of 1289.
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
const M = (kind, hat, seed, o = {}) => makePuppet({ kind, hat, seed, ...o });
export const ll = M('leLoi', 'khanNau', 1, { mustache: 'beard', scale: 1.08 });          // Lê Lợi
export const lt1 = M('lamTuong', 'khanNau', 2, { mustache: true, scale: 1.04 });          // the angry general
export const s1 = M('lamSon', 'khanNau', 3), s2 = M('lamSon2', 'khanNau', 4, { mustache: true }), s3 = M('lamSon', 'nonla', 5), s4 = M('lamSon2', 'khanNau', 6), s5 = M('lamSon', 'khanNau', 7, { mustache: true });
export const vt = M('minhTuong', 'minhHelmV', 8, { mustache: 'beard', scale: 1.06 });     // Vương Thông
export const pc = M('minhTuong', 'minhHelmV', 9, { mustache: true, scale: 0.98 });        // Phương Chính
export const mk = M('maKy', 'chuon', 10, { mustache: true, scale: 0.98 });                // Mã Kỳ
export const m1 = M('minh', 'minhHelm', 11), m2 = M('minh2', 'minhHelm', 12, { mustache: true }), m3 = M('minh', 'minhHelm', 13), m4 = M('minh2', 'minhHelm', 14), m5 = M('minh', 'minhHelm', 15, { mustache: true });
export const om = M('omaNhi', 'omaNhiHelm', 16, { mustache: 'beard', scale: 1.05 });      // Ô Mã Nhi
export const tr1 = M('linhTran', 'khandau', 17);
export const d1 = M('glBrown', 'nonla', 18), d2 = M('glTan', 'khanDen', 19, { mustache: true }), d3 = M('glGreen', 'bun', 20), d4 = M('glGrey', 'nonla', 21), ba = M('glBrown', 'khanDen', 22);
export const k1 = M('glRed', 'hair', 23, { scale: 0.68 }), k2 = M('glBlue', 'bun', 24, { scale: 0.62 });
export const cast = [ll, lt1, s1, s2, s3, s4, s5, vt, pc, mk, m1, m2, m3, m4, m5, om, tr1, d1, d2, d3, d4, ba, k1, k2];
cast.forEach((P) => scene.add(P.root));
export const props = [];
export const mine = (P, kind, side, w, h) => { const m = P.holdProp(kind, side, { w, h }); m.visible = false; props.push(m); return m; };
