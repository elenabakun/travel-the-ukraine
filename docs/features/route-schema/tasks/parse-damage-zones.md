---
id: T4
title: "Check damage-level zones and their coverage of the route"
layer: "domain"
deps: ["T3"]
blocks: ["T5"]
acs: ["AC-07", "AC-08", "AC-11"]
files_hint: ["src/core/route/parse-zones.ts", "src/core/route/parse-zones.test.ts", "src/core/route/parse-route.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T4 — Check damage-level zones and their coverage of the route

## Place in the sequence

- **Blocked by:** T3 — Check stretches: bends, climbs and the flat-straight limit · **Blocks:** T5 — Check settlements and landscape zones, merge village zones, attach the version · **Wave:** 4 (after its deps).
- **Lane:** shares `src/core/route/parse-route.ts` with T2; `src/core/route/parse-route.ts` with T3; `src/core/route/parse-route.ts, src/core/route/parse-zones.test.ts, src/core/route/parse-zones.ts` with T5 — serialized.

## Why (user story)

> **As a** Route author
> **I want** to mark which parts of the route are good, average or terrible road
> **So that** the road has the right character and the navigator can warn about a bad part
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task checks that the damage-level zones cover the route exactly once and use only listed levels, so the road quality at any distance has one answer.

## Inlined context

> 4. **Whole metres, half-open ranges** — stretch lengths and every zone and settlement bound are whole metres; a range runs from its start up to but not including its end, so a range that starts where the one before ends joins it (spec AC-07). Bend radius and height change are any number above zero. This is inline, not an ADR: it lives in one parser (§1 override).
>
> — `sad.md §4, choice 4 (whole metres, half-open ranges), verbatim` · full text: [sad.md](../sad.md)

> | Distances | whole metres along the road from the start (the lane count is also a whole number); ranges are half-open `[from, to)`; the last range ends at the route length | here (§4 choice 4) |
>
> — `sad.md §8, «Distances», verbatim` · full text: [sad.md](../sad.md)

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
> — `sad.md §5, route file shape fragment (`damageZones`), verbatim` · full text: [sad.md](../sad.md)

> **Hard rule:** a check that fails does not extend, fill in, move or cut anything on its own; one error per call, with file and field.
>
> — `spec.md §5 AC-08 and sad.md §8, abridged` · full text: [spec.md](../spec.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface. Adds `parseDamageZones(fileName, raw, lengthMetres)` called by `parseRoute`; fills the normalised `damageZones`.

## Acceptance criteria

### AC-07 — happy path

> **Given** a route file with a good, an average and a terrible damage-level zone, each a distance range, listed in distance order, each range running from its start up to but not including its end, so that a range that starts where the one before ends joins it, together covering the whole route without gap or overlap, the last range ending at the route length
> **When** the file is checked
> **Then** the check accepts it and the damage level at any distance of the route is the level of the one zone that holds it
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-08 — domain invariant

> **Given** a route file whose damage-level zones leave a gap, overlap, are not listed in distance order, or reach beyond the end of the route
> **When** the file is checked
> **Then** the check rejects it and names the zones, and does not extend, fill in, move or cut anything on its own
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — authorization

> **Given** a route file with a landscape kind or a damage level that the game does not list as available, which is the one list of kinds and levels the game knows
> **When** the file is checked
> **Then** the check refuses the unknown value, names it and the zone that uses it, and the route is not accepted until only listed values remain
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Check zones are listed in distance order, whole metres, `from` < `to`, each `from` equal to the previous `to`, the first at 0 and the last ending at the route length — `src/core/route/parse-zones.ts`
- [ ] Reject a level not in `DAMAGE_LEVELS`, naming the value and the zone — `src/core/route/parse-zones.ts`
- [ ] Call it from `parseRoute` after the stretches — `src/core/route/parse-route.ts`
- [ ] Tests per AC — `src/core/route/parse-zones.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Gap between two zones, overlap, wrong order, or end beyond route length (AC-08) | Rejected naming the zones; nothing extended, filled in, moved or cut |
| Last zone ends before the route length | Rejected as a gap at the end |
| Level `awful` (AC-11) | Refused naming the value and the zone |
| Zone `[0,1500)` followed by `[1500,3000)` | Joins without gap or overlap (half-open) |

## Definition of Done

- [ ] Tests for AC-07, AC-08, AC-11 pass
- [ ] Damage level at any distance of the parsed route is the level of exactly one zone (checked at every zone boundary)
- [ ] `npm run lint` and `npm test` clean
- [ ] every Hard Rule inlined above still holds
