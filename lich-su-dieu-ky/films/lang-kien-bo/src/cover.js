// The cover: the lawyer shakes a beetle's hand in court.
import * as E from './engine.js';
import { lawG, judge, bugs, prop } from './cast.js';
import { dock, DOCK, glints } from './gear.js';
const { put, camMove, fitShadow, applyPreset } = E;
const COVER_TEXT = [['LUẬT SƯ', 480, '#FFFFFF'], ['CHO BỌ?', 480, '#FFD25A']];   // text, largest size, colour

function stage(t) {
  const W = E.world.court; E.world.show('court'); applyPreset(0, 'court', 'court'); W.set(t, { sx: 1.55, desk: null });
  camMove([0, 1.2, 3.5], [0, 1.2, 3.5], [0, 1.45, 0], [0, 1.45, 0], 52, 52, 0);
  put(lawG, -0.45, 0, 0.1, { expr: 'smug', armR: 74, elbowR: 8, armL: 28, elbowL: -50, blink: false, lean: 3 });
  dock.set(0.5, 0, 0.3, 1.05, -0.05); bugs[0].set(0.48, DOCK * 1.05, 0.42, { size: 0.76, view: 'front', expr: 'smug' }, t);
  fitShadow(0, 1, 0, 5);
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
