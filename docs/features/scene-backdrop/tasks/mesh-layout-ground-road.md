---
id: T11
title: "Lay out the ground, shoulder and asphalt quads per texture and layer as a Phaser-free model"
layer: "ui"
deps: ["T5", "T8"]
blocks: ["T12"]
acs: ["AC-05", "AC-06", "AC-07", "AC-20"]
files_hint: ["src/game/scene/model/mesh-layout.ts", "src/game/scene/model/mesh-layout.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T11 — Lay out the ground, shoulder and asphalt quads per texture and layer as a Phaser-free model

## Place in the sequence

- **Blocked by:** T5 — Check ground block coverage by depth layer and add the block lookups, T8 — Project the frame near to far and give the road height and the ground line · **Blocks:** T12 — Add patch, edge break and marking quads to the mesh layout · **Wave:** 5 (starts when its dependencies are done).
- **Lane:** shares a path with T12 — serialized.

## Why (user story)

> **As a** Player
> **I want** the ground beside the road to match the landscape zone and, in a field, its crop, near the road and far away
> **So that** the countryside looks right without a single plant being drawn
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task decides which textured or far-colour quad goes where, so the ground follows zones and blocks exactly at their borders.

## Inlined context

> ├── model/mesh-layout.ts which quads go into which texture's Mesh2D and in which layer (Phaser-free, tested)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> - One Mesh2D per texture inside four fixed layers: ground, sand shoulder, asphalt, marks. Hypothesis, checked by the first task (SAD §11 R1): because hidden segments are skipped (ADR-0003), no two drawn quads overlap on the screen except sand under asphalt, so draw order between textures inside a layer does not matter. A segment partly behind a crest is not skipped, and how a far field is cut there is open (spec §8); if quads of different textures overlap, the layers are split by distance.
>
> — `adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md, Decision outcome, verbatim` · full text: [ADR-0001](../adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md)

> - Beyond 260 m a segment is drawn in the plain far colour of its texture (`far_colour` in `public/assets/sprites.json`).
>
> — `adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md, Decision outcome, verbatim` · full text: [ADR-0001](../adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md)

> How is a far field cut by the ground line on a crest, since no source was found for a texture-drawn far field? Default now: cut by the same line as the objects (hypothesis, to be tried in a prototype). — owner: Tech Lead, due: before `/sdd:design scene-backdrop`
>
> — `spec.md §8, open question (default applies), verbatim` · full text: [spec.md](../spec.md)

> 1. the left ground, out to the screen edge;
> 2. the right ground;
> 3. the sand shoulder: the road plus 1.3 m each side;
> 4. the asphalt;
>
> — `docs/texture-guide.md` §3, band order, verbatim · full text: [texture-guide.md](../../../texture-guide.md)

> Haze and crop colour follow `spike-mesh2d.md`: `Mesh2D` tints a whole mesh, so a mesh is per texture **and** colour, and haze is whatever method the spike chose.
>
> — `spike-mesh2d.md`, to be written by the spike · full text: [spike-mesh2d.md](../spike-mesh2d.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-05 (US-03) — happy path

> **Given** a route with a field zone whose ground blocks are a sunflower field, a wheat field and a stubble field, a forest zone, a village and an avenue of trees
> **When** the Player looks at each of them from near the road
> **Then** the ground under the sunflowers is grass, under the wheat is soil, under the stubble is bare ground with stalk ends, under the forest is dark grass in shade, and around the village and under the avenue is grass (the avenue's ground is the default value of an open question in §8), each textured, with no flat plain colour within the texture distance; the ground texture comes from the kind of the block or zone, and the crop only tints it (AC-06)
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-06 (US-03) — cross-context

> **Given** a sunflower field block, a wheat field block and a stubble field block, each seen at any distance from the road
> **When** the Player looks at them
> **Then** each block is drawn as the ground texture of its kind tinted in the colour of its crop (one rule for the whole block, no switch by sideways distance), so beyond the texture distance its far colour is the tinted colour, and it is drawn in the colour of its crop (yellow for sunflowers, straw for stubble, golden for wheat), not as one green or brown band, and the patchwork of blocks reads as a patchwork and never as one endless field of one crop
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 (US-03) — domain invariant

> **Given** a border between two landscape zones or two ground blocks on one side
> **When** the ground is drawn across it
> **Then** the ground changes at exactly the distance of the border and nowhere else, and no seam or line shows across the side except the border itself
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-20 (US-09) — happy path

> **Given** a Player drives a stretch with textured ground and road
> **When** the car moves
> **Then** within the texture distance (260 m by default) every surface is textured with no visible seam, repeat or stair-step near the car, and beyond it each texture shows its plain far colour with no line where the change happens and no flicker
>
> — `spec.md §5, AC-20, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] From the frame, the blocks and the ground look, emit vertices and UVs (tile 4.1 m) per mesh in four fixed layers
- [ ] Cut near segments with the slice plan; skip hidden segments; cut a border inside a segment at its exact distance
- [ ] Blocks by depth layer across the side; zones without blocks use their kind's ground
- [ ] Beyond 260 m use the far colour; add haze (full on asphalt and sand, 55% on far ground)
- [ ] Tests on a fixture route: texture per zone, exact border, no gap between neighbouring quads, far colour switch

## Edge cases

| Case | Behaviour |
|---|---|
| Border inside a 2 m segment | segment split at the border |
| Avenue, rows, village | grass |
| Segment partly behind a crest | drawn; record whether quads of different textures overlap and split layers by distance if so |
| Offset to one side | ground still reaches the screen edge |

## Definition of Done

- [ ] Model tests pass for textures, borders and far colours
- [ ] UVs are continuous across neighbouring slices
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
