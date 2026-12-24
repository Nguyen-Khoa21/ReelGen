// WOJTEK shots A: parade ground (S1, S2), desert camp (S4, S5, S9), paper stage (S7), Edinburgh zoo (S12, S13, S14). Cues come from the narration through q().
import { E, W, put, camMove, shot, hold, pop, day, puff, fitShadow, ease, easeIO, lerp, step, sky, clamp01 } from './shotkit.js';
import { s1, s2, s3, s4, si, clerk, d1, d2, d3, c1, c2, c3, gac, khach, cub, wojtek, old } from './cast.js';

const shake = (t, t0, a = 0.07, d = 0.35) => { const u = (t - t0) / d; return u > 0 && u < 1 ? a * (1 - u) * Math.sin(t * 75) : 0; };
const cam = (p0, p1, l0, l1, u, f = 52, s = 0) => camMove([p0[0] + s, p0[1] + s * 0.7, p0[2]], [p1[0] + s, p1[1] + s * 0.7, p1[2]], [l0[0] + s, l0[1], l0[2]], [l1[0] + s, l1[1], l1[2]], f, f, u);
const row = (kind = 'linh', x = 0, top = 0.73, d = 4.2, s = 1) => [kind, x, top, d, s];
const lean = (P, a) => { P.puppet.rotation.z = a; };
const show = (m, x, y, z, s = 1, rz = 0) => { m.visible = s > 0.001; m.position.set(x, y, z); m.scale.setScalar(Math.max(0.001, s)); m.rotation.z = rz; };
const bounce = (t, a, d = 0.3) => { const k = clamp01((t - a) / d); return k > 0 && k < 1 ? Math.sin(k * Math.PI) : 0; };
const mark = (b, on) => { b.mark.visible = on; b.mark.scale.setScalar(0.52); b.mark.position.x = 0.645; b.mark.position.y = 0.0; };   // clear of the rank, inside the page
const cheer = (t, i = 0) => ({ armL: 130 + 22 * Math.sin(t * 11 + i), elbowL: 25, armR: 128 + 22 * Math.sin(t * 10 + i * 2 + 1), elbowR: 25, expr: 'laugh', laugh: 1 });
const tap = (t, o, sh = [0, 1, 0, 6]) => { day('tap', 'tapday'); W.tap.set(t, o); fitShadow(...sh); return W.tap.o; };
const trai = (t, o, sh = [0, 1, 0, 6]) => { day('trai', o?.night ? 'campnight' : 'desert'); W.trai.set(t, o); fitShadow(...sh); return W.trai.o; };
const stage = (t, list, sh = [0, 2, 0, 6]) => { day('stage', 'giay'); W.stage.set(t, { show: list }); fitShadow(...sh); return W.stage.o; };
const PRE = { thu: 'thu', dong: 'dong', xuan: 'xuan' };
const zoo = (t, o, preset, sh = [0, 1, 0, 7]) => { day('zoo', preset || PRE[o.season || 'thu']); W.zoo.set(t, o); fitShadow(...sh); return W.zoo.o; };
const sizeUp = (t, a, d = 0.22) => { const k = clamp01((t - a) / d); return k >= 1 ? 1 : 1 + 0.16 * Math.sin(k * Math.PI); };

export const shots = [
  // ---------- hook: the rank ----------
  shot('S1a the furry back in the rank', (t, lt, dur) => {
    const o = tap(t, {}); [[-1.16, 0], [1.16, 1], [-2.0, 2], [2.0, 3]].forEach(([x, i]) => { const m = o.backs[i]; m.visible = true; m.position.set(x, 0.875 + 0.012 * Math.sin(t * 3 + i), 0.1); m.material.color.set('#D2CCC4'); });
    wojtek.put(t, 0, 0, 0, { pose: 'back', s: 1.0, ear: 0.7 * Math.max(0, Math.sin(t * 9)) });
    cam([0, 1.6, 6.1], [0, 1.55, 5.2], [0, 1.2, 0], [0, 1.27, 0], ease(lt / dur));
  }),
  shot('S1b the officer looks up and up', (t, lt, dur, q) => {
    tap(t, {}); const stop = q('anh binh') - 0.1, k = ease((t - (stop - 0.75)) / 0.75), up = ease((t - q('rất')) / 0.3), x = lerp(-1.25, -0.3, k);
    put(s2, -1.3, 0, -0.95, { expr: 'neutral' }); put(s3, -0.55, 0, -0.95, { expr: up > 0.3 ? 'smug' : 'neutral' });
    wojtek.put(t, 1.02, 0, -0.6, { pose: 'stand', s: 1.62, face: 'neutral' });
    put(si, x, 0, 0.45, { dir: 1, walk: k < 1 ? 2.6 : 0, expr: up > 0.4 ? 'awe' : k < 1 ? 'stern' : 'worried', tilt: -20 * up, armL: 14, elbowL: 20, armR: up > 0.4 ? 46 : 14, elbowR: up > 0.4 ? 70 : 20, hitAt: q('rất') + 0.1 });
    cam([-0.05, 1.25, 3.95], [0.0, 1.15, 3.55], [0.0, 0.98, 0], [0.05, 1.12, 0], easeIO(lt / dur));
  }),
  shot('S1c army number in the pay book', (t, lt, dur, q) => {
    const o = tap(t, { desk: true }, [12, 1, 0, 3]), b = o.book.userData; b.open(ease((lt + 0.12) / 0.3)); b.rank.visible = false; const p = pop(t, q('số quân') + 0.08); b.num.visible = p > 0; b.num.scale.setScalar(Math.max(0.01, p));
    put(clerk, 12.1, 0.62, -1.25, { expr: 'neutral', armL: 30, elbowL: 60, armR: 30, elbowR: 60 });
    cam([12.0, 2.5, 3.0], [12.08, 2.45, 2.65], [12.0, 1.3, 0], [12.08, 1.3, 0], ease(lt / dur));
  }),
  shot('S1d rank and stamp', (t, lt, dur, q) => {
    const o = tap(t, { desk: true }, [12, 1, 0, 3]), b = o.book.userData, hit = q('cấp bậc') + 0.06; b.num.scale.setScalar(1); mark(b, t > hit); const p = pop(t, t - lt + 0.03); b.rank.visible = p > 0; b.rank.scale.setScalar(Math.max(0.01, p));
    const h = t < hit ? 0.8 * (1 - ease(1 - (hit - t) / 0.2)) : 0.9 * ease((t - hit - 0.06) / 0.25); show(o.stamp, 0.62 + h * 0.2, 0.33 + h * 0.8, 0.1 + h * 0.25, 1, -0.1);
    put(clerk, 12.1, 0.62, -1.25, { expr: 'content', armL: 30, elbowL: 60, armR: 75, elbowR: 30 });
    cam([12.3, 2.25, 2.15], [12.34, 2.2, 1.9], [12.32, 1.2, 0], [12.34, 1.18, 0], ease(lt / dur), 52, shake(t, hit, 0.03));
  }),
  shot('S1e the paw lands', (t, lt, dur, q) => {
    const o = tap(t, { desk: true }, [12, 1, 0, 4]), hit = q('móng') + 0.04, b = o.book.userData; b.num.scale.setScalar(1); b.rank.scale.setScalar(1); mark(b, true); const on = t >= hit, k = 1 - clamp01((hit - t) / 0.13), v = ease(k);
    if (t > hit - 0.13) { o.paw.visible = true; o.paw.scale.setScalar(0.62 + 0.03 * bounce(t, hit)); o.paw.position.set(0.18, lerp(-1.3, -0.08, v), lerp(1.0, 0.14, v)); o.paw.rotation.z = -0.1 + (on ? 0.02 * Math.sin((t - hit) * 5) : 0); }
    if (on && t < hit + 0.3) { o.bang.visible = true; o.bang.position.set(0.18, -0.02, 0.06); o.bang.scale.setScalar(pop(t, hit - 0.05) * 0.8); }
    const j = bounce(t, hit, 0.5); o.ink.position.y += 0.55 * j; o.ink.rotation.z = on ? -0.7 * j - 0.15 : 0; if (on && t < hit + 0.45) { o.drop.visible = true; o.drop.position.set(1.02, 1.62 + 0.4 * (t - hit), 0.2); }
    const wait = !on && t > q('có'); put(clerk, 12.0 - (on ? 0.3 : 0), 0.66 + 0.14 * j, -1.25, on ? { expr: 'awe', armL: 135 + 8 * Math.sin(t * 22), elbowL: 20, armR: 135 + 8 * Math.sin(t * 20), elbowR: 20, hitAt: hit } : { expr: wait ? 'worried' : 'neutral', armL: 30, elbowL: 60, armR: 30, elbowR: 60, tilt: wait ? -8 : 0 });
    cam([12.05, 2.5, 3.0], [12.05, 2.45, 2.7], [12.05, 1.34, -0.1], [12.05, 1.36, -0.1], ease(lt / dur), 52, shake(t, hit, 0.08));
  }),
  shot('S2 private Wojtek salutes', (t, lt, dur, q) => {
    tap(t, {}); const rev = q('là một') - 0.02, bear = q('con gấu'), sal = ease((t - bear + 0.05) / 0.22), j = bounce(t, rev - 0.1, 0.3);
    put(s2, -1.28, 0, -1.1, { expr: 'laugh', laugh: 1 }); put(s4, 1.42, 0, -1.0, { expr: 'happy' }); put(s3, -2.1, 0, -1.2, { expr: 'content' });
    wojtek.put(t, 0.42, 0.1 * j, -0.2, { pose: 'salute', arm: sal, s: 1.2, face: sal > 0.5 ? 'happy' : 'neutral' });
    put(si, -0.74, 0, 0.5, { dir: 1, expr: 'awe', tilt: -12, armL: 24, elbowL: 30, armR: 24, elbowR: 30, hitAt: bear });
    const u = easeIO((t - rev + 0.25) / 0.5); cam([-0.35, 1.4, 3.9], [0.05, 1.7, 4.55], [-0.3, 1.2, 0], [0.06, 1.42, 0], u, 52);
  }, { fg: [row()] }),

  // ---------- the camp ----------
  shot('S4 they call him Wojtek', (t, lt, dur, q) => {
    const o = trai(t); show(o.wbox, 0, 0, 0, 1); const name = q('Wojtek'), j = bounce(t, name, 0.35) + bounce(t, name + 0.4, 0.3) * 0.6;
    cub.put(t, 0, 0.7 + 0.1 * j, 0.05, { pose: 'sit', s: 1.45, face: t > name ? 'happy' : 'surprised', nod: 6 * Math.sin(t * 5) });
    const cl = 0.5 + 0.5 * Math.sin(t * 16); for (const [P, x, i] of [[d1, -0.64, 0], [d2, 0.66, 1]]) put(P, x, -0.18, -0.35, { dir: i ? -1 : 1, expr: t > name ? 'laugh' : 'happy', laugh: t > name ? 1 : 0, tilt: 8 * (i ? -1 : 1), armL: 46 + 14 * cl, elbowL: 70, armR: 46 + 14 * cl, elbowR: 70 });
    put(d3, 0.05, 0.35, -1.15, { expr: 'happy' });
    cam([0.1, 1.07, 3.3], [0.0, 0.97, 2.95], [0, 0.61, 0], [0, 0.61, 0], ease(lt / dur));
  }),
  shot('S5a three sizes', (t, lt, dur, q) => {
    trai(t); const a = q('lớn') - 0.02, b = q('giữa') + 0.06, n = t < a ? 0 : t < b ? 1 : 2, S = [0, 0.74, 1.24][n];
    if (n === 0) cub.put(t, 0.42, 0, 0, { pose: 'sit', s: 1.35, face: 'happy' }); else wojtek.put(t, n === 1 ? 0.46 : 0.5, 0, -0.05, { pose: 'stand', s: S * sizeUp(t, n === 1 ? a : b), face: n === 1 ? 'happy' : 'proud' });
    put(d1, -0.82, 0, 0.1, { dir: 1, expr: ['happy', 'worried', 'awe'][n], tilt: [10, -4, -18][n], armL: 20, elbowL: 25, armR: [40, 60, 30][n], elbowR: [30, 60, 80][n], hitAt: n === 1 ? a : b });
    if (n) puff(t, 0.45, 0.3, Math.max(0, 1 - (t - (n === 1 ? a : b)) / 0.4), 0.7, 0.3);
    cam([0, 1.5, 4.95], [0, 1.6, 4.55], [0, 1.18, 0], [0, 1.32, 0], ease(lt / dur));
  }, { fg: [row()] }),
  shot('S5b wrestling', (t, lt, dur) => {
    trai(t); const a = 0.17 * Math.sin(t * 8.5), x = 0.02 + 0.1 * Math.sin(t * 8.5 + 0.6); wojtek.put(t, x, 0, 0, { pose: 'hug', s: 1.12, tilt: a * 57, face: 'happy', dir: 1 });
    put(d1, x + 0.02 - a * 0.5, 0.16, 0.08, { expr: 'laugh', laugh: 1, armL: 118 + 20 * Math.sin(t * 15), elbowL: 30, armR: 118 + 20 * Math.sin(t * 13), elbowR: 30, walk: 5 }); lean(d1, a * 1.3);
    put(d2, -1.05, 0, -0.9, { dir: 1, ...cheer(t, 0) }); put(d3, 1.12, 0, -0.85, { dir: -1, ...cheer(t, 2) }); puff(t, 0, -0.5, 0.45, 0.6, 0.9);
    cam([-0.1, 1.45, 3.9], [0.1, 1.4, 3.55], [0, 1.16, 0], [0, 1.18, 0], ease(lt / dur), 52, 0.02 * Math.sin(t * 17));
  }, { fg: [row('linh', 0.1, 0.7, 3.2)] }),
  shot('S5c beer', (t, lt, dur, q) => {
    const o = trai(t), drink = q('uống') - 0.05, k = t < drink ? 0.15 : t < q('bia') + 0.14 ? ease((t - drink) / 0.2) : lerp(1, 0.1, ease((t - q('bia') - 0.14) / 0.18)), done = t > q('bia') + 0.2;
    wojtek.put(t, 0.42, 0, 0, { pose: 'sitdrink', k, hold: 'bottle', s: 1.2, face: done ? 'happy' : 'neutral' }); if (done) show(o.foam, 0.43, 1.29, 0.42, 0.62 * pop(t, q('bia') + 0.18), 0.05);
    put(d2, -0.62, 0, 0.25, { dir: 1, expr: done ? 'laugh' : 'happy', laugh: done ? 1 : 0, armR: 96, elbowR: 40 }); puff(t, 0, -2, 0.2);
    cam([0.05, 1.5, 3.95], [0.05, 1.5, 3.55], [0.04, 1.08, 0], [0.06, 1.12, 0], ease(lt / dur));
  }),
  shot('S5d he chews the cigarette', (t, lt, dur, q) => {
    const o = trai(t), give = ease((t - q('thuốc')) / 0.35), eat = q('nó nhai') - 0.03, on = t >= eat;
    wojtek.put(t, 0.46, 0, 0, { pose: 'sit', s: 0.98, face: on ? 'chew' : give > 0.8 ? 'cheeky' : 'neutral', nod: on ? 2 * Math.sin(t * 14) : 0 });
    put(d1, -0.47, 0, 0.1, { dir: 1, expr: on ? 'awe' : 'happy', armR: on ? 62 : lerp(20, 78, give), elbowR: on ? 30 : 12, armL: 18, elbowL: 20, tilt: on ? -8 : 4, hitAt: eat + 0.15 });
    if (!on) { if (give > 0.05) show(o.cig, lerp(-0.12, 0.2, give), lerp(0.75, 1.1, give), 0.55, 0.55, 0.12); } else { show(o.cig, 0.3, 1.08 + 0.02 * Math.sin(t * 20), 0.42, 0.45 * (1 - 0.5 * ease((t - eat) / 0.5)), 0.25); o.crumbs.visible = true; const u = (t - eat) % 0.35; o.crumbs.position.set(0.46, 0.95 - u * 0.5, 0.45); o.crumbs.scale.setScalar(0.55); }
    cam([0, 1.35, 3.35], [0.04, 1.35, 2.95], [0, 0.98, 0], [0.03, 1.02, 0], ease(lt / dur));
  }),

  // ---------- the paper stage ----------
  shot('S7a real papers', (t, lt, dur, q) => {
    const o = stage(t, ['book']), b = o.book, u = b.userData, B = [0, 2.05], pin = q('giấy tờ') + 0.05, hit = q('hẳn') + 0.08; show(b, B[0], B[1], 0, 1.86); u.open(ease((lt + 0.02) / 0.4)); u.num.visible = u.rank.visible = true; u.num.scale.setScalar(1); u.rank.scale.setScalar(1); mark(u, t > hit);
    const k = ease((t - pin + 0.4) / 0.4); if (k > 0) show(o.pic, lerp(-3, -0.74, k), lerp(3.2, B[1] + 0.02, k), 0.09, 0.89, lerp(0.9, -0.03, k));
    const h = t < hit ? 1 - ease(1 - (hit - t) / 0.22) : 0.9 * ease((t - hit - 0.08) / 0.3); if (t > hit - 0.22) show(o.stamp, 1.22 + h * 0.6, B[1] + 0.58 + h * 1.3, 0.3, 1, -0.12 - 0.3 * h);
    const pk = ease((t - q('con gấu') + 0.1) / 0.3); wojtek.put(t, 0.05, lerp(0.35, 1.3, pk), -0.75, { pose: 'stand', s: 1.12, face: t > hit ? 'happy' : 'neutral', nod: 5 * Math.sin(t * 4) });
    cam([0, 2.4, 6.6], [0, 2.35, 5.9], [0, 1.86, 0], [0, 1.9, 0], ease(lt / dur), 52, shake(t, hit, 0.05));
  }, { fg: [row()] }),
  shot('S7b number 253', (t, lt, dur, q) => {
    const o = stage(t, ['tag']), sw = 0.05 * Math.sin(t * 3.2), c = [q('hai trăm') - 0.03, q('năm mươi') - 0.03, q('ba') - 0.03]; const dr = 1 - ease((lt + 0.1) / 0.35); show(o.tag, 0, 2.05 + dr * 3, 0, 1.0, sw);
    o.digits.forEach((m, i) => { const p = pop(t, c[i], 0.2); if (p > 0) show(m, (i - 1) * 0.66, 1.79 + 0.02 * Math.sin(t * 5 + i), 0.12 + i * 0.01, p * 0.93, sw + (i - 1) * -0.04); });
    cam([0, 2.1, 5.5], [0, 2.0, 4.7], [0, 1.62, 0], [0, 1.68, 0], ease(lt / dur), 52, shake(t, c[0]) + shake(t, c[1]) + shake(t, c[2]));
  }, { fg: [row('linh', 0.12, 0.72, 3.6)] }),
  shot('S7c no longer an animal', (t, lt, dur, q) => {
    const o = stage(t, ['thu']), a = q('không còn') - 0.02, b = q('còn') - 0.02, sw = 0.035 * Math.sin(t * 2.6) + (t > a ? 0.06 * Math.exp(-(t - a) * 4) * Math.cos(t * 26) : 0); show(o.thu, 0, 2.82, 0.3, 1.0, sw);
    [a, b].forEach((c, i) => { const k = ease((t - c) / 0.13), m = o.cross[i], r = i ? 2.72 : 0.42; if (k > 0) { m.visible = true; m.scale.set(k * 0.98, 1.15, 1); m.rotation.z = r + sw; m.position.set(i ? 1.2 : -1.2, 2.82 - 0.54, 0.38 + i * 0.02); } });
    wojtek.put(t, 0, 0, 0, { pose: 'stand', s: 0.93, face: t > b ? 'happy' : t > q('nó') ? 'surprised' : 'sad', nod: t < a ? 4 * Math.sin(t * 3) : 0, bob: t > b ? 2 : 1 });
    cam([0, 2.2, 5.3], [0, 2.2, 4.95], [0, 1.95, 0], [0, 1.98, 0], ease(lt / dur), 52, shake(t, a, 0.05) + shake(t, b, 0.05));
  }, { fg: [row('linh', -0.1)] }),
  shot('S7d private Wojtek', (t, lt, dur, q) => {
    const o = stage(t, ['medal', 'conf']), sal = ease((t - q('binh') + 0.05) / 0.22), p = pop(t, q('Wojtek') - 0.12, 0.2); show(o.medal, 0, 1.9, -0.5, 4.3, t * 0.25);
    wojtek.put(t, 0, 0.12 * bounce(t, q('Wojtek'), 0.3), 0, { pose: 'salute', arm: sal, s: 1.12, cap: true, face: 'proud' }); if (p > 0) show(o.sBoard, 0, 3.52, 0.3, p * 1.02, 0.02 * Math.sin(t * 3));
    cam([0, 1.7, 5.0], [0, 1.95, 5.7], [0, 1.6, 0], [0, 1.78, 0], easeIO(lt / 0.8));
  }, { fg: [row()] }),

  shot('S9 asleep against the bear', (t, lt, dur) => {
    const o = trai(t, { night: true }, [0, 1, 0, 5]), L = [0.86, 0, 0.9], f = 1 + 0.05 * Math.sin(t * 11) + 0.03 * Math.sin(t * 17), br = Math.sin(t * Math.PI * 0.64 + 0.4);
    show(o.lamp, L[0], 0.42, L[2]); show(o.halo, L[0], 0.45, L[2] - 0.02, 0.55 * f); o.pool.visible = o.rug.visible = true; o.pool.position.set(0.5, 0.025, 0.9); o.pool.scale.setScalar(0.75 * f); o.rug.position.set(-0.42, 0.13 + 0.006 * br, 0.92); o.rug.rotation.x = -0.9; o.rug.scale.set(0.42, 1, 1);
    wojtek.put(t, -0.05, 0, 0, { pose: 'sleep', s: 1.12 }); put(s1, -0.5, -0.4 + 0.012 * br, 0.42, { expr: 'blink', blink: false, armL: 22, elbowL: 40, armR: 26, elbowR: 62, tilt: 12 }); lean(s1, -0.2);
    o.zz.forEach((m, i) => { const u = (t * 0.4 + i / 3) % 1; show(m, 0.62 + 0.3 * u + 0.06 * Math.sin(u * 8), 1.3 + 0.85 * u, 0.2, 0.9 * Math.sin(Math.PI * u) * (0.6 + 0.5 * u), 0.15 * Math.sin(u * 6)); });
    cam([0.1, 1.35, 4.5], [0.06, 1.3, 4.0], [0.05, 0.72, 0], [0.04, 0.72, 0], easeIO(lt / dur));
  }),

  // ---------- Edinburgh ----------
  shot('S12a Edinburgh Zoo 1947', (t, lt, dur) => {
    const o = zoo(t, { area: 'gate', season: 'thu' }, null, [0, 1, 0, 8]), z = 1.5 - 1.0 * lt; wojtek.put(t, 0.02, 0, z, { pose: 'back', s: 1.0, walk: 1.8 });
    [[0, -1.0], [1, 1.02]].forEach(([i, x]) => { const m = W.zoo.o.walkers[i]; m.visible = true; m.position.set(x, 0.92 + 0.04 * Math.abs(Math.sin(t * 6 + i)), z + 0.1); m.rotation.z = 0.03 * Math.sin(t * 6 + i); m.scale.setScalar(1.05); m.material.color.set('#D2CCC4'); }); put(gac, 1.28, 0, -1.9, { dir: -1, expr: 'awe', armR: 60, elbowR: 60 });
    cam([0, 1.9, 6.9], [0, 1.9, 6.1], [0, 2.05, 0], [0, 2.1, 0], ease(lt / dur));
  }),
  shot('S12b the hand lets go', (t, lt, dur, q) => {
    const o = zoo(t, { area: 'den', season: 'thu', fence: true }), k = easeIO((t - q('vào') - 0.05) / 0.55), x = -0.76 - 0.06 * k;
    wojtek.put(t, 0.5, 0, 0.1, { pose: 'wave', arm: 0.38 * (1 - k), s: 0.92, face: 'sad', nod: 3 * Math.sin(t * 1.8) }); put(c1, x, 0, 0.95, { dir: 1, expr: 'worried', armR: lerp(66, 30, k), elbowR: 8, armL: 14, elbowL: 16, tilt: 8, blink: true });
    cam([-0.1, 1.4, 4.45], [-0.12, 1.35, 4.2], [-0.1, 1.02, 0.1], [-0.12, 1.02, 0.1], ease(lt / dur));
  }),
  shot('S12c sixteen years', (t, lt, dur) => {
    const n = lt < dur * 0.34 ? 0 : lt < dur * 0.67 ? 1 : 2, S = ['thu', 'dong', 'xuan'][n]; zoo(t, { area: 'den', season: S, fence: false, pool: true }, null, [0, 1, 0.8, 7]); const o = W.zoo.o; show(o.bucket, -0.72, 0.25, 1.35, 1, 0.04); o.fish.slice(0, 2).forEach((m, i) => show(m, -0.72 + i * 0.12, 0.56, 1.3, 0.9, 1.1 + i * 0.5));
    (n === 2 ? old : wojtek).put(t, 0.1, 0, 0.55, { pose: 'sit', s: 1.18, face: ['neutral', 'sad', 'neutral'][n], nod: 3 * Math.sin(t * 2) });
    cam([0, 1.7, 5.0], [0, 1.65, 4.5], [0, 1.08, 0.5], [0, 1.08, 0.5], lt / dur);
  }),
  shot('S13a over the fence', (t, lt, dur, q) => {
    const o = zoo(t, { area: 'den', season: 'thu', fence: true }), k = easeIO((t - q('trèo') + 0.35) / 0.8), drop = q('rào') - 0.05, on = t > drop, f = t - drop;
    put(c1, -0.42 + 0.1 * k, lerp(0.05, 0.78, k) + 0.03 * Math.sin(t * 14) * (k < 1 ? 1 : 0), 0.78, { dir: 1, expr: 'laugh', laugh: 1, armL: 120 + 14 * Math.sin(t * 9), elbowL: 30, armR: 60, elbowR: 45, walk: 5 }); lean(c1, -0.16 * k);
    old.put(t, 0.12, 0, -1.35, { pose: 'stand', s: 0.98, face: k > 0.4 ? 'happy' : 'surprised' });
    put(gac, 0.86, 0, 1.05, { dir: -1, expr: on ? 'awe' : 'neutral', armL: on ? 130 : 26, elbowL: 20, armR: on ? 128 : 20, elbowR: 20, hitAt: drop });
    show(o.bucket, 0.6, on ? Math.max(0.24, 0.7 - 6 * f * f) : 0.66, 1.2, 1, on ? 0.9 * ease(f / 0.25) : 0); if (on) o.fish.forEach((m, i) => { const y = Math.max(0.12, 0.8 + (2.6 + i * 0.4) * f - 7 * f * f); show(m, 0.55 + (i - 1.2) * 0.85 * Math.min(f, 0.6), y, 1.3, 1, 5 * f * (i - 1) + 0.4); });
    cam([0.1, 1.5, 4.5], [0.12, 1.55, 4.15], [0.12, 1.12, 0.4], [0.14, 1.2, 0.4], ease(lt / dur));
  }),
  shot('S13b just like the old days', (t, lt, dur) => {
    zoo(t, { area: 'den', season: 'thu', fence: false }); const a = 0.15 * Math.sin(t * 7), x = 0.02 + 0.1 * Math.sin(t * 7 + 0.6); old.put(t, x, 0, 0, { pose: 'hug', s: 1.1, tilt: a * 57, face: 'happy' });
    put(c1, x + 0.02 - a * 0.5, 0.16, 0.08, { expr: 'laugh', laugh: 1, armL: 118 + 20 * Math.sin(t * 13), elbowL: 30, armR: 118 + 20 * Math.sin(t * 11), elbowR: 30, walk: 4 }); lean(c1, a * 1.3);
    put(gac, -1.12, 0, -0.95, { dir: 1, expr: 'worried', armL: 130, elbowL: 70, armR: 130, elbowR: 70 }); put(c2, 1.12, 0, -0.95, { dir: -1, ...cheer(t, 2) });
    cam([-0.1, 1.45, 3.95], [0.1, 1.4, 3.5], [0, 1.16, 0], [0, 1.18, 0], ease(lt / dur));
  }),
  shot('S14a nobody comes any more', (t, lt, dur) => {
    const o = zoo(t, { area: 'den', season: 'thu', fence: true, tint: '#F2C8B0', gain: 0.9 }, 'chieu', [0, 1, 0, 7]); old.put(t, 0.1, 0, -0.4, { pose: 'sit', s: 1.32, face: 'sad', bob: 0.6, nod: -4 });
    [[0, -0.55 - 0.5 * lt, 1.0], [2, 1.5 - 0.6 * lt, 1.2]].forEach(([i, x, z]) => { const m = o.walkers[i]; m.visible = true; m.position.set(x, 0.875 + 0.035 * Math.abs(Math.sin(t * 6 + i)), z); m.rotation.z = 0.04 * Math.sin(t * 6 + i); m.material.color.set('#C8BCB0'); });
    cam([0.05, 1.55, 5.0], [0.05, 1.5, 4.7], [0.05, 1.14, 0], [0.05, 1.16, 0], lt / dur);
  }),
  shot('S14b one ear', (t, lt, dur, q) => {
    zoo(t, { area: 'den', season: 'thu', fence: false, tint: '#F2C8B0', gain: 0.9 }, 'chieu'); const e = q('nghe') - 0.05, tw = t > e ? Math.sin((t - e) * 26) * Math.exp(-(t - e) * 4) + 0.6 * ease((t - e) / 0.2) : 0;
    old.put(t, 0, 0, 0, { pose: 'head', s: 1, face: 'sleep', ear: tw, nod: -4 + 2.5 * ease((t - e) / 0.3), bob: 0.7 });
    cam([0.02, 1.13, 2.3], [0.0, 1.12, 2.14], [0, 1.13, 0], [0, 1.1, 0], easeIO(lt / dur));
  }),
  shot('S14c a voice in Polish', (t, lt, dur, q) => {
    const o = zoo(t, { area: 'den', season: 'thu', fence: true, tint: '#FFDDB8', gain: 0.94 }, 'chieu'), c = q('gọi') - 0.02, p = pop(t, c, 0.2), hear = t > q('tiếng') - 0.05;
    put(c2, -0.5, 0, 1.55, { dir: 1, expr: 'talk', talk: 1, armL: 122, elbowL: 118, armR: 122, elbowR: 118, tilt: -6 }); if (p > 0) show(o.call, 0.0, 2.36, 0.9, p * 0.95 * (1 + 0.02 * Math.sin(t * 18)), 0.05);
    old.put(t, 0.43, 0, -0.4, { pose: 'sit', s: 1.32, face: hear ? 'surprised' : 'sleep', ear: hear ? 0.8 * Math.sin(t * 16) : 0 });
    cam([0, 1.55, 4.45], [0.03, 1.5, 4.1], [0, 1.34, 0.3], [0.02, 1.34, 0.3], ease(lt / dur));
  }),
  shot('S14d he raises his paw', (t, lt, dur, q) => {
    zoo(t, { area: 'den', season: 'thu', fence: false, tint: '#FFE6BE', gain: 0.98 }, 'vang'); const up = q('nó giơ') - 0.02, w = ease((t - q('giơ') + 0.08) / 0.32), r = ease((t - up) / 0.2);
    if (t < up) old.put(t, 0.12, 0, 0, { pose: 'sit', s: 1.2, face: 'surprised' }); else old.put(t, 0.15, 0, 0, { pose: 'wave', arm: w, s: 1.06 * (0.82 + 0.18 * r), face: w > 0.3 ? 'happy' : 'neutral', bob: 1.2 });
    sky.at = [40, 120, -300]; cam([0, 1.5, 4.7], [0, 1.55, 4.1], [0, 1.2, 0], [0, 1.4, 0], easeIO(lt / dur));
  }),
];
