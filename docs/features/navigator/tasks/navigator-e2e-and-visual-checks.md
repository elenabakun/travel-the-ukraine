---
id: T14
title: "Add the scripted run and the visual checks V28 and V29 for the navigator"
layer: "tests"
deps: ["T11", "T12", "T13"]
blocks: []
acs: ["AC-05", "AC-10", "AC-13"]
files_hint: ["scripts/e2e-start.mjs", "scripts/shots.mjs", "src/game/scenes/Race.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T14 — Add the scripted run and the visual checks V28 and V29 for the navigator

## Place in the sequence

- **Blocked by:** T11 — Host the compact map and the warning line on the dashboard and feed them the distance from the race scene, T12 — Draw the map in the start screen's route card, T13 — Add LargeNavigatorView: the large map, the «Попереду» rows and the «Позначки» legend · **Blocks:** none (a leaf of the graph) · **Wave:** 7 (starts when its dependencies are done).
- **Lane:** shares `src/game/scenes/Race.ts` with T11 — serialized.

## Why (user story)

> **As a** Route author
> **I want** every route to get its map from its description alone
> **So that** a new route needs no change to the game
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task proves the finished map end to end in a real browser: a scripted run through the real entry point, the reference-image checks V28 and V29, and the rule that no tab bar exists outside a run.

## Inlined context

> - On schedule or before a release: the visual-regression checks (V28, V29) and the scripted end-to-end run, because they need a browser and the reference images.
>
> — `spec.md §Test plan, CI placement, visual-regression and e2e, verbatim` · full text: [spec.md](../spec.md)

> | Look | the compact map no worse than the reference images when this step ships, and the Navigator tab no worse than the reference images when the window ships | visual check V28 in the visual test mode |
> | Text fit | every text of the navigator fits its place in both languages, desktop and phone | visual check V29 |
>
> — `spec.md §6, NFR, Look and Text fit, verbatim` · full text: [spec.md](../spec.md)

> - Seed strategy: fixed route descriptions in the shape of the parsed route: one with bends, villages, all three damage zones and field zones on both sides; one with none of the villages, terrible zones or field zones; a second route with a different shape; the same bends with different climbs; two terrible zones with no gap; and invalid routes (zero length, village beyond the end). They live in the test content folder next to the route files, never in the route folder that the game loads.
>
> — `spec.md §Test plan, Test data, seed strategy, verbatim` · full text: [spec.md](../spec.md)

> - The large map is drawn but not hosted: the window, its tab bar and the Navigator tab belong to the on-board computer's window, so AC-08, AC-10 and AC-11 are checked when it ships (spec §3).
>
> — `sad.md §11, Accepted debt, large map, verbatim` · full text: [sad.md](../sad.md)

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-05 (US-02) — cross-context

> **Given** the Route author changes the distance range or the damage level of a zone in the route description
> **When** the route is loaded again
> **Then** the map colours, the warning and the road quality word of the start screen all follow the changed zone, and they never change when only individual holes or objects of the route change
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-10 (US-04) — authorization

> **Given** the start screen or the result screen is open and no run is going on
> **When** the Player looks for the Navigator tab
> **Then** no tab bar is shown, because the tabs exist only during a run, and the large map is not reachable from those screens
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-13 (US-06) — happy path

> **Given** a Route author adds a second route description with different stretches and zones
> **When** the game loads that route
> **Then** the compact map, the large map and the route card show the second route's own shape, villages and colours, and no part of the game's code has been changed
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Extend the `?probe=1` read-out in `Race` with what the map draws (path bounds, driven end, marker place, warning text), read-only — `src/game/scenes/Race.ts`
- [ ] Scripted run: the map is the same shape on the route card and the compact map; the driven part and the marker advance; the warning appears 500 m or less before a terrible zone and not inside it; changing a zone changes colours, warning and road word together — `scripts/e2e-start.mjs`
- [ ] No tab bar and no large map on the start and result screens — `scripts/e2e-start.mjs`
- [ ] Add the compact map, the route card and the large map to the shots for V28 and V29, desktop and phone — `scripts/shots.mjs`
- [ ] Run `npm run shots` and the e2e script; compare with the reference images (V28) and report anything worse

## Edge cases

| Case | Behaviour |
|---|---|
| page under 30 fps in the scripted run | timing checks are reported as skipped-as-failed, as in the existing script |
| console or page error | `npm run shots` fails |
| large map before the window exists | checked alone; AC-08, AC-10 and AC-11 are fully checked when step 8 ships |

## Definition of Done

- [ ] the e2e script exits 0 and `npm run shots` has no console or page error
- [ ] V28 on the compact map, desktop and phone, is no worse than the reference images; V29 texts fit
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean
