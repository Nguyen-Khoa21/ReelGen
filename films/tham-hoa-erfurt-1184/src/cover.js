// The cover (playbook §17): the two rivals drop out of their meeting towards the pit.
import * as E from './engine.js';
import { tong, lanh } from './cast.js';
const COVER_TEXT = [['ĐANG HỌP', 440, '#FFFFFF'], ['RƠI HỐ XÍ?', 440, '#FFA446']];   // text, largest size, colour
const fall = (p, x, y, z, deg, pose) => { E.put(p, x, y, z, { blink: false, ...pose }); const a = E.d2r(deg), c = 0.8; p.root.rotation.z = a; p.root.position.set(x + c * Math.sin(a), y + c - c * Math.cos(a), z); };
function stage(t) {
  const W = E.world; W.show('cat'); E.applyPreset(0, 'evening', 'evening'); W.cat.set({ f1: 1, f2: 1, fallT: 0.5, level: -0.55 }); E.fitShadow(0, 1.8, 0, 7);
  fall(tong, -0.5, 0.36, 0.7, 16, { expr: 'awe', armL: 140, elbowL: 20, armR: 125, elbowR: 25 });
  fall(lanh, 0.56, 0.08, 0.8, -18, { expr: 'awe', armL: 128, elbowL: 25, armR: 142, elbowR: 20 });
  E.camMove([0, 1.2, 4.9], [0, 1.2, 4.9], [0, 1.55, 0], [0, 1.55, 0], 52, 52, 0);
}
window.renderCover = () => {
  const CW = 2160, CH = 3840, c = E.renderStill(stage, CW, CH), g = c.getContext('2d');
  const sh = g.createLinearGradient(0, 0, 0, CH * 0.42); sh.addColorStop(0, 'rgba(24,14,8,0.38)'); sh.addColorStop(1, 'rgba(24,14,8,0)');
  g.fillStyle = sh; g.fillRect(0, 0, CW, CH * 0.42);                       // darkens the top so the lettering stands out
  g.textAlign = 'center'; g.lineJoin = 'round'; let y = 520;
  for (const [txt, max, col] of COVER_TEXT) {
    g.font = `900 ${max}px "Segoe UI Black"`; const s = Math.min(max, max * 1660 / g.measureText(txt).width); y += s * 0.98;   // 0.98: cap height plus stacked Vietnamese marks
    g.save(); g.translate(CW / 2, y); g.rotate(-0.035); g.font = `900 ${s}px "Segoe UI Black"`; g.strokeStyle = '#141414'; g.lineWidth = 76;
    g.strokeText(txt, 0, 26); g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); y += 30;
  }
  return c.toDataURL('image/png');
};
