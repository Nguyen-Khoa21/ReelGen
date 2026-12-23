# Turns the ElevenLabs take (render/vo/take1.mp3) into the final narration and re-times the video to it.
#   1. shortens the long pauses to short beats (cut from the middle of each silence)
#   2. speeds it up TEMPO x with pitch kept (style guide wants ~3.6 words/s)
#   3. loudness-normalises to -14 LUFS
# Word times come from the ElevenLabs Scribe transcript of the raw take, mapped through the same edit,
# then words.json, render/captions.ass and timing.json (frame count) are rewritten.
import json, re, subprocess, pathlib
from make_words import SCRIPT, write_captions

FPS, TEMPO, TAIL = 30, 1.22, 0.45
SRC, OUT = 'render/vo/take2.mp3', 'render/vo/narration.wav'
SPEECH_END = 81.03                      # silencedetect -45 dB: voice stops here
# (silence_start, silence_end, beat to keep) from ffmpeg silencedetect at -38 dB
PAUSES = [(2.414, 2.760, .14), (3.654, 4.072, .15), (5.635, 6.243, .18), (6.669, 6.903, .10), (8.402, 8.610, .12),
          (10.708, 11.300, .15), (17.179, 17.717, .15), (22.280, 22.571, .14), (23.733, 23.939, .13), (25.105, 25.614, .18),
          (27.401, 27.974, .15), (30.584, 30.786, .14), (33.404, 33.643, .14), (38.951, 39.571, .18), (41.878, 42.201, .13),
          (43.988, 44.370, .14), (44.872, 45.095, .13), (46.327, 46.908, .18), (49.562, 49.961, .14), (50.849, 51.245, .12),
          (52.726, 53.161, .14), (55.568, 55.814, .13), (57.368, 57.973, .18), (59.995, 60.539, .17), (63.241, 63.684, .20),
          (64.272, 64.756, .15), (69.497, 70.120, .15), (72.317, 72.522, .12), (73.962, 74.481, .18), (77.028, 77.469, .15),
          (78.903, 79.472, .24)]
# Scribe word timings (bracketed audio tags dropped: not spoken), then every word next to a pause is
# snapped to where silencedetect says the voice stops / resumes.
_w = [x for x in json.load(open('render/vo/scribe2/words.json'))['words'] if x['type'] == 'word']
_out, _tag = [], False
for x in _w:
    if x['text'].startswith('['): _tag = True
    if not _tag: _out.append([x['start'], x['end'], x['text']])
    if x['text'].endswith(']'): _tag = False
for a, b, _ in PAUSES:
    if a == 50.849: a, b = 50.849, 51.784        # the pause is followed by the [sighs] breath; 'And' starts after it
    n = min(range(len(_out)), key=lambda i: abs(_out[i][0] - b))
    _out[n][0] = b
    if _out[n - 1][1] > a > _out[n - 1][0]: _out[n - 1][1] = a
_out[-1][1] = SPEECH_END
assert [x[2].strip('."?,').lower() for x in _out] == [x.strip('."?,').lower() for x in SCRIPT.split()], 'script mismatch'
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
