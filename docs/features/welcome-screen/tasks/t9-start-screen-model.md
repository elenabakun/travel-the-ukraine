---
id: T9
title: "Add the start-screen model: buttons, route state, intents and hit areas"
layer: "app"
deps: ["T2", "T3", "T4", "T5", "T6", "T8"]
blocks: ["T10", "T12"]
acs: ["AC-01", "AC-03", "AC-06", "AC-07", "AC-09", "AC-13", "AC-14", "AC-15", "AC-16"]
files_hint: ["src/game/onboard/model/start-screen.ts", "src/game/onboard/model/start-screen.test.ts"]
owner: "<TBD lead>"
estimate: "L"
context_budget: "M"
status: "todo"
step: ""
---

# T9 — Add the start-screen model: buttons, route state, intents and hit areas

## Place in the sequence

- **Blocked by:** T2 — Add roadQualityWord to core from the terrible-zone length share, T3 — Add bestTimeFor to core: saved best time checked against route version, T4 — Add layoutProfile: desktop or phone from the primary pointer, T5 — Add the generic focus and press model for on-board computer windows, T6 — Add the collapse model: phase and progress advanced by update(dt), T8 — Add the preferences model: language, mute and the audio-unlock sound gate · **Blocks:** T10 — Draw the start screen: window, title, route card, goal and controls (desktop and phone), T12 — Create the game with the chosen layout and pass RouteLoad from Boot · **Wave:** 3.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to start the run with one large button or with `Enter`
> **So that** the drive begins immediately and with sound
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task is the whole logic of the screen in one Phaser-free object: what is shown, what each press does, and what is inactive.

## Inlined context

> **Chosen:** option 1. It keeps `core` as the game's rules (ADR-0003; the map and `docs/onboard-computer.md` §12 place focus and animation in the shell) while still giving the spec's automated criteria a Phaser-free home. The model holds the buttons with their focus order and inactive flags, the phase (open, collapsing, running), the collapse progress advanced by the scene's `update(dt)` and not by a Phaser tween (so a test steps a fake clock), and the intents a press produces (a menu sound to play, the run to start). Its inputs arrive as one plain object of functions (route result, settings, best time, sound, run starter): a function argument, not a container, so tests pass fakes and the screen can be built before its neighbours exist.
>
> — `adr/0002-drive-start-screen-from-a-phaser-free-model.md, decision outcome, abridged` · full text: [adr/0002-drive-start-screen-from-a-phaser-free-model.md](../adr/0002-drive-start-screen-from-a-phaser-free-model.md)

> - **D6.** `Boot` loads and validates the route once and passes a `RouteLoad` value (`ready` with the route, or `failed`) to the on-board computer. The loader's error naming the file and the field goes to the console (see the §1 override); the screen shows only the plain message of AC-07, and «ПОЇХАЛИ!» is inactive.
> - **D8.** The screen reads language, mute and best time through `src/game/storage/` and subscribes to changes there; it never touches `localStorage` itself.
> - **D9.** The route card draws the route map with the navigator's renderer (geometry from the route skeleton in `core`, drawing in `game`), with no player and no progress. Until the navigator exists, the card draws a plain stand-in rectangle.
>
> — `sad.md §5, D6, D8, D9, verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 1: open the game and start the run (US-01, US-03, AC-01, AC-03, AC-06, AC-08)**
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Game as game (Phaser shell)
>     participant Core as core (rules)
>     participant Content as content
>     participant Store as Browser storage
>
>     Player->>Game: opens the link
>     Game->>Content: loads the route and the uk and en strings
>     Game->>Core: validates the route
>     Core-->>Game: route ready
>     Game->>Store: reads settings and the saved best time
>     Store-->>Game: values, or nothing if storage is refused
>     Game->>Core: asks for the road word and checks the best time against the route version
>     Core-->>Game: road word and best time or none
>     Game-->>Player: window already open with title, greeting, route card, goal and controls, silent
>     Note over Player,Game: the first key press or touch allows sound, menu sounds start after it
>     Player->>Game: presses the start button or Enter
>     Note over Game: this press also allows sound if it was not allowed yet, the confirm sound waits for that
>     Game-->>Player: confirm sound and the window collapses into the compact on-board computer over 0.3 s
>     Note over Game: input to the car is accepted only after the collapse ends
>     Game->>Core: begins the run at place A with the car at 100 percent
>     Game-->>Player: engine start sound and the drive begins
> ```
>
> — `sad.md §6, Critical flow 1, abridged` · full text: [sad.md](../sad.md)

> **Critical flow 2: the route cannot be loaded (US-03, AC-07)**
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Game as game (Phaser shell)
>     participant Core as core (rules)
>     participant Content as content
>
>     Player->>Game: opens the link
>     Game->>Content: loads the route
>     Game->>Core: validates the route
>     Core-->>Game: route invalid, naming the file and the field
>     Note over Game: full error goes to the console, the screen keeps no route data
>     Game-->>Player: window open with a plain message, start button drawn inactive, no place names
>     Player->>Game: presses the start button or Enter
>     Note over Game: this press also allows sound if it was not allowed yet, the sound of a press waits for that
>     Game-->>Player: unavailable-action sound
>     Note over Game: no run begins
> ```
>
> — `sad.md §6, Critical flow 2, abridged` · full text: [sad.md](../sad.md)

> | Page lifecycle | The pause on `blur` and `visibilitychange` applies only while a run is going; on the start screen it does nothing and never starts a run (AC-15). | `docs/onboard-computer.md` §4, here |
>
> — `sad.md §8, Page lifecycle, verbatim` · full text: [sad.md](../sad.md)

> **D10 — touch targets are measured on the hit area.** (The figures below — 67 and 56 CSS px, 140 reference px, 1588×730 — are derived from the prototype and `docs/onboard-computer.md` §2, not taken from spec §6, which says only 70 CSS px.) The approved phone layout paints the primary button about 67 CSS px high and the language switch, sound button and settings button about 56 CSS px (computed from `prototypes/onboard/bk.js`, window 1588×730 from `docs/onboard-computer.md` §2, 0.5 CSS px per reference px). Each control therefore gets an invisible touch zone of at least 140 reference px (70 CSS px) on its shorter side around the unchanged painted button, as the steering pads already do (`docs/interior-ui.md` §5.7); the zones are spaced so they do not overlap, and the model exposes the rectangles for the test.
>
> — `sad.md §10, D10, abridged` · full text: [sad.md](../sad.md)

> | State | Trigger / condition | Components | Source-ref |
> |---|---|---|---|
> | route failed | AC-07: route data invalid or missing | Lettered text (plain message `start.routeError`), Primary button drawn inactive, no Route map, no place names, no length | wireframe C |
> | settings unavailable | AC-14: settings content missing | Secondary button + gear icon drawn inactive | as A, one button differs |
> | best time none | AC-03: no saved best time, or saved route version differs (spec §6.1) | Lettered text «РЕКОРД —:—» | as A, one line differs |
>
> — `screens.md, SCR-01 states «route failed», «settings unavailable», «best time none», verbatim` · full text: [screens.md](../screens.md)

Model inputs: `{ route: RouteLoad, bestTime(): number|null, preferences, settingsAvailable: boolean, startRun(), focus, collapse }`. Buttons in focus order: start, УКР/ENG, sound, settings. Hit rectangles per button are exposed for the phone layout and for the 70 CSS px test.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** a Player opens the game and the route data is available
> **When** the page has loaded
> **Then** the window is already open over the dimmed scene, with no opening animation, and shows the game title in accent yellow («Подорож Україною» in Ukrainian, «Travel the Ukraine» in English) and, below it, the greeting «Привіт! Сьогодні їдемо з <from> до <to>.» («Hi! Today we drive from <from> to <to>.») with the route's two place names in the current language; on the left, the route card with the route map with field patches, without the player and without progress, the line «<from> → <to> · <length> км» («<from> → <to> · <length> km»), the best-time line and the road quality word
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-03 (US-01) — cross-context

> **Given** the Player has finished the route before and a best time is saved for it
> **When** the start screen is shown
> **Then** the route card shows «РЕКОРД» followed by that time as minutes and seconds («BEST» in English), and when no best time is saved it shows «РЕКОРД —:—» («BEST —:—»)
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-06 (US-03) — happy path

> **Given** the start screen is open and the route data is available
> **When** the Player presses «ПОЇХАЛИ!» («LET'S GO!») by mouse or touch, or presses `Enter` while it has the keyboard focus, which it has when the window opens
> **Then** the confirm menu sound plays, the window collapses into the compact on-board computer over 0.3 seconds, and when the collapse ends the run begins from place A with the car at 100% condition and the engine start sound plays for the car's condition
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 (US-03) — error

> **Given** the route data cannot be loaded or is invalid
> **When** the start screen is shown
> **Then** the Player sees a plain message that the route cannot be loaded, «ПОЇХАЛИ!» is drawn inactive, and pressing it or `Enter` plays the unavailable-action menu sound and does not start a run; the greeting and the route card show no place names, length or road quality word
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-09 (US-03) — happy path

> **Given** the window has just opened
> **When** the Player has not touched any control
> **Then** the keyboard focus is on «ПОЇХАЛИ!» with a visible accent-yellow outline, `Tab`, `Shift+Tab` and the arrow keys move the focus through all buttons of the screen, each move plays the item-switch menu sound, `Enter` or `Space` presses the focused button and plays the button-press menu sound, and pressing it does only what that button does
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-13 (US-06) — happy path

> **Given** the start screen is open and the settings content is available
> **When** the Player presses the settings button
> **Then** the window shows the settings content, with «Назад» («Back») in place of the left column, and «Назад» or `Esc` returns to the start screen with the language and sound state as the Player left them
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

### AC-14 (US-06) — authorization (access to a part of the game that is not available)

> **Given** the start screen is open and the settings content is unavailable
> **When** the Player presses the settings button
> **Then** the button is drawn inactive, the unavailable-action menu sound plays, and the window stays on the start screen
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

### AC-15 (US-07) — domain invariant

> **Given** the start screen is open and no run is going on
> **When** the Player presses `Esc` or `P`, or the window loses and regains focus, or the page becomes hidden and visible again
> **Then** nothing changes: the pause never opens on the start screen and a run never starts by itself
>
> — `spec.md §5, AC-15, verbatim` · full text: [spec.md](../spec.md)

### AC-16 (US-07) — cross-context

> **Given** the Player is on the result screen or the pause window, having ended a run with the result screen's «Меню» («Menu»), or with «Вийти в меню» («Quit to menu») from the pause
> **When** the start screen is shown again
> **Then** the window is already open without any collapse or expand animation, no run is in progress, and the best-time line shows the best time saved so far, including one set by the run that has just ended
>
> — `spec.md §5, AC-16, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `RouteLoad = ready(route) | failed`; with `failed` the start button is inactive and the model exposes `message: "start.routeError"` and no place names, length or road word — `start-screen.ts`
- [ ] Model state for the card: from/to keys, length, `roadWord` (from `roadQualityWord`), `bestTime` (from `bestTimeFor`), refreshed on each `open()` — covers return from a drive
- [ ] Press start: intent `press`, then `collapse.start`; when the collapse ends call `startRun()` once (place A, 100% condition); engine-start intent after it; inactive start → `unavailable` and no run
- [ ] Settings: `settingsAvailable` false → inactive button, `unavailable`, stays on the screen; true → page `settings` with Back replacing the left column; Back or `Esc` returns with language and sound as left
- [ ] `Esc`, `P`, window blur/focus and page hide/show are ignored on the start screen: no state change, no run (AC-15)
- [ ] `open({animated:false})` for the return from a drive (AC-16); hit rectangles for each button (phone layout) exposed for tests, each ≥140 reference px on the shorter side, pairwise non-overlapping
- [ ] Unit tests per acceptance criterion above, on fakes

## Edge cases

| Case | Behaviour |
|---|---|
| Route failed, `Enter` pressed | `unavailable` sound, no run |
| Start pressed twice quickly | Second press ignored while collapsing |
| Settings content unavailable | Gear inactive, `unavailable`, screen unchanged |
| `Esc` on the settings page | Back to the start screen |
| `Esc` or `P` on the start page | Nothing changes |
| Best time saved for another route version | Shows «РЕКОРД —:—» |
| Return from a drive | Already open, no collapse or expand, best time refreshed |

## Definition of Done

- [ ] Unit tests cover AC-03, 06, 07, 09, 13, 14, 15, 16 on fakes (AC-01 content state included)
- [ ] Hit-rectangle test passes at the phone layout (≥140 reference px, no overlap)
- [ ] No `phaser` import in the model; lint clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
