---
id: T6
title: "Add the collapse model: phase and progress advanced by update(dt)"
layer: "domain"
deps: ["T1"]
blocks: ["T9"]
acs: ["AC-06", "AC-16"]
files_hint: ["src/game/onboard/model/collapse.ts", "src/game/onboard/model/collapse.test.ts"]
owner: "<TBD lead>"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T6 — Add the collapse model: phase and progress advanced by update(dt)

## Place in the sequence

- **Blocked by:** T1 — Allow Phaser-free model tests under src/game/**/model/ · **Blocks:** T9 — Add the start-screen model: buttons, route state, intents and hit areas · **Wave:** 2.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to start the run with one large button or with `Enter`
> **So that** the drive begins immediately and with sound
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task times the 0.3 s collapse and the gate that lets the run begin only after it ends, testable with a fake clock.

## Inlined context

> | Collapse into the compact on-board computer (default value) | 0.3 s, ease-out cubic; input to the car accepted only after it ends | visual test mode and a timer test of the animation |
> | Collapse with «Менше руху на екрані» («Reduce motion») on | fade in place over 0.15 s, no growing | visual test mode |
>
> — `spec.md §6, NFR rows Collapse, verbatim` · full text: [spec.md](../spec.md)

> **Chosen:** option 1. It keeps `core` as the game's rules (ADR-0003; the map and `docs/onboard-computer.md` §12 place focus and animation in the shell) while still giving the spec's automated criteria a Phaser-free home. The model holds the buttons with their focus order and inactive flags, the phase (open, collapsing, running), the collapse progress advanced by the scene's `update(dt)` and not by a Phaser tween (so a test steps a fake clock), and the intents a press produces (a menu sound to play, the run to start). Its inputs arrive as one plain object of functions (route result, settings, best time, sound, run starter): a function argument, not a container, so tests pass fakes and the screen can be built before its neighbours exist.
>
> — `adr/0002-drive-start-screen-from-a-phaser-free-model.md, decision outcome, abridged` · full text: [adr/0002-drive-start-screen-from-a-phaser-free-model.md](../adr/0002-drive-start-screen-from-a-phaser-free-model.md)

>         │   └── collapse.ts       phase and progress, advanced by update(dt); 0.3 s / 0.15 s as named constants
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

> | Reduced motion | With «Менше руху на екрані» on, the collapse is a 0.15 s fade in place. | `docs/onboard-computer.md` §3, §7.3 |
>
> — `sad.md §8, Reduced motion, verbatim` · full text: [sad.md](../sad.md)

Wireframe D (`screens.md`): the window rectangle (left 130, top 80, 1340×740 on desktop) shrinks and moves to the compact screen (left 1150, top 650, 380×210) while the dimming fades from 50% to 0. The view reads `progress`; the model only exposes it.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-06 (US-03) — happy path

> **Given** the start screen is open and the route data is available
> **When** the Player presses «ПОЇХАЛИ!» («LET'S GO!») by mouse or touch, or presses `Enter` while it has the keyboard focus, which it has when the window opens
> **Then** the confirm menu sound plays, the window collapses into the compact on-board computer over 0.3 seconds, and when the collapse ends the run begins from place A with the car at 100% condition and the engine start sound plays for the car's condition
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-16 (US-07) — cross-context

> **Given** the Player is on the result screen or the pause window, having ended a run with the result screen's «Меню» («Menu»), or with «Вийти в меню» («Quit to menu») from the pause
> **When** the start screen is shown again
> **Then** the window is already open without any collapse or expand animation, no run is in progress, and the best-time line shows the best time saved so far, including one set by the run that has just ended
>
> — `spec.md §5, AC-16, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Named constants `COLLAPSE_SECONDS = 0.3`, `COLLAPSE_REDUCED_SECONDS = 0.15` and an ease-out cubic function — `src/game/onboard/model/collapse.ts`
- [ ] Phases `open → collapsing → running`; `start({reduceMotion})`, `update(dt)` advances progress; `onEnd` fires exactly once when progress reaches 1; `acceptsCarInput()` is true only in `running`
- [ ] `openWithoutAnimation()` puts the model straight into `open` (return from a drive, AC-16) with progress 0 and no expand step
- [ ] Unit tests with a fake clock: 0.3 s and 0.15 s, ease-out values at 0 / 0.5 / 1, input gate, `onEnd` once, constants

## Edge cases

| Case | Behaviour |
|---|---|
| `update(dt)` with a large dt (tab was hidden) | Progress clamps at 1, `onEnd` fires once |
| Reduce motion on | Fade in place over 0.15 s, `scale` stays 1 |
| `start()` called twice | Second call ignored while collapsing |

## Definition of Done

- [ ] Fake-clock tests pass for 0.3 s, 0.15 s and the input gate
- [ ] Both durations are named constants with a test
- [ ] Model has no `phaser` import; lint clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
