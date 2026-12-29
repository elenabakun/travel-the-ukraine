---
id: T4
title: "Add DriveState.distance, integrated from the speed in the fixed step"
layer: "domain"
deps: []
blocks: ["T11"]
acs: ["AC-02"]
files_hint: ["src/core/drive.ts", "src/core/drive.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T4 — Add DriveState.distance, integrated from the speed in the fixed step

## Place in the sequence

- **Blocked by:** none · **Blocks:** T11 — Host the compact map and the warning line on the dashboard and feed them the distance from the race scene · **Wave:** 1 (no dependencies, can start at once).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** a map of the route with my position and the part I have driven
> **So that** I know how far I have come and what the road does next
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task gives the map the one runtime number it needs, the distance driven in metres, so the driven part and the marker can advance with the car.

## Inlined context

> 5. **The navigator's one runtime input is the distance driven along the route, in metres** — the shell reads it from the race state and turns it into the fraction `d / L` of the path. This feature adds `distance` to `DriveState` and integrates it from the speed in the fixed step in `src/core/drive.ts` so that the map moves; when `scene-backdrop` (drive the road) puts the car on the road it takes over that field and its meaning (route end, wreck) without a change to the map. Local to `core/drive.ts` and one reader, so no ADR.
>
> — `sad.md §4, strategic choice 5, verbatim` · full text: [sad.md](../sad.md)

> | R2. `DriveState` has no distance, so the map has nothing to move with until `scene-backdrop` drives the road | Medium | §4 choice 5 adds `distance` to `drive.ts` with a unit test; `scene-backdrop` takes it over; the map reads one number, so the change is local | Tech Lead |
>
> — `sad.md §11, R2, verbatim` · full text: [sad.md](../sad.md)

> - Input from another feature: the distance driven along the route. `DriveState` in `src/core/drive.ts` has no distance today (it has speed, wheel and run time only); §4 choice 5 adds it.
>
> — `sad.md §5, Internal decomposition, drive.ts, verbatim` · full text: [sad.md](../sad.md)

> export interface DriveState {
>   /** km/h, 0…TOP_SPEED */
>   speed: number;
>   /** seconds since the run began */
>   runSeconds: number;
>   …
> }
>
> — `src/core/drive.ts, DriveState, abridged, verbatim (code, not an upstream artifact)`

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-02 (US-01) — happy path

> **Given** a run is going on
> **When** the car drives along the route
> **Then** the part of the line already driven is drawn in accent yellow, the player's marker (the `map-car` picture on the compact map, a dot on the large map) is on the line at the distance driven so far, and both advance as the car advances
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `distance: number` (metres, from the start) on `DriveState`; `initialDriveState()` gives 0 — `src/core/drive.ts`
- [ ] In `update`, add `speed / 3.6 × dt` per fixed step (km/h → m/s) — `src/core/drive.ts`
- [ ] Fix any existing test or fixture that builds a whole `DriveState` literal; this is the compile-coupled part of the change and lands in this same task — `src/core/drive.test.ts` and others `tsc` names
- [ ] Tests: starts at 0; at a steady speed advances by `speed/3.6 × dt` per step; at speed 0 does not advance; never decreases — `src/core/drive.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| speed 0 | distance unchanged |
| dt = 0 | distance unchanged |
| distance beyond the route length | not clamped here; route end and wreck are `scene-backdrop`'s; the map clamps the fraction to 0…1 |

## Definition of Done

- [ ] `drive.test.ts` covers the three distance cases and passes
- [ ] existing driving tests still pass
- [ ] `npm run lint` and `npm test` clean
