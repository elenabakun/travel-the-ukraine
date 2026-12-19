---
id: T25
title: "Draw the music strip of the compact screen"
layer: "ui"
deps: ["T19"]
blocks: []
acs: ["AC-03"]
files_hint: ["src/game/onboard/CompactScreenView.ts", "src/content/i18n/uk.json", "src/content/i18n/en.json"]
owner: "Product owner"
estimate: "S"
status: "done"
step: "COMMIT"
---

# T25 — Draw the music strip of the compact screen

Follow-up task from `_review/review-2026-12-19.md` (review finding 14). The acceptance criteria are those of `spec.md §5` named in `acs`; the findings give file and line.

## Definition of Done

- [ ] the music strip has a dashed frame, a note icon and the text «місце під магнітолу» in muted text, from i18n in both languages
- [ ] a test first (unit for pure rules, scripted run where only a browser can see it)
- [ ] lint clean, unit tests green
