# Caption writer (used by build_vo.py with real VO timings).
# Run directly to synthesise placeholder timings (~3.5 words/s) for a silent 10 s cut.
import json, re, pathlib

SCRIPT = ("He kept a room full of senators waiting, on purpose, until the sky went dark. You see, it's 1935, and the Great Plains are blowing away. "
          'For decades, settlers have plowed up the prairie, because the land men swear rain follows the plow. So when a soil scientist named Hugh Bennett tells them to stop, they laugh. '
          '"Stop plowing? '
          'In a wheat boom?" Then the rain stops. '
          'One storm blots out the sun over Kansas. '
          'The next buries fences to the top wire. '
          'A third carries prairie dirt all the way to the Atlantic, where it settles on ships at sea. So Bennett goes to Washington to ask for money, and the senators check their watches. '
          '"Dust? '
          'That\'s a farm problem." But Bennett has heard a big storm is rolling east. '
          'So he talks. '
          'And talks. '
          'County by county, number by number, while the chairman taps his pen. But why does the ground just blow away? '
          'Well, settlers had a name for that prairie grass. '
          'Sod. '
          'Its roots ran deeper than a man is tall, a living net holding the soil down. '
          'Plow it under, add drought and wind, and nothing holds it at all. And just as the chairman reaches for his gavel, the windows go brown. '
          'Kansas has arrived. ').strip()
FPS = 30


def chunk(ws, max_words=3, max_chars=16):
    res, cur = [], []
    for w in ws:
        cur.append(w)
        text = " ".join(x["w"] for x in cur)
        if w["w"].rstrip('"')[-1] in ",.?!:;" or len(cur) >= max_words or len(text) >= max_chars:
            res.append(cur); cur = []
    if cur: res.append(cur)
    return [{"text": " ".join(x["w"] for x in c), "start": c[0]["start"],
             "end": (res[i + 1][0]["start"] if i + 1 < len(res) else c[-1]["end"] + 0.3)}
            for i, c in enumerate(res)]


def ts(s):
    s = max(0.0, s); h = int(s // 3600); m = int(s % 3600 // 60)
    return f"{h}:{m:02d}:{s % 60:05.2f}"


def write_captions(words, dur):
    ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2", "",
           "[V4+ Styles]",
           "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
           "Style: Cap,Arial Black,58,&H00FFFFFF,&H00FFFFFF,&H00000000,&H66000000,0,0,0,0,100,100,0,0,1,4.5,2,5,60,60,0,1",
           "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    caps = chunk(words)
    caps[0]["start"] = 0.0
    caps[-1]["end"] = dur                      # payoff card holds to the last frame
    for c in caps:
        pop = r"{\fscx92\fscy92\t(0,66,\fscx100\fscy100)}"
        ass.append(f"Dialogue: 0,{ts(c['start'])},{ts(min(c['end'], dur))},Cap,,0,0,0,,{{\\pos(540,1345)}}{pop}{c['text']}")
    pathlib.Path('render').mkdir(exist_ok=True)
    pathlib.Path('render/captions.ass').write_text("\n".join(ass) + "\n", encoding='utf-8')
    return caps


if __name__ == '__main__':
    END, DUR = 9.62, 10.0
    words = SCRIPT.split()
    raw, t = [], 0.0
    for w in words:
        letters = len(re.sub(r'[^A-Za-z]', '', w))
        d = 0.16 + 0.034 * letters
        raw.append([t, t + d])
        t += d
        if w[-1] in ',':
            t += 0.10
        elif w.rstrip('"')[-1] in '.!?':
            t += 0.20
    k = END / raw[-1][1]
    out = [{"w": w, "start": round(s * k, 3), "end": round(e * k, 3)} for w, (s, e) in zip(words, raw)]
    pathlib.Path('words.json').write_text(json.dumps(out, indent=1))
    pathlib.Path('timing.json').write_text(json.dumps({"fps": FPS, "frames": round(DUR * FPS)}))
    caps = write_captions(out, DUR)
    for i, w in enumerate(out): print(i, w)
    print(len(out), "words;", len(caps), "caption cards")
