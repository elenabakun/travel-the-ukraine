---
id: T1
title: "Add the polyline geometry: rotate, bounds, Ramer–Douglas–Peucker, cumulative lengths, point at a fraction"
layer: "domain"
deps: []
blocks: ["T3", "T5"]
acs: ["AC-03"]
files_hint: ["src/core/polyline.ts", "src/core/polyline.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T1 — Add the polyline geometry: rotate, bounds, Ramer–Douglas–Peucker, cumulative lengths, point at a fraction

## Place in the sequence

- **Blocked by:** none · **Blocks:** T3 — Add buildRouteMap: chain the stretches into the simplified path with zone, village and field fractions, T5 — Add the map models: frame fit with insets, the three view modes and the overlay redraw rule · **Wave:** 1 (no dependencies, can start at once).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** a map of the route with my position and the part I have driven
> **So that** I know how far I have come and what the road does next
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task delivers the pure geometry the map is built from: a deterministic polyline that can be turned, simplified and read at a fraction of its own length, so the same route always gives the same shape.

## Inlined context

> The committed approach is a simplified top-down route map. The stretches are chained one after another into a path that shows only left and right bends and no climbs, each bent stretch turning the path to its side by the angle of its length divided by its radius (in radians) and a straight stretch not turning it; the path is turned so that the straight line from the start A to the finish B is horizontal with A on the left (not turned if A and B lie at the same place) and simplified so that small wiggles disappear, both once per route and in the path's own coordinates; each frame (the compact map, the large map, the route card) then only moves the finished path and scales it by one factor in both directions, so proportions are kept, to fit inside the frame. The three maps therefore always have the same shape. A place at distance d along a route of length L is drawn at the point of the simplified path that lies at the fraction d/L of the path's own length; the player's dot, the end of the driven part, every zone boundary and the start and end of every village all use this one rule. The road ahead of the player is coloured by the damage level of its zone: good green, average yellow, terrible red. The same map, without the player, is drawn on the start screen's route card.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> │   ├── polyline.ts             new      rotate, bounds, Ramer–Douglas–Peucker, cumulative lengths, pointAtFraction, slice
>
> — `sad.md §5, Internal decomposition, polyline.ts, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. Its one parameter is a distance, which is what the spec's default («wiggles shorter than 2% of the longer side») measures, so the default maps onto it without a new definition, and it never moves the end points. The order is fixed so that the result is repeatable: chain the stretches (an arc is sampled every `ARC_SAMPLE_ANGLE`), turn the path so that A to B is horizontal (not turned if A and B lie at the same place), take the bounding box of the turned path, simplify with the tolerance `SIMPLIFY_SHARE` (0.02) times the longer side of that box.
>
> — `adr/0002-*.md, Decision outcome, ADR-0002 «0002 — Simplify the path with Ramer–Douglas–Peucker at two percent of its box», abridged` · full text: [adr/](../adr/)

> | Distances | metres along the route from the start; a place at distance `d` on a route of length `L` is drawn at the fraction `d / L` of the simplified path's own length — the player, the end of the driven part, every zone boundary and the start and end of every village use this one rule | spec §1; here |
>
> — `sad.md §8, Crosscutting, Distances, verbatim` · full text: [sad.md](../sad.md)

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 (US-01) — domain invariant

> **Given** two routes whose road stretches have the same lengths and bends but different climbs and drops, or the same route loaded twice
> **When** their maps are drawn
> **Then** the maps have exactly the same shape, because the map never shows climbs and the same route always gives the same map
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Types: `Point {x, y}` and a plain `Polyline` (array of points) — `src/core/polyline.ts`
- [ ] `rotateAtoB(points)`: turn the whole path about the first point so the straight line first→last is horizontal with the first point on the left; return it unchanged when first and last coincide — `src/core/polyline.ts`
- [ ] `bounds(points)`: min/max x and y, and the longer side — `src/core/polyline.ts`
- [ ] `simplify(points, tolerance)`: Ramer–Douglas–Peucker; keep the first and the last point always; keep an inner point only if it lies farther than `tolerance` from the line between the neighbouring kept points; iterative or recursive, but deterministic — `src/core/polyline.ts`
- [ ] `cumulativeLengths(points)` and `totalLength`; `pointAtFraction(points, f)` (clamp f to 0…1, interpolate on the segment); `slice(points, f0, f1)` returning the sub-polyline between two fractions, ends interpolated — `src/core/polyline.ts`
- [ ] Tests next to the code: a wiggle below the tolerance disappears, one above it stays, first and last stay, rotation makes A→B horizontal, `pointAtFraction` at 0, 0.5, 1, `slice` ends, the same input twice gives the identical output — `src/core/polyline.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| first and last point coincide | the path is not rotated; nothing is divided by a zero distance |
| fewer than 3 points | `simplify` returns the points unchanged |
| path of zero total length | `pointAtFraction` returns the one point for every fraction; no NaN |
| fraction below 0 or above 1 | clamped to 0 and 1 |
| an inner point exactly at the tolerance distance | dropped (kept only when farther than the tolerance); documented by a test |

## Definition of Done

- [ ] `polyline.test.ts` passes, including the repeatability case (0 differences between two runs on the same input)
- [ ] `src/core/polyline.ts` imports nothing from `phaser`
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean
