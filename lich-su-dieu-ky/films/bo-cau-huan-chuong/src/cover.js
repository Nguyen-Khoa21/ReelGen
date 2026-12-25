// The cover: a pigeon with a medal on a cushion, a general saluting it.
import * as E from './engine.js';
import { gen, beef, pigs } from './cast.js';
import { stand } from './gear.js';
const { put, camMove, fitShadow, applyPreset } = E;
const COVER_TEXT = [['CHIM BỒ CÂU', 440, '#FFFFFF'], ['CỨU CẢ LÀNG', 480, '#FFD25A']];   // text, largest size, colour

function stage(t) {
  const W = E.world.london; E.world.show('london'); applyPreset(0, 'gold', 'gold'); W.set(t);
  camMove([0, 1.2, 4.0], [0, 1.2, 4.0], [0, 1.62, 0], [0, 1.62, 0], 52, 52, 0);
  put(gen, -0.6, 0, -0.35, { expr: 'awe', armR: 28, elbowR: -50, armL: 96, elbowL: 118, blink: false, lean: 3 });
  stand.set(0.4, -0.18, 0.1, 1.1);
  pigs[0].set(0.4, 0.77, 0.15, { view: 'front', size: 1.18, expr: 'neutral', medal: true, tilt: 8, still: true }, 0.4); fitShadow(0, 1, 0, 6);
}
window.renderCover = () => {
  const CW = 2160, CH = 3840, c = E.renderStill(stage, CW, CH), g = c.getContext('2d');
  const sh = g.createLinearGradient(0, 0, 0, CH * 0.42); sh.addColorStop(0, 'rgba(10,24,60,0.35)'); sh.addColorStop(1, 'rgba(10,24,60,0)');
  g.fillStyle = sh; g.fillRect(0, 0, CW, CH * 0.42);                       // darkens the top so the lettering stands out
  g.textAlign = 'center'; g.lineJoin = 'round'; let y = 630;               // top of line 1: safe in a 3:4 crop
  for (const [txt, max, col] of COVER_TEXT) {
    g.font = `900 ${max}px "Segoe UI Black"`; const s = Math.min(max, max * 1620 / g.measureText(txt).width); y += s * 0.716;
    g.save(); g.translate(CW / 2, y); g.rotate(-0.035); g.font = `900 ${s}px "Segoe UI Black"`; g.strokeStyle = '#141414'; g.lineWidth = 76;
    g.strokeText(txt, 0, 26); g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); y += 150;
  }
  return c.toDataURL('image/png');
};
