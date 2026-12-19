import sys, glob, os, numpy as np
from scipy.io import wavfile
for f in sorted(glob.glob(sys.argv[1] + '/*.wav')):
    sr, x = wavfile.read(f); x = x.astype(float) / 32768
    if len(x) < 100: continue
    S = np.abs(np.fft.rfft(x)) ** 2; fr = np.fft.rfftfreq(len(x), 1 / sr)
    low = S[fr < 150].sum() / S.sum(); cen = (S * fr).sum() / S.sum()
    e = np.convolve(x ** 2, np.ones(441) / 441, 'same'); act = (e > e.max() * 0.01).sum() / sr
    print(f'{os.path.basename(f)[:-4]:40s} dur {len(x)/sr:5.2f} active {act:5.2f} low<150 {low:4.2f} centroid {cen:6.0f}')
