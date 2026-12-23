// The cover (playbook §17): the lady is about to drink from the Thames; the gents behind her only worry about the smell.
import * as E from './engine.js';
import { gents, lady, prop } from './cast.js';
const { put, counter, camMove, fitShadow, applyPreset, sky } = E;
const COVER_TEXT = [['JUST', 500, '#FFFFFF'], ['ONE SIP...', 400, '#FFD25A']];   // text, largest size, colour

function stage(t) {
  const W = E.world.westminster, y = W.nearY, z = W.nearZ; E.world.show('westminster'); applyPreset(0.55); W.clock.parent.scale.setScalar(0.5); W.animate(t, 1, 1); W.boat.position.y = -20;
  W.fog.set({ op: 0 }); W.stink.set({ c: [0, 0, -6], box: [20, 1, 20], amount: 1, size: 2.2, rise: 3.4, life: 3 }, t);
  put(lady, -0.38, y, z + 4.2, { expr: 'content', armR: 42, elbowR: 100, armL: 14, blink: false }); prop.ladyGlass.scale.setScalar(1.35); counter(prop.ladyGlass, 42, 100, 1);
  put(gents[0], 0.36, y, z + 1.1, { expr: 'sick', armR: 40, elbowR: 118, blink: false }); counter(prop.hankies[0], 40, 118, 1);
  put(gents[1], 1.12, y, z + 1.1, { expr: 'sick', armR: 40, elbowR: 118, blink: false }); counter(prop.hankies[1], 40, 118, 1);
  camMove([0, y + 1.5, z + 7.4], [0, y + 1.5, z + 7.4], [0, y + 1.75, z], [0, y + 1.75, z], 52, 52, 0);
  fitShadow(0, 3, z - 6, 26); sky.at = [-13, 150, -290]; sky.size = 20;
}
window.renderCover = () => {
  const CW = 2160, CH = 3840, c = E.renderStill(stage, CW, CH), g = c.getContext('2d');
  const sh = g.createLinearGradient(0, 0, 0, CH * 0.42); sh.addColorStop(0, 'rgba(20,34,8,0.35)'); sh.addColorStop(1, 'rgba(20,34,8,0)');
  g.fillStyle = sh; g.fillRect(0, 0, CW, CH * 0.42);                       // darkens the top so the lettering stands out
  g.textAlign = 'center'; g.lineJoin = 'round'; let y = 600;               // top of line 1: safe in a 3:4 crop
  for (const [txt, max, col] of COVER_TEXT) {
    g.font = `900 ${max}px "Arial Black"`; const s = Math.min(max, max * 1620 / g.measureText(txt).width); y += s * 0.716;
    g.save(); g.translate(CW / 2, y); g.rotate(-0.035); g.font = `900 ${s}px "Arial Black"`; g.strokeStyle = '#141414'; g.lineWidth = 76;
    g.strokeText(txt, 0, 26); g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); y += 72;
  }
  return c.toDataURL('image/png');
};
