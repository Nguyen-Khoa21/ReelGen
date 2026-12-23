# rough words.json/timing.json (4.9 syllables/s) so pictures can be checked before the narration exists. usage: python ../provisional.py  (from a film folder)
import sys, json, pathlib
sys.path.insert(0, '.'); from make_words import SCRIPT, write_captions
w, t = [], 0.03
for x in SCRIPT.split():
    d = 0.17; w.append({'w': x, 'start': round(t, 3), 'end': round(t + d, 3)}); t += d + {'.': .22, '!': .22, '?': .26, '…': .26, ':': .16, ',': .12}.get(x.rstrip('"')[-1], 0.0)
n = round((w[-1]['end'] + .45) * 30); pathlib.Path('render').mkdir(exist_ok=True)
json.dump(w, open('words.json', 'w', encoding='utf-8'), ensure_ascii=False); json.dump({'fps': 30, 'frames': n}, open('timing.json', 'w'))
print(len(w), 'syllables', n / 30, 's', len(write_captions(w, n / 30)), 'cards')
