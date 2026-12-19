---
id: T28
title: "Restore the speed arc: working mask and exact colour bands"
layer: "ui"
deps: ["T27"]
blocks: []
acs: ["AC-12", "AC-05"]
files_hint: ["src/game/interior/Gauges.ts", "src/game/interior/model/gauge-geometry.ts", "scripts/e2e-start.mjs"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T28 — Restore the speed arc: working mask and exact colour bands

Follow-up task from `_review/review-2026-12-20.md` (review finding 1 and 2). The acceptance criteria are those of `spec.md §5` named in `acs`; the review gives file and line.

## Definition of Done

- [x] the lit arc follows the speed in the browser (pixel check in the scripted run); colour bands via arcBands(speed) with GREEN_LIMIT=96 and YELLOW_LIMIT=128 as named constants with unit tests; the gauge-geometry.ts:10 comment is correct
- [x] a test first (unit for pure rules, scripted run where only a browser can see it)
- [x] lint clean, unit tests green
