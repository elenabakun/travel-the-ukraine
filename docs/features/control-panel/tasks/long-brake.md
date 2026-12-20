---
id: T35
title: "Make a long brake grow and stop the car when the brake sound ends"
layer: "domain"
deps: ["T34"]
blocks: []
acs: ["AC-06b", "AC-06"]
files_hint: ["src/core/drive.ts", "src/core/brake-rules.ts", "src/core/car-sound.ts", "docs/sound-design.md"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T35 — Make a long brake grow and stop the car when the brake sound ends

Change from the owner's first play (2026-12-20): the braking sound ended at about 40 km/h while the car still moved with the engine running. A short press takes speed off with no sound; holding the key makes the braking grow, the sound starts, and when it ends the car is at a full stop.

## Definition of Done

- [x] holding the brake 0.5 s at 30 km/h or more grows the braking and the speed is 0 exactly 1 s later; shorter or slower presses keep the normal rate
- [x] unit tests first; spec AC-06b, sound design §7, test plan and SAD say so
- [x] lint clean, unit tests green, scripted run green
