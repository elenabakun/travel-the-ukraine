---
id: T8
title: "Draw the start screen: window, title, route card, goal and controls (desktop and phone)"
layer: "ui"
deps: ["T3", "T5", "T7"]
blocks: ["T9"]
acs: ["AC-01", "AC-02", "AC-04", "AC-05"]
files_hint: ["src/game/onboard/StartScreenView.ts", "src/game/ui/"]
owner: "<TBD lead>"
estimate: "L"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T8 — Draw the start screen: window, title, route card, goal and controls (desktop and phone)

## Place in the sequence

- **Blocked by:** T3 — Add layoutProfile: desktop or phone from the primary pointer, T5 — Add start.* strings to uk.json and en.json with a parity test, T7 — Add the start-screen model: buttons, route state, intents and hit areas · **Blocks:** T9 — Wire pointer, touch and key input, focus outline and collapse drawing in the start screen view · **Wave:** 4.
- **Lane:** shares `src/game/onboard/StartScreenView.ts` with T9 — serialized.

## Why (user story)

> **As a** Player
> **I want** to see a greeting, the game title and the route I am about to drive, with its length, my best time and the road quality
> **So that** I know what I am playing and how my earlier result compares
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task paints the screen from the model: title, greeting, route card with road word, goal, key table or thumb lines.

## Inlined context

> | State | Trigger / condition | Components | Source-ref |
> |---|---|---|---|
> | default (desktop) | AC-01, AC-04, AC-06, AC-09: route loaded, primary pointer not touch; focus on the start button | Window frame, Lettered text, Route card panel (NEW), Route map, Key hint, Primary button + play icon, Segmented control УКР / ENG, Secondary button + speaker icon, Secondary button + gear icon, Focus outline | wireframe A |
> | default (phone) | AC-05: primary pointer is touch; two thumb lines instead of the key table | same, without Key hint; Lettered text for the two thumb lines | wireframe B |
> | road word good / so-so / bad | AC-02: terrible zones under 15% / under 40% / otherwise | Lettered text in green / yellow / red | as A, one word and colour differ |
> | route failed | AC-07: route data invalid or missing | Lettered text (plain message `start.routeError`), Primary button drawn inactive, no Route map, no place names, no length | wireframe C |
> | language English | AC-10: Player presses ENG | Segmented control (ENG active), all Lettered text from `en.json`, `key-hint-en` | as A, texts differ |
>
> — `screens.md, SCR-01 states, verbatim` · full text: [screens.md](../screens.md)

> Wireframe A — default, desktop (structure only):
>
> ```text
> +---------------------------------------------------------------+
> |                    Подорож Україною (accent)                   |
> |        Привіт! Сьогодні їдемо з <from> до <to>.               |
> |  +-------------------------+   Мета                           |
> |  |   [route map + fields]  |   Доїхати якнайшвидше і не       |
> |  |                         |   розбити машину.                |
> |  +-------------------------+   Керування                      |
> |  <from> → <to> · <km> км       [key hint: W/↑ gas, S/↓ brake,  |
> |  РЕКОРД mm:ss   дорога: ...     A D/← → steer]                 |
> |  [ > ПОЇХАЛИ! ]*   [УКР|ENG]  [speaker] [gear]                |
> +---------------------------------------------------------------+
>   * focused: accent-yellow outline
> ```
>
> Wireframe B — default, phone (right column differs):
>
> ```text
> |  Мета          Доїхати якнайшвидше і не розбити машину.       |
> |  Керування     ліворуч — кермо,                               |
> |                праворуч — педалі                              |
> ```
>
> — `screens.md, SCR-01 wireframes A and B, verbatim` · full text: [screens.md](../screens.md)

> | Route card panel | A framed, painted panel that holds the route map and three text lines; the primitive list and `onboard-computer.md` §11 have no card or panel sprite (the prototype draws a rounded rectangle) | pending (no design-system file yet) |
>
> — `screens.md, New components, verbatim` · full text: [screens.md](../screens.md)

> - **D9.** The route card draws the route map with the navigator's renderer (geometry from the route skeleton in `core`, drawing in `game`), with no player and no progress. Until the navigator exists, the card draws a plain stand-in rectangle.
>
> — `sad.md §5, D9, verbatim` · full text: [sad.md](../sad.md)

>         └── StartScreenView.ts    NEW draws the model; turns pointer and key events into model calls; the route card uses the navigator's map renderer
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

Reuse (no new primitive unless listed): painted window frame, lettered text, key hint sprites `key-hint-uk` / `key-hint-en` (`docs/interior-ui.md` §4), painted primary/secondary buttons, icons, `map-fields` — all from `src/game/ui/` and `public/assets/`. The only new component is **Route card panel**. Until the navigator map renderer exists the card draws a stand-in rectangle (D9). Visual authority: reference images V25, V27, V29 and `prototypes/onboard/`.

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

### AC-02 (US-01) — cross-context

> **Given** the route description holds the damage-level zones of the route
> **When** the start screen is shown
> **Then** the road quality word of the route card is «дорога: добра» («road: good») in green when terrible zones make up less than 15% of the route's length, «дорога: так собі» («road: so-so») in yellow when they make up less than 40%, and «дорога: дуже погана» («road: very bad») in red otherwise (the 15% and 40% values are default values that may be tuned); the word depends only on the zones, never on individual holes or humps
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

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

## Checklist

- [ ] Draw the open window over the dimmed scene with no opening animation; title in accent yellow, greeting with the two place names — `StartScreenView.ts`
- [ ] Route card: panel, map (stand-in rectangle until the navigator renderer lands), line `from → to · length`, best-time line from the model, road word coloured green / yellow / red
- [ ] Right side: goal and controls; desktop shows the key table with `key-hint-*` at 82% size, phone shows the two thumb lines
- [ ] Route failed: plain message from `start.routeError`, no card, no place names
- [ ] All text through `t()` from the model’s current language; re-draw on language change
- [ ] Add `?layout=` seeds to the visual test mode if missing so both layouts can be shot

## Edge cases

| Case | Behaviour |
|---|---|
| Long Ukrainian place names | Text fits its place (V29), wraps or scales by the prototype rule |
| English strings | Fit in the same places |
| Route failed | Message and inactive start only; no map, no length |

## Definition of Done

- [ ] `npm run build` and `npm run lint` pass; no literal player-facing strings in the view
- [ ] Screens at 1600×900 and 844×390 CSS px drawn for states default, best time none, road word ×3, route failed, English
- [ ] The view only reads the model; no game state changed by it
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
