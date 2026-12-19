---
id: T13
title: "Open the start screen at load and after a drive, and begin the run when the collapse ends"
layer: "wiring"
deps: ["T11", "T12"]
blocks: ["T14"]
acs: ["AC-06", "AC-08", "AC-15", "AC-16"]
files_hint: ["src/game/onboard/OnBoardComputer.ts", "src/game/scenes/"]
owner: "<TBD lead>"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T13 — Open the start screen at load and after a drive, and begin the run when the collapse ends

## Place in the sequence

- **Blocked by:** T11 — Wire pointer, touch and key input, focus outline and collapse drawing in the start screen view, T12 — Create the game with the chosen layout and pass RouteLoad from Boot · **Blocks:** T14 — Extend npm run shots to photograph the start screen for checks V25, V27 and V29 · **Wave:** 6.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to reach the start screen again after a drive, with the best time updated
> **So that** I can start another run from the same place
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

This task opens the window at game load and on return from a drive, begins the run only after the collapse, and keeps pause triggers out of the start screen.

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

`OnBoardComputer.ts` (roadmap step 8) and the race scene (steps 2–3) may not exist yet. If they do not, create a minimal `OnBoardComputer` with `openStart(animated)` and `onRunBegin` and a `startRun` stand-in that logs; do not invent the pause, result or settings content (other features).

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

## Checklist

- [ ] `OnBoardComputer.openStart({animated:false})` at load and on return from the result or pause; refresh the best time — `OnBoardComputer.ts`
- [ ] Call the model’s `update(dt)` from the scene’s fixed-step update; when the collapse ends tell the race scene to begin the run (place A, car 100%) and play the engine start sound
- [ ] Resume Web Audio on any key/touch/mouse press and on every button press (Phaser unlock); stay silent before a gesture
- [ ] Make the pause on `blur`, `visibilitychange`, `Esc` and `P` apply only while a run is going
- [ ] Accept input to the car only after the collapse ends

## Edge cases

| Case | Behaviour |
|---|---|
| Page hidden then visible on the start screen | Nothing changes; no run starts |
| Return from the result screen «Меню» | Window already open, no animation, best time updated |
| Audio locked at load | Silent, no error |

## Definition of Done

- [ ] Manual run: open → press «ПОЇХАЛИ!» → 0.3 s collapse → run begins with sound
- [ ] Blur/visibility/`Esc`/`P` on the start screen do nothing (test on the model T9 plus a manual check)
- [ ] `npm run lint`, `npm test`, `npm run build` pass
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
