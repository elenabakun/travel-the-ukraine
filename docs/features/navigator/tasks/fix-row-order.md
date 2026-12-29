---
id: T16
title: "Order the «Попереду» rows by raw distance, then round (F6)"
layer: "domain"
deps: ["T2"]
blocks: []
acs: ["AC-08"]
files_hint: ["src/core/navigator.ts", "src/core/navigator.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T16 — Order the «Попереду» rows by raw distance, then round (F6)

## Why

A finding of the review `_review/review-2026-12-29.md` (see the F-number in the title); the finding text there is the source.

## Acceptance criteria

- AC-08 — `spec.md §5`, full text: [spec.md](../spec.md)

## Definition of Done

- [ ] two things at 110 m and 140 m ahead keep their true order although both show 100 m; a tie test exists
- [ ] unit tests, lint and typecheck green
