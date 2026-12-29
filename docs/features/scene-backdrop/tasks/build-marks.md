---
id: T9
title: "Build patches, edge breaks and markings from the seed, one stream per kind, side and segment"
layer: "domain"
deps: ["T4"]
blocks: ["T12"]
acs: ["AC-03", "AC-04", "AC-10", "AC-16"]
files_hint: ["src/core/surface/build-marks.ts", "src/core/surface/build-marks.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T9 — Build patches, edge breaks and markings from the seed, one stream per kind, side and segment

## Place in the sequence

- **Blocked by:** T4 — Parse a surface file: seed, densities and hand-written marks, rejecting every bad value by name · **Blocks:** T12 — Add patch, edge break and marking quads to the mesh layout · **Wave:** 4 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** the surface and the ground of a route to be the same at every visit
> **So that** I can learn the road and meet the same patches and breaks
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

This task makes the same marks on every load, spaced by damage level, with hand-written marks that move nothing else.

## Inlined context

> **Chosen:** Option 1. It keeps a mark where it was when something else changes and needs no generated file. The mark builder is a pure function `buildMarks(route, surface)` in `src/core/surface/`; the hash function is a named, tested constant set.
>
> — `adr/0005-draw-every-mark-from-its-own-stream-of-the-seed-and-its-slot.md, Decision outcome, verbatim` · full text: [ADR-0005](../adr/0005-draw-every-mark-from-its-own-stream-of-the-seed-and-its-slot.md)

> ├── build-marks.ts       buildMarks(route, surface) → patches, edge breaks, dashes, indexed by 2 m segment (ADR-0005)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> | Repeatability | 0 differences in the marks and ground blocks between 2 loads of the same files | automated test comparing two loads |
>
> — `spec.md §6, row «Repeatability», verbatim` · full text: [spec.md](../spec.md)

> | **repair patch** | rectangle 0.6–3.2 m wide, 0.6–4.4 m long; 35% along the road, 30% across, 35% skewed 14–43° |
> | **edge bite** | irregular blob of 7–10 points at the asphalt edge, 55% of its size inside the road |
> | **marking dash** | centre line 4 m every 12 m; edge lines 6 m long (only on better roads) | broken into 3–5 pieces, some missing; each piece faded differently; bent sideways as if the asphalt flowed; colour `#e3dfcf` |
>
> — `docs/texture-guide.md` §4, mark table, abridged · full text: [texture-guide.md](../../../texture-guide.md)

> `cyrb53(text, seed)` in `route-version.ts` is an existing tested string hash.
>
> — `src/core/route/route-version.ts`, abridged · full text: the source file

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

### AC-10 (US-05) — happy path

> **Given** a Route author writes a surface file with the same name as the route (the file name is the only key that pairs it with its route; the file has no id field), a seed (required, as are the ground blocks; every density is optional and falls back to its named default constant of §6), a changed patch density for the average damage level, one edge break written by hand at a given distance on the right side, and ground blocks that cover every field zone, each block with a crop
> **When** the files are checked
> **Then** the check accepts them, the average zone shows the changed patch density, the hand-written break is at its place and is drawn exactly as written, and no other mark of the file is changed; hand-written marks are added on top of the seeded marks and never remove one, a seeded mark depends only on the seed and its own distance so a hand mark never moves it, and a marking written by hand inside a terrible zone is rejected by the check (AC-04)
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-16 (US-07) — happy path

> **Given** a Player opens the game twice
> **When** the route is drawn each time
> **Then** every patch, edge break, marking and ground block is at the same distance with the same look both times, and a change of the seed moves the marks without changing their densities
>
> — `spec.md §5, AC-16, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `buildMarks(route, surface)` → marks in road coordinates (metres across and along), indexed by 2 m segment
- [ ] A hash of seed, kind, side and segment decides presence (chance from the spacing at that distance), place, size, tint and wear; no `Math.random`, no clock
- [ ] Markings only on good and average zones; edge lines only on good
- [ ] Add hand marks on top, exactly as written
- [ ] Tests: two builds equal; spacing per level inside its range; hand mark leaves seeded marks equal; a density change touches only its level; a new seed moves marks and keeps densities

## Edge cases

| Case | Behaviour |
|---|---|
| Terrible zone | no markings, broken edges kept |
| Mark crossing a zone border | takes the level of the place where it lies |
| Hand mark over a seeded one | both kept |
| Zone shorter than a spacing | no error |

## Definition of Done

- [ ] Comparing two loads gives 0 differences
- [ ] Mean spacing per level lies in the range of the density table
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
