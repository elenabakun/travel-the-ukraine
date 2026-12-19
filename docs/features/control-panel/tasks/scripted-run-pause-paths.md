---
id: T26
title: "Cover the pause paths and the reaction time in the scripted run"
layer: "tests"
deps: ["T22", "T24"]
blocks: []
acs: ["AC-11", "AC-21", "AC-22"]
files_hint: ["scripts/e2e-start.mjs"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T26 — Cover the pause paths and the reaction time in the scripted run

Follow-up task from `_review/review-2026-12-19.md` (review findings 6 and 15). The acceptance criteria are those of `spec.md §5` named in `acs`; the findings give file and line.

## Definition of Done

- [ ] the scripted run passes: compact-screen click, Continue click, Enter, blur alone, touch cancel, and 20 of 20 presses within 100 ms
- [ ] a test first (unit for pure rules, scripted run where only a browser can see it)
- [ ] lint clean, unit tests green
