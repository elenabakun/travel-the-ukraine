# Epic — navigator

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Data model:** none (no database) · **API:** none (client-side only) · **ADRs:** [adr/](../adr/)

## Goal

Ship the route map: one simplified path built once from the route skeleton, drawn as the compact map on the dashboard, the route card of the start screen and a large map with the «Попереду» rows and the legend, with a warning line before a terrible stretch (spec §2). A second route gets its own correct map from its description alone.

## Scope

- **In:** `src/core/` (polyline geometry, route map builder, navigator rules, driving distance, route load), `src/game/map/` (models and views), the compact screen and the route card, the strings, the Boot and Race wiring, the scripted checks, and the correction of the documents the spec supersedes.
- **Out:** the on-board computer's window, its tab bar and the Navigator tab (AC-08, AC-10, AC-11 are fully checked when step 8 ships); the best-run ring, the music strip and the gear; climbs, single holes and real map data; zooming and tapping (spec §3).

## Task map

```mermaid
flowchart LR
    T1["T1 domain"]
    T2["T2 domain"]
    T3["T3 domain"]
    T4["T4 domain"]
    T5["T5 domain"]
    T6["T6 domain"]
    T7["T7 ui"]
    T8["T8 wiring"]
    T9["T9 ui"]
    T10["T10 ui"]
    T11["T11 ui"]
    T12["T12 ui"]
    T13["T13 ui"]
    T14["T14 tests"]
    T15["T15 docs"]
    T1 --> T3
    T2 --> T3
    T1 --> T5
    T3 --> T6
    T5 --> T6
    T3 --> T8
    T5 --> T9
    T6 --> T9
    T8 --> T9
    T7 --> T10
    T9 --> T10
    T2 --> T11
    T4 --> T11
    T7 --> T11
    T10 --> T11
    T10 --> T12
    T2 --> T13
    T7 --> T13
    T10 --> T13
    T11 --> T14
    T12 --> T14
    T13 --> T14
```

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Add the polyline geometry: rotate, bounds, Ramer–Douglas–Peucker, cumulative lengths, point at a fraction](./polyline-geometry.md) | domain | — | `polyline.test.ts` shows rotation, RDP with fixed ends, cumulative lengths and `pointAtFraction` correct and repeatable on a hand-made path |
| T2 | [Add the navigator rules: merged terrible stretches, the warning and the «Попереду» rows](./navigator-rules.md) | domain | — | `navigator.test.ts` passes: warning range 500 m rounded down to 50 m, empty inside a stretch and at a seam, rows nearest first with missing kinds left out |
| T3 | [Add buildRouteMap: chain the stretches into the simplified path with zone, village and field fractions](./route-map-builder.md) | domain | T1, T2 | `route-map.test.ts` passes: the same route builds the identical map twice, climbs never change it, a second route has its own shape, zone changes move the colours and object changes do not |
| T4 | [Add DriveState.distance, integrated from the speed in the fixed step](./drive-distance.md) | domain | — | `drive.test.ts` shows the distance starts at 0, advances by speed/3.6 × dt per fixed step and never decreases |
| T5 | [Add the map models: frame fit with insets, the three view modes and the overlay redraw rule](./map-fit-style-overlay.md) | domain | T1 | model tests show the fitted path with its insets inside every frame at both layouts, the three modes switch only their features, and the overlay redraws only after a move of 1 px |
| T6 | [Add the label places and the field-patch shapes as Phaser-free models](./map-labels-and-patches.md) | domain | T3, T5 | model tests show patches on the correct side never over the line, names cut with an ellipsis, a later overlapping label dropped, and empty results for missing kinds |
| T7 | [Add the navigator strings in Ukrainian and English](./navigator-strings.md) | ui | — | `i18n.test.ts` passes: the new keys exist in both languages with equal placeholders and the warning text is «⚠ {m} м · дуже погана дорога» / «⚠ {m} m · very bad road» |
| T8 | [Build the route map once in Boot and carry it with the loaded route](./load-route-and-build-map.md) | wiring | T3 | `route-load.test.ts` shows invalid routes are rejected with no map, a valid route builds its map exactly once and 0 times during a simulated run |
| T9 | [Draw the fixed layers of RouteMapView: base line, zone colours, village dots and field patches, baked once](./route-map-view-fixed-layers.md) | ui | T5, T6, T8 | `npm run shots` shows the complete base line with green, yellow and red zone colours thinner over it, village dots and patches by mode, with no console error |
| T10 | [Draw the moving part of RouteMapView: the driven part, the marker and the labels](./route-map-view-overlay.md) | ui | T7, T9 | `npm run shots` shows the driven part and the `map-car` marker at the given distance in both languages with every label fitting and no console error |
| T11 | [Host the compact map and the warning line on the dashboard and feed them the distance from the race scene](./compact-map-and-warning.md) | ui | T2, T4, T7, T10 | `npm run shots` shows the compact map on the dashboard with the warning «⚠ 300 м · дуже погана дорога» at 300–349 m before a terrible stretch and an empty line inside it |
| T12 | [Draw the map in the start screen's route card](./route-card-map.md) | ui | T10 | `npm run shots` shows the route card with the same map shape as the compact map, no player dot, no driven part, the route line and the road word |
| T13 | [Add LargeNavigatorView: the large map, the «Попереду» rows and the «Позначки» legend](./large-navigator-view.md) | ui | T2, T7, T10 | `npm run shots` shows the large map at 62% of the width, up to three nearest-first rows and the legend, in both languages, with missing kinds left out |
| T14 | [Add the scripted run and the visual checks V28 and V29 for the navigator](./navigator-e2e-and-visual-checks.md) | tests | T11, T12, T13 | the e2e script exits 0 and `npm run shots` finishes without a console error, with V28 and V29 passing on the compact map, route card and large map |
| T15 | [Correct the documents the spec supersedes: the road word follows the damage-level zone](./correct-superseded-docs.md) | docs | — | a search of the three documents finds no statement that the count of holes and humps per 100 m decides road quality, and the text agrees with the navigator spec §1 |

## Risks / Hard rules

- **Dependency rule (repo ADR-0003):** `core` and `src/game/**/model/` never import `phaser` (sad §2).
- **R1:** the navigator needs the parsed `Route` with stretches; it exists in `src/core/route/route.ts`, build on it, never on `RouteSummary` (sad §11).
- **Build once:** `buildRouteMap` has one call site, in the route load (ADR-0001); 0 builds per frame (spec §6).
- **Update/render split:** views read the state and the map; they never change game state.
- **Text:** every player-facing string from `uk.json` and `en.json`.
- **Lanes:** T9 and T10 share `RouteMapView.ts`; T11 and T14 share `Race.ts`; each pair is serialized by its dependencies.
