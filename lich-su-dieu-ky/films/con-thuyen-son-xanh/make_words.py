# Vietnamese script + captions. SCRIPT holds the spoken syllables; SHOW swaps spoken numbers for digits on the cards.
import pathlib, re
from film_config import SCRIPT_FILE, SHOW, GLUE
SCRIPT = ' '.join(pathlib.Path(__file__).with_name('..').joinpath('..', 'scripts', SCRIPT_FILE).resolve().read_text(encoding='utf-8').split())
bare = lambda w: w.strip('."?,:!…').lower()

def display(words):
    """merge spoken syllables into display tokens: numbers become digits, compounds stay on one card"""
    out, i = [], 0
    while i < len(words):
        for phrase, txt in list(SHOW.items()) + [(g, None) for g in GLUE]:
            p = phrase.lower().split()
            seg = words[i:i + len(p)]
            if [bare(x['w']) for x in seg] == p:
                last = seg[-1]['w']
                lead = '"' if seg[0]['w'].startswith('"') else ''
                tail = last[len(last.rstrip('."?,:!…')):]
                w = lead + txt + tail if txt else ' '.join(x['w'] for x in seg)
                out.append({'w': w, 'start': seg[0]['start'], 'end': seg[-1]['end'], 'n': 1 if txt else len(p)}); i += len(p); break
        else:
            out.append({**words[i], 'n': 1}); i += 1
    return out

def chunk(ws, max_syl=5, max_chars=19):
    ends = lambda w: w['w'].rstrip('"')[-1] in ',.?!:;…'
    # phrases first (punctuation), then split each phrase evenly so no card is left with one orphan syllable
    phrases, cur = [], []
    for w in ws:
        cur.append(w)
        if ends(w): phrases.append(cur); cur = []
    if cur: phrases.append(cur)
    res = []
    for ph in phrases:
        best = None
        def fits(c): return (sum(x['n'] for x in c) <= max_syl and len(' '.join(x['w'] for x in c)) <= max_chars) or len(c) == 1
        n = len(ph); cost = [0] + [1e9] * n; prev = [0] * (n + 1)
        for j in range(1, n + 1):
            for i in range(j):
                c = ph[i:j]
                if fits(c):
                    L = len(' '.join(x['w'] for x in c)); k = cost[i] + 100 + (max_chars - L) ** 2 * .5
                    if k < cost[j]: cost[j], prev[j] = k, i
        cuts, j = [], n
        while j: cuts.append((prev[j], j)); j = prev[j]
        res += [ph[a:b] for a, b in reversed(cuts)]
    return [{'text': ' '.join(x['w'] for x in c), 'start': c[0]['start'],
             'end': res[i + 1][0]['start'] if i + 1 < len(res) else c[-1]['end'] + .3} for i, c in enumerate(res)]

def ts(s):
    s = max(0.0, s); return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"

def write_captions(words, dur):
    ass = ['[Script Info]', 'ScriptType: v4.00+', 'PlayResX: 1080', 'PlayResY: 1920', 'WrapStyle: 2', '', '[V4+ Styles]',
           'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
           'Style: Cap,Segoe UI Black,68,&H00FFFFFF,&H00FFFFFF,&H00000000,&H66000000,0,0,0,0,100,100,0,0,1,4.5,2,5,60,60,0,1',
           '', '[Events]', 'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    caps = chunk(display(words)); caps[0]['start'] = 0.0; caps[-1]['end'] = dur
    for c in caps:
        ass.append(f"Dialogue: 0,{ts(c['start'])},{ts(min(c['end'], dur))},Cap,,0,0,0,,{{\\pos(540,1345)}}{{\\fscx92\\fscy92\\t(0,66,\\fscx100\\fscy100)}}{c['text']}")
    pathlib.Path('render/captions.ass').write_text('\n'.join(ass) + '\n', encoding='utf-8')
    return caps
