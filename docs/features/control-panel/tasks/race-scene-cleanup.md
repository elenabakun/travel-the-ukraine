---
id: T24
title: "Resume the audio in the press, cap frames with FRAME_CAP and read the best time once"
layer: "wiring"
deps: ["T22", "T23"]
blocks: []
acs: ["AC-19", "AC-22"]
files_hint: ["src/game/scenes/Race.ts", "src/game/audio/CarMixer.ts"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T24 — Resume the audio in the press, cap frames with FRAME_CAP and read the best time once

Follow-up task from `_review/review-2026-12-19.md` (review findings 8, 9, 10, 11). The acceptance criteria are those of `spec.md §5` named in `acs`; the findings give file and line.

## Definition of Done

- [ ] the audio context resumes inside the resume press; no literal 0.1 frame caps; no localStorage read per frame; pads and pedals are drawn from the resolved controls
- [ ] a test first (unit for pure rules, scripted run where only a browser can see it)
- [ ] lint clean, unit tests green
