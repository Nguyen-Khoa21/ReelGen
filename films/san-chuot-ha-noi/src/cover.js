// The cover (playbook §17): the official pays for a tail, while the rat it came from sits alive and grinning on the pile of tails.
import * as E from './engine.js';
import { tho, quan, rats, mine } from './cast.js';
import { putRat } from './animals.js';
const COVER_TEXT = [['TRẢ TIỀN', 440, '#FFFFFF'], ['MUA ĐUÔI?', 440, '#FFD25A']];   // text, largest size, colour
const tail = mine(tho, 'tail', 0, 0.36, 0.72), coin = mine(quan, 'coin', 0, 0.36, 0.36);
const hold = (m, arm, elbow, side, g) => { const a = (side ? 1 : -1) * E.d2r(arm + elbow); m.visible = true; m.rotation.z = -a; m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
function stage(t) {
  const W = E.world; W.show('office'); E.applyPreset(0, 'office', 'office'); W.office.set({ heap: 0.85, noPrice: true }); E.fitShadow(0, 1, 0, 6, E.ROOM_SUN);
  E.put(tho, 0.58, 0.02, 1.4, { expr: 'smug', armL: 62, elbowL: 84, armR: 20, elbowR: 30, blink: false }); hold(tail, 62, 84, 0, 0.27);
  E.put(quan, -0.76, 0.02, -0.5, { expr: 'happy', armL: 34, elbowL: 110, armR: 24, elbowR: 40, blink: false }); hold(coin, 34, 110, 0, -0.14);
  putRat(rats[1], t, -0.12, 1.2, 0.5, { s: 0.95, dir: 1, tail: false, sit: true, expr: 'smug' });
  E.camMove([0, 1.5, 5.0], [0, 1.5, 5.0], [0, 1.6, -1], [0, 1.6, -1], 48, 48, 0);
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
