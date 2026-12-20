# On-board computer: start, pause, settings, navigator, result — specification

**Status:** approved. **Scope:** every screen of the game other than driving itself — the start screen, pause and settings, the navigator, the place for a future music player and the result screen — on desktop and on a phone in landscape.

The on-board computer is the centre screen of the car's dashboard ([`interior-ui.md`](interior-ui.md) §3, §5.3). It has two states:

- **compact** — its normal place on the dashboard, where it shows the navigator while the car drives;
- **expanded** — the same screen, with the same bezel and look, grown into a large window over the dimmed scene. While it is expanded, the game is paused.

All menus of the game live in this window. There are no separate menu scenes.

**Reference images** (the acceptance bar; see [`visual-acceptance.md`](visual-acceptance.md)): `travel-art-prepared/reference-scenes/onboard-*.png` — desktop 1600×900: `onboard-start`, `-settings`, `-drive`, `-nav`, `-music`, `-result`; phone 1688×780: `onboard-phone-start`, `-phone-settings`, `-phone-drive`. Two middle frames of the expand animation: `onboard-anim-1`, `-anim-2` (illustration, not an acceptance bar). Checks: [`visual-acceptance.md`](visual-acceptance.md) V25–V29.
**Reference implementation:** `prototypes/onboard/` (painted over `prototypes/interior/`).
**Related:** driving screen [`interior-ui.md`](interior-ui.md); sounds [`sound-design.md`](sound-design.md) §10; damage model and controls [`game-design.md`](game-design.md).

## Definitions

- **Window** — the on-board computer in the expanded state.
- **Tab** — one of the window's three pages shown during a run: Navigator, Music, Settings.
- **Run** — one drive from the start (A) to the finish (B) or to a wrecked car (0%).
- **Segment** — a 100 m piece of the route, used to list the hazards by segment in the navigator (route-schema-draft AC-22).
- **Default value** — a number to start with; it may be tuned without changing this spec.

## 1. Requirements

| # | Requirement |
|---|---|
| B1 | **One device, two states.** The start, pause, settings, navigator, music and result screens are all the on-board computer in the expanded state. The window has the same bezel, screen colour, painting style and lettering as the compact screen ([`interior-ui.md`](interior-ui.md) §2). |
| B2 | **Expanded = paused.** While the window is open during a run, the run is paused (§4). |
| B3 | **Expand and collapse are animated** from and to the compact screen's place on the dashboard (§3). |
| B4 | **The game starts in the window** (start screen, §5). Starting the run collapses the window into the compact navigator. |
| B5 | **Pause is available at any moment of a run:** by key (desktop), by touching the compact screen (both), and automatically when the page is hidden (§4). |
| B6 | **A run never continues by itself** after a pause; only a player action resumes it. |
| B7 | **Settings:** master volume, effects volume, music volume (inactive until a player exists), steering sensitivity, "Reduce motion", language. Settings are saved between visits (§7.4). |
| B8 | **Navigator** shows the route, the driven part, the player, villages, road quality ahead, a warning before broken road, and the position in the best run (§6). |
| B9 | **Room for a music player** is reserved in the compact screen, the window's tabs and the settings; it does nothing until the player is specified (§8). |
| B10 | **Result screen** for the finish and for a wrecked car, in the window (§9). |
| B11 | **Two languages**, Ukrainian and English; all text from the string table (§10). The game title is «Подорож Україною» in Ukrainian and «Travel the Ukraine» in English. |
| B12 | **Every window control works by mouse, touch and keyboard** (§7.5). |
| B13 | **The screens look no worse than the reference images** ([`visual-acceptance.md`](visual-acceptance.md), V25–V29). |

## 2. Layout

Coordinates are in reference pixels, as in [`interior-ui.md`](interior-ui.md) §3.

| | Desktop 1600×900 | Phone 1688×780 |
|---|---|---|
| Compact screen | left 1150, top 650, 380×210 | left 1025, top 560, 320×190 |
| Window | left 130, top 80, 1340×740 | left 50, top 25, 1588×730 |
| Window corner radius | 6% of the shorter side | same |
| Dimming over the scene | `#10161c` at 50% | same |

**Window regions** (heights as share of the window height; desktop / phone):

| Region | Start and Result | Tabs (Navigator, Music, Settings) |
|---|---|---|
| Top bar | none | 11% / 14%: title on the left; run time and best time in the middle; collapse button ⌄ on the right; a thin painted line below |
| Content | the whole window | between the top bar and the tab bar |
| Tab bar | none | 13% / 17%: three equal tabs, icon + label; the active tab is framed in accent yellow |

Everything drawn on the scene (dashboard, wheel, key hint, touch controls) stays visible behind the dimming and does not react while the window is open.

## 3. Expand and collapse

- **Expand:** the screen grows from the compact rectangle to the window rectangle in **0.3 s**, ease-out cubic (default value). The dimming fades from 0% to 50% over the same time. The window content may be drawn once and scaled during the animation.
- **Collapse:** the same motion in reverse, 0.3 s; the dimming fades out.
- **Reduce motion on** (§7.3): no growing; the window fades in or out in place over 0.15 s.
- Input in the window is accepted only after the expand animation ends. Input to the car is accepted only after the collapse animation ends.
- **At game load** the window is already expanded with the start screen; there is no animation.

## 4. Pause

| Trigger | Opens on tab |
|---|---|
| `Esc` or `P` (desktop) | Settings |
| Click or touch on the compact screen | Navigator |
| Click or touch on the gear icon of the compact screen | Settings |
| The page becomes hidden (`visibilitychange` → `hidden`: tab switch, minimised browser, locked phone) | Settings |
| The window loses focus (`blur`) | Settings |

**While paused:**

- the run clock, the car, the traffic and all game logic stop;
- all game sounds stop (engine, noise, rattle, gravel, skid); only menu sounds play ([`sound-design.md`](sound-design.md) §10);
- driving keys and touch controls do nothing.

**Pause screen:** the pause window shows the start screen (§5): the same title, route card, goal, controls, language switch, sound button and settings button. Its main button reads «ПОЇХАЛИ ДАЛІ!» and resumes; next to it a smaller button «Почати знову» ends the run and returns to the start screen already open. Pause has no other content of its own until the tabs above exist.

**Resume:** the button «ПОЇХАЛИ ДАЛІ!» (also `Enter` or `Space` while it is focused), `Esc`, `P` or the collapse button ⌄. The window collapses (§3); when the collapse ends, the run continues and the engine sound restarts at the current speed. Returning to a hidden page shows the paused window and never resumes by itself (B6).

Pause is not available on the start and result screens (no run is going on there); `Esc` on them does nothing.

## 5. Start screen

Shown at game load and after «Меню» on the result screen or «Вийти в меню» in the pause.

| Area (desktop) | Content |
|---|---|
| Top, centred | Game title in accent yellow (`game.title`). Below it, the greeting with the route: «Привіт! Сьогодні їдемо з {from} до {to}.» (in Ukrainian the place names stand in the genitive case, from the route description) |
| Left, route card | The route map as in §6.1, without the player and without progress, with field patches; under it «{from} → {to} · {length} км»; «РЕКОРД mm:ss» (or «РЕКОРД —:—»); the overall road quality word of the route in its colour (§6.2: «дорога: добра / так собі / дуже погана», by the share of the route's length lying in terrible damage-level zones: < 15% good, < 40% so-so, otherwise very bad; default values). |
| Right | «Мета» and the goal sentence. «Керування»: the desktop key table ([`interior-ui.md`](interior-ui.md) §5.6, scaled to 82%); on the phone, two lines: «ліворуч — кермо, праворуч — педалі». |
| Bottom | «ПОЇХАЛИ!» — the largest button, primary (accent yellow), with the play icon. Then the language switch УКР / ENG, the sound button (mute / unmute, §7.2) and the settings button. |

- **«ПОЇХАЛИ!»** (also `Enter`): plays `ui-confirm`, collapses the window, then starts the run: the engine starts as specified in [`sound-design.md`](sound-design.md) §3 when the collapse ends. This press is the user gesture that lets the browser start audio; the audio context is resumed in its handler.
- **Settings button** opens the settings content (§7) in the window, with «Назад» in place of the left column; «Назад» or `Esc` returns to the start screen.
- The route data gives the route names in both languages, the length and the hazards.
- When more than one route exists, the route card becomes a choice of cards; that is outside this spec.

## 6. Navigator

### 6.1 Compact navigator (during a run)

Inside the compact screen, top to bottom (share of the screen height):

| Row | Content |
|---|---|
| 0–25% | Run time `mm:ss` (left); «РЕКОРД mm:ss» in accent yellow (right) — as in [`interior-ui.md`](interior-ui.md) §5.3 |
| 25–40% | **Warning line** (§6.3), empty when there is no warning |
| 40–82% | **Map** as in [`interior-ui.md`](interior-ui.md) §5.3, plus road quality colours on the part ahead (§6.2) and the best-run ring (§6.4) |
| 82–98% | **Music strip** (§8) on the left; the gear icon on the right |

### 6.2 Road quality

- Road quality follows the damage-level zone ([`features/navigator/spec.md`](features/navigator/spec.md) §1, AC-04, AC-12): a good zone is **good** (ok green `#45af56`), an average zone **so-so** (accent `#ffd82b`), a terrible zone **broken** (danger `#ed0008`). The word is drawn in bold `paper` text with a small dot before it in the colour above (`ROAD_WORD_DOT`); there is no coloured plate behind the word; only colours of the ui group of the palette are used. It does not depend on the holes and humps of the route detail.
- The overall road word of the route is set by the share of the route's length in terrible zones: < 15% good, < 40% so-so, otherwise very bad (default values).
- The map draws the part of the route **ahead of the player** with these colours over the marking colour; the driven part stays accent yellow.
- The quality is computed once when the route is loaded (pure function in `core`).

### 6.3 Warning before broken road

- Shown when the start of the next terrible zone (two zones that follow each other count as one stretch) is within **500 m** ahead (default value).
- Text: «⚠ {distance} · дуже погана дорога», the distance rounded down to 50 m («300 м»; «50 м» is the smallest).
- Hidden while the car is inside a terrible zone.

### 6.4 Best-run ring

- During every run the shell records the player's route position once per second.
- When a run finishes with a new best time, these positions are saved with the best time in `localStorage` for this route id (§7.4).
- During a run, an accent-yellow ring on the map shows where the player was at the same run time in the best run. Ahead of the player's dot = behind the record; behind it = ahead of the record.
- No ring when there is no saved best run for this route, or when the route data version differs from the one saved with it.

### 6.5 Navigator tab (expanded)

- **Left, 62% of the width:** the large map — field patches, the route with road quality colours, villages with names, А and Б, the driven part, the player's dot and the best-run ring.
- **Right, «Попереду»:** up to three rows, nearest first, each with an icon, the distance and a caption: the next broken road («дуже погана дорога»), the next village (its name), the finish («фініш, {to}»).
- **Below, «Позначки»:** the legend of the three quality colours and of the ring («де ти був у рекордному заїзді»).

## 7. Settings

### 7.1 Settings tab

| Column | Desktop | Phone |
|---|---|---|
| Left | «Продовжити» (primary, play icon), «Почати заново» (restart icon), «Вийти в меню» (home icon); under them «Esc або P — пауза» in muted text | the same three buttons |
| Right | «Звук»: master volume, «Двигун і удари» volume, «Музика» volume (inactive, marked «скоро»). «Керування»: steering sensitivity. «Менше руху на екрані» switch. «Мова» УКР / ENG | master volume, steering sensitivity, «Менше руху» switch, language |

- **«Почати заново»:** the run restarts from A with 100% condition; the window collapses, and the run starts when the collapse ends. (This column belongs to the Settings tab. Until the tabs exist, the pause window is the start screen of §4 with «ПОЇХАЛИ ДАЛІ!» and «Почати знову», whose restart goes to the start screen; the two restarts must be reconciled when the Settings tab is specified.)
- **«Вийти в меню»:** the run is dropped (no result, no best time), and the window shows the start screen without collapsing.
- Every change takes effect at once and is saved (§7.4).

### 7.2 Sound

| Control | Range | Default | Effect |
|---|---|---|---|
| Master volume | 0–100%, step 10% | 80% | gain of the limiter input ([`sound-design.md`](sound-design.md) §11) |
| «Двигун і удари» | 0–100%, step 10% | 100% | gain of the engine bus and the effects bus together |
| «Музика» | 0–100%, step 10% | 60% | inactive until the music player exists (§8) |
| Sound button on the start screen | on / off | on | mute: master gain 0 without changing the saved volume |

### 7.3 Controls and motion

| Control | Values | Default | Effect |
|---|---|---|---|
| Steering sensitivity | low / medium / high | medium | multiplies the steering rate: 0.7 / 1.0 / 1.3 (default values) |
| «Менше руху на екрані» | on / off | off | camera shake on holes and humps ×0.25 (default value); expand and collapse become fades (§3) |
| Language | УКР / ENG | `uk` when the browser language starts with `uk`, otherwise `en` | all text switches at once, including place names |

### 7.4 Storage

- `localStorage` key `travel.settings`: `{ master, effects, music, muted, steering, reduceMotion, lang }`.
- `localStorage` key `travel.best.<routeId>`: `{ time, routeVersion, positions[] }`: `time` in seconds, a finite number above 0; a record with any other value, or for another route version, counts as no best time (positions per second, §6.4).
- Storage may be missing or throw: the game then runs with defaults and does not save.

### 7.5 Keyboard and focus

- `Tab` / `Shift+Tab` and the arrow keys move focus between controls; `Enter` or `Space` presses a button or toggles a switch; `←` / `→` change a focused slider by one step.
- When the window opens, focus is on its primary button: «ПОЇХАЛИ!» (start screen), «ПОЇХАЛИ ДАЛІ!» (pause window; later «Продовжити» on the Settings tab) or «Ще раз». On the Navigator tab focus is on the tab itself.
- The focused control has a visible accent-yellow outline.
- Menu sounds as in [`sound-design.md`](sound-design.md) §10: `ui-select` on focus move, `ui-click` on press, `ui-error` on an inactive control.

## 8. Music (reserved)

- **Compact screen:** the music strip (§6.1) shows a dashed frame, a note icon and «місце під магнітолу» in muted text. It does not react to input.
- **Music tab:** shown at 40% opacity with the mark «скоро»; selecting it plays `ui-error` and does not switch the tab.
- **Settings:** the music volume slider is drawn inactive with «скоро».
- **Sound graph:** a music bus exists between the sources and the limiter, with the music volume as its gain, so the player can be added without changing the mixing.

## 9. Result screen

Opened at the end of a run; the run is over, there is no pause.

| | Finish | Wrecked (condition 0%) |
|---|---|---|
| Title | «Доїхали!» in accent yellow | «Машина розбита» in danger red |
| Row 1 | «Час» — run time | «Проїхали» — «{driven} / {total} км», one decimal |
| Row 2 | «Рекорд» — best time; «{time} — новий!» in accent yellow when this run set it | «Час» — run time |
| Row 3 | «Стан машини» — condition %, coloured as the condition arc ([`interior-ui.md`](interior-ui.md) §5.2) | «Найбільше болю» — the hit that took the most condition: «{object} на {speed} км/год» (object names from the string table) |
| Buttons | «Ще раз» (primary, restart icon), «Меню» (home icon) | same |

- **«Ще раз»** (also `Enter`): the window collapses and a new run starts from A.
- **«Меню»:** the start screen, without collapsing.
- The window opens 1 s after the finish line or after the hit that reaches 0% (default value), so the player sees the moment.
- A new best time is saved before the screen opens (§7.4).

## 10. Strings

New keys, added to the string table of [`interior-ui.md`](interior-ui.md) §6.

| Key | uk | en |
|---|---|---|
| `game.title` | Подорож Україною | Travel the Ukraine |
| `start.greeting` | Привіт! Сьогодні їдемо з {from} до {to}. | Hi! Today we drive from {from} to {to}. |
| `start.length` | {from} → {to} · {km} км | {from} → {to} · {km} km |
| `start.road.good` / `.soso` / `.bad` | дорога: добра / так собі / дуже погана | road: good / so-so / very bad |
| `start.goalTitle` | Мета | Goal |
| `start.goal` | Доїхати якнайшвидше і не розбити машину. | Get there fast without wrecking the car. |
| `start.controlsTitle` | Керування | Controls |
| `start.touchHint` | ліворуч — кермо, праворуч — педалі | left thumb: steer, right thumb: pedals |
| `start.go` | ПОЇХАЛИ! | LET'S GO! |
| `common.back` | Назад | Back |
| `pause.title` | ПАУЗА | PAUSED |
| `pause.go` | ПОЇХАЛИ ДАЛІ! | KEEP GOING! |
| `pause.restart` | Почати знову | Start over |
| `pause.quit` | Вийти в меню | Quit to menu |
| `pause.keys` | Esc або P — пауза | Esc or P — pause |
| `tab.nav` / `tab.music` / `tab.settings` | Навігатор / Музика / Налаштування | Navigator / Music / Settings |
| `common.soon` | скоро | soon |
| `set.sound` | Звук | Sound |
| `set.master` | Загальна гучність | Master volume |
| `set.effects` | Двигун і удари | Engine and hits |
| `set.music` | Музика | Music |
| `set.controls` | Керування | Controls |
| `set.steering` | Чутливість керма | Steering sensitivity |
| `set.steering.low` / `.mid` / `.high` | низька / середня / висока | low / medium / high |
| `set.reduceMotion` | Менше руху на екрані | Reduce motion |
| `set.lang` | Мова | Language |
| `nav.warnBad` | {m} м · дуже погана дорога | {m} m · very bad road |
| `nav.ahead` | Попереду | Ahead |
| `nav.finish` | фініш, {to} | finish, {to} |
| `nav.legend` | Позначки | Legend |
| `nav.good` / `.soso` / `.bad` | добра дорога / так собі / розбита | good road / so-so / broken |
| `nav.ghost` | де ти був у рекордному заїзді | your best run at this time |
| `music.slot` | місце під магнітолу | room for the radio |
| `music.soon` | Скоро тут буде магнітола | The car radio is coming soon |
| `result.finish` | Доїхали! | Made it! |
| `result.wrecked` | Машина розбита | The car is wrecked |
| `result.time` | Час | Time |
| `result.best` | Рекорд | Best |
| `result.newBest` | {time} — новий! | {time} — new! |
| `result.condition` | Стан машини | Car condition |
| `result.distance` | Проїхали | Distance |
| `result.worstHit` | Найбільше болю | Worst hit |
| `result.hitAt` | {object} на {speed} км/год | {object} at {speed} km/h |
| `result.again` | Ще раз | Again |
| `result.menu` | Меню | Menu |

## 11. Sprites

Painted in the same way as the interior sprites ([`interior-ui.md`](interior-ui.md) §4), from `prototypes/onboard/`:

| Sprite | Use |
|---|---|
| `window-frame-desktop` 1360×760, `window-frame-phone` 1608×750 | window bezel and screen with glare |
| `button-primary`, `button-secondary` | nine-slice button backgrounds |
| `slider-knob`, `switch-on`, `switch-off`, `segmented-bg` | controls |
| `icon-gear`, `-note`, `-pin`, `-play`, `-restart`, `-home`, `-down`, `-speaker`, `-speaker-off`, `-warn`, `-flag` | icons, painted in paper colour; the shell tints them |
| `map-fields` | field patches for the large maps |

## 12. Architecture

- **`core` (pure, unit-tested):** road quality by damage-level zone and the overall road word (§6.2); the next warning and the «Попереду» list from the player's position (§6.3, §6.5); the best-run ring position from the saved positions and the run time (§6.4); the result data (§9: worst hit, distance); the paused state, during which `core` time does not advance.
- **Shell (`src/game/`):** one on-board computer object that owns both states, the animation, the dimming, the tabs and the input focus; it reads the `core` state and the settings. A small settings store reads and writes `localStorage` (§7.4).
- **Page lifecycle:** the shell listens to `visibilitychange` and `blur` and opens the pause (§4).
- **Audio:** pause suspends the game buses; the master, effects and music gains come from the settings (§7.2).
- **Test values** for the visual test mode: as in [`interior-ui.md`](interior-ui.md) §7, plus — start screen: progress 0, condition 100%, speed 0; result (finish): time 02:31, best 02:31 (new), condition 23%; ring at progress 0.47.

## 13. Open questions

| # | Question |
|---|---|
| O1 | Are the default road-word limits (15% and 40% of the route's length in terrible zones, §6.2) and the 500 m warning distance (§6.3) right in play? To check on the first playable route. |
