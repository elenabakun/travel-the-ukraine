---
id: T16
title: "Write the six reference scenes' roads as test route and surface files"
layer: "tests"
deps: ["T6"]
blocks: ["T17"]
acs: ["AC-21"]
files_hint: ["src/content/test-routes/", "src/content/test-surfaces/", "src/core/surface/test-scenes.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "todo"
step: ""
---

# T16 — Write the six reference scenes' roads as test route and surface files

## Place in the sequence

- **Blocked by:** T6 — Check both content folders as pairs and write the first route's surface file · **Blocks:** T17 — Add the scene test mode, the six shots with timing and the side-by-side sheet · **Wave:** 6 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** far ground to be drawn without flicker, seams or empty bands
> **So that** the view stays calm and as good as the reference scenes
>
> — `spec.md §4, US-09, verbatim` · full text: [spec.md](../spec.md)

This task gives the side-by-side review the same roads and damage plans as the reference pictures.

## Inlined context

> What are the six reference scenes' roads expressed as route and surface files, given that the prototype draws them from random plans in its own units (AC-21)? Default now: six test routes are written by hand to reproduce each scene's bends, climbs and damage plan as closely as the route format allows, and any difference is recorded in the side-by-side sheet. — owner: Product owner, due: before the backdrop's side-by-side review
>
> — `spec.md §8, open question (default applies), verbatim` · full text: [spec.md](../spec.md)

> - The test scenes of AC-21 are test routes in `src/content/test-routes/` and `src/content/test-surfaces/`, checked by the same function, and loaded only in the visual test mode `?scene=<name>`.
>
> — `sad.md §4, verbatim` · full text: [sad.md](../sad.md)

> | R6. Test scenes in `src/content/test-routes/` must not become routes the shipped game can load or the route check rejects | Low | the folder is imported lazily by the visual test mode only; `checkRoutesFolder` is called on it by its own test | Tech Lead |
>
> — `sad.md §11, R6, verbatim` · full text: [sad.md](../sad.md)

> | sunflowers | 35 m average, 45 good, 60 terrible, 80 average |
> | crest | 150 good, 90 average |
> | village | 28 average, 40 terrible, 60 good |
> | forest | 60 average, 45 good, 80 terrible |
> | broken | 45 terrible, 30 average, 90 terrible, 40 average |
> | steppe | 70 average, 60 good, 50 terrible |
>
> — `docs/texture-guide.md` §4, damage plans, verbatim · full text: [texture-guide.md](../../../texture-guide.md)

> A route must have settlements that start at 0 and end at the route length, and each is a village zone on both sides. So a non-village scene needs a very short settlement at each end (for example 0–1 m) and a camera just past it.
>
> — `src/core/route/parse-zones.ts`, `checkSettlements` and `readLandscape`, abridged · full text: the source file

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-21 (US-09) — domain invariant

> **Given** the first route with its surface file, with the six reference scenes' roads reproduced by test routes
> **When** the test mode draws each scene without any object and the checks are made side by side with the reference images
> **Then** the road shape, asphalt, repairs, road edges, markings, ground textures, palette and distance haze (checks V1 to V5, V8, V15 and V16 of the visual acceptance) are no worse than in the reference, and the checks that need objects (V6, V7, V9 to V14, V17) are marked as left to scene-objects, not as failed
>
> — `spec.md §5, AC-21, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Translate the bends, climbs and zones of `SCENES` in `prototypes/scene-renderer/scene.html` (cm and per-segment curve) to metres and radii, one pair per scene
- [ ] Forest strips and patchwork as ground blocks on layers 0 and 1
- [ ] Test that all six pairs pass `checkSurfacesFolder` and the route check
- [ ] List every difference from the prototype for the side-by-side sheet

## Edge cases

| Case | Behaviour |
|---|---|
| A prototype road the route rules refuse | closest accepted road; difference recorded |
| Short damage plan | repeats as in the prototype |

## Definition of Done

- [ ] The six pairs pass the checks
- [ ] Differences are written down
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
