# Features

One line per feature: the slug (the folder in `docs/features/`), what it is, its state. There are no numbers and no order here; features are named by slug everywhere else. Open questions that cross features are in [`open-questions.md`](open-questions.md).

States: **shipped** (merged, changelog written; the date is the day it shipped) · **designed** (spec and SAD) · **specified** (spec only) · **idea** (named, no folder yet).

| Feature | What | State |
|---|---|---|
| `_scaffold` | the project skeleton: builds, tests, lints, deploys an empty game | shipped 2026-12-19 |
| `control-panel` | the car interior over a dark background; every control drives the car and sounds | shipped 2026-12-20 |
| `welcome-screen` | the start screen of the on-board computer, also the pause window | shipped 2026-12-19 |
| `route-schema` | a route as one hand-written, checked file with no objects; the first route | shipped 2026-12-20 |
| `navigator` | the compact and the large route map | shipped 2026-12-29 |
| `scene-backdrop` | the road scene without objects: the road, the ground, the sky | designed |
| `object` | what an object is; the parent of the three kinds below | specified |
| `hazards` | the holes and humps in the road: their damage facts and scale | specified |
| `off-road` | objects beside the road | idea |
| `vehicle` | other vehicles on the road; built last | idea |
| `scene-objects` | drawing the objects, and placing them along the route in the route file (the remainder of `route-schema-draft`) | idea |
| `collision` | what exactly happens on a collision | idea |
| `race-finishing` | reaching the end of the route | idea |
| `failure` | the car is wrecked | idea |
| `route-switch` | choosing among routes | idea |
| `radio` | the music player of the on-board computer (`docs/onboard-computer.md` §8) | idea |
| `route-schema-draft` | superseded by `route-schema` and `scene-objects`; kept as the source for them | superseded |

Settings, the playable phone build and the rest of sound are not features of their own: they belong to the features above.
