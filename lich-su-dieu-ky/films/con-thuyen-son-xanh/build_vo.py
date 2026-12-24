# ElevenLabs take -> final narration: shorten pauses, speed up with pitch kept, -14 LUFS; re-time words, captions, frame count.
import json, re, subprocess, pathlib, sys
from film_config import TAKE, TEMPO
from make_words import SCRIPT, write_captions, bare
sys.stdout.reconfigure(encoding='utf-8')
FPS, TAIL = 30, 0.45
SRC, OUT = f'render/vo/{TAKE}/{TAKE}.mp3', 'render/vo/narration.wav'
def silences(db, d):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-i', SRC, '-af', f'silencedetect=n={db}dB:d={d}', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8').stderr
    s = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', e)]; f = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', e)]
    h, m, sec = re.search(r'Duration: (\d+):(\d+):([\d.]+)', e).groups(); total = int(h) * 3600 + int(m) * 60 + float(sec)
    return [(a, b) for a, b in zip(s, f + [total])], total
w = [x for x in json.load(open('render/vo/tam/words.json' if TAKE == 'tam' else 'render/vo/scribe1/words.json', encoding='utf-8'))['words'] if x['type'] == 'word']
heard, tag = [], False
for x in w:
    if x['text'].startswith('['): tag = True
    if not tag:
        parts = x['text'].split()
        for i, p in enumerate(parts): heard.append([x['start'] + (x['end'] - x['start']) * i / len(parts), x['start'] + (x['end'] - x['start']) * (i + 1) / len(parts), p])
    if x['text'].endswith(']'): tag = False
words = SCRIPT.split()
# align what Scribe heard (it may write numbers as digits or spell a syllable differently) to the script
import difflib
A, B = [bare(x) for x in words], [bare(x[2]) for x in heard]
SCR = [None] * len(words)
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
    if op == 'equal' or (op == 'replace' and i2 - i1 == j2 - j1):
        for k in range(i2 - i1): SCR[i1 + k] = heard[j1 + k][:2]
        if op == 'replace': print('spelling:', A[i1:i2], '<-', B[j1:j2])
    elif op == 'replace':
        s, e = heard[j1][0], heard[j2 - 1][1]; print('spread:', A[i1:i2], '<-', B[j1:j2], round(e - s, 2))
        for k in range(i2 - i1): SCR[i1 + k] = [s + (e - s) * k / (i2 - i1), s + (e - s) * (k + 1) / (i2 - i1)]
    else: print('!! ', op, A[i1:i2], B[j1:j2])
assert all(SCR), [words[i] for i, x in enumerate(SCR) if not x]
sil, total = silences(-38, 0.16)
end = SCR[-1][1]
last = [a for a, b in silences(-45, 0.2)[0] if a > SCR[-1][0] + .1]
SPEECH_END = last[0] if last else min(end + .1, total)
PAUSES = []
for a, b in sil:
    if a < .05 or b > SPEECH_END - .02: continue
    n = min(range(1, len(SCR)), key=lambda i: abs(SCR[i][0] - b))
    if abs(SCR[n][0] - b) < .35:
        SCR[n][0] = b
        if SCR[n - 1][1] > a > SCR[n - 1][0]: SCR[n - 1][1] = a
    p = words[n - 1].rstrip('"')[-1]
    keep = {'.': .25, '!': .25, '?': .30, '…': .30, ':': .20, ',': .14}.get(p, .12)
    if b - a > keep: PAUSES.append((a, b, keep))
SCR[-1][1] = SPEECH_END
START = max(0.0, SCR[0][0] - .04)
cuts = ([(0.0, START)] if START > 0 else []) + [(s + k / 2, e - k / 2) for s, e, k in PAUSES]
def remap(t):
    removed = 0.0
    for a, b in cuts:
        if t >= b: removed += b - a
        elif t > a: return (a - removed) / TEMPO
    return (t - removed) / TEMPO
keep, t0 = [], 0.0
for a, b in cuts:
    if a > t0: keep.append((t0, a))
    t0 = b
keep.append((t0, SPEECH_END + 0.12))
parts = ''.join(f'[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={b - a - 0.006:.3f}:d=0.006[s{i}];' for i, (a, b) in enumerate(keep))
last_end = remap(SPEECH_END); frames = round((last_end + TAIL) * FPS); dur = frames / FPS
graph = parts + ''.join(f'[s{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,atempo={TEMPO},highpass=f=70,aresample=48000,apad,atrim=0:{dur:.4f}[out]'
TMP = OUT.replace('.wav', '_raw.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', SRC, '-filter_complex', graph, '-map', '[out]', '-ac', '2', '-c:a', 'pcm_s16le', TMP], check=True)
meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', TMP, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf-8').stderr
lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', meas)[-1])
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', TMP, '-af', f'volume={-14 - lufs:.2f}dB,alimiter=limit=0.84:attack=2:release=40:level=disabled', '-c:a', 'pcm_s16le', OUT], check=True)
out = [{'w': x, 'start': round(remap(s), 3), 'end': round(remap(e), 3)} for x, (s, e) in zip(words, SCR)]
pathlib.Path('words.json').write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding='utf-8')
pathlib.Path('timing.json').write_text(json.dumps({'fps': FPS, 'frames': frames}))
caps = write_captions(out, dur)
print(f'raw {total:.2f}s, speech {START:.2f}-{SPEECH_END:.2f}, {len(PAUSES)} pauses cut; {len(out)} words, {len(caps)} cards; video {dur:.2f}s = {frames} frames; {len(out) / dur:.2f} syl/s')
if '-v' in sys.argv:
    for c in caps: print(f"{c['start']:6.2f} {c['end'] - c['start']:.2f}  {c['text']}")
