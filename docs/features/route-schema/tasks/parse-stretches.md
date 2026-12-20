---
id: T3
title: "Check stretches: bends, climbs and the flat-straight limit"
layer: "domain"
deps: ["T2"]
blocks: ["T4"]
acs: ["AC-04", "AC-05", "AC-06", "AC-06b"]
files_hint: ["src/core/route/parse-stretches.ts", "src/core/route/parse-stretches.test.ts", "src/core/route/parse-route.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T3 — Check stretches: bends, climbs and the flat-straight limit

## Place in the sequence

- **Blocked by:** T2 — Parse a route file: identity, lanes, names, whole-file field check · **Blocks:** T4 — Check damage-level zones and their coverage of the route · **Wave:** 3 (after its deps).
- **Lane:** shares `src/core/route/parse-route.ts` with T2; `src/core/route/parse-route.ts` with T4; `src/core/route/parse-route.ts` with T5 — serialized.

## Why (user story)

> **As a** Route author
> **I want** every stretch to bend left or right with its own sharpness, or to be straight, and to climb, drop or stay flat, with stretches and straights of different lengths
> **So that** the road has the variety of a real one, and a long straight flat road never appears
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task makes the road itself valid: each stretch keeps its own bend, sharpness and climb or drop, and a long straight, flat road is rejected.

## Inlined context

> Field rules: `lanes` is a whole number of at least 1 and is always written (no default). `ukGenitive` is required on the first and the last settlement and optional on those between (it is not part of the version). `radius` is required with a `left` or `right` turn and rejected with `none`; `height` is required with an `up` or `down` slope and rejected with `none`. Every other field is required, and any field not listed is rejected. The village zones come from `settlements`; a hand-written `village` landscape zone, an `id`, a `version` or a `lengthMetres` is rejected. Field names are fixed here so that every task and test uses them; the names of the Ukrainian and English fields follow the stand-in.
>
> — `sad.md §5, «Field rules», verbatim` · full text: [sad.md](../sad.md)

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
> — `sad.md §5, route file shape fragment, verbatim` · full text: [sad.md](../sad.md)

> | Defaults as constants | `FLAT_STRAIGHT_LIMIT` 200 m, `LANE_WIDTH` 3.5 m, each with a unit test | architecture map §Tests; spec §6 |
>
> — `sad.md §8, «Defaults as constants», verbatim` · full text: [sad.md](../sad.md)

> - **Drawing the road, easing between stretches, textures and sprites** — how bends and hills are joined and painted belongs to the scene rules and the drawing steps; this file holds only the values of each stretch.
>
> — `spec.md §3, non-goal «Drawing the road», verbatim` · full text: [spec.md](../spec.md)

> Decision override: a straight stretch and a flat stretch are allowed, but a run of consecutive stretches that are both straight and flat is limited in total length — rationale: the owner asks for straights of different lengths (2026-12-19), while `docs/scene-rules.md` Part 1 says that a long straight, flat road never appears.
>
> — `spec.md §1, decision override on the flat-straight limit, abridged` · full text: [spec.md](../spec.md)

> Open question: the smallest and largest accepted sharpness, climb and stretch length are not checked. Default now: any value above zero is accepted; the scene-rules ranges (curve radius 90–335 m, height change 6–32 m per stretch, stretches 80–180 m) are authoring guidance, not checked.
>
> — `spec.md §8, first open question, abridged` · full text: [spec.md](../spec.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface. Adds `parseStretches(fileName, raw)` called by `parseRoute`; fills the normalised `stretches` with `from`, `to`, `length`, `bend`, `climb`.

## Acceptance criteria

### AC-04 — happy path

> **Given** a route file with a left bend and a right bend of different sharpness, a straight stretch that climbs, a flat stretch that bends, a drop, and a run of consecutive stretches that are both straight and flat whose lengths together do not exceed the flat-straight limit
> **When** the file is checked
> **Then** the check accepts it, and every stretch keeps its own bend, sharpness and climb or drop exactly as written
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05 — domain invariant

> **Given** a route file with a run of consecutive stretches that are both straight and flat (a single stretch is a run of one) whose lengths together are longer than the flat-straight limit
> **When** the file is checked
> **Then** the check rejects it, names the stretches of the run and the limit, and tells the Route author that a long straight, flat road never appears, and does not shorten a stretch or add a bend on its own
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-06 — error

> **Given** a route file with a stretch whose bend has a direction but no sharpness or a sharpness of zero, or a direction that is neither left nor right
> **When** the file is checked
> **Then** the check rejects it and names the file, the stretch and what is wrong with its bend
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-06b — error

> **Given** a route file with a stretch whose climb or drop has a direction (up or down) but no height change or a height change of zero, a straight or flat stretch that also carries a sharpness or a height change, or a negative sharpness or height change
> **When** the file is checked
> **Then** the check rejects it and names the file, the stretch and what is wrong, and ignores nothing and repairs nothing
>
> — `spec.md §5, AC-06b, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Check each stretch: `bend.turn` is `left`, `right` or `none`; with `left`/`right` a `radius` > 0 is required, with `none` a `radius` is rejected — `src/core/route/parse-stretches.ts`
- [ ] `climb.slope` is `up`, `down` or `none`; `height` > 0 required with up/down and rejected with none; negative values rejected — `src/core/route/parse-stretches.ts`
- [ ] Compute each stretch `from`/`to` by adding lengths in order — `src/core/route/parse-stretches.ts`
- [ ] Flat-straight runs: sum consecutive stretches with `turn: none` and `slope: none`; over `FLAT_STRAIGHT_LIMIT` reject, naming the stretches of the run and the limit; a single stretch is a run of one — `src/core/route/parse-stretches.ts`
- [ ] Call it from `parseRoute` — `src/core/route/parse-route.ts`
- [ ] Tests per AC, including a run exactly at 200 m (accepted) and 201 m (rejected) — `src/core/route/parse-stretches.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Run of flat-straight stretches totalling exactly 200 m | Accepted (the limit is «longer than», AC-05) |
| Single flat-straight stretch of 250 m | Rejected: a single stretch is a run of one |
| Bend with a direction and radius 0 or missing, or a direction other than left/right (AC-06) | Rejected naming file, stretch and the bend problem |
| Slope `up` with no height or height 0; `none` bend with a radius; negative radius or height (AC-06b) | Rejected naming file, stretch and the problem; nothing ignored or repaired |
| Rejected flat-straight run | The parser does not shorten a stretch or add a bend on its own |

## Definition of Done

- [ ] Tests for AC-04, AC-05, AC-06, AC-06b pass, each rejection naming file and stretch
- [ ] Two stretches that end and start at the same distance join exactly (whole metres)
- [ ] `npm run lint` and `npm test` clean
- [ ] every Hard Rule inlined above still holds
