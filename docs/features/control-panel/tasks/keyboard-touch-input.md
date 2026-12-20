---
id: T14
title: "Add the keyboard and touch input adapters"
layer: "infra"
deps: ["T6", "T7"]
blocks: ["T16"]
acs: ["AC-09", "AC-10", "AC-11"]
files_hint: ["src/game/input/KeyboardInput.ts", "src/game/input/TouchInput.ts"]
owner: "Product owner"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T14 — Add the keyboard and touch input adapters

## Place in the sequence

- **Blocked by:** T6 — Add the control resolver and the held-control latch, T7 — Add the touch layout: pad and pedal shapes, hit test, 70 CSS px floor · **Blocks:** T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow · **Wave:** 3, after its dependencies.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to speed up, brake and steer with the keys shown on the key hint
> **So that** I can drive on a desktop
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** steering pads under my left thumb and a brake and a gas pedal under my right thumb
> **So that** I can drive on a phone held in landscape
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Delivers the raw key and finger state that the resolver turns into `Controls`.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> | Time from a press on a control to its visible reaction: on desktop the steering wheel starting to turn after a steering key press; on a phone the pedal drawn pressed after a touch | ≤ 100 ms | timing test with a scripted key press on desktop and scripted touch on the phone layout, on the built game |
>
> — `spec.md §6, NFR «Time from a press», verbatim` · full text: [spec.md](../spec.md)

>     │   ├── KeyboardInput.ts          new   keys → raw state; cleared when the phase machine leaves driving
>     │   └── TouchInput.ts             new   active fingers → raw state, polled each frame
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Input lifecycle | keys and fingers become one raw state; `blur` and `visibilitychange` → `hidden` clear it and open the pause; the latch holds every control at neutral until it has been seen released once | [ADR-0002](adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md) |
>
> — `sad.md §8, «Input lifecycle», verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 7: touch driving, and a thumb that slides off**
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Browser as web browser
>     participant Core as core
>     Note over Shell: precondition, the phase is driving on the phone layout
>     loop each frame
>         Shell->>Browser: asks for the fingers that are down now
>         Browser-->>Shell: the active touches
>         Shell->>Shell: tests each finger against the pad and pedal shapes
>         Shell->>Shell: one Controls value, steering and a pedal may count together
>         Shell->>Core: steps the model with the Controls
>         Core-->>Shell: the next state
>         Shell-->>Player: draws a held pedal pressed and the panel
>     end
>     alt a thumb slides off its shape
>         Shell->>Shell: that finger no longer matches, the control counts as released
>     else the phone cancels the touch or the page becomes hidden
>         Browser-->>Shell: the touch is gone or the page is hidden
>         Shell->>Shell: the control counts as released
>     end
>     Shell-->>Player: the car stops steering or accelerating and the pedal is drawn up
> ```
>
> — `sad.md §6, Critical flow 7, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. One place holds the rule «the car may move now» and every reader asks it, which makes AC-02, AC-09 and AC-19 to AC-23 plain unit tests. Not calling `update` is the pause, so `core` stays unaware of windows. The latch lives in `src/game/input/model/resolve-controls.ts` and is released per control when that control has been seen at rest once while the phase is `driving`. The page-lifecycle listeners (`blur`, `focus`, `visibilitychange`) move from `OnBoardComputer.ts` into the shell's one registration, which feeds the machine; returning to the page never resumes the run (B6). The reduce-motion setting is read when each shrink starts. The line of `docs/architecture-map.md` that lists «pause» among `core`'s duties is amended when this feature ships.
>
> — `adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md §Decision outcome, ADR-0002, abridged` · full text: [adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md](../adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md)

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

### AC-10 — happy path

> **Given** a run has begun on a phone held in landscape
> **When** the Player looks at the screen and touches the pads
> **Then** the Player sees two round steering pads for the left thumb, the brake pedal with the STOP sign on the left and the tall gas pedal with the green chevrons on the right, no key hint, every touch target at least 70 CSS pixels across; a held pedal is drawn pressed; and steering and a pedal work at the same moment
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — error

> **Given** the Player holds a pad or a pedal with a thumb on a phone
> **When** the thumb slides off the control, the touch is cancelled by the phone, or the page becomes hidden
> **Then** that control is treated as released at once, and the car does not keep steering or accelerating
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Keys W/↑, S/↓, A/←, D/→ to raw state, cleared when the phase machine leaves `driving` — `KeyboardInput.ts`
- [ ] Each frame, read the active fingers and test them against `touch-layout.ts`; a cancelled touch or hidden page counts as released — `TouchInput.ts`
- [ ] Multi-touch: steering and a pedal at the same moment — `TouchInput.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| touch cancelled by the phone | released at once |
| key held while focus is lost | raw state cleared |
| both steering keys | passed on raw; the resolver cancels them |

## Definition of Done

- [ ] the scripted key press and touch reach `Controls` within 100 ms in the built game
- [ ] no listener leaks after the scene stops
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
