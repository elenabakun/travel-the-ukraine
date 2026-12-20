---
id: T23
title: "Sequence the car sounds in a pure model and fix the start timing"
layer: "domain"
deps: ["T19"]
blocks: []
acs: ["AC-16", "AC-17", "AC-18", "AC-21", "AC-22"]
files_hint: ["src/core/car-sound.ts", "src/core/car-sound.test.ts", "src/game/audio/CarMixer.ts"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T23 — Sequence the car sounds in a pure model and fix the start timing

Follow-up task from `_review/review-2026-12-19.md` (review findings 2, 5, 7 and the constants of 9). The acceptance criteria are those of `spec.md §5` named in `acs`; the findings give file and line.

## Definition of Done

- [ ] the idle loop starts at most 1 s after a healthy start sound; start, mute, pause and resume sequencing are unit-tested; pause also stops the start sound and the scrub; G3 and limiter numbers are named constants with tests
- [ ] a test first (unit for pure rules, scripted run where only a browser can see it)
- [ ] lint clean, unit tests green
