---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "XS"
ticket: "docs/features/navigator/spec.md US-06, AC-03, AC-13, §6 Recomputation"
---

# 0001 — Build the route map once at load and pass it down

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Product owner, Claude (design session)

## Context

Three views draw the route map: the compact map on the dashboard, the large map of the Navigator tab, and the route card of the start screen. The spec requires that they always have the same shape, that the shape is computed 1 time per loaded route and 0 times per frame, and that a second route gets its map with no code change. The map is made from the parsed route (the `route-schema` feature's `Route`) by chaining the stretches, turning the path, and simplifying it; this is the only work that costs more than a few operations, and it never changes after the load.

## Decision drivers

- Spec AC-03: the same route always gives the same map; maps of routes that differ only in climbs are the same.
- Spec §6: Repeatability, 0 differences between 2 computations; Recomputation, 1 time per loaded route and 0 per frame, counted by an automated test.
- Spec AC-13: a second route needs no code change.
- Architecture map: navigator data lives in `core`; `core` is plain imports with «no registry, DI container, builders or repositories»; the shell loads the route once in `Boot`.

## Considered options

1. **Build once at load and pass the finished value down** — a pure `buildRouteMap(route)` in `src/core/route-map.ts` is called once in `Boot` after the route is parsed; the `RouteMap` value travels with the loaded route to the race scene and the start screen, and the three views only read it.
2. **A memoised lookup by route** — each view calls `routeMapOf(route)` when it needs the map, and a cache keyed by the route object makes the work happen once.

## Decision outcome

**Chosen:** Option 1. The «once per route» rule becomes visible in the code: the build function has one call site, so the test of the spec's Recomputation row is a count of calls to that function during a simulated run, and a view cannot trigger a second build by accident. Option 2 keeps the same cost but hides the guarantee in a cache: a view that holds a copy of the route silently builds again, and a test has to look into the cache to prove it.

## Consequences

**Positive**
- One call site and one value: the three views cannot show different shapes (spec AC-03).
- The build function is a plain pure function with a plain test; `core` gets no cache.

**Negative**
- `RouteLoad` and the scene data carry one more field, so `Boot.ts`, `Race.ts` and the start screen's model change.
- A view cannot be created without the map being passed in; the visual test mode must pass a test route's map.

**Neutral**
- If a later step lets the player pick a route, the build moves to the place where the choice is made; the views do not change.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §4, §5, §6
- Related ADR: [[0002-simplify-the-path-with-ramer-douglas-peucker-at-two-percent-of-its-box]]; route-schema [[../../route-schema/adr/0002-parse-each-route-file-once-into-one-normalised-route-in-core]]
