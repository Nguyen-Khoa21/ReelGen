// The cover (playbook 17): one soldier holds a whole tank over his head; two Frenchmen cannot believe it.
import * as E from './engine.js';
import { gi, frenchA, frenchB } from './cast.js';
const { put, camMove, fitShadow, applyPreset, sky } = E;
const COVER_TEXT = [['40 TONS?', 480, '#FFD25A'], ['NO.', 470, '#FFFFFF']];   // text, largest size, colour

function stage(t) {
  const W = E.world.field; E.world.show('field'); applyPreset(0, 'norm', 'norm'); E.grade && (E.grade.bloom = 0.05); W.set(t, { tank: [0.05, 1.93, -0.7, -0.5, 0.03] });
  put(gi[3], 0.1, 0, -0.65, { expr: 'smug', armR: 166, elbowR: 2, armL: 24, elbowL: -50, blink: false });
  put(frenchA, -1.0, 0, 0.7, { expr: 'awe', armR: 28, elbowR: 40, armL: 120, elbowL: 50, blink: false, tilt: 5 }); put(frenchB, 1.05, 0, 0.6, { expr: 'awe', armR: 118, elbowR: 60, armL: 26, elbowL: 34, blink: false, tilt: -5 });
  camMove([0, 1.3, 6.6], [0, 1.3, 6.6], [0, 2.75, -1], [0, 2.75, -1], 54, 54, 0); fitShadow(0, 1.5, -1, 7); sky.at = [90, 120, -300]; sky.size = 20;
}
window.renderCover = () => {
  const CW = 2160, CH = 3840, c = E.renderStill(stage, CW, CH), g = c.getContext('2d');
  const sh = g.createLinearGradient(0, 0, 0, CH * 0.42); sh.addColorStop(0, 'rgba(10,24,60,0.35)'); sh.addColorStop(1, 'rgba(10,24,60,0)');
  g.fillStyle = sh; g.fillRect(0, 0, CW, CH * 0.42);                       // darkens the top so the lettering stands out
  g.textAlign = 'center'; g.lineJoin = 'round'; let y = 600;               // top of line 1: safe in a 3:4 crop
  for (const [txt, max, col] of COVER_TEXT) {
    g.font = `900 ${max}px "Arial Black"`; const s = Math.min(max, max * 1620 / g.measureText(txt).width); y += s * 0.716;
    g.save(); g.translate(CW / 2, y); g.rotate(-0.035); g.font = `900 ${s}px "Arial Black"`; g.strokeStyle = '#141414'; g.lineWidth = 76;
    g.strokeText(txt, 0, 26); g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); y += 72;
  }
  return c.toDataURL('image/png');
};
