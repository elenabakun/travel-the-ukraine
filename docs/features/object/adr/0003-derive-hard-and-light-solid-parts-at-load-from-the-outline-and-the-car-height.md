---
status: Accepted
owner: "Tech Lead"
reviewers: []
updated_at: "2026-12-29"
feature_size: "M"
ticket: ""
---

# 0003 — Derive hard and light solid parts at load from the outline and the car height

- **Status:** Accepted
- **Date:** 2026-12-29
- **Deciders:** Product owner and Tech Lead (one person), with Claude

## Context

A single cut of the outline at 1.5 m left the corners of houses almost passable, counted the spreading roots of a tree like its trunk, and fixed the height of one car into the object. The Product owner reviewed pictures of the cuts on 2026-12-29.

## Decision drivers

- The solid part follows what the player sees as solid (spec §2).
- No outline or solid part is written by hand (spec AC-06).
- A later choice of car must be able to reach the branches of trees (Product owner).

## Considered options

1. **One solid part, cut at 1.5 m, the same rule for all.**
2. **Hard and light parts stored by the art step** — one stored result per car height.
3. **Hard and light parts derived at load** from the outline, the group, the lying-flat mark and the car height.

## Decision outcome

**Chosen:** Option 3. An object lying flat in the road keeps its whole outline as its hard part. For a standing object the height is an input: the car's height (1.5 m by default), at least 2.5 m for a building. A tree's trunk is followed upward from the lowest row above 0.8 m: it starts at the widest run there, each side moves outward by at most 1 pixel per row, it is never wider than at its start, and below the start it keeps the same columns. The trunk is hard; the other solid pixels of the tree are light. Every other object is wholly hard. Option 1 fails on houses and roots; option 2 stores a copy for every car height and needs an art run to tune a value.

## Consequences

**Positive**
- Nothing is drawn by hand, and a value is tuned by editing one constant.
- A taller car needs no new object data.

**Negative**
- The trunk rule is a heuristic, checked by eye on the four present trees only; a new tree picture needs the same look.
- A little work at load.

**Neutral**
- How much weaker a light hit is belongs to `collision`.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §4
- Related ADR: [[0002-store-outlines-as-pixel-runs-generated-from-the-shipped-pictures]]
