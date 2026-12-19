---
id: T16
title: "Wire the Race scene: loop, interior, input and the start-to-driving flow"
layer: "wiring"
deps: ["T1", "T2", "T5", "T6", "T11", "T12", "T13", "T14"]
blocks: ["T17", "T18"]
acs: ["AC-01", "AC-02", "AC-19", "AC-20"]
files_hint: ["src/game/scenes/Race.ts", "src/game/scenes/Boot.ts", "src/main.ts"]
owner: "Product owner"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow

## Place in the sequence

- **Blocked by:** T1 — Add the driving model: Controls, DriveState and update(state, controls, dt), T2 — Add the fixed-step accumulator and prove the frame-rate independence, T5 — Switch the start screen to the phase machine and the centre-screen collapse target, T6 — Add the control resolver and the held-control latch, T11 — Draw the interior: dashboard, wheel, key hint, pads and pedals, T12 — Draw the compact on-board computer content, T13 — Draw the speed gauge and the temporary curvature readout, T14 — Add the keyboard and touch input adapters · **Blocks:** T17 — Wire the pause window and the page-lifecycle listeners, T18 — Wire the car sounds into the scene · **Wave:** 4, after its dependencies.
- **Lane:** shares `src/game/scenes/Race.ts` with T17 and T18 — serialized.

## Why (user story)

> **As a** Player
> **I want** the start screen to shrink into the car's dashboard and leave me sitting in the car
> **So that** I understand that the game has started and where I am
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** the car to ignore my controls while the on-board computer window is open or still shrinking
> **So that** I never drive by accident while reading a menu
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

Delivers the one scene that runs the loop from load, with the panel drawn behind the start window and a fresh run at the end of the shrink.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   ├── Boot.ts         changed  preload only, then starts Race
>     │   (src/main.ts is also changed: it registers Race as well as Boot)
>     │   └── Race.ts         new      the one scene: loop, interior, on-board computer, input, mixer
>     │   ├── OnBoardComputer.ts     changed  owns the phase machine; no page-lifecycle listeners (Race.ts registers them once)
>     │   (Race.ts registers blur, focus and visibilitychange once and feeds the phase machine)
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Time | seconds as numbers; the shell caps one frame at 0.1 s, the stepper turns frame time into whole steps of 0.004 s, the model never reads a clock | [ADR-0001](adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md) |
>
> — `sad.md §8, «Time», verbatim` · full text: [sad.md](../sad.md)

> | Logging | `console.error` only for a failed asset or sound load, naming the file; no `console.info` in the run (the stand-in line in `Boot.beginRun` goes away); 0 errors in 30 s of driving | spec §6; [`docs/architecture-map.md`](../../architecture-map.md) §Conventions |
>
> — `sad.md §8, «Logging», verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 2: one frame while driving**
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     Player->>Shell: holds gas and a steering key, or thumbs on pad and pedal
>     Shell->>Shell: resolves the raw state to one Controls value (steering cancel, latch)
>     loop once for every fixed step that fits the frame time
>         Shell->>Core: steps the driving model with the Controls
>         Core-->>Shell: the next state: speed, smoothed wheel, curvature, run time
>     end
>     Shell->>Core: asks for the sound targets of that state
>     Core-->>Shell: engine rate, engine bus level, braking class
>     Shell-->>Player: redraws the arc, the number, the wheel and the readout, and sets the engine pitch and level
> ```
>
> — `sad.md §6, Critical flow 2, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. It is the only option that meets the spec's bound without relying on the frame rate dividing evenly into the step, and it keeps `core` pure and fixed-step as the architecture map says. `SIM_STEP`, the frame cap, the top speed, the gas, brake and coasting rates, the wheel smoothing time and the curvature rule are named exported constants, each with a unit test; a further test asserts that the largest rate × `SIM_STEP` is at most 0.1 km/h, so tuning the brake harder is caught.
>
> — `adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md §Decision outcome, ADR-0001, abridged` · full text: [adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md](../adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md)

> **Chosen:** Option 1. One place holds the rule «the car may move now» and every reader asks it, which makes AC-02, AC-09 and AC-19 to AC-23 plain unit tests. Not calling `update` is the pause, so `core` stays unaware of windows. The latch lives in `src/game/input/model/resolve-controls.ts` and is released per control when that control has been seen at rest once while the phase is `driving`. The page-lifecycle listeners (`blur`, `focus`, `visibilitychange`) move from `OnBoardComputer.ts` into the shell's one registration, which feeds the machine; returning to the page never resumes the run (B6). The reduce-motion setting is read when each shrink starts. The line of `docs/architecture-map.md` that lists «pause» among `core`'s duties is amended when this feature ships.
>
> — `adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md §Decision outcome, ADR-0002, abridged` · full text: [adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md](../adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md)

> **Hard rule / risk:** | R2. `SIM_STEP` = 0.004 s, the 0.1 s frame cap and the 25-step maximum are derived in this design from spec §8's «about 4 s» to brake from 100 to 0 (25 km/h per second × 0.004 s = 0.1 km/h); the margin is zero, so a harder brake from R4's tuning fails the test; later road, hit and traffic rules make each step heavier and at most 25 steps run in a frame | Medium | the unit test of rate × step fails on a harder brake; when the road step lands, measure the cost and, if needed, keep the step fixed and, if it must change, supersede ADR-0001 and revisit the 0.1 km/h bound | Tech Lead |
>
> — `sad.md §11, R2, verbatim` · full text: [sad.md](../sad.md)

> **Hard rule / risk:** | R3. Frame rate on a mid-range phone is not measured (spec §6; roadmap D3) | Medium | read it on a real phone before `/sdd:review`; the panel is about 20 sprites, two masked arcs and a few texts (`interior-ui.md` §7) | Product owner |
>
> — `sad.md §11, R3, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 — happy path

> **Given** the start screen is open on a desktop or a phone and the Player has not started a run
> **When** the Player presses the large start button or the confirm key
> **Then** the window shrinks in 0.3 seconds and ends exactly on the centre-screen place of the dashboard, at that place's size; the whole control panel is already visible behind it during the motion; and the car starts to react to the controls only after the shrinking ends
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — domain invariant violation

> **Given** the window is shrinking after the start press
> **When** the Player presses a gas, brake or steering control, or presses the start button again
> **Then** the car does not react, the shrinking is not restarted or doubled, and the run still begins once, when the shrinking ends
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-19 — domain invariant violation

> **Given** the on-board computer window is open (the start screen or the pause window) or its shrinking is not finished
> **When** the Player presses gas, brake or steering keys or touches the pads and pedals
> **Then** the car does not speed up, brake or turn, the wheel does not turn, and no engine or braking sound is played; and the controls start to work when the shrinking ends
>
> — `spec.md §5, AC-19, verbatim` · full text: [spec.md](../spec.md)

### AC-20 — domain invariant violation

> **Given** the Player held a gas, brake or steering key, or a thumb on a pad or pedal, during the shrinking of the window
> **When** the shrinking ends
> **Then** the run begins with the car standing at zero speed and the wheel centred, and each held control counts only after the Player releases it and presses it again
>
> — `spec.md §5, AC-20, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `Boot` preloads only, then starts `Race`; `main.ts` registers both; remove the stand-in `console.info` in `Boot.beginRun` — `Boot.ts`, `main.ts`
- [ ] `Race` draws the interior and the on-board computer from load, so the panel is visible behind the start window — `Race.ts`
- [ ] Each frame: cap the frame time, resolve controls through the gate, call the stepper and `update`, then render from the state — `Race.ts`
- [ ] At the end of the shrink create a fresh state at zero speed with the wheel centred — `Race.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| gas held during the shrink | car stays at zero; counts only after release and re-press |
| start pressed again | ignored |
| frame longer than 0.1 s | capped, at most 25 steps |

## Definition of Done

- [ ] the screenshot run starts, shrinks and drives for 30 s with 0 console and page errors
- [ ] the renderer never changes the state
- [ ] `npm test` and `npm run lint` pass
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
