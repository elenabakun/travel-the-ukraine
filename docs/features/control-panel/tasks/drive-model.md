---
id: T1
title: "Add the driving model: Controls, DriveState and update(state, controls, dt)"
layer: "domain"
deps: []
blocks: ["T2", "T16"]
acs: ["AC-05", "AC-06", "AC-07", "AC-08", "AC-13", "AC-14"]
files_hint: ["src/core/drive.ts", "src/core/drive.test.ts"]
owner: "Product owner"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T1 — Add the driving model: Controls, DriveState and update(state, controls, dt)

## Place in the sequence

- **Blocked by:** — · **Blocks:** T2 — Add the fixed-step accumulator and prove the frame-rate independence, T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow · **Wave:** 1, first wave: nothing to wait for.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to speed up, brake and steer with the keys shown on the key hint
> **So that** I can drive on a desktop
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** to see my speed on the instrument screen and my turn on a temporary indicator
> **So that** I can see how my controls change the car
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Delivers the pure model that turns the controls into speed, smoothed wheel and curvature.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> │   ├── drive.ts            new      Controls, DriveState, update(state, controls, dt), named constants
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Default values | every default (top speed, gas, brake, coasting, curvature rule, wheel smoothing, arc colour limits, step, frame cap) is a named exported constant with a unit test next to it | repo rule; spec §6 (the step and frame cap are design-derived, see R2) |
>
> — `sad.md §8, «Default values», verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 6: keyboard driving, braking and steering rules**
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     Note over Shell: precondition, the phase is driving on the desktop layout
>     Player->>Shell: holds a key
>     Shell->>Shell: turns the held keys into steering, gas and brake values
>     alt left and right held together
>         Shell->>Shell: the two steering values cancel and steering is centred
>     end
>     Shell->>Core: steps the model with the Controls at each fixed step
>     alt gas held and brake not held
>         Core-->>Shell: speed rises, wheel ramps toward the key over 0.15 seconds
>     else brake held, with or without gas
>         Core-->>Shell: the brake wins and speed falls faster, held at zero and never below
>     else neither gas nor brake held
>         Core-->>Shell: speed falls slowly by itself until it is exactly zero
>     end
>     Shell-->>Player: redraws the number, the arc and the wheel
>     opt gas and steering have both been used
>         Shell-->>Player: fades the key hint out
>     end
> ```
>
> — `sad.md §6, Critical flow 6, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. It is the only option that meets the spec's bound without relying on the frame rate dividing evenly into the step, and it keeps `core` pure and fixed-step as the architecture map says. `SIM_STEP`, the frame cap, the top speed, the gas, brake and coasting rates, the wheel smoothing time and the curvature rule are named exported constants, each with a unit test; a further test asserts that the largest rate × `SIM_STEP` is at most 0.1 km/h, so tuning the brake harder is caught.
> The state is `{ speed, wheel, curvature, runSeconds }` with `Controls` `{ steering −1…1, gas 0…1, brake 0…1 }`. The wheel is a linear slew toward the steering input; the curvature is the smoothed wheel × speed ÷ 160, clamped to −1…1. Brake wins over gas: `update` ignores gas while brake is above 0 (AC-08 is a driving-model test; the input resolver keeps only the steering cancel and the latch). Speed is clamped to 0…160, falls by itself at the coasting rate and stops at exactly 0.
>
> — `adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md §Decision outcome, ADR-0001, verbatim` · full text: [adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md](../adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md)

> **Hard rule / risk:** | R2. `SIM_STEP` = 0.004 s, the 0.1 s frame cap and the 25-step maximum are derived in this design from spec §8's «about 4 s» to brake from 100 to 0 (25 km/h per second × 0.004 s = 0.1 km/h); the margin is zero, so a harder brake from R4's tuning fails the test; later road, hit and traffic rules make each step heavier and at most 25 steps run in a frame | Medium | the unit test of rate × step fails on a harder brake; when the road step lands, measure the cost and, if needed, keep the step fixed and, if it must change, supersede ADR-0001 and revisit the 0.1 km/h bound | Tech Lead |
>
> — `sad.md §11, R2, verbatim` · full text: [sad.md](../sad.md)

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

### AC-06 — happy path

> **Given** the car is driving at a speed above zero
> **When** the Player holds the brake key
> **Then** the speed falls faster than by releasing the gas alone, and it stops at zero and never becomes negative
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 — happy path

> **Given** the car is driving
> **When** the Player holds a steering key to the right and then to the left
> **Then** the steering wheel turns to the right and then to the left and moves linearly to the input in 0.15 seconds (± 0.05 s) so that a key press ramps and does not jump, and the curvature indicator shows a right turn and then a left turn computed from that same smoothed steering value; the saved steering-sensitivity setting is not applied in this step
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-08 — error

> **Given** the car is driving
> **When** the Player holds gas and brake together, or holds steering left and steering right together
> **Then** the brake wins over the gas, and the two opposite steering keys cancel each other, so the wheel returns to the centre and the curvature indicator shows no turn
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-13 — domain invariant violation

> **Given** the Player holds the gas for a long time
> **When** the speed reaches the top speed of 160 kilometres per hour
> **Then** the speed stays at 160 while the gas is held and never rises above it
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

### AC-14 — happy path

> **Given** the car drives and the Player holds a steering control
> **When** the speed rises while the steering is held
> **Then** the curvature indicator shows a growing turn in the steered direction, zero while the car stands still or the steering is centred, and never beyond the hardest turn in either direction
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Write `Controls`, `DriveState` `{ speed, wheel, curvature, runSeconds }` and `update(state, controls, dt)` — `src/core/drive.ts`
- [ ] Export every default as a named constant: top speed 160, gas, brake and coasting rates, wheel smoothing 0.15 s, curvature rule steering × speed ÷ 160, the 96 and 128 colour limits are left to T9 — `src/core/drive.ts`
- [ ] Brake wins over gas inside `update`; speed clamped to 0…160 and stopping at exactly 0; curvature clamped to −1…1 — `src/core/drive.ts`
- [ ] One test per constant and per rule, and a test that the largest rate × step is at most 0.1 km/h — `src/core/drive.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| gas and brake together | the brake wins, the gas is ignored |
| gas released at speed 0.05 | speed falls and ends at exactly 0, never below |
| steering ±1 at speed 160 | curvature stays within −1…1 |
| speed 0 with steering held | curvature is 0 |

## Definition of Done

- [ ] `npm test` passes for `src/core/drive.test.ts`, with one unit test for every named default value
- [ ] `src/core/` imports nothing from `phaser`
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
