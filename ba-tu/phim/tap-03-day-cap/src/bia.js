// Ảnh bìa: Bà Tư đứng giữa sợi cáp trên cao, sào cong oằn hai thúng bí. window.veBia() -> jpeg 2160×3840
import { snap, cam } from '../../../nhan-vat/src/canh.js';
import { chu } from './do.js';
import { troi, bacap, SAO } from './cap.js';
window.veBia = () => {
  const S = {}, s = troi(S, { zA: -15, sau: 'B' }), r = bacap(s).hai();
  s.gioi(3); r.dat({ m: 1.05, s0: SAO, ng: -.05, lac: 0 }); r.b.face('liec');
  const c = snap(s, cam(34, 9 / 16, [.55, 1.3, 8.0], [.02, .72, 0]), 2160, 3840), x = c.getContext('2d');
  x.scale(2, 2); chu(x, 'DÂY CÁP', 540, 300, 220, '#fff', 1, -.04); chu(x, '2 THÚNG BÍ?', 540, 520, 158, '#FFD25A', 1, -.04);
  return c.toDataURL('image/jpeg', .95);
};
