---
status: living
updated_at: "2026-12-20"
---

# Roadmap — travel

> **A decomposition, not a promise.** The features of `docs/features.md` in the order and the parallel lanes in which we walk them. A step is a feature, named by its slug; there are no step numbers. **No dates** except shipped history, **no scores**. The *solution* for any step lives in its `docs/features/<slug>/` spec, not here. This file never adds, renames or drops a feature: `docs/features.md` is the list. Open questions that cross features are in [`open-questions.md`](open-questions.md).

## Destination

A player opens a link on a desktop or a phone, drives one Ukrainian route from A to B over damaged road, dodges holes and traffic, and ends the run by reaching the finish or by wrecking the car.

## Steps

| Step | Source | Size | Status |
|---|---|:---:|---|
| `navigator` | [`docs/features/navigator/spec.md`](features/navigator/spec.md); `docs/onboard-computer.md` §6 | XS | building |
| `scene-backdrop` | [`docs/features/scene-backdrop/spec.md`](features/scene-backdrop/spec.md); `docs/scene-rules.md` Parts 1–2 | M | spec'd |
| `object` | [`docs/features/object/spec.md`](features/object/spec.md); `docs/game-design.md` §1 | M | spec'd |
| `scene-objects` → see [Not yet specified](#not-yet-specified) | [`docs/features/route-schema-draft/spec.md`](features/route-schema-draft/spec.md); [`docs/features/scene-backdrop/sad.md`](features/scene-backdrop/sad.md) | fog | idea |
| `hazards` → see [Not yet specified](#not-yet-specified) | `docs/idea-brief.md` §2; `docs/game-design.md` §1; `docs/scene-rules.md` Part 3 | fog | idea |
| `off-road` → see [Not yet specified](#not-yet-specified) | `docs/game-design.md` §1; `docs/scene-rules.md` Part 3 | fog | idea |
| `vehicle` → see [Not yet specified](#not-yet-specified) | `docs/game-design.md` §1; [`docs/features/object/spec.md`](features/object/spec.md) | fog | idea |
| `collision` → see [Not yet specified](#not-yet-specified) | `docs/game-design.md` §1 | fog | idea |
| `failure` → see [Not yet specified](#not-yet-specified) | `docs/onboard-computer.md` §9; `docs/game-design.md` §1 | fog | idea |
| `race-finishing` → see [Not yet specified](#not-yet-specified) | `docs/onboard-computer.md` §9; `docs/idea-brief.md` §2 | fog | idea |
| `route-switch` → see [Not yet specified](#not-yet-specified) | `docs/onboard-computer.md` §5; `docs/idea-brief.md` §5 | fog | idea |
| `radio` → see [Not yet specified](#not-yet-specified) | `docs/onboard-computer.md` §8; `docs/game-design.md` §6 | fog | idea |

## Not yet specified

| Area | What we'd have to learn | Blocks | How it gets sharpened |
|---|---|:---:|---|
| `scene-objects` | how objects are drawn on the ground blocks, and how they are written into the route file (the rest of `route-schema-draft`) | `hazards`, `off-road`, `vehicle` may wait for it (not decided) | a spec after `scene-backdrop` and `object` |
| `hazards` | which holes and humps exist and what each costs the car | — | a spec after `object` |
| `off-road` | which roadside objects are solid and what leaving the road does to the car; covers both plants (which may rarely be on the road) and buildings (`object` spec §3) | — | a spec after `object` |
| `vehicle` | how vehicles move, and what is special about their collisions; built last | — | a spec after `object` |
| `collision` | what exactly happens on a hit (damage, stopping, where the car stands afterwards) | `failure` | a spec after `object` |
| `failure` | when and how a run ends with a wrecked car | — | a spec after `collision` |
| `race-finishing` | how and when a run ends at the finish line | — | a spec; it needs the route length only |
| `route-switch` | how the player chooses among routes (`docs/onboard-computer.md` §5: «outside this spec»); the brief had one route in the first round | — | a spec once a second route exists |
| `radio` | the music player of the on-board computer; the music bus and the places for it exist | — | a spec |

## Out of scope

- **Publishing to Google Play / App Store in this round** — postponed, not dropped (`docs/idea-brief.md` §5).
- **Real road geometry from map data and real landmarks** — a later improvement (`docs/idea-brief.md` §5).
- **Endless mode with a score** — the owner chose A→B (`docs/idea-brief.md` §5).

## Open decisions

The open questions are in [`open-questions.md`](open-questions.md): D1 and D3 are shared by the road and the phone checks, D5 to D8 belong to `control-panel` and the on-board computer's window. None of them blocks a step in the waves below.

## Decisions so far

- The feature list is fixed by the owner; features are named by slug, never by number → [`docs/features.md`](features.md)
- `vehicle` is built last (owner) → [`docs/features.md`](features.md)
- `route-switch` stays a feature although the brief kept one route in the first round → [`docs/features.md`](features.md)
- A route is one hand-written, checked data file → [`docs/features/route-schema/adr/0003-write-routes-as-strict-json-and-check-every-file-in-one-test.md`](features/route-schema/adr/0003-write-routes-as-strict-json-and-check-every-file-in-one-test.md)
- Settings, the playable phone build and the rest of sound are parts of the features above, not steps of their own → [`docs/features.md`](features.md)

## Dependency graph

```mermaid
flowchart LR
  object["object"] -->|hazards add only what is special to holes and humps (object spec §1)| hazards["hazards"]
  object -->|off-road adds only what is special to roadside objects (object spec §1)| off_road["off-road"]
  object -->|vehicle adds only what moves (object spec §1)| vehicle["vehicle"]
  object -->|a hit is registered by the object and passed on; collision decides the rest (object spec §3)| collision["collision"]
  object -->|the place of an object is where the scene and the map draw it (object spec §1)| scene_objects["scene-objects"]
  scene_backdrop["scene-backdrop"] -->|reads the road height, the ground line and the ground blocks (scene-backdrop SAD §3)| scene_objects
  collision -->|a wreck is the hit that takes the condition to 0% (onboard-computer §9)| failure["failure"]
```

No edge was found for `navigator`, `race-finishing`, `route-switch` and `radio`; they are independent of the other steps. `hazards`, `off-road` and `vehicle` have no edge to `scene-objects`: the owner marked it unknown.

## Execution path

| Wave | Steps | Zone per step (why parallel-safe) | Unlocks |
|:---:|---|---|---|
| 1 | `navigator` | `src/game/map/` (new), `src/core/drive.ts` | — |
| 2 | `scene-backdrop` ∥ `object` | `scene-backdrop`: `src/core/scene/`, `src/core/surface/`, `src/game/scene/`, `src/content/surfaces/` (all new) · `object`: `src/core/object/` (new) (disjoint) | `scene-objects`, `hazards`, `off-road`, `vehicle`, `collision` |

A `fog` step never enters a wave. After a spec clears the fog, a step joins the wave its edges allow. Next in the order of the graph: `scene-objects`, `hazards`, `off-road` and `collision`, then `failure`; `vehicle` last by the owner's decision. `race-finishing`, `route-switch` and `radio` have no edge and can be sharpened at any time.

## Shipped

| Step | Shipped | Link |
|---|---|---|
| `_scaffold` | 2026-12-19 | commit 62f1351 |
| `welcome-screen` | 2026-12-19 | [changelog](features/welcome-screen/changelog.md) |
| `control-panel` | 2026-12-20 | [changelog](features/control-panel/changelog.md) |
| `route-schema` | 2026-12-20 | [changelog](features/route-schema/changelog.md) |
