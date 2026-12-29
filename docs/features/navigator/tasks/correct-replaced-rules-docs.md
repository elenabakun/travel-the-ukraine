---
id: T22
title: "Correct the documents that still describe the replaced rules; record the F1 exception (F13, F1)"
layer: "docs"
deps: []
blocks: []
acs: ["AC-05", "AC-12"]
files_hint: ["docs/onboard-computer.md", "docs/features/navigator/sad.md", "docs/features/navigator/adr/0002-simplify-the-path-with-ramer-douglas-peucker-at-two-percent-of-its-box.md", "docs/features/object/spec.md", "docs/features/route-schema-draft/spec.md", "docs/features/navigator/spec.md"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T22 — Correct the documents that still describe the replaced rules; record the F1 exception (F13, F1)

## Why

A finding of the review `_review/review-2026-12-29.md` (see the F-number in the title); the finding text there is the source.

## Acceptance criteria

- AC-05 — `spec.md §5`, full text: [spec.md](../spec.md)
- AC-12 — `spec.md §5`, full text: [spec.md](../spec.md)

## Definition of Done

- [ ] a search finds no А/Б navigator labels, no per-100 m hazard list in the navigator and no per-hazard navigator score as a live question; spec records that the desktop route card may drop the start village's name
- [ ] unit tests, lint and typecheck green
