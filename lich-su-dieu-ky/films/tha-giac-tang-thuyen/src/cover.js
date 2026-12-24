// The cover: the winner hands the beaten general a war boat tied with a gift bow.
import * as E from './engine.js';
import { ll, m1, m2 } from './cast.js';
const COVER_TEXT = [['THẮNG RỒI', 440, '#FFFFFF'], ['TẶNG THUYỀN?', 440, '#FFD25A']];   // text, largest size, colour
function stage(t) {
  const W = E.world, s = W.song; W.show('song'); E.applyPreset(0, 'riverHigh', 'riverHigh'); s.set(t, { level: 1, stakes: false, shore: { z: 1.6, y: 0.9 }, flow: -0.5, fleet: [0, -4, 0.8, 0] }); E.fitShadow(0, 2.5, 0, 9); E.sky.at = [70, 92, -300]; E.sky.size = 30;
  s.ship('ta', 0, 0.05, 3.0, -1.4, { k: 0.82, row: 0, bob: 0, sail: 1, crew: 0 }, t);
  E.put(ll, -0.62, 0.9, 3.7, { dir: 1, expr: 'happy', armL: 20, elbowL: 20, armR: 118, elbowR: 6, blink: false });
  E.put(m1, 0.72, 0.9, 3.7, { dir: -1, expr: 'awe', armL: 74, elbowL: 100, armR: 74, elbowR: 100, blink: false });
  E.camMove([0, 2.5, 8.0], [0, 2.5, 8.0], [0, 3.72, 0], [0, 3.72, 0], 52, 52, 0);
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
