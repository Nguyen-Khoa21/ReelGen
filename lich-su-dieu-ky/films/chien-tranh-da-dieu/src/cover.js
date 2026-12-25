// The cover: the machine gun crew faces us; the bird they are hunting looks over their shoulder.
import * as E from './engine.js';
import { gunner, herd, emus } from './cast.js';
import { guns, crates } from './gear.js';
const { put, camMove, fitShadow, applyPreset } = E;
const COVER_TEXT = [['SÚNG MÁY', 470, '#FFFFFF'], ['THUA ĐÀ ĐIỂU', 480, '#FFD25A']];   // text, largest size, colour

function stage(t) {
  const W = E.world.farm; E.world.show('farm'); applyPreset(0, 'hot', 'hot'); W.set(t);
  camMove([0, 1.25, 5.4], [0, 1.25, 5.4], [0, 1.85, 0], [0, 1.85, 0], 52, 52, 0);
  crates[1].set(-0.55, 0, 0.7, -66); guns[0].set(-0.69, 0.5, 0.39, { yaw: 24 }, 0);
  put(gunner, -0.95, 0, -0.2, { expr: 'awe', armR: 34, elbowR: -60, armL: 30, elbowL: -62, blink: false, tilt: -6 });
  herd.set(t, { on: false });
  emus[0].set(0.5, 0, 0.1, { view: 'front', size: 1.35, expr: 'smug' }, 0.4); fitShadow(0, 1, 0, 6);
}
window.renderCover = () => {
  const CW = 2160, CH = 3840, c = E.renderStill(stage, CW, CH), g = c.getContext('2d');
  const sh = g.createLinearGradient(0, 0, 0, CH * 0.42); sh.addColorStop(0, 'rgba(10,24,60,0.35)'); sh.addColorStop(1, 'rgba(10,24,60,0)');
  g.fillStyle = sh; g.fillRect(0, 0, CW, CH * 0.42);                       // darkens the top so the lettering stands out
  g.textAlign = 'center'; g.lineJoin = 'round'; let y = 560;               // top of line 1: safe in a 3:4 crop
  for (const [txt, max, col] of COVER_TEXT) {
    g.font = `900 ${max}px "Segoe UI Black"`; const s = Math.min(max, max * 1620 / g.measureText(txt).width); y += s * 0.716;
    g.save(); g.translate(CW / 2, y); g.rotate(-0.035); g.font = `900 ${s}px "Segoe UI Black"`; g.strokeStyle = '#141414'; g.lineWidth = 76;
    g.strokeText(txt, 0, 26); g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); y += 72;
  }
  return c.toDataURL('image/png');
};
