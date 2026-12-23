s=open('../tien-giay-ho-quy-ly/src/cover.js',encoding='utf8').read().split('\n')
i=[k for k,l in enumerate(s) if l.startswith('window.renderCover')][0]
h="""// The cover (playbook §17): the two rivals drop out of their meeting towards the pit.
import * as E from './engine.js';
import { tong, lanh } from './cast.js';
const COVER_TEXT = [['ĐANG HỌP', 440, '#FFFFFF'], ['RƠI HỐ XÍ?', 440, '#FFA446']];   // text, largest size, colour
const fall = (p, x, y, z, deg, pose) => { E.put(p, x, y, z, { blink: false, ...pose }); const a = E.d2r(deg), c = 0.8; p.root.rotation.z = a; p.root.position.set(x + c * Math.sin(a), y + c - c * Math.cos(a), z); };
function stage(t) {
  const W = E.world; W.show('cat'); E.applyPreset(0, 'evening', 'evening'); W.cat.set({ f1: 1, f2: 1, fallT: 0.5, level: -0.55 }); E.fitShadow(0, 1.8, 0, 7);
  fall(tong, -0.5, 0.36, 0.7, 16, { expr: 'awe', armL: 140, elbowL: 20, armR: 125, elbowR: 25 });
  fall(lanh, 0.56, 0.08, 0.8, -18, { expr: 'awe', armL: 128, elbowL: 25, armR: 142, elbowR: 20 });
  E.camMove([0, 1.2, 4.9], [0, 1.2, 4.9], [0, 1.55, 0], [0, 1.55, 0], 52, 52, 0);
}"""
open('src/cover.js','w',encoding='utf8').write(h+'\n'+'\n'.join(s[i:]))
