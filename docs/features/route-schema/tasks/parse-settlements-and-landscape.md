---
id: T5
title: "Check settlements and landscape zones, merge village zones, attach the version"
layer: "domain"
deps: ["T4", "T7"]
blocks: ["T8", "T9", "T11"]
acs: ["AC-09", "AC-10", "AC-11", "AC-12", "AC-13"]
files_hint: ["src/core/route/parse-zones.ts", "src/core/route/parse-zones.test.ts", "src/core/route/parse-route.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T5 — Check settlements and landscape zones, merge village zones, attach the version

## Place in the sequence

- **Blocked by:** T4 — Check damage-level zones and their coverage of the route, T7 — Compute the route version from the canonical form (cyrb53) · **Blocks:** T8 — Check every route file in a folder, with file names in every error, T9 — Write the first complete route file and check every committed route, T11 — Update the architecture map and the spec follow-up lines · **Wave:** 5 (after its deps).
- **Lane:** shares `src/core/route/parse-route.ts` with T2; `src/core/route/parse-route.ts` with T3; `src/core/route/parse-route.ts, src/core/route/parse-zones.test.ts, src/core/route/parse-zones.ts` with T4 — serialized.

## Why (user story)

> **As a** Route author
> **I want** to describe what lies beside the road on the left and on the right, as fields, forest and so on, each over a distance range
> **So that** the first scene has its surroundings and the map can show field patches
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

> **As a** Route author
> **I want** to name the start settlement, the finish settlement and the settlements between, each over a distance range that is also its village zone
> **So that** villages sit where the map and the scene show them, with no second description to keep in step
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

This task makes each settlement the village zone on both sides, checks that written landscape zones plus village zones cover each side once, and finishes the parsed route with its version.

## Inlined context

> **Chosen:** Option 1. It is the only option where every consumer gets the same distances by construction. The parse step does all the arithmetic once: it adds the stretch lengths into start and end distances, merges the settlements into both sides' landscape zones in order, and checks coverage and order. The lookups (`stretchAt`, `damageLevelAt`, `landscapeAt(side)`, `settlementAt`) use the half-open ranges of SAD §8. `route-summary.ts` keeps its exported shape and derives it from the route, so `Boot.ts`, `start-screen.ts` and `best-time.ts` change only at the import.
>
> — `adr/0002, Decision outcome «Chosen», verbatim` · full text: [0002-parse-each-route-file-once-into-one-normalised-route-in-core.md](../adr/0002-parse-each-route-file-once-into-one-normalised-route-in-core.md)

> 4. **Whole metres, half-open ranges** — stretch lengths and every zone and settlement bound are whole metres; a range runs from its start up to but not including its end, so a range that starts where the one before ends joins it (spec AC-07). Bend radius and height change are any number above zero. This is inline, not an ADR: it lives in one parser (§1 override).
>
> — `sad.md §4, choice 4, verbatim` · full text: [sad.md](../sad.md)

> ```json
> {
>   "lanes": 2,
>   "settlements": [
>     { "from": 0, "to": 400, "uk": "Сосонка", "en": "Sosonka", "ukGenitive": "Сосонки" },
>     { "from": 1800, "to": 2200, "uk": "Вербівка", "en": "Verbivka" },
>     { "from": 3600, "to": 4000, "uk": "Гай", "en": "Hai", "ukGenitive": "Гаю" }
>   ],
>   "stretches": [
>     { "length": 150, "bend": { "turn": "left", "radius": 120 }, "climb": { "slope": "up", "height": 12 } },
>     { "length": 180, "bend": { "turn": "none" }, "climb": { "slope": "none" } }
>   ],
>   "damageZones": [ { "from": 0, "to": 1500, "level": "good" } ],
>   "landscape": { "left": [ { "from": 400, "to": 1800, "kind": "field" } ], "right": [ { "from": 400, "to": 1800, "kind": "forest" } ] }
> }
> ```
>
> — `sad.md §5, route file shape fragment (`settlements`, `landscape`), verbatim` · full text: [sad.md](../sad.md)

> Field rules: `lanes` is a whole number of at least 1 and is always written (no default). `ukGenitive` is required on the first and the last settlement and optional on those between (it is not part of the version). `radius` is required with a `left` or `right` turn and rejected with `none`; `height` is required with an `up` or `down` slope and rejected with `none`. Every other field is required, and any field not listed is rejected. The village zones come from `settlements`; a hand-written `village` landscape zone, an `id`, a `version` or a `lengthMetres` is rejected. Field names are fixed here so that every task and test uses them; the names of the Ukrainian and English fields follow the stand-in.
>
> — `sad.md §5, «Field rules», verbatim` · full text: [sad.md](../sad.md)

> | Route version | `r1-` plus 14 hex characters (zero-padded) of the cyrb53 hash with seed 0 of the canonical text: `lanes=<n>;`, then per stretch `S<length>,<turn>,<radius or ->,<slope>,<height or ->;`, then per damage zone `Z<from>,<to>,<level>;`, numbers as plain decimal text (JavaScript `String(n)`); the prefix `r1` names the canonical form | ADR-0001 |
>
> — `sad.md §8, «Route version», verbatim` · full text: [sad.md](../sad.md)

> **Hard rule:** the village zones are the settlements — no second description of a village exists; a hand-written `village` zone is rejected; a failing check moves, extends, drops or cuts nothing.
>
> — `spec.md §5 AC-12/AC-13, abridged` · full text: [spec.md](../spec.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface. Extends `parseRoute` so that `route.landscape.left/right` hold the written zones and the village zones merged in order, and `route.version` is set by `routeVersion` from T7.

## Acceptance criteria

### AC-09 — happy path

> **Given** a route file with landscape zones on the left of the road and on the right of it, each with a kind and a distance range, the zones of each side, together with the village zones that the settlements give (AC-12), covering the whole route without gap or overlap
> **When** the file is checked
> **Then** the check accepts it (ranges mean the same as in AC-07) and the landscape kind on each side at any distance of the route is the kind of the one zone that holds it, a village zone of a settlement or a written zone
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-10 — domain invariant

> **Given** a route file whose landscape zones on one side, counted together with the village zones of the settlements, overlap, leave a gap, or reach beyond the end of the route
> **When** the file is checked
> **Then** the check rejects it, names the side and the zones, and does not extend, fill in, move or cut anything on its own
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — authorization

> **Given** a route file with a landscape kind or a damage level that the game does not list as available, which is the one list of kinds and levels the game knows
> **When** the file is checked
> **Then** the check refuses the unknown value, names it and the zone that uses it, and the route is not accepted until only listed values remain
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

### AC-12 — happy path

> **Given** a route file whose start settlement begins at the start of the route, whose finish settlement ends at the end of the route, and with one settlement between them, each with a name in both languages and a distance range, in order and without overlap
> **When** the file is checked
> **Then** the check accepts it and on both sides of the road each settlement's range is a village zone of exactly that range, so no second description of the village exists
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

### AC-13 — domain invariant

> **Given** a route file whose settlements overlap or come out of order, or whose first settlement does not begin at the start of the route, or whose last settlement does not end at the end of the route, or which writes a village landscape zone by hand anywhere
> **When** the file is checked
> **Then** the check rejects it, names the settlement or the zone, and does not move, extend or drop anything on its own, because the village zones are the settlements
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Check settlements in order, no overlap, first begins at 0, last ends at the route length — `src/core/route/parse-zones.ts`
- [ ] Check each side's written zones: kinds in `LANDSCAPE_KINDS` (a written `village` rejected), whole metres, no overlap, within the route — `src/core/route/parse-zones.ts`
- [ ] Merge each settlement as a village zone of exactly its range into both sides in order; check each side then covers `[0, length)` with no gap or overlap — `src/core/route/parse-zones.ts`
- [ ] Call `routeVersion` from T7 and set `route.version` — `src/core/route/parse-route.ts`
- [ ] Tests per AC — `src/core/route/parse-zones.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Settlements overlap or out of order; first does not start at 0; last does not end at the route length (AC-13) | Rejected naming the settlement; nothing moved or extended |
| A hand-written `village` landscape zone (AC-13) | Rejected naming the zone |
| Unknown landscape kind (AC-11) | Refused naming the value and the zone |
| Left side has a gap, an overlap, or a zone past the route end once villages are counted (AC-10) | Rejected naming the side and the zones; nothing filled in |
| Field zone ends where a village begins | Joins without gap (half-open) |

## Definition of Done

- [ ] Tests for AC-09, AC-10, AC-11, AC-12, AC-13 pass
- [ ] On both sides each settlement appears as a village zone of exactly its range
- [ ] `parseRoute` of a valid file returns a route with a version string
- [ ] `npm run lint` and `npm test` clean
- [ ] every Hard Rule inlined above still holds
