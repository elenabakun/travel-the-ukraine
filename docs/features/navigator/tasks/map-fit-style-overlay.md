---
id: T5
title: "Add the map models: frame fit with insets, the three view modes and the overlay redraw rule"
layer: "domain"
deps: ["T1"]
blocks: ["T6", "T9"]
acs: ["AC-01", "AC-01b", "AC-02", "AC-04"]
files_hint: ["src/game/map/model/map-fit.ts", "src/game/map/model/map-style.ts", "src/game/map/model/driven-overlay.ts", "src/game/map/model/*.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T5 — Add the map models: frame fit with insets, the three view modes and the overlay redraw rule

## Place in the sequence

- **Blocked by:** T1 — Add the polyline geometry: rotate, bounds, Ramer–Douglas–Peucker, cumulative lengths, point at a fraction · **Blocks:** T6 — Add the label places and the field-patch shapes as Phaser-free models, T9 — Draw the fixed layers of RouteMapView: base line, zone colours, village dots and field patches, baked once · **Wave:** 2 (starts when its dependencies are done).
- **Lane:** shares `src/game/map/model/*.test.ts` with T6 — serialized.

## Why (user story)

> **As a** Player
> **I want** a map of the route with my position and the part I have driven
> **So that** I know how far I have come and what the road does next
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task delivers the Phaser-free decisions behind every map view: how the path is scaled into a frame, which features each of the three modes draws and how thick, and when the moving overlay needs redrawing.

## Inlined context

> The committed approach is a simplified top-down route map. The stretches are chained one after another into a path that shows only left and right bends and no climbs, each bent stretch turning the path to its side by the angle of its length divided by its radius (in radians) and a straight stretch not turning it; the path is turned so that the straight line from the start A to the finish B is horizontal with A on the left (not turned if A and B lie at the same place) and simplified so that small wiggles disappear, both once per route and in the path's own coordinates; each frame (the compact map, the large map, the route card) then only moves the finished path and scales it by one factor in both directions, so proportions are kept, to fit inside the frame. The three maps therefore always have the same shape. A place at distance d along a route of length L is drawn at the point of the simplified path that lies at the fraction d/L of the path's own length; the player's dot, the end of the driven part, every zone boundary and the start and end of every village all use this one rule. The road ahead of the player is coloured by the damage level of its zone: good green, average yellow, terrible red. The same map, without the player, is drawn on the start screen's route card.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   ├── model/map-fit.ts           new  one scale for both directions, offset, insets for stroke, marker, labels
>     │   ├── model/map-style.ts         new  the three modes: widths, features on or off, colours from the palette
>     │   ├── model/driven-overlay.ts    new  when the overlay must be redrawn (the driven end moved by 1 px or more)
>
> — `sad.md §5, Internal decomposition, model/map-fit.ts / model/map-style.ts / model/driven-overlay.ts, verbatim` · full text: [sad.md](../sad.md)

> 6. **One map view class with three modes** — `RouteMapView` takes a frame and a mode (compact, large, card) that switches the features on (labels, field patches, marker kind, stroke width) and nothing else, so the three maps cannot drift. Local to `src/game/map/`, so no ADR.
>
> — `sad.md §4, strategic choice 6, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. The fixed layers hold nearly all the path points (the base line, three zone colours, patches), and these are the ones Phaser would decompose again on every render; baking pays that cost once.
>
> — `adr/0003-*.md, Decision outcome, ADR-0003 «0003 — Bake the fixed map layers and redraw only the moving part», abridged` · full text: [adr/](../adr/)

> **Decided by the Product owner in the design walk:** the average zone and the driven part are both accent yellow and are told apart by width, as in `prototypes/onboard/bk.js` (driven part at the full width of the base line, zone colours at 0.75 of it), which closes spec §8 question 3.
>
> — `sad.md §4, Decided by the Product owner, verbatim` · full text: [sad.md](../sad.md)

> | Colours | good `#45af56`, average accent `#ffd82b`, terrible `#ed0008`, base line marking colour; only palette colours | onboard-computer §6.2; palette README |
>
> — `sad.md §8, Crosscutting, Colours, verbatim` · full text: [sad.md](../sad.md)

> | Fit | 100% of the route's path (the centre line widened by half the stroke width, the player's marker at any place on it, and the labels А and Б at their drawn size) lies inside the frame of the compact map and of the large map at 1600×900 and 1688×780, and in the route card of the start screen | automated test of the path's bounds |
>
> — `spec.md §6, NFR, Fit, verbatim` · full text: [spec.md](../spec.md)

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** a run is going on on a route whose stretches bend to the left and to the right
> **When** the Player looks at the compact map
> **Then** the Player sees the whole route from start to finish as a base line in the marking colour, always drawn complete, that turns left and right where the road turns, the road from the start A to the finish B running from the left of the map to its right, fully inside the frame (the line with its stroke, the player's marker at any place on it, and the labels А and Б), with no climbs shown
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-01b (US-01) — happy path

> **Given** a run is going on on a route that has villages
> **When** the Player looks at the compact map
> **Then** besides the lines of AC-01, AC-02 and AC-04 the Player sees the villages as red dots with their names, the labels А and Б («A» and «B» in English) at the start and the finish, and the player's marker, which is the `map-car` picture; the compact map shows no field patches, no rows of «Попереду» («Ahead») and no legend
>
> — `spec.md §5, AC-01b, verbatim` · full text: [spec.md](../spec.md)

### AC-02 (US-01) — happy path

> **Given** a run is going on
> **When** the car drives along the route
> **Then** the part of the line already driven is drawn in accent yellow, the player's marker (the `map-car` picture on the compact map, a dot on the large map) is on the line at the distance driven so far, and both advance as the car advances
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-04 (US-02) — happy path

> **Given** a route with a good, an average and a terrible damage-level zone ahead of the player
> **When** the Player looks at the map
> **Then** the part ahead in the good zone is green, in the average zone yellow and in the terrible zone red, each drawn thinner than and over the marking-colour base line of AC-01, while the part already driven stays accent yellow
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `map-fit.ts`: from the path's bounds, a frame and insets (half the stroke, the marker radius, the label sizes of А and Б) return one scale for both directions and the offset; the whole path with its insets lies inside the frame — `src/game/map/model/map-fit.ts`
- [ ] `map-style.ts`: the three modes `compact | large | card` switching features (labels, field patches, marker kind `map-car` picture vs dot, stroke width) and nothing else; zone colours `#45af56`, `#ffd82b`, `#ed0008` from the palette, zone width 0.75 of the base line, driven part full width; take widths from `prototypes/onboard/bk.js` `routeMap` (the reference of the look) — `src/game/map/model/map-style.ts`
- [ ] `driven-overlay.ts`: `needsRedraw(prevEnd, nextEnd)` is true only when the driven end moved 1 px or more — `src/game/map/model/driven-overlay.ts`
- [ ] Tests: fit at 1600×900 and 1688×780 for the frames of the three modes with marker at fractions 0, 0.5, 1; a mode table test (compact: no patches; card: no marker, no driven part; large: dot); the 1 px rule — `src/game/map/model/*.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| a very long or very folded path | scaled to fit as it is; the one factor keeps proportions |
| path with zero width or zero height (a straight line) | scale is taken from the non-zero side; no division by zero |
| driven end moved by less than 1 px | no redraw |
| marker at fraction 0 or 1 | still inside the frame |

## Definition of Done

- [ ] model tests pass: fit inside 1600×900 and 1688×780 for all three modes, mode table, 1 px rule
- [ ] no file under `src/game/map/model/` imports `phaser` (ESLint-enforced)
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean
