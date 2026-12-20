---
id: T27
title: "Remove the leftovers and align the architecture map"
layer: "domain"
deps: ["T24"]
blocks: []
acs: ["AC-03", "AC-09"]
files_hint: ["src/game/onboard/model/start-screen.ts", "src/game/input/model/resolve-controls.ts", "src/game/onboard/model/pause-window.ts", "docs/architecture-map.md"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T27 — Remove the leftovers and align the architecture map

Follow-up task from `_review/review-2026-12-19.md` (review finding 16). The acceptance criteria are those of `spec.md §5` named in `acs`; the findings give file and line.

## Definition of Done

- [ ] no dangling comment, no unused held / onPaused / 'p' key; architecture-map.md says what Race registers
- [ ] a test first (unit for pure rules, scripted run where only a browser can see it)
- [ ] lint clean, unit tests green
