---
id: T4
title: "Parse a surface file: seed, densities and hand-written marks, rejecting every bad value by name"
layer: "domain"
deps: ["T2", "T3"]
blocks: ["T5", "T9"]
acs: ["AC-10", "AC-13", "AC-14"]
files_hint: ["src/core/surface/parse-surface.ts", "src/core/surface/parse-surface.test.ts", "src/core/surface/surface-fixture.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T4 — Parse a surface file: seed, densities and hand-written marks, rejecting every bad value by name

## Place in the sequence

- **Blocked by:** T2 — Add the surface types, the one list of crops, ground kinds and mark kinds, and the ground look of each, T3 — Add the scene constants, the density defaults, the haze function and the slice plan · **Blocks:** T5 — Check ground block coverage by depth layer and add the block lookups, T9 — Build patches, edge breaks and markings from the seed, one stream per kind, side and segment · **Wave:** 3 (starts when its dependencies are done).
- **Lane:** shares a path with T5 — serialized.

## Why (user story)

> **As a** Route author
> **I want** every invalid surface file reported with the file name and the field, before a player is affected
> **So that** I can fix it before the game is published
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task makes every mistake in the seed, densities and marks come out as a message with the file and the field.

## Inlined context

> ├── parse-surface.ts     parseSurface(fileName, raw, route) → { ok: true, surface } | { ok: false, error: "file · field · what is wrong" }
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. The route checker stays untouched; the new check `checkSurfacesFolder(routesFolder, surfacesFolder)` in `src/core/surface/` reports a route with no surface file and a surface file with no route. Test scenes live in `src/content/test-routes/` and `src/content/test-surfaces/` and are checked by the same function.
>
> — `adr/0004-write-the-surface-file-as-strict-json-in-its-own-folder.md, Decision outcome, verbatim` · full text: [ADR-0004](../adr/0004-write-the-surface-file-as-strict-json-in-its-own-folder.md)

> | Error handling | parsers return `{ ok: false, error }` and never throw or repair; the shell shows only the route-cannot-be-loaded message | architecture map; route-schema |
>
> — `sad.md §8, verbatim` · full text: [sad.md](../sad.md)

> | Error messages | 100% of rejections name the file and the field | one automated test per kind of mistake in AC-11 to AC-14 |
>
> — `spec.md §6, row «Error messages», verbatim` · full text: [spec.md](../spec.md)

> | Distances | whole metres along the road from the start; ranges half-open, as in `route-schema` | covered by the checker tests of AC-10 to AC-14 |
>
> — `spec.md §6, row «Distances», verbatim` · full text: [spec.md](../spec.md)

> What are the least and the largest accepted density, edge-break and block size, and the largest number of marks and blocks a surface file may hold (AC-14, §6.1)? Default now: any value above zero is accepted and the ranges of `docs/scene-rules.md` (blocks 90–230 m along the road, patch and break spacing by damage level) are authoring guidance, not checked. — owner: Tech Lead, due: before `/sdd:design scene-backdrop`
>
> — `spec.md §8, open question (default applies), verbatim` · full text: [spec.md](../spec.md)

> `parse-util.ts` of the route parser already exports `fail`, `onlyKeys`, `objectAt`, `listAt`, `metresAt`, `isObj`, `isWhole`; reuse them.
>
> — `src/core/route/parse-util.ts`, abridged · full text: the source file

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-10 (US-05) — happy path

> **Given** a Route author writes a surface file with the same name as the route (the file name is the only key that pairs it with its route; the file has no id field), a seed (required, as are the ground blocks; every density is optional and falls back to its named default constant of §6), a changed patch density for the average damage level, one edge break written by hand at a given distance on the right side, and ground blocks that cover every field zone, each block with a crop
> **When** the files are checked
> **Then** the check accepts them, the average zone shows the changed patch density, the hand-written break is at its place and is drawn exactly as written, and no other mark of the file is changed; hand-written marks are added on top of the seeded marks and never remove one, a seeded mark depends only on the seed and its own distance so a hand mark never moves it, and a marking written by hand inside a terrible zone is rejected by the check (AC-04)
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-13 (US-05) — authorization

> **Given** a surface file with a crop, a ground kind or a mark kind that the game does not list as available, which is the one list the game knows
> **When** the files are checked
> **Then** the check refuses the unknown value, names it and the block or the mark that uses it, and the route is not accepted until only listed values remain
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

### AC-14 (US-06) — error

> **Given** a surface file with an invalid value, such as a negative density, a density that is not a number, an unknown field, a seed that is missing, or a hand-written mark outside the route
> **When** the files are checked, or the game loads them
> **Then** they are rejected with a message that names the file, the field and what is wrong, and nothing is repaired; when the game is the checker, the Player sees only the route-cannot-be-loaded message of the welcome screen and the file and the field go to the browser console
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `parseSurface(fileName, raw, route)` → `{ ok: true, surface } | { ok: false, error: "file · field · what is wrong" }` — `parse-surface.ts`
- [ ] Required `seed` and `blocks`; optional densities fall back to the named defaults; unknown fields refused at every level
- [ ] Hand marks: kind from the list, side, distance inside the route; a marking inside a terrible zone is refused
- [ ] A small valid fixture and one test per rejection kind; block range and coverage checks belong to the ground-blocks task

## Edge cases

| Case | Behaviour |
|---|---|
| Negative or non-numeric density | rejected, field named |
| Missing seed | rejected |
| Mark beyond the route end | rejected |
| Unknown mark kind | rejected, value and mark named |
| Very large density | accepted (no upper limit yet, spec §8) |

## Definition of Done

- [ ] One test per mistake of AC-13 and AC-14 shows the file and the field in the message
- [ ] The parser never throws or repairs
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
