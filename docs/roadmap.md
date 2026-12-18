---
status: living
updated_at: "2026-12-18"
---

# Roadmap — travel (Travel the Ukraine)

> **A decomposition, not a promise.** The overall idea broken into incremental steps: what each
> step is, where it comes from, how big it is — or that nobody has looked at it yet — and in which
> order, and parallel lanes, we walk them. **No dates** (except shipped history), **no scores** —
> order is the prioritization. The *solution* for any step lives in its `docs/features/<slug>/`
> spec, not here.

## Destination

At elenabakun.github.io/travel-the-ukraine a player on a desktop or phone drives one route through hand-painted Ukrainian scenery and traffic, dodging potholes, winning at the finish or losing after too many hits, and a new route can be added as a data file alone.

## Steps

| # | Step | Source | Size | Status |
|---|---|---|:---:|---|
| 1 | **Project skeleton**: the scaffolded project builds, tests and lints, and an empty game deploys to the public Pages link | `docs/architecture-map.md` §Stack; `docs/features/_scaffold/tasks.json` | XS | idea |
| 2 | **Drive the road**: the pseudo-3D road is built from one route data file (curves, hills) and the player can drive the whole route with basic keyboard steering | `docs/idea-brief.md` §7. Recommendation | S | idea |
| 3 | **Potholes and the outcome**: potholes placed by the route file, a hit reduces car condition (%), 0% is game over, reaching the finish wins, with a bare result screen | `docs/idea-brief.md` §2. Problem | S | idea |
| 4 | **Roadside scenery in naive art**: the owner's downscaled paintings appear as roadside objects and background, placed by the route file | `docs/idea-brief.md` §1. Raw idea | S | idea |
| 5 | **Two-way traffic**: vehicles in both directions swerve around potholes, sometimes stop at the roadside or suddenly before a big hump, and collisions damage the car | `docs/game-design.md` §1. Objects | S | idea |
| 6 | **Screen design and indicators** (touch/keyboard controls decided, see `docs/game-design.md` §3) → see [Not yet specified](#not-yet-specified) | `docs/idea-brief.md` §7. Recommendation | fog | idea |
| 7 | **Playable on a phone at the link**: the full route played on a real phone from the public link, with touch controls and performance tuned | `docs/idea-brief.md` §7. Recommendation | S | idea |

## Not yet specified

| Area | What we'd have to learn | Blocks | How it gets sharpened |
|---|---|:---:|---|
| Screen design and indicators | What the screens look like (menu, HUD, result) in the naive style, and which indicators the player needs (car condition, distance to finish, speed?) and how they're drawn | 6, 7 | A conversation with the owner plus paper or quick in-game sketches. Touch schemes need trying on a real phone |

## Out of scope

- **Google Play / App Store release** — postponed to a later round (`docs/idea-brief.md` §5).
- **More than one route in this round** — owner decision. Adding the next route must stay data-only (`docs/idea-brief.md` §5).
- **Real road geometry from map data and real landmarks** — later improvement (`docs/idea-brief.md` §5).
- **Endless mode with a score** — owner chose A→B (`docs/idea-brief.md` §5).
- **Sound and music** — not in the brief, and the owner didn't add it in the roadmap review.

## Open decisions

| # | Question | Type | Owner | Blocks |
|---|---|:---:|:---:|:---:|
| D1 | Which real road is route 1: names of A and B, and its scenery character? | grilling | human | 2 |
| D3 | Is the frame rate acceptable on a low-end phone with the downscaled art? | prototype | human | 7 |
| D4 | Keep the default branch `master` or rename it to `main` (the CI deploy branch)? | task | human | 1 |

## Decisions so far

- Goal is a playable web game in one weekend, with stores postponed → [`docs/idea-brief.md`](idea-brief.md) §5, §7
- One A→B route, routes are data (the damage model later replaced lives with car condition, see below) → [`docs/idea-brief.md`](idea-brief.md) §5
- Phaser 4 as the game framework → [`docs/adr/0001-use-phaser-4-as-game-framework.md`](adr/0001-use-phaser-4-as-game-framework.md)
- TypeScript 6.0 + Vite + Vitest, Node ≥ 22.12 → [`docs/adr/0002-use-typescript-vite-vitest.md`](adr/0002-use-typescript-vite-vitest.md)
- Framework-free `core`, Phaser shell, routes as data → [`docs/adr/0003-separate-framework-free-core-from-phaser-shell.md`](adr/0003-separate-framework-free-core-from-phaser-shell.md)
- Public repo, GitHub Actions, GitHub Pages; art originals kept out of the repo → [`docs/architecture-map.md`](architecture-map.md) §Stack, §Conventions
- Other vehicles are a separate step from scenery: realistic two-way traffic, and collisions damage by combined speed and depth → [`docs/game-design.md`](game-design.md) §1
- Hits cost car condition in %, depending on hazard type, size and speed (small potholes can be flown over at very high speed, humps hurt more the faster you go) → [`docs/game-design.md`](game-design.md) §1
- Controls: WASD/arrows; phone landscape with left-thumb steer zones and right-thumb gas/brake; tilt later → [`docs/game-design.md`](game-design.md) §3
- Steps are walked strictly one after another → this roadmap, §Execution path (owner, roadmap review)

## Dependency graph

```mermaid
flowchart LR
  s1["1 · Skeleton"] -->|project must build and deploy| s2["2 · Drive the road"]
  s2 -->|potholes sit on road segments| s3["3 · Potholes and outcome"]
  s2 -->|sprites are placed along the road| s4["4 · Scenery"]
  s2 -->|vehicles move along the road| s5["5 · Two-way traffic"]
  s3 -->|indicators show condition and outcome| s6["6 · Screen design, indicators (fog)"]
  s6 -->|phone play needs touch controls| s7["7 · Playable on a phone"]
  s3 -->|full game loop to playtest| s7
  s4 -->|performance must include the art| s7
```

## Execution path

| Wave | Steps | Zone per step (why parallel-safe) | Unlocks |
|:---:|---|---|---|
| 1 | 1 | repo root (new): `package.json`, `src/`, `.github/`, `scripts/` | 2 |
| 2 | 2 | `src/core/` (new), `src/content/routes/` (new), `src/game/` (new) | 3, 4, 5 |
| 3 | 3 | `src/core/` (new), `src/game/scenes/` (new) | 6, 7 |
| 4 | 4 | `src/content/` (new), `public/assets/` (new), `src/game/` (new) — on its own after 3 by owner choice (strictly sequential), though the graph would allow it in parallel with 3 | 7 |
| 5 | 5 | `src/core/` (new) traffic simulation, `src/game/` (new) vehicle sprites — sequential by owner choice | — |

Step 6 is fog and enters no wave until reconnoitred. Step 7 waits for step 6's recon.

## Shipped

| Step | Shipped | Link |
|---|---|---|
