---
id: T44
title: "Align AC-07 and the documents with the engine start and the wheel"
layer: "domain"
deps: ["T42"]
blocks: []
acs: ["AC-06b", "AC-07", "AC-07b", "AC-16", "AC-16b", "AC-24"]
files_hint: ["docs/features/control-panel/spec.md", "docs/features/control-panel/sad.md", "docs/features/control-panel/ux-flows.md", "docs/features/control-panel/adr/", "docs/onboard-computer.md", "docs/engine-and-braking.md", "docs/game-design.md", "src/core/drive.ts", "src/core/drive.test.ts"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T44 — Align AC-07 and the documents with the engine start and the wheel

From the review of 2026-12-20 (second): `_review/review-2026-12-20-2.md`.

## Definition of Done

- [x] AC-07 reworded; the engine start and the steering wording agree across spec, SAD, ADR-0001, onboard-computer, engine-and-braking and game-design
- [x] SAD §6 and its AC table and ux-flows list AC-06b, AC-07b, AC-16b and AC-24
- [x] comments in drive.ts and drive.test.ts no longer say «smoothed wheel»
