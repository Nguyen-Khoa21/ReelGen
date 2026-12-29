import { snap, cam } from '../../../nhan-vat/src/canh.js';
import { nha, bao, mayDo, chia, tham, treoNon, camTay, xom, dung, tay, chan, o, di, banTay, xien } from './nha-ma.js';
import { baTu, phuot, gio } from '../../../nhan-vat/src/ba-tu.js';
const A = 9 / 16;
window.thu = [
  () => { const s = nha(); s.nhay(1, .55); const b = baTu({ hat: true }), B = bao(.62, .46), g = gio(true); s.add(b.g, B, g); B.position.set(-.35, 0, 1.05); g.position.set(.36, 0, .85); b.g.position.set(-.35, 0, .55); xom(b, 1, .5); tay(b, 'L', [-.13, .06, 1.0]); tay(b, 'R', [-.57, .06, 1.0]); b.face('tinh'); treoNon(s); return [s, cam(34, A, [.05, 1.3, 5.9], [.0, 1.02, 0])]; },
  () => { const s = nha(); s.nhay(1.4, .9, -.35); const a = phuot(), m = mayDo(); s.add(a.g, m); a.g.position.set(-.2, 0, 1.5); dung(a); a.pose({ armR: [-1.2, 0, 0], elbowR: [-.6, 0, 0] }).face('tin'); camTay(a, 'R', m); return [s, cam(28, A, [.1, 1.5, 5.4], [.1, 1.2, 0])]; },
  () => { const s = nha(null, { cs: false, ngoai: true }); return [s, cam(26, A, [-.75, .75, -2.6], [-.3, .72, 0])]; },
  () => { const s = nha(); s.nhay(1, .1, 0, 1); s.cua.mo(1.3); return [s, cam(40, A, [.3, 1.5, 4.6], [0, 1.1, 0])]; },
  () => { const s = nha(); const T = tham(), k = chia(3), B = bao(); s.add(T, k, B); T.position.set(-.3, 0, 1.6); k.position.set(0, .9, 1.5); B.position.set(.5, 0, 1.2); return [s, cam(30, A, [.3, 1.9, 4.6], [0, .5, 1])]; },
];
window.veThu = (i, w = 540, h = 960) => { const [s, c] = thu[i](); return snap(s, c, w, h).toDataURL('image/jpeg', .92); };
window.ready = true;
