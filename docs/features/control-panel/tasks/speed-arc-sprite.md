---
id: T21
title: "Show the painted speed arc behind an angular mask"
layer: "ui"
deps: ["T20"]
blocks: []
acs: ["AC-12"]
files_hint: ["src/game/interior/Gauges.ts", "src/game/interior/InteriorView.ts", "src/game/interior/model/gauge-geometry.ts"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T21 — Show the painted speed arc behind an angular mask

Follow-up task from `_review/review-2026-12-19.md` (review finding 4). The acceptance criteria are those of `spec.md §5` named in `acs`; the findings give file and line.

## Definition of Done

- [ ] gauge-arc-speed is loaded and revealed up to arcAngle(displaySpeed); speedColour is used or removed
- [ ] a test first (unit for pure rules, scripted run where only a browser can see it)
- [ ] lint clean, unit tests green
