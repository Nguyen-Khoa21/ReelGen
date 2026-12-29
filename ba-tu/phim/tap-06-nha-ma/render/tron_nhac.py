"""Mix the music bed under the narration.

render/vo/narration.wav (voice, -14 LUFS) + am-thanh/nhac.mp3 (ElevenLabs bed)
-> render/vo/mix.wav

Bed: loudness-matched to -22 LUFS on its own (STYLE_GUIDE 11.6), then ducked 4 dB
while words are spoken (phrases from words.json, 80 ms attack / 250 ms release).
The bed's own last 0.35 s fades so the film ends on the payoff word, not a cut-off note.
"""
import json, os, re, subprocess, sys
import numpy as np

SR, BED_LUFS, DUCK_DB, ATT, REL, GAP = 48000, -22.0, 4.0, 0.08, 0.25, 0.60
VOICE, MUSIC, OUT = 'render/vo/narration.wav', 'am-thanh/nhac.mp3', 'render/vo/mix.wav'
DUR = json.load(open('timing.json'))['frames'] / 30

def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def lufs(path_or_arr):
    src = path_or_arr
    if not isinstance(src, str):
        save('render/vo/_tmp.wav', src); src = 'render/vo/_tmp.wav'
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'ebur128', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1])

def save(path, a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', path],
                   input=a.astype(np.float32).tobytes(), check=True)

n = int(round(DUR * SR))
voice, bed = load(VOICE)[:n], load(MUSIC)
# drop the generator's leading silence so the bed plays from frame 0
bed = bed[int(np.argmax(np.abs(bed).max(1) > 10 ** (-50 / 20))):]
voice = np.pad(voice, ((0, n - len(voice)), (0, 0)))
bed = np.pad(bed[:n], ((0, max(0, n - len(bed))), (0, 0)))
# nhạc tắt ở câu hỏi của Bé Bún, im tới hết câu chốt của Bà Tư, rồi vào lại cho đoạn nối vòng
W = json.load(open('words.json', encoding='utf-8')); q0 = next(w for w in W if w['v'] == 'bun')['start'] - .05
q1 = next(w for w in W if w['v'] == 'ke' and w['start'] > q0 + 7.2)['start'] - .12; tt = np.arange(n) / SR
i1 = int(q1 * SR); bed[i1:] = bed[:n - i1].copy(); bed *= np.maximum(np.clip((q0 - tt) / .30, 0, 1), np.clip((tt - q1) / .08, 0, 1))[:, None]; bed[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR))[:, None]

bed *= 10 ** ((BED_LUFS - lufs(bed)) / 20)

# duck envelope: merge words into phrases, ramp down before / up after each phrase
words = json.load(open('words.json', encoding='utf-8'))
phrases = []
for w in words:
    if phrases and w['start'] - phrases[-1][1] < GAP: phrases[-1][1] = w['end']
    else: phrases.append([w['start'], w['end']])
t = np.arange(n) / SR
g = np.zeros(n)
for s, e in phrases:
    up = np.clip((t - (s - ATT)) / ATT, 0, 1)
    down = np.clip(((e + REL) - t) / REL, 0, 1)
    g = np.maximum(g, np.minimum(up, down))
gain = 10 ** (-DUCK_DB * g / 20)
bed *= gain[:, None]

mix = voice + bed
if os.path.exists('render/vo/sfx.wav'):            # made by ../sfx_mix.py; run it first after any new voice take
    fx = load('render/vo/sfx.wav')[:n]; mix[:len(fx)] += fx
save('render/vo/mix_raw.wav', mix)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'render/vo/mix_raw.wav', '-af', 'volume=-0.4dB,alimiter=limit=0.80:level=false',
                '-ar', str(SR), OUT], check=True)
print(f'phrases: {[(round(a, 2), round(b, 2)) for a, b in phrases]}')
print(f'bed alone {lufs(bed / gain[:, None]):.1f} LUFS (pre-duck), voice {lufs(VOICE):.1f}, mix {lufs(OUT):.1f} LUFS')
