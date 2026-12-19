# Epic — control-panel

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Screens:** [screens.md](../screens.md) · **Test plan:** [test-plan.md](../test-plan.md) · **ADRs:** [adr/](../adr/) · **Data model, API:** none — no datastore and no backend

## Goal

After the start screen the Player finds themselves in a dark car with a complete control panel, drives it with keys or thumbs, reads a speed and a curvature that follow the controls and not the frame rate, and hears the car (spec §2).

## Scope

- **In:** the driving model and fixed stepper in `core`; the window-phase machine and pause window; the input adapters; the interior, gauges and compact screen views; the Race scene; the car mixer.
- **Out:** the road, scenery, holes and traffic; reflecting curvature on the scene; damage; the settings, navigator and result windows; finishing the route; tilt steering (spec §3).

## Task map

```mermaid
flowchart LR
    T1["T1 domain"]
    T2["T2 domain"]
    T3["T3 domain"]
    T4["T4 domain"]
    T5["T5 ui"]
    T6["T6 domain"]
    T7["T7 domain"]
    T8["T8 domain"]
    T9["T9 domain"]
    T10["T10 ui"]
    T11["T11 ui"]
    T12["T12 ui"]
    T13["T13 ui"]
    T14["T14 infra"]
    T15["T15 infra"]
    T16["T16 wiring"]
    T17["T17 wiring"]
    T18["T18 wiring"]
    T19["T19 tests"]
    T1 --> T2
    T4 --> T5
    T9 --> T5
    T4 --> T6
    T9 --> T7
    T8 --> T11
    T9 --> T11
    T10 --> T11
    T9 --> T12
    T10 --> T12
    T9 --> T13
    T10 --> T13
    T6 --> T14
    T7 --> T14
    T3 --> T15
    T1 --> T16
    T2 --> T16
    T5 --> T16
    T6 --> T16
    T11 --> T16
    T12 --> T16
    T13 --> T16
    T14 --> T16
    T4 --> T17
    T5 --> T17
    T16 --> T17
    T15 --> T18
    T16 --> T18
    T17 --> T18
    T17 --> T19
    T18 --> T19
```

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | Add the driving model: Controls, DriveState and update(state, controls, dt) | domain | — | `npm test` passes for `src/core/drive.test.ts`, with one unit test for every named default value |
| T2 | Add the fixed-step accumulator and prove the frame-rate independence | domain | T1 | the 30 fps and 144 fps comparison test passes |
| T3 | Add the pure car sound rules: engine rate, bus targets, braking class, pick-without-repeat | domain | — | unit tests for every constant and rule pass |
| T4 | Add the window-phase machine and the pause window model | domain | — | phase tests cover the 0.3 s ± 0.05 s and 0.15 s timings, the gate in every phase and each pause trigger |
| T5 | Switch the start screen to the phase machine and the centre-screen collapse target | ui | T4, T9 | the end-rectangle test passes for desktop and phone |
| T6 | Add the control resolver and the held-control latch | domain | T4 | unit tests for the cancel, the gate and the latch pass |
| T7 | Add the touch layout: pad and pedal shapes, hit test, 70 CSS px floor | domain | T9 | the geometry test of the 70 CSS px floor passes |
| T8 | Add the key-hint model: shown, then faded once gas and steering were both used | domain | — | unit tests pass |
| T9 | Add the interior layout places and the gauge geometry | domain | — | layout tests match `interior-ui.md` §3 and `onboard-computer.md` §2 |
| T10 | Add the control panel strings in Ukrainian and English | ui | — | both files carry the same keys |
| T11 | Draw the interior: dashboard, wheel, key hint, pads and pedals | ui | T8, T9, T10 | the built game draws the layers in the places of `interior-layout.ts` on desktop and phone (checked in the screenshot run) |
| T12 | Draw the compact on-board computer content | ui | T9, T10 | the built game shows the computer content in the centre-screen place (screenshot run) |
| T13 | Draw the speed gauge and the temporary curvature readout | ui | T9, T10 | the built game shows the arc, the number and the readout in the right places on desktop and phone (screenshot run) |
| T14 | Add the keyboard and touch input adapters | infra | T6, T7 | the scripted key press and touch reach `Controls` within 100 ms in the built game |
| T15 | Add the car mixer: buses, limiter, engine loop, start and braking sounds | infra | T3 | in the built game the start sound plays after the shrink and the idle follows (checked by ear on desktop and phone) |
| T16 | Wire the Race scene: loop, interior, input and the start-to-driving flow | wiring | T1, T2, T5, T6, T11, T12, T13, T14 | the screenshot run starts, shrinks and drives for 30 s with 0 console and page errors |
| T17 | Wire the pause window and the page-lifecycle listeners | wiring | T4, T5, T16 | the screenshot run opens and closes the pause window on a hidden tab |
| T18 | Wire the car sounds into the scene | wiring | T15, T16, T17 | start sound, idle, pitch rise and braking heard in the built game on desktop |
| T19 | Extend the scripted-browser run: timings, touch and clean console | tests | T17, T18 | the scripted run passes with 0 console and page errors for 30 s on desktop and phone |

## Risks / Hard rules

- `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003; ESLint and `src/core/smoke.test.ts` enforce it).
- The renderer never changes game state; every player-facing string comes from `src/content/i18n/`; `localStorage` is only read here.
- R2: the 0.004 s step has zero margin on the brake rate, so a harder brake fails the test by design (sad §11).
- R3 and R6 need a real phone before `/sdd:review`: the frame rate and audio on iOS Safari.
