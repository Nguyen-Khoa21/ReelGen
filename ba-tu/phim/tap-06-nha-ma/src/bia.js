// Ảnh bìa: Bà Tư ngồi trải báo trước cửa, con ma bay sát bên. window.veBia() -> jpeg 2160×3840
import { snap, cam } from '../../../nhan-vat/src/canh.js';
import { baTu, gio } from '../../../nhan-vat/src/ba-tu.js';
import { chu } from './do.js';
import { nha, bao, xom, tay } from './nha-ma.js';
window.veBia = () => {
  const S = {}, s = nha(S), b = baTu({ hat: true }), B = bao(.62, .46), g = gio(true); s.add(b.g, B, g); s.nhay(1.5, .6, -.1);
  b.g.position.set(-.35, 0, .55); B.position.set(-.35, .24, 1.04); B.rotation.x = .62; g.position.set(.36, 0, .85); xom(b, 1, .5); tay(b, 'L', [-.06, .36, .88]); tay(b, 'R', [-.64, .36, .88]); b.pose({ head: [-.34, .22, 0] }).face('liec');
  const c = snap(s, cam(30, 9 / 16, [.06, 1.35, 5.75], [.06, .93, 0]), 2160, 3840), x = c.getContext('2d');
  x.scale(2, 2); chu(x, 'NHÀ MA', 540, 250, 190, '#fff', 1, -.04); chu(x, 'NGỒI TRẢI BÁO?', 540, 425, 112, '#FFD25A', 1, -.04);
  return c.toDataURL('image/jpeg', .95);
};
