---
id: T7
title: "Build the eased road profile from the route stretches"
layer: "domain"
deps: ["T3"]
blocks: ["T8", "T10"]
acs: ["AC-01", "AC-02"]
files_hint: ["src/core/scene/road-profile.ts", "src/core/scene/road-profile.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T7 — Build the eased road profile from the route stretches

## Place in the sequence

- **Blocked by:** T3 — Add the scene constants, the density defaults, the haze function and the slice plan · **Blocks:** T8 — Project the frame near to far and give the road height and the ground line, T10 — Compute the picture shift from the road ahead and the far tint of each half · **Wave:** 3 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** the road in front of me to bend, climb and drop exactly as the route says, with smooth joins between stretches
> **So that** the road looks like a real road and the one I drive is the one the route describes
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task produces the one road, smooth at every join and exact at every stretch end, that everything else is placed on.

## Inlined context

> **Chosen:** Option 1 (an easing centred on the border was ruled out by AC-01: the bend would start about 30 m early). It satisfies AC-01 and AC-02 together and keeps one road for the renderer, the ground line (ADR-0003) and the later object layout. A stretch shorter than 60 m takes its own length as the window, so its curvature level may overshoot its radius (a hypothesis to measure on the first route; §11 R3 of the SAD).
>
> — `adr/0002-build-one-eased-road-profile-in-core-from-the-route-stretches.md, Decision outcome, verbatim` · full text: [ADR-0002](../adr/0002-build-one-eased-road-profile-in-core-from-the-route-stretches.md)

> - A very short stretch between two sharp bends can look sharper than its radius.
>
> — `adr/0002-build-one-eased-road-profile-in-core-from-the-route-stretches.md, Consequences, negative, verbatim` · full text: [ADR-0002](../adr/0002-build-one-eased-road-profile-in-core-from-the-route-stretches.md)

> ├── road-profile.ts      buildRoadProfile(route) → samples every 2 m: heading, lateral position, height (ADR-0002)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> | R3. A stretch shorter than 60 m takes its own length as the easing window, so its curvature level may overshoot its radius ([ADR-0002](adr/0002-build-one-eased-road-profile-in-core-from-the-route-stretches.md)); the scene's lateral path differs slightly from the arcs the navigator map draws | Medium | a unit test lists the overshoot on the first route; the owner looks at it in the first playtest | Tech Lead |
>
> — `sad.md §11, R3, verbatim` · full text: [sad.md](../sad.md)

> `Stretch { from, to, length, turn: left|right|none, radius: number|null, slope: up|down|none, height: number|null }`; `Route.stretches`, `Route.lengthMetres`.
>
> — `src/core/route/route.ts`, abridged · full text: the source file

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** a route whose skeleton has a left bend and a right bend of different sharpness, a stretch that climbs, a stretch that drops and a straight, with two lanes
> **When** the Player looks at the scene at a place in each of these stretches
> **Then** the road bends to the left or to the right as sharply as the stretch says, rises or falls as the stretch says, shows two lanes of the route's lane width, and a bend that starts right in front of the car is seen to start there (the easing window of a join begins at the stretch border, never before it)
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 (US-01) — domain invariant

> **Given** two neighbouring stretches whose bends or climbs differ sharply, one of them shorter than the length over which the joins are eased
> **When** the road is drawn across their border
> **Then** the drawn road has no kink at the border, and at the end of every stretch it is at the height and has turned by the amount the route says for the stretches before it, so the road drawn is the road of the route; each stretch's total turn and height are kept exactly, also when the easing windows of two neighbouring borders overlap
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `buildRoadProfile(route)` → samples every 2 m of heading, lateral position and height
- [ ] Curvature ramps from the previous value over min(60 m, stretch length) starting at the border; solve the level so the total turn is length ÷ radius
- [ ] Height follows a half-cosine per stretch
- [ ] Tests per join: end turn and height equal the route sums, a stretch shorter than 60 m, two adjacent windows, no change before a border; list the overshoot on the first route

## Edge cases

| Case | Behaviour |
|---|---|
| Stretch shorter than 60 m | window is its own length; turn still exact |
| Stretch length not a multiple of 2 m | totals still exact at the end |
| Distance past the finish | no road; the last height holds |
| First stretch bends | the bend starts at distance 0 |

## Definition of Done

- [ ] Stretch totals equal the route's sums in a unit test, short stretches included
- [ ] No kink at any border: heading step between samples is bounded
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
