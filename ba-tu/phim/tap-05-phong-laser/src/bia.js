// Ảnh bìa: Bà Tư rắc bột năng, tia laser hiện ra chằng chịt quanh bà. window.veBia() -> jpeg 2160×3840
import { snap, cam } from '../../../nhan-vat/src/canh.js';
import { chu } from './do.js';
import { phong, baLaser, bung, dungBung, dung, hat, rac, banTay, xachKhuyu, NHO, THAP } from './laser.js';
window.veBia = () => {
  const S = {}, T = [[-.2, 1.5, .2, 1.34], [.1, .22, -.1, .42], [.5, .34, .4, .16], [-.7, 1.6, -.5, 1.9], [-.9, .9, -1.1, 1.3], [-1.0, 1.75, -.7, 1.45]];
  const s = phong(S, { tia: T }), b = baLaser(s), h = hat(s, 620, s.ds); s.nhay(0);
  dung(b); dungBung(b, [-.36, .84, .42]); b.pose({ head: [-.06, 0, 0] }).face('liec'); xachKhuyu(b); bung(b); const p = banTay(b, 'R');
  h((i, q) => rac(((9 - i / 620 * 1.7) % 1.7), p, i, 620, q)); s.tia.sang({ c1: [0, 1, 0], r1: 9, t: .3 });
  const c = snap(s, cam(30, 9 / 16, [.1, .95, 4.3], [-.02, .92, 0]), 2160, 3840), x = c.getContext('2d');
  x.scale(2, 2); chu(x, 'PHÒNG LASER', 540, 290, 142, '#fff', 1, -.04); chu(x, 'RẮC BỘT NĂNG?', 540, 470, 118, '#FFD25A', 1, -.04);
  return c.toDataURL('image/jpeg', .95);
};
