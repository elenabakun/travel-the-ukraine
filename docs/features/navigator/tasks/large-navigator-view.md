---
id: T13
title: "Add LargeNavigatorView: the large map, the «Попереду» rows and the «Позначки» legend"
layer: "ui"
deps: ["T2", "T7", "T10"]
blocks: ["T14"]
acs: ["AC-08", "AC-09", "AC-11"]
files_hint: ["src/game/map/LargeNavigatorView.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T13 — Add LargeNavigatorView: the large map, the «Попереду» rows and the «Позначки» legend

## Place in the sequence

- **Blocked by:** T2 — Add the navigator rules: merged terrible stretches, the warning and the «Попереду» rows, T7 — Add the navigator strings in Ukrainian and English, T10 — Draw the moving part of RouteMapView: the driven part, the marker and the labels · **Blocks:** T14 — Add the scripted run and the visual checks V28 and V29 for the navigator · **Wave:** 6 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** a large map with village names, the start and finish, the next things ahead and a legend
> **So that** I can plan the drive while the game is paused
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

This task draws the large map, the rows and the legend as one piece that the on-board computer's window will host later; it is built and checked alone, not hosted.

## Inlined context

> - **The window, its tab bar and the Navigator tab** — they belong to the on-board computer's window. This step ships the compact map, the route card map and the large-map drawing (map, rows of «Попереду», legend) as a piece the window hosts; AC-08, AC-10 and AC-11 are checked when step 8 ships.
>
> — `spec.md §3, Non-goals, the window, verbatim` · full text: [spec.md](../spec.md)

> **Critical flow 3: opening the large map during a run** (spec AC-08, AC-09, AC-11)
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     Player->>Shell: opens the Navigator tab
>     Shell->>Core: asks the rows of the Ahead list for the distance driven
>     Core-->>Shell: up to three rows, nearest first
>     Shell-->>Player: draws the large map, the rows with their icons and the legend
>     Player->>Shell: switches the language
>     Shell-->>Player: the names, labels and headings change at once, the map keeps its shape
> ```
>
> — `sad.md §6, Critical flow 3, verbatim` · full text: [sad.md](../sad.md)

>     │   └── LargeNavigatorView.ts      new  map (62% of the width), «Попереду» rows, «Позначки» legend; hosted by the window of step 8
>
> — `sad.md §5, Internal decomposition, LargeNavigatorView.ts, verbatim` · full text: [sad.md](../sad.md)

> | Internationalisation | every player-facing string from `uk.json` and `en.json`; village names come from the route skeleton in both languages; the shape and colours never depend on the language | architecture map §Text / i18n; spec AC-11 |
>
> — `sad.md §8, Crosscutting, Internationalisation, verbatim` · full text: [sad.md](../sad.md)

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

### AC-08 (US-04) — happy path

> **Given** the Player opens the Navigator tab during a run
> **When** the window shows the large map
> **Then** the Player sees on the left, 62% of the width, the route with the colours of AC-04, the field patches where the route description has landscape zones of the field kind (each patch beside the line, on the left of the direction of travel for a zone on the left side of the road and on the right for a zone on the right side, along the part of the line between the zone's start and end by the rule of §1, and never covering the line), the villages with their names, the labels А and Б («A» and «B» in English), the driven part, the player's dot; on the right, headed «Попереду» («Ahead»), up to three rows nearest first, each with an icon, the distance and a caption: the next broken road («дуже погана дорога»), the next village (its name) and the finish («фініш, <to>»), where each distance is measured along the route from the car to the start of the village's distance range, to the start of the next separate terrible stretch (zones that follow each other are one stretch, as in AC-07) and to the end of the route for the finish, in metres rounded down to a multiple of 50 metres and 50 metres at the smallest, and where a village or a terrible stretch the car is inside is skipped, the row showing the next one of its kind or being left out if there is none; and below, headed «Позначки» («Legend»), the legend of the three road colours
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-09 (US-04) — domain invariant

> **Given** a route that has no villages, or no terrible zone, or no field zone
> **When** the compact map and the Navigator tab are shown
> **Then** the map is drawn without the missing parts, the rows of «Попереду» for the missing kinds are left out without empty rows, no error is shown, and the warning line stays empty
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-11 (US-04) — cross-context

> **Given** the Navigator tab or the compact map is shown in Ukrainian
> **When** the Player switches the language to English
> **Then** the village names, the labels, the warning text and the headings change to English at once, while the shape and colours of the map do not change
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `LargeNavigatorView(scene, frame, map, route)`: left 62% of the width a `RouteMapView` in `large` mode; on the right the heading «Попереду», up to three rows from `aheadRows` (T2) nearest first, each with an icon, the distance and a caption; below the heading «Позначки» and the legend of the three road colours — `src/game/map/LargeNavigatorView.ts`
- [ ] `update({distance, lang})`: rows and texts from `t()`; no empty row; no error for missing kinds — `src/game/map/LargeNavigatorView.ts`
- [ ] Do not add a tab bar or a window: hosting belongs to the on-board computer's window (step 8); show the view alone in the visual test mode — `src/game/map/LargeNavigatorView.ts`
- [ ] Check by `npm run shots`, both languages, both layouts (V29)

## Edge cases

| Case | Behaviour |
|---|---|
| route with no villages | no village row, no empty row |
| route with no terrible zone | no «broken road» row |
| route with no field zone | no patches |
| car inside the nearest village or terrible stretch | that one is skipped, the next of its kind is shown or the row is left out |
| language switched | names, labels and headings change at once; shape and colours do not |

## Definition of Done

- [ ] `npm run shots` shows the large map, the rows and the legend in both languages without a console error
- [ ] the view is not reachable from the start or result screen
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean
