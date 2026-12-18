---
status: Accepted
owner: "elenabakun"
reviewers: []
updated_at: "2026-12-18"
feature_size: "n/a (foundation)"
ticket: "docs/idea-brief.md"
---

# 0003 — Keep game rules in a framework-free `core`, with Phaser as a thin shell and routes as data

- **Status:** Accepted
- **Date:** 2026-12-18
- **Deciders:** elenabakun (owner), Claude (survey foundation session)

## Context

The previous attempt layered Builders/Repositories/Commands over a game with no game loop or state/render separation, and it stalled (`docs/idea-brief.md` §6 ledger). The owner explicitly requires a better architecture (brief §5) and data-only route additions (brief §5, §7).

## Decision drivers

- Routes are data: a new route needs no code change.
- Game rules (pothole hits, lives, finish) must be unit-testable without a browser (ADR-0002, Vitest).
- Keep road math independent of the engine (ADR-0001, neutral consequence).
- Weekend budget: three folders, no deep pattern hierarchy.

## Considered options

1. **Core + Phaser shell**: pure TS `src/core` (model, projection, `update(state, controls, dt)`), data in `src/content`, Phaser scenes/renderer/input adapter in `src/game`.
2. **Phaser-native**: rules inside Phaser Scene / GameObject classes.
3. **Entity-component-system**.

## Decision outcome

**Chosen:** option 1. It separates updating the game state from drawing it (the game-loop pattern, https://gameprogrammingpatterns.com/game-loop.html). Rules are testable, and a route is a data file validated by `core`.

## Consequences

**Positive**
- Rules and route parsing are covered by fast unit tests.
- New routes are content-only changes.
- The renderer can change without touching rules.

**Negative**
- Slightly more upfront plumbing than the Phaser-native style: an input adapter, and a renderer that reads core state.
- Most Phaser tutorials put logic in scenes, so examples need translating.

**Neutral**
- Dependency rule: `game → core`, `game → content`, `core → content` (types/schema only). `core` never imports `phaser`.

## Links

- Previous: [[0001-use-phaser-4-as-game-framework]], [[0002-use-typescript-vite-vitest]]
- Architecture map: [[../architecture-map.md]] §Module inventory, §Conventions
