---
id: T12
title: "Create the game with the chosen layout and pass RouteLoad from Boot"
layer: "wiring"
deps: ["T4", "T9"]
blocks: ["T13"]
acs: ["AC-04", "AC-05", "AC-07"]
files_hint: ["src/main.ts", "src/game/scenes/Boot.ts"]
owner: "<TBD lead>"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T12 — Create the game with the chosen layout and pass RouteLoad from Boot

## Place in the sequence

- **Blocked by:** T4 — Add layoutProfile: desktop or phone from the primary pointer, T9 — Add the start-screen model: buttons, route state, intents and hit areas · **Blocks:** T13 — Open the start screen at load and after a drive, and begin the run when the collapse ends · **Wave:** 4.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to read the goal and see which keys or thumbs control the car
> **So that** I can drive without trial and error
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task picks the layout before the Phaser game exists and hands the validated route, or a failure, to the on-board computer.

## Inlined context

> - **D6.** `Boot` loads and validates the route once and passes a `RouteLoad` value (`ready` with the route, or `failed`) to the on-board computer. The loader's error naming the file and the field goes to the console (see the §1 override); the screen shows only the plain message of AC-07, and «ПОЇХАЛИ!» is inactive.
>
> — `sad.md §5, D6, verbatim` · full text: [sad.md](../sad.md)

> - Reference layouts: desktop 1600×900, phone 1688×780 (844×390 CSS px at 2×); window rectangles in `docs/onboard-computer.md` §2.
>
> — `sad.md §2, Technical, verbatim` · full text: [sad.md](../sad.md)

> | Logging | Console only, no telemetry. A failed route load writes `console.error` naming the file and the field; the player sees only the plain message. | `docs/architecture-map.md` §Constraints (no telemetry), here |
> | Error handling | Route invalid or missing becomes a `RouteLoad` value `failed`: plain message `start.routeError`, start button inactive, no place names. Refused or failing storage falls back to defaults with no message. Invalid saved values are ignored and the defaults used (spec §6.1). Locked audio is silent with no error. | `docs/architecture-map.md` §Conventions (error handling), here |
>
> — `sad.md §8, Logging and Error handling, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** option 1. It follows how the player actually steers (thumbs or keys) and not how large the window is, so a small desktop window keeps the key table and a tablet gets touch controls. It is computed once, before `new Game`, so the canvas size never changes during a visit. A URL value `?layout=phone|desktop` overrides it for the visual test mode and for manual checks.
>
> — `adr/0001-pick-layout-from-primary-pointer-at-load.md, decision outcome, abridged` · full text: [adr/0001-pick-layout-from-primary-pointer-at-load.md](../adr/0001-pick-layout-from-primary-pointer-at-load.md)

> Decision override: route-load errors are not shown by the boot scene as the architecture map says; the player sees only the plain message of spec AC-07 and the full error (file and field) goes to the console — rationale: AC-07 requires a plain message with no place names. `docs/architecture-map.md` §Conventions (Error handling) is not edited by design.
>
> — `sad.md §1, decision override, verbatim` · full text: [sad.md](../sad.md)

Today `src/main.ts` exports `WIDTH = 1600`, `HEIGHT = 900` and creates the game with them; `Boot.ts` is a placeholder that draws the title. Route loading and validation come from route-schema (`src/core/route/`, step 11); until it exists `Boot` passes a stand-in `ready` route from a small fixture.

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

### AC-07 (US-03) — error

> **Given** the route data cannot be loaded or is invalid
> **When** the start screen is shown
> **Then** the Player sees a plain message that the route cannot be loaded, «ПОЇХАЛИ!» is drawn inactive, and pressing it or `Enter` plays the unavailable-action menu sound and does not start a run; the greeting and the route card show no place names, length or road quality word
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] In `main.ts` read `readLayoutInputs(window)` → `layoutProfile` and create the game with `CANVAS[profile]`; replace the `WIDTH`/`HEIGHT` exports with the profile — `src/main.ts`
- [ ] `Boot` loads and validates the route once; on error `console.error` with file and field and pass `failed`; on success pass `ready(route)` — `src/game/scenes/Boot.ts`
- [ ] Hand the `RouteLoad` and the layout profile to the on-board computer (task T13)

## Edge cases

| Case | Behaviour |
|---|---|
| Route invalid | `console.error` names file and field; the screen shows only the plain message |
| `?layout=phone` on a desktop | Phone canvas 1688×780 and thumb lines |
| Scale FIT | Aspect ratio kept for both sizes |

## Definition of Done

- [ ] Build runs at both `?layout=` values with no console error on a valid route
- [ ] Invalid route: one `console.error` with file and field, the screen shows the plain message (check with `npm run shots`)
- [ ] Dependency rule holds: `game → core`, `game → content`; lint clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
