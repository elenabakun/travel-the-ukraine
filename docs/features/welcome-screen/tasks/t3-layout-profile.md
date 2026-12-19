---
id: T3
title: "Add layoutProfile: desktop or phone from the primary pointer"
layer: "domain"
deps: ["T1"]
blocks: ["T7", "T8", "T10"]
acs: ["AC-04", "AC-05"]
files_hint: ["src/game/input/model/layout-profile.ts", "src/game/input/model/layout-profile.test.ts"]
owner: "<TBD lead>"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T3 — Add layoutProfile: desktop or phone from the primary pointer

## Place in the sequence

- **Blocked by:** T1 — Allow Phaser-free model tests under src/game/**/model/ · **Blocks:** T7 — Add the start-screen model: buttons, route state, intents and hit areas, T8 — Draw the start screen: window, title, route card, goal and controls (desktop and phone), T10 — Wire layout, RouteLoad and the start screen: open at load and after a drive, begin the run after the collapse · **Wave:** 2.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to read the goal and see which keys or thumbs control the car
> **So that** I can drive without trial and error
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task decides, once at load, whether the screen shows the key table or the two thumb lines.

## Inlined context

> **Chosen:** option 1. It follows how the player actually steers (thumbs or keys) and not how large the window is, so a small desktop window keeps the key table and a tablet gets touch controls. It is computed once, before `new Game`, so the canvas size never changes during a visit. A URL value `?layout=phone|desktop` overrides it for the visual test mode and for manual checks.
>
> — `adr/0001-pick-layout-from-primary-pointer-at-load.md, decision outcome, abridged` · full text: [adr/0001-pick-layout-from-primary-pointer-at-load.md](../adr/0001-pick-layout-from-primary-pointer-at-load.md)

> ```mermaid
> sequenceDiagram
>     autonumber
>     actor Player
>     participant Game as game (Phaser shell)
>
>     Note over Player,Game: Precondition: the page is opening, no Phaser game exists yet
>     Game->>Game: reads the primary pointer and the optional layout override
>     alt primary pointer is touch
>         Game->>Game: creates the game with the phone canvas 1688 by 780
>         Game-->>Player: goal and two lines, left thumb steers and right thumb pedals
>     else any other pointer
>         Game->>Game: creates the game with the desktop canvas 1600 by 900
>         Game-->>Player: goal and the key table W S A D and arrows at 82 percent size
>     end
>     Note over Player,Game: Postcondition: the layout stays fixed for the whole visit
> ```
>
> — `sad.md §6, Flow 3, abridged` · full text: [sad.md](../sad.md)

>     │   └── layout-profile.ts     NEW layoutProfile(primaryIsCoarse, override) -> desktop | phone (ADR-0001)
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

Canvas sizes: desktop 1600×900, phone 1688×780 (`docs/interior-ui.md` §3). Export both as named constants. The `?layout=phone|desktop` override is for the visual test mode and manual checks.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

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

- [ ] Implement `layoutProfile(primaryIsCoarse: boolean, override?: string)` → `desktop | phone`; a valid override wins, an invalid one is ignored — `src/game/input/model/layout-profile.ts`
- [ ] Export `CANVAS = { desktop: {1600,900}, phone: {1688,780} }` as named constants with a test
- [ ] Export a thin reader `readLayoutInputs(win)` (matchMedia `(pointer: coarse)` + `location.search`) kept outside the pure function so tests do not need a browser
- [ ] Unit tests: the four input combinations, bad override values

## Edge cases

| Case | Behaviour |
|---|---|
| `?layout=tablet` or empty | Ignored; the pointer rule applies |
| `matchMedia` missing | Reader returns `primaryIsCoarse = false` → desktop |
| Touch laptop with mouse primary | Desktop (known limit, sad §11) |

## Definition of Done

- [ ] Unit tests pass for override and pointer combinations
- [ ] Canvas sizes are named constants with a test
- [ ] No `phaser` import in `model/`; lint clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
