---
id: T17
title: "Add the scene test mode, the six shots with timing and the side-by-side sheet"
layer: "tests"
deps: ["T15", "T16"]
blocks: []
acs: ["AC-20", "AC-21"]
files_hint: ["src/game/scenes/Boot.ts", "src/game/scenes/Race.ts", "scripts/shots.mjs", "docs/features/scene-backdrop/_review/"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "todo"
step: ""
---

# T17 — Add the scene test mode, the six shots with timing and the side-by-side sheet

## Place in the sequence

- **Blocked by:** T15 — Load the surface file with the route and draw the backdrop in the race scene, T16 — Write the six reference scenes' roads as test route and surface files · **Blocks:** none · **Wave:** 10 (starts when its dependencies are done).
- **Lane:** shares a path with T15 — serialized.

## Why (user story)

> **As a** Player
> **I want** far ground to be drawn without flicker, seams or empty bands
> **So that** the view stays calm and as good as the reference scenes
>
> — `spec.md §4, US-09, verbatim` · full text: [spec.md](../spec.md)

This task produces the evidence on which the Product owner accepts the look.

## Inlined context

> In the test mode the shell loads a test route and its surface file, draws the scene with no objects at a scripted position, and the Product owner compares it with the reference image: the road, surface, ground, palette and distance checks are judged and the object checks are marked as left to scene-objects, not failed (AC-21).
>
> — `sad.md §6, flow F, verbatim` · full text: [sad.md](../sad.md)

> | Frame time of the backdrop on a desktop at 1600×900 | median not worse than the reference implementation for the same scene (93 ms for the broken road, 21 ms for the village, from `docs/visual-acceptance.md` §3); the backdrop is expected to be far faster | the screenshot run's timing of the six scenes |
>
> — `spec.md §6, row «Frame time of the backdrop on a desktop at 1600×900», verbatim` · full text: [spec.md](../spec.md)

> | R6. Test scenes in `src/content/test-routes/` must not become routes the shipped game can load or the route check rejects | Low | the folder is imported lazily by the visual test mode only; `checkRoutesFolder` is called on it by its own test | Tech Lead |
>
> — `sad.md §11, R6, verbatim` · full text: [sad.md](../sad.md)

> The game has a test mode that opens each of the six scenes: the same road plan, damage plan and object placement as `SCENES` in the reference implementation, with the camera at the start, at 1600×900, with no overlays (HUD off).
>
> — `docs/visual-acceptance.md` §3, abridged (objects are left to scene-objects) · full text: [visual-acceptance.md](../../../visual-acceptance.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-20 (US-09) — happy path

> **Given** a Player drives a stretch with textured ground and road
> **When** the car moves
> **Then** within the texture distance (260 m by default) every surface is textured with no visible seam, repeat or stair-step near the car, and beyond it each texture shows its plain far colour with no line where the change happens and no flicker
>
> — `spec.md §5, AC-20, verbatim` · full text: [spec.md](../spec.md)

### AC-21 (US-09) — domain invariant

> **Given** the first route with its surface file, with the six reference scenes' roads reproduced by test routes
> **When** the test mode draws each scene without any object and the checks are made side by side with the reference images
> **Then** the road shape, asphalt, repairs, road edges, markings, ground textures, palette and distance haze (checks V1 to V5, V8, V15 and V16 of the visual acceptance) are no worse than in the reference, and the checks that need objects (V6, V7, V9 to V14, V17) are marked as left to scene-objects, not as failed
>
> — `spec.md §5, AC-21, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `?scene=<name>`: import the test pair lazily, draw with no interior, window or objects, camera at the start — `Boot.ts`, `Race.ts`
- [ ] Six shots at 1600×900 with median frame time through the probe — `scripts/shots.mjs`
- [ ] Side-by-side sheet: V1–V5, V8, V15, V16 judged; V6, V7, V9–V14, V17 marked «left to scene-objects»
- [ ] Look at the moving drive shot for seams, repeats and flicker; hand the sheet to the Product owner

## Edge cases

| Case | Behaviour |
|---|---|
| Unknown scene name | normal game, one console warning |
| Reference images not present | shots still taken; comparison recorded as not done |
| Frame time over 93 ms or 21 ms | recorded as failed, not hidden |

## Definition of Done

- [ ] `npm run shots` writes the six scene shots and prints their timing
- [ ] The side-by-side sheet is filled and awaits the Product owner's marks
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
