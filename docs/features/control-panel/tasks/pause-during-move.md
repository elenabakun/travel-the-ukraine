---
id: T22
title: "Keep a pause trigger that arrives during a window move"
layer: "domain"
deps: ["T19"]
blocks: []
acs: ["AC-09", "AC-21"]
files_hint: ["src/game/onboard/model/window-phase.ts", "src/game/onboard/model/window-phase.test.ts", "src/game/scenes/Race.ts", "docs/features/control-panel/sad.md"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T22 — Keep a pause trigger that arrives during a window move

Follow-up task from `_review/review-2026-12-19.md` (review findings 3 and 12). The acceptance criteria are those of `spec.md §5` named in `acs`; the findings give file and line.

## Definition of Done

- [ ] a blur or hidden page during the shrink or the roll-back pauses the run on entering driving; a hidden page opens the pause window with no animation; held inputs are always cleared
- [ ] a test first (unit for pure rules, scripted run where only a browser can see it)
- [ ] lint clean, unit tests green
