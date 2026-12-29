---
id: T10
title: "Draw the moving part of RouteMapView: the driven part, the marker and the labels"
layer: "ui"
deps: ["T7", "T9"]
blocks: ["T11", "T12", "T13"]
acs: ["AC-01b", "AC-02"]
files_hint: ["src/game/map/RouteMapView.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T10 — Draw the moving part of RouteMapView: the driven part, the marker and the labels

## Place in the sequence

- **Blocked by:** T7 — Add the navigator strings in Ukrainian and English, T9 — Draw the fixed layers of RouteMapView: base line, zone colours, village dots and field patches, baked once · **Blocks:** T11 — Host the compact map and the warning line on the dashboard and feed them the distance from the race scene, T12 — Draw the map in the start screen's route card, T13 — Add LargeNavigatorView: the large map, the «Попереду» rows and the «Позначки» legend · **Wave:** 5 (starts when its dependencies are done).
- **Lane:** shares `src/game/map/RouteMapView.ts` with T9 — serialized.

## Why (user story)

> **As a** Player
> **I want** a map of the route with my position and the part I have driven
> **So that** I know how far I have come and what the road does next
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task makes the map follow the car: the part already driven in accent yellow, the `map-car` marker (a dot on the large map) at the distance driven, and the labels А, Б and the village names.

## Inlined context

> 6. **One map view class with three modes** — `RouteMapView` takes a frame and a mode (compact, large, card) that switches the features on (labels, field patches, marker kind, stroke width) and nothing else, so the three maps cannot drift. Local to `src/game/map/`, so no ADR.
>
> — `sad.md §4, strategic choice 6, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. The fixed layers hold nearly all the path points (the base line, three zone colours, patches), and these are the ones Phaser would decompose again on every render; baking pays that cost once. The overlay holds one sub-path and a marker, so its cost is small, and the 1 px rule means it is usually not redrawn at all while the car is slow.
>
> — `adr/0003-*.md, Decision outcome, ADR-0003 «0003 — Bake the fixed map layers and redraw only the moving part», abridged` · full text: [adr/](../adr/)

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

> | Colours | good `#45af56`, average accent `#ffd82b`, terrible `#ed0008`, base line marking colour; only palette colours | onboard-computer §6.2; palette README |
>
> — `sad.md §8, Crosscutting, Colours, verbatim` · full text: [sad.md](../sad.md)

> | Internationalisation | every player-facing string from `uk.json` and `en.json`; village names come from the route skeleton in both languages; the shape and colours never depend on the language | architecture map §Text / i18n; spec AC-11 |
>
> — `sad.md §8, Crosscutting, Internationalisation, verbatim` · full text: [sad.md](../sad.md)

> - A village name that does not fit: the name is cut with an ellipsis («…») inside the room of its label, the label never covers the line, and when two labels would overlap, the label of the village that comes later along the route is left out while its red dot stays (checked by V29).
>
> — `spec.md §6.1, abuse case, verbatim` · full text: [spec.md](../spec.md)

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01b (US-01) — happy path

> **Given** a run is going on on a route that has villages
> **When** the Player looks at the compact map
> **Then** besides the lines of AC-01, AC-02 and AC-04 the Player sees the villages as red dots with their names, the labels А and Б («A» and «B» in English) at the start and the finish, and the player's marker, which is the `map-car` picture; the compact map shows no field patches, no rows of «Попереду» («Ahead») and no legend
>
> — `spec.md §5, AC-01b, verbatim` · full text: [spec.md](../spec.md)

### AC-02 (US-01) — happy path

> **Given** a run is going on
> **When** the car drives along the route
> **Then** the part of the line already driven is drawn in accent yellow, the player's marker (the `map-car` picture on the compact map, a dot on the large map) is on the line at the distance driven so far, and both advance as the car advances
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `update({distance, lang})`: fraction `distance / lengthMetres` clamped to 0…1; redraw the overlay Graphics (driven part from `slice(0, f)` at the full width in accent yellow, the marker) only when `needsRedraw` (T5) says so — `src/game/map/RouteMapView.ts`
- [ ] Marker: the `map-car` picture in compact mode, a dot in large mode, none in card mode; the card also has no driven part — `src/game/map/RouteMapView.ts`
- [ ] Labels from T6 `map-labels`: А and Б and the village names, text from `t()` and the route's `uk` / `en` names; text objects re-set on a language change, shape and colours untouched — `src/game/map/RouteMapView.ts`
- [ ] Look at `npm run shots` in both languages and both layouts (V29): every text fits, no label covers the line

## Edge cases

| Case | Behaviour |
|---|---|
| distance 0 or ≥ route length | marker at A or at B, inside the frame; driven part empty or complete |
| car slow, end moved less than 1 px | no redraw |
| language switched | labels and names change at once; shape and colours stay |
| card mode | no marker and no driven part |

## Definition of Done

- [ ] `npm run shots` shows the yellow driven part and the marker advancing between two distances, no console error
- [ ] both languages fit (V29) on desktop and phone layouts
- [ ] Hard rules above hold
- [ ] `npm run lint` and `npm test` clean
