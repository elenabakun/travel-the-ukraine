---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "M"
ticket: "roadmap step 15"
---

# 0002 — Build one eased road profile in core from the route stretches

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Tech Lead and the Product owner, in the design walk

## Context

The route skeleton gives each stretch its own bend (left, right or none, with a radius) and climb or drop (a height change). Drawn as given, two neighbouring stretches would meet with a kink. The spec requires smooth joins (AC-02) and, at the same time, a bend that starts where the stretch starts (AC-01) and the exact total turn and height of every stretch.

## Decision drivers

- Spec AC-01 and AC-02; §6 default values: easing length 60 m for a bend, a half-cosine for a height, segment length 2 m.
- Spec §1: the surface follows the route and never changes how the road drives.
- Repo ADR-0003: framework-free `core`; the navigator and the later object layout read distances from the same route.

## Considered options

1. **A road profile built once in core** — samples every 2 m of heading, lateral position and height; the curvature ramps from the previous stretch's value over min(60 m, stretch length) beginning at the border, and the level reached is solved so the stretch's total turn is exactly length ÷ radius; heights follow a half-cosine over each stretch.
2. **Ease inside the route parser** — route-schema's `parseRoute` would return already eased stretches; one place for the road, but the route's own numbers (which feed the route version and the navigator) would be altered and a shipped feature changes.
3. **Easing in the renderer** — the shell smooths the projected road per frame; the road the objects stand on and the road drawn could differ, and nothing is unit-testable.

## Decision outcome

**Chosen:** Option 1 (an easing centred on the border was ruled out by AC-01: the bend would start about 30 m early). It satisfies AC-01 and AC-02 together and keeps one road for the renderer, the ground line (ADR-0003) and the later object layout. A stretch shorter than 60 m takes its own length as the window, so its curvature level may overshoot its radius (a hypothesis to measure on the first route; §11 R3 of the SAD).

## Consequences

**Positive**
- The turn and height at every stretch end equal the route's sums, tested by a unit test per constant and per join.
- The same profile answers «height of the road at this distance» for everyone.

**Negative**
- The lateral path differs slightly from the arcs the navigator map draws from the same route; only the heading at each stretch end agrees exactly.
- A very short stretch between two sharp bends can look sharper than its radius.

**Neutral**
- Changing the easing values changes the look of every route, not the route version (the version is computed from the route, not from the profile).

## Links

- Spec: [[../spec.md]] (AC-01, AC-02, §6)
- SAD: [[../sad.md]] §4, §5
- Related ADR: [[0003-give-objects-the-road-height-and-a-per-frame-ground-line]]
