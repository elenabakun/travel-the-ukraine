---
id: T1
title: "Measure Mesh2D: tile repeat, haze, per-mesh tint, frame cost and the no-WebGL case"
layer: "ui"
deps: []
blocks: ["T2", "T3"]
acs: ["AC-20"]
files_hint: ["src/game/scene/", "src/main.ts", "docs/features/scene-backdrop/spike-mesh2d.md"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "todo"
step: ""
---

# T1 — Measure Mesh2D: tile repeat, haze, per-mesh tint, frame cost and the no-WebGL case

## Place in the sequence

- **Blocked by:** none · **Blocks:** T2 — Add the surface types, the one list of crops, ground kinds and mark kinds, and the ground look of each, T3 — Add the scene constants, the density defaults, the haze function and the slice plan · **Wave:** 1 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** far ground to be drawn without flicker, seams or empty bands
> **So that** the view stays calm and as good as the reference scenes
>
> — `spec.md §4, US-09, verbatim` · full text: [spec.md](../spec.md)

This task proves, before anything is built on it, that the chosen drawing method can give a textured, seamless, hazed road at an acceptable cost.

## Inlined context

> Decision override: the first task of the build measures Mesh2D (tile repeat, per-slice tint, frame cost) before any other scene code is written — rationale: [ADR-0001](adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md) rests on three unverified facts about Phaser 4.3.0 and on an unmeasured phone cost; if the check fails, the fallback is a new ADR for a full-screen shader, and only `src/game/scene/` is rewritten.
>
> — `sad.md §1, decision override, verbatim` · full text: [sad.md](../sad.md)

> - Not verified yet (hypotheses, checked in the first task before anything is built on them): that Mesh2D repeats a 256 px tile past the tile edge, and that it takes a different tint for each slice, which the haze needs.
>
> — `adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md, Consequences, negative, verbatim` · full text: [ADR-0001](../adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md)

> | R1. Mesh2D may not repeat a 256 px tile past the tile edge, may not take a tint per slice (the haze needs it), or may cost too much on a phone ([ADR-0001](adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md)); none of this is verified | High | the first task is a spike that measures all three before other scene code is written; if it fails, a new ADR for a full-screen shader supersedes ADR-0001 and only `src/game/scene/` is rewritten | Tech Lead |
>
> — `sad.md §11, R1, verbatim` · full text: [sad.md](../sad.md)

> | R8. `type: AUTO` may fall back to Canvas on a device without WebGL, where Mesh2D draws nothing, so the backdrop would be missing silently (architecture map: phone-ready from day one) | Medium | the first task decides: set `type: WEBGL` in `src/main.ts`, or show the route-cannot-be-loaded message when WebGL is absent | Tech Lead |
>
> — `sad.md §11, R8, verbatim` · full text: [sad.md](../sad.md)

> | Frame time of the backdrop on a desktop at 1600×900 | median not worse than the reference implementation for the same scene (93 ms for the broken road, 21 ms for the village, from `docs/visual-acceptance.md` §3); the backdrop is expected to be far faster | the screenshot run's timing of the six scenes |
>
> — `spec.md §6, row «Frame time of the backdrop on a desktop at 1600×900», verbatim` · full text: [spec.md](../spec.md)

> Read in the installed source on 2026-12-29: `Mesh2D` has `tint`, `tint2` and `tintMode` for the **whole mesh only**; its indices are `a, b, c, page` and its vertices `x, y, u, v`, so there is no tint per triangle or per vertex. `Phaser.TintModes` also offers FILL, ADD, SCREEN, OVERLAY and others besides MULTIPLY. `Texture.setWrap` with `WrapMode.REPEAT` exists. None of this has been run.
>
> — `node_modules/phaser/src/gameobjects/mesh2d/Mesh2D.js` and `renderer/TintModes.js`, Phaser 4.3.0, abridged · full text: the installed package

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-20 (US-09) — happy path

> **Given** a Player drives a stretch with textured ground and road
> **When** the car moves
> **Then** within the texture distance (260 m by default) every surface is textured with no visible seam, repeat or stair-step near the car, and beyond it each texture shows its plain far colour with no line where the change happens and no flicker
>
> — `spec.md §5, AC-20, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Draw a throwaway test view of textured quads with a 256 px tile and UVs far past 1, with `WrapMode.REPEAT` — `src/game/scene/`
- [ ] Haze cannot be a per-slice tint. Try (a) haze quads over the same geometry that read their opacity from a small alpha-ramp texture by their `v`, and (b) one mesh per quantised haze step; record which one looks right and what it costs — `src/game/scene/`
- [ ] Check that one mesh per texture and crop colour can give yellow, straw and golden from the prepared ground textures, and which tint mode it needs — `src/game/scene/`
- [ ] Time about 1,600 road slices plus ground quads per frame on the desktop at 1600×900, and on a phone if one is at hand — `spike-mesh2d.md`
- [ ] Decide the no-WebGL case: `type: WEBGL` in `src/main.ts`, or the route-cannot-be-loaded message; record it — `spike-mesh2d.md`
- [ ] Write the results and the chosen haze method. If Mesh2D fails, stop: write a new ADR for a full-screen shader before any other task starts. Remove the throwaway view

## Edge cases

| Case | Behaviour |
|---|---|
| Tile does not repeat past its edge | recorded; ADR-0001 is reconsidered before other tasks start |
| Neither haze method is acceptable | recorded; new ADR, tasks after this one are re-cut |
| No phone at hand | phone cost recorded as not measured |

## Definition of Done

- [ ] `spike-mesh2d.md` gives a measured yes or no for repeat, haze method, crop colour and desktop frame time, and the WebGL decision
- [ ] No throwaway code is left in `src/`
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
