---
id: T1
title: "Allow Phaser-free model tests under src/game/**/model/"
layer: "docs"
deps: []
blocks: ["T4", "T5", "T6", "T8"]
acs: []
files_hint: ["CLAUDE.md", "docs/architecture-map.md", "vitest.config.ts", "eslint.config.js", "src/core/smoke.test.ts"]
owner: "<TBD lead>"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T1 — Allow Phaser-free model tests under src/game/**/model/

## Place in the sequence

- **Blocked by:** nothing · **Blocks:** T4 — Add layoutProfile: desktop or phone from the primary pointer, T5 — Add the generic focus and press model for on-board computer windows, T6 — Add the collapse model: phase and progress advanced by update(dt), T8 — Add the preferences model: language, mute and the audio-unlock sound gate · **Wave:** 1 (no dependencies).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to start the run with one large button or with `Enter`
> **So that** the drive begins immediately and with sound
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

This task lets the start-screen logic be tested without Phaser, which every automated criterion of the story depends on.

## Inlined context

> **Chosen:** option 1. It keeps `core` as the game's rules (ADR-0003; the map and `docs/onboard-computer.md` §12 place focus and animation in the shell) while still giving the spec's automated criteria a Phaser-free home. The model holds the buttons with their focus order and inactive flags, the phase (open, collapsing, running), the collapse progress advanced by the scene's `update(dt)` and not by a Phaser tween (so a test steps a fake clock), and the intents a press produces (a menu sound to play, the run to start). Its inputs arrive as one plain object of functions (route result, settings, best time, sound, run starter): a function argument, not a container, so tests pass fakes and the screen can be built before its neighbours exist.
>
> — `adr/0002-drive-start-screen-from-a-phaser-free-model.md, decision outcome, abridged` · full text: [adr/0002-drive-start-screen-from-a-phaser-free-model.md](../adr/0002-drive-start-screen-from-a-phaser-free-model.md)

> | ADR-0002 bends the rule «unit tests only in `src/core/`» | Low | The first task updates `CLAUDE.md`, `docs/architecture-map.md` §Conventions, the comment in `vitest.config.ts` and adds the ESLint block for `src/game/**/model/**` | Tech Lead |
>
> — `sad.md §11, risk «ADR-0002 bends the rule», verbatim` · full text: [sad.md](../sad.md)

> - Architecture: framework-free `core` with a thin Phaser shell; dependency rule `game → core`, `game → content`, `core → content` (types only); `core` never imports `phaser` (repo ADR-0003).
>
> — `sad.md §2, Technical constraints, abridged` · full text: [sad.md](../sad.md)

Today `eslint.config.js` has one `no-restricted-imports` block for `phaser` limited to `src/core/**/*.ts`, and `vitest.config.ts` has the comment «Unit tests cover the framework-free core only». `include` is already `src/**/*.test.ts`.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

No spec §5 criterion is owned by this task; it is an enabler (see Why). The gate is its Definition of Done.

## Checklist

- [ ] Add an ESLint block for `src/game/**/model/**/*.ts` forbidding `phaser` and `phaser/*` imports, the same rule as for core — `eslint.config.js`
- [ ] Change the comment in `vitest.config.ts` to say that Phaser-free `src/game/**/model/` is covered too
- [ ] Update the Tests line of `CLAUDE.md` Rules and `docs/architecture-map.md` §Conventions (Tests): tests live next to the code in `src/core/` and in `src/game/**/model/`; no Phaser in either
- [ ] Extend `src/core/smoke.test.ts` (or add a sibling) with a check that a file in `src/game/**/model/` importing `phaser` is rejected by ESLint

## Edge cases

| Case | Behaviour |
|---|---|
| A model file imports `phaser` | ESLint fails with `no-restricted-imports` |
| A view file outside `model/` imports `phaser` | Allowed; the block covers only `model/` |

## Definition of Done

- [ ] `npm run lint` fails on a `phaser` import in a `src/game/**/model/` file and passes on the current tree
- [ ] `CLAUDE.md`, `docs/architecture-map.md` and the `vitest.config.ts` comment agree on where unit tests live
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
