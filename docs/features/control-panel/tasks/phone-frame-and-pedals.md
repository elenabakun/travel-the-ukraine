---
id: T31
title: "Scale the phone frame per axis and the pedals uniformly"
layer: "ui"
deps: ["T27"]
blocks: []
acs: ["AC-01", "AC-10"]
files_hint: ["src/game/interior/model/interior-layout.ts", "src/game/interior/InteriorView.ts"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T31 — Scale the phone frame per axis and the pedals uniformly

Follow-up task from `_review/review-2026-12-20.md` (review findings 5 and 6). The acceptance criteria are those of `spec.md §5` named in `acs`; the review gives file and line.

## Definition of Done

- [x] the frame opening equals its place on both axes on the phone and desktop; pedals keep their painted proportions; the comment at interior-layout.ts:75 is correct; tests assert both
- [x] a test first (unit for pure rules, scripted run where only a browser can see it)
- [x] lint clean, unit tests green
