---
id: T12
title: "Draw the compact on-board computer content"
layer: "ui"
deps: ["T9", "T10"]
blocks: ["T16"]
acs: ["AC-03"]
files_hint: ["src/game/onboard/CompactScreenView.ts"]
owner: "Product owner"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T12 — Draw the compact on-board computer content

## Place in the sequence

- **Blocked by:** T9 — Add the interior layout places and the gauge geometry, T10 — Add the control panel strings in Ukrainian and English · **Blocks:** T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow · **Wave:** 2, after its dependencies.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** the full panel of the car — dashboard, instruments, wheel and the on-board computer — in the dark
> **So that** I feel I am in the driver's seat and can read my indicators
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Delivers the computer in its place showing run time, the best-time dash, the empty map, the gear icon and the music strip.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   ├── CompactScreenView.ts   new      run time, best-time dash, empty map, gear, music strip
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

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

## Checklist

- [ ] Run time `mm:ss` top left, `РЕКОРД —:—` or `BEST —:—` top right before a first finish — `CompactScreenView.ts`
- [ ] Empty map panel, gear icon, music strip place — `CompactScreenView.ts`
- [ ] Tapping the computer or the gear asks the phase machine to pause (wired in T17) — `CompactScreenView.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| no best time stored | the dash is shown |
| run time 0 | `00:00` |

## Definition of Done

- [ ] the built game shows the computer content in the centre-screen place (screenshot run)
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
