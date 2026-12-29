---
id: T2
title: "Add the surface types, the one list of crops, ground kinds and mark kinds, and the ground look of each"
layer: "domain"
deps: ["T1"]
blocks: ["T4", "T10"]
acs: ["AC-05", "AC-06", "AC-13"]
files_hint: ["src/core/surface/surface.ts", "src/core/surface/ground-look.ts", "src/core/surface/ground-look.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "M"
status: "todo"
step: ""
---

# T2 — Add the surface types, the one list of crops, ground kinds and mark kinds, and the ground look of each

## Place in the sequence

- **Blocked by:** T1 — Measure Mesh2D: tile repeat, haze, per-mesh tint, frame cost and the no-WebGL case · **Blocks:** T4 — Parse a surface file: seed, densities and hand-written marks, rejecting every bad value by name, T10 — Compute the picture shift from the road ahead and the far tint of each half · **Wave:** 2 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** the ground beside the road to match the landscape zone and, in a field, its crop, near the road and far away
> **So that** the countryside looks right without a single plant being drawn
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task fixes which ground texture and far colour every zone and crop has, and the only list of values a surface file may use.

## Inlined context

> ├── surface.ts           Surface and Mark types; the one list of crops, ground kinds and mark kinds the game knows
>
> — `sad.md §5, internal decomposition, verbatim` · full text: [sad.md](../sad.md)

> ├── ground-look.ts       the ground texture and far colour of each landscape kind and crop (default of spec §6: the ground texture of each zone)
>
> — `sad.md §5, internal decomposition, verbatim` · full text: [sad.md](../sad.md)

> - The ground texture comes from the kind of the block or zone and the crop only tints it; the ground changes in one step exactly at a border (spec §1, AC-07), and only the horizon tint and the road's shape are smooth.
>
> — `sad.md §4, inline choice, verbatim` · full text: [sad.md](../sad.md)

> The names `density`, `patchEvery`, `marks`, `blocks` and the crop names are a proposal for the first task; the fields the spec fixes are the seed, the densities by damage level, the hand-written marks (kind, side, distance) and the ground blocks (side, distance range, crop or ground kind). Following the spec §8 default, a block also has a depth layer (0 is the strip beside the road; a forest strip behind field blocks is a block of the kind `forest` on layer 1), and the gap, overlap and order rules of AC-11 apply separately within each layer; the exact depth values stay open (spec §8, Tech Lead). Distances are whole metres, ranges half-open, as in route-schema.
>
> — `sad.md §5, surface file fields, verbatim` · full text: [sad.md](../sad.md)

> Which ground do the zones with no crop use: an avenue of trees, roadside rows and a field block of young green field (`docs/scene-rules.md` Part 2 lists ground only for stubble, wheat, sunflowers, forest, villages and bare land)? Default now: grass for the avenue, the rows and the young green field. — owner: Product owner, due: before `/sdd:design scene-backdrop`
>
> — `spec.md §8, open question (default applies), verbatim` · full text: [spec.md](../spec.md)

> Which prepared texture and tint gives each crop its colour (AC-06), since `public/assets/images/textures/` holds only asphalt, forestGrass, grass, patch, sand, soil and strawSoil and the prototype's sunflower ground is green? Default now: a tint of the prepared ground texture, chosen in design and checked against `sunflowers.png` and `steppe.png`. — owner: Product owner, due: before `/sdd:design scene-backdrop`
>
> — `spec.md §8, open question (default applies), verbatim` · full text: [spec.md](../spec.md)

> `ground_texture_by_zone`: sunflowers → grass, stubble → strawSoil, cerial (wheat) → soil, forest → forestGrass, village, meadow, valley → grass. `texture_far_distance_m`: 260. Each entry of `textures` has a `far_colour`.
>
> — `public/assets/sprites.json`, abridged · full text: `public/assets/sprites.json`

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

### AC-13 (US-05) — authorization

> **Given** a surface file with a crop, a ground kind or a mark kind that the game does not list as available, which is the one list the game knows
> **When** the files are checked
> **Then** the check refuses the unknown value, names it and the block or the mark that uses it, and the route is not accepted until only listed values remain
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `Surface`, `GroundBlock` (side, from, to, crop or ground kind, depth layer), `Mark` types and the lists of crops, ground kinds, mark kinds — `src/core/surface/surface.ts`
- [ ] Texture, crop colour and far colour for each landscape kind and crop (map `wheat` to the art name `cerial`); take the crop colour method from `spike-mesh2d.md` — `ground-look.ts`
- [ ] Test each value, and that textures and far colours agree with `public/assets/sprites.json` — `ground-look.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Avenue, rows, young green field | grass (default of spec §8) |
| Far colour of a tinted block | the tinted colour, not the texture's own |

## Definition of Done

- [ ] `ground-look.test.ts` passes for every landscape kind and crop
- [ ] `src/core/surface/` imports nothing from `phaser`
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
