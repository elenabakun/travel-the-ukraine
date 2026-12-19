---
id: T20
title: "Scale the interior sprites to the layout places and fill the desktop band"
layer: "ui"
deps: ["T19"]
blocks: []
acs: ["AC-01", "AC-03", "AC-10"]
files_hint: ["src/game/interior/InteriorView.ts", "src/game/interior/model/interior-layout.ts", "src/game/interior/model/interior-layout.test.ts"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T20 — Scale the interior sprites to the layout places and fill the desktop band

Follow-up task from `_review/review-2026-12-19.md` (review finding 1 (HIGH) and 13). The acceptance criteria are those of `spec.md §5` named in `acs`; the findings give file and line.

## Definition of Done

- [ ] phone frames, pads and pedals are drawn at the layout size; the desktop dashboard reaches y 900; a pure test pins the display sizes
- [ ] a test first (unit for pure rules, scripted run where only a browser can see it)
- [ ] lint clean, unit tests green
