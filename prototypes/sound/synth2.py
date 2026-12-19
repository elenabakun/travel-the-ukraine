# Round 2: procedural sounds + layered mixes of CC0 recordings. Output: synth2/*.wav, 44.1 kHz mono.
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample
SR = 44100; rng = np.random.default_rng(11)
def load(p):
    sr, x = wavfile.read(p); x = x.astype(float)
    if x.ndim > 1: x = x.mean(1)
    x /= np.abs(x).max() + 1e-9
    if sr != SR: x = resample(x, int(len(x) * SR / sr))
    return x
def D(n): return load(f'dec44/{n}.wav')
def save(name, x, peak=0.9):
    x = x / (np.abs(x).max() + 1e-9) * peak
    wavfile.write(f'synth2/{name}.wav', SR, (x * 32767).astype(np.int16))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, hi, o=2): return sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
def hp(x, lo, o=2): return sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
def mix(total, *layers):  # layers: (signal, start_s, gain)
    out = np.zeros(int(total * SR))
    for s, t, g in layers:
        i = int(t * SR); s = s[:len(out) - i]; out[i:i + len(s)] += g * s
    return out
def fade_out(x, sec):
    n = int(sec * SR); x = x.copy(); x[-n:] *= np.linspace(1, 0, n) ** 2; return x
def sweep(f0, f1, dur, decay):  # low body thump: falling sine
    t = np.arange(int(dur * SR)) / SR; f = f1 + (f0 - f1) * np.exp(-t * 18)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay)
def burst(dur, hi, decay):
    t = np.arange(int(dur * SR)) / SR; return lp(rng.normal(size=len(t)), hi) * np.exp(-t * decay)

# ---- 1. heavy "бух" thumps for holes and humps ----
save('thump-deep', mix(0.6, (sweep(110, 42, 0.6, 9), 0, 1), (burst(0.15, 600, 40), 0, 0.5)))
save('thump-body', mix(0.8, (sweep(95, 45, 0.6, 10), 0, 0.9), (D('Car_Door_Close'), 0.0, 0.8)))
save('thump-clunk', mix(0.8, (sweep(100, 40, 0.6, 8), 0, 1), (D('bfh1_metal_hit_05'), 0.02, 0.45), (burst(0.1, 900, 50), 0, 0.4)))
save('thump-hit-boost', mix(0.9, (D('bfh1_hit_02'), 0, 0.9), (sweep(90, 40, 0.5, 9), 0, 0.7)))
save('thump-wood-boost', mix(0.7, (D('sfx100v2_wood_hit_01'), 0, 0.9), (sweep(120, 50, 0.4, 12), 0, 0.6)))

# ---- 2. flying over a hole at speed ----
def tick(g=1.0): return mix(0.25, (sweep(160, 70, 0.2, 30), 0, g), (burst(0.05, 1500, 90), 0, 0.4 * g))
save('fly-double', mix(0.5, (tick(1), 0, 1), (tick(0.8), 0.11, 1)))   # front wheel, then rear
t = np.arange(int(0.45 * SR)) / SR
whoosh = bp(rng.normal(size=len(t)), 300, 2500) * np.sin(np.pi * t / 0.45) ** 2 * 0.35
save('fly-whoosh', mix(0.7, (whoosh, 0, 1), (tick(0.9), 0.38, 1)))
save('fly-soft', mix(0.45, (tick(0.7), 0, 1), (tick(0.5), 0.09, 1), (burst(0.3, 400, 12), 0.02, 0.15)))

# ---- 3. big crash: thud + metal crumple + breaking glass ----
save('crash-big-1', mix(2.2, (D('bfh1_hit_02'), 0, 1), (sweep(80, 35, 0.8, 5), 0, 0.8), (D('impactMetal_heavy_002'), 0.01, 0.8),
     (D('bfh1_metal_falling_01'), 0.06, 0.6), (D('bfh1_glass_breaking_06'), 0.09, 0.7), (D('bfh1_glass_falling_02'), 0.55, 0.45)))
save('crash-big-2', mix(2.2, (D('Car_Door_Close'), 0, 0.9), (sweep(70, 32, 0.9, 4), 0, 0.9), (D('impactMetal_heavy_000'), 0.0, 0.7),
     (D('bfh1_metal_falling_02'), 0.05, 0.7), (D('impactMetal_heavy_003'), 0.12, 0.5), (D('bfh1_glass_breaking_04'), 0.1, 0.7), (D('sfx100v2_glass_05'), 0.6, 0.4)))
save('crash-big-3', mix(2.2, (D('bfh1_hit_07'), 0, 1), (sweep(85, 38, 0.8, 5), 0, 0.8), (D('sfx100v2_metal_hit_01'), 0.02, 0.8),
     (D('bfh1_falling_04'), 0.08, 0.5), (D('bfh1_glass_breaking_01'), 0.07, 0.7), (D('sfx100v2_glass_02'), 0.5, 0.4)))

# ---- 4. long rustling: bush leaves, dry crop stalks ----
def rustle(dur, lo, hi, grains, snap, thumps):
    n = int(dur * SR); t = np.arange(n) / SR
    envl = np.minimum(1, t / 0.05) * np.exp(-np.maximum(0, t - 0.25) * 2.2)
    base = bp(rng.normal(size=n), lo, hi) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * rng.uniform(5, 9) * t)))
    g = np.zeros(n)
    for _ in range(int(grains * dur)):
        p = int(rng.beta(1.2, 2.5) * n); L = rng.integers(60, 400); L = min(L, n - p)
        g[p:p + L] += rng.normal(size=L) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.3, 1)
    g = hp(g, 1500) * snap
    th = np.zeros(n)
    for _ in range(thumps):
        p = int(rng.beta(1.2, 3) * (n - SR // 4)); s = sweep(180, 90, 0.15, 30); th[p:p + len(s)] += s * rng.uniform(0.3, 0.7)
    return (base * 0.5 + g) * envl + th * envl
save('rustle-bush', rustle(1.5, 400, 5000, 140, 0.6, 2))
save('rustle-crop', rustle(1.6, 900, 7000, 320, 1.1, 5))      # sunflowers / wheat: crisper, stalks knock
save('rustle-crop-long', rustle(2.4, 700, 6500, 260, 0.9, 8))
leaves = D('Car_Door_Close') * 0  # placeholder to keep loader warm
lv = load('dec/moving_leaves_stereo.wav')
save('rustle-leaves-rec', mix(1.8, (lv, 0, 1), (rustle(1.6, 500, 5000, 80, 0.4, 1), 0.1, 0.5)))

# ---- 5. braking ----
def squeal(dur, f0, wob, rough, n_harm=4):
    n = int(dur * SR); t = np.arange(n) / SR
    fj = lp(rng.normal(size=n), 8) ; fj /= np.abs(fj).max() + 1e-9
    f = f0 * (1 + wob * fj) * (1 - 0.08 * t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * ph) / k ** 1.3 for k in range(1, n_harm + 1))
    am = 1 + rough * lp(rng.normal(size=n), 30) * 8
    return x * am + 0.6 * bp(rng.normal(size=n), f0 * 0.7, f0 * 3)
def env_ad(n, a, r): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.minimum(1, (n / SR - t) / r)
n = int(1.3 * SR)
save('brake-skid', squeal(1.3, 950, 0.06, 0.15) * env_ad(n, 0.05, 0.25) + 0.5 * lp(rng.normal(size=n), 500) * env_ad(n, 0.02, 0.2), 0.8)
n = int(0.9 * SR)
save('brake-squeak-old', squeal(0.9, 2300, 0.03, 0.4, 2) * env_ad(n, 0.08, 0.3) * 0.6 + 0.8 * lp(rng.normal(size=n), 350) * env_ad(n, 0.03, 0.3), 0.75)
n = int(1.0 * SR)
scrub = lp(rng.normal(size=n), 700) * (1 + 0.5 * np.sin(2 * np.pi * 23 * np.arange(n) / SR))
save('brake-scrub', scrub * env_ad(n, 0.03, 0.3), 0.7)    # no squeal: tyres scrubbing the asphalt
# 2 s seamless squeal loop for a long press: build twice, crossfade the seam
L = 2 * SR; a = squeal(2.5, 900, 0.05, 0.15)[:L + SR // 4]
loop = a[:L].copy(); xf = SR // 4; w = np.linspace(0, 1, xf)
loop[:xf] = loop[:xf] * w + a[L:L + xf] * (1 - w)
save('brake-skid-loop', loop, 0.7)

# ---- 6. healthy engine start: short starter whirr, catches fast into the base loop ----
base = load('oga/loop_0.wav'); base = np.tile(base, int(np.ceil(2.5 * SR / len(base))))
def starter(dur, cranks_hz):
    n = int(dur * SR); t = np.arange(n) / SR
    whine = np.sin(2 * np.pi * np.cumsum(170 + 60 * t / dur) / SR) * 0.6 + 0.4 * bp(rng.normal(size=n), 300, 2000)
    return whine * (0.55 + 0.45 * np.sin(2 * np.pi * cranks_hz * t) ** 2) * env_ad(n, 0.02, 0.05)
def caught(dur, rev):  # base loop sped up then settling: one "vroom"
    n = int(dur * SR); t = np.arange(n) / SR
    rate = 1 + rev * np.exp(-((t - 0.25) / 0.18) ** 2) ; pos = np.cumsum(rate); pos = pos[pos < len(base) - 1]
    y = np.interp(pos, np.arange(len(base)), base); return y * np.minimum(1, t[:len(y)] / 0.05)
save('start-healthy-1', mix(1.6, (starter(0.4, 9), 0, 0.7), (caught(1.2, 0.6), 0.35, 1)))
save('start-healthy-2', mix(1.3, (starter(0.22, 11), 0, 0.7), (caught(1.1, 0.45), 0.2, 1)))
