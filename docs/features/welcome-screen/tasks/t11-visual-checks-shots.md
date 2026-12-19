---
id: T11
title: "Extend npm run shots to photograph the start screen for checks V25, V27 and V29"
layer: "tests"
deps: ["T10"]
blocks: []
acs: ["AC-01", "AC-04", "AC-05"]
files_hint: ["scripts/shots.mjs", "docs/visual-acceptance.md"]
owner: "<TBD lead>"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T11 — Extend npm run shots to photograph the start screen for checks V25, V27 and V29

## Place in the sequence

- **Blocked by:** T10 — Wire layout, RouteLoad and the start screen: open at load and after a drive, begin the run after the collapse · **Blocks:** nothing (last in its chain) · **Wave:** 7.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to see a greeting, the game title and the route I am about to drive, with its length, my best time and the road quality
> **So that** I know what I am playing and how my earlier result compares
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task produces the screenshots the owner compares with the reference images, in both layouts, and fails on any console error.

## Inlined context

> **QG-2. Looks as painted**
> - **When:** the visual test mode shoots the start screen at 1600×900 and 844×390 CSS px.
> - **Then:** the screen is no worse than the reference images; checks V25, V27 and V29 pass 6 of 6 (desktop and phone).
> - **How verify:** `npm run shots`, each screenshot put next to its reference image and marked pass or fail by the owner ([`docs/visual-acceptance.md`](../../visual-acceptance.md) §3). `npm run shots` also fails on any console or page error.
>
> — `sad.md §10, QG-2, verbatim` · full text: [sad.md](../sad.md)

> | Test mode | `?layout=phone` or `?layout=desktop` overrides the layout (ADR-0001); the visual test mode seeds fixed values (progress 0, condition 100%, speed 0) through the model's inputs. | `docs/onboard-computer.md` §12, `docs/visual-acceptance.md` §3 |
>
> — `sad.md §8, Test mode, verbatim` · full text: [sad.md](../sad.md)

> | Look | start screen at 1600×900 and 844×390 CSS px no worse than the reference images | visual checks V25, V27, V29 in the visual test mode |
> | Text fit | every text of the screen fits its place in both languages, desktop and phone | visual checks V29 against the reference images |
>
> — `spec.md §6, NFR rows Look and Text fit, verbatim` · full text: [spec.md](../spec.md)

Reference images and the pass/fail marking procedure are in [`docs/visual-acceptance.md`](../../../visual-acceptance.md) §3 (V25, V27, V29); the owner marks each pair. `npm run shots` already serves `dist/`, opens Chrome and fails on a console or page error.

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

- [ ] Add shots of the start screen at `?layout=desktop` (1600×900) and `?layout=phone` (844×390 CSS px, 2×) in states default, route failed (via a test seed), English — `scripts/shots.mjs`
- [ ] Name outputs `shots/start-<layout>-<state>.png`; ensure the script still fails on a console or page error
- [ ] Record in `docs/visual-acceptance.md` which shot pairs with which reference (V25, V27, V29)

## Edge cases

| Case | Behaviour |
|---|---|
| Console error during a shot | The script exits non-zero |
| Font not yet available | Shot still produced; text fit (V29) is marked by the owner as not passable until the web font lands (sad §11) |

## Definition of Done

- [ ] `npm run shots` writes the six shots for desktop and phone and exits 0 on a clean page
- [ ] The owner has the shots next to the reference images for V25, V27, V29
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
