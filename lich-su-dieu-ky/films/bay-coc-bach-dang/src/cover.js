// The cover: a Yuan warship hung on the old stakes, its admiral and crew dumbfounded.
import * as E from './engine.js';
import { omn, n1, n2 } from './cast.js';
const COVER_TEXT = [['BẪY CŨ', 440, '#FFFFFF'], ['VẪN DÍNH!', 440, '#FFD25A']];   // text, largest size, colour
function stage(t) {
  const W = E.world, s = W.song; W.show('song'); E.applyPreset(0, 'riverLow', 'riverLow'); s.set(t, { level: 0, boats: false, flags: true }); E.fitShadow(0, 2, 0, 8); E.sky.at = [90, 120, -300];
  const X = 0.1, Y = 1.75, a = 0.2, K = 1; s.ship('ng', 0, X, Y, 0, { tilt: a, bob: 0, hole: 1, holeX: 0.1, k: K }, t); s.poke(0, -1.2, 0.2, 0.6, { h: 2.3, k: 1.3, rz: -0.1 }); s.poke(1, 1.45, 0.1, 0.6, { h: 3.0, k: 1.35, rz: 0.12 }); s.poke(2, -1.75, 0, 0.8, { h: 2.3, k: 1.4, rz: 0.08 });
  const on = (P, dx, z, pose) => { const h = 0.5; E.put(P, X + dx * Math.cos(a) - h * Math.sin(a), Y + h * Math.cos(a) + dx * Math.sin(a), z, pose); P.puppet.rotation.z = a * 0.6; }; on(omn, 0.05, -0.05, { expr: 'awe', armL: 125, elbowL: 40, armR: 125, elbowR: 40, blink: false }); on(n1, -0.98, -0.06, { expr: 'worried', armL: 110, elbowL: 50, armR: 30, blink: false }); on(n2, 1.05, -0.06, { expr: 'awe', armL: 60, elbowL: 110, armR: 115, elbowR: 40, blink: false });
  E.camMove([0, 2.3, 6.5], [0, 2.3, 6.5], [0, 3.17, 0], [0, 3.17, 0], 52, 52, 0);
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
