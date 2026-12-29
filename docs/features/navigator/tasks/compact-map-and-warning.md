---
id: T11
title: "Host the compact map and the warning line on the dashboard and feed them the distance from the race scene"
layer: "ui"
deps: ["T2", "T4", "T7", "T10"]
blocks: ["T14"]
acs: ["AC-06", "AC-07", "AC-11"]
files_hint: ["src/game/onboard/CompactScreenView.ts", "src/game/scenes/Race.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T11 — Host the compact map and the warning line on the dashboard and feed them the distance from the race scene

## Place in the sequence

- **Blocked by:** T2 — Add the navigator rules: merged terrible stretches, the warning and the «Попереду» rows, T4 — Add DriveState.distance, integrated from the speed in the fixed step, T7 — Add the navigator strings in Ukrainian and English, T10 — Draw the moving part of RouteMapView: the driven part, the marker and the labels · **Blocks:** T14 — Add the scripted run and the visual checks V28 and V29 for the navigator · **Wave:** 6 (starts when its dependencies are done).
- **Lane:** shares `src/game/scenes/Race.ts` with T14 — serialized.

## Why (user story)

> **As a** Player
> **I want** a warning with the distance before a terrible stretch
> **So that** I can slow down in time
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task puts the compact map into the dashboard's centre screen and shows the warning line above it, driven each frame by the distance in the race state.

## Inlined context

> **Critical flow 2: one frame while driving** (spec AC-01, AC-02, AC-04, AC-06, AC-07)
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     Player->>Shell: drives with the controls
>     loop once for every fixed step that fits the frame time
>         Shell->>Core: steps the driving model
>         Core-->>Shell: the state with the distance driven
>     end
>     Shell->>Core: asks the warning for the distance driven
>     Core-->>Shell: the distance to the next terrible stretch, or nothing
>     Shell-->>Player: moves the yellow driven part and the marker, and sets the warning line
> ```
>
> — `sad.md §6, Critical flow 2, verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 4: the warning line while driving, and when it stays empty** (spec AC-06, AC-07, AC-09)
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     Note over Shell,Core: Precondition: a run is going on, the route map is built, terrible zones that follow each other are already one stretch
>     Shell->>Core: asks the warning for the distance driven
>     alt the route has no terrible zone, or none lies ahead
>         Core-->>Shell: nothing
>         Shell-->>Player: the warning line is empty
>     else the car is inside a terrible stretch
>         Core-->>Shell: nothing, even if another stretch starts within 500 metres
>         Shell-->>Player: the warning line is empty until the car leaves the stretch
>     else the next stretch starts more than 500 metres ahead
>         Core-->>Shell: nothing
>         Shell-->>Player: the warning line is empty
>     else the next stretch starts 500 metres or less ahead
>         Core-->>Shell: the distance to the start of the whole stretch, rounded down to 50 metres, 50 at the smallest
>         Shell-->>Player: the line shows the warning sign, the distance and «дуже погана дорога»
>     end
>     Note over Shell,Core: Postcondition: no seam between two following zones raises a second warning, nothing is persisted
> ```
>
> — `sad.md §6, Critical flow 4, verbatim` · full text: [sad.md](../sad.md)

> <!-- brownfield: the start screen (`StartScreenView.ts`) draws the route card and the road word but a stand-in rectangle for the map; `CompactScreenView.ts` draws run time, best time, an empty `centre-screen-map` panel, the music strip place and the gear; `src/core/road-quality.ts` already computes the road word from damage-level zones; `src/core/route-summary.ts` is a stand-in parser with names, length and zones only (no stretches); `public/assets/` holds the `map-car` and `map-village` sprites but no `map-fields`; there is no route map, warning, «Попереду» list or large map yet. `DriveState` has no distance. Read together with docs/architecture-map.md and the route-schema SAD. -->
>         └── Race.ts                    changed  reads the distance from the state each frame and hands it to the views
>
> — `sad.md §5, Internal decomposition, CompactScreenView.ts / Race.ts, verbatim` · full text: [sad.md](../sad.md)

> - Targets: desktop browser; phone in landscape. Portrait is not drawn.
>
> — `sad.md §2, Technical constraints, Targets, verbatim` · full text: [sad.md](../sad.md)

> | Internationalisation | every player-facing string from `uk.json` and `en.json`; village names come from the route skeleton in both languages; the shape and colours never depend on the language | architecture map §Text / i18n; spec AC-11 |
>
> — `sad.md §8, Crosscutting, Internationalisation, verbatim` · full text: [sad.md](../sad.md)

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-06 (US-03) — happy path

> **Given** the start of the next terrible zone is half a kilometre or less ahead of the car
> **When** the Player looks at the warning line above the compact map
> **Then** the line shows «⚠ 300 м · дуже погана дорога» («⚠ 300 m · very bad road» in English) with the distance rounded down to a multiple of 50 metres, and 50 metres at the smallest
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 (US-03) — domain invariant

> **Given** the car is inside a terrible zone, or no terrible zone lies ahead, or two terrible zones follow each other without a gap
> **When** the Player looks at the warning line
> **Then** the line is empty while the car is inside a terrible zone, even when a separate terrible stretch starts within 500 metres ahead (the warning for that stretch appears once the car has left the current one), and empty when none lies ahead, and two zones that follow each other are one broken stretch, so the warning counts the distance to the start of the whole stretch and does not appear again at the seam
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-11 (US-04) — cross-context

> **Given** the Navigator tab or the compact map is shown in Ukrainian
> **When** the Player switches the language to English
> **Then** the village names, the labels, the warning text and the headings change to English at once, while the shape and colours of the map do not change
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `CompactScreenView` replaces the empty `centre-screen-map` panel content with a `RouteMapView` in `compact` mode, receives the map in its constructor, and adds the warning line above it — `src/game/onboard/CompactScreenView.ts`
- [ ] `Race` each frame: read `state.distance` (T4), call `warningAhead(map.terribleStretches, distance)` (T2), pass distance and warning to the compact view; the renderer changes no state — `src/game/scenes/Race.ts`
- [ ] Warning text from `t()` with `{m}`; empty string when `null` — `src/game/onboard/CompactScreenView.ts`
- [ ] Check by `npm run shots` and by driving: the line appears at 500 m or less before a terrible zone and not inside it — no console error

## Edge cases

| Case | Behaviour |
|---|---|
| car inside a terrible stretch | the line is empty |
| no terrible zone on the route | the line stays empty; no error |
| language switched | warning text changes at once |
| route failed to load | no map and no warning |

## Definition of Done

- [ ] `npm run shots` shows the compact map and, at a set distance, the warning line in both languages
- [ ] warning logic stays in `core` (T2); no literal strings in the view
- [ ] the renderer does not change game state
- [ ] `npm run lint` and `npm test` clean
