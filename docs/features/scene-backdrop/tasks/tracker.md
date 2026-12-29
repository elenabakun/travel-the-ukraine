# Tracker — scene-backdrop

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task).
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | [Measure Mesh2D: tile repeat, haze, per-mesh tint, frame cost and the no-WebGL case](./mesh2d-spike.md) | ui | Tech Lead | M | — | todo | — |
| T2 | [Add the surface types, the one list of crops, ground kinds and mark kinds, and the ground look of each](./surface-types-and-ground-look.md) | domain | Tech Lead | S | T1 | todo | — |
| T3 | [Add the scene constants, the density defaults, the haze function and the slice plan](./scene-constants-haze-slices.md) | domain | Tech Lead | S | T1 | todo | — |
| T4 | [Parse a surface file: seed, densities and hand-written marks, rejecting every bad value by name](./parse-surface.md) | domain | Tech Lead | M | T2, T3 | todo | — |
| T5 | [Check ground block coverage by depth layer and add the block lookups](./ground-blocks.md) | domain | Tech Lead | M | T4 | todo | — |
| T6 | [Check both content folders as pairs and write the first route's surface file](./check-surfaces-folder.md) | infra | Tech Lead | M | T5 | todo | — |
| T7 | [Build the eased road profile from the route stretches](./road-profile.md) | domain | Tech Lead | M | T3 | todo | — |
| T8 | [Project the frame near to far and give the road height and the ground line](./road-frame-ground-line.md) | domain | Tech Lead | M | T7 | todo | — |
| T9 | [Build patches, edge breaks and markings from the seed, one stream per kind, side and segment](./build-marks.md) | domain | Tech Lead | M | T4 | todo | — |
| T10 | [Compute the picture shift from the road ahead and the far tint of each half](./horizon-model.md) | domain | Tech Lead | S | T7, T2 | todo | — |
| T11 | [Lay out the ground, shoulder and asphalt quads per texture and layer as a Phaser-free model](./mesh-layout-ground-road.md) | ui | Tech Lead | M | T5, T8 | todo | — |
| T12 | [Add patch, edge break and marking quads to the mesh layout](./mesh-layout-marks.md) | ui | Tech Lead | M | T9, T11 | todo | — |
| T13 | [Draw the mesh layout with Phaser in BackdropView](./backdrop-view.md) | ui | Tech Lead | M | T12 | todo | — |
| T14 | [Draw the sky and hills picture with its shift and far tint](./horizon-view.md) | ui | Tech Lead | S | T10, T13 | todo | — |
| T15 | [Load the surface file with the route and draw the backdrop in the race scene](./wire-backdrop-into-game.md) | wiring | Tech Lead | M | T6, T14 | todo | — |
| T16 | [Write the six reference scenes' roads as test route and surface files](./reference-test-routes.md) | tests | Tech Lead | M | T6 | todo | — |
| T17 | [Add the scene test mode, the six shots with timing and the side-by-side sheet](./visual-test-mode-and-review.md) | tests | Tech Lead | M | T15, T16 | todo | — |

**Total:** 17 tasks, ~15 person-days (S = half a day, M = a day; a rough figure).
