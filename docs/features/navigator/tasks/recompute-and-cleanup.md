---
id: T17
title: "Make the Recomputation test real, use RouteMap.lengths, remove summariseRoute (F5, F12)"
layer: "domain"
deps: ["T3", "T8"]
blocks: []
acs: ["AC-03", "AC-13"]
files_hint: ["src/core/route-load.test.ts", "src/core/route-map.ts", "src/core/route-summary.ts", "src/core/route-summary.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T17 — Make the Recomputation test real, use RouteMap.lengths, remove summariseRoute (F5, F12)

## Why

A finding of the review `_review/review-2026-12-29.md` (see the F-number in the title); the finding text there is the source.

## Acceptance criteria

- AC-03 — `spec.md §5`, full text: [spec.md](../spec.md)
- AC-13 — `spec.md §5`, full text: [spec.md](../spec.md)

## Definition of Done

- [ ] the per-frame navigator work runs in the simulated run and the build count stays 1; pointAtFraction no longer rebuilds lengths; summariseRoute is gone with its tests moved to loadRoute
- [ ] unit tests, lint and typecheck green
