---
id: T33
title: "Speed up the gas: about 5 s to 100 km/h"
layer: "domain"
deps: ["T32"]
blocks: []
acs: ["AC-05"]
files_hint: ["src/core/drive.ts", "src/core/drive.test.ts"]
owner: "Product owner"
estimate: "XS"
status: "done"
step: "COMMIT"
---

# T33 — Speed up the gas: about 5 s to 100 km/h

Change from the owner's first play (2026-12-20): the car accelerated too slowly («за секунди»). Spec §8 left the number to the owner.

## Definition of Done

- [x] GAS_RATE is 100/5 with a unit test; SAD R4 and spec §8 say so
- [x] lint clean, unit tests green
