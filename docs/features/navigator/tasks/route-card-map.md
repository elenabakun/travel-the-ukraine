---
id: T12
title: "Draw the map in the start screen's route card"
layer: "ui"
deps: ["T10"]
blocks: ["T14"]
acs: ["AC-12"]
files_hint: ["src/game/onboard/StartScreenView.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T12 — Draw the map in the start screen's route card

## Place in the sequence

- **Blocked by:** T10 — Draw the moving part of RouteMapView: the driven part, the marker and the labels · **Blocks:** T14 — Add the scripted run and the visual checks V28 and V29 for the navigator · **Wave:** 6 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** the same map and an overall road quality word on the start screen
> **So that** I know what kind of route I am about to drive
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

This task replaces the stand-in rectangle of the route card with the same map in card mode, keeping the route line and the road word.

## Inlined context

> Decision override: road quality follows the damage-level zone and replaces the count of holes and humps per 100 metre segment — rationale: the map is built from the first level of the route description only, and with the scene-rule spacings a good zone always scored so-so by the count, so green never appeared. This rule therefore supersedes the segment rule in the start-screen road word of the welcome-screen spec (AC-02) and in `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1, and the navigator line of route-schema-draft AC-22.
>
> — `spec.md §1, decision override, verbatim` · full text: [spec.md](../spec.md)

> **Critical flow 1: loading a route and showing the same map in three places** (spec AC-03, AC-12, AC-13, AC-14)
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Core as core
>     participant Content as content
>     Shell->>Content: loads the route file
>     Shell->>Core: parses the route
>     alt the route is rejected
>         Core-->>Shell: the route cannot be loaded
>         Shell-->>Player: the start screen says the route cannot be loaded, no map is drawn
>     else the route is valid
>         Core-->>Shell: the parsed route
>         Shell->>Core: builds the route map once
>         Core-->>Shell: the simplified path with zone and village fractions
>         Shell-->>Player: the start screen shows the route card with the map and the road word
>         Player->>Shell: presses the start button
>         Shell-->>Player: the compact map on the dashboard shows the same shape
>     end
> ```
>
> — `sad.md §6, Critical flow 1, verbatim` · full text: [sad.md](../sad.md)

> <!-- brownfield: the start screen (`StartScreenView.ts`) draws the route card and the road word but a stand-in rectangle for the map; `CompactScreenView.ts` draws run time, best time, an empty `centre-screen-map` panel, the music strip place and the gear; `src/core/road-quality.ts` already computes the road word from damage-level zones; `src/core/route-summary.ts` is a stand-in parser with names, length and zones only (no stretches); `public/assets/` holds the `map-car` and `map-village` sprites but no `map-fields`; there is no route map, warning, «Попереду» list or large map yet. `DriveState` has no distance. Read together with docs/architecture-map.md and the route-schema SAD. -->
>
> — `sad.md §5, Internal decomposition, StartScreenView.ts, verbatim` · full text: [sad.md](../sad.md)

>     const map = L({ x: cx + cw * 0.05, y: cy + ch * 0.07, w: cw * 0.9, h: ch * 0.6 });
>     g.fillStyle(UI.map, 1).fillRoundedRect(map.x, map.y, map.w, map.h, 10);
>
> — `src/game/onboard/StartScreenView.ts, the stand-in map rectangle, verbatim (code, not an upstream artifact)`

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-12 (US-05) — happy path

> **Given** the start screen is open
> **When** the Player looks at the route card
> **Then** the card shows the same map shape as the navigator with the field patches of AC-08, without the player's dot and without a driven part, with the road coloured by the damage-level zones, the line «<from> → <to> · <length> км», and the road word «дорога: добра» («road: good») when terrible zones make up less than 15% of the route's length, «дорога: так собі» («road: so-so») when they make up less than 40%, and «дорога: дуже погана» («road: very bad») otherwise; these limits are default values
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Use the rectangle `map` as the frame of a `RouteMapView` in `card` mode, built from `route.map`; keep the line «{from} → {to} · {length} км» and the road word as they are (`road-quality.ts` already follows the zones) — `src/game/onboard/StartScreenView.ts`
- [ ] When the route is `failed`, draw no map (the start screen already shows the cannot-be-loaded message) — `src/game/onboard/StartScreenView.ts`
- [ ] Check by `npm run shots`: card map shape equals the compact map's, no dot, no driven part, patches shown — no console error

## Edge cases

| Case | Behaviour |
|---|---|
| terrible zones under 15% of the length | «дорога: добра» / «road: good» |
| under 40% | «дорога: так собі» / «road: so-so» |
| 40% or more | «дорога: дуже погана» / «road: very bad» |
| route failed to load | no map; the error state as before |

## Definition of Done

- [ ] `npm run shots` shows the route card with the map and the road word, no console error
- [ ] the 15% and 40% limits stay the existing named constants with their tests
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean
