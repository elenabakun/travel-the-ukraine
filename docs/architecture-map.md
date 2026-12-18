---
status: current
mode: greenfield-bootstrap
updated_at: "2026-12-18"
reflects_commit: "d2333c7"
language: "typescript 6.0 (node >=22.12)"
build_cmd: "npm run build"
test_cmd: "npm test"
lint_cmd: "npm run lint"
migration_tool: ""
frontend: "phaser 4"
---

# Architecture map — travel (Travel the Ukraine game)

> **Target foundation** for a greenfield repo (`mode: greenfield-bootstrap`), fixed in the `survey` foundation session on 2026-12-18. It describes what `scaffold` will build and the rules every feature follows. Intent comes from `docs/idea-brief.md`.

## Stack

- Game framework: **Phaser 4** (npm `phaser@4.3.0`, checked 2026-12-18) — [ADR-0001](adr/0001-use-phaser-4-as-game-framework.md)
- Language: **TypeScript 6.0.x** (pinned below 6.1 for `typescript-eslint`) — [ADR-0002](adr/0002-use-typescript-vite-vitest.md)
- Build / dev server: **Vite** (8.4). Starting point: Phaser's official `phaserjs/template-vite-ts`, with its `log.js` analytics ping removed.
- Tests: **Vitest** (5.1) for framework-free game logic.
- Lint: **ESLint 10 + typescript-eslint 8**. `npm run lint` = `tsc --noEmit && eslint .`
- Art pipeline: **sharp** (0.35) in `npm run art`, which downscales originals kept outside the repo into `public/assets/`.
- CI / hosting: **GitHub Actions** (lint + test + build on every push; deploy from the default branch) → **GitHub Pages** from a **public** repo (Pages on GitHub Free requires a public repo: https://docs.github.com/en/get-started/learning-about-github/githubs-plans).
- Runtime for tooling: **Node ≥ 22.12** (local machine: Node 26.15.1 since 2026-12-18).
- Commands: `npm run dev` (Vite dev server), `npm run build` (`vite build` → `dist/`), `npm test` (`vitest run`), `npm run lint`, `npm run art`.

## C4 — target baseline

> Mermaid's C4 renderer is experimental and doesn't lay labels out automatically (https://mermaid.js.org/syntax/c4.html). Shape order and the `UpdateRelStyle` offsets below were tuned against an `mmdc` render (mermaid-cli, 2026-12-18).

```mermaid
C4Container
    title Target containers — Travel the Ukraine (static browser game)
    Person(player, "Player", "Plays in a desktop or phone browser")
    Container(game, "game (Phaser shell)", "TypeScript, Phaser 4", "Scenes, rendering, keyboard/touch input adapter, audio")
    Container(assets, "static assets", "Downscaled PNG / audio", "Hand-painted art served with the build")
    Container(core, "core (rules)", "TypeScript, no framework", "Road model and projection, route loading, update(state, controls, dt)")
    Container(content, "content", "Route data files + sprite manifest", "Routes, potholes, roadside objects, art references")
    Rel(player, game, "Plays via browser")
    Rel(game, assets, "Loads images and sounds")
    Rel(game, core, "Calls update, reads state")
    Rel(game, content, "Loads route and sprite manifest")
    Rel(core, content, "Validates route data")
    UpdateRelStyle(game, content, $offsetX="-235", $offsetY="120")
    UpdateRelStyle(player, game, $offsetY="15")
    UpdateRelStyle(game, assets, $offsetX="-80")
```

## Module inventory

| Module | Path | Layers | Wired at | Responsibility |
|---|---|---|---|---|
| core | `src/core/` | pure domain (no `phaser` import) | imported by `src/game/scenes/` | Road segments, projection math, route parsing/validation, simulation `update(state, controls, dt)`: steering, speed, pothole hits, lives, finish |
| content | `src/content/` | data | loaded by `src/game/scenes/` (boot/preload) | One data file per route; sprite manifest mapping names to art files |
| game | `src/game/` | Phaser shell: scenes, render, input | `src/main.ts` (Phaser game config) | Scenes (boot/preload, menu, race, result), road renderer, HUD, keyboard + touch → `Controls` adapter |

Dependency rule ([ADR-0003](adr/0003-separate-framework-free-core-from-phaser-shell.md)): `game → core`, `game → content`, `core → content` (types/schema only). `core` never imports `phaser`.

## Conventions (the rules a new feature must match)

_Target conventions. File anchors are created by `scaffold` (see `docs/features/_scaffold/tasks.json`)._

- **Module wiring:** `src/main.ts` creates the Phaser game config and registers scenes from `src/game/scenes/`. `core` is plain imports, with no registry, DI container, builders or repositories (lesson from the old project, brief §6).
- **Game loop:** the race scene calls the pure `core` `update(state, controls, dt)` at a fixed step, then renders from the state. The renderer never mutates game state.
- **Input:** keyboard and touch are mapped by one adapter in `src/game/input/` to a single `Controls` value. `core` never sees devices.
- **Error handling:** route files are validated by `core` on load. An invalid route throws an error naming the file and the field, and the boot/menu scene shows it. There are no silent defaults for bad data.
- **Text / i18n:** two UI languages, Ukrainian and English (`docs/game-design.md` §4). Player-facing strings come from per-language tables in `src/content/i18n/`, never literals in scenes. Route data carries names in both languages.
- **IDs:** a route id is its kebab-case file name. A sprite key is its name in the sprite manifest.
- **Persistence / DB access:** only browser `localStorage` for best results, read and written by the shell, never by `core`.
- **Migrations:** none (no datastore).
- **Tests:** Vitest unit tests as `*.test.ts` next to the code in `src/core/`. No Phaser in unit tests. Game feel and touch controls are checked manually on a real phone.
- **Inter-module communication:** direct function calls, following the dependency rule in §Module inventory.
- **Third-party code:** road projection ported from `jakesgordon/javascript-racer` keeps its MIT notice in `THIRD_PARTY_NOTICES.md`.
- **Art:** full-resolution originals are **not** committed (owner decision, 2026-12-18). Only downscaled outputs of `npm run art` live in `public/assets/`.
- **UI / styling:** in-game UI (menu, HUD, result) is drawn with Phaser. Details are in §Frontend / UI foundation below.

## Datastores

No server or database. Content is bundled data; art is static assets.

| Store | Engine | Accessed via | Notes |
|---|---|---|---|
| best results | browser `localStorage` | `src/game/` (shell only; `core` stays storage-free) | best time per route id; added 2026-12-18 (`docs/game-design.md` §4) |

## Frontend / UI foundation

- **Component library / design system:** none. All UI is Phaser scenes and game objects in `src/game/`. There is no DOM UI framework.
- **Design tokens:** not established yet. The visual language is the owner's hand-painted naive-style art. Colours and fonts are left to `design-system` / a feature spec if needed.
- **Styling approach:** Phaser rendering only. One `index.html` with a full-viewport game canvas, plus Phaser's scale manager for fitting the screen.
- **Shared primitives:** none yet. The first feature defines them (e.g. a button and the HUD) in `src/game/ui/`.
- **State / data-fetching:** game state lives in `core` and is passed to the renderer. No server.
- **Closest UI precedent:** none in this repo (greenfield). External reference: the official Phaser `template-vite-ts` scene layout.

## Where things live / closest precedents

- **A new route** goes in a new data file in `src/content/routes/`. No code change (validated by `core`'s route parser).
- **A new game rule** (e.g. a new hazard effect) goes in `src/core/`, with a Vitest unit test next to it. The renderer only reads the resulting state.
- **A new screen** is a new Phaser scene in `src/game/scenes/`.
- **The road projection** is ported from `jakesgordon/javascript-racer` (MIT, keep its notice). `jamessimo/Phaser3-Road` is a Phaser 3 reference for the rendering side.

## Constraints & known tech-debt

- **One-weekend budget** (`docs/idea-brief.md` §5). Prefer framework-provided subsystems to hand-built ones.
- **Phone-ready from day one**: touch input and screen fitting (brief §7).
- **Routes are data**: adding a route must not require code changes (brief §5, §7).
- **Node ≥ 22.12 required** (Vitest 5). Satisfied: the machine was upgraded to Node 26.15.1 (LTS, NodeSource) on 2026-12-18.
- **TypeScript pinned to 6.0.x** until `typescript-eslint` supports 7.x ([ADR-0002](adr/0002-use-typescript-vite-vitest.md)).
- **No telemetry from the template**: Phaser template `log.js` (pings `gryzor.co`) is removed ([ADR-0002](adr/0002-use-typescript-vite-vitest.md)).
- **Public repo**: the code is public, and only downscaled art is published.
- **Store port later** via Capacitor (brief §6). Not part of the foundation.

## Reconciliation with the authored architecture doc

No authored architecture doc; this map is the current reference.
