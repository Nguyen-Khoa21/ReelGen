// The cover (playbook 17): Skinner holds up his jacketed pilot in front of a Navy bomb; the experts behind are crying with laughter.
import * as E from './engine.js';
import { skinner, scientists, general, birds } from './cast.js';
import { animatePuppet, billboard } from './puppets.js';
E.PRESETS.cover = { ...E.PRESETS.room, sun: '#FFE9C2', sunI: 3.8, hs: '#DDEEFF', hg: '#E8B070', hI: 1.9 };
const { put, camMove, fitShadow, applyPreset, d2r, camera } = E;
const COVER_TEXT = [['MEET THE', 460, '#FFFFFF'], ['PILOT', 560, '#FFD25A']];   // text, largest size, colour
function stage(t) {
  const W = E.world.hangar; E.world.show('hangar'); applyPreset(0, 'cover', 'cover'); W.set(t); W.sign.visible = false; W.bomb.position.y -= 0.42;
  camMove([0, 1.5, 3.9], [0, 1.5, 3.9], [0, 1.78, -1], [0, 1.78, -1], 52, 52, 0); camera.updateMatrixWorld(true);
  put(skinner, -0.3, 0, 0.75, { expr: 'smug', armR: 66, elbowR: 40, armL: 26, elbowL: -40, blink: false, tilt: -3 });
  animatePuppet(skinner, t); billboard(skinner, camera); skinner.root.updateMatrixWorld(true);
  const h = skinner.arms[1].hand.getWorldPosition(skinner.root.position.clone()), B = birds[0]; B.root.scale.setScalar(1.75); B.set(h.x + 0.02, h.y - 0.01, h.z + 0.1, { face: -1, expr: 'proud', blink: false }, t);
  put(scientists[0], -1.12, 0, -1.4, { expr: 'laugh', armR: 50, elbowR: 60, armL: 30, elbowL: 90, blink: false, lean: -5 });
  put(general, 1.18, 0, -1.6, { expr: 'laugh', armL: 80, elbowL: 10, armR: 30, elbowR: 100, blink: false, lean: 5 });
  fitShadow(0, 1.5, -1, 7);
}
window.renderCover = () => {
  const CW = 2160, CH = 3840, c = E.renderStill(stage, CW, CH); E.world.hangar.sign.visible = true; const g = c.getContext('2d');
  const sh = g.createLinearGradient(0, 0, 0, CH * 0.42); sh.addColorStop(0, 'rgba(10,24,60,0.12)'); sh.addColorStop(1, 'rgba(10,24,60,0)');
  g.fillStyle = sh; g.fillRect(0, 0, CW, CH * 0.42);                       // darkens the top so the lettering stands out
  g.textAlign = 'center'; g.lineJoin = 'round'; let y = 600;               // top of line 1: safe in a 3:4 crop
  for (const [txt, max, col] of COVER_TEXT) {
    g.font = `900 ${max}px "Arial Black"`; const s = Math.min(max, max * 1620 / g.measureText(txt).width); y += s * 0.716;
    g.save(); g.translate(CW / 2, y); g.rotate(-0.035); g.font = `900 ${s}px "Arial Black"`; g.strokeStyle = '#141414'; g.lineWidth = 76;
    g.strokeText(txt, 0, 26); g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); y += 72;
  }
  return c.toDataURL('image/png');
};
