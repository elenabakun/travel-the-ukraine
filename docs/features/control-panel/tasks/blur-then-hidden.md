---
id: T29
title: "Open the pause window at once when a hidden page follows a blur during a move"
layer: "domain"
deps: ["T27"]
blocks: []
acs: ["AC-09"]
files_hint: ["src/game/onboard/model/window-phase.ts"]
owner: "Product owner"
estimate: "S"
status: "todo"
step: "—"
---

# T29 — Open the pause window at once when a hidden page follows a blur during a move

Follow-up task from `_review/review-2026-12-20.md` (review finding 3). The acceptance criteria are those of `spec.md §5` named in `acs`; the review gives file and line.

## Definition of Done

- [ ] an immediate pause trigger upgrades a pending pause and finishes the move; unit test: blur then hidden during collapsing ends in paused
- [ ] a test first (unit for pure rules, scripted run where only a browser can see it)
- [ ] lint clean, unit tests green
