# Epic — scene-backdrop

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Data model:** none (no database) · **API:** none (client-side only) · **ADRs:** [adr/](../adr/)

## Goal

Draw the road of the route with its bends, hills, worn asphalt, patches, markings, ragged edges and shoulder, the ground beside it by zone and crop, and the horizon, from the route's two files alone (spec §2). A second route needs only new files.

## Scope

- **In:** `src/core/scene/`, `src/core/surface/`, `src/game/scene/`, `src/content/surfaces/` and the test scenes, the Boot and Race wiring, the scene test mode and shots.
- **Out:** every single object (holes, humps, plants, houses, signs, vehicles), driving, changes to the route's shape, land relief beside the road, more sky pictures, new art (spec §3).

## Task map

```mermaid
flowchart LR
    T1["T1 ui"]
    T2["T2 domain"]
    T3["T3 domain"]
    T4["T4 domain"]
    T5["T5 domain"]
    T6["T6 infra"]
    T7["T7 domain"]
    T8["T8 domain"]
    T9["T9 domain"]
    T10["T10 domain"]
    T11["T11 ui"]
    T12["T12 ui"]
    T13["T13 ui"]
    T14["T14 ui"]
    T15["T15 wiring"]
    T16["T16 tests"]
    T17["T17 tests"]
    T1 --> T2
    T1 --> T3
    T2 --> T4
    T3 --> T4
    T4 --> T5
    T5 --> T6
    T3 --> T7
    T7 --> T8
    T4 --> T9
    T7 --> T10
    T2 --> T10
    T5 --> T11
    T8 --> T11
    T9 --> T12
    T11 --> T12
    T12 --> T13
    T10 --> T14
    T13 --> T14
    T6 --> T15
    T14 --> T15
    T6 --> T16
    T15 --> T17
    T16 --> T17
```

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Measure Mesh2D: tile repeat, haze, per-mesh tint, frame cost and the no-WebGL case](./mesh2d-spike.md) | ui | — | `spike-mesh2d.md` gives a measured yes or no for repeat, haze method, crop colour and desktop frame time, and the WebGL decision |
| T2 | [Add the surface types, the one list of crops, ground kinds and mark kinds, and the ground look of each](./surface-types-and-ground-look.md) | domain | T1 | `ground-look.test.ts` passes for every landscape kind and crop |
| T3 | [Add the scene constants, the density defaults, the haze function and the slice plan](./scene-constants-haze-slices.md) | domain | T1 | Every default value of spec §6 has a unit test |
| T4 | [Parse a surface file: seed, densities and hand-written marks, rejecting every bad value by name](./parse-surface.md) | domain | T2, T3 | One test per mistake of AC-13 and AC-14 shows the file and the field in the message |
| T5 | [Check ground block coverage by depth layer and add the block lookups](./ground-blocks.md) | domain | T4 | One test each for gap, overlap, order and reach, naming side and blocks |
| T6 | [Check both content folders as pairs and write the first route's surface file](./check-surfaces-folder.md) | infra | T5 | `npm test` fails when a committed surface file is invalid or unpaired |
| T7 | [Build the eased road profile from the route stretches](./road-profile.md) | domain | T3 | Stretch totals equal the route's sums in a unit test, short stretches included |
| T8 | [Project the frame near to far and give the road height and the ground line](./road-frame-ground-line.md) | domain | T7 | Tests show height and ground line for a place behind and before the same crest |
| T9 | [Build patches, edge breaks and markings from the seed, one stream per kind, side and segment](./build-marks.md) | domain | T4 | Comparing two loads gives 0 differences |
| T10 | [Compute the picture shift from the road ahead and the far tint of each half](./horizon-model.md) | domain | T7, T2 | Tint difference between samples 1 m apart is bounded across every border |
| T11 | [Lay out the ground, shoulder and asphalt quads per texture and layer as a Phaser-free model](./mesh-layout-ground-road.md) | ui | T5, T8 | Model tests pass for textures, borders and far colours |
| T12 | [Add patch, edge break and marking quads to the mesh layout](./mesh-layout-marks.md) | ui | T9, T11 | `mark-quads.test.ts` passes |
| T13 | [Draw the mesh layout with Phaser in BackdropView](./backdrop-view.md) | ui | T12 | Textured road and ground appear with no console error on both layouts |
| T14 | [Draw the sky and hills picture with its shift and far tint](./horizon-view.md) | ui | T10, T13 | Screenshots at a bend, a climb, a drop and the finish show no edge or band |
| T15 | [Load the surface file with the route and draw the backdrop in the race scene](./wire-backdrop-into-game.md) | wiring | T6, T14 | `route-load.test.ts` covers the bad-surface case |
| T16 | [Write the six reference scenes' roads as test route and surface files](./reference-test-routes.md) | tests | T6 | The six pairs pass the checks |
| T17 | [Add the scene test mode, the six shots with timing and the side-by-side sheet](./visual-test-mode-and-review.md) | tests | T15, T16 | `npm run shots` writes the six scene shots and prints their timing |

## Risks / Hard rules

- **T1 gates everything:** SAD §1 asks for the Mesh2D measurement before any other scene code. `Mesh2D` in Phaser 4.3.0 tints a whole mesh only, so ADR-0001's «haze is a tint» per slice does not work as written; T1 chooses the replacement or raises a new ADR.
- **Dependency rule (repo ADR-0003):** `core` and `src/game/**/model/` never import `phaser`.
- **Update/render split:** the backdrop reads the position and changes no game state.
- **Determinism:** no `Math.random` and no clock in `src/core/scene/` or `src/core/surface/`.
- **Branch:** T15 and T17 build on `DriveState.distance` and the route load from the navigator work (`feature/navigator`, not yet on `master`).
- **Open questions:** the defaults of spec §8 are used as design values (SAD §11 R7).
