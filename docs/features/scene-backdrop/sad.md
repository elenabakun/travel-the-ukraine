---
status: Draft
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "M"
target_surfaces: [web-frontend]  # one surface: a static client-side browser game drawn on a Phaser canvas, with Phaser-free models in src/core/. Read (never re-derived) by api/sequences/tasks/plan-tests/review → _shared/surfaces.md
---

# Software Architecture Document — scene-backdrop

<!-- C4 Context (L1) lives inline in §3. C4 Container (L2) lives inline in §5. -->

## 1. Introduction and goals

**Intent.** The Player sees the scene without any single object: the road of the route with its bends, hills, worn asphalt, patches, markings, ragged edges and sand shoulder, the ground beside it by landscape zone and, in fields, by crop, and one painted sky-and-hills picture on the horizon. It is drawn from two files that share a route's name, the route skeleton and a new surface file. This SAD describes how Phaser-free code in `core` turns the two files into one eased road, a set of marks and a list of ground blocks, how the Phaser shell draws them as textured slices, and what the backdrop hands to the later scene-objects feature (the road height for any distance, the ground line and the ground blocks).

**Top-3 quality goals (1-liners; full scenarios in §10):**

1. **The same road and the same picture every time** — 0 differences in the marks and ground blocks between 2 loads of the same files; every stretch ends at the turn and height the route says (spec AC-02, AC-10, AC-16).
2. **Every mistake is named before a player meets it** — 100% of rejections name the file and the field, and a bad committed surface file fails the automated checks before a deploy (spec AC-11 to AC-15).
3. **A calm view at a cost no worse than the reference** — no seam, repeat, stair-step or flicker in the textures, and frame time not worse than the prototype for the same scene (spec AC-20, AC-21, §6).

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| Player | sees the road, surface, ground and horizon follow the route and the damage level | No |
| Route author | writes the surface file beside the route skeleton and gets every mistake named | No |
| Art author | the prepared textures and the one sky-and-hills picture are used as they are | No |
| Product owner | owns the six reference scenes and marks the side-by-side review | No |
| Later consumer: scene-objects | reads the road height, the ground line and the ground blocks | No |
| Tech Lead | SAD approval | Yes |

Decision override: the first task of the build measures Mesh2D (tile repeat, per-slice tint, frame cost) before any other scene code is written — rationale: [ADR-0001](adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md) rests on three unverified facts about Phaser 4.3.0 and on an unmeasured phone cost; if the check fails, the fallback is a new ADR for a full-screen shader, and only `src/game/scene/` is rewritten.
Decision override: a route is now two files in two folders (`src/content/routes/<id>.json` and `src/content/surfaces/<id>.json`), not one — rationale: the spec adds the surface file; the rule «a new route is a new file in `src/content/routes/`» in `CLAUDE.md` and in `docs/architecture-map.md` §Where things live is amended by the follow-up in §11 R5.
Decision override: a surface file lives in `src/content/surfaces/`, not beside the route skeleton — rationale: route-schema's folder check treats every `.json` in `src/content/routes/` as a route ([ADR-0004](adr/0004-write-the-surface-file-as-strict-json-in-its-own-folder.md)); the spec says «beside the route» (glossary: surface file), read here as «same name, paired by the check».

## 2. Constraints

**Technical.**
- Language: TypeScript 6.0.3 (pinned below 6.1 for `typescript-eslint`, repo ADR-0002); Node ≥ 22.12 for tooling.
- Framework: Phaser 4.3.0 with `type: AUTO` in `src/main.ts` (WebGL when available, Canvas otherwise); Mesh2D is a WebGL-only game object (its Canvas renderer does nothing), so the backdrop needs WebGL (§11 R8). Vite 8.4.4, Vitest 5.1.2, ESLint 10.17.0.
- Datastore: none. Surface files are bundled content like the routes; nothing is written to `localStorage` (`travel.settings` and `travel.best.<routeId>` are untouched).
- Architecture convention: `game → core`, `game → content`, `core → content` (types only); `src/core/` never imports `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).
- Assets: the prepared textures `asphalt`, `forestGrass`, `grass`, `patch`, `sand`, `soil`, `strawSoil` and the `sky2` and `hills` pictures in `public/assets/images/`, their far colours and the 260 m texture distance in `public/assets/sprites.json`. No new art in this feature.

**Organisational.**
- Effort budget: the project's one weekend (`docs/idea-brief.md` §5) shared with the other features; this feature is size M.
- Deadline: none stated. Scene-objects (the rest of the road and roadside objects) waits for this feature.
- Team: one owner-developer plus the Product owner as reviewer.

**Conventions.**
- [`docs/architecture-map.md`](../../architecture-map.md) §Conventions: routes and their files are data, validated by `core`; errors read `file · field · what is wrong` and nothing is repaired; every default value is a named constant with a test; `*.test.ts` next to the code in `src/core/` and in `src/game/**/model/`; no Phaser in unit tests; the renderer never changes game state.
- Specifications to follow: `docs/scene-rules.md` Parts 1 and 2, `docs/texture-guide.md`, `docs/visual-acceptance.md`.

**Regulatory / external.**
- None: public game content, no accounts, no network input, no personal data (spec §6.1). The prepared art lives in a private repo, but CI builds from the committed outputs in `public/assets/` and never runs `npm run art`.

## 3. Context and scope

The Player drives a route in a browser and the backdrop draws what the windscreen shows. The Route author writes the two files of a route in the repository and CI checks them before every deploy. Nothing leaves the browser.

<!-- brownfield: map read (docs/architecture-map.md, mode greenfield-bootstrap, reflects_commit 62f1351; HEAD is 78dc629, 174 commits later, so the map is stale in the module list but its rules stand: run /sdd:survey to refresh). Seen in the source: no road projection or scene code exists yet; src/core/route/ holds parseRoute, the lookups stretchAt, damageLevelAt and landscapeAt and checkRoutesFolder; Race.ts draws the interior over a plain dark background; DriveState has no distance along the route or sideways offset; Boot.ts imports src/content/routes/sosonka-hai.json directly. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| Player | Person | sees the backdrop while driving; if a route cannot be loaded sees only the route-cannot-be-loaded message |
| Route author | Person | writes the surface file beside the route skeleton and runs the checks |
| Scene-objects (the next feature) | System inside the game (consumer) | reads the road height, the ground line and the ground blocks |
| CI (GitHub Actions) | System (external) | runs lint, tests and build, including the check of every surface file, before a deploy |

**C4 Context (L1):**

```mermaid
C4Context
    title scene-backdrop — System Context

    Person(player, "Player", "Drives the route and sees the backdrop")
    Person(author, "Route author", "Writes the route skeleton and the surface file")
    System(game, "Travel the Ukraine", "Static browser game that draws the road, ground and horizon from a route's two files")
    System_Ext(ci, "CI (GitHub Actions)", "Runs lint, tests and build before a deploy")

    Rel(player, game, "Drives and looks")
    Rel(author, game, "Writes route and surface files")
    Rel(author, ci, "Pushes the files")
    Rel(ci, game, "Checks every route and surface file")
```

## 4. Solution strategy

**Target surface (first decision):** `web-frontend` — the static client-side browser game on one Phaser canvas, with its framework-free rules in `src/core/`. Written to the frontmatter. UI-architecture decision: not applicable in the usual sense (no DOM UI; the game is drawn by Phaser, repo ADR-0001), so there is no SSR/SPA choice; the backdrop is a drawn layer of the existing Race scene, inline here.

**Top strategic choices (the seeds for ADRs):**

1. **Draw the road and ground as textured Mesh2D slices** — the prototype's accepted algorithm: 2 m segments cut into thin slices near the car, each slice of ground, sand shoulder and asphalt a textured quad, marks as extra quads, haze as a tint, one Mesh2D per texture inside four fixed layers; beyond 260 m a plain far colour. Serves quality goal 3. → [ADR-0001](adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md).
2. **One eased road profile built in `core` from the route's stretches** — samples every 2 m of heading, lateral position and height; the curvature ramps over min(60 m, stretch length) beginning at the stretch border and each stretch's total turn and height stay exact. Serves quality goal 1. → [ADR-0002](adr/0002-build-one-eased-road-profile-in-core-from-the-route-stretches.md).
3. **Objects get the road height for any distance and a per-frame ground line** — the land beside the road keeps the road's height; a near-to-far walk gives the clip line, hides what is behind a crest and lets the renderer skip hidden segments. → [ADR-0003](adr/0003-give-objects-the-road-height-and-a-per-frame-ground-line.md).
4. **The surface file is strict JSON in its own folder, checked in one test** — paired with its route by file name, unknown fields rejected, densities optional, seed and ground blocks required. Serves quality goal 2. → [ADR-0004](adr/0004-write-the-surface-file-as-strict-json-in-its-own-folder.md).
5. **Every mark comes from its own stream of the seed, its kind, its side and the 2 m segment of distance it lies in** — so a hand-written mark or a changed density never moves another mark; built once at load. Serves quality goal 1. → [ADR-0005](adr/0005-draw-every-mark-from-its-own-stream-of-the-seed-and-its-slot.md).
6. **Inline, not an ADR (one module each):**
   - The sky and the hills are one picture in two layers, shifted sideways by the bend ahead and up or down by the climb or drop; each half of the horizon takes its far tint from its own side's landscape zone at the draw distance and blends over one named constant whose value is set in the first playtest (spec §8).
   - The ground texture comes from the kind of the block or zone and the crop only tints it; the ground changes in one step exactly at a border (spec §1, AC-07), and only the horizon tint and the road's shape are smooth.
   - The test scenes of AC-21 are test routes in `src/content/test-routes/` and `src/content/test-surfaces/`, checked by the same function, and loaded only in the visual test mode `?scene=<name>`.

Each tactical decision in later sections traces to one of these seeds.

## 5. Building block view

The existing layering stays: pure functions and plain data in `core`, data in `content`, a thin Phaser shell in `game` that reads them. No registry, no classes with hidden state, no new storage. `core` computes everything that has a number in the spec; the shell only turns the numbers into quads and a picture, and never changes game state.

**Internal decomposition:**

```
src/core/scene/                       Phaser-free, new
├── scene-constants.ts   every default value of spec §6 and scene-rules: SEGMENT_LENGTH 2 m, EASE_BEND_LENGTH 60 m, the half-cosine for heights,
│                        DRAW_DISTANCE 3200 m, TEXTURE_DISTANCE 260 m, EYE_HEIGHT 1.25 m, FIELD_OF_VIEW 70°, SHOULDER_WIDTH 1.3 m,
│                        TILE_METRES 4.1 m (the lane width 3.5 m is LANE_WIDTH in route.ts); the seat is derived from the lane count:
│                        1.35 m right of the centre for two lanes, otherwise the same distance from the right lane's left edge (spec §8 default)
├── density-defaults.ts  the density tables of scene-rules Part 2 by damage level (patch, hole, hump, edge break, markings)
├── road-profile.ts      buildRoadProfile(route) → samples every 2 m: heading, lateral position, height (ADR-0002)
├── road-frame.ts        computeFrame(profile, position) → projected segments near→far with the running ground line (ADR-0003)
│                        roadHeightAt(profile, distance); groundLineAt(frame, distance)
├── slice-plan.ts        how a segment is cut into thin slices: 8 under 16 m, 3 under 40 m, else 1 (texture-guide §3)
├── haze.ts              haze share by distance: 1 − exp(−1.3·(z / 1100 m)²), far-colour haze share 55% (texture-guide §3)
└── horizon.ts           shift of the picture from bend and climb ahead; far tint per side at the draw distance, blended by distance
src/core/surface/                     Phaser-free, new
├── surface.ts           Surface and Mark types; the one list of crops, ground kinds and mark kinds the game knows
├── ground-look.ts       the ground texture and far colour of each landscape kind and crop (default of spec §6: the ground texture of each zone)
├── parse-surface.ts     parseSurface(fileName, raw, route) → { ok: true, surface } | { ok: false, error: "file · field · what is wrong" }
├── ground-blocks.ts     blocksOfZone(surface, side, zone), groundBlockAt(surface, side, distance): the one description objects also read
├── build-marks.ts       buildMarks(route, surface) → patches, edge breaks, dashes, indexed by 2 m segment (ADR-0005)
├── check-surfaces-folder.ts   checkSurfacesFolder(routesFolder, surfacesFolder) → list of errors; pairs the names (ADR-0004)
└── *.test.ts            one test per rejection kind (AC-11 to AC-14), per constant, per rule
src/content/surfaces/<routeId>.json            the surface files (id = file name)
src/content/test-routes/, src/content/test-surfaces/   the six reference scenes' roads, checked by the same tests (AC-21)
src/game/scene/                       Phaser shell, new
├── BackdropView.ts      owns the Mesh2D objects and the sky and hills; each frame takes the computed frame and writes vertices
├── model/mesh-layout.ts which quads go into which texture's Mesh2D and in which layer (Phaser-free, tested)
└── model/*.test.ts
src/game/scenes/Race.ts   creates the BackdropView behind the interior and passes it the position each frame (distance, sideways offset)
public/assets/sprites.json   far colours and the 260 m distance already there; a test checks the core constant against it
```

**C4 Container (L2):** one container for the declared surface (the game shell with its backdrop layer), with the `core` module, the content and the assets it reads, and the checks CI runs.

```mermaid
C4Container
    title scene-backdrop — Containers

    Person(player, "Player")
    Person(author, "Route author")

    Container_Boundary(game, "Travel the Ukraine") {
        Container(shell, "game shell", "TypeScript, Phaser 4", "Race scene and the backdrop view: Mesh2D slices, sky and hills")
        Container(scenecore, "scene module", "TypeScript, src/core/scene/ and src/core/surface/", "Road profile, projected frame, ground line, marks, ground blocks, horizon, surface file parser")
        ContainerDb(content, "route and surface files", "JSON, src/content/", "Route skeletons, surface files, test scenes")
        ContainerDb(assets, "static assets", "WebP, JSON, public/assets/", "Textures, sky and hills, far colours")
        Container(objects, "scene-objects", "TypeScript, later feature", "Places single objects on the ground blocks and the ground line")
        Container(checks, "route and surface checks", "Vitest, run by CI", "Reads every route and surface file and runs the parsers")
    }

    Rel(player, shell, "Looks at the scene")
    Rel(author, content, "Writes")
    Rel(shell, scenecore, "Asks for the frame each tick")
    Rel(shell, content, "Imports the shown route and its surface file")
    Rel(shell, assets, "Loads textures and pictures")
    Rel(objects, scenecore, "Reads road height, ground line, ground blocks")
    Rel(checks, content, "Reads every file")
    Rel(checks, scenecore, "Runs the parsers")
```

The surface file (a fragment; a real file lists the blocks of every field zone without a gap, and every key is checked):

```json
{
  "seed": 20261220,
  "density": { "average": { "patchEvery": [4, 10] } },
  "marks": [ { "kind": "edgeBreak", "side": "right", "at": 1240, "size": 0.6 } ],
  "blocks": {
    "left":  [ { "from": 600, "to": 780, "crop": "sunflowers" }, { "from": 780, "to": 960, "crop": "wheat" } ],
    "right": [ { "from": 600, "to": 700, "crop": "stubble" } ]
  }
}
```

The names `density`, `patchEvery`, `marks`, `blocks` and the crop names are a proposal for the first task; the fields the spec fixes are the seed, the densities by damage level, the hand-written marks (kind, side, distance) and the ground blocks (side, distance range, crop or ground kind). Following the spec §8 default, a block also has a depth layer (0 is the strip beside the road; a forest strip behind field blocks is a block of the kind `forest` on layer 1), and the gap, overlap and order rules of AC-11 apply separately within each layer; the exact depth values stay open (spec §8, Tech Lead). Distances are whole metres, ranges half-open, as in route-schema.

## 6. Runtime view

**Critical flow 1: drawing one frame**

```mermaid
sequenceDiagram
    actor Player
    participant Shell as game shell
    participant Core as scene module
    participant Content as route and surface files
    participant Objects as scene-objects
    Player->>Shell: drives, the position along the route changes
    Shell->>Core: asks for the frame at the distance and the sideways offset
    Core->>Content: reads the road profile, marks and ground blocks built at load
    Core-->>Shell: projected segments near to far, with the ground line and the hidden segments
    Shell->>Shell: skips hidden segments, writes the vertices of each texture's mesh, shifts the sky and hills, tints the haze
    Shell-->>Player: the scene without objects
    Objects->>Core: asks for the road height and the ground line at a distance
    Core-->>Objects: height of the road there, and the line that cuts what is behind a crest
```

**Critical flow 2: loading a route and checking its files**

```mermaid
sequenceDiagram
    actor Author as Route author
    participant Checks as route and surface checks
    participant Core as scene module
    participant Content as route and surface files
    participant Shell as game shell
    actor Player
    Author->>Content: writes the surface file beside the route
    Checks->>Content: reads every route and surface file
    Checks->>Core: asks the parsers to check each pair
    Core-->>Checks: ok, or the file, the field and what is wrong
    Checks-->>Author: the list of mistakes, and the build fails if any
    Player->>Shell: opens the game
    Shell->>Core: parses the shown route and its surface file, builds the profile and the marks
    Core-->>Shell: the backdrop data, or the file, the field and what is wrong
    Shell-->>Player: the scene, or only the route-cannot-be-loaded message with the details in the console
```

**Failure branches (inline, no diagram):** a block gap, overlap, wrong order or a block outside its zone → the check rejects the pair and names the side and the blocks (AC-11); a route with no surface file or a surface file with no route → rejected, nothing invented (AC-12); an unlisted crop, ground kind or mark kind → refused with the value and the block or mark (AC-13).

### Flow A. Build the backdrop at load

Participants are generic: ui is the game shell, service is the scene module, data-store is the route and surface files (§5).

```mermaid
sequenceDiagram
    autonumber
    actor P as Player
    participant U as ui
    participant S as service
    participant D as data-store

    Note over P,D: Precondition: the route skeleton and its surface file of the same name are bundled content
    P->>U: opens the game
    U->>D: reads the shown route and its surface file
    D-->>U: the two files
    U->>S: asks to parse the pair
    S->>S: checks the surface file against the route
    alt the surface file is invalid or has no route
        S-->>U: the file, the field and what is wrong
        U-->>P: shows only the route-cannot-be-loaded message
        Note over U: the file and the field go to the browser console
    else the pair is valid
        S->>S: builds the road profile with eased joins from the stretches
        S->>S: builds the marks from the seed and the hand-written marks
        S->>S: indexes the ground blocks of every field zone
        S-->>U: the backdrop data
        Note over S,D: the route version is computed from the route alone, so a changed surface file never changes it
    end
    Note over P,D: Postcondition: the same two files give the same marks, blocks and road on every load
```

On opening the game the shell reads the route and its surface file and asks the scene module to check the pair. If the surface file is invalid or has no route, the module returns the file, the field and what is wrong, the shell logs it to the console and the Player sees only the route-cannot-be-loaded message. Otherwise the module builds the eased road profile, the marks and the ground-block index; nothing is persisted, and the route version stays as it was whatever the surface file says (AC-17).

### Flow B. Draw the surface and the ground of a frame

```mermaid
sequenceDiagram
    autonumber
    actor P as Player
    participant U as ui
    participant S as service

    Note over P,S: Precondition: the backdrop data is built and the car is at a distance along the route
    P->>U: drives, the distance and the sideways offset change
    U->>S: asks for the frame at that position
    S->>S: projects the road segments near to far, cut into slices near the car
    S->>S: works out the ground line and which segments are hidden behind a crest
    loop each visible segment
        S->>S: reads the damage level at the segment and takes its marks
        alt the damage level is terrible
            S->>S: leaves out every marking, keeps the broken edges
        else the damage level is good or average
            S->>S: takes patches, edge breaks and markings by that level
        end
        S->>S: reads the ground block or landscape kind on each side
        alt the segment is within the texture distance
            S->>S: gives the ground texture of the kind, tinted by the crop
        else the segment is farther
            S->>S: gives the plain far colour of that texture
        end
        Note over S: the ground and the marks change in one step exactly at a border
    end
    S-->>U: the slices with textures, tints and haze
    U-->>P: the road, surface and ground of the frame
    Note over P,S: Postcondition: no seam, repeat, stair-step or flicker, and a bend that starts in front of the car is seen to start there
```

Each frame the shell asks the module for the frame at the car's position. The module projects the road near to far, finds the ground line and skips what a crest hides. For each visible segment it takes the marks of the segment's damage level (a terrible stretch gets no markings but still broken edges), and the ground of the block or landscape kind on each side: the tinted texture within the texture distance, the plain far colour beyond it, with the change exactly at a border. The shell draws the result (AC-01, 03, 04, 05, 06, 07, 20).

### Flow C. Draw the horizon

```mermaid
sequenceDiagram
    autonumber
    actor P as Player
    participant U as ui
    participant S as service

    Note over P,S: Precondition: the frame of Flow B is computed
    U->>S: asks for the horizon at the position
    S->>S: works out the shift of the picture from the bend and the climb or drop ahead
    S->>S: keeps the shift inside the margin of the picture
    S->>S: samples the landscape zone of each side at the draw distance
    alt the draw distance reaches past the finish
        S->>S: continues the ground and the zone of the last distance
    end
    alt a zone border lies within the blend length
        S->>S: blends the far tint gradually along the distance
    else no border is near
        S->>S: keeps the far tint of the zone
    end
    S-->>U: the shift and the far tint of each half
    U-->>P: the sky and the hills moved against the bend, tinted by the zone ahead
    Note over P,S: Postcondition: the edge of the picture is never seen and no empty band shows between the last ground and the hills
```

The module shifts the sky-and-hills picture against the bend and a little with the climb or drop, never past the picture's margin, and tints each half of the horizon with the far colour of its own side's zone at the draw distance, blending gradually across a zone border. Past the finish the last zone's ground continues, so no empty band appears (AC-08, AC-09).

### Flow D. Check a route's two files (Route author and CI)

```mermaid
sequenceDiagram
    autonumber
    actor A as Route author
    participant S as service
    participant D as data-store

    Note over A,D: Precondition: the author has written the surface file of a route, or CI runs the project checks
    A->>D: writes the seed, densities, hand-written marks and ground blocks
    A->>S: runs the checks
    S->>D: reads every route and surface file
    S->>S: pairs the files by name
    alt a route has no surface file or a surface file has no route
        S-->>A: names the route or the file, invents no default
    else a value is not in the game's list of crops, ground kinds or mark kinds
        S-->>A: names the value and the block or the mark
    else a value is invalid, an unknown field, a missing seed or a mark outside the route
        S-->>A: names the file, the field and what is wrong
    else the blocks of a field zone leave a gap, overlap, come out of order or reach beyond the zone
        S-->>A: names the side and the blocks, extends and fills nothing
    else all files pass
        S-->>A: accepts them, the changed density, the hand-written mark and the blocks apply
    end
    Note over A,D: Postcondition: nothing is repaired, and in CI any rejection fails the checks so the game is not published
```

The checks pair every route with its surface file by name and reject, naming what is wrong and repairing nothing: a missing partner, an unlisted value, an invalid field or a bad block list. A rejected committed file fails CI before a deploy; an accepted pair shows the author's densities, hand-written marks and blocks (AC-10 to AC-13, AC-15).

### Flow E. Objects ask for the ground

```mermaid
sequenceDiagram
    autonumber
    participant C as client
    participant S as service

    Note over C,S: Precondition: the frame of Flow B is computed and scene-objects lays objects out for a zone
    C->>S: asks for the ground blocks of a zone on a side
    S-->>C: each block's distance range and crop exactly as written
    C->>S: asks for the ground at a place beside the road
    S-->>C: the road height at that distance
    C->>S: asks for the ground line at that distance
    alt the place lies behind a crest
        S-->>C: the clip line that cuts the object
    else the place lies on the near side
        S-->>C: the object stands on the road height
    end
    Note over C,S: Postcondition: there is one description of the blocks, and nothing floats
```

The later object layout reads the blocks of a zone exactly as written (one description only) and asks the module for the road height and the ground line; an object behind a crest is cut by the line, one on the near side stands on the height (AC-18, AC-19).

### Flow F. Visual test scene without objects

```mermaid
sequenceDiagram
    autonumber
    actor O as Product owner
    participant U as ui
    participant S as service
    participant D as data-store

    Note over O,D: Precondition: a test route and its surface file reproduce one reference scene
    O->>U: opens the game with a test scene name
    U->>D: loads the test route and its surface file
    D-->>U: the two files
    U->>S: builds the backdrop and asks for the frame at the scripted position
    S-->>U: the frame
    U-->>O: the scene without any object
    O->>O: compares side by side with the reference image
    Note over O,U: checks V1 to V5, V8, V15, V16 are judged, V6, V7, V9 to V14, V17 are marked left to scene-objects
```

In the test mode the shell loads a test route and its surface file, draws the scene with no objects at a scripted position, and the Product owner compares it with the reference image: the road, surface, ground, palette and distance checks are judged and the object checks are marked as left to scene-objects, not failed (AC-21).

**Coverage (§4 user stories and §5 acceptance criteria):**

| Story / criterion | Shown by |
|---|---|
| US-01 | Flow B |
| US-02 | Flow B |
| US-03 | Flow B |
| US-04 | Flow C |
| US-05 | Flow D |
| US-06 | Flow A (load) and Flow D (check) |
| US-07 | Flow A |
| US-08 | Flow E |
| US-09 | Flow B and Flow F |
| AC-01, AC-03 to AC-07, AC-20 | Flow B |
| AC-02, AC-16 | Flow A (the profile and the marks are built from the files alone; AC-02's totals are a unit test of ADR-0002) |
| AC-08, AC-09 | Flow C |
| AC-10 to AC-13, AC-15 | Flow D |
| AC-14 | Flow A (load) and Flow D (check) |
| AC-17 | Flow A, note: the route version is computed from the route alone |
| AC-18, AC-19 | Flow E |
| AC-21 | Flow F |

Flagged for `design`: no participant outside §5 was needed; no decision here is ADR-worthy beyond ADR-0001 to ADR-0005.

## 7. Deployment view

<!-- N/A: reuses the existing deployment unit (static files on GitHub Pages built by the existing CI); this feature adds source files, JSON content and no infrastructure. -->

Nothing new is deployed: the backdrop ships inside the existing static build. There is no server, replica or scaling threshold.

**Monitoring:**
- The screenshot run `npm run shots` times the six scenes and fails on a console or page error (spec §6 frame time).
- A bad surface file is logged to the browser console with its file and field; the Player sees only the route-cannot-be-loaded message (AC-14).
- The existing `?probe=1` hook is extended with the backdrop's drawn-quad count so the timing run can read it.

## 8. Crosscutting concepts

| Concept | Convention | Where defined |
|---|---|---|
| Logging | no logger; a failed parse is `console.error`ed by the shell with `file · field · what is wrong` | architecture map §Error handling |
| Authentication / authorization | none; the one gate is the list of crops, ground kinds and mark kinds the game knows (AC-13), kept in `surface.ts` | spec §6.1 |
| Error handling | parsers return `{ ok: false, error }` and never throw or repair; the shell shows only the route-cannot-be-loaded message | architecture map; route-schema |
| ID strategy | a surface file's id is its file name (kebab-case), equal to its route's id; there is no id field inside | [ADR-0004](adr/0004-write-the-surface-file-as-strict-json-in-its-own-folder.md) |
| Internationalisation | no player-facing text is added; every message in the console is for the Route author | — |
| Determinism | no `Math.random`, no clock in `src/core/scene/` or `src/core/surface/`; every mark comes from the seed | [ADR-0005](adr/0005-draw-every-mark-from-its-own-stream-of-the-seed-and-its-slot.md) |
| Default values | each default value is a named constant in `scene-constants.ts` with a unit test; texture distance and far colours are checked against `public/assets/sprites.json` | spec §6 |
| Units | whole metres along the road; ranges half-open | route-schema SAD §4 |
| Events | none | — |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| 0001 | Draw the road and ground as textured Mesh2D slices | Accepted | §4 |
| 0002 | Build one eased road profile in core from the route stretches | Accepted | §4 |
| 0003 | Give objects the road height and a per-frame ground line | Accepted | §4 |
| 0004 | Write the surface file as strict JSON in its own folder | Accepted | §4 |
| 0005 | Draw every mark from its own stream of the seed and its slot | Accepted | §4 |

ADR files live under `docs/features/scene-backdrop/adr/NNNN-<title>.md`.

## 10. Quality requirements

**QG-1. The same road and the same picture every time**
- **When:** a route's two files are loaded twice, or the Route author changes one density, one hand mark or one block.
- **Then:** 0 differences in the marks and ground blocks between 2 loads of the same files (spec §6); a changed density changes only the marks of that level, a hand mark moves no other mark; at the end of every stretch the drawn road is at the turn and the height the route says (AC-02, AC-10, AC-16).
- **How verify:** the automated test comparing two loads; a unit test per join, including a stretch shorter than 60 m, that the stretch totals equal the route's sums (under ADR-0002 an easing window starts at its border and ends inside its own stretch, so two windows never overlap and AC-02's overlap clause holds by construction); a unit test that adding a hand mark leaves every seeded mark equal.

**QG-2. Every mistake is named before a player meets it**
- **When:** a surface file has a block gap or overlap, an unlisted value, a negative or non-numeric density, an unknown field, a missing seed, a hand mark outside the route, or has no route (or the route has no surface file).
- **Then:** 100% of rejections name the file and the field (spec §6); nothing is repaired or invented; a bad committed file fails the project's automated checks before a deploy, so 100% of committed routes with a surface file pass the checks before every deploy (AC-11 to AC-15).
- **Also:** the first route's surface file is ≤ 20 kilobytes (spec §6), checked by a test on the committed file's size.
- **How verify:** one automated test per kind of mistake in AC-11 to AC-14, the folder test that pairs every route with its surface file, and the file-size test.

**QG-3. A calm view at a cost no worse than the reference**
- **When:** the car drives a stretch with textured road and ground at 1600×900 on a desktop.
- **Then:** within the texture distance (260 m by default) every surface is textured with no visible seam, repeat or stair-step near the car; beyond it each texture shows its plain far colour with no line and no flicker (AC-20); the median frame time is not worse than the reference implementation for the same scene (93 ms for the broken road, 21 ms for the village), and the backdrop is expected to be far faster (spec §6); the six reference scenes pass checks V1 to V5, V8, V15 and V16, and V6, V7, V9 to V14 and V17 are marked as left to scene-objects (AC-21).
- **How verify:** the screenshot run's timing of the six scenes and the side-by-side review against `travel-art-prepared/reference-scenes/`, marked by the Product owner; the first task's measurement of Mesh2D on a desktop and, when one is at hand, a phone.

## 11. Risks and technical debt

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| R1. Mesh2D may not repeat a 256 px tile past the tile edge, may not take a tint per slice (the haze needs it), or may cost too much on a phone ([ADR-0001](adr/0001-draw-the-road-and-ground-as-textured-mesh2d-slices.md)); none of this is verified | High | the first task is a spike that measures all three before other scene code is written; if it fails, a new ADR for a full-screen shader supersedes ADR-0001 and only `src/game/scene/` is rewritten | Tech Lead |
| R2. No phone frame-time target exists (open question D3 in `docs/open-questions.md`; spec §8) | Medium | the desktop target of spec §6 stands; the first phone measurement decides | Product owner |
| R3. A stretch shorter than 60 m takes its own length as the easing window, so its curvature level may overshoot its radius ([ADR-0002](adr/0002-build-one-eased-road-profile-in-core-from-the-route-stretches.md)); the scene's lateral path differs slightly from the arcs the navigator map draws | Medium | a unit test lists the overshoot on the first route; the owner looks at it in the first playtest | Tech Lead |
| R4. `DriveState` has no distance along the route and no sideways offset yet (until the road is driven); the backdrop is built against the input `{distance, offset}` of spec §3 | Medium | the visual test mode scripts the position; the later driving step supplies it | Tech Lead |
| R5. `docs/architecture-map.md` is stale (reflects 62f1351, HEAD 78dc629) and says nothing of `src/core/scene/` and `src/core/surface/`; it and `CLAUDE.md` say a new route is one file in `src/content/routes/` | Low | run `/sdd:survey` after this feature; follow-up to update the map's module list and that rule (a route is two files); `CLAUDE.md` is the owner's to edit |  Tech Lead |
| R6. Test scenes in `src/content/test-routes/` must not become routes the shipped game can load or the route check rejects | Low | the folder is imported lazily by the visual test mode only; `checkRoutesFolder` is called on it by its own test | Tech Lead |
| R7. Spec §8 rows still open: limits of density, break size and block count (Tech Lead); ground of an avenue, rows and young green field (Product owner); six reference scenes as route files (Product owner); camera seat for one or three lanes (Product owner); horizon tint length and the limit of picture movement (Tech Lead); how a far field is cut by the ground line (Tech Lead); prepared texture and tint per crop (Product owner); block depth and the forest strip (Tech Lead); phone frame-time target (Product owner); surface file required for every route (Product owner); update of `docs/scene-rules.md` (Product owner); route version against solid objects (Product owner) | Medium | each has a default in the spec, taken here as the design value; the design depends on none of them except R1 and the block depth and layers (Tech Lead), which fix the exact surface-file fields in the first task | Product owner, Tech Lead |
| R8. `type: AUTO` may fall back to Canvas on a device without WebGL, where Mesh2D draws nothing, so the backdrop would be missing silently (architecture map: phone-ready from day one) | Medium | the first task decides: set `type: WEBGL` in `src/main.ts`, or show the route-cannot-be-loaded message when WebGL is absent | Tech Lead |

**Accepted debt (acceptable in v1, plan to fix later):**
- No side terrain: hills the road does not make are painted on the horizon only (spec §3).
- One sky-and-hills picture for the first release; no time of day or weather.
- The far field is a tinted texture, not plants; if the tint cannot give each crop its colour, the art pipeline gets a request (spec §8).

## 12. Glossary

| Term | Meaning |
|---|---|
| Backdrop | the scene without any single object, drawn from the route skeleton and the surface file (CONTEXT) |
| Surface file | the hand-written file beside a route skeleton with the same name: seed, densities, hand marks, ground blocks (CONTEXT) |
| Ground block | a piece of ground beside the road on one side with a distance range and a crop or ground kind (CONTEXT) |
| Ground line | for a distance, the highest screen line the nearer ground already covers; farther and lower is hidden behind a crest (CONTEXT) |
| Easing | how a stretch's bend and height join the next stretch smoothly while each stretch still ends where the route says (CONTEXT) |
| Far colour | the plain average colour a texture shows beyond the texture distance (CONTEXT) |
| Damage level | good, average or terrible; decides patches, edge breaks, markings, holes and humps (CONTEXT) |
| Slice | a thin piece of a 2 m road segment, drawn near the car so textures line up between segments; not in CONTEXT, from `docs/texture-guide.md` §3 (flag for `glossary`) |
| Road profile | the samples every 2 m of heading, lateral position and height that `core` builds from the stretches; not in CONTEXT (flag for `glossary`) |
| Mark | a patch, an edge break or a marking dash on the road surface; has no picture of its own and is not an object (CONTEXT: Object) |
