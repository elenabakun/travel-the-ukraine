---
id: T10
title: "Wire layout, RouteLoad and the start screen: open at load and after a drive, begin the run after the collapse"
layer: "wiring"
deps: ["T9", "T3", "T7"]
blocks: ["T11"]
acs: ["AC-06", "AC-08", "AC-15", "AC-16", "AC-04", "AC-05", "AC-07"]
files_hint: ["src/game/onboard/OnBoardComputer.ts", "src/game/scenes/", "src/main.ts", "src/game/scenes/Boot.ts"]
owner: "<TBD lead>"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T10 — Wire layout, RouteLoad and the start screen: open at load and after a drive, begin the run after the collapse

## Place in the sequence

- **Blocked by:** T9 — Wire pointer, touch and key input, focus outline and collapse drawing in the start screen view, T3 — Add layoutProfile: desktop or phone from the primary pointer, T7 — Add the start-screen model: buttons, route state, intents and hit areas · **Blocks:** T11 — Extend npm run shots to photograph the start screen for checks V25, V27 and V29 · **Wave:** 6.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to reach the start screen again after a drive, with the best time updated
> **So that** I can start another run from the same place
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

This task opens the window at game load and on return from a drive, begins the run only after the collapse, and keeps pause triggers out of the start screen. This task picks the layout before the Phaser game exists and hands the validated route, or a failure, to the on-board computer.

## Inlined context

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

> ```mermaid
> sequenceDiagram
>     autonumber
>     actor Player
>     participant Game as game (Phaser shell)
>
>     Note over Player,Game: Precondition: start screen open, no run going on
>     alt Player presses Esc or P
>         Player->>Game: key press
>     else window loses and regains focus
>         Player->>Game: blur then focus
>     else page is hidden and shown again
>         Player->>Game: visibility hidden then visible
>     end
>     Note over Game: the pause only exists while a run is going, so nothing opens
>     Game-->>Player: the start screen is unchanged and no run has started
> ```
>
> ```mermaid
> sequenceDiagram
>     autonumber
>     actor Player
>     participant Game as game (Phaser shell)
>     participant Core as core (rules)
>     participant Store as Browser storage
>
>     Note over Player,Game: Precondition: result screen or pause window is open after a run
>     Player->>Game: presses Menu on the result or Quit to menu in the pause
>     Game->>Store: reads the saved best time
>     Store-->>Game: best time including one set by the run that just ended
>     Game->>Core: checks the best time against the route version
>     Core-->>Game: best time or none
>     Game-->>Player: start screen already open, no collapse or expand animation
>     Note over Game: no run is in progress and the best-time line shows the current best
> ```
>
> — `sad.md §6, Flows 8 and 9, abridged` · full text: [sad.md](../sad.md)

> | Sound | A focus-move sound requested while audio is locked is dropped (AC-08). The sound of a press waits for that same press to unlock audio, then plays. Mute sets the master gain to 0 and leaves the saved volumes unchanged. Phaser unlocks on the first touch, mouse press or key press (`WebAudioSoundManager.js` in phaser 4.3.0). | `docs/sound-design.md` §10, §11, here |
> | Page lifecycle | The pause on `blur` and `visibilitychange` applies only while a run is going; on the start screen it does nothing and never starts a run (AC-15). | `docs/onboard-computer.md` §4, here |
>
> — `sad.md §8, Sound and Page lifecycle, verbatim` · full text: [sad.md](../sad.md)

> Decision override: audio is unlocked by the first touch, mouse press or key press anywhere on the page (Phaser's own unlock), and the press of «ПОЇХАЛИ!» or of any button also resumes audio and the sound of that press waits for it — rationale: spec AC-08. The map's wording ("resumed in the handler of «ПОЇХАЛИ!»", `docs/architecture-map.md` §Conventions, `docs/onboard-computer.md` §5) is therefore narrower than this design and is not edited by design.
>
> — `sad.md §1, decision override, verbatim` · full text: [sad.md](../sad.md)

> - **D6.** `Boot` loads and validates the route once and passes a `RouteLoad` value (`ready` with the route, or `failed`) to the on-board computer. The loader's error naming the file and the field goes to the console (see the §1 override); the screen shows only the plain message of AC-07, and «ПОЇХАЛИ!» is inactive.
>
> — `sad.md §5, D6, verbatim` · full text: [sad.md](../sad.md)

> - Reference layouts: desktop 1600×900, phone 1688×780 (844×390 CSS px at 2×); window rectangles in `docs/onboard-computer.md` §2.
>
> — `sad.md §2, Technical, verbatim` · full text: [sad.md](../sad.md)

> | Logging | Console only, no telemetry. A failed route load writes `console.error` naming the file and the field; the player sees only the plain message. | `docs/architecture-map.md` §Constraints (no telemetry), here |
> | Error handling | Route invalid or missing becomes a `RouteLoad` value `failed`: plain message `start.routeError`, start button inactive, no place names. Refused or failing storage falls back to defaults with no message. Invalid saved values are ignored and the defaults used (spec §6.1). Locked audio is silent with no error. | `docs/architecture-map.md` §Conventions (error handling), here |
>
> — `sad.md §8, Logging and Error handling, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** option 1. It follows how the player actually steers (thumbs or keys) and not how large the window is, so a small desktop window keeps the key table and a tablet gets touch controls. It is computed once, before `new Game`, so the canvas size never changes during a visit. A URL value `?layout=phone|desktop` overrides it for the visual test mode and for manual checks.
>
> — `adr/0001-pick-layout-from-primary-pointer-at-load.md, decision outcome, abridged` · full text: [adr/0001-pick-layout-from-primary-pointer-at-load.md](../adr/0001-pick-layout-from-primary-pointer-at-load.md)

> Decision override: route-load errors are not shown by the boot scene as the architecture map says; the player sees only the plain message of spec AC-07 and the full error (file and field) goes to the console — rationale: AC-07 requires a plain message with no place names. `docs/architecture-map.md` §Conventions (Error handling) is not edited by design.
>
> — `sad.md §1, decision override, verbatim` · full text: [sad.md](../sad.md)

`OnBoardComputer.ts` (roadmap step 8) and the race scene (steps 2–3) may not exist yet. If they do not, create a minimal `OnBoardComputer` with `openStart(animated)` and `onRunBegin` and a `startRun` stand-in that logs; do not invent the pause, result or settings content (other features).

Today `src/main.ts` exports `WIDTH = 1600`, `HEIGHT = 900` and creates the game with them; `Boot.ts` is a placeholder that draws the title. Route loading and validation come from route-schema-draft (`src/core/route/`, step 11); until it exists `Boot` passes a stand-in `ready` route from a small fixture.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-06 (US-03) — happy path

> **Given** the start screen is open and the route data is available
> **When** the Player presses «ПОЇХАЛИ!» («LET'S GO!») by mouse or touch, or presses `Enter` while it has the keyboard focus, which it has when the window opens
> **Then** the confirm menu sound plays, the window collapses into the compact on-board computer over 0.3 seconds, and when the collapse ends the run begins from place A with the car at 100% condition and the engine start sound plays for the car's condition
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-08 (US-03) — authorization

> **Given** the browser has not yet allowed the game to play sound because the Player has not acted on the page
> **When** the page loads and the start screen is shown
> **Then** the screen stays silent and shows no error, and the first key press or touch on the page allows sound; menu sounds of focus moves before that gesture are not played, and the press of «ПОЇХАЛИ!» always leaves sound allowed, so that the confirm sound and the engine start are audible
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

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

### AC-04 (US-02) — happy path

> **Given** the start screen is open on a desktop
> **When** the Player looks at the right side of the window
> **Then** the Player sees the heading «Мета» («Goal») with the sentence «Доїхати якнайшвидше і не розбити машину.» («Get there fast without wrecking the car.») and the heading «Керування» («Controls») with three rows: `W` or `↑` for gas, `S` or `↓` for brake, `A D` or `← →` for steering, with the same icons as the driving screen's key hint at 82% of its size
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05 (US-02) — happy path

> **Given** the start screen is open on a phone in landscape
> **When** the Player looks at the right side of the window
> **Then** the Player sees the same goal and, instead of the key table, two lines: «ліворуч — кермо, праворуч — педалі» («left thumb: steer, right thumb: pedals»)
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-07 (US-03) — error

> **Given** the route data cannot be loaded or is invalid
> **When** the start screen is shown
> **Then** the Player sees a plain message that the route cannot be loaded, «ПОЇХАЛИ!» is drawn inactive, and pressing it or `Enter` plays the unavailable-action menu sound and does not start a run; the greeting and the route card show no place names, length or road quality word
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `OnBoardComputer.openStart({animated:false})` at load and on return from the result or pause; refresh the best time — `OnBoardComputer.ts`
- [ ] Call the model’s `update(dt)` from the scene’s fixed-step update; when the collapse ends tell the race scene to begin the run (place A, car 100%) and play the engine start sound
- [ ] Resume Web Audio on any key/touch/mouse press and on every button press (Phaser unlock); stay silent before a gesture
- [ ] Make the pause on `blur`, `visibilitychange`, `Esc` and `P` apply only while a run is going
- [ ] Accept input to the car only after the collapse ends
- [ ] In `main.ts` read `readLayoutInputs(window)` → `layoutProfile` and create the game with `CANVAS[profile]`; replace the `WIDTH`/`HEIGHT` exports with the profile — `src/main.ts`
- [ ] `Boot` loads and validates the route once; on error `console.error` with file and field and pass `failed`; on success pass `ready(route)` — `src/game/scenes/Boot.ts`
- [ ] Hand the `RouteLoad` and the layout profile to the on-board computer

## Edge cases

| Case | Behaviour |
|---|---|
| Page hidden then visible on the start screen | Nothing changes; no run starts |
| Return from the result screen «Меню» | Window already open, no animation, best time updated |
| Audio locked at load | Silent, no error |
| Route invalid | `console.error` names file and field; the screen shows only the plain message |
| `?layout=phone` on a desktop | Phone canvas 1688×780 and thumb lines |
| Scale FIT | Aspect ratio kept for both sizes |

## Definition of Done

- [ ] Manual run: open → press «ПОЇХАЛИ!» → 0.3 s collapse → run begins with sound
- [ ] Blur/visibility/`Esc`/`P` on the start screen do nothing (model test plus a manual check)
- [ ] `npm run lint`, `npm test`, `npm run build` pass
- [ ] Build runs at both `?layout=` values with no console error on a valid route
- [ ] Invalid route: one `console.error` with file and field, the screen shows the plain message (check with `npm run shots`)
- [ ] Dependency rule holds: `game → core`, `game → content`; lint clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
