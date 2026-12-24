// The people of "Con thuyền sơn xanh" (1390): Trần court and soldiers, Cham king, officers and crew.
import { scene } from './engine.js';
import { makePuppet } from './puppets.js';
const M = (kind, hat, seed, o = {}) => makePuppet({ kind, hat, seed, ...o });
export const cbn = M('chamVua', 'chamVua', 1, { mustache: true, scale: 1.1 });        // Chế Bồng Nga
export const blk = M('chamQuan', 'chamKhan', 2, { mustache: true, scale: 0.92 });     // Ba Lậu Kê
export const ln = M('chamTuong', 'chamKhanDo', 3, { mustache: true, scale: 1.05 });   // La Ngai
export const c1 = M('chamLinh', 'chamKhanDo', 4), c2 = M('chamLinh2', 'chamKhanDo', 5), c3 = M('chamLinh', 'chamKhanDo', 6);
export const tkc = M('glBlue', 'bui', 7, { scale: 1.05 });                            // Trần Khát Chân, young, no beard
export const thh = M('vuaTran', 'xungthien', 8, { mustache: 'beardG', scale: 1.04 }); // the retired emperor
export const thn = M('aoLot', 'bui', 9, { mustache: 'beardG', scale: 1.04 });         // the same man in his night robe
export const vtr = M('vuaTran', 'xungthien', 10, { mustache: true, scale: 1.04 });    // the king who marched
export const q1 = M('quanDo', 'phocdau', 11, { mustache: 'beard' }), q2 = M('quanLam', 'phocdau', 12), q3 = M('quanLuc', 'phocdau', 13, { mustache: true });
export const t1 = M('linhTran', 'khandau', 14), t2 = M('linhTran', 'khandau', 15, { mustache: true }), t3 = M('linhTran', 'khandau', 16), t4 = M('linhTran', 'khandau', 17), t5 = M('linhTran', 'khandau', 18, { mustache: true });
export const d1 = M('glBrown', 'bald', 19), d2 = M('glTan', 'khanDen', 20), d3 = M('glGreen', 'khanDen', 21);
export const cast = [cbn, blk, ln, c1, c2, c3, tkc, thh, thn, vtr, q1, q2, q3, t1, t2, t3, t4, t5, d1, d2, d3];
cast.forEach((P) => scene.add(P.root));
export const props = [];
export const mine = (P, kind, side, w, h) => { const m = P.holdProp(kind, side, { w, h }); m.visible = false; props.push(m); return m; };
