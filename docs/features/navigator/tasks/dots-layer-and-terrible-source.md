---
id: T20
title: "Draw village dots above the driven line; the large view reads map.terrible (F3, F11)"
layer: "ui"
deps: ["T10", "T13"]
blocks: []
acs: ["AC-01b", "AC-08"]
files_hint: ["src/game/map/RouteMapView.ts", "src/game/map/LargeNavigatorView.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T20 — Draw village dots above the driven line; the large view reads map.terrible (F3, F11)

## Why

A finding of the review `_review/review-2026-12-29.md` (see the F-number in the title); the finding text there is the source.

## Acceptance criteria

- AC-01b — `spec.md §5`, full text: [spec.md](../spec.md)
- AC-08 — `spec.md §5`, full text: [spec.md](../spec.md)

## Definition of Done

- [ ] a passed village dot is not cut by the yellow driven line; LargeNavigatorView has no second computation of the terrible stretches
- [ ] unit tests, lint and typecheck green
