---
id: T42
title: "Make the wheel turn faster the longer the steering is held"
layer: "domain"
deps: ["T35"]
blocks: []
acs: ["AC-07", "AC-07b", "AC-08", "AC-14"]
files_hint: ["src/core/drive.ts", "src/game/interior/model/readouts.ts", "docs/engine-and-braking.md"]
owner: "Product owner"
estimate: "M"
status: "done"
step: "COMMIT"
---

# T42 — Make the wheel turn faster the longer the steering is held

The wheel turns up to 1.25 turns each side; the rate grows with the hold, falls with the speed, and the wheel returns to the centre at a fixed rate. The curvature stays within −1…+1. Rules: `docs/engine-and-braking.md` §4.

## Definition of Done

- [x] unit tests for the constants and the rules (tap, hold, lock, speed, return, counter-steer, reset of the hold)
- [x] the painted wheel turns by the same angle; the scripted run checks the lock and the return
- [x] the spec, test plan, SAD, ADR-0001, `interior-ui.md` §5.4 and the glossary agree
