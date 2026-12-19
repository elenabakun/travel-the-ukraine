---
id: T9
title: "Wire pointer, touch and key input, focus outline and collapse drawing in the start screen view"
layer: "ui"
deps: ["T8"]
blocks: ["T10"]
acs: ["AC-06", "AC-09", "AC-10", "AC-12", "AC-13", "AC-14"]
files_hint: ["src/game/onboard/StartScreenView.ts", "src/game/input/"]
owner: "<TBD lead>"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T9 — Wire pointer, touch and key input, focus outline and collapse drawing in the start screen view

## Place in the sequence

- **Blocked by:** T8 — Draw the start screen: window, title, route card, goal and controls (desktop and phone) · **Blocks:** T10 — Wire layout, RouteLoad and the start screen: open at load and after a drive, begin the run after the collapse · **Wave:** 5.
- **Lane:** shares `src/game/onboard/StartScreenView.ts` with T8 — serialized.

## Why (user story)

> **As a** Player
> **I want** to start the run with one large button or with `Enter`
> **So that** the drive begins immediately and with sound
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task makes the drawn buttons work: press by mouse, touch or keyboard, the visible focus, mute and language states, and the collapse animation.

## Inlined context

> | State | Trigger / condition | Components | Source-ref |
> |---|---|---|---|
> | muted | AC-12: Player presses the sound button | Secondary button + muted speaker icon | as A, icon differs |
> | settings unavailable | AC-14: settings content missing | Secondary button + gear icon drawn inactive | as A, one button differs |
> | collapsing | AC-06: start pressed; 0.3 s ease-out cubic (0.15 s fade with Reduce motion) | Window frame (scaling toward the compact screen), dimming | wireframe D |
>
> — `screens.md, SCR-01 states «muted», «settings unavailable», «collapsing», verbatim` · full text: [screens.md](../screens.md)

> Wireframe D — collapsing: the window rectangle (left 130, top 80, 1340×740 on desktop) shrinks and moves to the compact screen (left 1150, top 650, 380×210) while the dimming fades from 50% to 0.
>
> ## New components
>
> | Component | Why no existing primitive fits | Registered in design-system |
> |---|---|---|
> | Route card panel | A framed, painted panel that holds the route map and three text lines; the primitive list and `onboard-computer.md` §11 have no card or panel sprite (the prototype draws a rounded rectangle) | pending (no design-system file yet) |
>
> — `screens.md, SCR-01 wireframe D, verbatim` · full text: [screens.md](../screens.md)

> **D10 — touch targets are measured on the hit area.** (The figures below — 67 and 56 CSS px, 140 reference px, 1588×730 — are derived from the prototype and `docs/onboard-computer.md` §2, not taken from spec §6, which says only 70 CSS px.) The approved phone layout paints the primary button about 67 CSS px high and the language switch, sound button and settings button about 56 CSS px (computed from `prototypes/onboard/bk.js`, window 1588×730 from `docs/onboard-computer.md` §2, 0.5 CSS px per reference px). Each control therefore gets an invisible touch zone of at least 140 reference px (70 CSS px) on its shorter side around the unchanged painted button, as the steering pads already do (`docs/interior-ui.md` §5.7); the zones are spaced so they do not overlap, and the model exposes the rectangles for the test.
>
> — `sad.md §10, D10 and §11 rows, abridged` · full text: [sad.md](../sad.md)

> | Keyboard | While a window is open, Phaser key capture (`addCapture`) stops `Tab`, the arrows, `Space` and `Enter` from reaching the browser; the capture is released when the collapse ends so the page can be left by keyboard. | here |
>
> — `sad.md §8, Keyboard, verbatim` · full text: [sad.md](../sad.md)

The view only turns events into model calls (`press(id)`, `focusNext()`, …) and draws what the model exposes (focus, inactive flags, `collapse.progress`, muted icon, language segment). Touch zones use the model’s hit rectangles; spacing of the four small phone controls is raised by about 8 reference px so their zones do not overlap.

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

### AC-09 (US-03) — happy path

> **Given** the window has just opened
> **When** the Player has not touched any control
> **Then** the keyboard focus is on «ПОЇХАЛИ!» with a visible accent-yellow outline, `Tab`, `Shift+Tab` and the arrow keys move the focus through all buttons of the screen, each move plays the item-switch menu sound, `Enter` or `Space` presses the focused button and plays the button-press menu sound, and pressing it does only what that button does
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-10 (US-04) — happy path

> **Given** the start screen is open in Ukrainian
> **When** the Player presses «ENG» of the language switch «УКР / ENG»
> **Then** every text of the screen, including the title, the greeting and the place names, changes to English at once without leaving the screen, the button-press menu sound plays, and the same language is shown the next time the game is opened
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-12 (US-05) — happy path

> **Given** the start screen is open with the sound on
> **When** the Player presses the sound button
> **Then** all sound is muted, the button shows the muted speaker icon, the saved volumes are unchanged, and pressing the button again restores the sound at the saved volumes; the muted state is shown again the next time the game is opened
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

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

## Checklist

- [ ] Pointer/touch down on a hit rectangle → model press; `Enter`/`Space`/`Tab`/`Shift+Tab`/arrows → model calls; enable `addCapture` for these keys while the window is open and release it when the collapse ends — `StartScreenView.ts`
- [ ] Draw the accent-yellow outline on the focused button; inactive buttons drawn inactive; muted speaker icon; УКР/ENG active segment
- [ ] Draw the collapse from `collapse.progress`: window rect → compact rect and dimming 50% → 0; fade in place when Reduce motion is on
- [ ] Request sounds only through the model intents (no direct audio calls)
- [ ] Space the phone controls so hit rectangles do not overlap (the model test must still pass)

## Edge cases

| Case | Behaviour |
|---|---|
| Press during the collapse | Ignored |
| Reduce motion on | Fade in place, 0.15 s |
| Touch on the gap between two buttons | No press |

## Definition of Done

- [ ] `npm run lint`, `npm test`, `npm run build` pass
- [ ] Manual check: every button reachable and pressable by keyboard alone, and by touch at 844×390 CSS px
- [ ] Hard rule «the renderer never changes game state» holds: the view calls model methods only
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
