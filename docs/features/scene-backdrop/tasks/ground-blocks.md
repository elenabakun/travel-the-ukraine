---
id: T5
title: "Check ground block coverage by depth layer and add the block lookups"
layer: "domain"
deps: ["T4"]
blocks: ["T6", "T11"]
acs: ["AC-07", "AC-11", "AC-19"]
files_hint: ["src/core/surface/ground-blocks.ts", "src/core/surface/ground-blocks.test.ts", "src/core/surface/parse-surface.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T5 — Check ground block coverage by depth layer and add the block lookups

## Place in the sequence

- **Blocked by:** T4 — Parse a surface file: seed, densities and hand-written marks, rejecting every bad value by name · **Blocks:** T6 — Check both content folders as pairs and write the first route's surface file, T11 — Lay out the ground, shoulder and asphalt quads per texture and layer as a Phaser-free model · **Wave:** 4 (starts when its dependencies are done).
- **Lane:** shares a path with T4 — serialized.

## Why (user story)

> **As a** Route author
> **I want** the layout of objects to read the same ground blocks and the same ground line
> **So that** plants stand on the right ground and nothing floats or shows through a hill
>
> — `spec.md §4, US-08, verbatim` · full text: [spec.md](../spec.md)

This task gives the backdrop and the later object layout one checked description of the ground blocks.

## Inlined context

> ├── ground-blocks.ts     blocksOfZone(surface, side, zone), groundBlockAt(surface, side, distance): the one description objects also read
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> The names `density`, `patchEvery`, `marks`, `blocks` and the crop names are a proposal for the first task; the fields the spec fixes are the seed, the densities by damage level, the hand-written marks (kind, side, distance) and the ground blocks (side, distance range, crop or ground kind). Following the spec §8 default, a block also has a depth layer (0 is the strip beside the road; a forest strip behind field blocks is a block of the kind `forest` on layer 1), and the gap, overlap and order rules of AC-11 apply separately within each layer; the exact depth values stay open (spec §8, Tech Lead). Distances are whole metres, ranges half-open, as in route-schema.
>
> — `sad.md §5, depth layers, verbatim` · full text: [sad.md](../sad.md)

> How far from the road does a ground block reach, and do blocks lie behind one another (`docs/scene-rules.md` §3.3: blocks 15–40 m deep, a forest strip behind about 70% of them, a patchwork out to 300 m), since a ground block has only a distance range along the road? Default now: a block reaches the depth of the scene-rules patchwork and a forest strip is a block of its own kind; the gap and overlap rules of AC-11 apply separately within each depth layer, so a forest strip lying behind field blocks is not an overlap (clarify 2026-12-20). — owner: Tech Lead, due: before `/sdd:design scene-backdrop`
>
> — `spec.md §8, open question (default applies), verbatim` · full text: [spec.md](../spec.md)

> `checkCoverage(file, items, length, whole)` in `parse-zones.ts` already reports gaps, overlaps and order for half-open ranges; it works from 0 to `length`, so a field zone needs its own start offset.
>
> — `src/core/route/parse-zones.ts`, abridged · full text: the source file

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-07 (US-03) — domain invariant

> **Given** a border between two landscape zones or two ground blocks on one side
> **When** the ground is drawn across it
> **Then** the ground changes at exactly the distance of the border and nowhere else, and no seam or line shows across the side except the border itself
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-11 (US-05) — domain invariant

> **Given** a surface file whose ground blocks of a field zone leave a gap, overlap, come out of order or reach beyond the zone
> **When** the files are checked
> **Then** the check rejects them, names the side and the blocks, and does not extend, fill in, move or cut anything on its own, because every field zone has ground without gaps and the blocks are the ground the objects stand on
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

### AC-19 (US-08) — cross-context

> **Given** a field zone and its ground blocks in the surface file
> **When** the layout of objects asks the backdrop for the blocks of that zone
> **Then** it gets each block's distance range and crop exactly as written, and no second description of the blocks exists, so that plants can stand on ground of their own crop; scene-objects checks the planting
>
> — `spec.md §5, AC-19, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Per side, per field zone, per depth layer: no gap, overlap, wrong order or reach beyond the zone; the message names the side and the blocks — `ground-blocks.ts`
- [ ] Layer 0 must cover every field zone without gaps; higher layers (forest strips) may be partial but must not overlap or leave the zone
- [ ] Name the depth of each layer as a constant (patchwork block depth 15–40 m, forest strip about 5 m, patchwork to 300 m)
- [ ] `blocksOfZone(surface, side, zone)` and `groundBlockAt(surface, side, distance)`, returning ranges and crop exactly as written
- [ ] Call the check from `parseSurface`

## Edge cases

| Case | Behaviour |
|---|---|
| Forest strip on layer 1 behind field blocks | accepted, not an overlap |
| Block over a forest or village zone | rejected (beyond the field zone) |
| Distance equal to a block's `to` | belongs to the next block (half-open) |
| Route with no field zone | empty block lists accepted |

## Definition of Done

- [ ] One test each for gap, overlap, order and reach, naming side and blocks
- [ ] Lookups return the written values unchanged
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
