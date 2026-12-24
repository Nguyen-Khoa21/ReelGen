// The cover (playbook §17): private Wojtek salutes, cap on, between two grinning soldiers and a shocked officer.
import * as E from './engine.js';
import { si, s2, s3, wojtek } from './cast.js';
const COVER_TEXT = [['BINH NHÌ', 440, '#FFFFFF'], ['LÀ GẤU?!', 440, '#FFD25A']];   // text, largest size, colour
function stage(t) {
  const W = E.world; W.show('tap'); E.applyPreset(0, 'tapday', 'tapday'); W.tap.set(t, {}); E.fitShadow(0, 1, 0, 6);
  E.put(s2, -1.2, 0, -0.9, { expr: 'laugh', laugh: 1, blink: false }); E.put(s3, 1.34, 0, -0.9, { expr: 'happy', blink: false });
  wojtek.put(t, 0.34, 0, -0.1, { pose: 'salute', arm: 1, s: 1.02, cap: true, face: 'proud' });
  E.put(si, -0.72, 0, 0.62, { dir: 1, expr: 'awe', tilt: -14, armL: 24, elbowL: 30, armR: 40, elbowR: 60, blink: false });
  E.camMove([0, 1.5, 4.6], [0, 1.5, 4.6], [0, 1.98, 0], [0, 1.98, 0], 52, 52, 0);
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
