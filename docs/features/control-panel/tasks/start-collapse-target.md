---
id: T5
title: "Switch the start screen to the phase machine and the centre-screen collapse target"
layer: "ui"
deps: ["T4", "T9"]
blocks: ["T16", "T17"]
acs: ["AC-01"]
files_hint: ["src/game/onboard/model/start-layout.ts", "src/game/onboard/model/start-screen.ts", "src/game/onboard/StartScreenView.ts", "src/game/onboard/OnBoardComputer.ts", "src/game/onboard/model/collapse.ts", "src/game/onboard/model/collapse.test.ts"]
owner: "Product owner"
estimate: "M"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T5 — Switch the start screen to the phase machine and the centre-screen collapse target

## Place in the sequence

- **Blocked by:** T4 — Add the window-phase machine and the pause window model, T9 — Add the interior layout places and the gauge geometry · **Blocks:** T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow, T17 — Wire the pause window and the page-lifecycle listeners · **Wave:** 2, after its dependencies.
- **Lane:** shares `src/game/onboard/model/collapse.ts` with T4 — serialized.

## Why (user story)

> **As a** Player
> **I want** the start screen to shrink into the car's dashboard and leave me sitting in the car
> **So that** I understand that the game has started and where I am
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

Delivers the shrink that ends exactly on the dashboard's centre-screen place instead of a corner.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   ├── OnBoardComputer.ts     changed  owns the phase machine; no page-lifecycle listeners (Race.ts registers them once)
>     │   └── model/start-screen.ts, StartScreenView.ts, model/start-layout.ts   changed  use the phase machine; collapse target is the centre-screen place
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> **Critical flow 1: start press to the first driven frame**
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Storage as browser storage
>     participant Core as core
>     Player->>Shell: presses the start button
>     Shell->>Storage: reads reduce motion
>     Storage-->>Shell: the saved setting
>     Note over Shell: the press unlocks browser audio and the window starts shrinking toward the centre-screen place
>     Player->>Shell: presses gas while the window shrinks
>     Shell-->>Player: ignored, and the press is remembered as held
>     Shell->>Core: creates a fresh run state at zero speed, wheel centred
>     Note over Shell: the window has finished shrinking and the car now accepts controls
>     Shell-->>Player: plays the engine start sound, then the idle engine
>     Player->>Shell: releases gas and presses it again
>     Shell->>Core: steps the model with gas held
>     Core-->>Shell: speed, wheel, curvature and run time
>     Shell-->>Player: redraws the panel and the engine rises in pitch
> ```
>
> — `sad.md §6, Critical flow 1, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. One place holds the rule «the car may move now» and every reader asks it, which makes AC-02, AC-09 and AC-19 to AC-23 plain unit tests. Not calling `update` is the pause, so `core` stays unaware of windows. The latch lives in `src/game/input/model/resolve-controls.ts` and is released per control when that control has been seen at rest once while the phase is `driving`. The page-lifecycle listeners (`blur`, `focus`, `visibilitychange`) move from `OnBoardComputer.ts` into the shell's one registration, which feeds the machine; returning to the page never resumes the run (B6). The reduce-motion setting is read when each shrink starts. The line of `docs/architecture-map.md` that lists «pause» among `core`'s duties is amended when this feature ships.
>
> — `adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md §Decision outcome, ADR-0002, abridged` · full text: [adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md](../adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md)

> **SCR-01 states** (manifest)
> | State | Trigger / condition | Components | Source-ref |
> |---|---|---|---|
> | default | the game has loaded and no run has started (AC-23: pause key or a hidden tab does nothing here) | `StartScreenView`, `centre-screen-frame` bezel, the control panel drawn behind and dimmed | «wireframe SCR-01 default» |
> | default, other language | the Player switched УКР / ENG (AC-04) | `StartScreenView` | same wireframe, strings from `uk.json` or `en.json` |
> | default, sound off | the Player turned sound off (AC-18) | the sound button in its muted look | same wireframe |
> | collapsing | the start button or the confirm key was pressed (AC-01, AC-02, AC-19) | the window shrinks onto the `centre-screen-frame` place in 0.3 s, and the control panel is fully visible behind it | «wireframe SCR-01 collapsing» |
> | collapsing, reduce motion | «Reduce motion» was on at the press (AC-01b) | the window fades out in place in 0.15 s | same wireframe, no growth |
> | error | the route could not be loaded (existing welcome-screen state, string `start.routeError`) | `StartScreenView` error line | unchanged by this feature |
> | loading | N/A: the route is bundled with the game, there is no wait the Player sees | | |
> | empty | N/A: the start screen always shows a route | | |
> |  dark space + control panel behind, dimmed #10161c 50%       |
> |   +------------------------------------------------------+   |
> |   |            Подорож Україною (title, yellow)          |   |
> |   |  Привіт! Сьогодні їдемо з {from} до {to}.            |   |
> |   |  [route card]                    Мета: ...           |   |
> |   |  {from} -> {to} · km             Керування: key table|   |
> |   |  РЕКОРД —:—   дорога: ...                            |   |
> |   |            [  ▶  ПОЇХАЛИ!  ]                         |   |
> |   |        УКР / ENG     (sound)     (settings)          |   |
> |   +------------------------------------------------------+   |
> |  window: left 130, top 80, 1340x740                          |
> |  dark space                                                  |
> |        [ window, shrinking, dimming fades 50% -> 0 ]         |
> |  [key hint]      ( wheel )                                   |
> |  ==== dashboard: cluster 0 km/h 100% ====  +---------+       |
> |                                            | target  |       |
> |                                            | 1150,650|       |
> |                                            +---------+       |
>
> — `screens.md §Screens, SCR-01, verbatim` · full text: [screens.md](../screens.md)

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

## Checklist

- [ ] The collapse target rectangle is the centre-screen place of the active layout from `interior-layout.ts` — `start-layout.ts`
- [ ] `OnBoardComputer.ts` owns the phase machine and has no page-lifecycle listeners — `OnBoardComputer.ts`
- [ ] `start-screen.ts` and `StartScreenView.ts` use the machine; delete `collapse.ts` and its test when nothing imports them — `src/game/onboard/model/`
- [ ] Test: the end rectangle of the shrink equals the place and size of the compact screen, desktop and phone — `start-layout` test

## Edge cases

| Case | Behaviour |
|---|---|
| phone layout | the target is left 1025, top 560, 320×190 |
| reduce motion on | the window fades in place and the computer is then in its place |
| start pressed twice | the shrink is not restarted |

## Definition of Done

- [ ] the end-rectangle test passes for desktop and phone
- [ ] `collapse.ts` is gone and nothing imports it
- [ ] `npm test` and `npm run lint` pass
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
