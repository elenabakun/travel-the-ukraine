---
id: T1
title: "Define the route types, the value lists and the named constants"
layer: "domain"
deps: []
blocks: ["T2", "T6", "T7"]
acs: ["AC-11"]
files_hint: ["src/core/route/route.ts", "src/core/route/route.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T1 — Define the route types, the value lists and the named constants

## Place in the sequence

- **Blocked by:** — · **Blocks:** T2 — Parse a route file: identity, lanes, names, whole-file field check, T6 — Add the lookups by distance: stretch, damage level, landscape per side, settlement, T7 — Compute the route version from the canonical form (cyrb53) · **Wave:** 1 (first: nothing before it).
- **Lane:** own lane.

## Why (user story)

> **As a** Route author
> **I want** every place in the route to be a distance in metres along the road from the start
> **So that** the map, the first scene and the later layout of objects put the same thing at the same place
>
> — `spec.md §4, US-11, verbatim` · full text: [spec.md](../spec.md)

This task fixes the one set of types and the one list of kinds and levels that every later task and every consumer shares, so distances and values mean the same everywhere.

## Inlined context

> Field rules: `lanes` is a whole number of at least 1 and is always written (no default). `ukGenitive` is required on the first and the last settlement and optional on those between (it is not part of the version). `radius` is required with a `left` or `right` turn and rejected with `none`; `height` is required with an `up` or `down` slope and rejected with `none`. Every other field is required, and any field not listed is rejected. The village zones come from `settlements`; a hand-written `village` landscape zone, an `id`, a `version` or a `lengthMetres` is rejected. Field names are fixed here so that every task and test uses them; the names of the Ukrainian and English fields follow the stand-in.
>
> — `sad.md §5, «Field rules», verbatim` · full text: [sad.md](../sad.md)

> ├── route.ts          Route, Stretch, Zone, Settlement types; constants (FLAT_STRAIGHT_LIMIT = 200 m, LANE_WIDTH = 3.5 m); the one list of landscape kinds (field, forest, avenue, rows written by the author, village made only from settlements) and damage levels (good, average, terrible, reused from road-quality.ts)
> ├── parse-route.ts    parseRoute(fileName, raw) → { ok: true, route } | { ok: false, error: "file · field · what is wrong" }; fileName is the base name with .json (the id is it without the extension, checked against AC-20), raw is already-parsed data
> src/core/route-summary.ts   thin view of Route for the start screen (names, length, version, damage zones) — replaces the stand-in parser
>
> — `sad.md §5, route.ts line of the decomposition, abridged` · full text: [sad.md](../sad.md)

> | Defaults as constants | `FLAT_STRAIGHT_LIMIT` 200 m, `LANE_WIDTH` 3.5 m, each with a unit test | architecture map §Tests; spec §6 |
>
> — `sad.md §8, «Defaults as constants», verbatim` · full text: [sad.md](../sad.md)

> | Default values | every default value is a named constant with a unit test: the flat-straight limit of 200 metres for a run of consecutive straight-and-flat stretches; a lane width of 3.5 metres, fixed and not a field of the file; the lane count has no default and is written in every file | automated test of each constant |
>
> — `spec.md §6, «Default values», verbatim` · full text: [spec.md](../spec.md)

> 4. **Whole metres, half-open ranges** — stretch lengths and every zone and settlement bound are whole metres; a range runs from its start up to but not including its end, so a range that starts where the one before ends joins it (spec AC-07). Bend radius and height change are any number above zero. This is inline, not an ADR: it lives in one parser (§1 override).
>
> — `sad.md §4, choice 4 (whole metres, half-open ranges), verbatim` · full text: [sad.md](../sad.md)

> **Hard rule:** `src/core/` never imports `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`); the module has no class hierarchy and no registry — plain data types and pure functions.
>
> — `sad.md §5 / §2, building-block rule, abridged` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface. Exports this task adds: types `Route`, `Stretch`, `Bend`, `Climb`, `Zone`, `Settlement`, `Side`; constants `FLAT_STRAIGHT_LIMIT` (200), `LANE_WIDTH` (3.5), `LANDSCAPE_KINDS` (written kinds: field, forest, avenue, rows; `village` is made only from settlements), `DAMAGE_LEVELS` (good, average, terrible — the `DamageLevel` of `src/core/road-quality.ts` reused, not copied).

## Acceptance criteria

### AC-11 — authorization

> **Given** a route file with a landscape kind or a damage level that the game does not list as available, which is the one list of kinds and levels the game knows
> **When** the file is checked
> **Then** the check refuses the unknown value, names it and the zone that uses it, and the route is not accepted until only listed values remain
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Write `Route` (id, version, lanes, lengthMetres, settlements, stretches with `from`/`to`/`length`/`bend`/`climb`, damageZones, landscape `{left,right}` zones with `from`/`to`/`kind`) and its parts — `src/core/route/route.ts`
- [ ] Add `FLAT_STRAIGHT_LIMIT = 200` and `LANE_WIDTH = 3.5` with a doc comment each (unit: metres) — `src/core/route/route.ts`
- [ ] Add the one list of landscape kinds and of damage levels; reuse `DamageLevel` from `road-quality.ts` — `src/core/route/route.ts`
- [ ] Unit tests: each constant equals its spec value; the lists hold exactly the listed values — `src/core/route/route.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| A new kind is added later | It is added in the one list only; every parser check reads the list, so no other file changes |
| `village` as a written kind | Not in the written-kinds list; only settlements produce it (parser tasks T4/T5 reject a hand-written one) |

## Definition of Done

- [ ] `route.test.ts` pins `FLAT_STRAIGHT_LIMIT` = 200 and `LANE_WIDTH` = 3.5 and the two value lists
- [ ] `src/core/route/route.ts` imports nothing from `phaser`; `src/core/smoke.test.ts` passes
- [ ] `npm run lint` and `npm test` clean
