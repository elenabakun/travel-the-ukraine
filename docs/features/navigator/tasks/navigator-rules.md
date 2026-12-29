---
id: T2
title: "Add the navigator rules: merged terrible stretches, the warning and the «Попереду» rows"
layer: "domain"
deps: []
blocks: ["T3", "T11", "T13"]
acs: ["AC-06", "AC-07", "AC-09"]
files_hint: ["src/core/navigator.ts", "src/core/navigator.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T2 — Add the navigator rules: merged terrible stretches, the warning and the «Попереду» rows

## Place in the sequence

- **Blocked by:** none · **Blocks:** T3 — Add buildRouteMap: chain the stretches into the simplified path with zone, village and field fractions, T11 — Host the compact map and the warning line on the dashboard and feed them the distance from the race scene, T13 — Add LargeNavigatorView: the large map, the «Попереду» rows and the «Позначки» legend · **Wave:** 1 (no dependencies, can start at once).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** a warning with the distance before a terrible stretch
> **So that** I can slow down in time
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task delivers the pure rules behind the warning line and the rows of «Попереду»: which terrible stretch is next, how far, and which rows exist, rounded to 50 m.

## Inlined context

> Decision override: road quality follows the damage-level zone and replaces the count of holes and humps per 100 metre segment — rationale: the map is built from the first level of the route description only, and with the scene-rule spacings a good zone always scored so-so by the count, so green never appeared. This rule therefore supersedes the segment rule in the start-screen road word of the welcome-screen spec (AC-02) and in `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1, and the navigator line of route-schema-draft AC-22.
>
> — `spec.md §1, decision override, verbatim` · full text: [spec.md](../spec.md)

> │   ├── navigator.ts            new      merged terrible stretches, warningAhead, aheadRows, 50 m round-down; WARNING_RANGE = 500, DISTANCE_STEP = 50
>
> — `sad.md §5, Internal decomposition, navigator.ts, verbatim` · full text: [sad.md](../sad.md)

> 4. **Compute the warning, the «Попереду» rows and the road word in `core` from the damage-level zones only** — pure functions of the route and the distance driven, with the 500 m range and the 50 m step as named constants; merged terrible stretches are found once with the map. Follows `docs/architecture-map.md` (navigator data lives in `core`) and spec §1 override, so no ADR.
>
> — `sad.md §4, strategic choice 4, verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 4: the warning line while driving, and when it stays empty** (spec AC-06, AC-07, AC-09)
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     Note over Shell,Core: Precondition: a run is going on, the route map is built, terrible zones that follow each other are already one stretch
>     Shell->>Core: asks the warning for the distance driven
>     alt the route has no terrible zone, or none lies ahead
>         Core-->>Shell: nothing
>         Shell-->>Player: the warning line is empty
>     else the car is inside a terrible stretch
>         Core-->>Shell: nothing, even if another stretch starts within 500 metres
>         Shell-->>Player: the warning line is empty until the car leaves the stretch
>     else the next stretch starts more than 500 metres ahead
>         Core-->>Shell: nothing
>         Shell-->>Player: the warning line is empty
>     else the next stretch starts 500 metres or less ahead
>         Core-->>Shell: the distance to the start of the whole stretch, rounded down to 50 metres, 50 at the smallest
>         Shell-->>Player: the line shows the warning sign, the distance and «дуже погана дорога»
>     end
>     Note over Shell,Core: Postcondition: no seam between two following zones raises a second warning, nothing is persisted
> ```
>
> — `sad.md §6, Critical flow 4, verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 5: the Ahead rows of the large map when kinds are missing or already passed** (spec AC-08, AC-09)
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     Note over Shell,Core: Precondition: a run is going on and the Navigator tab is open
>     Shell->>Core: asks the rows of the Ahead list for the distance driven
>     loop for each kind: broken road, village, finish
>         alt the car is inside the nearest village or terrible stretch of this kind
>             Core->>Core: skips it and takes the next one of the kind
>         end
>         alt the kind has no item ahead, such as a route without villages or without terrible zones
>             Core->>Core: leaves the row out
>         else an item is ahead
>             Core->>Core: measures along the route to the start of its range, rounds down to 50 metres
>         end
>     end
>     Core-->>Shell: up to three rows, nearest first, with no empty row
>     Shell-->>Player: draws the rows with their icons, the map without the missing parts, and no error
>     Note over Shell,Core: Postcondition: a route with no villages, no terrible zone and no field zone still shows its map and legend, nothing is persisted
> ```
>
> — `sad.md §6, Critical flow 5, verbatim` · full text: [sad.md](../sad.md)

> …up to three rows nearest first, each with an icon, the distance and a caption: the next broken road («дуже погана дорога»), the next village (its name) and the finish («фініш, <to>»), where each distance is measured along the route from the car to the start of the village's distance range, to the start of the next separate terrible stretch (zones that follow each other are one stretch, as in AC-07) and to the end of the route for the finish, in metres rounded down to a multiple of 50 metres and 50 metres at the smallest, and where a village or a terrible stretch the car is inside is skipped, the row showing the next one of its kind or being left out if there is none…
>
> — `spec.md §5, AC-08, the rows rule, abridged` · full text: [spec.md](../spec.md)

> | Defaults as constants | `WARNING_RANGE` 500 m, `DISTANCE_STEP` 50 m, `SIMPLIFY_SHARE` 0.02, road word limits 15% and 40% (existing), each with a unit test | architecture map §Tests; spec §6 |
>
> — `sad.md §8, Crosscutting, Defaults as constants, verbatim` · full text: [sad.md](../sad.md)

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-06 (US-03) — happy path

> **Given** the start of the next terrible zone is half a kilometre or less ahead of the car
> **When** the Player looks at the warning line above the compact map
> **Then** the line shows «⚠ 300 м · дуже погана дорога» («⚠ 300 m · very bad road» in English) with the distance rounded down to a multiple of 50 metres, and 50 metres at the smallest
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 (US-03) — domain invariant

> **Given** the car is inside a terrible zone, or no terrible zone lies ahead, or two terrible zones follow each other without a gap
> **When** the Player looks at the warning line
> **Then** the line is empty while the car is inside a terrible zone, even when a separate terrible stretch starts within 500 metres ahead (the warning for that stretch appears once the car has left the current one), and empty when none lies ahead, and two zones that follow each other are one broken stretch, so the warning counts the distance to the start of the whole stretch and does not appear again at the seam
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-09 (US-04) — domain invariant

> **Given** a route that has no villages, or no terrible zone, or no field zone
> **When** the compact map and the Navigator tab are shown
> **Then** the map is drawn without the missing parts, the rows of «Попереду» for the missing kinds are left out without empty rows, no error is shown, and the warning line stays empty
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Constants `WARNING_RANGE = 500` and `DISTANCE_STEP = 50`, each pinned by a unit test — `src/core/navigator.ts`, `src/core/navigator.test.ts`
- [ ] `terribleStretches(zones)`: merge terrible zones that touch (no gap) into one stretch `{from, to}` in metres, in distance order — `src/core/navigator.ts`
- [ ] `roundDown(m)`: floor to a multiple of `DISTANCE_STEP`, 50 at the smallest — `src/core/navigator.ts`
- [ ] `warningAhead(stretches, distance)`: `null` when the car is inside a stretch (`from ≤ d < to`), when none lies ahead, or when the next starts more than `WARNING_RANGE` ahead; otherwise the rounded distance to the start of the whole stretch — `src/core/navigator.ts`
- [ ] `aheadRows(route, stretches, distance)`: rows `{kind: broken|village|finish, distance, name?}` nearest first; skip a village or stretch the car is inside; leave a kind out when none is ahead; the finish row is the distance to `route.lengthMetres` — `src/core/navigator.ts`
- [ ] Tests: the cases of the edge table below, and a route with no villages / no terrible zone (no empty row, no error) — `src/core/navigator.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| terrible zone exactly 500 m ahead | warning shows 500 |
| terrible zone 49 m ahead | warning shows 50 (50 is the smallest) |
| terrible zone 501 m ahead | no warning |
| car inside a terrible stretch while another starts within 500 m | no warning until the car has left the current stretch |
| two terrible zones with no gap | one stretch; the distance counts to its start; no second warning at the seam |
| route with no terrible zone | warning `null`; no «broken road» row |
| route with no villages | no village row, no empty row, no error |
| car inside the nearest village | that village is skipped; the next village is the row, or no row |
| distance exactly on a range start (`from`) | the car is inside (ranges are half-open `[from, to)`, route.ts header) |

## Definition of Done

- [ ] `navigator.test.ts` passes for AC-06, AC-07 and AC-09, and pins `WARNING_RANGE` = 500 and `DISTANCE_STEP` = 50
- [ ] `src/core/navigator.ts` imports nothing from `phaser`
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean
