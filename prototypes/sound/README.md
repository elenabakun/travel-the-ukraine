# Sound candidates (2026-12-18)

- `synth.py`: procedural sounds (engine ×3, rattle ×2, gravel, horn, pass-by, scrape, hole fly-over). Loops are built from whole cycles and periodic noise, so they repeat without a click. Run: `python3 synth.py` (writes `synth/`).
- `picks.json`: the candidates per sound, with source, author and licence (CC0 or generated).
- `conv.html` + `conv.cjs`: decode each candidate in Chrome, mono, 22 050 Hz, normalized to peak 0.9, as WAV (no ffmpeg needed). Serve this folder on port 8768 with the downloaded sources beside it.
- `index.html` + `data.js`: the listening page (owner's private artifact https://claude.ai/artifact/XCziKCYRKXAqnPQrsyHvLA). It needs `a/*.wav` beside it.

The converted candidates are kept in `travel-art-prepared/sounds/candidates/`; sources and licences in its `CANDIDATES.md`. The downloaded originals are not kept: re-download from the links there.

## Round 2 and the interactive spec (2026-12-19)

- `synth2.py`: heavier thumps, fly-over, big crashes (layered CC0 recordings + synthesis), rustles, brakes, healthy engine start. Reads 44.1 kHz decodes in `dec44/` and `dec/` (made with `conv.html` at 44 100 Hz) and the base loop `oga/loop_0.wav`; writes `synth2/`.
- `picks2.json`: the round-2 list for `conv.cjs` (change its input and output names). `ana.py`: duration, active time, share of energy below 150 Hz and spectral centroid, used to find dull "бух" sounds.
- `spec/index.html` + `spec/sounds.js`: the interactive draft spec (owner's private artifact https://claude.ai/artifact/VbXdQQmqT2NTN8hDXQks55). Needs `spec/a/*.wav`: the round-1 files from `travel-art-prepared/sounds/candidates/a/` and the round-2 files converted to 22 050 Hz.
- `synth3.py` + `picks3.json` (round 3): light-damage noises (exhaust hiss, valve ticks, belt whine) and loud clatter loops (engine knock, loose parts banging) for 10–20% condition; 2 s seamless loops.

## Round 4 (2026-12-20): menu sounds

- `synth_ui.py`: the four menu sounds (`ui-click`, `ui-select`, `ui-confirm`, `ui-error`), generated for this game. They replace the Kenney interface-sound picks of round 1, which began at full level in the first sample (a pop) and were only 40–100 ms long. Each new sound fades in over 4–6 ms like a soft marimba or wooden tap and fades out to exact zero. Run: `python3 synth_ui.py`; copy the four WAVs to `travel-art-prepared/sounds/final/UI/`, set their rows in its `manifest.json` (source `synth`) and run `npm run art`. They were checked by numbers only (start, end, length); the owner decides by ear.
