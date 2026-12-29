---
id: T9
title: "Draw the fixed layers of RouteMapView: base line, zone colours, village dots and field patches, baked once"
layer: "ui"
deps: ["T5", "T6", "T8"]
blocks: ["T10"]
acs: ["AC-01", "AC-04", "AC-09"]
files_hint: ["src/game/map/RouteMapView.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T9 — Draw the fixed layers of RouteMapView: base line, zone colours, village dots and field patches, baked once

## Place in the sequence

- **Blocked by:** T5 — Add the map models: frame fit with insets, the three view modes and the overlay redraw rule, T6 — Add the label places and the field-patch shapes as Phaser-free models, T8 — Build the route map once in Boot and carry it with the loaded route · **Blocks:** T10 — Draw the moving part of RouteMapView: the driven part, the marker and the labels · **Wave:** 4 (starts when its dependencies are done).
- **Lane:** shares `src/game/map/RouteMapView.ts` with T10 — serialized.

## Why (user story)

> **As a** Player
> **I want** the road ahead coloured by how good it is
> **So that** I can choose my speed before a bad stretch
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task draws the part of the map that never moves — the complete marking-colour line with the zone colours thinner over it, the red village dots and the field patches — baked into one texture per view.

## Inlined context

> The committed approach is a simplified top-down route map. The stretches are chained one after another into a path that shows only left and right bends and no climbs, each bent stretch turning the path to its side by the angle of its length divided by its radius (in radians) and a straight stretch not turning it; the path is turned so that the straight line from the start A to the finish B is horizontal with A on the left (not turned if A and B lie at the same place) and simplified so that small wiggles disappear, both once per route and in the path's own coordinates; each frame (the compact map, the large map, the route card) then only moves the finished path and scales it by one factor in both directions, so proportions are kept, to fit inside the frame. The three maps therefore always have the same shape. A place at distance d along a route of length L is drawn at the point of the simplified path that lies at the fraction d/L of the path's own length; the player's dot, the end of the driven part, every zone boundary and the start and end of every village all use this one rule. The road ahead of the player is coloured by the damage level of its zone: good green, average yellow, terrible red. The same map, without the player, is drawn on the start screen's route card.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> 6. **One map view class with three modes** — `RouteMapView` takes a frame and a mode (compact, large, card) that switches the features on (labels, field patches, marker kind, stroke width) and nothing else, so the three maps cannot drift. Local to `src/game/map/`, so no ADR.
>
> — `sad.md §4, strategic choice 6, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. The fixed layers hold nearly all the path points (the base line, three zone colours, patches), and these are the ones Phaser would decompose again on every render; baking pays that cost once. The overlay holds one sub-path and a marker, so its cost is small, and the 1 px rule means it is usually not redrawn at all while the car is slow.
>
> — `adr/0003-*.md, Decision outcome, ADR-0003 «0003 — Bake the fixed map layers and redraw only the moving part», abridged` · full text: [adr/](../adr/)

> | Colours | good `#45af56`, average accent `#ffd82b`, terrible `#ed0008`, base line marking colour; only palette colours | onboard-computer §6.2; palette README |
>
> — `sad.md §8, Crosscutting, Colours, verbatim` · full text: [sad.md](../sad.md)

>     │   ├── RouteMapView.ts            new  bakes the fixed layers, draws the overlay, the marker and the labels
>
> — `sad.md §5, Internal decomposition, RouteMapView.ts, verbatim` · full text: [sad.md](../sad.md)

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

> | R6. Baked textures are fixed to a frame size; a layout change after load would need a new bake | Low | the layout is chosen once at load (welcome-screen ADR-0001); a test of the re-bake path is not needed | Tech Lead |
>
> — `sad.md §11, R6, verbatim` · full text: [sad.md](../sad.md)

> - Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
>
> — `sad.md §2, Technical constraints, architecture convention, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** a run is going on on a route whose stretches bend to the left and to the right
> **When** the Player looks at the compact map
> **Then** the Player sees the whole route from start to finish as a base line in the marking colour, always drawn complete, that turns left and right where the road turns, the road from the start A to the finish B running from the left of the map to its right, fully inside the frame (the line with its stroke, the player's marker at any place on it, and the labels А and Б), with no climbs shown
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-04 (US-02) — happy path

> **Given** a route with a good, an average and a terrible damage-level zone ahead of the player
> **When** the Player looks at the map
> **Then** the part ahead in the good zone is green, in the average zone yellow and in the terrible zone red, each drawn thinner than and over the marking-colour base line of AC-01, while the part already driven stays accent yellow
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-09 (US-04) — domain invariant

> **Given** a route that has no villages, or no terrible zone, or no field zone
> **When** the compact map and the Navigator tab are shown
> **Then** the map is drawn without the missing parts, the rows of «Попереду» for the missing kinds are left out without empty rows, no error is shown, and the warning line stays empty
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `RouteMapView(scene, frame, mode, map)`: fit the path with T5 `map-fit`, take the features from T5 `map-style` — `src/game/map/RouteMapView.ts`
- [ ] Draw into one Graphics: the whole base line in the marking colour; over it the zone colours at 0.75 of its width (good green, average yellow, terrible red); the village dots; the field patches (T6) when the mode has them — `src/game/map/RouteMapView.ts`
- [ ] `generateTexture` once per route and frame under a key unique per view, show it as an image; destroy the texture when the view is destroyed — `src/game/map/RouteMapView.ts`
- [ ] Leave the overlay, marker and labels to T10; keep the class ready for them (the same file, serialized) — `src/game/map/RouteMapView.ts`
- [ ] Look at `npm run shots`: no console error; the line is complete and inside the frame at 1600×900 and 1688×780

## Edge cases

| Case | Behaviour |
|---|---|
| route with no villages, no terrible zone or no field zone | drawn without the missing parts; no error |
| a language switch | the fixed layers hold no text and never change (AC-11) |
| view destroyed and recreated | the old texture is destroyed; the key is unique per view |

## Definition of Done

- [ ] `npm run shots` produces a map with the complete line and the zone colours and no console or page error
- [ ] model tests of T5–T6 still pass; no drawing logic that belongs in a model is in the view
- [ ] The renderer changes no game state
- [ ] `npm run lint` and `npm test` clean
