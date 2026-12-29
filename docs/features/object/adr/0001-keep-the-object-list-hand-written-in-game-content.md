---
status: Accepted
owner: "Tech Lead"
reviewers: []
updated_at: "2026-12-29"
feature_size: "M"
ticket: ""
---

# 0001 — Keep the object list hand-written in the game content

- **Status:** Accepted
- **Date:** 2026-12-29
- **Deciders:** Product owner and Tech Lead (one person), with Claude

## Context

Size, ground point and lying-flat mark of the 34 pictures sit in the private art repository and are copied into `public/assets/sprites.json`. Names, solidity and damage rating exist nowhere. The spec asks for one list, and every later object feature reads it.

## Decision drivers

- One definition of every object kind (spec §2).
- CI builds only from committed files and cannot read the private repository (SAD §2).
- The Art author is told about mistakes before the game is published (spec US-04).

## Considered options

1. **Hand-written `src/content/objects/objects.json`** — holds every fact the Art author states; the art step reads sizes from it.
2. **The private art manifest** — holds the list; `npm run art` generates the public file from it.

## Decision outcome

**Chosen:** Option 1. Every fact is in one committed file that CI checks, and changing a damage rating needs neither the private repository nor an art run.

## Consequences

**Positive**
- One place to edit and to review.
- The list is checked in CI in the same way as routes.

**Negative**
- The sizes must be moved once out of the private manifest.
- A change of size needs an art run to resize the picture; a test compares the two so that a forgotten run fails CI.

**Neutral**
- `public/assets/sprites.json` loses its `sprites` array; no game code reads it.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §4
- Related ADR: [[0002-store-outlines-as-pixel-runs-generated-from-the-shipped-pictures]]
