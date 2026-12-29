---
id: T3
title: "Add the scene constants, the density defaults, the haze function and the slice plan"
layer: "domain"
deps: ["T1"]
blocks: ["T4", "T7"]
acs: ["AC-03", "AC-20"]
files_hint: ["src/core/scene/scene-constants.ts", "src/core/scene/haze.ts", "src/core/scene/slice-plan.ts", "src/core/surface/density-defaults.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "M"
status: "todo"
step: ""
---

# T3 — Add the scene constants, the density defaults, the haze function and the slice plan

## Place in the sequence

- **Blocked by:** T1 — Measure Mesh2D: tile repeat, haze, per-mesh tint, frame cost and the no-WebGL case · **Blocks:** T4 — Parse a surface file: seed, densities and hand-written marks, rejecting every bad value by name, T7 — Build the eased road profile from the route stretches · **Wave:** 2 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** far ground to be drawn without flicker, seams or empty bands
> **So that** the view stays calm and as good as the reference scenes
>
> — `spec.md §4, US-09, verbatim` · full text: [spec.md](../spec.md)

This task turns every default number of the look into a named, tested constant that the profile, the marks and the drawing all read.

## Inlined context

> | Default values | each default value is a named constant with a unit test: the texture distance 260 m, the draw distance 3.2 km, the segment length 2 m, the easing length 60 m for a bend and a half-cosine for a height, the tile of 256 px covering about 4.1 m, the sand-and-stones strip 1.3 m, the lane width 3.5 m (from `route-schema`), the density tables of `docs/scene-rules.md` Part 2, the ground texture of each zone | automated test of each constant |
>
> — `spec.md §6, row «Default values», verbatim` · full text: [spec.md](../spec.md)

> ├── scene-constants.ts   every default value of spec §6 and scene-rules: SEGMENT_LENGTH 2 m, EASE_BEND_LENGTH 60 m, the half-cosine for heights,
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> │                        DRAW_DISTANCE 3200 m, TEXTURE_DISTANCE 260 m, EYE_HEIGHT 1.25 m, FIELD_OF_VIEW 70°, SHOULDER_WIDTH 1.3 m,
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> │                        TILE_METRES 4.1 m (the lane width 3.5 m is LANE_WIDTH in route.ts); the seat is derived from the lane count:
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> │                        1.35 m right of the centre for two lanes, otherwise the same distance from the right lane's left edge (spec §8 default)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> ├── slice-plan.ts        how a segment is cut into thin slices: 8 under 16 m, 3 under 40 m, else 1 (texture-guide §3)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> ├── haze.ts              haze share by distance: 1 − exp(−1.3·(z / 1100 m)²), far-colour haze share 55% (texture-guide §3)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> ├── density-defaults.ts  the density tables of scene-rules Part 2 by damage level (patch, hole, hump, edge break, markings)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> | repair patch, every | 2.5–7 m | 4–10 m | 7–18 m |
> | hole, every | 25–50 m | 2.5–6 m | 0.8–2 m |
> | hump, every | none | 80–200 m | 4–10 m |
> | edge bite, every (each side) | 8–18 m | 2.5–6 m | 1.2–3 m |
> | edge bite size | 0.15–0.4 m | 0.3–0.8 m | 0.4–1.0 m |
> | markings: share of pieces missing / faded | about 12% | about 36% | no markings |
> | markings: sideways bend | up to 4 cm | up to 14 cm | — |
>
> — `docs/texture-guide.md` §4, damage table (columns good, average, terrible), verbatim · full text: [texture-guide.md](../../../texture-guide.md)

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

### AC-20 (US-09) — happy path

> **Given** a Player drives a stretch with textured ground and road
> **When** the car moves
> **Then** within the texture distance (260 m by default) every surface is textured with no visible seam, repeat or stair-step near the car, and beyond it each texture shows its plain far colour with no line where the change happens and no flicker
>
> — `spec.md §5, AC-20, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Constants of spec §6 and SAD §5; reuse `LANE_WIDTH` from `src/core/route/route.ts` — `scene-constants.ts`
- [ ] Density tables by damage level — `density-defaults.ts`
- [ ] `haze.ts`: share by distance and the 55% far-colour share; `slice-plan.ts`: 8 slices under 16 m, 3 under 40 m, else 1
- [ ] One unit test per constant and function, next to each file

## Edge cases

| Case | Behaviour |
|---|---|
| Exactly 16 m, 40 m | 3 slices, 1 slice (the limits are «under») |
| One or three lanes | the seat keeps the same distance from the right lane's left edge |

## Definition of Done

- [ ] Every default value of spec §6 has a unit test
- [ ] No import of `phaser` under `src/core/`
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
