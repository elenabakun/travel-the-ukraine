# Round 4 (2026-12-20): the four menu sounds, generated for this game (sound-design §10). They replace the Kenney picks, which started at
# full level in the first sample (a pop), and were 40-100 ms short. Every sound here starts from silence (a 3-6 ms fade-in), sounds
# like a soft marimba or wooden tap, and ends in a fade to exact zero. 44.1 kHz mono, peak 0.7.
# Run: python3 synth_ui.py [out_dir]   (writes ui-click.wav, ui-select.wav, ui-confirm.wav, ui-error.wav; prints a check of each)
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else 'synth_ui'
rng = np.random.default_rng(7)


def tone(f, dur, attack, decay, partials=((1, 1.0, 1.0), (4, 0.28, 2.6))):
    """A marimba-like note: partials as (ratio, gain, how much faster than the base it decays)."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for ratio, gain, speed in partials:
        x += gain * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t * speed / decay)
    env = np.minimum(1, t / attack)  # linear fade-in: no pop
    return x * env


def finish(x, tail=0.012, peak=0.7):
    """Fade the last `tail` seconds to exact zero, and normalise."""
    n = int(tail * SR)
    x = x.copy()
    x[-n:] *= np.linspace(1, 0, n) ** 2
    return x / (np.abs(x).max() + 1e-9) * peak


def lowpass(x, hz):
    return sosfilt(butter(2, hz, 'low', fs=SR, output='sos'), x)


def place(parts, total):
    out = np.zeros(int(total * SR))
    for start, x, gain in parts:
        i = int(start * SR)
        out[i:i + len(x)] += x[: len(out) - i] * gain
    return out


def soft_tap(dur, hz, gain):
    """A tiny wooden tick under the note: noise, low-passed, with its own fade-in."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    return lowpass(rng.normal(size=n), hz) * np.exp(-t * 900) * np.minimum(1, t / 0.0015) * gain


sounds = {}
# select: moving between items. A short, quiet, high wooden note (A5).
sounds['ui-select'] = finish(place([(0, tone(880, 0.11, 0.004, 0.035), 1.0)], 0.11), 0.02, 0.5)
# click: a press. A warm mid note (E5) with a tap under it.
sounds['ui-click'] = finish(place([(0, tone(660, 0.16, 0.004, 0.05), 1.0), (0, soft_tap(0.02, 2500, 0.18), 1.0)], 0.16), 0.03, 0.65)
# confirm: starting a run. Two rising notes (C5 then G5), the second one rings out.
sounds['ui-confirm'] = finish(place([(0, tone(523.25, 0.22, 0.005, 0.07), 0.8), (0.11, tone(784, 0.34, 0.005, 0.11), 1.0)], 0.45), 0.08, 0.7)
# error: an unavailable action. Two dull, low, falling notes (A3 then F#3), softer and rounder than a buzz.
low = ((1, 1.0, 1.0), (2, 0.18, 1.8))
sounds['ui-error'] = finish(place([(0, tone(220, 0.17, 0.006, 0.07, low), 0.9), (0.1, tone(185, 0.24, 0.006, 0.09, low), 1.0)], 0.34), 0.06, 0.6)

import os
os.makedirs(OUT, exist_ok=True)
for name, x in sounds.items():
    wavfile.write(f'{OUT}/{name}.wav', SR, (x * 32767).astype(np.int16))
    ms = lambda a: int(SR * a / 1000)
    lead = np.sqrt(np.mean(x[: ms(2)] ** 2))
    tail = np.sqrt(np.mean(x[-ms(5):] ** 2))
    first_loud = int(np.argmax(np.abs(x) > 0.05 * np.abs(x).max()))
    print(f'{name}: {len(x) / SR * 1000:.0f} ms, peak {np.abs(x).max():.2f}, first 2 ms rms {lead:.4f}, last 5 ms rms {tail:.5f}, last sample {x[-1]:.5f}, rises to 5% at {first_loud / SR * 1000:.1f} ms')
