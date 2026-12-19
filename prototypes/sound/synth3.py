# Round 3: light-damage noises and a loud clatter for 10-20 % condition. 2 s seamless loops, 44.1 kHz mono.
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR = 44100; N = 2 * SR; rng = np.random.default_rng(23)
def save(name, x, peak=0.8):
    x = x / (np.abs(x).max() + 1e-9) * peak; wavfile.write(f'synth3/{name}.wav', SR, (x * 32767).astype(np.int16))
def filt(x, lo, hi):  # filter over two periods, keep the second: the loop stays seamless
    sos = butter(2, [lo, hi], 'band', fs=SR, output='sos'); return sosfilt(sos, np.concatenate([x, x]))[N:]
def pnoise(n):  # periodic noise
    s = rng.normal(size=n // 2 + 1) + 1j * rng.normal(size=n // 2 + 1); return np.fft.irfft(s, n)
t = np.arange(N) / SR
def hits(rate, jitter, make, gain=(0.6, 1)):  # place one-shot hits around the loop, wrapping at the end
    x = np.zeros(N); k = int(rate * 2)
    for i in range(k):
        p = int((i / k + rng.normal(0, jitter)) * N) % N; h = make(); idx = (p + np.arange(len(h))) % N; x[idx] += h * rng.uniform(*gain)
    return x
# light: exhaust hiss pulsing like a leaking pipe
save('noise-hiss', filt(pnoise(N), 1500, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 21 * t) ** 2), 0.6)
# light: valve ticking (small sharp ticks, regular)
def tick(): L = 400; u = np.arange(L) / SR; return np.sin(2 * np.pi * 1300 * u) * np.exp(-u * 700) + 0.5 * rng.normal(size=L) * np.exp(-u * 1200)  # dull tick, not a chirp
save('noise-tick', filt(hits(11, 0.002, tick), 500, 3500), 0.55)
# light: belt whine wobbling
save('noise-whine', np.sin(2 * np.pi * np.cumsum(1450 + 40 * np.sin(2 * np.pi * 1.5 * t)) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t)) + 0.3 * filt(pnoise(N), 1200, 2000), 0.5)
# 10-20 %: loud knocking from inside the engine (heavy, low, at engine rhythm)
def knock(): L = 2600; u = np.arange(L) / SR; return (np.sin(2 * np.pi * 180 * u) + 0.6 * np.sin(2 * np.pi * 410 * u) + 0.5 * rng.normal(size=L) * np.exp(-u * 200)) * np.exp(-u * 45)
save('clatter-knock', filt(hits(16, 0.004, knock, (0.7, 1)), 60, 5000), 0.9)
# 10-20 %: loose parts banging hard (exhaust, bumper, body panels)
def bang(): L = 3500; u = np.arange(L) / SR; f = rng.choice([260, 380, 520, 900]); return (np.sin(2 * np.pi * f * u) + 0.8 * rng.normal(size=L) * np.exp(-u * 120)) * np.exp(-u * rng.uniform(25, 50))
save('clatter-bang', filt(hits(26, 0.02, bang, (0.4, 1)), 80, 6000), 0.9)
