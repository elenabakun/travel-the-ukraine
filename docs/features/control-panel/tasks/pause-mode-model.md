---
id: T36
title: "Add the pause mode to the start-screen model: resume and restart buttons"
layer: "domain"
deps: ["T35"]
blocks: []
acs: ["AC-21", "AC-22", "AC-24"]
files_hint: ["src/game/onboard/model/start-screen.ts", "src/game/onboard/model/start-layout.ts", "src/game/onboard/model/window-phase.ts", "src/content/i18n/"]
owner: "Product owner"
estimate: "M"
status: "done"
step: "COMMIT"
---

# T36 — Add the pause mode to the start-screen model: resume and restart buttons

Change from the owner's first play (2026-12-20): the pause screen is the start screen, with «ПОЇХАЛИ ДАЛІ!» and a smaller «Почати знову» (back to the start screen). Spec AC-21, AC-22 and the new AC-24.

## Definition of Done

- [x] the start-screen model has a pause mode shown while the window is expanding, paused or resuming, with the main button resuming, a smaller restart button returning to the start screen, and the layout for both; unit tests
- [x] a test first (unit for pure rules, scripted run where only a browser can see it)
- [x] lint clean, unit tests green
