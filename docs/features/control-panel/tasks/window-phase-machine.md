---
id: T4
title: "Add the window-phase machine and the pause window model"
layer: "domain"
deps: []
blocks: ["T5", "T6", "T17"]
acs: ["AC-01", "AC-01b", "AC-02", "AC-19", "AC-21", "AC-22", "AC-23"]
files_hint: ["src/game/onboard/model/window-phase.ts", "src/game/onboard/model/window-phase.test.ts", "src/game/onboard/model/pause-window.ts", "src/game/onboard/model/pause-window.test.ts", "src/game/onboard/model/collapse.ts", "src/game/onboard/model/collapse.test.ts"]
owner: "Product owner"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T4 — Add the window-phase machine and the pause window model

## Place in the sequence

- **Blocked by:** — · **Blocks:** T5 — Switch the start screen to the phase machine and the centre-screen collapse target, T6 — Add the control resolver and the held-control latch, T17 — Wire the pause window and the page-lifecycle listeners · **Wave:** 1, first wave: nothing to wait for.
- **Lane:** shares `src/game/onboard/model/collapse.ts` with T5 — serialized by the dependency.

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

> **As a** Player
> **I want** the run to freeze and the on-board computer window to roll out when I press the pause key, touch the computer, or leave the tab, and to roll back when I resume
> **So that** I never lose a drive when I look away
>
> — `spec.md §4, US-08, verbatim` · full text: [spec.md](../spec.md)

Delivers the one machine every reader asks «may the car move now», with the 0.3 s and 0.15 s timings and the pause triggers.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> | Window shrinking | 0.3 s ± 0.05 s (0.15 s fade with «Reduce motion») | unit test of the collapse timing (existing) |
>
> — `spec.md §6, NFR «Window shrinking», verbatim` · full text: [spec.md](../spec.md)

>     │   ├── model/window-phase.ts  new      grows out of collapse.ts (and collapse.test.ts): phases, triggers, car-input gate
>     │   ├── model/pause-window.ts  new      the pause window's one button and its keys
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Input lifecycle | keys and fingers become one raw state; `blur` and `visibilitychange` → `hidden` clear it and open the pause; the latch holds every control at neutral until it has been seen released once | [ADR-0002](adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md) |
>
> — `sad.md §8, «Input lifecycle», verbatim` · full text: [sad.md](../sad.md)

> | Reduce motion | read at the moment of the start press and of each resume; 0.3 s shrink or 0.15 s fade | `collapse.ts` today; `window-phase.ts` after this feature |
>
> — `sad.md §8, «Reduce motion», verbatim` · full text: [sad.md](../sad.md)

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

> **Hard rule / risk:** | R5. Browsers deliver `blur` and `visibilitychange` together or one after the other, so the pause could be requested twice | Low | a pause trigger counts only in the `driving` phase, so the second request changes nothing | Tech Lead |
>
> — `sad.md §11, R5, verbatim` · full text: [sad.md](../sad.md)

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

### AC-01b — happy path

> **Given** the Player turned «Reduce motion» on and the start screen is open
> **When** the Player presses the start button
> **Then** the window fades out in place in 0.15 seconds instead of shrinking, the on-board computer is then in its dashboard place, and the controls and the engine start work only after the fade ends
>
> — `spec.md §5, AC-01b, verbatim` · full text: [spec.md](../spec.md)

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

### AC-21 — happy path

> **Given** a run is going on and the Player drives
> **When** the Player presses the pause key, clicks or touches the on-board computer or its gear icon, leaves the tab, or the page loses focus
> **Then** the on-board computer rolls out from its dashboard place into the pause window, the run clock, the speed and the curvature stop at their values, all engine and braking sounds stop, and the driving controls do nothing
>
> — `spec.md §5, AC-21, verbatim` · full text: [spec.md](../spec.md)

### AC-22 — happy path

> **Given** the pause window is open
> **When** the Player presses «Продовжити» or the pause key
> **Then** the window rolls back into its dashboard place, and only when it has finished the run continues from the same values with the controls released, and the engine sound starts again at the current speed
>
> — `spec.md §5, AC-22, verbatim` · full text: [spec.md](../spec.md)

### AC-23 — error

> **Given** the start screen is open and no run is going on
> **When** the Player presses the pause key or leaves the tab
> **Then** nothing changes and no pause window opens
>
> — `spec.md §5, AC-23, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Grow `window-phase.ts` out of `collapse.ts`: phases start-open, collapsing, driving, expanding, paused; the 0.3 s shrink and 0.15 s fade; reduce motion read at each start — `src/game/onboard/model/window-phase.ts`
- [ ] A second start press does nothing; a pause trigger counts only in `driving`; the car-input gate is true only in `driving` — `window-phase.ts`
- [ ] Resume goes through expanding-back and the run continues only when the window has finished moving — `window-phase.ts`
- [ ] The pause window model: one button «Продовжити» and its keys (pause key and the button) — `src/game/onboard/model/pause-window.ts`
- [ ] Move the collapse tests into the phase tests and leave `collapse.ts` in place until T5 switches its users — `collapse.test.ts`, `window-phase.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| start pressed during the shrink | ignored, no restart, the run begins once |
| blur and hidden together | the second request changes nothing |
| pause key on start-open | nothing changes, no pause window |
| reduce motion on | 0.15 s fade in place instead of the 0.3 s shrink |

## Definition of Done

- [ ] phase tests cover the 0.3 s ± 0.05 s and 0.15 s timings, the gate in every phase and each pause trigger
- [ ] `src/game/onboard/model/` imports nothing from `phaser`
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
