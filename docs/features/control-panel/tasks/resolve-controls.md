---
id: T6
title: "Add the control resolver and the held-control latch"
layer: "domain"
deps: ["T4"]
blocks: ["T14", "T16"]
acs: ["AC-08", "AC-09", "AC-19", "AC-20"]
files_hint: ["src/game/input/model/resolve-controls.ts", "src/game/input/model/resolve-controls.test.ts"]
owner: "Product owner"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T6 — Add the control resolver and the held-control latch

## Place in the sequence

- **Blocked by:** T4 — Add the window-phase machine and the pause window model · **Blocks:** T14 — Add the keyboard and touch input adapters, T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow · **Wave:** 2, after its dependencies.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to speed up, brake and steer with the keys shown on the key hint
> **So that** I can drive on a desktop
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** the car to ignore my controls while the on-board computer window is open or still shrinking
> **So that** I never drive by accident while reading a menu
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

Delivers the single `Controls` value from raw key or touch state: opposite steering cancels, nothing passes while the gate is shut, a held control counts only after one release.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   ├── model/resolve-controls.ts new   opposite steering cancels, held-control latch (brake over gas is `core`'s, ADR-0001)
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Input lifecycle | keys and fingers become one raw state; `blur` and `visibilitychange` → `hidden` clear it and open the pause; the latch holds every control at neutral until it has been seen released once | [ADR-0002](adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md) |
>
> — `sad.md §8, «Input lifecycle», verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 5: controls while the window shrinks, and a control held through it**
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Storage as browser storage
>     participant Core as core
>     Note over Shell: precondition, the window phase is start-open
>     Player->>Shell: presses the start button
>     Shell->>Storage: reads reduce motion
>     Storage-->>Shell: the saved setting
>     alt reduce motion is off
>         Shell-->>Player: the window shrinks in 0.3 seconds
>     else reduce motion is on
>         Shell-->>Player: the window fades in place in 0.15 seconds
>     end
>     loop while the window is open or moving
>         Player->>Shell: presses gas, brake, a steering control, a pedal, or the start button again
>         alt a driving control
>             Shell->>Shell: notes the control as held and passes neutral controls on
>         else the start button again
>             Shell->>Shell: ignores it and does not restart the motion
>         end
>         Note over Shell,Core: no step is taken, the wheel does not turn, no engine or braking sound plays
>     end
>     Note over Shell: the window has finished and the phase becomes driving
>     Shell->>Core: creates a fresh run state at zero speed, wheel centred
>     alt a control is still held from the motion
>         Shell->>Shell: keeps that control at neutral until it is released once
>         Player->>Shell: releases it, then presses it again
>         Shell->>Core: steps the model with the new press
>     else nothing was held
>         Shell->>Core: steps the model with the live controls
>     end
>     Note over Shell,Core: persists nothing
> ```
>
> — `sad.md §6, Critical flow 5, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. One place holds the rule «the car may move now» and every reader asks it, which makes AC-02, AC-09 and AC-19 to AC-23 plain unit tests. Not calling `update` is the pause, so `core` stays unaware of windows. The latch lives in `src/game/input/model/resolve-controls.ts` and is released per control when that control has been seen at rest once while the phase is `driving`. The page-lifecycle listeners (`blur`, `focus`, `visibilitychange`) move from `OnBoardComputer.ts` into the shell's one registration, which feeds the machine; returning to the page never resumes the run (B6). The reduce-motion setting is read when each shrink starts. The line of `docs/architecture-map.md` that lists «pause» among `core`'s duties is amended when this feature ships.
>
> — `adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md §Decision outcome, ADR-0002, abridged` · full text: [adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md](../adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-08 — error

> **Given** the car is driving
> **When** the Player holds gas and brake together, or holds steering left and steering right together
> **Then** the brake wins over the gas, and the two opposite steering keys cancel each other, so the wheel returns to the centre and the curvature indicator shows no turn
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-09 — error

> **Given** the Player holds the gas key while the browser tab loses focus or the page becomes hidden
> **When** the Player returns to the game
> **Then** the on-board computer window is already open on the pause window, the run did not advance while away, the held keys are treated as released, and after the Player resumes the car does not keep accelerating by itself and the Player must press the gas again
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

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

- [ ] Resolve raw state to `Controls`: left and right together give steering 0 — `resolve-controls.ts`
- [ ] When the phase machine does not accept car input, return neutral controls and note which controls are held — `resolve-controls.ts`
- [ ] The latch: a control held at the start of `driving` stays at neutral until it has been seen at rest once — `resolve-controls.ts`
- [ ] Tests for each rule and for a release on focus loss — `resolve-controls.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| gas held through the shrink | neutral until released once, then a new press counts |
| left and right together | steering 0, wheel to centre |
| focus lost with a key held | all raw state cleared, the control must be pressed again |

## Definition of Done

- [ ] unit tests for the cancel, the gate and the latch pass
- [ ] `src/game/input/model/` imports nothing from `phaser`
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
