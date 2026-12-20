---
status: Draft
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-19"
feature_size: "M"
target_surfaces: [web-frontend]  # one surface: a static client-side browser game drawn on a Phaser canvas (§4). Read (never re-derived) by api/sequences/tasks/plan-tests/review → _shared/surfaces.md
---

# Software Architecture Document — control-panel

<!-- C4 Context (L1) lives inline in §3. C4 Container (L2) lives inline in §5. -->

## 1. Introduction and goals

**Intent.** After the start screen the Player must find themselves in the car: the whole control panel is drawn in the dark, the on-board computer sits in its place on the dashboard, every control moves the car and makes its sound, and the speed and the curvature are worked out from the controls by one rule that is the same on every device. This SAD describes how the start window's collapse, a small driving model, the panel view, the input adapter, the window-phase gate and the car sounds fit together so that the road scene of later features can read the same speed and curvature.

**Top-3 quality goals (1-liners; full scenarios in §10):**

1. **Same result on every device** — the speed and the curvature reached depend only on the controls and the time, never on the frame rate (spec AC-15).
2. **Controls that respond fast and never stick or leak** — a press shows on the panel within 100 ms; nothing moves the car while a window is open or moving; a lost focus or a slid-off thumb releases the control (spec AC-02, AC-09, AC-11, AC-19, AC-20).
3. **Smooth, clean running in the approved look** — at least 30 frames per second on a mid-range phone, 0 console errors in 30 s of driving, and a dashboard that looks no worse than the reference images.

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| Player | drives the car on a desktop browser or a phone held in landscape | No |
| Product owner | owns the painted art and the tuning numbers; plays the first build; accepts the visual bar | No |
| Future features (`scene-backdrop`, `hazards`, `vehicle`) | read the speed and the curvature this feature computes | No |
| Tech Lead | SAD approval | Yes |

Decision override: pause lives in the shell's window-phase machine, not in `core` — rationale: [ADR-0002](adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md); the line of `docs/architecture-map.md` that lists «pause» among `core`'s duties is amended by this feature.
Spec overrides carried forward (spec §1 ¶4): the panel is shown over a plain dark background, not over the approved scenes; this step is built before `scene-backdrop`, `hazards` and `vehicle` at the owner's request of 2026-12-19.

## 2. Constraints

**Technical.**
- Language: TypeScript 6.0.3 (pinned below 6.1 for `typescript-eslint`, repo ADR-0002); Node ≥ 22.12 for tooling.
- Framework: Phaser 4.3.0 on one canvas of 1600×900 (desktop layout) or 1688×780 (phone layout), chosen once at load (welcome-screen ADR-0001); Vite 8.4.4, Vitest 5.1.2, ESLint 10.17.0.
- Datastore: none new. The existing `travel.settings` key in `localStorage` is only read (language, mute, reduce motion).
- Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
- Audio: Web Audio through Phaser's sound manager; browsers start audio only after a user gesture.
- Targets: desktop browser with keyboard; phone in landscape with touch. Portrait is not drawn.

**Organisational.**
- Effort budget: the project's one weekend (`docs/idea-brief.md` §5), which this step shares with the road, holes and traffic steps; `control-panel` is sized M, and the spec asks for a playable first build before `/sdd:review`.
- Deadline: none stated in the spec; the gate is the owner's play-test of the first build (spec §7).
- Team: one owner-developer plus the Product owner as reviewer.

**Conventions.**
- [`docs/architecture-map.md`](../../architecture-map.md) §Conventions: update/render split, `Controls` as one value, audio unlock in the first player action, strings from `src/content/i18n/`, `*.test.ts` next to the code, named constants with a unit test for every default value.
- Specifications to follow: [`interior-ui.md`](../../interior-ui.md), [`onboard-computer.md`](../../onboard-computer.md) §2–§4, [`sound-design.md`](../../sound-design.md) §2, §3, §7, §11, [`game-design.md`](../../game-design.md) §3, [`visual-acceptance.md`](../../visual-acceptance.md) V18–V24.
- Errors: no silent defaults for bad data; a sound file that cannot be loaded is logged once with its name and the car goes on without that sound (§8).

**Regulatory / external.**
- None: a single-player client-side game with no accounts, no network input and no new stored data (spec §6.1).
- The licence and credits of the sounds are already handled by `CREDITS.md` next to the sounds.

## 3. Context and scope

The Player presses «ПОЇХАЛИ!» on the start screen, the window shrinks into the dashboard and the Player sits in a dark car with a complete panel. They drive with keys or thumbs and see their speed and their turn; they hear the engine and the brakes. Everything runs in the Player's browser; the only outside things are the browser's own capabilities and the static host that served the files.

<!-- brownfield: the start screen is already built (src/game/onboard/ with a Phaser-free model, src/game/input/model/layout-profile.ts, src/core/ route, best-time and road-quality functions, src/game/storage/); the interior sprites and the engine start, brake and engine-loop sounds are already in public/assets/; there is no driving model, no input adapter, no interior view, no audio mixer and no race scene yet. Read together with docs/architecture-map.md. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| Player | Person | presses keys or touches pads and pedals; reads the panel; hears the car |
| Web browser | System (external) | draws the canvas; delivers key, touch, blur and visibility events; plays audio only after a user gesture; keeps `localStorage` |
| GitHub Pages | System (external) | serves the built static files; nothing runs there |

**C4 Context (L1):**

```mermaid
C4Context
    title control-panel — System Context

    Person(player, "Player", "Drives the car on a desktop or a phone held in landscape")
    System(game, "Travel the Ukraine", "Static browser game. This feature adds the control panel, the driving model and the car sounds")
    System_Ext(browser, "Web browser", "Canvas, Web Audio, keyboard and touch events, page lifecycle, localStorage")
    System_Ext(pages, "GitHub Pages", "Serves the built static files")

    Rel(player, game, "Drives with keys or thumbs, reads the panel, hears the car")
    Rel(game, browser, "Draws, plays sound, reads input and page events")
    Rel(pages, browser, "Serves the files to")
```

## 4. Solution strategy

**Target surface:** `web-frontend` only — a static client-side page that the browser loads once; everything after runs in the browser, so server-rendered pages and a backend contract do not exist. UI architecture: all UI is drawn on the one Phaser canvas from the painted sprites and hand-lettered text, with no DOM UI framework (repo ADR-0001 and `docs/architecture-map.md` §Frontend / UI foundation). This is a standing constraint, not a new decision, so it has no ADR. Consequence: the canvas has no native focus or touch-target tree, so the key capture, the touch zones and the 70 CSS px minimum are built and tested by us (§5, §8).

**Top strategic choices (the seeds for ADRs):**

1. **Work out speed and curvature in `core` at a fixed step** — a pure `update(state, controls, dt)` in `src/core/drive.ts`, driven by a pure stepper at 0.004 s (a design-derived value, see R2), with the growing wheel turn inside it and the curvature computed from the wheel. Serves quality goal 1 and the road steps that will read the same values. → [ADR-0001](adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md)
2. **Gate the car with one window-phase machine in the shell** — start-open, collapsing, driving, expanding, paused; the step loop, the input adapter and the sound mixer all read it; `core` never learns what a pause is. Serves quality goal 2. → [ADR-0002](adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md)
3. **Play the car sounds through two buses and a limiter inside Phaser's audio graph** — pure sound rules in `core`, a thin mixer in the shell. Serves quality goal 3 and every later sound step. → [ADR-0003](adr/0003-route-car-sounds-through-engine-and-effects-buses-and-a-limiter-inside-phaser.md)
4. **Draw the panel with a view that only reads state, in one `Race` scene** — the interior, the on-board computer and the input adapter live in one scene from game load, because the dashboard must already be visible behind the start window; `Boot` only preloads. Fixed by `docs/architecture-map.md` and `interior-ui.md` §7, so no ADR.
5. **Read touch controls by polling the active fingers against the pad shapes each frame** — a thumb that slides off, a cancelled touch or a hidden page then simply stops counting (spec AC-11). Local to `src/game/input/`, so no ADR.

Each tactical decision in later sections should trace to one of these seeds. Tactical decisions that *contradict* a strategic choice are red flags — surface them in §11.

## 5. Building block view

The style is the repository's: a functional core with an imperative shell (repo ADR-0003). The pure parts — the driving model, the stepper, the sound rules, the window-phase machine, the control resolver and latch, the touch shapes, the gauge geometry, the key-hint model — are plain TypeScript with Vitest tests and no `phaser` import. Thin Phaser views and adapters draw them, read devices and play sounds. The race scene calls the pure step at a fixed rate and then renders from the state; the renderer never changes game state.

**Internal decomposition** (`new` = created by this feature, `changed` = edited):

```
src/
├── core/                                     pure, no phaser
│   ├── drive.ts            new      Controls, DriveState, update(state, controls, dt), named constants
│   ├── stepper.ts          new      fixed-step accumulator, SIM_STEP, frame cap
│   └── car-sound.ts        new      engine rate, bus targets, braking class, pick-without-repeat
├── content/i18n/           changed  uk.json, en.json: hud.*, keys.*, pause.go, pause.restart
└── game/
    ├── scenes/
    │   ├── Boot.ts         changed  preload only, then starts Race
    │   (src/main.ts is also changed: it registers Race as well as Boot)
    │   └── Race.ts         new      the one scene: loop, interior, on-board computer, input, mixer
    ├── onboard/
    │   ├── model/window-phase.ts  new      grows out of collapse.ts (and collapse.test.ts): phases, triggers, car-input gate
    │   ├── model/pause-window.ts  new      the pause keys (Esc, P) and the press tracker; the pause window itself is the start screen in its pause mode
    │   ├── OnBoardComputer.ts     changed  owns the phase machine; no page-lifecycle listeners (Race.ts registers them once)
    │   ├── CompactScreenView.ts   new      run time, best-time dash, empty map, gear, music strip
    │   └── model/start-screen.ts, StartScreenView.ts, model/start-layout.ts   changed  use the phase machine; collapse target is the centre-screen place
    │   (Race.ts registers blur, focus and visibilitychange once and feeds the phase machine)
    ├── interior/
    │   ├── model/interior-layout.ts new    reference-pixel places, desktop and phone
    │   ├── model/gauge-geometry.ts  new    arc angle, colour limits 96 and 128, rounding, 0–160 clamp
    │   ├── InteriorView.ts          new    layers back to front, wheel rotation, pressed pedals
    │   ├── Gauges.ts                new    the lit speed arc and the speed number
    ├── input/
    │   ├── model/resolve-controls.ts new   opposite steering cancels, held-control latch (brake over gas is `core`'s, ADR-0001)
    │   ├── model/touch-layout.ts     new   pad and pedal shapes, hit test, 70 CSS px floor
    │   ├── model/key-hint.ts         new   shown, then faded once gas and steering were both used
    │   ├── KeyboardInput.ts          new   keys → raw state; cleared when the phase machine leaves driving
    │   └── TouchInput.ts             new   active fingers → raw state, polled each frame
    └── audio/
        └── CarMixer.ts      new      buses and limiter, engine loop, start sound, braking sounds
```

**C4 Container (L2):**

```mermaid
C4Container
    title control-panel — Containers

    Person(player, "Player", "Drives with keys or thumbs")

    Container_Boundary(app, "Travel the Ukraine, in the browser") {
        Container(shell, "game shell", "TypeScript, Phaser 4", "Race scene, interior view, on-board computer with window phases, input adapter, car mixer")
        Container(core, "core", "TypeScript, no framework", "Controls, driving update, fixed stepper, car sound rules")
        Container(content, "content", "JSON, i18n", "uk and en strings, sound sets")
        Container(assets, "static assets", "WebP, WAV, MP3", "Interior sprites, engine, start and brake sounds")
    }

    ContainerDb(storage, "browser storage", "localStorage", "travel.settings: language, mute, reduce motion")
    System_Ext(browser, "Web browser APIs", "Canvas, Web Audio, key and touch events, page lifecycle")

    Rel(player, shell, "Presses keys, touches pads, reads the panel, hears the car")
    Rel(shell, core, "Calls update at a fixed step, reads state and sound targets")
    Rel(shell, content, "Reads strings and sound sets")
    Rel(shell, assets, "Loads sprites and sounds")
    Rel(shell, storage, "Reads language, mute and reduce motion")
    Rel(shell, browser, "Draws, plays audio, receives input and visibility events")
    Rel(core, content, "Types only")
```

## 6. Runtime view

**Critical flow 1: start press to the first driven frame** (spec AC-01, AC-02, AC-16, AC-18b, AC-20)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Storage as browser storage
    participant Core as core
    Player->>Shell: presses the start button
    Shell->>Storage: reads reduce motion
    Storage-->>Shell: the saved setting
    Note over Shell: the press unlocks browser audio and the window starts shrinking toward the centre-screen place
    Player->>Shell: presses gas while the window shrinks
    Shell-->>Player: ignored, and the press is remembered as held
    Shell->>Core: creates a fresh run state at zero speed, wheel centred
    Note over Shell: the window has finished shrinking and the car now accepts controls
    Note over Shell: the car stands in silence: the engine is not started (docs/engine-and-braking.md E1)
    Player->>Shell: releases gas and presses it again
    Shell-->>Player: the first gas press plays the engine start sound, then the idle engine (E2)
    Shell->>Core: steps the model with gas held
    Core-->>Shell: speed, wheel, curvature and run time
    Shell-->>Player: redraws the panel and the engine rises in pitch
```

**Critical flow 2: one frame while driving** (spec AC-05 to AC-08, AC-12 to AC-15, AC-17)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as core
    Player->>Shell: holds gas and a steering key, or thumbs on pad and pedal
    Shell->>Shell: resolves the raw state to one Controls value (steering cancel, latch)
    loop once for every fixed step that fits the frame time
        Shell->>Core: steps the driving model with the Controls
        Core-->>Shell: the next state: speed, wheel, curvature, run time
    end
    Shell->>Core: asks for the sound targets of that state
    Core-->>Shell: engine rate, engine bus level, braking class
    Shell-->>Player: redraws the arc, the number and the wheel, and sets the engine pitch and level
```

**Critical flow 3: pause and resume** (spec AC-09, AC-21, AC-22, AC-24)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as core
    Player->>Shell: presses the pause key, taps the computer, or leaves the tab
    Shell->>Shell: switches the window phase to expanding, then paused
    Note over Shell: no more steps are taken, all car sounds stop, held controls count as released
    Shell-->>Player: the on-board computer rolls out into the pause window
    Note over Shell,Player: the pause window is the start screen with «ПОЇХАЛИ ДАЛІ!» and a smaller «Почати знову»
    Player->>Shell: presses «ПОЇХАЛИ ДАЛІ!» or the pause key
    Shell-->>Player: the window rolls back into its dashboard place
    Note over Shell: the phase becomes driving only when the window has finished moving
    Shell->>Core: continues from the same state with controls released
    Shell-->>Player: a running engine plays the idle sound again at the current speed; a silent engine stays silent until the first gas press (E8)
    Player->>Shell: instead presses «Почати знову»
    Shell->>Core: drops the run; the start screen is open at once with no animation, the engine is silent (AC-24, E9)
```

**Critical flow 4: the panel behind the collapsing window, in the chosen language** (spec AC-01, AC-03, AC-04, AC-10)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Storage as browser storage
    Note over Shell,Storage: precondition, the start screen is open and the language was chosen on it
    Player->>Shell: presses the start button
    Shell->>Storage: reads the saved language
    Storage-->>Shell: the language
    Shell->>Shell: picks the desktop or the phone layout fixed at load
    Shell-->>Player: draws the dark space, dashboard, instruments, wheel and on-board computer behind the shrinking window
    alt desktop layout
        Shell-->>Player: draws the key hint and no pad or pedal
    else phone layout
        Shell-->>Player: draws the two steering pads and the two pedals and no key hint
    end
    Note over Shell: every label is in the chosen language and no road, scenery or hole is drawn
    Note over Shell,Storage: persists nothing, the saved language is only read
```

**Critical flow 5: controls while the window shrinks, and a control held through it** (spec AC-01b, AC-02, AC-19, AC-20)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Storage as browser storage
    participant Core as core
    Note over Shell: precondition, the window phase is start-open
    Player->>Shell: presses the start button
    Shell->>Storage: reads reduce motion
    Storage-->>Shell: the saved setting
    alt reduce motion is off
        Shell-->>Player: the window shrinks in 0.3 seconds
    else reduce motion is on
        Shell-->>Player: the window fades in place in 0.15 seconds
    end
    loop while the window is open or moving
        Player->>Shell: presses gas, brake, a steering control, a pedal, or the start button again
        alt a driving control
            Shell->>Shell: notes the control as held and passes neutral controls on
        else the start button again
            Shell->>Shell: ignores it and does not restart the motion
        end
        Note over Shell,Core: no step is taken, the wheel does not turn, no engine or braking sound plays
    end
    Note over Shell: the window has finished and the phase becomes driving
    Shell->>Core: creates a fresh run state at zero speed, wheel centred
    alt a control is still held from the motion
        Shell->>Shell: keeps that control at neutral until it is released once
        Player->>Shell: releases it, then presses it again
        Shell->>Core: steps the model with the new press
    else nothing was held
        Shell->>Core: steps the model with the live controls
    end
    Note over Shell,Core: persists nothing
```

**Critical flow 6: keyboard driving, braking and steering rules** (spec AC-05 to AC-08, including AC-06b and AC-07b)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as core
    Note over Shell: precondition, the phase is driving on the desktop layout
    Player->>Shell: holds a key
    Shell->>Shell: turns the held keys into steering, gas and brake values
    alt left and right held together
        Shell->>Shell: the two steering values cancel and steering is centred
    end
    Shell->>Core: steps the model with the Controls at each fixed step
    alt a steering key held
        Core-->>Shell: the wheel turns the longer the key is held, slower at speed, up to the lock of 0.75 turns (AC-07, W2 to W4)
    else the key released, or the opposite key pressed
        Core-->>Shell: the wheel returns to the centre at a fixed rate; with the opposite key it then turns the other way, the hold counted from zero (AC-07b, W5, W6)
    end
    alt gas held and brake not held
        Core-->>Shell: speed rises
    else brake held, with or without gas
        Core-->>Shell: the brake wins and speed falls faster, held at zero and never below; held 0.5 s above 30 km/h, the full brake grows the braking and stops the car 1 s later (AC-06b, B2 to B5)
    else neither gas nor brake held
        Core-->>Shell: speed falls slowly by itself until it is exactly zero
    end
    Shell-->>Player: redraws the number, the arc and the wheel
    opt gas and steering have both been used
        Shell-->>Player: fades the key hint out
    end
```

**Critical flow 7: touch driving, and a thumb that slides off** (spec AC-10, AC-11)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Browser as web browser
    participant Core as core
    Note over Shell: precondition, the phase is driving on the phone layout
    loop each frame
        Shell->>Browser: asks for the fingers that are down now
        Browser-->>Shell: the active touches
        Shell->>Shell: tests each finger against the pad and pedal shapes
        Shell->>Shell: one Controls value, steering and a pedal may count together
        Shell->>Core: steps the model with the Controls
        Core-->>Shell: the next state
        Shell-->>Player: draws a held pedal pressed and the panel
    end
    alt a thumb slides off its shape
        Shell->>Shell: that finger no longer matches, the control counts as released
    else the phone cancels the touch or the page becomes hidden
        Browser-->>Shell: the touch is gone or the page is hidden
        Shell->>Shell: the control counts as released
    end
    Shell-->>Player: the car stops steering or accelerating and the pedal is drawn up
```

**Critical flow 8: reading speed and turn, the limits and any frame rate** (spec AC-12 to AC-15)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as core
    Note over Shell,Core: precondition, the phase is driving
    Shell->>Core: steps with the frame time cut into whole fixed steps
    Core-->>Shell: speed, wheel and curvature
    alt speed would pass 160
        Core-->>Shell: speed stays at 160 while gas is held
    else speed would pass below zero
        Core-->>Shell: speed stays at zero
    end
    alt the car stands or the steering is centred
        Core-->>Shell: curvature is zero
    else steering and speed above zero
        Core-->>Shell: curvature in the steered direction, within the hardest turn on both sides
    end
    Shell-->>Player: shows the rounded whole-number speed, the arc lit up to it (green to 96, yellow to 128, red above)
    Note over Shell,Core: the same controls for the same time give the same values on a slow and a fast device
```

**Critical flow 9: the car sounds, mute and the browser's audio gesture** (spec AC-16 to AC-18b)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Storage as browser storage
    participant Browser as web browser
    participant Core as core
    Player->>Shell: presses the start button
    Shell->>Storage: reads mute
    Storage-->>Shell: the saved setting
    Shell->>Browser: resumes audio inside this press
    alt muted
        Note over Shell: no sound is played at any point and the car and panel work as usual
    else sound on
        Note over Shell: the window has finished shrinking: the car stands in silence
        Player->>Shell: presses the gas for the first time
        Shell-->>Player: plays the engine start sound, then the idle engine (E2)
        Note over Shell: when braking brings the car to a full stop the engine falls silent; the next gas press starts it again (E5)
        loop each frame while driving
            Shell->>Core: asks for the sound targets
            Core-->>Shell: engine rate, engine level, braking class
            Shell-->>Player: engine pitch rises with speed and is louder while gas is held
        end
        opt brake held 0.5 seconds or more at 30 kilometres per hour or more
            alt light braking
                Shell-->>Player: no braking sound
            else normal braking
                Shell-->>Player: plays a scrub
            else extreme braking
                Shell-->>Player: plays a quiet squeal
            end
        end
    end
    opt a sound file cannot be loaded
        Shell->>Shell: logs the file name once and goes on without that sound
    end
```

**Critical flow 10: losing focus, and a pause that does not apply** (spec AC-09, AC-21, AC-23)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Browser as web browser
    participant Core as core
    Player->>Browser: holds gas, then leaves the tab or the page loses focus
    Browser-->>Shell: blur or page hidden
    alt the phase is driving
        Shell->>Shell: clears every held key and finger and starts the pause (a hidden page opens the window with no animation)
        Note over Shell,Core: no step is taken while away and all car sounds stop
        Player->>Shell: comes back
        Shell-->>Player: the pause window is already open
        Player->>Shell: presses «ПОЇХАЛИ ДАЛІ!»
        Shell->>Core: continues from the same state with controls released
        Note over Shell: the held gas does not count and must be released and pressed again
    else the phase is collapsing or resuming
        Shell->>Shell: clears every held key and finger and keeps the pause until the move ends
        Note over Shell,Core: the car never gets control; the window rolls on into the pause window. A hidden page, also one that follows a blur (the usual order of a tab switch), ends the move at once and opens it
        Player->>Shell: comes back
        Shell-->>Player: the pause window is already open
    else the phase is expanding
        Shell->>Shell: clears every held key and finger; a blur changes nothing, a hidden page opens the pause window at once
    else the phase is start-open or paused
        Shell->>Shell: clears every held key and finger, changes no phase and opens no pause window
    end
    Note over Shell,Core: persists nothing
```

**AC and user-story coverage** (use-case pass, then AC pass)

| User story | Flows |
|---|---|
| US-01 | 1, 4, 5 |
| US-02 | 4 |
| US-03 | 1, 2, 6, 10 |
| US-04 | 4, 7 |
| US-05 | 2, 8 |
| US-06 | 1, 9 |
| US-07 | 1, 5 |
| US-08 | 3, 10 |

| AC | Shown by |
|---|---|
| AC-01 | flows 1, 4 |
| AC-01b | flow 5, the reduce motion branch |
| AC-02 | flows 1, 5, the start-button-again branch |
| AC-03, AC-04 | flow 4 |
| AC-05, AC-06, AC-06b, AC-07, AC-07b, AC-08 | flow 6 (the key-hint fade is its last step) |
| AC-09 | flow 10 (and flow 3) |
| AC-10, AC-11 | flow 7 (layout in flow 4) |
| AC-12, AC-13, AC-14, AC-15 | flow 8 (and flow 2) |
| AC-16, AC-16b, AC-17, AC-18, AC-18b | flow 9 (AC-16b: the braked-to-stop note) |
| AC-19, AC-20 | flow 5 (and flow 1) |
| AC-21, AC-22 | flow 3 (AC-21 also flow 10) |
| AC-23 | flow 10, the second branch |
| AC-24 | flow 3 (the restart branch; the engine is silent, E9) |

**Flagged for design (not changed here):**
- Flows 7, 9 and 10 use a `web browser` participant (events, touches, audio gesture). §5 shows the browser only as an external system in the container view, so the participant is declared in those diagrams and not in a building block.
- Flows 4 to 10 were added after flows 1 to 3 and follow the numbering, not the order of §4. Flows 1 to 3 are unchanged.
- No flow persists anything. The only storage step is a read, so these flows add no index for `data-model`.
- Resuming audio inside the start press (flow 9) is the point where iOS Safari may suspend audio again after a hidden page (R6).

## 7. Deployment view

Nothing new is deployed: the feature adds code and already-built assets to the static bundle that GitHub Pages serves from the default branch (`.github/workflows/ci.yml`, repo ADR-0001 and ADR-0002). Everything runs in the Player's browser; there is no server, no replica and no scaling step.

**Monitoring:**
- Metrics: none server-side. The checks are `npm run shots` (scripted start, collapse and 30 s of driving on desktop and phone, failing on a console or page error) and a frame-rate reading on a real phone (spec §6; open question D3 in `docs/open-questions.md`).
- Alerts: none; a failing `shots` run blocks the owner's review.
- Tracing: none; no telemetry (repo ADR-0002 removed the template's ping).

**Scaling thresholds:**
- Page weight: the preload gains the interior sprites already in `public/assets/images/interior/` and the engine, start and brake sounds; the project's assets total 4.5 MB (`docs/architecture-map.md`). No threshold is set by the spec; the owner's play-test on a phone is the check.
- Per-frame cost: at most 25 model steps in one frame (frame cap 0.1 s ÷ 0.004 s; both design-derived, not spec numbers); each step is a few arithmetic operations (§11 risk R2 tracks this when the road steps make the step heavier).

## 8. Crosscutting concepts

| Concept | Convention | Where defined |
|---|---|---|
| Logging | `console.error` only for a failed asset or sound load, naming the file; no `console.info` in the run (the stand-in line in `Boot.beginRun` goes away); 0 errors in 30 s of driving | spec §6; [`docs/architecture-map.md`](../../architecture-map.md) §Conventions |
| Error handling | a missing or undecodable sound is logged once and skipped, the car goes on; bad data throws and names the file and the field, as the route loader already does | repo conventions; here |
| Time | seconds as numbers; the shell caps one frame at 0.1 s, the stepper turns frame time into whole steps of 0.004 s, the model never reads a clock | [ADR-0001](adr/0001-run-the-driving-model-in-core-at-a-fixed-step.md) |
| Input lifecycle | keys and fingers become one raw state; `blur` and `visibilitychange` → `hidden` clear it and open the pause; the latch holds every control at neutral until it has been seen released once | [ADR-0002](adr/0002-gate-the-car-with-one-window-phase-machine-in-the-shell.md) |
| Audio | the first player action («ПОЇХАЛИ!») unlocks audio; mute follows the saved setting through Phaser's master mute node; car sounds go through the engine bus, the effects bus and the limiter | [ADR-0003](adr/0003-route-car-sounds-through-engine-and-effects-buses-and-a-limiter-inside-phaser.md); `sound-design.md` §11 |
| Internationalisation | uk and en; every player-facing string through `t(lang, key)` from `src/content/i18n/`, no literals in a scene (ESLint-enforced); the language chosen on the start screen is kept | `docs/architecture-map.md`; `interior-ui.md` §6 |
| Persistence | no new keys; `travel.settings` is only read here (language, mute, reduce motion) | `docs/architecture-map.md` §Datastores |
| Default values | every default (top speed, gas, brake, coasting, curvature rule, wheel smoothing, arc colour limits, step, frame cap) is a named exported constant with a unit test next to it | repo rule; spec §6 (the step and frame cap are design-derived, see R2) |
| Reduce motion | read at the moment of the start press and of each resume; 0.3 s shrink or 0.15 s fade | `collapse.ts` today; `window-phase.ts` after this feature |
| Events | none; direct function calls following the dependency rule | `docs/architecture-map.md` |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| 0001 | Run the driving model in core at a fixed step | Accepted | §4 |
| 0002 | Gate the car with one window-phase machine in the shell | Accepted | §4 |
| 0003 | Route car sounds through engine and effects buses and a limiter inside Phaser | Accepted | §4 |

ADR files live under `docs/features/control-panel/adr/`, named by the decision. (Numbers are per feature; the repository-level ADRs 0001–0003 are in `docs/adr/`.) Most other choices here are fixed by `docs/architecture-map.md`, the interior and sound specifications or a repo ADR, so they have no ADR of their own (§4 choices 4 and 5).

## 10. Quality requirements

**QG-1. Same result on every device**
- **When:** the same controls are held for 10 s with the model driven at 30 frames per second and at 144 frames per second.
- **Then:** the speed differs by at most 0.1 kilometres per hour and the curvature by at most 0.001 (spec §6: «difference ≤ 0.1 kilometres per hour and ≤ 0.001 curvature after 10 s of the same controls drawn at 30 and at 144 frames per second»).
- **How verify:** a Vitest unit test of `drive.ts` and `stepper.ts` that feeds both frame rates and compares; a second test asserts that the largest rate × `SIM_STEP` is at most 0.1 km/h, so a harder brake cannot break the bound unnoticed.

**QG-2. Controls that respond fast and never stick or leak**
- **When:** the Player presses a steering key on desktop, or touches a pedal on the phone layout; or a window is open or moving; or the tab loses focus while a control is held.
- **Then:** the wheel starts to turn, or the pedal is drawn pressed, within ≤ 100 ms; touch targets are ≥ 70 CSS px on the shorter side; while a window is open or moving the car, the wheel and the car sounds do not react (AC-19); a held control counts only after release and a new press (AC-20); a lost focus releases everything (AC-09, AC-11).
- **How verify:** the timing test with a scripted key press on desktop and a scripted touch on the phone layout, on the built game (spec §6); Vitest tests of `window-phase.ts`, `resolve-controls.ts` and `touch-layout.ts` (the geometry test of the touch layout).

**QG-3. Smooth, clean running in the approved look**
- **When:** the Player drives from load to 30 s of driving; the window shrinks; the game runs on a mid-range phone.
- **Then:** ≥ 30 frames per second while driving on a mid-range phone; 0 errors and 0 page errors from load to 30 s of driving; the window shrinking takes 0.3 s ± 0.05 s (0.15 s fade with «Reduce motion»); the dashboard, wheel, indicators and controls look no worse than the interior reference images.
- **How verify:** a frame-rate reading on a real phone (open question D3 in `docs/open-questions.md`); the `npm run shots` script (console and page errors, screenshots compared by the owner with `visual-acceptance.md` V18–V24 as far as they apply); the collapse timing test, reshaped into the window-phase test.

## 11. Risks and technical debt

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| R1. The bus routing sets `scene.sound.destination` before each sound is created, a Phaser internal that may change in an upgrade, and falls back to flat sound if the browser has no Web Audio | Medium | one function `createBuses(scene)` in `CarMixer.ts` holds all of it; re-test after any Phaser upgrade; log once if the manager is not the Web Audio one | Tech Lead |
| R2. `SIM_STEP` = 0.004 s, the 0.1 s frame cap and the 25-step maximum are derived in this design from spec §8's «about 4 s» to brake from 100 to 0 (25 km/h per second × 0.004 s = 0.1 km/h); the margin is zero, so a harder brake from R4's tuning fails the test; later road, hit and traffic rules make each step heavier and at most 25 steps run in a frame | Medium | the unit test of rate × step fails on a harder brake; when the road step lands, measure the cost and, if needed, keep the step fixed and, if it must change, supersede ADR-0001 and revisit the 0.1 km/h bound. The long brake (AC-06b) peaks above this bound (up to about 295 km/h per second, 1.2 km/h per step from 160 km/h): during that one second two frame rates may show speeds up to one step apart, and the speed is 0 on both when it ends, so the 10 s frame-rate test (gas and steering) is unaffected | Tech Lead |
| R3. Frame rate on a mid-range phone is not measured (spec §6; open question D3 in `docs/open-questions.md`) | Medium | read it on a real phone before `/sdd:review`; the panel is about 20 sprites, one lit arc redrawn on a canvas when the shown number changes, and a few texts (`interior-ui.md` §7) | Product owner |
| R4. The tuning numbers (5 s to 100 km/h, 4 s to brake 100 to 0, the 1 s full brake, coasting, curvature = steering × speed ÷ 160, all in `docs/engine-and-braking.md` §5) may still need tuning in play (spec §8) | Medium | each is a named constant with a test; the owner tunes after the first playable build | Product owner |
| R5. Browsers deliver `blur` and `visibilitychange` together or one after the other, so the pause could be requested twice | Low | a pause trigger counts in `driving` and is kept during the shrink and the roll-back; a second one changes nothing, except that a hidden page after a blur ends the move at once and opens the window; the window-phase tests cover each order | Tech Lead |
| R6. Audio on iOS Safari starts only after a gesture and may suspend the context again after a page is hidden | Medium | the start press resumes the context (AC-18b); resume also resumes it; check on a real iPhone | Tech Lead |
| R7. Checks V19 (scene), V24 (windscreen crack) and the 62% test condition of `visual-acceptance.md` cannot be run in this step | Low | accepted by the spec's override; they come with the road and damage steps | Product owner |

**Accepted debt (acceptable in v1, plan to fix later):**
- The pause window is the start screen in its pause mode (main button «ПОЇХАЛИ ДАЛІ!», smaller «Почати знову»); settings, navigator tabs and the result are other features.
- The saved steering-sensitivity setting is not applied to the keyboard ramp (spec §8).
- The map panel, warning line, road quality and best-run ring of the compact screen are drawn empty or as placeholders.
- `docs/architecture-map.md` still lists «pause» among `core`'s duties; amend it when this feature ships.

## 12. Glossary

| Term | Meaning |
|---|---|
| Control panel | the whole driving screen seen from the driver's seat: dark outside, dashboard with indicators, the on-board computer in its place, the wheel, and the key hint or touch controls (CONTEXT) |
| Controls | the player's input at one moment as one value: steering −1 to +1, gas 0 to 1, brake 0 to 1, the same for keyboard and touch (CONTEXT) |
| Curvature | how sharply the car turns, −1 to +1, worked out from the wheel and the speed (CONTEXT) |
| Speed | kilometres per hour from 0 to 160, worked out from gas and brake over time (CONTEXT) |
| On-board computer | the centre screen of the dashboard; it grows into the window for every menu (CONTEXT) |
| Window | the on-board computer in the expanded state; while it is open the game is paused (CONTEXT) |
| Run | one drive from start to finish or to a wreck (CONTEXT) |
| Player | the person who plays on a desktop or a phone in landscape (CONTEXT) |
| Fixed step | the 0.004 s slice of time in which `core` advances the driving model; frame time is cut into whole steps (new term, not yet in CONTEXT) |
| Window phase | which of start-open, collapsing, driving, expanding and paused the on-board computer is in; decides whether the car accepts controls and the model steps (new term) |
| Latch | the rule that a control held when a window ends counts only after it has been released and pressed again (new term) |
| Bus | a shared volume knob for a group of sounds: the engine bus or the effects bus (new term) |
| Limiter | a node at the end of the audio path that stops the sum of loud sounds from clipping (new term) |

New terms are flagged for `/sdd:glossary control-panel`.
