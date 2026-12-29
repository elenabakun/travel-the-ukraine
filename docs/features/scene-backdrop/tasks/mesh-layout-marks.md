---
id: T12
title: "Add patch, edge break and marking quads to the mesh layout"
layer: "ui"
deps: ["T9", "T11"]
blocks: ["T13"]
acs: ["AC-03", "AC-04"]
files_hint: ["src/game/scene/model/mesh-layout.ts", "src/game/scene/model/mark-quads.ts", "src/game/scene/model/mark-quads.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "todo"
step: ""
---

# T12 — Add patch, edge break and marking quads to the mesh layout

## Place in the sequence

- **Blocked by:** T9 — Build patches, edge breaks and markings from the seed, one stream per kind, side and segment, T11 — Lay out the ground, shoulder and asphalt quads per texture and layer as a Phaser-free model · **Blocks:** T13 — Draw the mesh layout with Phaser in BackdropView · **Wave:** 6 (starts when its dependencies are done).
- **Lane:** shares a path with T11 — serialized.

## Why (user story)

> **As a** Player
> **I want** the asphalt, its patches, markings and edges to be good, worn or broken as the damage level of the place says
> **So that** I can read the state of the road ahead before I reach it
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task puts the damage of each level on the road as flat shapes that follow its bends and hills.

## Inlined context

> 1. **Draw the road and ground as textured Mesh2D slices** — the prototype's accepted algorithm: 2 m segments cut into thin slices near the car, each slice of ground, sand shoulder and asphalt a textured quad, marks as extra quads, haze as a tint, one Mesh2D per texture inside four fixed layers; beyond 260 m a plain far colour. Serves quality goal 3. → [ADR-0001](adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md).
>
> — `sad.md §4, choice 1, verbatim` · full text: [sad.md](../sad.md)

> Road marks are **flat shapes on the road plane**, in road coordinates: metres across from the centre and along the road. Each corner is projected exactly in perspective, and the shape is clipped to its segment.
>
> — `docs/texture-guide.md` §4, verbatim · full text: [texture-guide.md](../../../texture-guide.md)

> | **repair patch** | … | `patch` texture plus its own tint (dark tar `#2b2a28`, greys `#3a3936` `#8a8780` `#46443f`, pale `#a6a39b` `#b0aca2`, brown `#6a5a48`, at 10–55% opacity); a shadow offset to one edge |
> | **edge bite** | … | filled with `sand`, with a dark lip along the broken asphalt edge |
>
> — `docs/texture-guide.md` §4, mark table, abridged · full text: [texture-guide.md](../../../texture-guide.md)

> Because `Mesh2D` tints a whole mesh, patch tints and their opacities need one mesh per tint step or a small swatch texture read by UV; use what `spike-mesh2d.md` chose.
>
> — `spike-mesh2d.md`, to be written by the spike · full text: [spike-mesh2d.md](../spike-mesh2d.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 (US-02) — happy path

> **Given** a route with a good, an average and a terrible damage-level zone and a surface file with the default densities
> **When** the Player looks at a place in each zone
> **Then** the good zone shows a repair patch every 2.5–7 m, markings mostly visible and fairly straight edges with a break every 8–18 m on each side; the average zone shows a patch every 4–10 m, worn markings and ragged edges with a break every 2.5–6 m; the terrible zone shows a patch every 7–18 m, no markings and edges broken away into the sand with a break every 1.2–3 m (the spacings of `docs/scene-rules.md` Part 2, the default densities); and a sand-and-stones strip lies along both edges of the asphalt
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-04 (US-02) — domain invariant

> **Given** any zone of any route
> **When** the surface of the road is drawn
> **Then** a straight, crisp asphalt edge never appears (on a good stretch the edge is only fairly straight, never crisp), no marking is drawn on a terrible stretch, and every patch, edge break and marking takes its look from the damage level of the place where it lies
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Project each mark's corners onto its segment plane and clip to the segment (patches and dashes to the asphalt, bites to the shoulder) — `mark-quads.ts`
- [ ] Patch with shadow and tint, bite with sand and dark lip, dash with its fade; none beyond 260 m or in hidden segments
- [ ] Tests: clipping, order of shadow and patch, no dash on a terrible stretch, a mark follows a bend

## Edge cases

| Case | Behaviour |
|---|---|
| Mark spanning several segments | drawn once per segment, no gap |
| Mark beyond 260 m | not drawn |
| Overlapping patches | later one on top, stable between frames |

## Definition of Done

- [ ] `mark-quads.test.ts` passes
- [ ] The marks layer is above the asphalt layer
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
