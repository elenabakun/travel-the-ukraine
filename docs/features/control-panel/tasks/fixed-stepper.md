---
id: T2
title: "Add the fixed-step accumulator and prove the frame-rate independence"
layer: "domain"
deps: ["T1"]
blocks: ["T16"]
acs: ["AC-15"]
files_hint: ["src/core/stepper.ts", "src/core/stepper.test.ts"]
owner: "Product owner"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T2 — Add the fixed-step accumulator and prove the frame-rate independence

## Place in the sequence

- **Blocked by:** T1 — Add the driving model: Controls, DriveState and update(state, controls, dt) · **Blocks:** T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow · **Wave:** 2, after its dependencies.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to see my speed on the instrument screen and my turn on a temporary indicator
> **So that** I can see how my controls change the car
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Delivers the stepper that cuts frame time into whole 0.004 s steps and the test that the same controls give the same values at 30 and 144 frames per second.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> | Speed and curvature independent of frame rate | difference ≤ 0.1 kilometres per hour and ≤ 0.001 curvature after 10 s of the same controls drawn at 30 and at 144 frames per second (the simulation runs at a fixed step) | unit test of the speed-and-turn model |
>
> — `spec.md §6, NFR «Speed and curvature independent», verbatim` · full text: [spec.md](../spec.md)

> │   ├── stepper.ts          new      fixed-step accumulator, SIM_STEP, frame cap
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Time | seconds as numbers; the shell caps one frame at 0.1 s, the stepper turns frame time into whole steps of 0.004 s, the model never reads a clock | [ADR-0001](adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md) |
>
> — `sad.md §8, «Time», verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 8: reading speed and turn, the limits and any frame rate**
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     Note over Shell,Core: precondition, the phase is driving
>     Shell->>Core: steps with the frame time cut into whole fixed steps
>     Core-->>Shell: speed, smoothed wheel and curvature
>     alt speed would pass 160
>         Core-->>Shell: speed stays at 160 while gas is held
>     else speed would pass below zero
>         Core-->>Shell: speed stays at zero
>     end
>     alt the car stands or the steering is centred
>         Core-->>Shell: curvature is zero
>     else steering and speed above zero
>         Core-->>Shell: curvature in the steered direction, within the hardest turn on both sides
>     end
>     Shell-->>Player: shows the rounded whole-number speed, the arc lit up to it (green to 96, yellow to 128, red above) and the temporary turn readout
>     Note over Shell,Core: the same controls for the same time give the same values on a slow and a fast device
> ```
>
> — `sad.md §6, Critical flow 8, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. It is the only option that meets the spec's bound without relying on the frame rate dividing evenly into the step, and it keeps `core` pure and fixed-step as the architecture map says. `SIM_STEP`, the frame cap, the top speed, the gas, brake and coasting rates, the wheel smoothing time and the curvature rule are named exported constants, each with a unit test; a further test asserts that the largest rate × `SIM_STEP` is at most 0.1 km/h, so tuning the brake harder is caught.
>
> — `adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md §Decision outcome, ADR-0001, abridged` · full text: [adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md](../adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md)

> **Hard rule / risk:** | R2. `SIM_STEP` = 0.004 s, the 0.1 s frame cap and the 25-step maximum are derived in this design from spec §8's «about 4 s» to brake from 100 to 0 (25 km/h per second × 0.004 s = 0.1 km/h); the margin is zero, so a harder brake from R4's tuning fails the test; later road, hit and traffic rules make each step heavier and at most 25 steps run in a frame | Medium | the unit test of rate × step fails on a harder brake; when the road step lands, measure the cost and, if needed, keep the step fixed and, if it must change, supersede ADR-0001 and revisit the 0.1 km/h bound | Tech Lead |
>
> — `sad.md §11, R2, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-15 — domain invariant violation

> **Given** a run is running on any frame rate
> **When** the same controls are held for the same time on a slow device and on a fast device
> **Then** the speed and the curvature reached are the same on both, because the values follow the time and not the number of drawn frames
>
> — `spec.md §5, AC-15, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Write `SIM_STEP` = 0.004, the 0.1 s frame cap and a pure accumulator that returns the number of whole steps and keeps the remainder — `src/core/stepper.ts`
- [ ] Test: the same controls for 10 s at 30 fps and at 144 fps differ by ≤ 0.1 km/h and ≤ 0.001 curvature — `src/core/stepper.test.ts`
- [ ] Test: a frame of 1 s is capped to 0.1 s, so at most 25 steps — `src/core/stepper.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| frame time 0 or negative | no step, no error |
| frame longer than 0.1 s | capped at 0.1 s, at most 25 steps |
| remainder of a frame | carried to the next frame, never lost |

## Definition of Done

- [ ] the 30 fps and 144 fps comparison test passes
- [ ] the cap and constants each have a unit test
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
