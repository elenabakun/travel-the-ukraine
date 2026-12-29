---
id: T18
title: "Fix the two misnamed route-map tests (F8)"
layer: "tests"
deps: ["T3"]
blocks: []
acs: ["AC-05", "AC-09"]
files_hint: ["src/core/route-map.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T18 — Fix the two misnamed route-map tests (F8)

## Why

A finding of the review `_review/review-2026-12-29.md` (see the F-number in the title); the finding text there is the source.

## Acceptance criteria

- AC-05 — `spec.md §5`, full text: [spec.md](../spec.md)
- AC-09 — `spec.md §5`, full text: [spec.md](../spec.md)

## Definition of Done

- [ ] the AC-09 test uses a route with start and finish villages only; the AC-05 test name says what it checks
- [ ] unit tests, lint and typecheck green
