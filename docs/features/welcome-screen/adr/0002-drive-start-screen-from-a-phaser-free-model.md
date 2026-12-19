---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-19"
feature_size: "S"
ticket: "docs/features/welcome-screen/spec.md §6 (focus-order test, collapse timer test) and §7 (14 automated criteria)"
---

# 0002 — Drive the start screen from a Phaser-free model

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Tech Lead, Claude (design session)

## Context

The start screen is drawn on a canvas, which has no built-in keyboard focus. The spec nevertheless demands automated tests of the focus order (100% of controls reachable without a pointer), of the 0.3 s collapse, of the inactive start button when the route fails, of the language and mute behaviour and of the rule that `Esc`/`P` do nothing there. The architecture map allows no Phaser in unit tests. The pause, settings and result pages of the on-board computer follow the same focus and press rules ([`docs/onboard-computer.md`](../../../onboard-computer.md) §7.5), so whatever is chosen here is reused by them.

## Decision drivers

- Spec §6 Keyboard and Collapse rows, and the §7 target of 14 acceptance criteria covered by automated tests.
- `docs/architecture-map.md` §Conventions: the game loop calls pure logic and the renderer only reads state (ADR-0003); no Phaser in unit tests; defaults are named constants with a test.
- `docs/onboard-computer.md` §12: focus and animation belong to the shell, road quality and result data to `core`.
- One-weekend budget and the lesson of the old project: no DI container, builders or repositories (`docs/architecture-map.md` §Conventions, Module wiring).

## Considered options

1. **Phaser-free model in `src/game/onboard/model/`.** Plain TypeScript with no `phaser` import (an ESLint block like core's), Vitest tests beside it. A thin Phaser view draws the model and turns pointer and key events into model calls.
2. **The same model in `src/core/onboard/`.** Reuses the existing lint rule, smoke test and test location without bending any convention. Rejected also because it would contradict `docs/onboard-computer.md` §12, which places focus and animation in the shell.

## Decision outcome

**Chosen:** option 1. It keeps `core` as the game's rules (ADR-0003; the map and `docs/onboard-computer.md` §12 place focus and animation in the shell) while still giving the spec's automated criteria a Phaser-free home. The model holds the buttons with their focus order and inactive flags, the phase (open, collapsing, running), the collapse progress advanced by the scene's `update(dt)` and not by a Phaser tween (so a test steps a fake clock), and the intents a press produces (a menu sound to play, the run to start). Its inputs arrive as one plain object of functions (route result, settings, best time, sound, run starter): a function argument, not a container, so tests pass fakes and the screen can be built before its neighbours exist.

## Consequences

**Positive**
- Every logic criterion of the spec (focus order, collapse timing, inactive start, `Esc` and `P` ignored, language and mute) is a plain Vitest test.
- The pause, settings and result pages reuse the same focus and press model.
- The screen can be built and tested before route data, audio and storage exist.

**Negative**
- Bends the stated rule "unit tests only in `src/core/`": `CLAUDE.md`, `docs/architecture-map.md` §Conventions and the comment in `vitest.config.ts` change, and `eslint.config.js` gets a second `no-restricted-imports` block for `src/game/**/model/**`.
- The Phaser view itself has no unit test; it is checked by `npm run shots` against the reference images and by hand on a phone.

**Neutral**
- The model imports only types and pure functions from `core`, so moving it into `core` later is a file move.

## Links

- Spec: [[../spec.md]] (§6, §7, AC-06, AC-09, AC-15)
- SAD: [[../sad.md]] §4, §5
- Related ADR: [[0001-pick-layout-from-primary-pointer-at-load]]
