---
status: current
mode: greenfield-bootstrap
updated_at: "2026-12-19"
reflects_commit: "62f1351"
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
- Build / dev server: **Vite** (8.4), one `vite.config.ts` with base `/travel-the-ukraine/`. The setup follows Phaser's official `phaserjs/template-vite-ts`; its `log.js` analytics ping is not taken.
- Tests: **Vitest** (5.1) for framework-free game logic.
- Lint: **ESLint 10 + typescript-eslint 8**. `npm run lint` = `tsc --noEmit && eslint .`
- Art pipeline: `npm run art` turns the **prepared art** (`../travel-art-prepared/`, see §Conventions) into web assets in `public/assets/`:
  - images: **sharp** (0.35) downscales the prepared PNGs and writes **WebP** with alpha, quality 85: the same look at about 1/6 of the PNG size. WebP is supported in all current browsers, on iOS since 14 (https://caniuse.com/webp). Sizes: all road and object sprites share **one density in pixels per metre**, so elements stay balanced with each other; the largest object (the church, 16.25 m) fits 2048 px, which gives 126 px/m (default value; written to `sprites.json` as `sprite_px_per_metre`). Every output is smaller than the original painting. The background is at most 1600 px wide; interior sprites and textures keep their size. All assets: 4.5 MB;
  - sounds: one-shots are encoded to **MP3**; loops stay **WAV**, 22.05 kHz mono. MP3 is the format Phaser recommends supporting for published games (https://docs.phaser.io/phaser/concepts/audio); Ogg Vorbis and Opus are only partly supported in Safari (https://caniuse.com/ogg-vorbis, https://caniuse.com/opus). MP3 encoders add padding that leaves a gap at the loop seam in some browsers (https://bugs.webkit.org/show_bug.cgi?id=228215, https://bugzilla.mozilla.org/show_bug.cgi?id=1628072), so loops are not MP3. The 18 loops are 38.5 s, about 1.7 MB as WAV. Encoder: **ffmpeg-static** as a dev-only tool; its FFmpeg binary is used at build time and not shipped (https://www.npmjs.com/package/ffmpeg-static);
  - `CREDITS.md` of the sounds is copied next to them and linked from the game.
- CI / hosting: **GitHub Actions** `.github/workflows/ci.yml` (Node 24; `npm ci --ignore-scripts`; lint + test + build on every push; deploy from the default branch) → **GitHub Pages** from a **public** repo (Pages on GitHub Free requires a public repo: https://docs.github.com/en/get-started/learning-about-github/githubs-plans).
- Runtime for tooling: **Node ≥ 22.12** (local machine: Node 26.15.1 since 2026-12-18).
- Visual tests: **puppeteer-core** (dev only, uses the installed Chrome via `CHROME_PATH`) in `npm run shots` opens the game's test mode and saves the screenshots that [`visual-acceptance.md`](visual-acceptance.md) §3 compares with the reference images.
- Commands: `npm run dev` (Vite dev server), `npm run build` (`vite build` → `dist/`), `npm test` (`vitest run`), `npm run lint`, `npm run art`, `npm run shots`.

## C4 — target baseline

> Mermaid's C4 renderer is experimental and doesn't lay labels out automatically (https://mermaid.js.org/syntax/c4.html). Shape order and the `UpdateRelStyle` offsets below were tuned against an `mmdc` render (mermaid-cli, 2026-12-18).

```mermaid
C4Container
    title Target containers — Travel the Ukraine (static browser game)
    Person(player, "Player", "Plays in a desktop or phone browser")
    Container(game, "game (Phaser shell)", "TypeScript, Phaser 4", "Race scene, road and interior rendering, on-board computer, input adapter, audio mixer, settings store")
    Container(assets, "static assets", "PNG, MP3, WAV", "Downscaled art, UI sprites, sounds")
    Container(core, "core (rules)", "TypeScript, no framework", "Road, projection, route loading, update(state, controls, dt), damage, traffic, sound events, navigator data")
    Container(content, "content", "Route files, manifests, i18n", "Routes, hazards, roadside objects, sprite and sound manifests, uk/en strings")
    Rel(player, game, "Plays via browser")
    Rel(game, assets, "Loads images and sounds")
    Rel(game, core, "Calls update, reads state")
    Rel(game, content, "Loads routes, manifests, strings")
    Rel(core, content, "Validates route data")
    UpdateRelStyle(game, content, $offsetX="-235", $offsetY="120")
    UpdateRelStyle(player, game, $offsetY="15")
    UpdateRelStyle(game, assets, $offsetX="-80")
```

## Module inventory

| Module | Path | Layers | Wired at | Responsibility |
|---|---|---|---|---|
| core | `src/core/` | pure domain (no `phaser` import) | imported by `src/game/` | Road segments, projection math, route parsing/validation; simulation `update(state, controls, dt)`: steering, speed, hits on holes, humps and objects, car condition in %, same-direction traffic, finish and wreck; the fixed-step accumulator (`stepper.ts`); scene placement rules ([`scene-rules.md`](scene-rules.md)); sound events and pure sound rules ([`sound-design.md`](sound-design.md) §11); navigator data: road quality, warnings, best-run ring, result data ([`onboard-computer.md`](onboard-computer.md) §12) |
| content | `src/content/` | data | loaded by `src/game/` (boot/preload) | One strict JSON file per route in `src/content/routes/` (the id is the file name, there is no id or version inside; the length is the sum of the stretches and the version is computed by `core`; place names in uk/en live on the settlements); sprite manifest with sizes in metres; sound manifest with sets; `i18n/uk.json`, `i18n/en.json` |
| game | `src/game/` | Phaser shell: scenes, render, input, audio, UI | `src/main.ts` (Phaser game config) | Boot/preload scene and one race scene; road and scenery renderer; interior ([`interior-ui.md`](interior-ui.md)); the on-board computer for start, pause, settings, navigator and result (`src/game/onboard/`, [`onboard-computer.md`](onboard-computer.md)); keyboard + touch → `Controls` adapter (`src/game/input/`); audio mixer with engine, effects and music buses and a limiter (`src/game/audio/`); settings and best-run store over `localStorage` (`src/game/storage/`); UI primitives (`src/game/ui/`); visual test mode |

Dependency rule ([ADR-0003](adr/0003-separate-framework-free-core-from-phaser-shell.md)): `game → core`, `game → content`, `core → content` (types/schema only). `core` never imports `phaser`.

## Conventions (the rules a new feature must match)

_Target conventions. File anchors are created by `scaffold` (see `docs/features/_scaffold/tasks.json`)._

- **Module wiring:** `src/main.ts` creates the Phaser game config and registers scenes from `src/game/scenes/`. `core` is plain imports, with no registry, DI container, builders or repositories (lesson from the old project, brief §6).
- **Game loop:** the race scene calls the pure `core` `update(state, controls, dt)` at a fixed step, then renders from the state. The renderer never mutates game state.
- **Input:** keyboard and touch are mapped by one adapter in `src/game/input/` to a single `Controls` value. `core` never sees devices. Steering sensitivity from the settings is applied in the adapter. `Esc`/`P` and a touch on the centre screen open the pause ([`onboard-computer.md`](onboard-computer.md) §4).
- **Engine and braking:** the speed rules live in `core` (`src/core/drive.ts`, `brake-rules.ts`); the shell decides when the engine is silent or running with a Phaser-free gate (`src/game/audio/model/engine-start.ts`). Rules and values: [`engine-and-braking.md`](engine-and-braking.md).
- **Pause and page lifecycle:** the window phase machine in the shell (`src/game/onboard/model/window-phase.ts`, ADR-0002 of `control-panel`) is the one place that says «the car may move now». The race scene registers `blur` and `visibilitychange` once and feeds it (returning to the page never resumes, so there is no `focus` listener); it pauses the run on `visibilitychange` → `hidden` (the pause window opens with no animation) and on `blur`, and a trigger that arrives during the shrink or the roll-back is kept until the move ends. Pausing is not calling `update`, so `core` knows nothing about windows or pause; a run resumes only after a player action.
- **Audio:** the shell plays sounds; `core` emits events (hit, start, brake, …) and exposes the values the mixing rules need. The audio context is resumed in the handler of the first player action («ПОЇХАЛИ!») and again in the resume key or press, as browsers require (https://developer.chrome.com/blog/web-audio-autoplay).
- **Specifications to follow:** scenes [`scene-rules.md`](scene-rules.md) and [`texture-guide.md`](texture-guide.md); driving screen [`interior-ui.md`](interior-ui.md); menus [`onboard-computer.md`](onboard-computer.md); sounds [`sound-design.md`](sound-design.md); colours [`palette/README.md`](palette/README.md); acceptance [`visual-acceptance.md`](visual-acceptance.md); rules of play [`game-design.md`](game-design.md).
- **Error handling:** route files are validated by `core` on load. `parseRoute(fileName, raw)` returns `{ ok: false, error }` for an invalid route, the error naming the file and the field (`file · field · what is wrong`); the shell logs it to the console and the on-board computer shows only the route-cannot-be-loaded message. There are no silent defaults for bad data and nothing is repaired.
- **Text / i18n:** two UI languages, Ukrainian and English (`docs/game-design.md` §4). Player-facing strings come from per-language tables in `src/content/i18n/`, never literals in scenes. Route data carries names in both languages.
- **IDs:** a route id is its kebab-case file name. A sprite key is its name in the sprite manifest.
- **Persistence / DB access:** only browser `localStorage`, read and written by the shell in `src/game/storage/`, never by `core`: `travel.settings` and `travel.best.<routeId>` ([`onboard-computer.md`](onboard-computer.md) §7.4). Missing or failing storage falls back to defaults.
- **Migrations:** none (no datastore).
- **Tests:** Vitest unit tests as `*.test.ts` next to the code in `src/core/` and in `src/game/**/model/` (Phaser-free models, ESLint-enforced). No Phaser in unit tests. Every "default value" and threshold in the specifications is a named constant with a test. The look is checked by `npm run shots` against the reference images ([`visual-acceptance.md`](visual-acceptance.md)). Game feel and touch controls are checked manually on a real phone.
- **Inter-module communication:** direct function calls, following the dependency rule in §Module inventory.
- **Third-party code:** road projection ported from `jakesgordon/javascript-racer` keeps its MIT notice in `THIRD_PARTY_NOTICES.md`.
- **Art:** full-resolution originals and prepared art are **not** committed to this public repo. Only the downscaled outputs of `npm run art` are committed, in `public/assets/`; CI builds from them and never runs `npm run art`.
- **Art source for development:** `../travel-art-prepared/`, a clone of the **private** repo `elenabakun/travel-art-prepared` next to this one (`git clone https://github.com/elenabakun/travel-art-prepared.git ../travel-art-prepared`; access by the owner's invitation). It holds:
  - road and object sprites, background, 7 texture tiles and `manifest.json` with sizes in metres (rebuilt with `prototypes/scene-renderer/prepare.cjs`);
  - interior sprites `sprites/interior/` (exported by `prototypes/interior/export-sprites.cjs`);
  - sounds `sounds/final/` with `manifest.json` and `CREDITS.md` (built by `prototypes/sound/finalize.py`);
  - the reference images `reference-scenes/` — the acceptance bar ([`visual-acceptance.md`](visual-acceptance.md)).

  `npm run art` reads this folder (path configurable). A change to it is committed in that repo.
- **UI / styling:** all in-game UI is drawn with Phaser from painted sprites and hand-lettered text; there are no menu scenes — menus are the on-board computer. Details are in §Frontend / UI foundation below.

## Datastores

No server or database. Content is bundled data; art is static assets.

| Store | Engine | Accessed via | Notes |
|---|---|---|---|
| best runs | browser `localStorage` key `travel.best.<routeId>` | `src/game/storage/` (shell only; `core` stays storage-free) | best time, route version and positions per second ([`onboard-computer.md`](onboard-computer.md) §6.4) |
| settings | browser `localStorage` key `travel.settings` | `src/game/storage/` | volumes, mute, steering sensitivity, reduce motion, language ([`onboard-computer.md`](onboard-computer.md) §7.4) |

## Frontend / UI foundation

- **Component library / design system:** none. All UI is Phaser scenes and game objects in `src/game/`. There is no DOM UI framework.
- **Design tokens:** the official palette [`palette/palette.json`](palette/README.md) plus the screen colour `#24323a`; style rules in [`interior-ui.md`](interior-ui.md) §2. Font: still open ([`interior-ui.md`](interior-ui.md) U1); it is bundled in `public/assets/fonts/`.
- **Styling approach:** Phaser rendering only. One `index.html` with a full-viewport game canvas, plus Phaser's scale manager for fitting the screen.
- **Shared primitives** in `src/game/ui/`: hand-lettered text, painted button (primary / secondary, nine-slice), slider, switch, segmented control, tab bar, icon — built from the sprites listed in [`onboard-computer.md`](onboard-computer.md) §11 and [`interior-ui.md`](interior-ui.md) §4.
- **State / data-fetching:** game state lives in `core` and is passed to the renderer. No server.
- **Closest UI precedent:** the reference implementations `prototypes/interior/` (driving screen) and `prototypes/onboard/` (on-board computer), canvas 2D; the game reproduces their look with sprites.

## Where things live / closest precedents

- **A new route** goes in a new data file in `src/content/routes/`. No code change (validated by `core`'s route parser).
- **A new game rule** (e.g. a new hazard effect) goes in `src/core/`, with a Vitest unit test next to it. The renderer only reads the resulting state.
- **A new screen** is a new page of the on-board computer in `src/game/onboard/` ([`onboard-computer.md`](onboard-computer.md)), not a new scene.
- **A new sound** goes into `travel-art-prepared/sounds/final/<SET>/` and its manifest; the set is data, no code change ([`sound-design.md`](sound-design.md) G6).
- **A new string** goes into both `src/content/i18n/uk.json` and `en.json`.
- **The road projection** is ported from `jakesgordon/javascript-racer` (MIT, keep its notice). `jamessimo/Phaser3-Road` is a Phaser 3 reference for the rendering side.

## Constraints & known tech-debt

- **One-weekend budget** (`docs/idea-brief.md` §5). Prefer framework-provided subsystems to hand-built ones.
- **Phone-ready from day one**: touch input and screen fitting (brief §7).
- **Routes are data**: adding a route must not require code changes (brief §5, §7).
- **Node ≥ 22.12 required** (Vitest 5). Satisfied: the machine was upgraded to Node 26.15.1 (LTS, NodeSource) on 2026-12-18.
- **TypeScript pinned to 6.0.x** until `typescript-eslint` supports 7.x ([ADR-0002](adr/0002-use-typescript-vite-vitest.md)).
- **No telemetry from the template**: Phaser template `log.js` (pings `gryzor.co`) is removed ([ADR-0002](adr/0002-use-typescript-vite-vitest.md)).
- **Public repo**: the code is public, and only downscaled art is published.
- **Two repos**: the game repo (public) and the prepared art repo (private). A developer needs both; CI needs only the public one.
- **Store port later** via Capacitor (brief §6). Not part of the foundation.

## Reconciliation with the authored architecture doc

No authored architecture doc; this map is the current reference.
