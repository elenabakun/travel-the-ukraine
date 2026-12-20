---
id: T38
title: "Cover the new pause screen in the scripted run and align the documents"
layer: "tests"
deps: ["T37"]
blocks: []
acs: ["AC-21", "AC-22", "AC-24"]
files_hint: ["scripts/e2e-start.mjs", "docs/features/control-panel/screens.md", "docs/features/control-panel/test-plan.md", "docs/features/control-panel/sad.md"]
owner: "Product owner"
estimate: "M"
status: "done"
step: "COMMIT"
---

# T38 — Cover the new pause screen in the scripted run and align the documents

Change from the owner's first play (2026-12-20): the pause screen is the start screen, with «ПОЇХАЛИ ДАЛІ!» and a smaller «Почати знову» (back to the start screen). Spec AC-21, AC-22 and the new AC-24.

## Definition of Done

- [x] the scripted run presses the new buttons by touch, mouse and keys and checks restart; screens, flows, test plan, SAD and architecture map describe the new pause screen
- [x] a test first (unit for pure rules, scripted run where only a browser can see it)
- [x] lint clean, unit tests green
