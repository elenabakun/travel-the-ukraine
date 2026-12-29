---
id: T25
title: "Probe the drawn colours, widths and patches; check a live language switch and the second route's large map (F17)"
layer: "tests"
deps: []
blocks: []
acs: ["AC-04", "AC-08", "AC-11", "AC-12", "AC-13"]
files_hint: ["src/game/map/RouteMapView.ts", "scripts/e2e-start.mjs"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T25 — Probe the drawn colours, widths and patches; check a live language switch and the second route's large map (F17)

## Why

A finding of the review `_review/review-2026-12-29-r2.md` (see the F-number in the title); the finding text there is the source.

## Definition of Done

- [x] probe() reports zone colours, widths and the patch count; the scripted run switches language with the maps on screen and opens ?route=second&navigator=0
- [x] unit tests, lint and typecheck green
