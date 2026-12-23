// The cover (playbook 17): Tudor shows off a block of ice on the wharf; behind him all of Boston is laughing.
import * as E from './engine.js';
import { tudor, editor, boston, sheriff, prop } from './cast.js';
const { put, camMove, fitShadow, applyPreset, sky, d2r } = E;
const COVER_TEXT = [['IT WILL', 500, '#FFFFFF'], ['MELT!', 520, '#FFD25A']];   // text, largest size, colour

const hold = (m, arm, elbow, side, g) => { const a = (side ? 1 : -1) * d2r(arm + elbow); m.visible = true; m.rotation.z = -a; m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
function stage(t) {
  const W = E.world.wharf; E.world.show('wharf'); applyPreset(0, 'winter', 'winter'); E.grade && (E.grade.bloom = 0.05); W.set(t, {});
  put(tudor, -0.32, 0, 0.6, { expr: 'smug', armR: 62, elbowR: 46, armL: 26, elbowL: -40, blink: false, tilt: -3 }); hold(prop.block, 62, 46, 1, 0.02); prop.block.scale.setScalar(1.25);
  put(editor, -1.12, 0, -1.5, { expr: 'laugh', armR: 60, elbowR: 30, armL: 30, elbowL: 90, blink: false, lean: -4 });
  put(boston[1], 1.22, 0, -1.6, { expr: 'laugh', armL: 80, elbowL: 10, armR: 30, elbowR: 100, blink: false, lean: 5 });
  put(boston[0], 0.42, 0, -2.4, { expr: 'laugh', armL: 40, elbowL: 90, armR: 40, elbowR: 90, blink: false });
  camMove([0, 1.5, 4.1], [0, 1.5, 4.1], [0, 1.78, -1], [0, 1.78, -1], 52, 52, 0); fitShadow(0, 1.5, -1, 7); sky.at = [90, 120, -300]; sky.size = 20;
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
