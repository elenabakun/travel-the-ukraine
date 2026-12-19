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
**Then** the window is already open over the dimmed scene, with no opening animation, and shows the game title in accent yellow («Подорож Україною» in Ukrainian, «Travel the Ukraine» in English) and, below it, the greeting «Привіт! Сьогодні їдемо з <from> до <to>.» («Hi! Today we drive from <from> to <to>.») with the route's two place names in the current language; on the left, the route card with the route map with field patches, without the player and without progress, the line «<from> → <to> · <length> км» («<from> → <to> · <length> km»), the best-time line and the road quality word

### AC-02 (US-01) — cross-context

**Given** the route data holds the list of holes and humps along the route
**When** the start screen is shown
**Then** the road quality word of the route card is «дорога: добра» («road: good») in green when fewer than 15% of the route's 100 m segments are broken, «дорога: так собі» («road: so-so») in yellow when the share is below 40%, and «дорога: дуже погана» («road: very bad») in red otherwise, where a segment is broken when its hazard score is 4 or more, the score being 1 for each pothole, 2 for each big pothole and 2 for each hump in the segment (the 15%, 40% and score values are default values that may be tuned)

### AC-03 (US-01) — cross-context

**Given** the Player has finished the route before and a best time is saved for it
**When** the start screen is shown
**Then** the route card shows «РЕКОРД» followed by that time as minutes and seconds («BEST» in English), and when no best time is saved it shows «РЕКОРД —:—» («BEST —:—»)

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

**Given** the Player is on the result screen or the pause window, having ended a run with the result screen's «Меню» («Menu»), or with «Вийти в меню» («Quit to menu») from the pause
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
