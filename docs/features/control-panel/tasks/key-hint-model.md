---
id: T8
title: "Add the key-hint model: shown, then faded once gas and steering were both used"
layer: "domain"
deps: []
blocks: ["T11"]
acs: ["AC-05"]
files_hint: ["src/game/input/model/key-hint.ts", "src/game/input/model/key-hint.test.ts"]
owner: "Product owner"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T8 — Add the key-hint model: shown, then faded once gas and steering were both used

## Place in the sequence

- **Blocked by:** — · **Blocks:** T11 — Draw the interior: dashboard, wheel, key hint, pads and pedals · **Wave:** 1, first wave: nothing to wait for.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to speed up, brake and steer with the keys shown on the key hint
> **So that** I can drive on a desktop
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Delivers the rule that decides when the desktop key hint fades.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   ├── model/key-hint.ts         new   shown, then faded once gas and steering were both used
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> **Hard rule / risk:** | R4. The tuning numbers (about 12 s to 100 km/h, about 4 s to brake 100 to 0, coasting, curvature = steering × speed ÷ 160) are proposals not yet played (spec §8) | Medium | each is a named constant with a test; the owner tunes after the first playable build | Product owner |
>
> — `sad.md §11, R4, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-05 — happy path

> **Given** a run has begun on a desktop and the car stands still
> **When** the Player holds the gas key and then releases it
> **Then** the speed number rises from 0 while the key is held, the lit arc follows the number, the key hint fades out once both gas and steering have been used, as the interior design says, and after the release the speed falls slowly by itself at a fixed rate until it reaches exactly zero, so «the car stands» means a speed of exactly zero
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Model: hint visible at the start; faded once both gas and steering have been used; it does not return in this step — `key-hint.ts`
- [ ] Tests for gas only, steering only, both, and in either order — `key-hint.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| only gas used | hint stays |
| gas and steering in either order | hint fades |
| phone layout | the hint is never shown |

## Definition of Done

- [ ] unit tests pass
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
