---
id: T45
title: "Remove the unused wedge helper and the duplicate cancel test"
layer: "domain"
deps: ["T42"]
blocks: []
acs: ["AC-08", "AC-12"]
files_hint: ["src/game/interior/model/gauge-geometry.ts", "src/game/interior/model/gauge-geometry.test.ts", "src/core/drive.test.ts", "scripts/e2e-start.mjs"]
owner: "Product owner"
estimate: "XS"
status: "done"
step: "COMMIT"
---

# T45 — Remove the unused wedge helper and the duplicate cancel test

From the review of 2026-12-20 (second): `_review/review-2026-12-20-2.md`.

## Definition of Done

- [x] no production or test code refers to litWedge
- [x] the unit tests, lint and build stay green
