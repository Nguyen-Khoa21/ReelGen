// The cover (playbook 17): an official pays for a tail while the rat it came from stands right there.
import * as E from './engine.js';
import { offA, rats } from './cast.js';
const { put, camMove, fitShadow, applyPreset, sky } = E;
const COVER_TEXT = [['1¢', 620, '#FFD25A'], ['PER TAIL', 400, '#FFFFFF']];   // text, largest size, colour

function stage(t) {
  E.world.show('quarter'); applyPreset(0, 'trop', 'trop'); E.world.quarter.set(t);
  put(offA, 12.55, 0, -0.6, { expr: 'awe', armR: 66, elbowR: 112, armL: 66, elbowL: 112, blink: false });
  camMove([12, 0.85, 4.4], [12, 0.85, 4.4], [12, 1.62, -0.5], [12, 1.62, -0.5], 54, 54, 0); fitShadow(12, 1.2, 0, 5); sky.at = [90, 120, -300];
  rats[1].set(11.75, 0, 1.0, { size: 2.6, tail: 0, expr: 'smug' }, 1.1); [[3, 10.7, -1.0, 1], [5, 11.6, -1.35, 1], [7, 13.3, -1.1, -1]].forEach(([i, x, z, f]) => rats[i].set(x, 0, z, { size: 1.4, tail: 0, face: f, run: 5 }, 1.1 + i));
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
