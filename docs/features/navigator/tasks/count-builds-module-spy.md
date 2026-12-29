---
id: T23
title: "Count the map builds with a module-level spy (F14)"
layer: "domain"
deps: []
blocks: []
acs: []
files_hint: ["src/core/route-load.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T23 — Count the map builds with a module-level spy (F14)

## Why

A finding of the review `_review/review-2026-12-29-r2.md` (see the F-number in the title); the finding text there is the source.

## Definition of Done

- [x] a direct buildRouteMap call inside the simulated run fails the Recomputation test
- [x] unit tests, lint and typecheck green
