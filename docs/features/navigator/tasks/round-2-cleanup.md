---
id: T24
title: "Drop the label kind and the frame alias; correct the А/Б, hazards and empty-panel wording (F18–F21)"
layer: "docs"
deps: []
blocks: []
acs: ["AC-01b", "AC-05", "AC-12"]
files_hint: ["docs/interior-ui.md"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T24 — Drop the label kind and the frame alias; correct the А/Б, hazards and empty-panel wording (F18–F21)

## Why

A finding of the review `_review/review-2026-12-29-r2.md` (see the F-number in the title); the finding text there is the source.

## Definition of Done

- [x] no А/Б end labels in interior-ui.md, no hazards in onboard-computer.md, no stale comments, no one-value kind field
- [x] unit tests, lint and typecheck green
