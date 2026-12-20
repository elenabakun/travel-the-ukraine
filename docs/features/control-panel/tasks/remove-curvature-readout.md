---
id: T34
title: "Remove the temporary curvature readout"
layer: "ui"
deps: ["T33"]
blocks: []
acs: ["AC-14", "AC-08"]
files_hint: ["src/game/interior/", "src/game/scenes/Race.ts", "src/content/i18n/"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T34 — Remove the temporary curvature readout

Change from the owner's first play (2026-12-20): the temporary «поворот (тимчасово)» plate does not work; remove it entirely. The curvature stays in `core` (AC-14), it is just not shown.

## Definition of Done

- [x] no readout is drawn, no string, layout place or test is left for it; the curvature is still computed in core
- [x] spec, screens, flows, SAD and CONTEXT no longer describe it
- [x] lint clean, unit tests green, scripted run green
