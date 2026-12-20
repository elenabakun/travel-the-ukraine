---
status: living
updated_at: "2026-12-19"
---

# Roadmap — travel (Travel the Ukraine)

> **A decomposition, not a promise.** The overall idea broken into incremental steps: what each
> step is, where it comes from, how big it is — or that nobody has looked at it yet — and in which
> order, and parallel lanes, we walk them. **No dates** (except shipped history), **no scores** —
> order is the prioritization. The *solution* for any step lives in its `docs/features/<slug>/`
> spec, not here.

## Destination

At elenabakun.github.io/travel-the-ukraine a player on a desktop or phone drives one route from the dashboard of a painted car through hand-painted Ukrainian scenery and traffic, dodging potholes and humps while the car's sound and condition show the damage, reaching the finish or wrecking the car, with start, pause and result on the car's on-board computer, and a new route can be added as a data file alone.

## Steps

| # | Step | Source | Size | Status |
|---|---|---|:---:|---|
| 1 | **Project skeleton**: the scaffolded project builds, tests and lints, and an empty game deploys to the public Pages link | `docs/architecture-map.md` §Stack; `docs/features/_scaffold/tasks.json` | XS | shipped |
| 11 | **Route data**: one route is two files that share a name, a hand-written skeleton (identity, names, stretches, damage-level zones, landscape zones, single objects, seed) and a derived detail listing every hazard and object; the format is checked on load and in CI, the route version is a fingerprint, and the first invented route of 3–5 km is delivered | `docs/idea-brief.md` §5, §7; `docs/scene-rules.md` Parts 1–3; spec: [`docs/features/route-schema-draft/`](features/route-schema-draft/spec.md) | M | spec'd |
| 2 | **Drive the road**: the pseudo-3D road is built from one route data file (curves, hills, road surface textures) and the player can drive the whole route with basic keyboard steering | `docs/idea-brief.md` §7. Recommendation; `docs/scene-rules.md` Part 1 — Road shape, Part 2 — Textures | S | idea |
| 3 | **Potholes and the outcome**: holes and humps placed by the route file, a hit reduces car condition (%) by type, size and speed, 0% is game over, reaching the finish wins, with a bare result screen | `docs/idea-brief.md` §2. Problem; `docs/game-design.md` §1 | S | idea |
| 4 | **Roadside scenery in naive art**: the prepared paintings appear as roadside objects and background, placed by the route file under the scene rules, and the six reference scenes look no worse than the sketches | `docs/idea-brief.md` §1. Raw idea; `docs/scene-rules.md` 3.2 Beside the road … 3.6; `docs/visual-acceptance.md` §1 | M | idea |
| 5 | **Same-direction traffic**: vehicles going our way, some faster (they overtake us) and some slower (we overtake them), swerve around potholes, sometimes stop at the roadside or suddenly before a big hump, and collisions damage the car by the speed difference | `docs/game-design.md` §1. Objects; `docs/scene-rules.md` 3.1 On the road | S | idea |
| 6 | **Driving screen: dashboard indicators and controls**: the approved interior over the road (instrument screen, centre screen with time, best and route map, turning wheel, windscreen crack), keyboard hint on desktop, touch pads and pedals on the phone, uk/en strings | `docs/interior-ui.md` §1. Requirements; spec: [`docs/features/control-panel/`](features/control-panel/spec.md) | M | shipped |
| 12 | **Navigator map**: the compact and the large navigator and the start screen's route card draw a simplified top-down map from the route skeleton (left and right bends only), coloured by damage-level zone, with the warning before a terrible stretch, villages, field patches and the «Попереду» list; spec: [`docs/features/navigator/`](features/navigator/spec.md) | `docs/onboard-computer.md` §6.1–§6.5; `docs/interior-ui.md` §5.3 | XS | spec'd |
| 9 | **Sound**: the engine by speed, gas and damage stage, start, holes and humps, flying over, collisions, gravel, braking, traffic and horn, the village dog, menu sounds; engine and effects buses with a limiter | `docs/sound-design.md` §1. General | S | idea |
| 8 | **On-board computer: start, pause, settings, navigator and result**: the centre screen expands into a window for the start screen, pause and settings (volumes, steering sensitivity, reduce motion, language, saved), the large navigator and the result; the compact navigator gains road quality, the broken-road warning and the best-run ring; room reserved for music | `docs/onboard-computer.md` §1. Requirements | M | idea |
| 7 | **Playable on a phone at the link**: the full route played on a real phone from the public link, with touch controls and performance tuned | `docs/idea-brief.md` §7. Recommendation | S | idea |
| 10 | **Welcome screen**: the start screen of the on-board computer, open at game load: title, greeting, route card, goal, controls, the large start button, language switch, sound button and settings button; the start button collapses the window and begins the run. A slice of step 8, specified on its own | `docs/onboard-computer.md` §5. Start screen; spec: [`docs/features/welcome-screen/`](features/welcome-screen/spec.md) | S | building |
| 13 | **Object**: what every picture object is (hole, hump, roadside object, vehicle): a picture and size in metres, a place on the route from which the map and the scene are drawn, static or dynamic, solid or not, a damage rating 0–100, and an outline made from the opaque pixels, told apart from the picture's rectangle, so a hit is decided on the solid part within the car's height; the groups (hazards, scenery, vehicles) follow in their own specs | `docs/game-design.md` §1 Objects; `docs/scene-rules.md` Part 3; spec: [`docs/features/object/`](features/object/spec.md) | M | spec'd |
| 14 | **Route schema**: the shape of a route in one hand-written file with no objects: the road as stretches with left and right bends of different sharpness, straights and climbs and drops, damage-level zones, landscape zones on each side, and the start, finish and intermediate settlements whose zones are the village zones; checked on load and in CI, the route version is a fingerprint of the driven road, and the first invented route of 3–5 km is delivered. The first of the two features that replace the draft of step 11; the layout of objects along this road follows in its own spec | `docs/features/route-schema-draft/spec.md` (first level); `docs/scene-rules.md` Part 1; spec: [`docs/features/route-schema/`](features/route-schema/spec.md) | S | shipped |
| 15 | **Scene backdrop**: the scene without any single object drawn from the route skeleton and a surface file of the same name: the road with smooth joins between stretches, asphalt patches, markings and ragged edges by damage level, the sand shoulder, the ground by landscape zone and field block (a far field is ground in its crop's colour), the ground line for the objects, and one sky-and-hills picture that moves with bends and climbs. The first of the two features that replace the drawing half of steps 2 and 4; the objects follow in `scene-objects` | `docs/scene-rules.md` Part 1, Part 2; `docs/visual-acceptance.md` V1–V5, V8, V15, V16; spec: [`docs/features/scene-backdrop/`](features/scene-backdrop/spec.md) | M | spec'd |

## Not yet specified

| Area | What we'd have to learn | Blocks | How it gets sharpened |
|---|---|:---:|---|
| — | None identified | — | — |

## Out of scope

- **Google Play / App Store release** — postponed to a later round (`docs/idea-brief.md` §5).
- **More than one route in this round** — owner decision. Adding the next route must stay data-only (`docs/idea-brief.md` §5).
- **Real road geometry from map data and real landmarks** — later improvement (`docs/idea-brief.md` §5).
- **Oncoming traffic** — drawn (vehicle fronts) and implemented in a later round; this round has same-direction traffic only (`docs/game-design.md` §1).
- **Endless mode with a score** — owner chose A→B (`docs/idea-brief.md` §5).
- **Music player (car radio)** — only its place is reserved this round (`docs/onboard-computer.md` §8); how it works is decided later.
- **More than one route to choose on the start screen** — the start screen shows one route card (`docs/onboard-computer.md` §5).

## Open decisions

| # | Question | Type | Owner | Blocks |
|---|---|:---:|:---:|:---:|
| D1 | Which real road is route 1: names of A and B, and its scenery character? | grilling | human | 2 |
| D3 | Is the frame rate acceptable on a low-end phone with the downscaled art? | prototype | human | 7 |
| D5 | Which web font with Cyrillic and a licence that allows bundling (`docs/interior-ui.md` U1)? | research | agent | 6 |
| D6 | Add the screen colour `#24323a` to the palette's UI group (`docs/interior-ui.md` U6, `docs/palette/README.md` P2)? | task | human | 6 |
| D7 | Are the road quality thresholds and the 500 m warning right in play (`docs/onboard-computer.md` O1)? | prototype | human | 8 |
| D8 | Export the on-board computer sprites (`docs/onboard-computer.md` §11) to `travel-art-prepared/sprites/onboard/` | task | agent | 8 |

## Decisions so far

- Goal is a playable web game in one weekend, with stores postponed → [`docs/idea-brief.md`](idea-brief.md) §5, §7
- One A→B route, routes are data (the damage model later replaced lives with car condition, see below) → [`docs/idea-brief.md`](idea-brief.md) §5
- Phaser 4 as the game framework → [`docs/adr/0001-use-phaser-4-as-game-framework.md`](adr/0001-use-phaser-4-as-game-framework.md)
- TypeScript 6.0 + Vite + Vitest, Node ≥ 22.12 → [`docs/adr/0002-use-typescript-vite-vitest.md`](adr/0002-use-typescript-vite-vitest.md)
- Framework-free `core`, Phaser shell, routes as data → [`docs/adr/0003-separate-framework-free-core-from-phaser-shell.md`](adr/0003-separate-framework-free-core-from-phaser-shell.md)
- Public repo, GitHub Actions, GitHub Pages; art originals kept out of the repo → [`docs/architecture-map.md`](architecture-map.md) §Stack, §Conventions
- Other vehicles are a separate step from scenery: realistic traffic, **same direction only this round** (faster and slower than the player; oncoming later), and collisions damage by closing speed and depth → [`docs/game-design.md`](game-design.md) §1
- All menus (start, pause and settings, navigator, result) are the on-board computer: the centre screen expanded into a window; expanded = paused → [`docs/onboard-computer.md`](onboard-computer.md) §1
- Hits cost car condition in %, depending on hazard type, size and speed (small potholes can be flown over at very high speed, humps hurt more the faster you go) → [`docs/game-design.md`](game-design.md) §1
- Controls: WASD/arrows; phone landscape with left-thumb steer zones and right-thumb gas/brake; tilt later → [`docs/game-design.md`](game-design.md) §3
- Driving screen approved: naive (not retro) interior, windscreen and dashboard only, symbols on the phone pedals, key hint on desktop → [`docs/interior-ui.md`](interior-ui.md)
- Visual bar: the six approved driver's-view sketches, the two interior screens and the on-board computer screens; every step that changes the picture (2–8) is checked against them and must look no worse → [`docs/visual-acceptance.md`](visual-acceptance.md)
- Sound: CC0 or generated sounds only, no ambience except the village dog, engine sound grows worse in stages with damage → [`docs/sound-design.md`](sound-design.md)
- Prepared art, sounds and reference images live in the private repo `elenabakun/travel-art-prepared`; only downscaled assets go into the public repo → [`docs/architecture-map.md`](architecture-map.md) §Conventions
- The default branch stays `master`; CI deploys GitHub Pages from it → [`.github/workflows/ci.yml`](../.github/workflows/ci.yml)
- Steps are walked strictly one after another → this roadmap, §Execution path (owner, roadmap review)

## Dependency graph

```mermaid
flowchart LR
  s1["1 · Skeleton"] -->|project must build and deploy| s2["2 · Drive the road"]
  s2 -->|potholes sit on road segments| s3["3 · Potholes and outcome"]
  s2 -->|sprites are placed along the road| s4["4 · Scenery"]
  s2 -->|vehicles move along the road| s5["5 · Same-direction traffic"]
  s3 -->|indicators show condition and outcome| s6["6 · Driving screen"]
  s3 -->|result screen shows the outcome| s8["8 · On-board computer"]
  s6 -->|the window grows from the centre screen| s8
  s3 -->|hits make the sounds| s9["9 · Sound"]
  s4 -->|houses and plants for dog and rustle| s9
  s5 -->|traffic pass-by and horn| s9
  s9 -->|volume settings act on the buses| s8
  s6 -->|phone play needs touch controls| s7["7 · Playable on a phone"]
  s3 -->|full game loop to playtest| s7
  s4 -->|performance must include the art| s7
  s8 -->|a phone run needs start and pause| s7
```

## Execution path

| Wave | Steps | Zone per step (why parallel-safe) | Unlocks |
|:---:|---|---|---|
| 1 | 1 | repo root (new): `package.json`, `src/`, `.github/`, `scripts/` | 2 |
| 2 | 2 | `src/core/` (new), `src/content/routes/` (new), `src/game/` (new) | 3, 4, 5 |
| 3 | 3 | `src/core/` (new), `src/game/scenes/` (new) | 6, 7, 8 |
| 4 | 4 | `src/content/` (new), `public/assets/` (new), `src/game/` (new) — on its own after 3 by owner choice (strictly sequential), though the graph would allow it in parallel with 3 | 7 |
| 5 | 5 | `src/core/` (new) traffic simulation, `src/game/` (new) vehicle sprites — sequential by owner choice | 6 |
| 6 | 6 | `src/game/` (new) interior and input, `src/content/i18n/` (new) — after 5 by owner choice | 9 |
| 7 | 9 | `src/game/audio/` (new), `src/core/` (new) sound events and rules, `public/assets/sounds/` (new) | 8 |
| 8 | 8 | `src/game/onboard/`, `src/game/ui/`, `src/game/storage/` (new); `src/core/` (new) road quality, best run | 7 |
| 9 | 7 | phone tuning across `src/game/` | — |

Step 7 (phone) comes last: it waits for the driving screen (6), the sound (9) and the on-board computer (8).

## Shipped

| Step | Shipped | Link |
|---|---|---|
| 1 · Project skeleton | 2026-12-19 | https://elenabakun.github.io/travel-the-ukraine/ (commit 62f1351) |
| 6 · Driving screen: dashboard indicators and controls | 2026-12-20 | [changelog](features/control-panel/changelog.md); PR link follows |
| 14 · Route schema | 2026-12-20 | [changelog](features/route-schema/changelog.md); PR link follows |
