// Ảnh bìa: Bà Tư đội hũ dưa cải trôi ngoài vũ trụ, giơ củ khoai sắp ném, con tàu "BẾP" phía sau. window.veBia() -> jpeg 2160×3840
import { snap, cam } from '../../../nhan-vat/src/canh.js';
import { chu } from './do.js';
import { vutru, khoai, baVuTru, xach, chanLo, tay, o, banTay, tau } from './vutru.js';
window.veBia = () => {
  const S = {}, s = vutru(S), b = baVuTru(s, { n: 7 }), q = khoai(1.7, 2); s.add(q); s.nhay(0); tau(s, [2.6, -1.5, -15]).rotation.y = -2.2;
  b.w.position.set(.06, -.22, 0); b.w.rotation.set(.03, .12, -.05); b.torso.rotation.set(.07, 0, 0); chanLo(b, 0); tay(b, 'L', o(b, .24, .8, .28)); xach(b);
  tay(b, 'R', o(b, -.5, .9, .38), -.5); const h = banTay(b, 'R'); q.position.set(h[0] - .07, h[1] + .06, h[2] + .03); q.rotation.set(.2, .2, .35); b.pose({ head: [0, -.12, 0] }).face('liec');
  const c = snap(s, cam(30, 9 / 16, [0, .35, 4.6], [0, .28, 0]), 2160, 3840), x = c.getContext('2d');
  x.scale(2, 2); chu(x, 'VŨ TRỤ', 540, 290, 235, '#fff', 1, -.04); chu(x, 'NÉM KHOAI?', 540, 510, 158, '#FFD25A', 1, -.04);
  return c.toDataURL('image/jpeg', .95);
};
