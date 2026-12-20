---
id: T9
title: "Add the interior layout places and the gauge geometry"
layer: "domain"
deps: []
blocks: ["T5", "T7", "T11", "T12", "T13"]
acs: ["AC-03", "AC-10", "AC-12"]
files_hint: ["src/game/interior/model/interior-layout.ts", "src/game/interior/model/interior-layout.test.ts", "src/game/interior/model/gauge-geometry.ts", "src/game/interior/model/gauge-geometry.test.ts"]
owner: "Product owner"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T9 — Add the interior layout places and the gauge geometry

## Place in the sequence

- **Blocked by:** — · **Blocks:** T5 — Switch the start screen to the phase machine and the centre-screen collapse target, T7 — Add the touch layout: pad and pedal shapes, hit test, 70 CSS px floor, T11 — Draw the interior: dashboard, wheel, key hint, pads and pedals, T12 — Draw the compact on-board computer content, T13 — Draw the speed gauge and the temporary curvature readout · **Wave:** 1, first wave: nothing to wait for.
- **Lane:** own lane.

## Why (user story)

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

> **As a** Player
> **I want** to see my speed on the instrument screen and my turn on a temporary indicator
> **So that** I can see how my controls change the car
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Delivers every place in reference pixels for desktop and phone, and the arc angle, colour limits and rounding of the speed gauge.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   ├── model/interior-layout.ts new    reference-pixel places, desktop and phone
>     │   ├── model/gauge-geometry.ts  new    arc angle, colour limits 96 and 128, rounding, 0–160 clamp
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> **Critical flow 4: the panel behind the collapsing window, in the chosen language**
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Storage as browser storage
>     Note over Shell,Storage: precondition, the start screen is open and the language was chosen on it
>     Player->>Shell: presses the start button
>     Shell->>Storage: reads the saved language
>     Storage-->>Shell: the language
>     Shell->>Shell: picks the desktop or the phone layout fixed at load
>     Shell-->>Player: draws the dark space, dashboard, instruments, wheel and on-board computer behind the shrinking window
>     alt desktop layout
>         Shell-->>Player: draws the key hint and no pad or pedal
>     else phone layout
>         Shell-->>Player: draws the two steering pads and the two pedals and no key hint
>     end
>     Note over Shell: every label is in the chosen language and no road, scenery or hole is drawn
>     Note over Shell,Storage: persists nothing, the saved language is only read
> ```
>
> — `sad.md §6, Critical flow 4, verbatim` · full text: [sad.md](../sad.md)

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

### AC-10 — happy path

> **Given** a run has begun on a phone held in landscape
> **When** the Player looks at the screen and touches the pads
> **Then** the Player sees two round steering pads for the left thumb, the brake pedal with the STOP sign on the left and the tall gas pedal with the green chevrons on the right, no key hint, every touch target at least 70 CSS pixels across; a held pedal is drawn pressed; and steering and a pedal work at the same moment
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-12 — happy path

> **Given** a run has begun and the Player drives
> **When** the speed changes
> **Then** the instrument screen shows the exact speed as a number in kilometres per hour with its label and an arc lit up to the speed, green up to and including 96, yellow up to and including 128 and red above, the number rounded to a whole number, and the number never shows below 0 or above 160
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Places for dashboard, instrument screen, wheel hub, centre screen, key hint, pads, pedals and the curvature plate, desktop 1600×900 and phone 1688×780 — `interior-layout.ts`
- [ ] Gauge: arc angle from 144° to 396° for 0…160, green to and including 96, yellow to and including 128, red above, number rounded and clamped to 0…160 — `gauge-geometry.ts`
- [ ] Tests: each place against `interior-ui.md` §3 and each colour limit at its edge (96, 97, 128, 129) — the two test files

## Edge cases

| Case | Behaviour |
|---|---|
| speed 96 and 96.4 | green; the number shows 96 |
| speed 128.5 | red; the number shows 129 (rounded) |
| speed below 0 or above 160 | the number is clamped to 0 or 160 |

## Definition of Done

- [ ] layout tests match `interior-ui.md` §3 and `onboard-computer.md` §2
- [ ] gauge limit tests pass at every edge
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
