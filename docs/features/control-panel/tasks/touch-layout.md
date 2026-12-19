---
id: T7
title: "Add the touch layout: pad and pedal shapes, hit test, 70 CSS px floor"
layer: "domain"
deps: ["T9"]
blocks: ["T14"]
acs: ["AC-10", "AC-11"]
files_hint: ["src/game/input/model/touch-layout.ts", "src/game/input/model/touch-layout.test.ts"]
owner: "Product owner"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T7 — Add the touch layout: pad and pedal shapes, hit test, 70 CSS px floor

## Place in the sequence

- **Blocked by:** T9 — Add the interior layout places and the gauge geometry · **Blocks:** T14 — Add the keyboard and touch input adapters · **Wave:** 2, after its dependencies.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** steering pads under my left thumb and a brake and a gas pedal under my right thumb
> **So that** I can drive on a phone held in landscape
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Delivers the shapes a finger is tested against each frame, so a slid-off thumb simply stops matching.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> | Touch targets | ≥ 70 CSS px on the shorter side | geometry test of the touch layout (existing rule) |
>
> — `spec.md §6, NFR «Touch targets», verbatim` · full text: [spec.md](../spec.md)

>     │   ├── model/touch-layout.ts     new   pad and pedal shapes, hit test, 70 CSS px floor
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

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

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

- [ ] Pad and pedal shapes from the phone layout of `interior-layout.ts`, the touch zone larger than the painted pad — `touch-layout.ts`
- [ ] `hitTest(fingers)` returns which controls are down; a finger outside every shape matches nothing — `touch-layout.ts`
- [ ] Geometry test: every target ≥ 70 CSS px on its shorter side at the phone scale — `touch-layout.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| thumb slides off the pad | that finger no longer matches, the control is released |
| two fingers: pad and pedal | both controls count at once |
| finger between two shapes | matches nothing |

## Definition of Done

- [ ] the geometry test of the 70 CSS px floor passes
- [ ] hit tests pass for pads, pedals, multi-touch and slide-off
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
