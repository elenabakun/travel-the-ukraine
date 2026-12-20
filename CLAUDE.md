# Подорож Україною / Travel the Ukraine — working rules

A driver's-view browser game on damaged Ukrainian roads, in the owner's naive painted art. Phaser 4 + TypeScript + Vite + Vitest. The architecture and every convention: [`docs/architecture-map.md`](docs/architecture-map.md). The features and their state: [`docs/features.md`](docs/features.md); open questions: [`docs/open-questions.md`](docs/open-questions.md).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on port 8080 |
| `npm run build` | production build to `dist/` (base `/travel-the-ukraine/` for GitHub Pages) |
| `npm test` | Vitest unit tests (`src/**/*.test.ts`) |
| `npm run lint` | `tsc --noEmit` and ESLint |
| `npm run art` | prepared art → `public/assets/` (needs `../travel-art-prepared/`, see below) |
| `npm run shots` | serves `dist/`, opens it in Chrome (`CHROME_PATH`), saves screenshots to `shots/`; fails on a console or page error |

## Rules

- **Dependency rule (ADR-0003):** `game → core`, `game → content`, `core → content` (types only). `src/core/` never imports `phaser`; ESLint and `src/core/smoke.test.ts` enforce it.
- **Update / render split:** the race scene calls the pure `core` `update(state, controls, dt)` at a fixed step, then renders from the state. The renderer never changes game state.
- **Input:** keyboard and touch map to one `Controls` value in `src/game/input/`; `core` never sees devices.
- **Routes are data:** a new route is a new file in `src/content/routes/`, validated by `core`; no code change.
- **Text:** every player-facing string comes from `src/content/i18n/uk.json` and `en.json`; no literals in scenes.
- **Storage:** only `localStorage`, only in `src/game/storage/` (`travel.settings`, `travel.best.<routeId>`).
- **Default values** from the specifications are named constants with a unit test.
- **Tests:** `*.test.ts` next to the code in `src/core/` and in `src/game/**/model/` (Phaser-free models, ESLint-enforced); no Phaser in unit tests.
- **No menu scenes:** start, pause, settings, navigator and result are the on-board computer in `src/game/onboard/`.

## Art

- The owner's paintings are **not** published at full size. Full-size and prepared art live in the **private** repo `elenabakun/travel-art-prepared`; clone it next to this repo:
  `git clone https://github.com/elenabakun/travel-art-prepared.git ../travel-art-prepared` (or set `TRAVEL_ART_DIR`).
- Only the outputs of `npm run art` are committed (`public/assets/`: WebP images, MP3 and WAV sounds, `sprites.json`, `sounds.json`, sound credits). CI builds from them and never runs `npm run art`.
- Never copy files from `travel-art-prepared/` into this repo by hand, and never commit `reference-scenes/`.

## Specifications to follow

| Area | Specification |
|---|---|
| rules of play, damage, controls | [`docs/game-design.md`](docs/game-design.md) |
| scenes: road shape, textures, objects | [`docs/scene-rules.md`](docs/scene-rules.md), [`docs/texture-guide.md`](docs/texture-guide.md) |
| driving screen: interior and dashboard | [`docs/interior-ui.md`](docs/interior-ui.md) |
| start, pause, settings, navigator, result | [`docs/onboard-computer.md`](docs/onboard-computer.md) |
| engine and braking: speed rules, full brake, engine states | [`docs/engine-and-braking.md`](docs/engine-and-braking.md) |
| sounds | [`docs/sound-design.md`](docs/sound-design.md) |
| colours | [`docs/palette/README.md`](docs/palette/README.md) |
| look: the acceptance bar | [`docs/visual-acceptance.md`](docs/visual-acceptance.md) — a step that changes the picture must look no worse than the reference images |

The reference implementations in `prototypes/` show how the look is achieved; the game reproduces it with Phaser.
