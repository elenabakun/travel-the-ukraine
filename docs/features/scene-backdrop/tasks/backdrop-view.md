---
id: T13
title: "Draw the mesh layout with Phaser in BackdropView"
layer: "ui"
deps: ["T12"]
blocks: ["T14"]
acs: ["AC-01", "AC-05", "AC-20"]
files_hint: ["src/game/scene/BackdropView.ts", "src/game/interior/InteriorView.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T13 — Draw the mesh layout with Phaser in BackdropView

## Place in the sequence

- **Blocked by:** T12 — Add patch, edge break and marking quads to the mesh layout · **Blocks:** T14 — Draw the sky and hills picture with its shift and far tint · **Wave:** 7 (starts when its dependencies are done).
- **Lane:** shares a path with T14 — serialized.

## Why (user story)

> **As a** Player
> **I want** the road in front of me to bend, climb and drop exactly as the route says, with smooth joins between stretches
> **So that** the road looks like a real road and the one I drive is the one the route describes
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task turns the model's quads into the road and ground the Player sees.

## Inlined context

> ├── BackdropView.ts      owns the Mesh2D objects and the sky and hills; each frame takes the computed frame and writes vertices
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> The existing layering stays: pure functions and plain data in `core`, data in `content`, a thin Phaser shell in `game` that reads them. No registry, no classes with hidden state, no new storage. `core` computes everything that has a number in the spec; the shell only turns the numbers into quads and a picture, and never changes game state.
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. It reuses the method the owner has already accepted, keeps the slice plan, the haze and the mark placement in Phaser-free models that Vitest can test, and the ground line that cuts far ground and far objects (ADR-0003) comes from the same near-to-far walk. The shader is kept as the fallback if the first task measures a Mesh2D cost the phone cannot carry.
>
> — `adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md, Decision outcome, verbatim` · full text: [ADR-0001](../adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md)

> | Frame time of the backdrop on a desktop at 1600×900 | median not worse than the reference implementation for the same scene (93 ms for the broken road, 21 ms for the village, from `docs/visual-acceptance.md` §3); the backdrop is expected to be far faster | the screenshot run's timing of the six scenes |
>
> — `spec.md §6, row «Frame time of the backdrop on a desktop at 1600×900», verbatim` · full text: [spec.md](../spec.md)

> `DEPTH = { dark: 0, dashboard: 10, screens: 20, wheel: 30, … }`; `InteriorView` draws a full-canvas `UI.dim` rectangle at depth 0, which today stands where the windscreen view goes.
>
> — `src/game/interior/InteriorView.ts`, abridged · full text: the source file

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** a route whose skeleton has a left bend and a right bend of different sharpness, a stretch that climbs, a stretch that drops and a straight, with two lanes
> **When** the Player looks at the scene at a place in each of these stretches
> **Then** the road bends to the left or to the right as sharply as the stretch says, rises or falls as the stretch says, shows two lanes of the route's lane width, and a bend that starts right in front of the car is seen to start there (the easing window of a join begins at the stretch border, never before it)
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-05 (US-03) — happy path

> **Given** a route with a field zone whose ground blocks are a sunflower field, a wheat field and a stubble field, a forest zone, a village and an avenue of trees
> **When** the Player looks at each of them from near the road
> **Then** the ground under the sunflowers is grass, under the wheat is soil, under the stubble is bare ground with stalk ends, under the forest is dark grass in shade, and around the village and under the avenue is grass (the avenue's ground is the default value of an open question in §8), each textured, with no flat plain colour within the texture distance; the ground texture comes from the kind of the block or zone, and the crop only tints it (AC-06)
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-20 (US-09) — happy path

> **Given** a Player drives a stretch with textured ground and road
> **When** the car moves
> **Then** within the texture distance (260 m by default) every surface is textured with no visible seam, repeat or stair-step near the car, and beyond it each texture shows its plain far colour with no line where the change happens and no flicker
>
> — `spec.md §5, AC-20, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Load the textures and set repeat wrap; create the meshes once, in layer order, below the dashboard
- [ ] `update(frame)` writes vertices in place and hides unused triangles; no allocation of game objects per frame
- [ ] Remove or re-layer the full-canvas dark rectangle so the backdrop shows
- [ ] Expose a drawn-quad count for the probe

## Edge cases

| Case | Behaviour |
|---|---|
| Fewer quads than the previous frame | no stale triangles remain |
| A texture fails to load | console error, as for other assets |
| Phone canvas | the view fills the canvas width and keeps the horizon at mid-screen |

## Definition of Done

- [ ] Textured road and ground appear with no console error on both layouts
- [ ] The view reads the frame and changes no game state
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
