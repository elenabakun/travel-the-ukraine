---
id: T10
title: "Compute the picture shift from the road ahead and the far tint of each half"
layer: "domain"
deps: ["T7", "T2"]
blocks: ["T14"]
acs: ["AC-08", "AC-09"]
files_hint: ["src/core/scene/horizon.ts", "src/core/scene/horizon.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T10 — Compute the picture shift from the road ahead and the far tint of each half

## Place in the sequence

- **Blocked by:** T7 — Build the eased road profile from the route stretches, T2 — Add the surface types, the one list of crops, ground kinds and mark kinds, and the ground look of each · **Blocks:** T14 — Draw the sky and hills picture with its shift and far tint · **Wave:** 4 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** the sky and the hills to move with the bends and the climbs and never show an edge or an empty band
> **So that** the horizon makes the road feel real
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

This task decides how the sky and the hills move and what colour the horizon takes, without ever exposing an edge.

## Inlined context

> - The sky and the hills are one picture in two layers, shifted sideways by the bend ahead and up or down by the climb or drop; each half of the horizon takes its far tint from its own side's landscape zone at the draw distance and blends over one named constant whose value is set in the first playtest (spec §8).
>
> — `sad.md §4, inline choice, verbatim` · full text: [sad.md](../sad.md)

> └── horizon.ts           shift of the picture from bend and climb ahead; far tint per side at the draw distance, blended by distance
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> How long is the distance over which the far tint of the horizon changes across a zone border (AC-09), and how far may the painted picture be moved before its edge shows? Default now: none set; both are measured in the first playtest; the far colour of each half of the horizon is that of its own side's landscape zone at the draw distance (3.2 km), clamped to the finish (clarify 2026-12-20). — owner: Tech Lead, due: before `/sdd:design scene-backdrop`
>
> — `spec.md §8, open question (default applies), verbatim` · full text: [spec.md](../spec.md)

> The prototype draws `hills` 1.1 × the screen width starting at −5%, so about 5% of the width is spare on each side; its bottom sits near the horizon (`horizon − 0.92 × height + hillShift`).
>
> — `prototypes/scene-renderer/scene.html`, `render()`, abridged · full text: the prototype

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

- [ ] Shift sideways against the bend ahead, up or down with climb or drop, clamped to the picture margin (named constants)
- [ ] Far tint per side from the landscape zone at the draw distance, clamped to the finish, blended over a named length
- [ ] Tests: the first route's sharpest bend stays inside the margin; a zone border changes the tint gradually; past the finish the last zone holds

## Edge cases

| Case | Behaviour |
|---|---|
| Sharpest bend or steepest drop | shift clamped, no edge shown |
| Draw distance past the finish | tint and ground of the last distance |
| Two borders within one blend length | tint stays continuous |

## Definition of Done

- [ ] Tint difference between samples 1 m apart is bounded across every border
- [ ] Shift never exceeds the margin for any distance of the first route
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
