// Máy chạy phim: renderFrame(n) dựng đúng cảnh chứa khung n rồi vẽ. Cảnh nào cũng tự đủ, nên chia nhiều máy vẽ song song được.
import { renderer, snap, cam } from '../../../nhan-vat/src/canh.js';
import { CANH } from './canh-quay.js';
const FPS = 30, lay = (f) => fetch(f).then((r) => r.json()), [words, canh] = await Promise.all([lay('./words.json'), lay('./canh.json')]);
let cu = null;
const don = (s) => { s.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } o.shadow?.dispose?.(); }); s.background?.dispose?.(); };
function mo(i) {
  const c = canh[i], t0 = c.f0 / FPS, so = parseInt(c.ten);
  const S = { d: (c.f1 - c.f0) / FPS, t0,
    w: (chu, n = 1) => { const L = words.filter((w) => w.canh === so && w.w.replace(/[.,?:!]/g, '').toLowerCase() === chu); if (!L[n - 1]) throw Error(`${c.ten}: không có chữ "${chu}" lần ${n}`); return L[n - 1].start - t0; },
    noi: (v, t) => { const T = t + t0, w = words.find((w) => w.v === v && T >= w.start && T < w.end); return w ? .3 + .7 * Math.abs(Math.sin((T - w.start) / Math.max(.12, w.end - w.start) * Math.PI)) : 0; } };
  const f = CANH[c.ten](S); return { i, f, S, s: S.scene };
}
window.soKhung = canh.at(-1).f1; window.dsCanh = canh;
window.veCanvas = (n, w = 1080, h = 1920) => {
  const i = canh.findIndex((c) => n < c.f1); if (!cu || cu.i !== i) { if (cu) don(cu.s); cu = mo(i); renderer.renderLists.dispose(); }
  const r = cu.f((n - canh[i].f0) / FPS), c = snap(cu.s, r.c, w, h);
  if (r.ve) { const x = c.getContext('2d'); x.save(); x.scale(w / 1080, h / 1920); r.ve(x, r.c); x.restore(); }
  return c;
};
window.renderFrame = (n, w, h, q = .95) => veCanvas(n, w, h).toDataURL('image/jpeg', q);
window.ready = true;
