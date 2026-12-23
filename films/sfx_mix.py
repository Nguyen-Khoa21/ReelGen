"""Place the sound effects on the picture and mix them under the narration. Run inside a film folder:
    python ../sfx_mix.py          -> render/vo/sfx.wav (effects only), render/vo/mix_sfx.wav (voice + effects)
Reads sfx_cues.py: EVENTS(q, S, E) and BEDS(S, E). Times come from words.json and shots.json, so the
effects follow a new voice take by themselves (rebuild words.json and shots.json first).
Level 0 dB = as loud as a stressed syllable of the narrator. While words are spoken the effects drop DUCK dB more.
"""
import json, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.getcwd()]
import sfx, sfx_cues
SR, DUCK, ATT, REL, ALL = 48000, 4.0, 0.05, 0.12, 1.5            # ALL: raise or lower every effect together
V = 'render/vo/'
words = json.load(open('words.json', encoding='utf-8')); shots = json.load(open('shots.json', encoding='utf-8'))
DUR = json.load(open('timing.json'))['frames'] / 30; N = int(round(DUR * SR))
cl = lambda s: re.sub(r'[^\w]', '', s.lower())
def shot(k): r = [s for s in shots if s['name'].split()[0] == k]; assert len(r) == 1, k; return r[0]
S = lambda k: shot(k)['start']
E = lambda k: shot(k)['end']
def q(k, phrase):
    p = [cl(w) for w in phrase.split()]; a, b = S(k) - .1, E(k) - .04
    for i in range(len(words) - len(p) + 1):
        if a <= words[i]['start'] < b and [cl(w['w']) for w in words[i:i + len(p)]] == p: return words[i]['start']
    raise SystemExit(f'{k}: "{phrase}" is not spoken in this shot')
def ff(a, **k): return subprocess.run(['ffmpeg', '-nostdin', '-hide_banner', *a], capture_output=True, check=True, **k)
def load(p, ch=2): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, ch).astype(float)
def save(p, a): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', p], input=a.astype(np.float32).tobytes(), check=True)
def loud(p):
    t = ff(['-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.decode(errors='replace')
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', t)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', t)[-1])
def kw(x):  # K-weighting, near enough: +4 dB shelf above 1.5 kHz, low cut; and nothing a phone cannot play
    return sfx.eq(x, lambda f: (1 / np.sqrt(1 + (150 / np.maximum(f, 1)) ** 4)) * np.sqrt((1 + 2.5 * (f / 1650) ** 4) / (1 + (f / 1650) ** 4)))
def env(x, ms=60):  # running level in dB
    n = int(ms * SR / 1000); c = np.concatenate([[0], np.cumsum(x ** 2)]); i = np.arange(0, len(x), SR // 100); a = np.maximum(0, i - n // 2); b = np.minimum(len(x), i + n // 2)
    return 10 * np.log10((c[b] - c[a]) / n + 1e-10)

voice = load(V + 'narration.wav')[:N]; voice = np.pad(voice, ((0, N - len(voice)), (0, 0)))
ve = env(kw(voice.mean(1))); REF = np.percentile(ve[ve > ve.max() - 30], 80)
g = np.zeros(N); t = np.arange(N) / SR
for w in words: g = np.maximum(g, np.minimum(np.clip((t - w['start'] + ATT) / ATT, 0, 1), np.clip((w['end'] + REL - t) / REL, 0, 1)))
duck = 10 ** (-DUCK * g / 20)

cache, used = {}, {}
def sound(name):
    if name not in cache:
        p = f'{HERE}/sfx_real/{name}.wav'
        if os.path.exists(p): x = load(p, 1)[:, 0]; hit = int(np.argmax(np.abs(x) > .3 * np.abs(x).max())) / SR
        else: x, hit = getattr(sfx, name)()
        x = sfx.band(x, 45); cache[name] = (x * 10 ** ((REF - env(kw(np.pad(x, SR // 10))).max()) / 20), hit)
    return cache[name]
bus = np.zeros((N, 2)); rows = []
def put(x, i, pan):
    a = (pan * .5 + 1) * np.pi / 4; j = max(0, -i); i = max(0, i); e = min(N, i + len(x) - j)
    if e > i: bus[i:e] += np.stack([x[j:j + e - i] * np.cos(a), x[j:j + e - i] * np.sin(a)], 1) * 2 ** .5
for ev in sorted(sfx_cues.EVENTS(q, S, E), key=lambda e: e[0]):
    at, name, db = ev[:3]; o = ev[3] if len(ev) > 3 else {}; x, hit = sound(name)
    k = used[name] = used.get(name, -1) + 1; rate = o.get('rate', 1) * [1, .95, 1.05, .98, 1.03][k % 5]      # never the same take twice
    x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x); hit /= rate
    st = at - hit; own = [s for s in shots if s['start'] - .2 <= at < s['end']][-1]; stop = o.get('stop', own['end'] + .12)       # leave with the shot
    tt = st + np.arange(len(x)) / SR; x = x * np.clip((stop + .22 - tt) / .22, 0, 1) * np.clip((tt - st) / .002, 0, 1) * 10 ** ((db + ALL) / 20)
    put(x, int(round(st * SR)), o.get('pan', 0)); rows.append((at, name, db, own['name'].split()[0], st, x))
for name, a, b, db, *f in sfx_cues.BEDS(S, E):
    fade = f[0] if f else .25; a, b = max(0, a - fade / 2), min(DUR, b + fade / 2); x = getattr(sfx, name)(b - a); x = sfx.band(x, 120)
    x *= 10 ** ((REF + db + ALL - np.median(env(kw(x), 400))) / 20); tt = np.arange(len(x)) / SR
    x *= np.minimum(np.clip(tt / fade, 0, 1), np.clip((b - a - tt) / fade, 0, 1)); put(x, int(a * SR), 0)
bus *= duck[:, None]; bus[-int(.06 * SR):] *= np.linspace(1, 0, int(.06 * SR))[:, None]
save(V + 'sfx.wav', bus); raw = voice + bus; save(V + '_tmp.wav', raw)
gain = -14.5 - loud(V + '_tmp.wav')[0]
for _ in range(3):  # static gain + limiter: no pumping
    ff(['-y', '-i', V + '_tmp.wav', '-af', f'volume={gain:.2f}dB,alimiter=limit=0.80:level=false', '-ar', str(SR), V + 'mix_sfx.wav']); I, P = loud(V + 'mix_sfx.wav')
    if abs(I + 14.5) < .15: break
    gain += -14.5 - I
os.remove(V + '_tmp.wav')
# ---- report: is every effect heard, and is the voice still on top? ----
be = env(kw(bus.mean(1))); bad = 0
print('  time shot  sound           in words: voice over sfx | loudest gap level (0 = voice)')
for at, name, db, sh, st, x in rows:
    i, j = int(max(0, st) * 100), min(len(be) - 1, int((st + len(x) / SR) * 100)); e = env(kw(x)); m = min(j - i, len(e)); act = np.arange(m)[e[:m] > e.max() - 10] + i; act = act[act < len(be)]
    sp = act[ve[act] > REF - 9]; gp = act[ve[act] <= REF - 9]
    mg = np.median(ve[sp] - be[sp]) if len(sp) else 99; pk = be[act].max() - REF; fl = ''
    if len(sp) > 6 and mg < 5: fl = '<< covers the voice'
    if (not len(gp) or be[gp].max() - REF < -18) and (len(sp) and mg > 15): fl = '<< too faint'
    bad += bool(fl); print(f'{at:6.2f} {sh:4s} {name:14s} {db:4.0f} | {mg:5.1f} dB ({len(sp) * 10:4d} ms) | {pk:5.1f} {fl}')
print(f'{len(rows)} effects, {bad} flagged; sfx peak {20 * np.log10(np.abs(bus).max()):.1f} dBFS; mix {I} LUFS, peak {P} dBFS, limiter input peak {20 * np.log10(np.abs(raw).max()) + gain:.1f}')
