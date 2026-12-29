---
id: T3
title: "Add buildRouteMap: chain the stretches into the simplified path with zone, village and field fractions"
layer: "domain"
deps: ["T1", "T2"]
blocks: ["T6", "T8"]
acs: ["AC-01", "AC-03", "AC-05", "AC-13"]
files_hint: ["src/core/route-map.ts", "src/core/route-map.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T3 — Add buildRouteMap: chain the stretches into the simplified path with zone, village and field fractions

## Place in the sequence

- **Blocked by:** T1 — Add the polyline geometry: rotate, bounds, Ramer–Douglas–Peucker, cumulative lengths, point at a fraction, T2 — Add the navigator rules: merged terrible stretches, the warning and the «Попереду» rows · **Blocks:** T6 — Add the label places and the field-patch shapes as Phaser-free models, T8 — Build the route map once in Boot and carry it with the loaded route · **Wave:** 2 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Route author
> **I want** every route to get its map from its description alone
> **So that** a new route needs no change to the game
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task delivers the one value every map view reads: the simplified path of a route with the fractions of its zones, villages and field zones, built from the route skeleton alone so a second route needs no code.

## Inlined context

> The committed approach is a simplified top-down route map. The stretches are chained one after another into a path that shows only left and right bends and no climbs, each bent stretch turning the path to its side by the angle of its length divided by its radius (in radians) and a straight stretch not turning it; the path is turned so that the straight line from the start A to the finish B is horizontal with A on the left (not turned if A and B lie at the same place) and simplified so that small wiggles disappear, both once per route and in the path's own coordinates; each frame (the compact map, the large map, the route card) then only moves the finished path and scales it by one factor in both directions, so proportions are kept, to fit inside the frame. The three maps therefore always have the same shape. A place at distance d along a route of length L is drawn at the point of the simplified path that lies at the fraction d/L of the path's own length; the player's dot, the end of the driven part, every zone boundary and the start and end of every village all use this one rule. The road ahead of the player is coloured by the damage level of its zone: good green, average yellow, terrible red. The same map, without the player, is drawn on the start screen's route card.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> Decision override: road quality follows the damage-level zone and replaces the count of holes and humps per 100 metre segment — rationale: the map is built from the first level of the route description only, and with the scene-rule spacings a good zone always scored so-so by the count, so green never appeared. This rule therefore supersedes the segment rule in the start-screen road word of the welcome-screen spec (AC-02) and in `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1, and the navigator line of route-schema-draft AC-22.
>
> — `spec.md §1, decision override, verbatim` · full text: [spec.md](../spec.md)

> │   ├── route-map.ts            new      buildRouteMap(route): RouteMap; constants ARC_SAMPLE_ANGLE, SIMPLIFY_SHARE = 0.02
>
> — `sad.md §5, Internal decomposition, route-map.ts, verbatim` · full text: [sad.md](../sad.md)

> 1. **The same map for the same route, from the description alone** — the shape is computed 1 time per loaded route, never per frame, with 0 differences between two computations; a second route needs 0 code changes (spec AC-03, AC-13, §6 Repeatability and Recomputation).
>
> — `sad.md §4, strategic choice 1, verbatim` · full text: [sad.md](../sad.md)

> 2. **Everything fits its frame, in both languages** — the whole path with its stroke, the marker and the labels А and Б lie inside the compact map, the large map and the route card; every text fits (spec AC-01, AC-08, AC-12, §6 Fit and Text fit).
>
> — `sad.md §4, strategic choice 2, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. The «once per route» rule becomes visible in the code: the build function has one call site, so the test of the spec's Recomputation row is a count of calls to that function during a simulated run, and a view cannot trigger a second build by accident.
>
> — `adr/0001-*.md, Decision outcome, ADR-0001 «0001 — Build the route map once at load and pass it down», abridged` · full text: [adr/](../adr/)

> **Chosen:** Option 1. Its one parameter is a distance, which is what the spec's default («wiggles shorter than 2% of the longer side») measures, so the default maps onto it without a new definition, and it never moves the end points. The order is fixed so that the result is repeatable: chain the stretches (an arc is sampled every `ARC_SAMPLE_ANGLE`), turn the path so that A to B is horizontal (not turned if A and B lie at the same place), take the bounding box of the turned path, simplify with the tolerance `SIMPLIFY_SHARE` (0.02) times the longer side of that box.
>
> — `adr/0002-*.md, Decision outcome, ADR-0002 «0002 — Simplify the path with Ramer–Douglas–Peucker at two percent of its box», abridged` · full text: [adr/](../adr/)

> **Critical flow 1: loading a route and showing the same map in three places** (spec AC-03, AC-12, AC-13, AC-14)
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     participant Content as content
>     Shell->>Content: loads the route file
>     Shell->>Core: parses the route
>     alt the route is rejected
>         Core-->>Shell: the route cannot be loaded
>         Shell-->>Player: the start screen says the route cannot be loaded, no map is drawn
>     else the route is valid
>         Core-->>Shell: the parsed route
>         Shell->>Core: builds the route map once
>         Core-->>Shell: the simplified path with zone and village fractions
>         Shell-->>Player: the start screen shows the route card with the map and the road word
>         Player->>Shell: presses the start button
>         Shell-->>Player: the compact map on the dashboard shows the same shape
>     end
> ```
>
> — `sad.md §6, Critical flow 1, verbatim` · full text: [sad.md](../sad.md)

> | Distances | metres along the route from the start; a place at distance `d` on a route of length `L` is drawn at the fraction `d / L` of the simplified path's own length — the player, the end of the driven part, every zone boundary and the start and end of every village use this one rule | spec §1; here |
>
> — `sad.md §8, Crosscutting, Distances, verbatim` · full text: [sad.md](../sad.md)

> | Defaults as constants | `WARNING_RANGE` 500 m, `DISTANCE_STEP` 50 m, `SIMPLIFY_SHARE` 0.02, road word limits 15% and 40% (existing), each with a unit test | architecture map §Tests; spec §6 |
>
> — `sad.md §8, Crosscutting, Defaults as constants, verbatim` · full text: [sad.md](../sad.md)

> | R1. The navigator cannot be built before `route-schema` is: today there is no `Route` with stretches, and `sosonka-hai.json` is a stand-in with names, length and zones only | High | the order of work does not cover this: build `route-schema` first; the first task of this feature checks that `Route` exists | Tech Lead |
>
> — `sad.md §11, R1, verbatim` · full text: [sad.md](../sad.md)

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** a run is going on on a route whose stretches bend to the left and to the right
> **When** the Player looks at the compact map
> **Then** the Player sees the whole route from start to finish as a base line in the marking colour, always drawn complete, that turns left and right where the road turns, the road from the start A to the finish B running from the left of the map to its right, fully inside the frame (the line with its stroke, the player's marker at any place on it, and the labels А and Б), with no climbs shown
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-03 (US-01) — domain invariant

> **Given** two routes whose road stretches have the same lengths and bends but different climbs and drops, or the same route loaded twice
> **When** their maps are drawn
> **Then** the maps have exactly the same shape, because the map never shows climbs and the same route always gives the same map
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-05 (US-02) — cross-context

> **Given** the Route author changes the distance range or the damage level of a zone in the route description
> **When** the route is loaded again
> **Then** the map colours, the warning and the road quality word of the start screen all follow the changed zone, and they never change when only individual holes or objects of the route change
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-13 (US-06) — happy path

> **Given** a Route author adds a second route description with different stretches and zones
> **When** the game loads that route
> **Then** the compact map, the large map and the route card show the second route's own shape, villages and colours, and no part of the game's code has been changed
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Check first that `Route` exists in `src/core/route/route.ts` (risk R1); it does — build on `Route`, never on `RouteSummary` (no stretches there)
- [ ] Constants `ARC_SAMPLE_ANGLE` (radians, your choice, named, with a unit test) and `SIMPLIFY_SHARE = 0.02` with a unit test — `src/core/route-map.ts`
- [ ] Chain the stretches: a straight stretch moves the heading by 0, a bent stretch turns it to its side by `length / radius` radians, sampled every `ARC_SAMPLE_ANGLE`; climbs (`slope`, `height`) are never read — `src/core/route-map.ts`
- [ ] Rotate (T1) so A→B is horizontal with A left, simplify (T1) with tolerance `SIMPLIFY_SHARE ×` longer side of the path's own bounding box, in this order, once — `src/core/route-map.ts`
- [ ] Return `RouteMap`: the simplified path, its cumulative lengths, damage zones `{level, f0, f1}`, merged terrible stretches (from T2 `terribleStretches`, in metres and as fractions), village `{f0, fMid, f1, uk, en}`, field zones `{side, f0, f1}` from `route.landscape` kind `field`; every place at fraction `d / lengthMetres`; document the shape with its types, T6–T13 read it — `src/core/route-map.ts`
- [ ] Tests: same route twice → 0 differences; same lengths and bends with different climbs → same path; a second fixture route → its own shape; changing a zone range or level changes the zone fractions, changing only an object changes nothing; a route without villages / terrible / field zones builds without error — `src/core/route-map.test.ts` (fixtures in the test content folder, not in `src/content/routes/`)

## Edge cases

| Case | Behaviour |
|---|---|
| route with only straight stretches | a straight path, still horizontal, A left, B right |
| start and finish at the same place (a closed loop) | not rotated; no NaN |
| route that folds over itself | drawn as it is; no assertion on readability (spec §8 question 1) |
| route without villages, terrible zones or field zones | empty lists, no error (AC-09) |
| zone boundary at distance 0 or at the route length | fraction 0 or 1 |
| two routes with the same lengths and bends but different climbs | identical paths |

## Definition of Done

- [ ] `route-map.test.ts` passes: repeatability, climbs ignored, second route, zone change vs object change
- [ ] `SIMPLIFY_SHARE` = 0.02 and `ARC_SAMPLE_ANGLE` are pinned by unit tests
- [ ] `src/core/route-map.ts` imports nothing from `phaser`
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean
