---
id: T41
title: "Make the road word on the route card readable"
layer: "ui"
deps: ["T37"]
blocks: []
acs: ["AC-21"]
files_hint: ["src/game/ui/palette.ts", "src/game/onboard/StartScreenView.ts"]
owner: "Product owner"
estimate: "XS"
status: "done"
step: "COMMIT"
---

# T41 — Make the road word on the route card readable

The road word («road: very bad») was dark red on the dark card (contrast 2.4) in a thin face. It is now bold, larger and drawn in lighter tints with a contrast of at least 4.5.

## Definition of Done

- [x] bold, larger, lighter tints; a unit test of the contrast
- [x] `onboard-computer.md` §6.2 names the colours
