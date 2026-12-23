# Turns the ElevenLabs take (render/vo/take1.mp3) into the final narration and re-times the video to it.
#   1. shortens the long pauses to short beats (cut from the middle of each silence)
#   2. speeds it up TEMPO x with pitch kept (style guide wants ~3.6 words/s)
#   3. loudness-normalises to -14 LUFS
# Word times come from the ElevenLabs Scribe transcript of the raw take, mapped through the same edit,
# then words.json, render/captions.ass and timing.json (frame count) are rewritten.
import json, re, subprocess, pathlib
from make_words import SCRIPT, write_captions

FPS, TEMPO, TAIL = 30, 1.22, 0.45
SRC, OUT = 'render/vo/take1.mp3', 'render/vo/narration.wav'
SPEECH_END = 14.10                      # silencedetect: voice stops here (Scribe pads "his." to 14.4)
# (silence_start, silence_end, beat to keep) from ffmpeg silencedetect at -38 dB
PAUSES = [(2.628, 3.077, 0.15), (6.058, 6.410, 0.14), (8.658, 9.136, 0.18), (12.697, 13.147, 0.24)]
# Scribe word timings of take1 (bracketed audio tags removed; they are not spoken).
# 'But' and 'Except' start where silencedetect says the voice resumes: Scribe gives the silent tags that time.
SCRIBE = [(0, .16), (.24, .56), (.64, .96), (1.08, 1.2), (1.28, 1.6), (1.68, 2), (2.16, 2.62), (3.08, 3.12),
          (3.2, 3.28), (3.36, 3.6), (3.68, 3.76), (3.84, 4.4), (4.88, 4.96), (5.04, 5.36), (5.52, 6.06),
          (6.56, 6.72), (6.8, 6.88), (7.04, 7.68), (7.76, 7.92), (8.08, 8.64), (9.14, 9.2), (9.28, 9.44),
          (9.52, 10.24), (10.4, 10.56), (10.68, 10.8), (10.88, 10.96), (11.04, 11.36), (11.52, 11.76),
          (11.84, 12), (12.12, 12.24), (12.32, 12.72), (13.15, 13.6), (13.68, SPEECH_END)]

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
