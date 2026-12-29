---
status: Draft
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "XS"
target_surfaces: [web-frontend]  # one surface: a static client-side browser game drawn on one Phaser canvas (§4). Read (never re-derived) by api/sequences/tasks/plan-tests/review → _shared/surfaces.md
---

# Software Architecture Document — navigator

<!-- C4 Context (L1) lives inline in §3. C4 Container (L2) lives inline in §5. -->

## 1. Introduction and goals

**Intent.** The Player needs to see the route as a map: its shape, where the car is, where the road is good, average or terrible, and a warning before a terrible stretch. The same map is drawn three times: small inside the compact screen on the dashboard, large on the Navigator tab, and on the start screen's route card. This SAD describes how one simplified path is built once from the route skeleton, how the three views draw that same path, and how the warning and the «Попереду» rows are worked out from the damage-level zones, so that a second route gets its own correct map from its description alone.

**Top-3 quality goals (1-liners; full scenarios in §10):**

1. **The same map for the same route, from the description alone** — the shape is computed 1 time per loaded route, never per frame, with 0 differences between two computations; a second route needs 0 code changes (spec AC-03, AC-13, §6 Repeatability and Recomputation).
2. **Everything fits its frame, in both languages** — the whole path with its stroke, the marker and the names of the start and the finish villages lie inside the compact map, the large map and the route card; every text fits (spec AC-01, AC-08, AC-12, §6 Fit and Text fit).
3. **A map that does not slow the drive and looks like the references** — the map adds no more drawing cost per frame than a short overlay, so the project's ≥ 30 frames per second on a mid-range phone holds; the compact map is no worse than the reference images (spec §6 Look; control-panel spec §6).

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| Player | reads the map while driving, and before the drive on the start screen | No |
| Route author | adds a route and gets its map without a code change | No |
| Product owner | owns the painted look and the tuning numbers (50 m, 500 m, 15%, 40%); observes the first playtest | No |
| Future work (the on-board computer's window, `scene-backdrop` driving the road) | the window hosts the large map in its Navigator tab; `scene-backdrop` puts the car on the road and owns the distance driven | No |
| Tech Lead | SAD approval | Yes |

Decision override: road quality follows the damage-level zone and replaces the count of holes and humps per 100 metre segment — rationale: spec §1 ¶4 (inherited). The map, the warning, the «Попереду» rows and the road word therefore read only the damage-level zones of the route skeleton; the documents the spec supersedes are corrected by a task of this feature (§11 R4).

## 2. Constraints

**Technical.**
- Language: TypeScript 6.0.x (pinned below 6.1 for `typescript-eslint`, repo ADR-0002); Node ≥ 22.12 for tooling.
- Framework: Phaser 4.3.0 on one canvas of 1600×900 (desktop layout) or 1688×780 (phone layout), chosen once at load (welcome-screen ADR-0001); Vite 8.4, Vitest 5.1, ESLint 10.
- Datastore: none new. This feature reads and writes no `localStorage` key (the best-run ring is not part of it, spec §3).
- Architecture convention: `game → core`, `game → content`, `core → content` (types only); `core` and `src/game/**/model/` never import `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
- Input from another feature: the parsed route (stretches with bend, damage-level zones, landscape zones, settlements) comes from the `route-schema` SAD's `Route` in `src/core/route/`, which is designed and tasked but not built. The navigator cannot be built before it; today's `src/core/route-summary.ts` holds no stretches.
- Input from another feature: the distance driven along the route. `DriveState` in `src/core/drive.ts` has no distance today (it has speed, wheel and run time only); §4 choice 5 adds it.
- Targets: desktop browser; phone in landscape. Portrait is not drawn.

**Organisational.**
- Effort budget: the `navigator` feature, size XS (one pull request, no more than a day for the main part), inside the project's one-weekend budget (`docs/idea-brief.md` §5).
- Deadline: none stated in the spec; the gate is the Product owner's look at the compact map against the reference images (V28) and the first playtest (spec §7).
- Team: one owner-developer plus the Product owner as reviewer.

**Conventions.**
- [`docs/architecture-map.md`](../../architecture-map.md) §Conventions: update/render split (the renderer never changes game state), strings only from `src/content/i18n/`, `*.test.ts` next to the code, every default value a named constant with a unit test, Phaser-free models under `src/game/**/model/`.
- Specifications to follow: [`onboard-computer.md`](../../onboard-computer.md) §6, [`interior-ui.md`](../../interior-ui.md) §5.3, [`visual-acceptance.md`](../../visual-acceptance.md) V28, V29, [`palette/README.md`](../../palette/README.md). The reference implementation of the look is `prototypes/onboard/bk.js` (`routeMap`).
- Errors: no silent defaults for bad data. A route that the route checks reject never reaches the map (spec AC-14).

**Regulatory / external.**
- None: a single-player client-side game with no accounts, no network input and no personal data (spec §6.1).
- Sources used for the path simplification are listed in ADR-0002.

## 3. Context and scope

The Player looks at the route while driving, on the dashboard's compact screen, and at the large map when the window is open. Before the drive the same map is on the start screen's route card. The route skeleton is the only input: its stretches, damage-level zones, landscape zones and settlements. Everything runs in the Player's browser.

<!-- brownfield: the start screen (`StartScreenView.ts`) draws the route card and the road word but a stand-in rectangle for the map; `CompactScreenView.ts` draws run time, best time, an empty `centre-screen-map` panel, the music strip place and the gear; `src/core/road-quality.ts` already computes the road word from damage-level zones; `src/core/route-summary.ts` is a stand-in parser with names, length and zones only (no stretches); `public/assets/` holds the `map-car` and `map-village` sprites but no `map-fields`; there is no route map, warning, «Попереду» list or large map yet. `DriveState` has no distance. Read together with docs/architecture-map.md and the route-schema SAD. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| Player | Person | reads the compact map, the warning line, the large map and the route card |
| Route author | Person | writes the route skeleton; sees the map change with no code change |
| Route skeleton | Data (internal) | the route file parsed by `route-schema`: stretches, damage-level zones, landscape zones, settlements |
| Web browser | System (external) | draws the canvas; keeps the language setting in `localStorage` (read only here) |
| GitHub Pages | System (external) | serves the built static files; nothing runs there |

**C4 Context (L1):**

```mermaid
C4Context
    title navigator — System Context

    Person(player, "Player", "Looks at the map on a desktop or a phone held in landscape")
    Person(author, "Route author", "Writes the route skeleton file")
    System(game, "Travel the Ukraine", "Static browser game. This feature adds the route map, the warning and the Ahead list")
    System_Ext(browser, "Web browser", "Canvas, language setting in localStorage")
    System_Ext(pages, "GitHub Pages", "Serves the built static files")

    Rel(player, game, "Reads the map while driving and before the drive")
    Rel(author, game, "Adds a route file, the map follows")
    Rel(game, browser, "Draws on the canvas, reads the language")
    Rel(pages, browser, "Serves the files to")
```

## 4. Solution strategy

**Target surface:** `web-frontend` only — a static client-side page, as for `control-panel`. UI architecture: everything is drawn on the one Phaser canvas from the painted sprites and hand-lettered text, with no DOM UI framework (repo ADR-0001 and `docs/architecture-map.md` §Frontend / UI foundation). This is a standing constraint, not a new decision, so it has no ADR.

**Top strategic choices (the seeds for ADRs):**

1. **Build the route map once at load, as one value, and pass it down** — a pure `buildRouteMap(route)` in `src/core/` is called once where the route is loaded (`Boot`); the finished `RouteMap` travels with the loaded route to the race scene and the start screen, and the three views only read it. Serves quality goal 1 and spec AC-03, AC-13, §6 Recomputation. → [ADR-0001](adr/0001-build-the-route-map-once-at-load-and-pass-it-down.md)
2. **Simplify the path with Ramer–Douglas–Peucker at 2% of the longer side of its own bounding box** — after the stretches are chained and the path is turned so that A to B is horizontal; the same tolerance for every route, in the path's own coordinates. Serves quality goal 1 and closes spec §8 question 1. → [ADR-0002](adr/0002-simplify-the-path-with-ramer-douglas-peucker-at-two-percent-of-its-box.md)
3. **Bake the fixed map layers into one texture and redraw only the driven part and the marker** — each view bakes the base line, the zone colours, the field patches and the village dots once per route and layout; per frame only a small overlay is redrawn. Serves quality goal 3. → [ADR-0003](adr/0003-bake-the-fixed-map-layers-and-redraw-only-the-moving-part.md)
4. **Compute the warning, the «Попереду» rows and the road word in `core` from the damage-level zones only** — pure functions of the route and the distance driven, with the 500 m range and the 50 m step as named constants; merged terrible stretches are found once with the map. Follows `docs/architecture-map.md` (navigator data lives in `core`) and spec §1 override, so no ADR.
5. **The navigator's one runtime input is the distance driven along the route, in metres** — the shell reads it from the race state and turns it into the fraction `d / L` of the path. This feature adds `distance` to `DriveState` and integrates it from the speed in the fixed step in `src/core/drive.ts` so that the map moves; when `scene-backdrop` (drive the road) puts the car on the road it takes over that field and its meaning (route end, wreck) without a change to the map. Local to `core/drive.ts` and one reader, so no ADR.
6. **One map view class with three modes** — `RouteMapView` takes a frame and a mode (compact, large, card) that switches the features on (labels, field patches, marker kind, stroke width) and nothing else, so the three maps cannot drift. Local to `src/game/map/`, so no ADR.

Each tactical decision in later sections should trace to one of these seeds. Tactical decisions that *contradict* a strategic choice are red flags — surface them in §11.

**Decided by the Product owner in the design walk:** the average zone and the driven part are both accent yellow and are told apart by width, as in `prototypes/onboard/bk.js` (driven part at the full width of the base line, zone colours at 0.75 of it), which closes spec §8 question 3.

**Assumptions not asked about (depth easy; convention defaults):** the arc of a bent stretch is sampled every `ARC_SAMPLE_ANGLE` radians (a design-derived constant); a village dot is at the middle of the village's distance range; field patches are vector shapes in palette colours as in the prototype, because the painted `map-fields` sprite is not in `public/assets/` (§11 R3); the overlay is redrawn only when the driven end has moved by 1 px or more (ADR-0003).

## 5. Building block view

The style is the repository's: a functional core with an imperative shell (repo ADR-0003). The pure parts — the path geometry, the map builder, the navigator rules, the frame fit, the label rules and the patch rules — are plain TypeScript with Vitest tests and no `phaser` import. A thin Phaser view draws them. The race scene steps the pure core at a fixed rate, reads the distance, and then calls the views; the renderer never changes game state.

**Internal decomposition** (`new` = created by this feature, `changed` = edited, `route-schema` = built by the route-schema feature first):

```
src/
├── core/                                     pure, no phaser
│   ├── route/                  route-schema  Route, Stretch, Zone, Settlement, lookups
│   ├── polyline.ts             new      rotate, bounds, Ramer–Douglas–Peucker, cumulative lengths, pointAtFraction, slice
│   ├── route-map.ts            new      buildRouteMap(route): RouteMap; constants ARC_SAMPLE_ANGLE, SIMPLIFY_SHARE = 0.02
│   ├── navigator.ts            new      merged terrible stretches, warningAhead, aheadRows, 50 m round-down; WARNING_RANGE = 500, DISTANCE_STEP = 50
│   ├── road-quality.ts                  unchanged: the road word already follows the zones
│   └── drive.ts                changed  DriveState.distance, integrated from the speed in the fixed step
├── content/i18n/               changed  uk.json, en.json: map.*, ahead.*, legend.*, warning.*
└── game/
    ├── map/
    │   ├── model/map-fit.ts           new  one scale for both directions, offset, insets for stroke, marker, labels
    │   ├── model/map-labels.ts        new  places of the village names, the start and the finish first; ellipsis cut; later overlapping label dropped
    │   ├── model/field-patches.ts     new  patch shapes beside the path, by side, along the zone's fractions, never over the line
    │   ├── model/map-style.ts         new  the three modes: widths, features on or off, colours from the palette
    │   ├── model/driven-overlay.ts    new  when the overlay must be redrawn (the driven end moved by 1 px or more)
    │   ├── RouteMapView.ts            new  bakes the fixed layers, draws the overlay, the marker and the labels
    │   └── LargeNavigatorView.ts      new  map (62% of the width), «Попереду» rows, «Позначки» legend; hosted by the window of step 8
    ├── onboard/
    │   ├── CompactScreenView.ts       changed  hosts the compact map and the warning line
    │   └── StartScreenView.ts         changed  the route card draws the map in card mode; the road word is unchanged
    └── scenes/
        ├── Boot.ts                    changed  builds the RouteMap once after the route is parsed; RouteLoad carries it
        └── Race.ts                    changed  reads the distance from the state each frame and hands it to the views
```

**C4 Container (L2):** one container per declared surface (`web-frontend`), shown with the modules it reads.

```mermaid
C4Container
    title navigator — Containers

    Person(player, "Player", "Reads the map")
    Person(author, "Route author", "Writes the route file")

    Container_Boundary(app, "Travel the Ukraine, in the browser") {
        Container(shell, "game shell", "TypeScript, Phaser 4", "Boot builds the map once. Race reads the distance. RouteMapView, CompactScreenView, StartScreenView and LargeNavigatorView draw it")
        Container(core, "core", "TypeScript, no framework", "Route map builder, polyline geometry, navigator rules, driving state with distance")
        Container(content, "content", "JSON, i18n", "The route file and the uk and en strings")
        Container(assets, "static assets", "WebP", "map-car and map-village sprites")
    }

    System_Ext(browser, "Web browser APIs", "Canvas, localStorage language setting")

    Rel(player, shell, "Looks at the compact map, the large map and the route card")
    Rel(author, content, "Writes route files")
    Rel(shell, core, "Builds the map once, asks the warning and the rows each frame")
    Rel(shell, content, "Loads the route and the strings")
    Rel(shell, assets, "Loads the sprites")
    Rel(shell, browser, "Draws, reads the language")
    Rel(core, content, "Types only")
```

## 6. Runtime view

**Critical flow 1: loading a route and showing the same map in three places** (spec AC-03, AC-12, AC-13, AC-14)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as core
    participant Content as content
    Shell->>Content: loads the route file
    Shell->>Core: parses the route
    alt the route is rejected
        Core-->>Shell: the route cannot be loaded
        Shell-->>Player: the start screen says the route cannot be loaded, no map is drawn
    else the route is valid
        Core-->>Shell: the parsed route
        Shell->>Core: builds the route map once
        Core-->>Shell: the simplified path with zone and village fractions
        Shell-->>Player: the start screen shows the route card with the map and the road word
        Player->>Shell: presses the start button
        Shell-->>Player: the compact map on the dashboard shows the same shape
    end
```

**Critical flow 2: one frame while driving** (spec AC-01, AC-02, AC-04, AC-06, AC-07)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as core
    Player->>Shell: drives with the controls
    loop once for every fixed step that fits the frame time
        Shell->>Core: steps the driving model
        Core-->>Shell: the state with the distance driven
    end
    Shell->>Core: asks the warning for the distance driven
    Core-->>Shell: the distance to the next terrible stretch, or nothing
    Shell-->>Player: moves the yellow driven part and the marker, and sets the warning line
```

**Critical flow 3: opening the large map during a run** (spec AC-08, AC-09, AC-11)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as core
    Player->>Shell: opens the Navigator tab
    Shell->>Core: asks the rows of the Ahead list for the distance driven
    Core-->>Shell: up to three rows, nearest first
    Shell-->>Player: draws the large map, the rows with their icons and the legend
    Player->>Shell: switches the language
    Shell-->>Player: the names, labels and headings change at once, the map keeps its shape
```

**Critical flow 4: the warning line while driving, and when it stays empty** (spec AC-06, AC-07, AC-09)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as core
    Note over Shell,Core: Precondition: a run is going on, the route map is built, terrible zones that follow each other are already one stretch
    Shell->>Core: asks the warning for the distance driven
    alt the route has no terrible zone, or none lies ahead
        Core-->>Shell: nothing
        Shell-->>Player: the warning line is empty
    else the car is inside a terrible stretch
        Core-->>Shell: nothing, even if another stretch starts within 500 metres
        Shell-->>Player: the warning line is empty until the car leaves the stretch
    else the next stretch starts more than 500 metres ahead
        Core-->>Shell: nothing
        Shell-->>Player: the warning line is empty
    else the next stretch starts 500 metres or less ahead
        Core-->>Shell: the distance to the start of the whole stretch, rounded down to 50 metres, 50 at the smallest
        Shell-->>Player: the line shows the warning sign, the distance and «дуже погана дорога»
    end
    Note over Shell,Core: Postcondition: no seam between two following zones raises a second warning, nothing is persisted
```

**Critical flow 5: the Ahead rows of the large map when kinds are missing or already passed** (spec AC-08, AC-09)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as core
    Note over Shell,Core: Precondition: a run is going on and the Navigator tab is open
    Shell->>Core: asks the rows of the Ahead list for the distance driven
    loop for each kind: broken road, village, finish
        alt the car is inside the nearest village or terrible stretch of this kind
            Core->>Core: skips it and takes the next one of the kind
        end
        alt the kind has no item ahead, such as a route without villages or without terrible zones
            Core->>Core: leaves the row out
        else an item is ahead
            Core->>Core: measures along the route to the start of its range, rounds down to 50 metres
        end
    end
    Core-->>Shell: up to three rows, nearest first, with no empty row
    Shell-->>Player: draws the rows with their icons, the map without the missing parts, and no error
    Note over Shell,Core: Postcondition: a route with no villages, no terrible zone and no field zone still shows its map and legend, nothing is persisted
```

**Critical flow 6: the Navigator tab exists only during a run** (spec AC-10)

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    Note over Player,Shell: Precondition: the start screen or the result screen is open
    Shell-->>Player: shows the screen without a tab bar
    Player->>Shell: looks for the Navigator tab
    alt no run is going on
        Shell-->>Player: no tab, the large map is not reachable
    else the Player presses the start button
        Shell-->>Player: the run begins and the tab bar with the Navigator tab appears
    end
    Note over Player,Shell: Postcondition: the large map is reachable only during a run
```

**Coverage of the spec** (use cases and acceptance criteria against §6)

| Item | Shown by |
|---|---|
| US-01, AC-01, AC-01b, AC-02 | flow 2, the first drawn frame comes from flow 1 |
| US-02, AC-04 | flows 1 and 2 (the colours come from the zones in the built map) |
| US-03, AC-06, AC-07 | flows 2 and 4 |
| US-04, AC-08, AC-11 | flow 3 |
| AC-09 | flows 4 and 5 |
| AC-10 | flow 6 |
| US-05, AC-12 | flow 1 |
| US-06, AC-13, AC-14 | flow 1 (the rejected-route branch for AC-14) |
| AC-03 | not a runtime flow: a property of the one-time map build in flow 1, checked by a unit test of the builder (ADR-0001) |
| AC-05 | flow 1 on every load: the map, the warning and the road word are all derived from the zones, nothing runtime differs |

**Flags for design.** No participant outside §5 was needed. No flow persists anything (the only stored value, the language, is settings), so `data-model` has no index hint from this feature.

## 7. Deployment view

<!-- N/A: reuses the existing deployment unit (static files on GitHub Pages), no infra change -->

The map is part of the same static bundle as the game and runs in the Player's browser. There is no server, no replica and no scaling threshold. The bake step of ADR-0003 adds three textures (one per view) of at most the size of their frames.

## 8. Crosscutting concepts

| Concept | Convention | Where defined |
|---|---|---|
| Logging | none; a rejected route is already logged once with file and field by the route checks | route-schema SAD §8 |
| Authentication | none | — |
| Error handling | no map is built from a rejected route; no new error text; a route with no villages, no terrible zone or no field zone is drawn without the missing parts and without an error (spec AC-09) | here |
| ID strategy | none; a route is its kebab-case file name | architecture map §IDs |
| Distances | metres along the route from the start; a place at distance `d` on a route of length `L` is drawn at the fraction `d / L` of the simplified path's own length — the player, the end of the driven part, every zone boundary and the start and end of every village use this one rule | spec §1; here |
| Colours | good `#45af56`, average accent `#ffd82b`, terrible `#ed0008`, base line marking colour; only palette colours | onboard-computer §6.2; palette README |
| Internationalisation | every player-facing string from `uk.json` and `en.json`; village names come from the route skeleton in both languages; the shape and colours never depend on the language | architecture map §Text / i18n; spec AC-11 |
| Defaults as constants | `WARNING_RANGE` 500 m, `DISTANCE_STEP` 50 m, `SIMPLIFY_SHARE` 0.02, road word limits 15% and 40% (existing), each with a unit test | architecture map §Tests; spec §6 |
| Observability | none beyond the console error check of `npm run shots` | architecture map §Tests |
| Events | none; direct function calls | architecture map §Inter-module communication |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| 0001 | Build the route map once at load and pass it down | Accepted | §4 |
| 0002 | Simplify the path with Ramer–Douglas–Peucker at two percent of its box | Accepted | §4 |
| 0003 | Bake the fixed map layers and redraw only the moving part | Accepted | §4 |

ADR files live under `docs/features/navigator/adr/NNNN-<title>.md`.

## 10. Quality requirements

**QG-1. The same map for the same route, from the description alone**
- **When:** the same route is computed twice, or two routes have the same stretch lengths and bends but different climbs, or a Route author adds a second route.
- **Then:** 0 differences between 2 computations of the same route; the map's shape is computed 1 time per loaded route and 0 times per frame; the second route needs 0 code files changed.
- **How verify:** a Vitest test that builds the map twice and compares every point; a test that counts calls of the build function during a simulated run; a test that builds two routes with equal lengths and bends and different climbs and compares the paths; a test that builds a second route from a temporary file (spec AC-03, AC-13, §6).

**QG-2. Everything fits its frame, in both languages**
- **When:** a route is shown on the compact map, the large map or the route card, at 1600×900 and 1688×780, in Ukrainian and in English.
- **Then:** 100% of the route's path (the centre line widened by half the stroke width, the player's marker at any place on it, and the names of the start and the finish villages at their drawn size) lies inside the frame of the compact map and of the large map at 1600×900 and 1688×780, and in the route card of the start screen (on the desktop route card the start village's name may be left out when it finds no clear place); every text of the navigator fits its place in both languages, desktop and phone.
- **How verify:** a Vitest test of the fitted path's bounds for the first route and for folded and very long test routes, with the marker at 0, 0.5 and 1 of the path and the labels at their drawn size; visual check V29 with `npm run shots` (spec §6 Fit, Text fit).

**QG-3. A map that does not slow the drive and looks like the references**
- **When:** the car drives with the compact map on screen, and the compact map is compared with the reference images.
- **Then:** the frame rate while driving on a mid-range phone stays ≥ 30 frames per second (control-panel spec §6); per frame only the overlay is redrawn (the redraw rule is in §4 and ADR-0003); the compact map is no worse than the reference images when this step ships.
- **How verify:** a unit test of the redraw rule (`driven-overlay.ts`); the frame rate measured on a real phone by the Product owner (open question D3 in `docs/open-questions.md`); visual check V28 in the visual test mode on desktop and on a phone (spec §6 Look).

**QG-4. The warning is right and in range**
- **When:** the start of the next terrible zone is 500 m or less ahead, the car is inside a terrible zone, or two terrible zones follow each other.
- **Then:** the warning range is 500 m, rounded down to 50 m; it shows 50 m at the smallest; it is empty inside a terrible zone and when none lies ahead; two zones that follow each other count as one stretch.
- **How verify:** unit tests of `warningAhead` and of the two named constants (spec AC-06, AC-07, §6 Warning range).

## 11. Risks and technical debt

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| R1. The navigator cannot be built before `route-schema` is: today there is no `Route` with stretches, and `sosonka-hai.json` is a stand-in with names, length and zones only | High | the order of work does not cover this: build `route-schema` first; the first task of this feature checks that `Route` exists | Tech Lead |
| R2. `DriveState` has no distance, so the map has nothing to move with until `scene-backdrop` drives the road | Medium | §4 choice 5 adds `distance` to `drive.ts` with a unit test; `scene-backdrop` takes it over; the map reads one number, so the change is local | Tech Lead |
| R3. The painted `map-fields` sprite listed in `onboard-computer.md` §11 is not in `public/assets/` | Low | field patches are vector shapes in palette colours as in the prototype; the sprite can replace them later inside `field-patches.ts` and the baked layer | Product owner |
| R4. The documents superseded by the spec still say the road word follows the count of holes and humps: welcome-screen AC-02, `docs/onboard-computer.md` §5, §6.2, §6.3, §12, §13 O1, and route-schema-draft AC-22 | Medium | one task of this feature corrects them in a commit of its own, apart from the code (spec §8 question 6, accepted) | Tech Lead |
| R5. A route that folds over itself, or is very long, may draw an unreadable map | Low | spec §6.1 and §8 default: drawn as it is within the frame; the first route is looked at by the Product owner (V28) | Product owner |
| R6. Baked textures are fixed to a frame size; a layout change after load would need a new bake | Low | the layout is chosen once at load (welcome-screen ADR-0001); a test of the re-bake path is not needed | Tech Lead |
| Open architectural decision: the best-run ring, the music strip and the gear on the map | Open question | belongs to the specification of the on-board computer's window and tabs; this design only leaves their places free (spec §3, §8 question 5) | Product owner — before the on-board computer's window is specified |
| Open architectural decision: the road word limits 15% and 40% and the warning range 500 m on the first route | Open question | named constants with tests, so a tuning is a one-line change; to be judged after the first playtest of the first route (spec §8 question 2) | Product owner — after the first playtest of the first route |
| Open architectural decision: when the first playtest of the KPI in spec §7 is held and who observes it | Open question | default: at the first playtest on a real phone, observed by the Product owner (spec §8 question 4) | Product owner — before the playable phone step starts |

**Accepted debt (acceptable in v1, plan to fix later):**
- The map shows no climbs, no individual holes and no real map data (spec §3).
- The large map is drawn but not hosted: the window, its tab bar and the Navigator tab belong to the on-board computer's window, so AC-08, AC-10 and AC-11 are checked when it ships (spec §3).
- The simplification tolerance is one constant for every route; a route that needs another is tuned by changing the constant and its test.

## 12. Glossary

| Term | Meaning |
|---|---|
| Route map | the top-down drawing of a route made from its stretches, villages and zones, showing left and right bends only; the same shape in the compact map, the large map and the route card |
| Path | the chain of the route's stretches as one line in the map's own coordinates, turned so that A to B is horizontal and simplified once per route |
| Fraction | the place `d / L` of a distance `d` along a route of length `L`, used to find the same place on the simplified path by its own length |
| Frame | the rectangle a map view draws in; the path is moved and scaled by one factor in both directions to fit it, with room for the stroke, the marker and the labels |
| Driven part | the part of the path from the start to the player's place, drawn in accent yellow at the full width of the base line |
| Terrible stretch | one or more damage-level zones of the terrible level that follow each other without a gap; the warning counts the distance to its start |
| Route card, Damage-level zone, Distance along the route, Route skeleton, Stretch, Settlement | as in `CONTEXT.md` |
