---
status: Accepted
owner: "elenabakun"
reviewers: []
updated_at: "2026-12-18"
feature_size: "n/a (foundation)"
ticket: "docs/idea-brief.md"
---

# 0002 — Write the game in TypeScript, built with Vite and tested with Vitest, starting from Phaser's official Vite+TS template

- **Status:** Accepted
- **Date:** 2026-12-18
- **Deciders:** elenabakun (owner), Claude (survey foundation session)

## Context

ADR-0001 chose Phaser 4. The language and toolchain decide how mistakes are caught and how the project is built and tested. The previous attempt was untyped JS on webpack 4 and became hard to change (`docs/idea-brief.md` §6).

## Decision drivers

- Maintainability: the explicit owner requirement for a better architecture (brief §5).
- One-weekend budget: start from a working template, not a hand-built config.
- Owner already knows web tooling (brief §3).

## Considered options

1. **TypeScript + Vite + Vitest 5, Node ≥ 22**. TypeScript was pinned to 6.0.x after the decision, see Consequences.
2. **TypeScript + Vite + Vitest 4, staying on Node 20**.
3. **Plain JavaScript + Vite**.

## Decision outcome

**Chosen:** option 1. It matches Phaser's official `phaserjs/template-vite-ts` (TS + Vite, already on `phaser` 4.0.0, to be bumped to 4.x latest). Types keep the code navigable. Vitest tests the framework-free game logic.

## Consequences

**Positive**
- Compile-time checks across game logic and Phaser APIs.
- Fast dev server and production build out of the box.

**Negative**
- Local Node must be upgraded: the machine has Node 20.20.2, and `vitest@5` requires `^22.12.0 || ^24 || >=26` (npm metadata, checked 2026-12-18).
- The template's `log.js` sends an analytics GET to `gryzor.co` (event, Phaser version, package name) on every `dev`/`build`. **It is removed in the scaffold**; only the `-nolog` variants are kept.

- **TypeScript is pinned to 6.0.x, not 7.x**: `typescript-eslint@8.76.0` declares `typescript >=4.8.4 <6.1.0` as a peer dependency (npm metadata, checked 2026-12-18). Revisit when typescript-eslint supports 7.

**Neutral**
- Versions at decision time (npm, 2026-12-18): vite 8.4.4, typescript 6.0.3 (7.1.2 exists but is excluded by the lint constraint above), vitest 5.1.2, eslint 10.17.0, typescript-eslint 8.76.0.

## Links

- Previous: [[0001-use-phaser-4-as-game-framework]]
- Architecture map: [[../architecture-map.md]] §Stack
- Sources: https://github.com/phaserjs/template-vite-ts (`package.json`, `log.js`, inspected 2026-12-18); npm registry metadata for vite / vitest / typescript (2026-12-18)
