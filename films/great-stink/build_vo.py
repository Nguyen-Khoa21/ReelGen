# Turns the ElevenLabs take (render/vo/take1/take1.mp3) into the final narration and re-times the video to it.
#   1. shortens the long pauses to short beats (cut from the middle of each silence)
#   2. speeds it up TEMPO x with pitch kept (style guide wants ~3.6 words/s)
#   3. loudness-normalises to -14 LUFS
# Word times come from the ElevenLabs Scribe transcript of the raw take, mapped through the same edit,
# then words.json, render/captions.ass and timing.json (frame count) are rewritten.
import json, re, subprocess, pathlib
from make_words import SCRIPT, write_captions

FPS, TEMPO, TAIL = 30, 1.22, 0.45
SRC, OUT = 'render/vo/take1/take1.mp3', 'render/vo/narration.wav'
SPEECH_END = 78.198                     # silencedetect -45 dB: voice stops here
# (silence_start, silence_end, beat to keep) from ffmpeg silencedetect at -38 dB
PAUSES = [(2.558, 2.920, 0.24), (4.141, 4.501, 0.18), (6.543, 6.939, 0.22), (11.767, 12.053, 0.15), 
          (14.429, 14.789, 0.16), (18.243, 18.496, 0.12), (19.741, 20.046, 0.20), (22.302, 22.684, 0.22), 
          (25.901, 26.128, 0.13), (27.585, 27.920, 0.18), (29.506, 29.800, 0.15), (32.298, 32.641, 0.15), 
          (35.714, 35.956, 0.12), (36.174, 36.555, 0.12), (40.565, 40.832, 0.13), (42.793, 43.128, 0.22), 
          (45.738, 46.082, 0.18), (50.273, 50.653, 0.28), (53.176, 53.530, 0.22), (56.139, 56.482, 0.20), 
          (59.456, 59.785, 0.15), (62.831, 63.068, 0.13), (64.764, 64.983, 0.14), (66.198, 66.541, 0.18), 
          (67.798, 68.180, 0.18), (69.307, 69.719, 0.26), (72.213, 72.451, 0.14), (74.538, 74.884, 0.20), 
          (75.629, 75.936, 0.28)]
# Scribe word timings (bracketed audio tags dropped: not spoken), then every word next to a pause is
# snapped to where silencedetect says the voice stops / resumes.
_w = [x for x in json.load(open('render/vo/scribe1/words.json'))['words'] if x['type'] == 'word']
_out, _tag = [], False
for x in _w:
    if x['text'].startswith('['): _tag = True
    if not _tag: _out.append([x['start'], x['end'], x['text']])
    if x['text'].endswith(']'): _tag = False
for a, b, _ in PAUSES:
    if a == 35.714: continue                      # silence before the [chuckles] breath, 'So' starts after the next one
    n = min(range(len(_out)), key=lambda i: abs(_out[i][0] - b))
    _out[n][0] = b
    if _out[n - 1][1] > a > _out[n - 1][0]: _out[n - 1][1] = a
_out[-1][1] = SPEECH_END
for x, y in zip(_out, _out[1:]):                   # Scribe clips '1858' (eighteen fifty-eight) short; the wave says it ends at 24.56
    if x[2] == '1858': x[1], y[0] = 24.56, 24.60
assert [x[2].strip('."?,:').lower() for x in _out] == [x.strip('."?,:').lower() for x in SCRIPT.split()], 'script mismatch'
SCRIBE = [(s, e) for s, e, _ in _out]

cuts = [(s + k / 2, e - k / 2) for s, e, k in PAUSES]
def remap(t):
    removed = 0.0
    for a, b in cuts:
        if t >= b: removed += b - a
        elif t > a: return (a - removed) / TEMPO
    return (t - removed) / TEMPO

# audio: keep the segments between cuts, concat, time-stretch, normalise, pad the tail
keep, t0 = [], 0.0
for a, b in cuts: keep.append((t0, a)); t0 = b
keep.append((t0, SPEECH_END + 0.12))
parts = ''.join(f'[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.006,afade=t=out:st={b - a - 0.006:.3f}:d=0.006[s{i}];'
                for i, (a, b) in enumerate(keep))
last_end = remap(SPEECH_END)
frames = round((last_end + TAIL) * FPS)
dur = frames / FPS
graph = (parts + ''.join(f'[s{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,'
         f'atempo={TEMPO},highpass=f=70,aresample=48000,apad,atrim=0:{dur:.4f}[out]')
TMP = OUT.replace('.wav', '_raw.wav')
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', SRC, '-filter_complex', graph, '-map', '[out]',
                '-ac', '2', '-c:a', 'pcm_s16le', TMP], check=True)
# two-step loudness: measure integrated LUFS, apply the gain to -14, brick-wall limit at -1.5 dBTP
meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', TMP, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
lufs = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', meas)[-1])
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', TMP, '-af',
                f'volume={-14 - lufs:.2f}dB,alimiter=limit=0.84:attack=2:release=40:level=disabled',
                '-c:a', 'pcm_s16le', OUT], check=True)

words = SCRIPT.split()
assert len(words) == len(SCRIBE), (len(words), len(SCRIBE))
out = [{"w": w, "start": round(remap(s), 3), "end": round(remap(e), 3)} for w, (s, e) in zip(words, SCRIBE)]
pathlib.Path('words.json').write_text(json.dumps(out, indent=1))
pathlib.Path('timing.json').write_text(json.dumps({"fps": FPS, "frames": frames}))
caps = write_captions(out, dur)
for i, w in enumerate(out): print(i, w)
print(f'{len(out)} words, {len(caps)} cards; last word ends {last_end:.2f}s; video {dur:.2f}s = {frames} frames')
