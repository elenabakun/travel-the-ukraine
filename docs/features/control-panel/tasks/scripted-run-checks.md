---
id: T19
title: "Extend the scripted-browser run: timings, touch and clean console"
layer: "tests"
deps: ["T17", "T18"]
blocks: []
acs: ["AC-01b", "AC-04", "AC-10", "AC-11"]
files_hint: ["scripts/shots.mjs", "scripts/e2e-start.mjs"]
owner: "Product owner"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T19 — Extend the scripted-browser run: timings, touch and clean console

## Place in the sequence

- **Blocked by:** T17 — Wire the pause window and the page-lifecycle listeners, T18 — Wire the car sounds into the scene · **Blocks:** — · **Wave:** 7, after its dependencies.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** the start screen to shrink into the car's dashboard and leave me sitting in the car
> **So that** I understand that the game has started and where I am
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** the full panel of the car — dashboard, instruments, wheel and the on-board computer — in the dark
> **So that** I feel I am in the driver's seat and can read my indicators
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** steering pads under my left thumb and a brake and a gas pedal under my right thumb
> **So that** I can drive on a phone held in landscape
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Delivers the scripted checks of the test plan that need the built game.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> | Time from a press on a control to its visible reaction: on desktop the steering wheel starting to turn after a steering key press; on a phone the pedal drawn pressed after a touch | ≤ 100 ms | timing test with a scripted key press on desktop and scripted touch on the phone layout, on the built game |
>
> — `spec.md §6, NFR «Time from a press», verbatim` · full text: [spec.md](../spec.md)

> | Console | 0 errors and 0 page errors from load to 30 s of driving | the screenshot script of the project |
>
> — `spec.md §6, NFR «Console», verbatim` · full text: [spec.md](../spec.md)

> | Frame rate while driving on a mid-range phone | ≥ 30 frames per second | measured on a real phone (open question D3 of the roadmap) |
>
> — `spec.md §6, NFR «Frame rate», verbatim` · full text: [spec.md](../spec.md)

> | Logging | `console.error` only for a failed asset or sound load, naming the file; no `console.info` in the run (the stand-in line in `Boot.beginRun` goes away); 0 errors in 30 s of driving | spec §6; [`docs/architecture-map.md`](../../architecture-map.md) §Conventions |
>
> — `sad.md §8, «Logging», verbatim` · full text: [sad.md](../sad.md)

> **Hard rule / risk:** | R3. Frame rate on a mid-range phone is not measured (spec §6; roadmap D3) | Medium | read it on a real phone before `/sdd:review`; the panel is about 20 sprites, two masked arcs and a few texts (`interior-ui.md` §7) | Product owner |
>
> — `sad.md §11, R3, verbatim` · full text: [sad.md](../sad.md)

> **Hard rule / risk:** | R6. Audio on iOS Safari starts only after a gesture and may suspend the context again after a page is hidden | Medium | the start press resumes the context (AC-18b); resume also resumes it; check on a real iPhone | Tech Lead |
>
> — `sad.md §11, R6, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01b — happy path

> **Given** the Player turned «Reduce motion» on and the start screen is open
> **When** the Player presses the start button
> **Then** the window fades out in place in 0.15 seconds instead of shrinking, the on-board computer is then in its dashboard place, and the controls and the engine start work only after the fade ends
>
> — `spec.md §5, AC-01b, verbatim` · full text: [spec.md](../spec.md)

### AC-04 — cross-context

> **Given** the Player chose the other interface language on the start screen
> **When** the run begins
> **Then** every word on the control panel — the labels of the instrument screen, the key hint and the time labels — is in that language, and the language chosen on the start screen is kept
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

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

- [ ] Script: start, shrink, 30 s of driving on desktop and phone layout, failing on a console or page error — `scripts/shots.mjs`
- [ ] Script: a key press and a touch show their reaction within 100 ms, 20 times each — `scripts/e2e-start.mjs`
- [ ] Script: reduce motion gives the 0.15 s fade; the other language is kept on the panel; a thumb slid off a pad releases it — `scripts/e2e-start.mjs`
- [ ] Save desktop and phone screenshots for the owner to compare with V18–V24 — `shots/`

## Edge cases

| Case | Behaviour |
|---|---|
| console error during the run | the script fails and names it |
| frame rate under 30 on the phone reading | recorded for the owner, not hidden |

## Definition of Done

- [ ] the scripted run passes with 0 console and page errors for 30 s on desktop and phone
- [ ] the 100 ms reaction check passes
- [ ] the frame-rate reading on a real phone is recorded before `/sdd:review`
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
