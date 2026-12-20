# Driving screen: interior and dashboard — specification

**Status:** approved. **Scope:** the screen the player sees while driving, on desktop and on a phone in landscape.

The driving screen is the view through the windscreen of the player's car, with the car's dashboard across the bottom. Every indicator and every on-screen control is part of the car: there is no separate overlay on top of the picture.

**Reference images** (the acceptance bar; see [`visual-acceptance.md`](visual-acceptance.md)):
`travel-art-prepared/reference-scenes/interior-desktop.png` (1600×900) and `interior-phone.png` (1688×780).
**Sprites:** `travel-art-prepared/sprites/interior/`. **Reference implementation:** `prototypes/interior/`.
**Related:** controls and indicators [`game-design.md`](game-design.md) §3–§4; damage model §1 and §7; colours [`palette/README.md`](palette/README.md).

## 1. Requirements

| # | Requirement |
|---|---|
| R1 | **Style: naive painting of a modern car.** Everything is painted in the naive gouache style of the game art. No retro elements: no brass gauges, cassette radio, paper map or segment-display digits. |
| R2 | **Only the windscreen and the dashboard are visible.** No roof, sun visor, pillars or rear-view mirror. |
| R3 | **All indicators are on the dashboard:** speed, car condition in %, route progress, elapsed time and best time. |
| R4 | **Phone pedals carry symbols, not words.** Gas: a green circle with upward chevrons. Brake: the **STOP** road sign (red octagon with the word STOP). The "no entry" sign is not used. |
| R5 | **The desktop version shows which keys control the car** (§5.6). |
| R6 | **Damage is visible on the car:** a crack on the windscreen grows as condition drops (§5.5). The exact condition is always shown as a number. |
| R7 | **Two languages, Ukrainian and English.** Every text comes from the string table (§6). |
| R8 | **The screen looks no worse than the reference images** ([`visual-acceptance.md`](visual-acceptance.md), V18–V24). |

## 2. Style

- **Painting.** Every element is painted, not flat vector:
  - wobbly hand-drawn outlines;
  - a base fill with brush dabs in lighter and darker shades of the base;
  - a soft light from above;
  - a painted dark outline;
  - brush grain blended in soft-light at 50%.

  The sprites already contain all of this. The game only places, rotates, masks and tints them.
- **Colours.** Only colours from the official palette (`docs/palette/palette.json`), plus the screen colour below:

  | Part | Colour |
  |---|---|
  | dashboard | grey `#595c5a` (palette `thatch`), top edge 1.3× lighter |
  | outlines | ink `#2b2a28` |
  | screens | dark `#24323a` (not yet in the palette, see U6) |
  | text on screens | paper `#fbe8b6`; best time in accent `#ffd82b` |
  | good / warning / danger | ok `#45af56` / accent `#ffd82b` / danger `#ed0008` |

- **Lettering.** Each letter is slightly tilted and shifted, so text looks hand-painted. The jitter is chosen once per text change, never every frame. Numbers that change every frame (speed, %) are drawn without jitter so they don't shimmer.
- **Font:** undecided (U1). The reference images use URW Gothic, bold for numbers and regular for labels. The game needs a web font with Cyrillic whose licence allows bundling.

## 3. Layout

Coordinates are in reference pixels. The game scales the whole picture to the screen and keeps the desktop and phone layouts.

**Desktop**, 1600×900 (16:9):

| Element | Position | Size |
|---|---|---|
| Scene (windscreen view) | whole screen, behind everything | 1600×900 |
| Dashboard top edge | wavy, from y 640 at the sides to y 600 in the middle | the dashboard reaches the bottom |
| Instrument screen | centre x 800, y 800 | 420×170 |
| Steering wheel | hub at x 800, y 1000 (below the screen edge) | radius 360; the instrument screen shows through the top of the rim |
| Centre screen | left x 1150, top y 650 | 380×210 |
| Key hint | left x 60, top y 680 | 420×190 |
| Windscreen crack | around x 1370, y 150, right of the driver's line of sight | by stage (§5.5) |

**Phone, landscape**, 1688×780 reference (844×390 CSS px at 2×). Scale factor k = 0.82.

| Element | Position | Size |
|---|---|---|
| Scene | the same scene, cropped: source rows from y 70 | — |
| Dashboard top edge | wavy, from y 545 to y 510 | — |
| Instrument screen | centre x 844, y 690 | 380×160; numbers larger than on desktop |
| Steering wheel | hub x 844, y 860 | radius 300 |
| Centre screen | left x 1025, top y 560 | 320×190 |
| Steer left / right pads | centres x 120 and x 330, y 690 | radius 78 (about 78 CSS px across) |
| Brake pedal | left x 1355, top y 610 | 150×140 |
| Gas pedal | left x 1530, top y 470 | 135×280 |
| Key hint | not shown | — |

Every touch target is at least 70 CSS px. This is above Google's 48×48 dp guideline (https://support.google.com/accessibility/android/answer/7101858) and the 44×44 CSS px of WCAG 2.5.5 (https://www.w3.org/WAI/GL/mobile-a11y-tf/wiki/Proposed_SC_Target_Size). Comfort on a real phone is to be verified (U5).

## 4. Sprites

All are in `travel-art-prepared/sprites/interior/`: PNGs with transparency at reference size. The build step `npm run art` downscales them like the other art. The game draws the dynamic content at run time: numbers, texts, the map route and the lit part of the gauge arcs.

| Sprite | Size | Use |
|---|---|---|
| `dashboard` | 1600×320 | dashboard body; its top edge is at sprite y ≈ 30–70. On desktop the sprite's top is at screen y 570 |
| `steering-wheel` | 760×760 | the wheel, centred: a thick rim and two spokes 120° apart, both below the hub; rotated about its centre (§5.4) |
| `cluster-frame` | 440×190 | instrument screen with bezel and glare; arcs and numbers are drawn on it |
| `centre-screen-frame` | 400×230 | centre screen with bezel |
| `centre-screen-map` | 340×120 | green map panel inside the centre screen |
| `screen-glare` | 440×230 | optional glare over a screen, drawn after its content |
| `gauge-arc-track` | 150×150 | the dim, unlit arc: full sweep from 144° to 396° (0° = right, clockwise) |
| `gauge-arc-speed` | 150×150 | lit speed arc, green → yellow → red along the sweep; shown up to the current speed with an angular mask |
| `gauge-arc-green` / `-yellow` / `-red` | 150×150 | lit condition arc in its current colour, shown up to the condition with a mask |
| `map-village` | 24×24 | village dot on the map |
| `map-car` | 36×36 | player position on the map |
| `touch-steer-left` / `-right` | 180×180 | phone steering pads |
| `pedal-brake` | 170×170 | phone brake: STOP sign on a rubber pedal |
| `pedal-gas` | 160×300 | phone gas: green circle with chevrons on a tall pedal |
| `key-hint-uk` / `key-hint-en` | 440×210 | desktop key hint, per language |
| `crack-1-chip` / `crack-2-crack` / `crack-3-web` | 120 / 260 / 340 square | windscreen crack stages |

The sprites are regenerated by `prototypes/interior/export-sprites.cjs` (see its README), from the same painting code as the reference images.

## 5. Behaviour

### 5.1 Speed (left half of the instrument screen)

- The exact speed as a large number in km/h, with the label `км/год` / `km/h` below it.
- An arc sweeping 0–160 km/h, lit up to the current speed. The lit part is green up to 96 km/h, yellow up to 128 km/h and red above (default values; see U3).

### 5.2 Car condition (right half of the instrument screen)

- The exact condition as a number with `%`, with the label `СТАН` / `CONDITION`.
- An arc lit up to the condition: green at 60% and above, yellow from 30% to 59%, red below 30%.
- On every hit that lowers the condition, the number blinks red for 0.5 s (default value).

### 5.3 Centre screen: time, best time, route

- **Top left:** time since the start of the run, `mm:ss`.
- **Top right:** `РЕКОРД mm:ss` / `BEST mm:ss` in accent yellow: the best finish time for this route, stored in `localStorage` per route id. Before the first finish on the route: `РЕКОРД —:—` / `BEST —:—`.
- **Map:**
  - the whole route from start to finish, drawn from the route data as a wavy painted line in the marking colour;
  - the driven part in accent yellow;
  - villages from the route data as red dots with their names;
  - the player's position as `map-car`;
  - the end labels `А` / `Б` in Ukrainian and `A` / `B` in English; place names from the route data, in the current language.
- The centre screen is the on-board computer. Its warning line, road quality colours, best-run ring, music strip and gear icon, and its expanded state (start, pause, settings, navigator, result) are specified in [`onboard-computer.md`](onboard-computer.md).

### 5.4 Steering wheel

- Rotates with the wheel value −1…+1, which maps to ±0.75 turns (±270°, 1.5 turns from lock to lock, fewer than a car's 2.3–3 so that a key press reaches the lock quickly). The longer a steering key is held, the faster the wheel turns: [`engine-and-braking.md`](engine-and-braking.md) §4.
- It only shows the steering; it is not a control.

### 5.5 Windscreen crack

| Condition | Crack sprite |
|---|---|
| 100–81% | none |
| 80–61% | `crack-1-chip` |
| 60–31% | `crack-2-crack` |
| 30–0% | `crack-3-web` |

- The thresholds are default values.
- The crack changes at the moment of the hit that crosses a threshold.
- The crack never covers the road ahead: it stays in the upper right part of the windscreen.
- The crack has no sound of its own.

### 5.6 Desktop key hint

- Three rows, key → action:
  - `W` or `↑` → gas (green chevrons);
  - `S` or `↓` → brake (STOP sign);
  - `A D` or `← →` → steer (small wheel).
- The words come from the string table.
- Default behaviour (see U2): visible at the start of a run; fades out once the player has used both gas and steering; shown again on the pause screen.

### 5.7 Phone controls

- **Left thumb:** two round pads. Holding one steers left or right. The touch zone is larger than the painted pad.
- **Right thumb:** brake on the left and the tall gas pedal on the right, as in a real car.
- A held pedal is drawn pressed: 4 px lower and slightly darker.
- Multi-touch: steering and a pedal work at the same time.
- All inputs map to the single `Controls` value (ADR-0003).

## 6. Strings

| Key | uk | en |
|---|---|---|
| `game.title` | Подорож Україною | Travel the Ukraine |
| `hud.speedUnit` | км/год | km/h |
| `hud.condition` | СТАН | CONDITION |
| `hud.best` | РЕКОРД | BEST |
| `hud.routeFrom` / `hud.routeTo` | А / Б | A / B |
| `keys.or` | або | or |
| `keys.gas` | газ | gas |
| `keys.brake` | гальмо | brake |
| `keys.steer` | кермо | steer |

`STOP` on the brake pedal is part of the road sign and is never translated. In Ukraine this is sign 2.2 «Проїзд без зупинки заборонено», a red octagon with the word STOP (https://www.obozrevatel.com/avto-oboz/mozhno-li-proehat-bez-ostanovki-byistryij-test-na-znanie-pdd.htm; not checked against the official text of the traffic rules).

## 7. Architecture

- **Drawn by the shell, not `core`.** The Phaser shell (`src/game/`) draws the interior. It reads speed, condition, progress, time and steering from the `core` state; `core` knows nothing about sprites (ADR-0003).
- **Layers**, back to front:
  1. the scene;
  2. the windscreen crack;
  3. the dashboard;
  4. the screens and their content;
  5. the steering wheel (the instrument screen shows through the top of the rim);
  6. the key hint and the touch controls.
- **Cost:** about 20 static sprites, a few texts and two masked arcs per frame.
- **Test mode:** the visual test mode ([`visual-acceptance.md`](visual-acceptance.md) §3) shoots the desktop and phone driving screens over the broken-road scene with these values: speed 54 km/h; condition 62%; time 02:41, best 02:35; progress 0.42; steering −0.12 rad; villages «Сосонка» at 0.25, «Вишневе» at 0.55, «Гай» at 0.8 (test names only).

## 8. Open questions

| # | Question |
|---|---|
| U1 | Which web font (with Cyrillic and a licence that allows bundling) is used for numbers and labels? |
| U2 | When is the desktop key hint hidden? (Default in §5.6.) |
| U3 | Do the speed arc colours stay at fixed speeds (96 / 128 km/h), or follow the damage model? |
| U5 | Are the readability and touch sizes comfortable on a real phone? |
| U6 | Is the screen colour `#24323a` added to the palette's UI group? |
