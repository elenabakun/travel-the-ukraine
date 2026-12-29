---
id: T8
title: "Build the route map once in Boot and carry it with the loaded route"
layer: "wiring"
deps: ["T3"]
blocks: ["T9"]
acs: ["AC-13", "AC-14"]
files_hint: ["src/core/route-load.ts", "src/core/route-load.test.ts", "src/game/scenes/Boot.ts", "src/game/onboard/model/start-screen.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T8 — Build the route map once in Boot and carry it with the loaded route

## Place in the sequence

- **Blocked by:** T3 — Add buildRouteMap: chain the stretches into the simplified path with zone, village and field fractions · **Blocks:** T9 — Draw the fixed layers of RouteMapView: base line, zone colours, village dots and field patches, baked once · **Wave:** 3 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Route author
> **I want** every route to get its map from its description alone
> **So that** a new route needs no change to the game
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task makes a route load produce, in one place and once, the route summary, the map and the merged terrible stretches, and rejects an invalid route before any map exists.

## Inlined context

> **Chosen:** Option 1. The «once per route» rule becomes visible in the code: the build function has one call site, so the test of the spec's Recomputation row is a count of calls to that function during a simulated run, and a view cannot trigger a second build by accident. Option 2 keeps the same cost but hides the guarantee in a cache: a view that holds a copy of the route silently builds again, and a test has to look into the cache to prove it.
>
> — `adr/0001-*.md, Decision outcome, ADR-0001 «0001 — Build the route map once at load and pass it down», abridged` · full text: [adr/](../adr/)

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

> | Recomputation | the map's shape is computed 1 time per loaded route and 0 times per frame | automated test counting computations during a simulated run |
>
> — `spec.md §6, NFR, Recomputation, verbatim` · full text: [spec.md](../spec.md)

> Decision override: road quality follows the damage-level zone and replaces the count of holes and humps per 100 metre segment — rationale: the map is built from the first level of the route description only, and with the scene-rule spacings a good zone always scored so-so by the count, so green never appeared. This rule therefore supersedes the segment rule in the start-screen road word of the welcome-screen spec (AC-02) and in `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1, and the navigator line of route-schema-draft AC-22.
>
> — `spec.md §1, decision override, verbatim` · full text: [spec.md](../spec.md)

> export type RouteLoad = { status: 'ready'; route: RouteSummary } | { status: 'failed' };
>
> — `src/game/onboard/model/start-screen.ts, RouteLoad, verbatim (code, not an upstream artifact)`

> export function summariseRoute(fileName: string, raw: unknown): ParseResult {
>   const parsed = parseRoute(fileName, raw);
>   return parsed.ok ? { ok: true, route: summarise(parsed.route) } : parsed;
> }
>
> — `src/core/route-summary.ts, summariseRoute, verbatim (code, not an upstream artifact)`

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-13 (US-06) — happy path

> **Given** a Route author adds a second route description with different stretches and zones
> **When** the game loads that route
> **Then** the compact map, the large map and the route card show the second route's own shape, villages and colours, and no part of the game's code has been changed
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

### AC-14 (US-06) — error

> **Given** a route description that is invalid, with a missing or non-positive stretch length or a village beyond the end of the route
> **When** the game loads the route
> **Then** the route is rejected with the message of the route checks, no map is drawn from it, and the start screen shows that the route cannot be loaded
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `loadRoute(fileName, raw, build = buildRouteMap)` in `src/core/route-load.ts`: `parseRoute` once; on failure return the error (no map is built); on success return the summary, the `Route` (for the rows) and the `RouteMap` (the injected `build` lets a test count calls) — `src/core/route-load.ts`
- [ ] `RouteLoad` `ready` carries the map and the route next to the summary; `failed` stays as it is — `src/game/onboard/model/start-screen.ts`
- [ ] `Boot` calls `loadRoute` once, keeps `?route=broken` working, and passes the map on in the scene data — `src/game/scenes/Boot.ts`
- [ ] Tests: invalid route (zero or negative stretch length, village beyond the end) → rejected, no map built, `build` called 0 times; valid route → `build` called once, and 0 more times across a simulated run of fixed steps; a second route file → its own map with no code change — `src/core/route-load.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| stretch length zero or negative | rejected with the route checks' message; no map; the start screen says the route cannot be loaded |
| village beyond the end of the route | rejected; no map |
| `?route=broken` | still gives `failed` and the start screen error state |
| a second route file | its own map; no change to game code |

## Definition of Done

- [ ] `route-load.test.ts` passes: rejected routes build no map, a valid route builds exactly once, 0 builds per simulated frame
- [ ] `npm run build` and `npm run shots` run without a console error
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean
