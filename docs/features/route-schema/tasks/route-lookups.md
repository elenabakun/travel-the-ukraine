---
id: T6
title: "Add the lookups by distance: stretch, damage level, landscape per side, settlement"
layer: "domain"
deps: ["T1"]
blocks: ["T9"]
acs: ["AC-23"]
files_hint: ["src/core/route/route-lookup.ts", "src/core/route/route-lookup.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T6 — Add the lookups by distance: stretch, damage level, landscape per side, settlement

## Place in the sequence

- **Blocked by:** T1 — Define the route types, the value lists and the named constants · **Blocks:** T9 — Write the first complete route file and check every committed route · **Wave:** 2 (after its deps).
- **Lane:** own lane.

## Why (user story)

> **As a** Route author
> **I want** every place in the route to be a distance in metres along the road from the start
> **So that** the map, the first scene and the later layout of objects put the same thing at the same place
>
> — `spec.md §4, US-11, verbatim` · full text: [spec.md](../spec.md)

This task gives the map, the first scene and the later object layout one set of answers per distance, so the same thing cannot land at two places.

## Inlined context

> **Chosen:** Option 1. It is the only option where every consumer gets the same distances by construction. The parse step does all the arithmetic once: it adds the stretch lengths into start and end distances, merges the settlements into both sides' landscape zones in order, and checks coverage and order. The lookups (`stretchAt`, `damageLevelAt`, `landscapeAt(side)`, `settlementAt`) use the half-open ranges of SAD §8. `route-summary.ts` keeps its exported shape and derives it from the route, so `Boot.ts`, `start-screen.ts` and `best-time.ts` change only at the import.
>
> — `adr/0002, Decision outcome «Chosen», verbatim` · full text: [0002-parse-each-route-file-once-into-one-normalised-route-in-core.md](../adr/0002-parse-each-route-file-once-into-one-normalised-route-in-core.md)

> ├── route-lookup.ts   stretchAt, damageLevelAt, landscapeAt(side), settlementAt: one answer per distance
>
> — `sad.md §5, route-lookup.ts line, verbatim` · full text: [sad.md](../sad.md)

> | Distances | whole metres along the road from the start (the lane count is also a whole number); ranges are half-open `[from, to)`; the last range ends at the route length | here (§4 choice 4) |
>
> — `sad.md §8, «Distances», verbatim` · full text: [sad.md](../sad.md)

> 4. **Whole metres, half-open ranges** — stretch lengths and every zone and settlement bound are whole metres; a range runs from its start up to but not including its end, so a range that starts where the one before ends joins it (spec AC-07). Bend radius and height change are any number above zero. This is inline, not an ADR: it lives in one parser (§1 override).
>
> — `sad.md §4, choice 4, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface. Functions this task adds (pure, take a `Route` and a distance in metres): `stretchAt`, `damageLevelAt`, `landscapeAt(side)`, `settlementAt` — one answer per distance, half-open ranges.

## Acceptance criteria

### AC-23 — cross-context

> **Given** a route file with a settlement, a damage-level zone and a landscape zone that start at the same distance
> **When** the map and the first scene are drawn from the file
> **Then** both put the start of the settlement, of the damage-level zone and of the landscape zone at the same distance along the road, and the layout of objects that follows uses the same distances without any conversion
>
> — `spec.md §5, AC-23, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Implement the four lookups over a parsed `Route`, half-open `[from, to)`; the last zone answers up to but not including the route length — `src/core/route/route-lookup.ts`
- [ ] Define the answer for a distance outside `[0, length)` (no zone) and document it — `src/core/route/route-lookup.ts`
- [ ] Tests on a hand-built `Route` (no parser needed): a settlement, a damage-level zone and a landscape zone starting at the same distance all start at that distance — `src/core/route/route-lookup.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Distance exactly at a boundary | Belongs to the zone that starts there, not the one that ends there |
| Distance equal to the route length, or negative | No zone — never a wrong zone |
| A distance inside a settlement | `landscapeAt` returns `village` on both sides, `settlementAt` returns that settlement |

## Definition of Done

- [ ] Test for AC-23 passes with no unit conversion between zone kinds
- [ ] Boundary and out-of-range cases tested
- [ ] `npm run lint` and `npm test` clean
