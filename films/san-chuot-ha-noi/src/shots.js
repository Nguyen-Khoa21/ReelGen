// Every shot, in script order. setup(t, lt, dur, q): q('từ') is when that phrase is spoken.
import * as E from './engine.js';
import { shot } from './timeline.js';
import { tho, quan, quan2, tra, ba, kyluc, trai, nau, xam, rats, mine } from './cast.js';
import { putRat } from './animals.js';
const { put, camMove, fitShadow, applyPreset, ease, easeIO, lerp, step, sky, ROOM_SUN, clamp01 } = E;
const W = E.world, HERE = [];
// pin a prop's grip (g metres above its centre) to the hand, hanging straight whatever the arm does
const hold = (m, arm, elbow, side, g, extra = 0) => { const a = (side ? 1 : -1) * E.d2r(arm + elbow); m.visible = true; m.rotation.z = -a + E.d2r(extra); m.position.set(-g * Math.sin(a), -g * Math.cos(a), 0.006); };
const pop = (t, a, d = 0.16) => { const k = clamp01((t - a) / d); return k <= 0 ? 0 : k < 1 ? 1 + 0.35 * Math.sin(k * Math.PI) - (1 - k) * (1 - k) : 1; };
const P = {
  tail: mine(tho, 'tail', 1, 0.34, 0.68), tailL: mine(tho, 'tail', 0, 0.24, 0.48), lantern: mine(tho, 'lantern', 1, 0.24, 0.42), net: mine(tho, 'net', 0, 0.5, 1.0), sack: mine(tho, 'sack', 0, 0.42, 0.56), dead: mine(tho, 'deadrat', 0, 0.26, 0.57), deadR: mine(tho, 'deadrat', 1, 0.34, 0.74), nauDeadL: mine(nau, 'deadrat', 0, 0.26, 0.57), placard: mine(tho, 'placard', 1, 0.62, 1.063),
  nauNet: mine(nau, 'net', 1, 0.5, 1.0), nauSack: mine(nau, 'sack', 1, 0.42, 0.56), nauPl: mine(nau, 'placard', 1, 0.62, 1.063), nauLan: mine(nau, 'lantern', 0, 0.24, 0.42), nauDead: mine(nau, 'deadrat', 1, 0.26, 0.57), nauTail: mine(nau, 'tail', 1, 0.24, 0.48),
  xamPl: mine(xam, 'placard', 1, 0.62, 1.063), xamSack: mine(xam, 'sack', 1, 0.42, 0.56), baSack: mine(ba, 'sack', 0, 0.42, 0.56), baTail: mine(ba, 'tail', 1, 0.24, 0.48), ledger: mine(kyluc, 'ledger', 0, 0.44, 0.33), coin: mine(quan, 'coin', 0, 0.3, 0.3), coinR: mine(quan, 'coin', 1, 0.2, 0.2), hanky: mine(quan, 'hanky', 1, 0.24, 0.24), hankyKy: mine(kyluc, 'hanky', 1, 0.24, 0.24),
  thoCoin: mine(tho, 'coin', 0, 0.2, 0.2), traLan: mine(tra, 'lantern', 1, 0.24, 0.42), traiTail: mine(trai, 'tail', 1, 0.24, 0.48), quanTail: mine(quan, 'tail', 1, 0.3, 0.6),
};
const day = (name, preset = 'day') => { W.show(name); applyPreset(0, preset, preset); sky.at = [80, 92, -300]; sky.size = 26; };
const office = (o, scale = true) => { day('office', 'office'); W.office.set(o); W.office.scale.visible = scale; fitShadow(0, 1, 0, 6, ROOM_SUN); };
const street = (o = {}, preset = 'day') => { day('street', preset); W.street.set(o); sky.at = preset === 'day' ? [40, 130, -300] : [-26, 118, -300]; sky.size = preset === 'day' ? 22 : 17; };
const hall = (o = {}, preset = 'day') => { day('hall', preset); W.hall.set(o); fitShadow(0, 1.5, -2, 9); };
const tunnel = (t, cat = false) => { day('tunnel', 'tunnel'); W.tunnel.animate(t); W.tunnel.noCat.visible = cat; fitShadow(0, 1, -2, 7, ROOM_SUN); };

export const shots = [
  // ---------- hook ----------
  shot('S1a poster: one tail, one coin', (t, lt, dur) => {
    office({}); const u = ease(lt / dur);
    put(quan, -0.42, 0.02, -0.5, { expr: 'content', armL: 58, elbowL: 92, armR: 30, elbowR: 40 }); hold(P.coin, 58, 92, 0, -0.12);
    put(tho, 0.66, 0.02, 0.86, { expr: 'happy', armL: 62, elbowL: 84, armR: 16, elbowR: 14, tilt: 3 * Math.sin(t * 5) }); hold(P.tailL, 62, 84, 0, 0.19, 5 * Math.sin(t * 6));
    camMove([0.1, 1.55, 4.8], [0.1, 1.52, 4.4], [0.1, 1.3, 0], [0.1, 1.3, 0], 50, 50, u);
  }),
  shot('S1b tail for a coin, close', (t, lt, dur, q) => {
    office({}, false); const c = q('đổi được'), k = pop(t, c);
    put(quan, -0.44, 0.02, -0.45, { expr: k ? 'happy' : 'smug', armL: 10, armR: lerp(40, 66, k), elbowR: 82, lean: -3 }); if (k) hold(P.coinR, 66, 82, 1, -0.1);
    put(tho, 0.52, 0.02, -0.35, { expr: k ? 'awe' : 'happy', armL: 72, elbowL: 92, armR: 14 }); hold(P.tailL, 72, 92, 0, 0.19, 6 * Math.sin(t * 7));
    camMove([0.04, 1.45, 2.95], [0.03, 1.42, 2.55], [0.03, 1.22, -0.4], [0.03, 1.22, -0.4], 48, 48, ease(lt / dur));
  }),
  shot('S2a a rat in the street', (t, lt, dur) => {
    street(); fitShadow(0, 1, -3, 9); const x = lerp(-1.6, 0.12, ease(lt / dur));
    putRat(rats[0], t, x, 0.02, 0.6, { s: 1.0, run: 4, tail: false }); const near = lt > dur * 0.35;
    put(ba, -0.75, 0.02, -1.9, { expr: near ? 'awe' : 'content', armL: 20, armR: near ? 60 : 12, elbowR: near ? 90 : 10, hitAt: q0(t, lt, dur * 0.35) }); put(quan2, 0.95, 0.02, -2.6, { expr: near ? 'worried' : 'smug', armR: 20, elbowR: 60 });
    camMove([-0.1, 0.62, 3.6], [0.05, 0.6, 3.1], [0, 0.88, -1], [0.05, 0.82, -1], 54, 54, ease(lt / dur));
  }, { shift: 0.13 }),
  shot('S2b no tail', (t, lt, dur) => {
    street(); fitShadow(0, 0.4, 0, 4); putRat(rats[0], t, 0.0, 0.02, 0.6, { s: 1.0, dir: 1, tail: false, expr: 'smug' });
    camMove([-0.35, 0.72, 3.1], [-0.3, 0.64, 2.55], [0, 0.26, 0.6], [-0.02, 0.24, 0.6], 46, 46, ease(lt / dur));
  }),
  // ---------- the sewers ----------
  shot('S3a street over sewer', (t, lt, dur) => {
    day('cutaway'); W.cutaway.animate(t); const u = easeIO(lt / dur * 0.98); sky.at = [-34, 66, -300]; sky.size = 15;
    put(quan, -1.0 + t * 0.05, 0.02, -0.7, { walk: 1.4, expr: 'smug', armR: 20, elbowR: 60 }); put(quan2, 1.4 - t * 0.04, 0.02, -0.9, { walk: 1.4, expr: 'content' }); put(ba, -3.6 + t * 0.06, 0.02, -0.8, { walk: 1.6, expr: 'content' });
    put(kyluc, 1.5, -6.19, -1.6, { expr: 'awe', armR: 50, elbowR: 60, armL: 40, elbowL: 40 });
    camMove([0, 0.4, 20.5], [0.35, -5.0, 13.4], [0, -2.2, 0], [0.35, -5.4, 0], 46, 46, u); fitShadow(0, 0, -3, 14);
  }),
  shot('S3b modern', (t, lt, dur, q) => {
    tunnel(t); const a = step(t, q('Sạch sẽ') - 0.1, q('Sạch sẽ') + 0.15);
    put(quan, -0.1, 0.02, 0, { expr: 'smug', armR: lerp(30, 72, a), elbowR: lerp(96, 40, a), armL: lerp(30, 72, a), elbowL: lerp(96, 40, a), lean: -4, tilt: -4, hitAt: q('Sạch sẽ') });
    camMove([-0.2, 0.95, 2.6], [-0.14, 1.0, 2.25], [0.0, 1.08, 0], [-0.06, 1.12, 0], 54, 54, ease(lt / dur));
  }),
  shot('S3c the flush toilet', (t, lt, dur, q) => {
    day('bath', 'room'); fitShadow(0, 1, 0, 5, ROOM_SUN); const f = q('giật nước'), k = t > f ? 0.12 * Math.sin(clamp01((t - f) / 0.35) * Math.PI) : 0; W.bath.chain.position.y = 2.3 - k;
    put(quan, 0.86, 0.02, 0.0, { expr: t > f ? 'happy' : 'smug', armL: 66 - k * 60, elbowL: 66, armR: 26, elbowR: 70, hitAt: f });
    camMove([0.05, 1.45, 4.3], [0.12, 1.4, 3.7], [0.22, 1.28, 0], [0.24, 1.22, 0], 50, 50, ease(lt / dur));
  }),
  shot('S4a rat paradise', (t, lt, dur) => {
    tunnel(t); for (let i = 0; i < 26; i++) { const z = 0.6 - (i % 13) * 0.62, side = i % 3, sit = i % 4 === 1; putRat(rats[i], t, side === 0 ? -0.32 + (i % 5) * 0.12 : 0.15 + ((i * 7) % 10) * 0.14, 0.02, z, { s: 0.5 + (i % 4) * 0.09, dir: i % 2 ? -1 : 1, run: sit ? 0 : 1.6 + (i % 3) * 0.5, sit, col: ['grey', 'brown', 'dark'][i % 3], expr: sit ? 'smug' : '' }); }
    camMove([0.3, 1.9, 3.8], [0.25, 0.95, 2.5], [0.3, 0.55, -1.5], [0.3, 0.5, -1.5], 56, 56, ease(lt / dur));
  }, { shift: 0.1 }),
  shot('S4b no cats', (t, lt, dur) => {
    tunnel(t, true); putRat(rats[0], t, 0.2, 0.02, -0.4, { s: 0.95, sit: true, col: 'grey', expr: 'smug', rot: -0.05 }); putRat(rats[1], t, 0.75, 0.02, -0.1, { s: 0.5, sit: true, col: 'brown', expr: 'smug' }); putRat(rats[2], t, -0.3, 0.02, -1.4, { s: 0.6, col: 'dark', run: 1.4 });
    camMove([0.3, 0.8, 2.9], [0.42, 0.86, 2.4], [0.46, 0.8, -0.5], [0.52, 0.86, -0.5], 50, 50, ease(lt / dur));
  }, { shift: 0.06 }),
  shot('S4c up the pipe', (t, lt, dur) => {
    day('bath', 'room'); fitShadow(0, -3, 0, 6, ROOM_SUN); const y = lerp(-6.2, -2.0, lt / dur);
    for (let i = 0; i < 13; i++) putRat(rats[i], t, (i % 2 ? 0.2 : -0.2), y + 1.7 - i * 0.44, 0.6 + i * 0.004, { s: 0.78, run: 3.4, rot: Math.PI / 2, dir: 1, col: ['grey', 'brown', 'dark'][i % 3], hop: 0 });
    camMove([0.25, -4.9, 5.2], [0.1, -1.5, 5.2], [0, -4.9, 0.6], [0, -1.2, 0.6], 48, 48, easeIO(lt / dur));
  }),
  shot('S4d out of the toilet', (t, lt, dur, q) => {
    day('bath', 'room'); fitShadow(0, 1, 0, 5, ROOM_SUN); const c = q('chui lên'), k = pop(t, c, 0.24); W.bath.chain.position.y = 2.3;
    putRat(rats[0], t, 0, lerp(0.1, 0.56, k), 0.0, { s: 0.72, sit: true, expr: 'smug' }); if (t > c + 0.7) putRat(rats[1], t, -0.36, 0.02, 0.45, { s: 0.6, run: 3, dir: -1, col: 'brown' });
    put(quan, 0.88, 0.02, -0.15, { expr: k ? 'gag' : 'smug', armL: k ? 80 : 20, elbowL: k ? 70 : 20, armR: k ? 80 : 20, elbowR: k ? 70 : 60, lean: k ? 9 : 0, hitAt: c });
    camMove([0.2, 1.3, 3.5], [0.26, 1.2, 2.95], [0.34, 1.05, 0], [0.38, 0.98, 0], 50, 50, ease(lt / dur));
  }),
  // ---------- plague, and the first hunt ----------
  shot('S5 plague', (t, lt, dur) => {
    street({ plague: true, lamp: 14 }, 'night'); fitShadow(0, 1, -2, 8); for (let i = 0; i < 9; i++) putRat(rats[i], t, -2.2 + ((t * 0.9 + i * 0.63) % 4.6), 0.02, 0.9 - (i % 4) * 0.28, { s: 0.6 + (i % 3) * 0.1, run: 3, col: i % 2 ? 'dark' : 'grey' });
    put(ba, 0.1, 0.02, -2.5, { expr: 'worried', armR: 40, elbowR: 118, armL: 20, elbowL: 40 });
    camMove([0, 0.75, 4.6], [0, 0.8, 3.7], [0, 1.15, -1], [0, 1.18, -1], 52, 52, ease(lt / dur));
  }),
  shot('S6a the city hires', (t, lt, dur, q) => {
    street({ man: true }); fitShadow(0, 1, -2, 8);
    put(quan, -0.72, 0.02, -0.3, { expr: 'talk', talk: true, exprTalk: 'stern', armR: 78, elbowR: 6, armL: 20, elbowL: 70 });
    put(tho, 0.4, 0.02, -1.0, { expr: 'worried', armR: 34, elbowR: 60, armL: 40, elbowL: 40 }); hold(P.lantern, 34, 60, 1, 0.17); hold(P.net, 40, 40, 0, -0.3, 10); put(nau, 1.1, 0.02, -1.5, { expr: 'neutral', armL: 30, elbowL: 40, armR: 30, elbowR: 40 }); hold(P.nauNet, 30, 40, 1, -0.3, -10); put(xam, 1.65, 0.02, -2.4, { expr: 'worried' });
    camMove([0.1, 1.6, 4.9], [0.15, 1.5, 4.1], [0.2, 1.0, -0.5], [0.2, 1.0, -0.5], 50, 50, ease(lt / dur));
  }),
  shot('S6b chase', (t, lt, dur) => {
    tunnel(t); const x = Math.sin(t * 3) * 0.06;
    put(tho, 0.55 + x, 0.02, -0.5, { walk: 3.2, expr: 'stern', armR: 60, elbowR: 70, armL: 66, elbowL: 50, lean: 8 }); hold(P.lantern, 60, 70, 1, 0.17); hold(P.net, 66, 50, 0, -0.32, 20 * Math.sin(t * 9)); put(nau, 1.05, 0.02, -2.0, { walk: 3, expr: 'awe', armL: 60, elbowL: 70 }); hold(P.nauLan, 60, 70, 0, 0.17);
    for (let i = 0; i < 12; i++) putRat(rats[i], t, -0.35 + ((i * 5) % 9) * 0.2 + Math.sin(t * 4 + i) * 0.06, 0.02, 0.9 - (i % 4) * 0.3, { s: 0.46 + (i % 3) * 0.08, run: 4.5, dir: -1, col: ['grey', 'brown', 'dark'][i % 3], expr: 'wow', hop: 0.08 });
    camMove([-0.15, 0.85, 3.3], [0.0, 0.9, 2.7], [0.3, 0.98, -0.5], [0.35, 1.0, -0.5], 54, 54, ease(lt / dur));
  }),
  shot('S6c paid per rat', (t, lt, dur, q) => {
    office({}, false); const k = pop(t, q('từng con'));
    put(quan2, -0.45, 0.02, -0.4, { expr: 'content', armR: 64, elbowR: 70 }); put(nau, 0.55, 0.02, -0.3, { expr: 'happy', armL: 78, elbowL: 88 }); hold(P.nauDeadL, 78, 88, 0, 0.24, 4 * Math.sin(t * 8));
    putRat(rats[0], t, 0, -3, 0); W.office.coins.scale.set(1, 1 + 0.5 * k, 1);
    camMove([0.05, 1.4, 3.1], [0.04, 1.4, 2.7], [0.05, 1.22, -0.3], [0.05, 1.22, -0.3], 48, 48, ease(lt / dur));
  }),
  // ---------- 8.000 -> 15.000 -> 20.000 ----------
  ...[['S7a first week', 0, 0.36, 'tám nghìn', 'smug'], ['S7b end of May', 1, 0.62, 'mười lăm nghìn', 'awe'], ['S7c June', 2, 0.87, 'hơn hai mươi', 'worried']].map(([name, i, size, cue, expr]) => shot(name, (t, lt, dur, q) => {
    const k = pop(t, q(cue), 0.2); hall({ board: i, rats: lerp(size * 0.72, size, k), rx: -0.1 });
    put(quan, [0.72, 0.8, 0.92][i], 0.02, 0.9 - i * 0.05, { expr: k ? expr : 'neutral', armR: i ? 60 : 24, elbowR: i ? 100 : 70, armL: k ? 70 : 20, elbowL: k ? 60 : 30, lean: i * 3, hitAt: q(cue) });
    put(nau, [-0.8, -0.95, -1.05][i], 0.02, 0.55, { expr: i === 2 ? 'sick' : 'happy', armR: 56, elbowR: 70 }); hold(P.nauDead, 56, 70, 1, 0.22, 10 * Math.sin(t * 8));
    const z = [4.4, 5.0, 5.7][i]; camMove([0, 1.35 + i * 0.15, z + 0.9], [0, 1.35 + i * 0.15, z + 0.55], [0, 1.55, -0.6], [0, 1.55, -0.6], 50, 50, ease(lt / dur));
  })),
  shot('S8a still rats', (t, lt, dur) => {
    street({ man: true }); fitShadow(0, 0.6, 0, 5); for (let i = 0; i < 7; i++) { const a = clamp01((lt - i * 0.13) / 0.3); if (a > 0) putRat(rats[i], t, 0.55 + [0, -0.55, 0.5, -0.8, 0.62, -0.3, 0.3][i] * ease(a), lerp(-0.4, 0.03, ease(a)), 0.3 + [0, 0.35, 0.3, 0.1, 0.0, 0.75, 0.8][i] * ease(a), { s: 0.62, sit: i % 2 === 0, dir: i % 3 ? 1 : -1, run: i % 2 ? 2.4 : 0, col: ['grey', 'brown', 'dark'][i % 3], expr: 'smug' }); }
    camMove([0.4, 1.0, 3.7], [0.42, 0.85, 3.1], [0.5, 0.2, 0.3], [0.5, 0.14, 0.3], 54, 54, ease(lt / dur));
  }),
  shot('S8b the strike', (t, lt, dur, q) => {
    hall(); const c = q('đình công'), up = 8 * Math.sin(t * 9);
    put(tho, 0.02, 0.02, 0.8, { expr: 'stern', armR: 34 + up * 0.4, elbowR: 128, armL: 20, elbowL: 80, hitAt: c }); hold(P.placard, 34 + up * 0.4, 128, 1, -0.62, up * 0.5);
    put(nau, -0.95, 0.02, 0.1, { expr: 'stern', armR: 30 - up * 0.4, elbowR: 130, armL: 30, elbowL: 100 }); hold(P.nauPl, 30 - up * 0.4, 130, 1, -0.62, -up * 0.5); put(xam, 0.84, 0.02, -0.1, { expr: 'stern', armR: 30, elbowR: 130 + up * 0.4 }); hold(P.xamPl, 30, 130 + up * 0.4, 1, -0.62, up * 0.5);
    camMove([0.1, 1.0, 5.9], [0.1, 1.05, 5.2], [0.1, 1.62, -0.5], [0.1, 1.58, -0.5], 54, 54, ease(lt / dur));
  }),
  // ---------- the bright idea ----------
  shot('S9a the new plan', (t, lt, dur, q) => {
    hall(); const c = q('Ai cũng'), k = step(t, c - 0.1, c + 0.1);
    put(quan, 0, 0.02, 0.2, { expr: t < c ? 'content' : 'smug', talk: q.say(t, 'Ai cũng', 'được bắt'), exprTalk: 'smugTalk', armR: lerp(30, 40, k), elbowR: lerp(100, 128, k), armL: lerp(20, 60, k), elbowL: lerp(60, 50, k), lean: -5, tilt: -4, hitAt: c });
    camMove([0.1, 0.8, 2.85], [0.06, 0.84, 2.4], [0.0, 1.12, 0.2], [0.0, 1.18, 0.2], 54, 54, ease(lt / dur));
  }),
  shot('S9b hand in a tail', (t, lt, dur, q) => {
    hall({ poster: true }); const c = q('có tiền'), k = t > c;
    put(quan, -1.0, 0.02, -0.55, { expr: 'smug', talk: q.say(t, 'Cứ nộp', 'có tiền'), exprTalk: 'smugTalk', armR: 74, elbowR: 40, armL: 20, elbowL: 70 });
    put(tho, 0.42, 0.02, 0.55, { expr: k ? 'happy' : 'awe', armL: k ? 60 : 20, elbowL: k ? 110 : 20, armR: k ? 60 : 20, elbowR: k ? 110 : 20, hitAt: c }); put(ba, -0.32, 0.02, 0.75, { expr: k ? 'happy' : 'awe', armR: k ? 60 : 20, elbowR: k ? 100 : 20 }); put(xam, 1.02, 0.02, 0.2, { expr: k ? 'laugh' : 'awe' });
    camMove([0, 1.5, 5.4], [0, 1.45, 4.7], [0, 1.45, -0.6], [0, 1.42, -0.6], 50, 50, ease(lt / dur));
  }),
  shot('S10 nobody wants the bodies', (t, lt, dur, q) => {
    const k = easeIO((t - q('xác chuột') + 0.1) / 0.9); hall({ rats: 0.25 + 1.0 * k, rz: -2.0 });
    put(quan, -1.35, 0.02, 0.9, { expr: 'gag', armR: 36, elbowR: 172, armL: 50, elbowL: 40, lean: -8 }); hold(P.hanky, 36, 172, 1, 0.0); put(kyluc, 1.45, 0.02, 0.7, { expr: 'sick', armR: 36, elbowR: 172, armL: 30, elbowL: 60 }); hold(P.hankyKy, 36, 172, 1, 0.0);
    camMove([0, 1.7, 8.0], [0, 2.0, 9.6], [0, 2.0, -2], [0, 2.15, -2], 52, 52, easeIO(lt / dur));
  }),
  shot('S11a tails pour in', (t, lt, dur) => {
    office({ heap: lerp(0.55, 1.15, lt / dur) }); put(kyluc, -0.62, 0.02, -0.5, { expr: 'awe', armR: 40, elbowR: 60, armL: 40, elbowL: 70 });
    put(tho, 0.8, 0.02, 0.86, { expr: 'happy', armL: 62, elbowL: 40 + 10 * Math.sin(t * 8) }); hold(P.sack, 62, 40, 0, 0.2, 40); put(ba, 0.55, 0.02, -0.55, { expr: 'happy', armR: 44, elbowR: 98 }); hold(P.baTail, 44, 98, 1, 0.19, 8 * Math.sin(t * 7));
    camMove([0.12, 1.6, 4.3], [0.12, 1.5, 3.8], [0.12, 1.12, 0], [0.12, 1.12, 0], 50, 50, ease(lt / dur));
  }),
  shot('S11b a brilliant success', (t, lt, dur, q) => {
    office({ heap: 0.5 }, false); const c = q('Thành công'), k = t > c - 0.05, rub = 6 * Math.sin(t * 16);
    put(quan, -0.36, 0.02, -0.5, { expr: k ? 'smug' : 'content', talk: q.say(t, 'Thành công', 'rực rỡ'), exprTalk: 'smugTalk', armR: k ? 62 : 30, elbowR: k ? 100 : 110 + rub, armL: k ? 62 : 30, elbowL: k ? 100 : 110 - rub, lean: k ? -5 : 0, hitAt: c });
    put(quan2, 0.46, 0.02, -0.75, { expr: k ? 'laugh' : 'smug', laugh: k, armR: 30, elbowR: 110 - rub, armL: 30, elbowL: 110 + rub });
    camMove([0, 1.35, 3.0], [0.02, 1.35, 2.55], [0.05, 1.2, -0.5], [0.05, 1.22, -0.5], 50, 50, ease(lt / dur));
  }),
  // ---------- the turn ----------
  shot('S12a a rat crosses', (t, lt, dur, q) => {
    street(); fitShadow(0, 1, -2, 8); const x = lerp(-1.9, 0.5, ease(lt / dur));
    putRat(rats[0], t, x, 0.02, 0.9, { s: 0.8, run: 3.6, tail: false }); const s = x > -0.7; put(quan, -0.35, 0.02, -1.1, { expr: s ? 'neutral' : 'smug', blink: true, armR: 20, elbowR: 60, tilt: s ? 7 : 0 }); put(quan2, 0.62, 0.02, -1.6, { expr: 'smug', armL: 20, elbowL: 60 });
    camMove([0, 1.15, 4.4], [0.05, 1.05, 3.7], [0.05, 0.98, -0.8], [0.1, 0.92, -0.8], 50, 50, ease(lt / dur));
  }, { shift: 0.15 }),
  shot('S12b the stump', (t, lt, dur) => {
    street(); fitShadow(0, 0.4, 0, 4); putRat(rats[0], t, 0.12, 0.02, 0.9, { s: 1.0, dir: 1, tail: false, expr: 'smug' });
    camMove([-0.6, 0.55, 2.45], [-0.5, 0.52, 2.2], [-0.1, 0.32, 0.9], [-0.1, 0.32, 0.9], 42, 42, ease(lt / dur));
  }),
  shot('S12c and another, and another', (t, lt, dur, q) => {
    street(); fitShadow(0, 1, -2, 8); const c2 = E.words.findIndex((w, i) => i > 0 && w.start > q('Rồi con nữa') + 0.6 && /^Rồi/.test(w.w)), t2 = E.ws(c2), n = t < t2 ? 3 : 11;
    for (let i = 0; i < n; i++) { const t0 = i < 3 ? q('Rồi con nữa') : t2, x = -2.0 + (t - t0) * 2.3 - (i % 4) * 0.42 + 0.7; putRat(rats[i], t, x, 0.02, 1.0 - (i % 3) * 0.36, { s: 0.62 + (i % 3) * 0.08, run: 4, tail: false, col: ['grey', 'brown', 'dark'][i % 3], expr: 'smug' }); }
    const b = t >= t2; put(quan, -0.35, 0.02, -1.1, { expr: b ? 'gag' : 'worried', armR: b ? 80 : 30, elbowR: b ? 80 : 60, armL: b ? 80 : 20, elbowL: b ? 80 : 20, hitAt: b ? t2 : q('Rồi con nữa') }); put(quan2, 0.62, 0.02, -1.6, { expr: b ? 'awe' : 'neutral', armL: 20, elbowL: 60, hitAt: t2 });
    camMove([0.05, 0.85, 3.9], [0.05, 0.88, 3.4], [0.08, 0.92, -0.8], [0.08, 0.95, -0.8], 52, 52, ease(lt / dur));
  }, { shift: 0.17 }),
  shot('S13 why let them go', (t, lt, dur, q) => {
    office({}, false); put(quan, 0, 0.02, -0.42, { expr: lt > dur * 0.5 ? 'worried' : 'stern', armR: 30, elbowR: 128, armL: 24, elbowL: 80, tilt: 7 });
    camMove([-0.1, 1.3, 2.0], [-0.04, 1.32, 1.6], [0.02, 1.2, -0.42], [0.02, 1.22, -0.42], 48, 48, ease(lt / dur));
  }),
  // ---------- the arithmetic ----------
  shot('S14a one dead rat, one coin', (t, lt, dur, q) => {
    day('stage', 'diagram'); const S = W.stage; S.set(); fitShadow(0, 1, 0, 5); const k = pop(t, q('chỉ đổi được') + 0.1, 0.2);
    put(tho, -0.62, 0.02, 0, { expr: k ? 'neutral' : 'content', armR: 62, elbowR: 74, armL: 14 }); hold(P.deadR, 62, 74, 1, 0.31, 5 * Math.sin(t * 5)); S.eq.visible = !!k; S.eq.position.set(0.28, 1.05, 0.1); S.eq.scale.setScalar(0.7); if (k) { S.big.visible = true; S.big.position.set(0.8, 1.05, 0.1); S.big.scale.setScalar(0.66 * k); S.big.rotation.y = 0.3 * Math.sin(t * 3); }
    camMove([0.1, 1.05, 5.2], [0.1, 1.05, 4.8], [0.1, 0.9, 0], [0.1, 0.9, 0], 46, 46, ease(lt / dur));
  }),
  shot('S14b alive and breeding', (t, lt, dur, q) => {
    day('stage', 'diagram'); const S = W.stage; S.set(); S.bed.visible = true; fitShadow(0, 1, 0, 5); const m = q('Mỗi lứa'), s = q('bảy tám con');
    putRat(rats[0], t, lt < 0.4 ? lerp(-1.8, 0, ease(lt / 0.4)) : 0, 0.12, -0.1, { s: 1.15, run: lt < 0.4 ? 4 : 0, tail: false, expr: 'smug', col: 'grey' }); const b = q('vẫn đẻ');
    for (let i = 0; i < 8; i++) { const k = pop(t, (i < 2 ? b : m) + (i < 2 ? i * 0.12 : (i - 2) * 0.1), 0.18); if (k) putRat(rats[i + 1], t, -0.72 + (i % 4) * 0.46 + (i < 4 ? 0 : 0.14), 0.02, i < 4 ? 1.0 : 0.5, { s: 0.4 * k, dir: i % 2 ? 1 : -1, col: ['brown', 'grey'][i % 2], expr: 'wow' }); }
    camMove([0, 1.15, 4.4], [0, 1.0, 3.8], [0, 0.55, 0], [0, 0.5, 0], 46, 46, easeIO(lt / dur));
  }, { shift: 0.14 }),
  shot('S14d every tail is a coin', (t, lt, dur, q) => {
    day('stage', 'diagram'); const S = W.stage; S.set(); fitShadow(0, 1, 0, 5); const c = q('mọc sẵn');
    for (let i = 0; i < 6; i++) { const x = (i % 2) * 0.92 - 0.4, y = 1.86 - Math.floor(i / 2) * 0.62; putRat(rats[i + 1], t, x, y - 0.35, 0.2, { s: 0.62, dir: 1, run: 0, col: ['brown', 'grey'][i % 2], expr: 'smug' }); const k = pop(t, c + i * 0.11, 0.16); if (k) { const o = S.coins[i]; o.visible = true; o.position.set(x - 0.2, y + 0.12, 0.3); o.scale.setScalar(0.42 * k); o.rotation.y = 0.35 * Math.sin(t * 4 + i); } }
    camMove([0.02, 1.2, 4.7], [0.02, 1.2, 4.2], [0.04, 1.0, 0], [0.04, 1.0, 0], 46, 46, ease(lt / dur));
  }, { shift: 0.08 }),
  shot('S14c the rat savings bank', (t, lt, dur, q) => {
    street({ bank: true }); fitShadow(0.3, 1, -0.5, 6); const c = q('gửi tiết kiệm'), n = Math.max(0, Math.floor((t - c + 0.18) / 0.36)), k = clamp01(((t - c + 0.18) / 0.36) % 1), go = t > c - 0.18;
    put(tho, 1.05, 0.02, 0.0, { expr: 'smug', armL: 66, elbowL: go ? 10 + 34 * k : 44, armR: 26, elbowR: 100, lean: 7, tilt: 5, hitAt: c });
    putRat(rats[0], t, 0.55, go ? lerp(0.75, -0.5, k * k) : 0.75 + 0.02 * Math.sin(t * 14), 0.3, { s: 0.7, col: ['grey', 'brown', 'dark'][n % 3], tail: false, dir: -1, expr: 'wow', run: 3, hop: 0 }); 
    camMove([0.55, 1.35, 4.9], [0.57, 1.3, 4.3], [0.6, 1.32, 0], [0.6, 1.3, 0], 50, 50, ease(lt / dur));
  }),
  // ---------- the farm ----------
  shot('S15a the inspector goes out of town', (t, lt, dur) => {
    day('farm', 'dusk'); W.farm.set(false); sky.at = [40, 60, -300]; sky.size = 30; fitShadow(0, 1, -3, 10); put(tra, lerp(0.75, 0.15, lt / dur), 0.02, lerp(1.0, 0.0, lt / dur), { walk: 2, expr: 'stern', armR: 30, elbowR: 60 }); hold(P.traLan, 30, 60, 1, 0.17);
    camMove([-0.3, 1.5, 5.4], [-0.15, 1.45, 4.6], [0, 1.35, -2], [0.05, 1.2, -2], 54, 54, ease(lt / dur));
  }),
  shot('S15b what he sees', (t, lt, dur, q) => {
    day('farm', 'dusk'); W.farm.set(false); sky.at = [40, 60, -300]; sky.size = 30; fitShadow(0, 1, 0, 6); const c = q('không ai ngờ'), k = t > c; put(tra, 0, 0.02, 0, { expr: k ? 'awe' : 'stern', armR: 40, elbowR: 70, armL: k ? 80 : 20, elbowL: k ? 80 : 30, lean: 5, hitAt: c }); hold(P.traLan, 40, 70, 1, 0.17);
    camMove([-0.15, 1.2, 2.5], [-0.08, 1.22, 2.0], [0.02, 1.12, 0], [0.02, 1.16, 0], 50, 50, ease(lt / dur));
  }),
  shot('S15c the rat farm', (t, lt, dur, q) => {
    day('farm', 'dusk'); W.farm.set(true); sky.at = [40, 60, -300]; sky.size = 30; fitShadow(0, 1.5, -1.5, 8); W.farm.slots.forEach(([x, y, z], i) => { for (let j = 0; j < 2; j++) putRat(rats[i * 2 + j], t, x - 0.22 + j * 0.42, y, z + 0.02 + j * 0.05, { s: 0.6, sit: (i + j) % 2 === 0, dir: j ? -1 : 1, run: (i + j) % 2 ? 2 : 0, col: ['grey', 'brown', 'dark'][(i + j) % 3], expr: 'smug', hop: 0.02 }); });
    put(trai, 0.95, 0.02, -0.4, { expr: 'happy', armL: 74, elbowL: 50, armR: 36, elbowR: 100, hitAt: q('trại') }); hold(P.traiTail, 36, 100, 1, 0.19, 6 * Math.sin(t * 6));
    camMove([0.05, 1.5, 4.9], [0.05, 1.6, 5.3], [0.05, 1.5, -1], [0.05, 1.6, -1], 50, 50, easeIO(lt / dur));
  }),
  shot('S16 the bounty is cut', (t, lt, dur, q) => {
    const k = pop(t, q('bị cắt'), 0.2); office({ stamp: k, heap: 0.55 }, false); put(quan, -0.45, 0.02, -0.7, { expr: 'stern', armR: 60, elbowR: 100, armL: 24, elbowL: 70, hitAt: q('bị cắt') }); put(tho, 0.6, 0.02, 0.86, { expr: k ? 'awe' : 'content', armR: k ? 60 : 20, elbowR: k ? 80 : 20, armL: 20, elbowL: 20 });
    camMove([0.05, 1.6, 4.3], [0.05, 1.7, 3.7], [0.06, 1.42, -0.3], [0.06, 1.5, -0.3], 50, 50, ease(lt / dur));
  }),
  shot('S17a the dream', (t, lt, dur) => {
    street(); fitShadow(0, 1, -3, 9); put(quan, 0.0, 0.02, 0.6, { expr: 'content', armR: 70, elbowR: 30, armL: 24, elbowL: 80, lean: -3 });
    camMove([-0.2, 1.35, 5.8], [-0.12, 1.3, 4.7], [0, 1.45, -2], [0, 1.35, -2], 50, 50, ease(lt / dur));
  }),
  shot('S17b what they paid for', (t, lt, dur) => {
    office({ tails: 0.25, stamp: 0 }); W.office.scale.visible = false; W.office.tails.visible = false; putRat(rats[0], t, 0.42, 0.87, 0.18, { s: 0.8, sit: true, tail: false, expr: 'smug' }); put(quan, -0.36, 0.02, -0.5, { expr: 'worried', armL: 58, elbowL: 92, armR: 30, elbowR: 40, tilt: 5 }); hold(P.coin, 58, 92, 0, -0.12);
    camMove([0.04, 1.4, 3.2], [0.04, 1.38, 2.75], [0.05, 1.22, 0], [0.05, 1.22, 0], 50, 50, ease(lt / dur));
  }),
  shot('S17c tails', (t, lt, dur) => {
    const k = 1 - (1 - clamp01(lt / 0.3)) ** 3; office({ tails: lerp(0.5, 1, k) }); put(quan, 0, lerp(-0.2, 0.36, k), 0.2, { expr: 'sick', armL: 78, elbowL: 64, armR: 78, elbowR: 64, tilt: 4 * Math.sin(t * 6), hitAt: E.ws(E.words.length - 1) }); hold(P.quanTail, 78, 64, 1, 0.23, 8 * Math.sin(t * 7));
    putRat(rats[0], t, 0.7, 0.88, 0.95, { s: 0.55, sit: true, tail: false, expr: 'smug' });
    camMove([0, 1.45, 5.0], [0, 1.5, 4.3], [0, 1.25, 0], [0, 1.28, 0], 50, 50, ease(lt / dur));
  }),
];
function q0(t, lt, at) { return t - lt + at; }
