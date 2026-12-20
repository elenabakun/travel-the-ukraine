# Open questions

Questions that block or shape a feature and are not yet answered. They moved here from the *Open decisions* table of `docs/roadmap.md`, which no longer holds them. The ids stay the same, so older references to «D3» keep their meaning. The gaps (D2, D4) were already absent in the roadmap.

A feature's own open questions stay in its `spec.md` §8. This file holds only the questions that belong to no single feature or that several features share.

| # | Question | Type | Owner | Blocks |
|---|---|:---:|:---:|---|
| D1 | Which real road is route 1: names of A and B, and its scenery character? | grilling | human | the road scene; `route-schema` (the invented first route stays until this is answered) |
| D3 | Is the frame rate acceptable on a low-end phone with the downscaled art? | prototype | human | the playable phone build; `control-panel`, `navigator`, `scene-backdrop` quote it for their frame-rate checks |
| D5 | Which web font with Cyrillic and a licence that allows bundling (`docs/interior-ui.md` U1)? | research | agent | `control-panel` |
| D6 | Add the screen colour `#24323a` to the palette's UI group (`docs/interior-ui.md` U6, `docs/palette/README.md` P2)? | task | human | `control-panel` |
| D7 | Are the road quality thresholds and the 500 m warning right in play (`docs/onboard-computer.md` O1)? | prototype | human | the on-board computer's window |
| D8 | Export the on-board computer sprites (`docs/onboard-computer.md` §11) to `travel-art-prepared/sprites/onboard/` | task | agent | the on-board computer's window; `welcome-screen` |

Status of each question is not recorded here: the roadmap did not record it either. When one is answered, delete its row and write the answer where it applies (the spec, `docs/interior-ui.md`, the palette).
