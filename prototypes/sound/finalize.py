# Builds the final sound set: travel-art-prepared/sounds/final/<SET>/<id>.wav + manifest.json + CREDITS.md.
# Inputs: candidates/a (round 1, 22 050 Hz) and candidates-2 (rounds 2-3, 44 100 Hz). Cuts dog-pauliuw into single barks.
import json, os, shutil, sys
import numpy as np
from scipy.io import wavfile
ROOT = sys.argv[1]  # .../travel-art-prepared/sounds
OUT = os.path.join(ROOT, 'final')
SETS = {
 'ENGINE_BASE': ['engine-oga-loop0'], 'LIGHT': ['engine-oga-loop3'],
 'MEDIUM': ['engine-ziph-10', 'engine-ziph-13', 'engine-old', 'engine-small', 'engine-cartoon'], 'STRONG': ['engine-oga-motor', 'engine-ziph-04'],
 'NOISE': ['noise-hiss', 'noise-tick', 'noise-whine'], 'RATTLE': ['rattle-light', 'rattle-heavy'], 'CLATTER': ['clatter-knock', 'clatter-bang'],
 'START_HEALTHY': ['start-healthy-1', 'start-healthy-2'], 'START_DAMAGED': ['start-01', 'start-02'],
 'HOLE_SMALL': ['hole-s-soft', 'hole-s-punch', 'hole-s-generic'], 'HOLE_BIG': ['hole-b-soft', 'hole-b-punch', 'hole-b-plate'],
 'HUMP': ['hump-scrape', 'hump-metal', 'hump-plate'], 'HEAVY': ['thump-deep', 'thump-body', 'thump-clunk', 'thump-hit-boost', 'thump-wood-boost'],
 'FLY': ['hole-fly', 'fly-double', 'fly-whoosh', 'fly-soft'], 'CRASH': ['crash-qubodup', 'crash-metal'], 'CRASH_BIG': ['crash-big-1', 'crash-big-2', 'crash-big-3'],
 'SIGN': ['sign-metal-l', 'sign-tin'], 'RUSTLE': ['rustle-bush', 'rustle-crop', 'rustle-crop-long', 'rustle-leaves-rec'], 'GRAVEL': ['gravel'],
 'TRAFFIC': ['passby', 'horn'], 'DOG': ['dog-mono', 'dog-pauliuw'], 'BRAKE': ['brake-scrub', 'brake-skid-loop'], 'UI': ['ui-click', 'ui-select', 'ui-confirm', 'ui-error']}
meta = {m['id']: m for m in json.load(open(os.path.join(ROOT, 'candidates/meta.json')))}
here = os.path.dirname(os.path.abspath(__file__))
for pf in ('picks2.json', 'picks3.json'):
    for g, i, f, s, a, l, lp in json.load(open(os.path.join(here, pf))):
        meta[i] = {'id': i, 'source': 'synth', 'author': a, 'licence': 'CC0 layers / generated' if 'CC0' in a else 'generated', 'loop': bool(lp)}
def find(i):
    for p in (f'candidates-2/{i}.wav', f'candidates/a/{i}.wav'):
        if os.path.exists(os.path.join(ROOT, p)): return os.path.join(ROOT, p)
    raise SystemExit('missing ' + i)
if os.path.exists(OUT): shutil.rmtree(OUT)
man = {}
for set_, ids in SETS.items():
    os.makedirs(os.path.join(OUT, set_), exist_ok=True); man[set_] = []
    for i in ids:
        src = find(i); m = meta[i]
        if i == 'dog-pauliuw':  # 35 s recording -> the 3 loudest single barks, each <= 1.4 s
            sr, x = wavfile.read(src); x = x.astype(float); e = np.convolve(x ** 2, np.ones(sr // 20) / (sr // 20), 'same')
            picks, used = [], np.zeros(len(x), bool)
            for _ in range(3):
                k = int(np.argmax(np.where(used, 0, e))); a = max(0, k - int(0.15 * sr)); b = min(len(x), a + int(1.4 * sr))
                used[max(0, a - sr):b + sr] = True; picks.append((a, b))
            for n, (a, b) in enumerate(sorted(picks), 1):
                y = x[a:b].copy(); f = int(0.03 * sr); y[:f] *= np.linspace(0, 1, f); y[-int(0.2 * sr):] *= np.linspace(1, 0, int(0.2 * sr))
                name = f'dog-pauliuw-{n}'; wavfile.write(os.path.join(OUT, set_, name + '.wav'), sr, y.astype(np.int16))
                man[set_].append({'id': name, 'file': f'{set_}/{name}.wav', 'loop': False, 'duration_s': round(len(y) / sr, 2), 'sample_rate': sr, 'source': m['source'], 'author': m['author'], 'licence': m['licence'], 'note': 'cut from dog-pauliuw'})
            continue
        shutil.copy(src, os.path.join(OUT, set_, i + '.wav'))
        sr, x = wavfile.read(src)
        man[set_].append({'id': i, 'file': f'{set_}/{i}.wav', 'loop': bool(m.get('loop')), 'duration_s': round(len(x) / sr, 2), 'sample_rate': sr,
                          'source': m['source'], 'author': m['author'], 'licence': m['licence']})
json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
rec = sorted({(e['author'], e['source'], e['licence']) for v in man.values() for e in v if e['source'] != 'synth'})
lines = ['# Sound credits', '', 'Recorded sounds used in the game (all CC0: attribution not required, given anyway). Generated sounds (`synth`) are made for this game by `prototypes/sound/synth*.py`; some layer the CC0 recordings named in their `author` field.', '', '| Author | Source | Licence |', '|---|---|---|']
lines += [f'| {a} | {s} | {l} |' for a, s, l in rec]
lines += ['', 'Recordings layered inside generated sounds:', '', '| Author | Source | Licence |', '|---|---|---|',
 '| rubberduck | https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx | CC0 |', '| rubberduck | https://opengameart.org/content/100-cc0-sfx-2 | CC0 |',
 '| GGBotNet | https://opengameart.org/content/car-sound-effects-pack-low-quality | CC0 |', '| HaelDB | https://opengameart.org/content/random-sounds-samples | CC0 (dual-licensed with OGA-BY 3.0; used as CC0) |',
 '| Kenney | https://kenney.nl/assets/impact-sounds | CC0 |', '| domasx2 | https://opengameart.org/content/racing-car-engine-sound-loops | CC0 |']
open(os.path.join(OUT, 'CREDITS.md'), 'w').write('\n'.join(lines) + '\n')
print(sum(len(v) for v in man.values()), 'files in', len(man), 'sets')
