# Procedural sounds for the game: no licence needed. Loops are built from whole cycles / periodic noise so they repeat without a click.
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, sosfiltfilt
SR = 44100
rng = np.random.default_rng(7)
def save(name, x, peak=0.85):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak
    wavfile.write(f'synth/{name}.wav', SR, (x * 32767).astype(np.int16))
def periodic_noise(n, lo=None, hi=None):  # noise that loops seamlessly: built in the frequency domain
    spec = rng.normal(size=n // 2 + 1) + 1j * rng.normal(size=n // 2 + 1)
    f = np.fft.rfftfreq(n, 1 / SR)
    if lo: spec[f < lo] = 0
    if hi: spec[f > hi] = 0
    return np.fft.irfft(spec, n)
def bp(x, lo, hi, order=2): return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, hi, order=2): return sosfilt(butter(order, hi, 'low', fs=SR, output='sos'), x)
def env(n, a, r):  # attack/release in seconds
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.exp(-np.linspace(0, 6, nr))
    return e

# ---- engine loops, 2 s, firing frequency F (the game changes playbackRate with speed) ----
def engine(name, F, harmonics, rough, noise_band, noise_amt, sub=0.0):
    n = 2 * SR; t = np.arange(n) / SR
    F = round(F * 2) / 2  # whole cycles in 2 s
    x = np.zeros(n)
    for k, a in harmonics: x += a * np.sin(2 * np.pi * F * k * t + rng.uniform(0, 6.28))
    if sub: x += sub * np.sin(2 * np.pi * F / 2 * t)
    # cylinder-to-cylinder unevenness: a periodic random amplitude wobble at the firing rate
    nc = int(round(F * 2)); amps = 1 + rough * rng.normal(size=nc)
    pulses = amps[(np.floor(t * F).astype(int)) % nc]
    ker = np.zeros(n); ker[:200] = 1 / 200; pulses = np.real(np.fft.ifft(np.fft.fft(pulses) * np.fft.fft(ker)))  # circular smoothing: stays periodic
    x *= pulses
    x += noise_amt * periodic_noise(n, *noise_band) * (0.6 + 0.4 * np.sin(2 * np.pi * F * t) ** 2)
    save(name, x, 0.7)
engine('engine-synth-old-car', 42, [(1, 1), (2, .7), (3, .5), (4, .35), (6, .2), (8, .1)], 0.35, (80, 1500), 0.25, sub=0.4)
engine('engine-synth-small-car', 55, [(1, .8), (2, 1), (3, .4), (4, .5), (5, .15), (6, .25)], 0.12, (200, 3000), 0.12)
engine('engine-synth-cartoon', 38, [(1, 1), (3, .6), (5, .35), (7, .2)], 0.5, (100, 900), 0.05, sub=0.3)

# ---- broken-car rattle loop, 2 s: loose metal parts knocking at random but repeating times ----
def rattle(name, density, ring):
    n = 2 * SR; x = np.zeros(n)
    for _ in range(int(density * 2)):
        p = rng.integers(0, n); L = int(SR * 0.05)
        f = rng.choice(ring) * rng.uniform(0.95, 1.05); tt = np.arange(L) / SR
        hit = np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(60, 120)) + 0.5 * rng.normal(size=L) * np.exp(-tt * 300)
        idx = (p + np.arange(L)) % n; x[idx] += hit * rng.uniform(0.3, 1)
    save(name, bp(np.concatenate([x, x]), 300, 6000)[n:], 0.7)  # filter over two periods, keep the second: seamless
rattle('rattle-synth-light', 18, [1200, 1900, 2700, 3500])
rattle('rattle-synth-heavy', 45, [700, 1100, 1600, 2300, 3100])

# ---- tyres on sand and gravel, 2 s loop ----
n = 2 * SR; g = periodic_noise(n, 150, 2500) * 0.5
for _ in range(500):  # small stones
    p = rng.integers(0, n); L = 300; idx = (p + np.arange(L)) % n
    g[idx] += rng.normal(size=L) * np.exp(-np.arange(L) / 40) * rng.uniform(0.5, 2)
g2 = bp(np.concatenate([g, g]), 120, 5000)[n:]
save('gravel-synth-loop', g2, 0.6)

# ---- horn of another car, 0.7 s: two detuned tones, old-car style ----
n = int(0.7 * SR); t = np.arange(n) / SR
h = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * 2 * f * t) * 0.3 for f in (415, 495))
save('horn-synth', lp(h, 2200, 4) * env(n, 0.01, 0.15), 0.6)

# ---- a car passing us (or us passing it): noise swell with a falling tone ----
n = int(1.8 * SR); t = np.arange(n) / SR; c = 0.9
amp = 1 / (1 + ((t - c) / 0.25) ** 2)
f = 110 * np.where(t < c, 1.06, 0.94) * (1 + 0.03 * np.tanh((c - t) * 6))
tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(f) / SR)
w = bp(rng.normal(size=n), 200, 3000) * 0.8 + tone * 0.6
save('passby-synth', w * amp * env(n, 0.05, 0.3), 0.75)

# ---- underbody scrape on a hump, 0.6 s ----
n = int(0.6 * SR); t = np.arange(n) / SR
s = bp(rng.normal(size=n), 1500, 7000) * (1 + 0.8 * np.sin(2 * np.pi * 37 * t)) + 0.4 * np.sin(2 * np.pi * 2300 * t + 3 * np.sin(2 * np.pi * 11 * t))
thud = np.sin(2 * np.pi * 60 * t) * np.exp(-t * 18) * 2
save('scrape-synth', s * env(n, 0.005, 0.25) + thud, 0.8)

# ---- flying over a small hole at high speed: a short double tick of the tyres ----
n = int(0.25 * SR); t = np.arange(n) / SR; x = np.zeros(n)
for d in (0, 0.09):
    i = int(d * SR); L = n - i; tt = np.arange(L) / SR
    x[i:] += np.sin(2 * np.pi * 90 * tt) * np.exp(-tt * 40) + bp(rng.normal(size=L), 800, 4000) * np.exp(-tt * 120) * 0.5
save('hole-flyover-synth', x, 0.7)
print('ok')
