---
id: T21
title: "Make the scripted run and the component-level checks real (F4, F7, F9)"
layer: "tests"
deps: ["T19", "T20"]
blocks: []
acs: ["AC-05", "AC-10", "AC-13"]
files_hint: ["scripts/e2e-start.mjs", "scripts/shots.mjs", "src/game/scenes/Race.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T21 — Make the scripted run and the component-level checks real (F4, F7, F9)

## Why

A finding of the review `_review/review-2026-12-29.md` (see the F-number in the title); the finding text there is the source.

## Acceptance criteria

- AC-05 — `spec.md §5`, full text: [spec.md](../spec.md)
- AC-10 — `spec.md §5`, full text: [spec.md](../spec.md)
- AC-13 — `spec.md §5`, full text: [spec.md](../spec.md)

## Definition of Done

- [ ] the AC-10 probe reports whether a large navigator is visible; a second-route seed shows its own shape and warning; probe checks cover visible label ids, draw order and row texts
- [ ] unit tests, lint and typecheck green
