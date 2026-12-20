---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "M"
ticket: "roadmap step 15"
---

# 0005 — Draw every mark from its own stream of the seed and its slot

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Tech Lead and the Product owner, in the design walk

## Context

Patches, edge breaks and marking dashes are not written one by one: the surface file gives a seed and a density by damage level, and the marks are made from them. The author may also write single marks by hand. The spec requires the same picture on every load (AC-16) and that a hand-written mark changes no other mark (AC-10).

## Decision drivers

- Spec AC-16: every mark at the same distance with the same look on every load; a changed seed moves marks without changing their densities.
- Spec AC-10: a hand-written mark is added on top and never moves a seeded mark; a changed density for one level changes only that level's marks.
- Spec §6: 0 differences in the marks between 2 loads of the same files, tested by comparing two loads.

## Considered options

1. **One stream per mark kind, side and 2 m segment, built at load** — for each segment of distance, kind and side, a hash of the seed and those three decides whether a mark lies there (the chance follows the damage level's spacing at that distance) and gives its place and look; the slot depends on distance only, so a density change touches only the zones of that level; marks are indexed by segment.
2. **Bake the marks at build time** — a script writes the marks of each route into a committed generated file; no runtime generation, but a second file per route to keep in step, a larger diff on every density edit, and the 20 KB limit applies to a file the author does not write.

(One shared running random sequence along the route was ruled out by spec AC-10: any change would shift every later mark.)

## Decision outcome

**Chosen:** Option 1. It keeps a mark where it was when something else changes and needs no generated file. The mark builder is a pure function `buildMarks(route, surface)` in `src/core/surface/`; the hash function is a named, tested constant set.

## Consequences

**Positive**
- Edits of the surface file move only what they name.
- Two loads are identical by construction, and a test compares them.

**Negative**
- Changing the hash or the slot rule changes the look of every route once; this is a one-time review item, not a route-version change.

**Neutral**
- The first route needs about 1,500 patches over 3–5 km at the densest level, a small array.

## Links

- Spec: [[../spec.md]] (AC-10, AC-16, §6)
- SAD: [[../sad.md]] §4, §5
- Related ADR: [[0004-write-the-surface-file-as-strict-json-in-its-own-folder]]
