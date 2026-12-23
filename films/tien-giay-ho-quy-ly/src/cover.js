// The cover (playbook §17): the farmer turns away from a fat fan of notes.
import * as E from './engine.js';
import { nau, lam, mine } from './cast.js';
const fan = mine(lam, 'xap', 0, 0.74, 0.74);
const hold = (m, arm, elbow, side, g) => { const a = (side ? 1 : -1) * E.d2r(arm + elbow); m.visible = true; m.rotation.z = -a; m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
const COVER_TEXT = [['ĐỔI LỜI 20%', 440, '#FFFFFF'], ['VẪN CHÊ?', 440, '#FFD25A']];   // text, largest size, colour
function stage(t) {
  const W = E.world; W.show('doi'); W.doi.g.children.forEach((m) => { if (Math.abs(m.position.y - 3.05) < 0.01 && Math.abs(m.position.z - 1.02) < 0.01) m.visible = false; }); E.applyPreset(0, 'day', 'day'); W.doi.set({ pile: [-0.05, 0.88, 0.2] }); E.fitShadow(0, 1.5, -1, 6);
  E.put(nau, -0.6, 0.03, 0.9, { expr: 'sick', armL: 70, elbowL: 88, armR: 40, elbowR: 30, blink: false, lean: -5 });
  E.put(lam, 0.72, 0.03, 0.45, { expr: 'happy', armL: 52, elbowL: 70, armR: 34, elbowR: 90, blink: false });
  hold(fan, 52, 70, 0, -0.16);
  E.camMove([0, 1.35, 4.2], [0, 1.35, 4.2], [0, 1.72, 0], [0, 1.72, 0], 52, 52, 0);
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
