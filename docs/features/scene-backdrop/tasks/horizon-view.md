---
id: T14
title: "Draw the sky and hills picture with its shift and far tint"
layer: "ui"
deps: ["T10", "T13"]
blocks: ["T15"]
acs: ["AC-08", "AC-09"]
files_hint: ["src/game/scene/BackdropView.ts", "src/game/scene/HorizonView.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T14 — Draw the sky and hills picture with its shift and far tint

## Place in the sequence

- **Blocked by:** T10 — Compute the picture shift from the road ahead and the far tint of each half, T13 — Draw the mesh layout with Phaser in BackdropView · **Blocks:** T15 — Load the surface file with the route and draw the backdrop in the race scene · **Wave:** 8 (starts when its dependencies are done).
- **Lane:** shares a path with T13 — serialized.

## Why (user story)

> **As a** Player
> **I want** the sky and the hills to move with the bends and the climbs and never show an edge or an empty band
> **So that** the horizon makes the road feel real
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

This task shows the horizon moving with the road behind the drawn ground.

## Inlined context

> - The sky and the hills are one picture in two layers, shifted sideways by the bend ahead and up or down by the climb or drop; each half of the horizon takes its far tint from its own side's landscape zone at the draw distance and blends over one named constant whose value is set in the first playtest (spec §8).
>
> — `sad.md §4, inline choice, verbatim` · full text: [sad.md](../sad.md)

> - **Background hills** are drawn with `saturate(0.55) brightness(1.12) contrast(0.8)`, plus a pale gradient towards the horizon.
>
> — `docs/texture-guide.md` §5, verbatim · full text: [texture-guide.md](../../../texture-guide.md)

> `sprites.json` lists `sky2` (drawn over the top half of the screen, unchanged) and `hills` (at the horizon) in `images/background/`.
>
> — `public/assets/sprites.json`, abridged · full text: `public/assets/sprites.json`

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-08 (US-04) — happy path

> **Given** a route with a long bend, a climb and a drop
> **When** the car goes through them
> **Then** the sky and the hills move across the picture against the bend and shift a little with the climb and the drop, and the far colours at the horizon are those of the zone ahead
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-09 (US-04) — domain invariant

> **Given** the sharpest bend of the first route, the last stretch of the route before the finish on a drop, and a border between two landscape zones
> **When** the horizon is drawn there
> **Then** the edge of the painted picture is never seen, no empty band of sky shows between the last ground and the hills, and the far tint changes gradually across the zone border and never in a single frame; past the finish distance the road is not drawn, and the ground and the zone of the last distance continue to the draw distance
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Draw `sky2` and `hills` behind the ground; reproduce the hills filter and the pale gradient without new art — `HorizonView.ts`
- [ ] Apply the model's shift and the two half tints each frame
- [ ] Fill under the hills so no empty band shows above the last ground on a drop

## Edge cases

| Case | Behaviour |
|---|---|
| Drop at the end of the route | no empty band |
| Sharpest bend | no picture edge visible |

## Definition of Done

- [ ] Screenshots at a bend, a climb, a drop and the finish show no edge or band
- [ ] No console error
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
