---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-19"
feature_size: "S"
---

# Spec — welcome-screen

> **Glossary:** [CONTEXT](../../../CONTEXT.md)
> **Reference module / docs / channels used:** `docs/onboard-computer.md` (§1 B1–B4, B7, B11–B13, §2, §3, §5, §7.2–§7.5, §10), `docs/interior-ui.md` (§5.6 desktop key hint, §6 strings), `docs/sound-design.md` (§3, §10, §11), `docs/visual-acceptance.md` (V25–V29), `docs/architecture-map.md`, `docs/roadmap.md`.

## 1. Context

Every visit to the game must begin on one screen that says what the game is, where the car is going and how to steer it, so that the player never lands in a moving car without context. The player is a person on a desktop browser or on a phone held in landscape, usually opening the game for the first time from a shared link.

The game must be understandable and startable within seconds of opening the link, because it is a short, casual drive and a player who does not know the keys or the goal leaves. The same screen is also the place the player returns to after a finished or abandoned drive, so it must always show the current best time of the route.

The welcome screen is the start screen of the on-board computer: the expanded window, open at game load, that greets the player, names the route (from A to B, its length, the best time and the overall road quality), states the goal and the controls, and holds one large button that starts the run. It also carries the language switch, the sound mute button and the way into the settings. Pressing the start button closes the window into the compact on-board computer and begins the run.

## 2. Goals

- A first-time player knows within one screen what the game is, which route they are about to drive, what the goal is and which controls to use, in Ukrainian or English.
- A player starts the run with one action — the large start button or `Enter` — on desktop and on a phone.
- The screen looks as painted and approved: no worse than the reference images of the start screen ([`docs/visual-acceptance.md`](../../visual-acceptance.md), V25, V27, V29).

## 3. Non-goals

- **Pause, settings content, navigator, music and result screens** — they are other screens of the on-board computer and are specified separately; only the settings button that leads to them is part of this spec.
- **Choosing among several routes** — the game has one route in this round, and the start screen shows one route card.
- **Tutorial, account, sign-in or onboarding steps** — the game has no accounts and the screen must not delay the start of the run.
- **Music or ambient sound on the start screen** — the screen is silent apart from menu sounds, because the music player is not specified yet.

## 4. User stories

### US-01: See the welcome and the route

**As a** Player
**I want** to see a greeting, the game title and the route I am about to drive, with its length, my best time and the road quality
**So that** I know what I am playing and how my earlier result compares

### US-02: Learn the goal and the controls

**As a** Player
**I want** to read the goal and see which keys or thumbs control the car
**So that** I can drive without trial and error

### US-03: Start the run

**As a** Player
**I want** to start the run with one large button or with `Enter`
**So that** the drive begins immediately and with sound

### US-04: Switch the language

**As a** Player
**I want** to switch the whole screen between Ukrainian and English
**So that** I read it in the language I prefer, and the game remembers my choice

### US-05: Mute the sound

**As a** Player
**I want** a sound button on the start screen
**So that** I can silence the game before it starts, for example in a public place

### US-06: Open the settings

**As a** Player
**I want** a settings button on the start screen
**So that** I can adjust the game before the run and come back to the start screen

### US-07: Return to the start screen

**As a** Player
**I want** to reach the start screen again after a drive, with the best time updated
**So that** I can start another run from the same place

## 5. Acceptance criteria

### AC-01 (US-01) — happy path

**Given** a Player opens the game and the route data is available
**When** the page has loaded
**Then** the window is already open over the dimmed scene, with no opening animation, and shows the game title in accent yellow («Подорож Україною» in Ukrainian, «Travel the Ukraine» in English) and, below it, the greeting «Привіт! Сьогодні їдемо з <from> до <to>.» («Hi! Today we drive from <from> to <to>.») with the route's two place names in the current language (in Ukrainian in the genitive case, «з Сосонки до Гаю»; the route description holds that form for each name); the route line below uses the base form of the names; on the left, the route card with the route map with field patches, without the player and without progress, the line «<from> → <to> · <length> км» («<from> → <to> · <length> km»), the best-time line and the road quality word

### AC-02 (US-01) — cross-context

**Given** the route description holds the damage-level zones of the route
**When** the start screen is shown
**Then** the road quality word of the route card is «дорога: добра» («road: good») in green when terrible zones make up less than 15% of the route's length, «дорога: так собі» («road: so-so») in yellow when they make up less than 40%, and «дорога: дуже погана» («road: very bad») in red otherwise (the 15% and 40% values are default values that may be tuned); the word depends only on the zones, never on individual holes or humps

### AC-03 (US-01) — cross-context

**Given** the Player has finished the route before and a best time is saved for it
**When** the start screen is shown
**Then** the route card shows «РЕКОРД» followed by that time as minutes and seconds in the form mm:ss («BEST» in English), and when no best time is saved it shows «РЕКОРД —:—» («BEST —:—»)

### AC-04 (US-02) — happy path

**Given** the start screen is open on a desktop
**When** the Player looks at the right side of the window
**Then** the Player sees the heading «Мета» («Goal») with the sentence «Доїхати якнайшвидше і не розбити машину.» («Get there fast without wrecking the car.») and the heading «Керування» («Controls») with three rows: `W` or `↑` for gas, `S` or `↓` for brake, `A D` or `← →` for steering, with the same icons as the driving screen's key hint at 82% of its size

### AC-05 (US-02) — happy path

**Given** the start screen is open on a phone in landscape
**When** the Player looks at the right side of the window
**Then** the Player sees the same goal and, instead of the key table, two lines: «ліворуч — кермо, праворуч — педалі» («left thumb: steer, right thumb: pedals»)

### AC-06 (US-03) — happy path

**Given** the start screen is open and the route data is available
**When** the Player presses «ПОЇХАЛИ!» («LET'S GO!») by mouse or touch, or presses `Enter` while it has the keyboard focus, which it has when the window opens
**Then** the confirm menu sound plays, the window collapses into the compact on-board computer over 0.3 seconds, and when the collapse ends the run begins from place A with the car at 100% condition and the engine start sound plays for the car's condition

### AC-07 (US-03) — error

**Given** the route data cannot be loaded or is invalid
**When** the start screen is shown
**Then** the Player sees a plain message that the route cannot be loaded, «ПОЇХАЛИ!» is drawn inactive, and pressing it or `Enter` plays the unavailable-action menu sound and does not start a run; the greeting and the route card show no place names, length or road quality word

### AC-08 (US-03) — authorization

**Given** the browser has not yet allowed the game to play sound because the Player has not acted on the page
**When** the page loads and the start screen is shown
**Then** the screen stays silent and shows no error, and the first key press or touch on the page allows sound; menu sounds of focus moves before that gesture are not played, and the press of «ПОЇХАЛИ!» always leaves sound allowed, so that the confirm sound and the engine start are audible

### AC-09 (US-03) — happy path

**Given** the window has just opened
**When** the Player has not touched any control
**Then** the keyboard focus is on «ПОЇХАЛИ!» with a visible accent-yellow outline, `Tab`, `Shift+Tab` and the arrow keys move the focus through all buttons of the screen, each move plays the item-switch menu sound, `Enter` or `Space` presses the focused button and plays the button-press menu sound, and pressing it does only what that button does

### AC-10 (US-04) — happy path

**Given** the start screen is open in Ukrainian
**When** the Player presses «ENG» of the language switch «УКР / ENG»
**Then** every text of the screen, including the title, the greeting and the place names, changes to English at once without leaving the screen, the button-press menu sound plays, and the same language is shown the next time the game is opened

### AC-11 (US-04) — error

**Given** the browser does not let the game save or read anything, so saved settings are unavailable
**When** the game is opened and the Player switches the language
**Then** the game starts in Ukrainian when the browser's language is Ukrainian and in English otherwise, the switch still works for the visit, nothing is saved, the sound is on, and the Player sees no error message

### AC-12 (US-05) — happy path

**Given** the start screen is open with the sound on
**When** the Player presses the sound button
**Then** all sound is muted, the button shows the muted speaker icon, the saved volumes are unchanged, and pressing the button again restores the sound at the saved volumes; the muted state is shown again the next time the game is opened

### AC-13 (US-06) — happy path

**Given** the start screen is open and the settings content is available
**When** the Player presses the settings button
**Then** the window shows the settings content, with «Назад» («Back») in place of the left column, and «Назад» or `Esc` returns to the start screen with the language and sound state as the Player left them

### AC-14 (US-06) — authorization (access to a part of the game that is not available)

**Given** the start screen is open and the settings content is unavailable
**When** the Player presses the settings button
**Then** the button is drawn inactive, the unavailable-action menu sound plays, and the window stays on the start screen

### AC-15 (US-07) — domain invariant

**Given** the start screen is open and no run is going on
**When** the Player presses `Esc` or `P`, or the window loses and regains focus, or the page becomes hidden and visible again
**Then** nothing changes: the pause never opens on the start screen and a run never starts by itself

### AC-16 (US-07) — cross-context

**Given** the Player is on the result screen or the pause window, having ended a run with the result screen's «Меню» («Menu»), or with «Почати знову» («Start over») in the pause window
**When** the start screen is shown again
**Then** the window is already open without any collapse or expand animation, no run is in progress, and the best-time line shows the best time saved so far, including one set by the run that has just ended

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Collapse into the compact on-board computer (default value) | 0.3 s, ease-out cubic; input to the car accepted only after it ends | visual test mode and a timer test of the animation |
| Collapse with «Менше руху на екрані» («Reduce motion») on | fade in place over 0.15 s, no growing | visual test mode |
| Touch target size on a phone | every control of the screen at least 70 CSS px on its shorter side | automated check of control sizes at 844×390 CSS px |
| Languages | 2 (Ukrainian, English); 0 player-facing texts outside the string tables | unit test that every key exists in both tables; lint of source files for literals |
| Text fit | every text of the screen fits its place in both languages, desktop and phone | visual checks V29 against the reference images |
| Look | start screen at 1600×900 and 844×390 CSS px no worse than the reference images | visual checks V25, V27, V29 in the visual test mode |
| Keyboard | 100% of the controls reachable and pressable without a pointer | automated test of focus order |

## 6.1 Security / privacy

- **Data classification:** public — the screen shows only the game's own content and the player's saved preferences.
- **Personal data touched:** none. The screen stores the language, the sound state and the best time in the browser on the player's device; nothing is sent anywhere.
- **AuthZ/AuthN impact:** none; the game has no accounts.
- **Abuse cases:**
  - Saved preferences edited by hand to invalid values: the game ignores invalid values and uses the defaults, with no error shown.
  - Saved best-time data that does not match the route's current version: the best-time line shows «РЕКОРД —:—».
  - Sound before any player action: never attempted; the browser's rule is respected (AC-08).
- **Security review:** N/A — no network input, accounts or personal data are involved.

## 7. Metrics / KPIs

The game has no analytics, so the measures are verified by tests and playtests, not by production data.

- **Acceptance criteria covered by an automated test** — baseline: 0 of 16, target: 14 of 14 criteria testable on the start screen alone (all except AC-13 and AC-16) before the step is shipped, and 2 of 2 for AC-13 and AC-16 when the on-board computer supplies the settings content, the result screen and the pause.
- **Reference-image checks V25, V27 and V29 on the start screen, desktop and phone** — baseline: 0 of 6 passing, target: 6 of 6 passing before the step is shipped.
- **First-time players who start a run from the start screen without help** — baseline: 0 observed, target: 3 of 3 players in the first playtest on a real phone and desktop after the step is shipped (measurement: owner observes; owner and date in §8).

## 8. Open questions

- [ ] What is the wording, in Ukrainian and English, of the message shown when the route data cannot be loaded (AC-07)? Default now: «Не вдалося завантажити маршрут» / «Could not load the route». — owner: Product owner, due: before `/sdd:design welcome-screen`
- [ ] By which rule does the game choose the phone layout (two-line touch hint, AC-05) instead of the desktop layout (key table, AC-04)? Default now: a device whose primary input is touch gets the phone layout; the rule is the same one the driving screen uses. — owner: Tech Lead, due: before `/sdd:design welcome-screen`
- [ ] When is the first playtest of the KPI in §7 held and who observes it? Default now: on the playable phone step of the roadmap, observed by the Product owner. — owner: Product owner, due: before `/sdd:design welcome-screen`

## Test plan

Every acceptance criterion of §5 maps to named tests below. Levels were confirmed by the owner per group of criteria (A: AC-01–03, B: AC-04/05/09, C: AC-06/07/08/15, D: AC-10–14/16); the Level column says which level each test lives at. `implement` detects the runner of each level from the repo.

### Levels

| Level | Scope here | Strategy |
|---|---|---|
| unit | Pure rules in `src/core`: road word by zones, best-time text, hint layout choice, focus order, start/ignore transitions, collapse timing, settings defaults | In memory, a fake clock, no browser, no Phaser |
| integration | The storage module against the real browser storage, including a browser where storage is blocked | A real browser engine started for the suite; no hand-written storage fake |
| component | The start screen drawn alone at 1600×900 and 844×390 with a fake route, fake storage and a fake audio recorder | Render the scene in a browser harness; assert drawn texts, colours, control sizes, inactive states, requested sounds |
| visual-regression | The rendered start screen against the approved reference images V25, V27, V29 | Screenshot per state at both sizes; fail on an unintended diff; update baselines deliberately |
| e2e-through-UI | The built game in a real browser, driven by keyboard, mouse and touch | Open the built game, act as the Player, read the screen; a broken route file is served for the error flows |

### AC coverage

| AC | Test name (intent-based) | Level | Expected outcome |
|---|---|---|---|
| AC-01 | greeting and route card show both place names, length and title in the current language; the Ukrainian greeting uses the genitive forms | unit + component | texts match the string tables with the route's names filled in; «з Сосонки до Гаю» |
| AC-01 | window is open at load with no opening animation, map has no player and no progress | component + e2e-through-UI | first frame already shows the open window; no tween runs |
| AC-01 | start screen matches the reference at desktop and phone size | visual-regression | no unintended diff (V25, V27, V29) |
| AC-02 | road word follows terrible-zone share at the 15% and 40% boundaries | unit | below 15% good, from 15% to below 40% so-so, 40% and above very bad; the 15% and 40% values are named constants |
| AC-02 | road word ignores individual holes and humps | unit | same zones with different obstacles give the same word |
| AC-02 | road word is drawn in green, yellow or red | component + visual-regression | colour matches the word in all three states |
| AC-03 | best time is shown as minutes and seconds with the «РЕКОРД» / «BEST» label | unit + component | saved time shown as m:ss in both languages |
| AC-03 | no saved best time shows the empty line | unit + visual-regression | «РЕКОРД —:—» / «BEST —:—» |
| AC-04 | desktop shows goal and three key rows with the driving screen's key hint at 82% size | component + visual-regression | heading, sentence and three rows present at 82% scale |
| AC-04 | desktop hint layout is chosen for a non-touch primary input | unit | key table chosen |
| AC-05 | phone shows the goal and two thumb lines instead of the key table | component + visual-regression | two lines present, no key table |
| AC-05 | phone hint layout is chosen for a touch primary input | unit | thumb lines chosen |
| AC-06 | start button press collapses the window in 0.3 s and the run begins only after it ends | unit + e2e-through-UI | input to the car refused until the collapse ends; run starts at place A |
| AC-06 | start by mouse, touch and Enter plays the confirm sound, then the engine start for a car at 100% | component + e2e-through-UI | confirm sound requested at press, engine sound at run start, condition 100% |
| AC-06 | collapse with reduce motion on is a 0.15 s fade in place | unit + component | fade, no growing |
| AC-07 | invalid or missing route shows the message, start drawn inactive, no place names, length or road word | component + visual-regression | message «Не вдалося завантажити маршрут» / «Could not load the route»; wireframe C |
| AC-07 | pressing start or Enter on a failed route does not start a run | unit + e2e-through-UI | unavailable-action sound requested; screen stays; no run |
| AC-08 | no sound is requested before the first gesture and no error is shown | component + e2e-through-UI | silent load, no message |
| AC-08 | first key press or touch allows sound; focus-move sounds before it are skipped | unit + e2e-through-UI | sound allowed after the gesture; none played before |
| AC-08 | pressing start always leaves sound allowed | e2e-through-UI | confirm and engine sounds audible |
| AC-09 | focus is on start with the yellow outline at open | component + visual-regression | outline on start |
| AC-09 | Tab, Shift+Tab and arrows visit every button; each move requests the item-switch sound | unit + e2e-through-UI | all buttons reachable without a pointer, order stable |
| AC-09 | Enter and Space press the focused button, play the button-press sound and do only that button's action | unit + e2e-through-UI | one action per press |
| AC-10 | pressing ENG changes every text including title, greeting and place names at once | component + e2e-through-UI | all texts English, screen not left, button-press sound requested |
| AC-10 | chosen language is shown after a reload | integration + e2e-through-UI | saved language restored |
| AC-11 | with storage unavailable the game starts in the browser's language (Ukrainian, else English), the switch works for the visit, nothing is saved, sound is on, no error shown | unit + integration + e2e-through-UI | language default correct, switch works, no message, nothing persisted after reload |
| AC-12 | mute silences all sound, shows the muted icon and keeps the saved volumes | unit + component | muted flag on, volumes unchanged |
| AC-12 | second press restores the sound; muted state survives a reload | unit + integration + e2e-through-UI | saved volumes restored; muted at reopen |
| AC-13 | settings button opens the settings content with «Назад» in place of the left column | component | settings content shown |
| AC-13 | «Назад» and Esc return to the start screen with language and sound as left | e2e-through-UI | start screen again, state kept; pending until the settings content exists |
| AC-14 | with settings content unavailable the gear is drawn inactive, press plays the unavailable-action sound and the window stays | component + e2e-through-UI | no navigation, sound requested |
| AC-15 | Esc, P, window blur/focus and page hide/show change nothing on the start screen | unit + e2e-through-UI | no pause opens, no run starts |
| AC-16 | start screen after a result or pause is already open with no collapse or expand and no run | e2e-through-UI | no animation; pending until result and pause exist |
| AC-16 | best-time line shows the time set by the run that just ended | unit + e2e-through-UI | new best time shown; pending until result and pause exist |

### Edge cases / error paths

- AC-07 route data invalid or missing → message shown, start inactive, no run (dedicated rows above).
- AC-08 sound blocked by the browser until a gesture → silent, no error (dedicated rows above).
- AC-11 storage unavailable → starts in Ukrainian for a Ukrainian browser and in English otherwise, switch works for the visit, nothing saved, sound on, no error message (unit with a storage that throws; integration with storage blocked in a real browser; e2e-through-UI switching language with storage blocked).
- AC-14 settings content unavailable → gear drawn inactive, unavailable-action sound requested, screen stays (component; e2e-through-UI pressing it).
- §6.1 saved values edited by hand to invalid ones → ignored, defaults used, no error (unit + integration).
- §6.1 saved best time for another route version → «РЕКОРД —:—» (unit).
- AC-03 best time of 0 or less is not a valid record and shows «РЕКОРД —:—»; a very long drive (over 59:59) is shown as minutes and seconds (mm:ss, minutes not capped) without overflow of its place (unit + visual-regression).
- Text fit: every text fits its place in both languages at both sizes (visual-regression V29).

### Non-functional checks

- Every control is at least 70 CSS px on its shorter side at 844×390 (component, automated size check).
- Every control is reachable and pressable without a pointer (e2e-through-UI focus-order test, same rows as AC-09).
- Every string key exists in both tables and no player-facing literal sits in scenes (unit key-parity test; lint of source files).
- Collapse takes 0.3 s with ease-out and 0.15 s with reduce motion (unit with a fake clock; same rows as AC-06).

### Test data

- Seed: a valid route fixture with known place names, length and damage-level zones, plus fixtures with terrible-zone shares just under and over 15% and 40%; an invalid route fixture; saved-settings fixtures (empty, valid, hand-edited invalid, other route version).
- Integration dependency: the real browser storage of a real browser engine, not a mocked store.
- Cleanup boundary: per test — storage cleared and the sound-allowed flag reset before each test, so runs are independent.

### NFR validation (load)

<!-- N/A: no numeric NFR to load-test (the only numbers are animation times and control sizes, covered above). -->

### CI placement

- On every PR: unit, integration, component.
- On schedule and before a step ships: visual-regression, e2e-through-UI (heavier; run on a real phone-size and desktop-size viewport).
- Rows marked «pending» (AC-13 settings return, AC-16) are written as skipped tests with the reason, and enabled when the settings content, result and pause exist (§7).
