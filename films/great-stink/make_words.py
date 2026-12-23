# Caption writer (used by build_vo.py with real VO timings).
# Run directly to synthesise placeholder timings (~3.5 words/s) for a silent 10 s cut.
import json, re, pathlib

SCRIPT = ("London built the biggest sewer on Earth... to get rid of a smell. And cured cholera by accident. "
          "You see, it's the 1850s, and most of the city's sewage pours straight into the Thames. The same Thames that many Londoners drink from. "
          "So when a doctor named John Snow says cholera lives in the water, the experts wave him off. "
          '"Disease floats in bad air, Doctor." '
          "Then the summer of 1858 turns blazing hot, and the river starts to cook. First the boatmen gag. Then the newspapers name it the Great Stink. Then the stink rolls straight into the Houses of Parliament. "
          "So the politicians soak their curtains in lime, press handkerchiefs to their faces, and talk about moving Parliament to Oxford. Eighteen days later, they pass the money for a sewer. "
          "The engineer, Joseph Bazalgette, works out how wide every pipe needs to be... then he doubles it, because he only wants to dig once. "
          "But how does fixing a smell stop a plague? Well, cholera spreads through sewage in drinking water. Bazalgette's tunnels catch the waste before it reaches the river and carry it miles downstream, past the city's taps. "
          "They were chasing the stink. They cut off the germ. "
          "And when cholera returns in 1866, it hits one corner of London hardest. The East End... the only part still waiting for its pipes.").strip()
FPS = 30


def chunk(ws, max_words=3, max_chars=16):
    ends = lambda w: w["w"].rstrip('"')[-1] in ",.?!:;"
    res, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        text = " ".join(x["w"] for x in cur)
        # a card may not leave one word of its phrase alone on the next card: split 2 + 2 instead of 3 + 1
        orphan = (len(cur) == 2 and i + 2 < len(ws) and not ends(ws[i + 1]) and ends(ws[i + 2])
                  and len(ws[i + 1]["w"] + ws[i + 2]["w"]) < max_chars)
        if ends(w) or len(cur) >= max_words or len(text) >= max_chars or orphan:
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
