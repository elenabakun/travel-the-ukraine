---
id: T30
title: "Unlock the audio from a pointerup on the resume button"
layer: "wiring"
deps: ["T27"]
blocks: []
acs: ["AC-22"]
files_hint: ["src/game/scenes/Race.ts", "src/game/onboard/PauseWindowView.ts"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T30 — Unlock the audio from a pointerup on the resume button

Follow-up task from `_review/review-2026-12-20.md` (review finding 4). The acceptance criteria are those of `spec.md §5` named in `acs`; the review gives file and line.

## Definition of Done

- [x] unlockAudio() also runs from a pointerup (touchend) on the resume button; Esc path keeps working
- [x] a test first (unit for pure rules, scripted run where only a browser can see it)
- [x] lint clean, unit tests green
