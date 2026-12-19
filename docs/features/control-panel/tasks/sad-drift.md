---
id: T32
title: "Align sad.md with the arc limits and the kept pause"
layer: "domain"
deps: ["T28", "T29"]
blocks: []
acs: ["AC-09", "AC-12"]
files_hint: ["docs/features/control-panel/sad.md"]
owner: "Product owner"
estimate: "XS"
status: "done"
step: "COMMIT"
---

# T32 — Align sad.md with the arc limits and the kept pause

Follow-up task from `_review/review-2026-12-20.md` (review finding 7). The acceptance criteria are those of `spec.md §5` named in `acs`; the review gives file and line.

## Definition of Done

- [x] sad.md lines about the colour-limit constants, R5 and flow 10 match the code
- [x] a test first (unit for pure rules, scripted run where only a browser can see it)
- [x] lint clean, unit tests green
