---
id: T43
title: "Cover the engine start and silence in the scripted browser run"
layer: "tests"
deps: ["T42"]
blocks: []
acs: ["AC-16", "AC-16b", "AC-18", "AC-22"]
files_hint: ["src/game/scenes/Race.ts", "src/game/audio/CarMixer.ts", "scripts/e2e-start.mjs"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T43 — Cover the engine start and silence in the scripted browser run

From the review of 2026-12-20 (second): `_review/review-2026-12-20-2.md`.

## Definition of Done

- [x] the probe adds two read-only fields and changes nothing in the game
- [x] the scripted run checks the five engine cases in a real browser
- [x] the unit tests, lint and the whole scripted run stay green
