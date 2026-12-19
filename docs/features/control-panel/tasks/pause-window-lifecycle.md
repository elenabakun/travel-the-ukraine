---
id: T17
title: "Wire the pause window and the page-lifecycle listeners"
layer: "wiring"
deps: ["T4", "T5", "T16"]
blocks: ["T18", "T19"]
acs: ["AC-09", "AC-21", "AC-22", "AC-23"]
files_hint: ["src/game/scenes/Race.ts", "src/game/onboard/OnBoardComputer.ts", "src/game/onboard/PauseWindowView.ts", "docs/architecture-map.md"]
owner: "Product owner"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T17 — Wire the pause window and the page-lifecycle listeners

## Place in the sequence

- **Blocked by:** T4 — Add the window-phase machine and the pause window model, T5 — Switch the start screen to the phase machine and the centre-screen collapse target, T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow · **Blocks:** T18 — Wire the car sounds into the scene, T19 — Extend the scripted-browser run: timings, touch and clean console · **Wave:** 5, after its dependencies.
- **Lane:** shares `src/game/scenes/Race.ts` with T16 and T18 — serialized.

## Why (user story)

> **As a** Player
> **I want** the run to freeze and the on-board computer window to roll out when I press the pause key, touch the computer, or leave the tab, and to roll back when I resume
> **So that** I never lose a drive when I look away
>
> — `spec.md §4, US-08, verbatim` · full text: [spec.md](../spec.md)

Delivers the pause: triggers, the window with «Продовжити», resume, and the freeze.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   ├── model/pause-window.ts  new      the pause window's one button and its keys
>     │   ├── OnBoardComputer.ts     changed  owns the phase machine; no page-lifecycle listeners (Race.ts registers them once)
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Input lifecycle | keys and fingers become one raw state; `blur` and `visibilitychange` → `hidden` clear it and open the pause; the latch holds every control at neutral until it has been seen released once | [ADR-0002](adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md) |
>
> — `sad.md §8, «Input lifecycle», verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 3: pause and resume**
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     Player->>Shell: presses the pause key, taps the computer, or leaves the tab
>     Shell->>Shell: switches the window phase to expanding, then paused
>     Note over Shell: no more steps are taken, all car sounds stop, held controls count as released
>     Shell-->>Player: the on-board computer rolls out into the pause window
>     Player->>Shell: presses Продовжити or the pause key
>     Shell-->>Player: the window rolls back into its dashboard place
>     Note over Shell: the phase becomes driving only when the window has finished moving
>     Shell->>Core: continues from the same state with controls released
>     Shell-->>Player: the engine sound restarts at the current speed
> ```
>
> — `sad.md §6, Critical flow 3, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. One place holds the rule «the car may move now» and every reader asks it, which makes AC-02, AC-09 and AC-19 to AC-23 plain unit tests. Not calling `update` is the pause, so `core` stays unaware of windows. The latch lives in `src/game/input/model/resolve-controls.ts` and is released per control when that control has been seen at rest once while the phase is `driving`. The page-lifecycle listeners (`blur`, `focus`, `visibilitychange`) move from `OnBoardComputer.ts` into the shell's one registration, which feeds the machine; returning to the page never resumes the run (B6). The reduce-motion setting is read when each shrink starts. The line of `docs/architecture-map.md` that lists «pause» among `core`'s duties is amended when this feature ships.
>
> — `adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md §Decision outcome, ADR-0002, abridged` · full text: [adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md](../adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md)

> **Hard rule / risk:** | R5. Browsers deliver `blur` and `visibilitychange` together or one after the other, so the pause could be requested twice | Low | a pause trigger counts only in the `driving` phase, so the second request changes nothing | Tech Lead |
>
> — `sad.md §11, R5, verbatim` · full text: [sad.md](../sad.md)

> **SCR-03 states** (manifest)
> | State | Trigger / condition | Components | Source-ref |
> |---|---|---|---|
> | default | the pause key, a tap on the computer or its gear, a hidden tab or lost focus during a run (AC-09, AC-21) | `OnBoardComputer` window, the one primary button «Продовжити» with the play icon (`pause-window.ts`), the dimming `#10161c` at 50%, the frozen panel behind | «wireframe SCR-03 default» |
> | expanding | the window grows from the compact screen's place in 0.3 s, or fades in place in 0.15 s with reduce motion (AC-21) | the same, mid-motion. The window takes no input until it ends | like SCR-01 collapsing, in reverse |
> | resuming | «Продовжити» or the pause key was pressed (AC-22) | the window rolls back into its place, the car takes no input until it ends, then the run continues with controls released | like SCR-01 collapsing |
> | loading, empty, error | N/A: the window has one button and no data | | |
> | not available | on the start screen the pause key or a hidden tab does nothing (AC-23) | no pause window is drawn | see SCR-01 default |
> |  frozen control panel behind, dimmed #10161c 50%             |
> |   +------------------------------------------------------+   |
> |   |                                                      |   |
> |   |                                                      |   |
> |   |                [  ▶  Продовжити  ]                   |   |
> |   |                  (focus on this button)              |   |
> |   |                                                      |   |
> |   +------------------------------------------------------+   |
> |   window: left 130, top 80, 1340x740 (phone: 50, 25, 1588x730)|
>
> — `screens.md §Screens, SCR-03, verbatim` · full text: [screens.md](../screens.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 — error

> **Given** the Player holds the gas key while the browser tab loses focus or the page becomes hidden
> **When** the Player returns to the game
> **Then** the on-board computer window is already open on the pause window, the run did not advance while away, the held keys are treated as released, and after the Player resumes the car does not keep accelerating by itself and the Player must press the gas again
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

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

- [ ] Register `blur`, `focus` and `visibilitychange` once in `Race.ts` and feed the machine — `Race.ts`
- [ ] Pause window view with the one primary button «Продовжити» and the pause key — `PauseWindowView.ts`
- [ ] Resume: the window rolls back, the run continues from the same values with controls released — `Race.ts`
- [ ] Amend the line of `docs/architecture-map.md` that lists «pause» among `core`'s duties — `docs/architecture-map.md`

## Edge cases

| Case | Behaviour |
|---|---|
| tab hidden while gas is held | pause window open, held key released, gas must be pressed again |
| pause key on the start screen | nothing happens |
| blur then hidden | one pause |

## Definition of Done

- [ ] the screenshot run opens and closes the pause window on a hidden tab
- [ ] the architecture map no longer lists pause under `core`
- [ ] `npm test` and `npm run lint` pass
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
