// The cover (playbook §17): a roaring tiger in front, the smug king between, the huge elephant behind.
import * as E from './engine.js';
import { vua, ho, voi } from './cast.js';
const COVER_TEXT = [['CẤM VOI', 440, '#FFFFFF'], ['THUA!', 440, '#FFD25A']];   // text, largest size, colour
function stage(t) {
  const W = E.world; W.show('arena'); E.applyPreset(0, 'day', 'day'); W.arena.set({ mode: 'royal', crowd: false }); E.scene.getObjectByName('bien').visible = false; E.fitShadow(0, 2, -13, 8);
  voi.put(t, -0.95, 0, -19.6, { s: 1.02, trunk: 'push', face: 'angry' });
  E.put(vua, -0.9, 0.02, -13.2, { expr: 'smug', armL: 34, elbowL: 96, armR: 34, elbowR: 96, blink: false });
  ho.put(t, 1.08, 0.09, -13.4, { dir: -1, s: 0.86, face: 'roar' });
  E.camMove([0, 1.4, -8.6], [0, 1.4, -8.6], [0, 1.6, -14], [0, 1.6, -14], 52, 52, 0);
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
