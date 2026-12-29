---
id: T19
title: "Share the real frames with the Fit test and give field patches room on the card (F2, F10)"
layer: "domain"
deps: ["T5", "T6", "T12"]
blocks: []
acs: ["AC-01", "AC-12"]
files_hint: ["src/game/map/model/map-fit.ts", "src/game/map/model/map-fit.test.ts", "src/game/map/RouteMapView.ts", "src/game/onboard/CompactScreenView.ts", "src/game/onboard/StartScreenView.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T19 — Share the real frames with the Fit test and give field patches room on the card (F2, F10)

## Why

A finding of the review `_review/review-2026-12-29.md` (see the F-number in the title); the finding text there is the source.

## Acceptance criteria

- AC-01 — `spec.md §5`, full text: [spec.md](../spec.md)
- AC-12 — `spec.md §5`, full text: [spec.md](../spec.md)

## Definition of Done

- [ ] map-fit test uses the shipped compact frame and card frames on the real route, both layouts, both languages, and asserts the start and finish labels are placed inside the frame (the desktop card start name is the one accepted exception, F1); a patch is not clipped at the bottom of the phone card
- [ ] unit tests, lint and typecheck green
