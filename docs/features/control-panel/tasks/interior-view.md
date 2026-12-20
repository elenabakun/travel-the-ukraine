---
id: T11
title: "Draw the interior: dashboard, wheel, key hint, pads and pedals"
layer: "ui"
deps: ["T8", "T9", "T10"]
blocks: ["T16"]
acs: ["AC-03", "AC-05", "AC-07", "AC-10"]
files_hint: ["src/game/interior/InteriorView.ts"]
owner: "Product owner"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T11 — Draw the interior: dashboard, wheel, key hint, pads and pedals

## Place in the sequence

- **Blocked by:** T8 — Add the key-hint model: shown, then faded once gas and steering were both used, T9 — Add the interior layout places and the gauge geometry, T10 — Add the control panel strings in Ukrainian and English · **Blocks:** T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow · **Wave:** 2, after its dependencies.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** the full panel of the car — dashboard, instruments, wheel and the on-board computer — in the dark
> **So that** I feel I am in the driver's seat and can read my indicators
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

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

Delivers the layered picture of the car and the wheel that follows the smoothed steering.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   ├── InteriorView.ts          new    layers back to front, wheel rotation, pressed pedals
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Time | seconds as numbers; the shell caps one frame at 0.1 s, the stepper turns frame time into whole steps of 0.004 s, the model never reads a clock | [ADR-0001](adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md) |
>
> — `sad.md §8, «Time», verbatim` · full text: [sad.md](../sad.md)

> **Hard rule / risk:** | R3. Frame rate on a mid-range phone is not measured (spec §6; roadmap D3) | Medium | read it on a real phone before `/sdd:review`; the panel is about 20 sprites, two masked arcs and a few texts (`interior-ui.md` §7) | Product owner |
>
> — `sad.md §11, R3, verbatim` · full text: [sad.md](../sad.md)

> **SCR-02 states** (manifest)
> | State | Trigger / condition | Components | Source-ref |
> |---|---|---|---|
> | default, desktop | the run has begun and the car stands at 0 (AC-03) | `InteriorView`: `dashboard`, `cluster-frame` with `gauge-arc-track`, `Gauges`, `steering-wheel`, `centre-screen-frame` with `CompactScreenView` and `centre-screen-map`, `key-hint-uk` or `key-hint-en`, `CurvatureReadout` | «wireframe SCR-02 desktop» |
> | default, phone | the same, on the phone layout (AC-10) | the same without the key hint, plus `touch-steer-left`, `touch-steer-right`, `pedal-brake`, `pedal-gas` | «wireframe SCR-02 phone» |
> | empty (best time) | no finish on this route yet (AC-03) | the best-time slot of `CompactScreenView` shows `РЕКОРД —:—` or `BEST —:—`, the map panel is drawn empty | in both wireframes |
> | accelerating | gas held (AC-05, AC-12) | `Gauges`: the number and `gauge-arc-speed` lit up to the speed with an angular mask | wireframe annotation |
> | colour bands | speed up to 96, up to 128, above 128 (AC-12) | green, yellow, red on the lit arc, the number rounded, 0 to 160 | wireframe annotation |
> | top speed | gas held at 160 (AC-13) | the number stays at 160, the arc full | wireframe annotation |
> | braking, coasting | brake held, or gas released (AC-05, AC-06) | the number and arc fall to 0 and stop there | wireframe annotation |
> | steering left or right | a steering key or pad held (AC-07, AC-14) | `steering-wheel` rotated by −0.5 to +0.5 rad, `CurvatureReadout` filled toward that side | «wireframe SCR-02 readout» |
> | steering centred | no steering, or both keys together (AC-08), or the car stands (AC-14) | the wheel at the centre, `CurvatureReadout` at zero | wireframe annotation |
> | key hint faded | gas and steering have both been used (AC-05) | `key-hint-*` fades out. It does not return in this step | wireframe annotation |
> | pedal pressed | a pedal is held on the phone (AC-10) | `pedal-brake` or `pedal-gas` drawn 4 px lower and slightly darker | wireframe annotation |
> | collapsing | the start window is shrinking over it (AC-01, AC-19) | the whole panel is already visible. The car is at 0 and the wheel is centred | see SCR-01 collapsing |
> | frozen | the pause window is open over it (AC-21) | the panel stays visible behind the dimming and does not react | see SCR-03 |
> | loading | N/A: the sprites are preloaded by `Boot` before the scene starts | | |
> | error | N/A: a failed sound or sprite load is only logged and nothing is shown (`sad.md` §8) | | |
> | | Desktop 1600×900 | Phone 1688×780 |
> |---|---|---|
> | Plate | centre x 800, y 535 to 585, 260×50 | centre x 844, y 450 to 500, 260×50 |
> | Dashboard edge below it | y 600 in the middle | y 510 in the middle |
> |                                                              |
> |          dark space outside the windscreen (plain #10161c)   |
> |                                                              |
> |                  +---------------------------+  <- y 535-585 |
> |                  | turn (temporary)   -0.42  |               |
> |                  |  [=====|          ]       |  CurvatureReadout
> |                  +---------------------------+               |
> |   .~~~~~~~~~~~~~~~~~~ dashboard edge y 600-640 ~~~~~~~~~~~~. |
> | +-----------+      +----------------+     +--------------+   |
> | | W / up gas|      | 54 km/h  100%  |     | 02:41 BEST —:|   |
> | | S / dn br.|      |  (arc)   (arc) |     |  [empty map] |   |
> | | A D steer |      +----------------+     | music  (gear)|   |
> | +-----------+   ( steering wheel, hub y 1000 )  +----------+  |
> |  key hint        x 590-1010, y 715-885         x 1150-1530   |
> |  x 60-480                                       y 650-860    |
> |                   dark space                                 |
> |                +---------------------------+  <- y 450-500   |
> |                | turn (temporary)    0.00  |                 |
> |                +---------------------------+                 |
> |   .~~~~~~~~~~~~~~~ dashboard edge y 510-545 ~~~~~~~~~~~~~~~. |
> |  (<)   (>)       +--------------+      +---------+  [GAS]    |
> |  left  right     | 0 km/h  100% |      |centre   | [chevrons]|
> |  pads  x120,330  +--------------+      |screen   | [STOP]    |
> |  y 690  r 78     ( wheel hub y 860 )   +---------+  brake    |
> |                                         x 1025-1345 x1355 /1530|
>
> — `screens.md §Screens, SCR-02, verbatim` · full text: [screens.md](../screens.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 — happy path

> **Given** a run has begun on a desktop
> **When** the Player looks at the screen
> **Then** the Player sees a plain dark space outside the windscreen, the dashboard, the instrument screen with speed and condition 100%, the steering wheel, the on-board computer on the dashboard showing the time since the start of the run, the best time (a dash placeholder before the first finish), an empty map panel, the gear icon and the music strip place, and the desktop key hint, each in its place from the approved interior layout; no road, scenery or hole is drawn; and no touch pad or pedal is drawn
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-05 — happy path

> **Given** a run has begun on a desktop and the car stands still
> **When** the Player holds the gas key and then releases it
> **Then** the speed number rises from 0 while the key is held, the lit arc follows the number, the key hint fades out once both gas and steering have been used, as the interior design says, and after the release the speed falls slowly by itself at a fixed rate until it reaches exactly zero, so «the car stands» means a speed of exactly zero
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-07 — happy path

> **Given** the car is driving
> **When** the Player holds a steering key to the right and then to the left
> **Then** the steering wheel turns to the right and then to the left and moves linearly to the input in 0.15 seconds (± 0.05 s) so that a key press ramps and does not jump, and the curvature indicator shows a right turn and then a left turn computed from that same smoothed steering value; the saved steering-sensitivity setting is not applied in this step
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-10 — happy path

> **Given** a run has begun on a phone held in landscape
> **When** the Player looks at the screen and touches the pads
> **Then** the Player sees two round steering pads for the left thumb, the brake pedal with the STOP sign on the left and the tall gas pedal with the green chevrons on the right, no key hint, every touch target at least 70 CSS pixels across; a held pedal is drawn pressed; and steering and a pedal work at the same moment
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Layers back to front: dark space, dashboard, screens, wheel, key hint and touch controls, from `interior-layout.ts` — `InteriorView.ts`
- [ ] Wheel rotation = steering × 0.5 rad from the smoothed wheel of the state — `InteriorView.ts`
- [ ] Show the key hint on desktop only and fade it by the model of T8; show pads and pedals on the phone layout only — `InteriorView.ts`
- [ ] A held pedal is drawn 4 px lower and slightly darker — `InteriorView.ts`
- [ ] The view reads state and never changes it

## Edge cases

| Case | Behaviour |
|---|---|
| desktop layout | no pad or pedal is drawn |
| phone layout | no key hint is drawn |
| wheel input ±1 | the wheel turns ±0.5 rad |

## Definition of Done

- [ ] the built game draws the layers in the places of `interior-layout.ts` on desktop and phone (checked in the screenshot run)
- [ ] the view never writes to the state
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
