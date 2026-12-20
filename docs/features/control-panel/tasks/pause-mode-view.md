---
id: T37
title: "Show the pause window with the start screen view and remove the one-button window"
layer: "ui"
deps: ["T36"]
blocks: []
acs: ["AC-21", "AC-22", "AC-24"]
files_hint: ["src/game/onboard/StartScreenView.ts", "src/game/onboard/OnBoardComputer.ts", "src/game/scenes/Race.ts", "src/game/onboard/PauseWindowView.ts"]
owner: "Product owner"
estimate: "M"
status: "done"
step: "COMMIT"
---

# T37 — Show the pause window with the start screen view and remove the one-button window

Change from the owner's first play (2026-12-20): the pause screen is the start screen, with «ПОЇХАЛИ ДАЛІ!» and a smaller «Почати знову» (back to the start screen). Spec AC-21, AC-22 and the new AC-24.

## Definition of Done

- [x] the start screen view draws the pause mode and its expand and roll-back; the race scene wires resume and restart; the old pause window view and its button model are removed; unit tests green
- [x] a test first (unit for pure rules, scripted run where only a browser can see it)
- [x] lint clean, unit tests green
