---
status: Draft
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-19"
feature_size: "S"
target_surfaces: [web-frontend]  # one surface: a static client-side browser game drawn on a Phaser canvas (§4 D1). Read (never re-derived) by api/sequences/tasks/plan-tests/review → _shared/surfaces.md
---

# Software Architecture Document — welcome-screen

<!-- C4 Context (L1) lives inline in §3. C4 Container (L2) lives inline in §5. -->
<!-- Numbers in §10 come VERBATIM from spec.md §6 NFR — no inventing, no rounding. -->

## 1. Introduction and goals

**Intent.** The welcome screen is the start screen of the on-board computer: the expanded window that is open at game load and again after a drive. It tells the Player what the game is, which route they are about to drive, the goal and the controls, in Ukrainian or English, on a desktop browser and on a phone in landscape. One action — the large start button or `Enter` — begins the run. The screen looks no worse than the approved reference images (spec §1, §2).

**Top-3 quality goals (1-liners; full scenarios in §10):**

1. **Operable on both devices and in both languages** — 100% of the controls reachable by keyboard, every touch target at least 70 CSS px on a phone, every text fits its place in Ukrainian and in English.
2. **Looks as painted** — the start screen at 1600×900 and 844×390 CSS px is no worse than the reference images (checks V25, V27, V29).
3. **Fail-soft start** — the screen opens and stays usable when the route data, the browser storage or the sound is unavailable (AC-07, AC-08, AC-11, spec §6.1).

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| Player | Understands the game and starts a run in seconds, on desktop or phone | No |
| Route author | A new route shows on the route card with no change to the game's code | No |
| Product owner | Accepts the screen against the spec and the reference images | No |
| Tech Lead | SAD approval | Yes |

Decision override: the road quality word of the route card follows the length share of terrible damage-level zones, not the hazard score per 100 m segment — rationale: the navigator spec's recorded override (navigator spec §1, AC-12) supersedes welcome-screen spec AC-02 and `docs/onboard-computer.md` §5 and §6.2; one `core` function serves the card and the navigator map (ADR-0003). The text of AC-02 was amended to match on 2026-12-19.

Decision override: route-load errors are not shown by the boot scene as the architecture map says; the player sees only the plain message of spec AC-07 and the full error (file and field) goes to the console — rationale: AC-07 requires a plain message with no place names. `docs/architecture-map.md` §Conventions (Error handling) is not edited by design.

Decision override: audio is unlocked by the first touch, mouse press or key press anywhere on the page (Phaser's own unlock), and the press of «ПОЇХАЛИ!» or of any button also resumes audio and the sound of that press waits for it — rationale: spec AC-08. The map's wording ("resumed in the handler of «ПОЇХАЛИ!»", `docs/architecture-map.md` §Conventions, `docs/onboard-computer.md` §5) is therefore narrower than this design and is not edited by design.

<!-- Further decision overrides (¶4) — populated by the critic resolution loop, empty otherwise. -->

## 2. Constraints

**Technical.**
- TypeScript 6.0.x, Phaser 4.3.0, Vite 8.4, Vitest 5.1, ESLint 10 + typescript-eslint 8, Node ≥ 22.12 (`docs/architecture-map.md` §Stack; repo ADR-0001, ADR-0002).
- Architecture: framework-free `core` with a thin Phaser shell; dependency rule `game → core`, `game → content`, `core → content` (types only); `core` never imports `phaser` (repo ADR-0003).
- All UI is drawn by Phaser on one canvas from painted sprites and hand-lettered text; there is no DOM UI framework and no menu scene (`docs/architecture-map.md` §Frontend / UI foundation).
- Reference layouts: desktop 1600×900, phone 1688×780 (844×390 CSS px at 2×); window rectangles in `docs/onboard-computer.md` §2.
- Persistence: browser `localStorage` only, only in `src/game/storage/` (`travel.settings`, `travel.best.<routeId>`); missing or failing storage falls back to defaults.

**Organisational.**
- One-weekend budget for the whole game (`docs/idea-brief.md` §5); this feature (`welcome-screen`) is size S, walked strictly after the earlier steps.
- Dependencies that do not exist yet: route data (`route-schema-draft`), the route map of the `navigator`, the on-board sprites (open question D8 in `docs/open-questions.md`), the web font (open question D5 in `docs/open-questions.md`), the audio mixer, the race scene (`scene-backdrop`, `hazards`), and the shared shell parts `src/game/storage/`, `src/game/ui/` and `OnBoardComputer.ts` (built with the on-board computer's window, whose zone is `src/game/onboard/`, `ui/`, `storage/`). The design lets this screen be built against stand-ins (see §5, §11).
- Owner of the feature: Product owner; one developer.

**Conventions.**
- [`docs/architecture-map.md`](../../architecture-map.md) §Conventions and the project `CLAUDE.md`: every player-facing string from `src/content/i18n/uk.json` and `en.json`; every default value a named constant with a unit test; unit tests as `*.test.ts` next to the code in `src/core/`, no Phaser in unit tests (ADR-0002 extends this to the Phaser-free `src/game/**/model/`; see the §11 row); a new screen is a page of the on-board computer in `src/game/onboard/`, not a scene.
- Specifications to follow: `docs/onboard-computer.md`, `docs/interior-ui.md`, `docs/sound-design.md`, `docs/visual-acceptance.md`, `docs/palette/README.md`.

**Regulatory / external.**
- Spec §6.1: data classification public; no personal data; nothing is sent anywhere; no accounts; security review N/A (no network input).

## 3. Context and scope

The game is a static browser game, played on a desktop browser or on a phone in landscape. The welcome screen is the first thing the Player sees, and again the screen they return to after a drive. It reads one route (names, length, hazards, zones), the Player's saved preferences and best time, and it starts the run. It sends nothing anywhere.

<!-- brownfield: the scaffolded project skeleton (commit 62f1351) holds only the build, the `Boot` scene, the i18n tables and empty module folders; everything this feature adds is new. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| Player | Person | Opens the shared link, reads the screen, presses «ПОЇХАЛИ!» or `Enter`, switches language, mutes sound, opens settings |
| Route author | Person | Writes the route files in the repository; a new route appears on the route card with no code change |
| GitHub Pages | System (external) | Serves the built files (page, script, images, sounds) over HTTPS; the only network traffic |
| Browser platform | System (external) | Gives the game keyboard and touch events, the primary-pointer query, `localStorage` and Web Audio; may refuse storage or sound |

**C4 Context (L1):**

```mermaid
C4Context
    title welcome-screen — System Context

    Person(player, "Player", "Plays on a desktop browser or a phone in landscape")
    Person(author, "Route author", "Writes route files in the repository")

    System(game, "Travel the Ukraine", "Static browser game; its start screen greets the Player and starts the run")
    System_Ext(pages, "GitHub Pages", "Hosts the built game files")
    System_Ext(browser, "Browser platform", "Input events, localStorage, Web Audio, pointer query")

    Rel(player, game, "Reads the start screen, starts a run", "keyboard, touch, mouse")
    Rel(author, game, "Adds a route as data files", "git")
    Rel(game, pages, "Is loaded from", "HTTPS")
    Rel(game, browser, "Reads input, saves preferences, plays sound", "Web APIs")
```

## 4. Solution strategy

**Target surface:** `web-frontend` only — a static client-side page that the browser loads once; everything after runs in the browser. There is no backend (GitHub Pages serves static files only), so server-rendered pages are excluded. UI architecture: all UI is drawn on the one Phaser canvas from painted sprites and hand-lettered text, with no DOM UI framework (repo ADR-0001 and `docs/architecture-map.md` §Frontend / UI foundation); this is a standing constraint, not a new decision, so it has no ADR. Consequence: the canvas has no native focus or screen-reader tree, so the focus order, the focus outline and the 70 px touch targets are built and tested by us (ADR-0002).

**Top strategic choices (the seeds for ADRs):**

1. **Pick the layout from the primary pointer once at load** — a touch-first device gets the phone layout and the 1688×780 canvas, everything else the desktop layout and 1600×900, fixed for the visit, with a `?layout=` override for the visual test mode. Serves quality goals 1 and 2 (both devices, both look-checks) and closes spec open question 2. → [ADR-0001](adr/0001-pick-layout-from-primary-pointer-at-load.md)
2. **Drive the start screen from a Phaser-free model** — buttons, focus order, inactive flags, phase and collapse progress live in plain TypeScript advanced by `update(dt)`, and a thin Phaser view draws it. Serves quality goals 1 and 3: every logic criterion of the spec becomes a Vitest test, and the screen can be built before route data, audio and storage exist. → [ADR-0002](adr/0002-drive-start-screen-from-a-phaser-free-model.md)
3. **Compute the road word from the length share of terrible zones** — one `core` function shared with the navigator; supersedes the segment-score rule of welcome-screen AC-02 (§1 override). Serves quality goal 1 (the card and the map agree). → [ADR-0003](adr/0003-compute-road-word-from-terrible-zone-length-share.md)
4. **Store the Ukrainian genitive of place names in the route data** — the greeting reads «з Сосонки до Гаю»; ADR-0004.

Each tactical decision in later sections should trace to one of these seeds. Tactical decisions that *contradict* a strategic choice are red flags — surface them in §11.

## 5. Building block view

The feature follows the repo's layering (repo ADR-0003): rules and pure derivations in `core`, data in `content`, Phaser shell in `game`. Inside the shell the start screen is split like the game loop: a Phaser-free model that holds the state and rules, and a thin view that draws it (ADR-0002). The single `web-frontend` surface is one container, `game`; `core` and `content` are in-process modules of the same page. New files are marked **new**; everything else is another feature's.

**Internal decomposition:**

```
src/
├── main.ts                       reads layoutProfile(), creates the Phaser game with that canvas size (ADR-0001)
├── core/
│   ├── road-quality.ts           NEW roadQualityWord(routeSkeleton) -> good | soso | bad; 15% / 40% as named constants (ADR-0003)
│   ├── best-time.ts              NEW bestTimeFor(saved, route) -> seconds | null; null when the saved route version differs
│   └── route/ ...                route parsing and validation (route-schema-draft feature)
├── content/
│   ├── routes/                   route files (route-schema-draft feature)
│   └── i18n/uk.json, en.json     NEW start.* keys, incl. start.routeError
└── game/
    ├── scenes/Boot.ts            loads and validates the route once, hands a RouteLoad (ready | failed) to the on-board computer
    ├── input/model/
    │   └── layout-profile.ts     NEW layoutProfile(primaryIsCoarse, override) -> desktop | phone (ADR-0001)
    ├── storage/                  settings and best-time access over localStorage; fail-soft (§8)
    ├── audio/                    menu sounds, mute, engine start (sound feature)
    ├── ui/                       painted button, icon, lettered text, focus outline (shared primitives)
    └── onboard/
        ├── model/                NEW Phaser-free (ESLint-enforced), tested with Vitest
        │   ├── start-screen.ts   buttons, inactive flags, intents, route/language/mute state
        │   ├── focus.ts          focus order and press rules, shared by the pause, settings and result windows
        │   └── collapse.ts       phase and progress, advanced by update(dt); 0.3 s / 0.15 s as named constants
        ├── OnBoardComputer.ts    the window object: dimming, advances the model, tells the race scene to begin the run
        └── StartScreenView.ts    NEW draws the model; turns pointer and key events into model calls; the route card uses the navigator's map renderer
```

**Decisions in this section**

- **D5.** Two small pure functions are added to `core`: `roadQualityWord` (ADR-0003) and `bestTimeFor`. The shell never decides what a word or a best time is.
- **D6.** `Boot` loads and validates the route once and passes a `RouteLoad` value (`ready` with the route, or `failed`) to the on-board computer. The loader's error naming the file and the field goes to the console (see the §1 override); the screen shows only the plain message of AC-07, and «ПОЇХАЛИ!» is inactive.
- **D7.** The focus and press rules are one generic model in `onboard/model/focus.ts`, not part of the start screen, because `docs/onboard-computer.md` §7.5 gives every window the same rules.
- **D8.** The screen reads language, mute and best time through `src/game/storage/` and subscribes to changes there; it never touches `localStorage` itself.
- **D9.** The route card draws the route map with the navigator's renderer (geometry from the route skeleton in `core`, drawing in `game`), with no player and no progress. Until the navigator exists, the card draws a plain stand-in rectangle.

**C4 Container (L2):**

```mermaid
C4Container
    title welcome-screen — Containers

    Person(player, "Player", "Plays on a desktop browser or a phone in landscape")

    Container_Boundary(page, "Travel the Ukraine (one static page in one browser tab)") {
        Container(game, "game (Phaser shell)", "TypeScript, Phaser 4.3", "web-frontend surface: on-board computer start screen (view and Phaser-free model), layout profile, UI primitives, audio, input")
        Container(core, "core (rules)", "TypeScript, no framework", "Road quality word, best-time check, route validation")
        Container(content, "content", "JSON, TypeScript", "Route files, uk and en strings")
        Container(assets, "static assets", "WebP, MP3, WAV", "Painted sprites and menu sounds")
    }

    ContainerDb(store, "Browser storage", "localStorage", "travel.settings and travel.best.routeId")

    Rel(player, game, "Reads the screen and starts the run", "keyboard, touch, mouse")
    Rel(game, core, "Asks for the road word and the best time")
    Rel(game, content, "Loads the route and the strings")
    Rel(core, content, "Validates route data")
    Rel(game, assets, "Loads images and sounds")
    Rel(game, store, "Reads and saves preferences and best time", "Web Storage API")
```

## 6. Runtime view

design seeds the two flows that decide the architecture: the happy path from opening the link to the start of the run, and the route-failure path. The `sequences` stage then covers every other acceptance criterion (language switch, mute, settings, return from a drive, storage failure, first-gesture sound). Participants are the §5 containers.

**Critical flow 1: open the game and start the run (US-01, US-03, AC-01, AC-03, AC-06, AC-08)**

```mermaid
sequenceDiagram
    actor Player
    participant Game as game (Phaser shell)
    participant Core as core (rules)
    participant Content as content
    participant Store as Browser storage

    Player->>Game: opens the link
    Game->>Content: loads the route and the uk and en strings
    Game->>Core: validates the route
    Core-->>Game: route ready
    Game->>Store: reads settings and the saved best time
    Store-->>Game: values, or nothing if storage is refused
    Game->>Core: asks for the road word and checks the best time against the route version
    Core-->>Game: road word and best time or none
    Game-->>Player: window already open with title, greeting, route card, goal and controls, silent
    Note over Player,Game: the first key press or touch allows sound, menu sounds start after it
    Player->>Game: presses the start button or Enter
    Note over Game: this press also allows sound if it was not allowed yet, the confirm sound waits for that
    Game-->>Player: confirm sound and the window collapses into the compact on-board computer over 0.3 s
    Note over Game: input to the car is accepted only after the collapse ends
    Game->>Core: begins the run at place A with the car at 100 percent
    Game-->>Player: engine start sound and the drive begins
```

**Critical flow 2: the route cannot be loaded (US-03, AC-07)**

```mermaid
sequenceDiagram
    actor Player
    participant Game as game (Phaser shell)
    participant Core as core (rules)
    participant Content as content

    Player->>Game: opens the link
    Game->>Content: loads the route
    Game->>Core: validates the route
    Core-->>Game: route invalid, naming the file and the field
    Note over Game: full error goes to the console, the screen keeps no route data
    Game-->>Player: window open with a plain message, start button drawn inactive, no place names
    Player->>Game: presses the start button or Enter
    Note over Game: this press also allows sound if it was not allowed yet, the sound of a press waits for that
    Game-->>Player: unavailable-action sound
    Note over Game: no run begins
```

### Flow 3: the layout is chosen at load (US-02, AC-04, AC-05)

```mermaid
sequenceDiagram
    autonumber
    actor Player
    participant Game as game (Phaser shell)

    Note over Player,Game: Precondition: the page is opening, no Phaser game exists yet
    Game->>Game: reads the primary pointer and the optional layout override
    alt primary pointer is touch
        Game->>Game: creates the game with the phone canvas 1688 by 780
        Game-->>Player: goal and two lines, left thumb steers and right thumb pedals
    else any other pointer
        Game->>Game: creates the game with the desktop canvas 1600 by 900
        Game-->>Player: goal and the key table W S A D and arrows at 82 percent size
    end
    Note over Player,Game: Postcondition: the layout stays fixed for the whole visit
```

### Flow 4: focus, press and sound around the first gesture (US-03, AC-08, AC-09)

```mermaid
sequenceDiagram
    autonumber
    actor Player
    participant Game as game (Phaser shell)

    Note over Player,Game: Precondition: window just opened, audio locked, focus on the start button
    Game-->>Player: start button shows the accent outline, no sound
    Player->>Game: presses Tab, Shift+Tab or an arrow key
    Note over Game: the key press also allows sound but the focus-move sound requested before that is dropped
    Game-->>Player: focus moves through all buttons of the screen
    Player->>Game: presses Tab again
    Game-->>Player: item-switch sound plays, audio is now allowed
    Player->>Game: presses Enter or Space on the focused button
    Game-->>Player: button-press sound, then only what that button does
    Note over Player,Game: Postcondition: every button was reachable and pressable by keyboard
```

### Flow 5: switch the language (US-04, AC-10, AC-11)

```mermaid
sequenceDiagram
    autonumber
    actor Player
    participant Game as game (Phaser shell)
    participant Store as Browser storage

    Note over Player,Game: Precondition: start screen open in Ukrainian
    Player->>Game: presses ENG
    Game-->>Player: button-press sound
    Game-->>Player: title, greeting, place names and every text change to English at once
    Game->>Store: saves the language
    Note over Game,Store: persists settings language
    alt storage accepts the write
        Store-->>Game: ok
        Note over Player,Game: the next visit opens in English
    else storage refused or missing
        Store-->>Game: failure
        Note over Game: no error is shown, the switch still works for this visit
        Note over Player,Game: the next visit starts in the browser language, Ukrainian if it starts with uk, else English
    end
```

### Flow 6: mute and unmute the sound (US-05, AC-12)

```mermaid
sequenceDiagram
    autonumber
    actor Player
    participant Game as game (Phaser shell)
    participant Store as Browser storage

    Note over Player,Game: Precondition: start screen open with sound on
    Player->>Game: presses the sound button
    Game-->>Player: button shows the muted speaker, all sound is silent
    Note over Game: master gain is 0 and the saved volumes are unchanged
    Game->>Store: saves the muted state
    Note over Game,Store: persists settings muted
    Player->>Game: presses the sound button again
    Game-->>Player: sound returns at the saved volumes
    Note over Player,Game: Postcondition: the muted state is shown again on the next visit
```

### Flow 7: open and leave the settings (US-06, AC-13, AC-14)

```mermaid
sequenceDiagram
    autonumber
    actor Player
    participant Game as game (Phaser shell)

    Note over Player,Game: Precondition: start screen open
    Player->>Game: presses the settings button
    alt settings content is available
        Game-->>Player: window shows the settings, Back replaces the left column
        Player->>Game: presses Back or Esc
        Game-->>Player: start screen returns with the language and sound as the Player left them
    else settings content is unavailable
        Note over Game: the button was drawn inactive
        Game-->>Player: unavailable-action sound, window stays on the start screen
    end
```

### Flow 8: pause triggers are ignored on the start screen (US-07, AC-15)

```mermaid
sequenceDiagram
    autonumber
    actor Player
    participant Game as game (Phaser shell)

    Note over Player,Game: Precondition: start screen open, no run going on
    alt Player presses Esc or P
        Player->>Game: key press
    else window loses and regains focus
        Player->>Game: blur then focus
    else page is hidden and shown again
        Player->>Game: visibility hidden then visible
    end
    Note over Game: the pause only exists while a run is going, so nothing opens
    Game-->>Player: the start screen is unchanged and no run has started
```

### Flow 9: return to the start screen after a drive (US-07, AC-16)

```mermaid
sequenceDiagram
    autonumber
    actor Player
    participant Game as game (Phaser shell)
    participant Core as core (rules)
    participant Store as Browser storage

    Note over Player,Game: Precondition: result screen or pause window is open after a run
    Player->>Game: presses Menu on the result or Start over in the pause window
    Game->>Store: reads the saved best time
    Store-->>Game: best time including one set by the run that just ended
    Game->>Core: checks the best time against the route version
    Core-->>Game: best time or none
    Game-->>Player: start screen already open, no collapse or expand animation
    Note over Game: no run is in progress and the best-time line shows the current best
```

**Runtime-view coverage (sequences stage).** Participants are the §5 container names, as in flows 1 and 2. Flow 1 also shows AC-01, AC-02 and AC-03 (the road word and the best time come from `core`). Flagged, not decided: flow 4 relies on the sound rule of §8 (verify on a real phone, see §11); the settings content, result screen and pause that flows 7 and 9 refer to belong to other features.

## 7. Deployment view

<!-- N/A: reuses the existing deployment unit — the static build on GitHub Pages from the public repository (`.github/workflows/ci.yml`: lint, test, build on every push, deploy from `master`); this feature adds no infrastructure, server, replica or scaling threshold. -->

The welcome screen ships inside the same static bundle as the rest of the game, so it needs no deployment of its own. Monitoring is by test, not in production: the game has no analytics (spec §7), so `npm run shots` (fails on a console or page error) and the Vitest suite in CI are the only gates.

## 8. Crosscutting concepts

| Concept | Convention | Where defined |
|---|---|---|
| Logging | Console only, no telemetry. A failed route load writes `console.error` naming the file and the field; the player sees only the plain message. | `docs/architecture-map.md` §Constraints (no telemetry), here |
| Authentication | N/A — no accounts. | spec §6.1 |
| Error handling | Route invalid or missing becomes a `RouteLoad` value `failed`: plain message `start.routeError`, start button inactive, no place names. Refused or failing storage falls back to defaults with no message. Invalid saved values are ignored and the defaults used (spec §6.1). Locked audio is silent with no error. | `docs/architecture-map.md` §Conventions (error handling), here |
| ID strategy | Route id is the kebab-case file name; storage keys `travel.settings` and `travel.best.<routeId>`. | `docs/architecture-map.md` §Conventions (IDs, persistence) |
| Internationalisation | Two string tables, `uk.json` and `en.json`; new keys `start.*`, `common.back` and `start.routeError` («Не вдалося завантажити маршрут» / «Could not load the route»). A unit test checks that every key exists in both tables; ESLint rejects literals in scenes. Route place names come from the route data in the current language. Default language: `uk` when the browser language starts with `uk`, otherwise `en`; a language switch applies at once and is saved. | `docs/architecture-map.md` §Conventions (Text / i18n), `docs/onboard-computer.md` §7.3, §10 |
| Storage | Only `src/game/storage/`: an in-memory copy written through to `localStorage` inside `try/catch`, validated on read, notifying subscribers on change. The screen never touches `localStorage`. | `docs/onboard-computer.md` §7.4, here |
| Sound | A focus-move sound requested while audio is locked is dropped (AC-08). The sound of a press waits for that same press to unlock audio, then plays. Mute sets the master gain to 0 and leaves the saved volumes unchanged. Phaser unlocks on the first touch, mouse press or key press (`WebAudioSoundManager.js` in phaser 4.3.0). | `docs/sound-design.md` §10, §11, here |
| Keyboard | While a window is open, Phaser key capture (`addCapture`) stops `Tab`, the arrows, `Space` and `Enter` from reaching the browser; the capture is released when the collapse ends so the page can be left by keyboard. | here |
| Page lifecycle | The pause on `blur` and `visibilitychange` applies only while a run is going; on the start screen it does nothing and never starts a run (AC-15). | `docs/onboard-computer.md` §4, here |
| Reduced motion | With «Менше руху на екрані» on, the collapse is a 0.15 s fade in place. | `docs/onboard-computer.md` §3, §7.3 |
| Test mode | `?layout=phone` or `?layout=desktop` overrides the layout (ADR-0001); the visual test mode seeds fixed values (progress 0, condition 100%, speed 0) through the model's inputs. | `docs/onboard-computer.md` §12, `docs/visual-acceptance.md` §3 |
| Observability | None in production; tests and `npm run shots` are the gates. | spec §7 |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| 0001 | Pick the layout from the primary pointer once at load | Accepted | §4 |
| 0002 | Drive the start screen from a Phaser-free model | Accepted | §4 |
| 0003 | Compute the road word from the length share of terrible zones | Accepted | §4 |

ADR files live under `docs/features/welcome-screen/adr/`, named by the decision (for example `0001-pick-layout-from-primary-pointer-at-load.md`). (Numbers are per feature; the repository-level ADRs 0001–0003 are in `docs/adr/`.)

## 10. Quality requirements

Each top-3 goal from §1 expanded into a full scenario (numbers are verbatim from spec §6 and §7):

**QG-1. Operable on both devices and in both languages, with a one-action start**
- **When:** a Player uses a phone at 844×390 CSS px, or a desktop with no pointer, in Ukrainian or English.
- **Then:**
  - every control of the screen is at least 70 CSS px on its shorter side (measured on the hit area, see D10 below);
  - 100% of the controls are reachable and pressable without a pointer;
  - 2 languages, 0 player-facing texts outside the string tables, and every text fits its place in both languages, desktop and phone;
  - the collapse into the compact on-board computer takes 0.3 s, ease-out cubic, and input to the car is accepted only after it ends; with «Менше руху на екрані» («Reduce motion») on it is a fade in place over 0.15 s.
- **How verify:** Vitest on the focus model for reachability; Vitest on the collapse model stepping a fake clock for 0.3 s, 0.15 s and the input gate; a check of the model's hit rectangles at the phone layout (844×390 CSS px) for the 70 CSS px minimum; a unit test that every string key exists in both tables plus the ESLint literal lint; visual check V29 for text fit.

**QG-2. Looks as painted**
- **When:** the visual test mode shoots the start screen at 1600×900 and 844×390 CSS px.
- **Then:** the screen is no worse than the reference images; checks V25, V27 and V29 pass 6 of 6 (desktop and phone).
- **How verify:** `npm run shots`, each screenshot put next to its reference image and marked pass or fail by the owner ([`docs/visual-acceptance.md`](../../visual-acceptance.md) §3). `npm run shots` also fails on any console or page error.

**QG-3. Fail-soft start**
- **When:** the route data is invalid or missing, the browser refuses storage, or audio is still locked.
- **Then:** the screen still opens; with an invalid route it shows a plain message, «ПОЇХАЛИ!» is drawn inactive and no run starts; with refused storage the language is the browser's language (`uk` or else `en`), the sound is on and nothing is saved; with locked audio the screen is silent and shows no error; 14 of 14 acceptance criteria that are testable on the start screen alone are covered by an automated test (2 of 2 more, AC-13 and AC-16, when the on-board computer supplies the settings content, the result screen and the pause).
- **How verify:** Vitest on the start-screen model with fake dependencies: route `failed`, storage that throws, audio locked.

**D10 — touch targets are measured on the hit area.** (The figures below — 67 and 56 CSS px, 140 reference px, 1588×730 — are derived from the prototype and `docs/onboard-computer.md` §2, not taken from spec §6, which says only 70 CSS px.) The approved phone layout paints the primary button about 67 CSS px high and the language switch, sound button and settings button about 56 CSS px (computed from `prototypes/onboard/bk.js`, window 1588×730 from `docs/onboard-computer.md` §2, 0.5 CSS px per reference px). Each control therefore gets an invisible touch zone of at least 140 reference px (70 CSS px) on its shorter side around the unchanged painted button, as the steering pads already do (`docs/interior-ui.md` §5.7); the zones are spaced so they do not overlap, and the model exposes the rectangles for the test.

## 11. Risks and technical debt

<!-- Severity literals: Low / Medium / High for regular risks; "Open question" for rows created by a Save-as-OQ resolution. No decision of this pass was saved as an open question. -->

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| Superseded text: welcome-screen spec AC-02, `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1, and route-schema-draft AC-22 still describe the segment-score rule, so a literal implementation builds the wrong road word (ADR-0003) | High | Amended 2026-12-19 in welcome-screen spec AC-02, `docs/onboard-computer.md` and route-schema-draft AC-22; the §1 «Decision override» stays as the record | Tech Lead |
| Neighbours are not built: route data (`route-schema-draft`), the `navigator` map renderer, the on-board sprites (open question D8 in `docs/open-questions.md`), the web font (open question D5 in `docs/open-questions.md`), the audio mixer, the race scene (`scene-backdrop`, `hazards`), the shared shell parts `storage/`, `ui/` and `OnBoardComputer.ts` (the on-board computer's window). The route card cannot pass V25 and V29 until the map renderer exists; text fit (V29) needs the font | Medium | The model takes its needs as plain functions, so tests run on fakes; the card draws a stand-in until the renderer lands; build order follows the feature order | Tech Lead |
| The four small phone controls need about 8 reference px more spacing than the prototype so their 140 reference px touch zones do not overlap (D10) | Medium | The control-rectangle test fails on overlap; spacing set in the view task | Tech Lead |
| `pointer: coarse` on real phones is unverified, and a touch laptop may get the phone layout (ADR-0001, MDN and Firefox bug 1635469) | Medium | Verify at the first playtest on a real phone; add a manual layout switch if it misfires | Tech Lead |
| The audio rule (§8, §6) is derived from reading Phaser 4.3.0's source and the spec, not heard in real browsers, iOS Safari included | Medium | Listen on a real phone and a desktop at the first playtest on a real phone | Tech Lead |
| ADR-0002 bends the rule «unit tests only in `src/core/`» | Low | The first task updates `CLAUDE.md`, `docs/architecture-map.md` §Conventions, the comment in `vitest.config.ts` and adds the ESLint block for `src/game/**/model/**` | Tech Lead |
| The first-time-player KPI of spec §7 (3 of 3 players) has no date. Spec open question 3 is answered by its own default: at the first playtest on a real phone, observed by the Product owner | Low | Record it in the plan of step 7 | Product owner |
| A phone held in portrait is not handled by the layout rule (ADR-0001) | Low | Out of scope here; the game design says landscape | Product owner |

**Accepted debt (acceptable in v1, plan to fix later):**
- The route card draws a stand-in rectangle until the navigator's map renderer exists (D9).
- No live layout switch: the layout is fixed at load (ADR-0001).
- No keyboard focus is mirrored into the DOM, so there is no screen-reader support; the canvas is operated by keyboard, mouse and touch only.

## 12. Glossary

| Term | Meaning |
|---|---|
| Player | The person who plays on a desktop or a phone in landscape (CONTEXT). |
| Route author | The person who writes route files; a new route shows on the route card with no code change (CONTEXT). |
| On-board computer | The centre screen of the dashboard; compact while driving, a large window for every menu (CONTEXT). |
| Window | The on-board computer in the expanded state; the game is paused while it is open (CONTEXT). |
| Start screen | The content of the window shown at game load and after leaving a run to the menu (CONTEXT). |
| Route card | The part of the start screen with the route map, length, best time and road quality word (CONTEXT). |
| Route skeleton / Route detail / Route version | The hand-written route description, the derived list of every object, and the fingerprint that tells whether a saved best time still belongs to the route (CONTEXT). |
| Damage-level zone | A distance range of the route with one damage level (good, average, terrible); the road word is computed from the length share of terrible zones (CONTEXT, ADR-0003). |
| Run | One drive from A to B or to a wrecked car (CONTEXT). |
| Layout profile *(new, not in CONTEXT)* | `desktop` (canvas 1600×900) or `phone` (canvas 1688×780), chosen once at load from the primary pointer (ADR-0001). |
| Start-screen model *(new)* | The Phaser-free state and rules of the start screen: buttons, focus order, inactive flags, phase, collapse progress (ADR-0002). |
| RouteLoad *(new)* | The value `Boot` passes to the on-board computer: `ready` with the route, or `failed` (§5 D6). |
| Hit area *(new)* | The invisible touch zone around a painted control, at least 140 reference px (70 CSS px) on its shorter side on the phone layout (§10 D10). |
| Reference px *(new)* | A pixel of the 1600×900 desktop or 1688×780 phone reference layout; 0.5 CSS px per reference px on the phone layout (`docs/interior-ui.md` §3). |
| Audio unlock *(new)* | The browser's rule that sound may start only after a player action; Phaser unlocks on the first touch, mouse press or key press (§8). |

