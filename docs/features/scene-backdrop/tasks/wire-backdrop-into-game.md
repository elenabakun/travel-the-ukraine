---
id: T15
title: "Load the surface file with the route and draw the backdrop in the race scene"
layer: "wiring"
deps: ["T6", "T14"]
blocks: ["T17"]
acs: ["AC-14", "AC-17"]
files_hint: ["src/core/route-load.ts", "src/core/route-load.test.ts", "src/game/scenes/Boot.ts", "src/game/scenes/Race.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T15 — Load the surface file with the route and draw the backdrop in the race scene

## Place in the sequence

- **Blocked by:** T6 — Check both content folders as pairs and write the first route's surface file, T14 — Draw the sky and hills picture with its shift and far tint · **Blocks:** T17 — Add the scene test mode, the six shots with timing and the side-by-side sheet · **Wave:** 9 (starts when its dependencies are done).
- **Lane:** shares a path with T17 — serialized.

## Why (user story)

> **As a** Route author
> **I want** every invalid surface file reported with the file name and the field, before a player is affected
> **So that** I can fix it before the game is published
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task puts the backdrop into the running game and shows only the route message when a surface file is bad.

## Inlined context

> On opening the game the shell reads the route and its surface file and asks the scene module to check the pair. If the surface file is invalid or has no route, the module returns the file, the field and what is wrong, the shell logs it to the console and the Player sees only the route-cannot-be-loaded message. Otherwise the module builds the eased road profile, the marks and the ground-block index; nothing is persisted, and the route version stays as it was whatever the surface file says (AC-17).
>
> — `sad.md §6, flow A, verbatim` · full text: [sad.md](../sad.md)

> ├── BackdropView.ts      owns the Mesh2D objects and the sky and hills; each frame takes the computed frame and writes vertices
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> src/game/scenes/Race.ts   creates the BackdropView behind the interior and passes it the position each frame (distance, sideways offset)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> - The existing `?probe=1` hook is extended with the backdrop's drawn-quad count so the timing run can read it.
>
> — `sad.md §7, verbatim` · full text: [sad.md](../sad.md)

> `Boot.create` calls `loadRoute(ROUTE_FILE, routeJson)`, logs `parsed.error` and passes `{ status: "failed" }` on rejection. `DriveState.distance` already exists and `?distance=` seeds it; there is no sideways offset yet.
>
> — `src/game/scenes/Boot.ts`, `Race.ts`, `src/core/drive.ts` (branch `feature/navigator`), abridged · full text: the source files

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-14 (US-06) — error

> **Given** a surface file with an invalid value, such as a negative density, a density that is not a number, an unknown field, a seed that is missing, or a hand-written mark outside the route
> **When** the files are checked, or the game loads them
> **Then** they are rejected with a message that names the file, the field and what is wrong, and nothing is repaired; when the game is the checker, the Player sees only the route-cannot-be-loaded message of the welcome screen and the file and the field go to the browser console
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

### AC-17 (US-07) — cross-context

> **Given** a route's skeleton and its route version, and a saved best run
> **When** the Route author changes only the surface file (the seed, a density, a mark or a ground block)
> **Then** the route version does not change and the saved best run stays valid, because the surface file does not change how the road drives
>
> — `spec.md §5, AC-17, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Extend the load so the pair is checked and the profile, marks and block index are built once — `route-load.ts`
- [ ] Import `src/content/surfaces/sosonka-hai.json` in `Boot`; a bad pair gives the existing failed state and one console error
- [ ] `Race` creates `BackdropView` and calls it with `state.distance` each frame; apply the WebGL decision of the spike
- [ ] Extend `?probe=1` with the quad count
- [ ] Tests: bad surface → failed load with file and field; route version unchanged by a surface edit

## Edge cases

| Case | Behaviour |
|---|---|
| Invalid surface file | route-cannot-be-loaded message only; details in the console |
| Route fails to load | no backdrop, the start screen still works |
| Paused window open | the last frame stays behind it |

## Definition of Done

- [ ] `route-load.test.ts` covers the bad-surface case
- [ ] `npm run build` and `npm run shots` finish with no unexpected console error
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
