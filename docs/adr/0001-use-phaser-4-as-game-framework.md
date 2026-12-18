---
status: Accepted
owner: "elenabakun"
reviewers: []
updated_at: "2026-12-18"
feature_size: "n/a (foundation)"
ticket: "docs/idea-brief.md"
---

# 0001 — Build the game on Phaser 4, with a custom pseudo-3D road renderer

- **Status:** Accepted
- **Date:** 2026-12-18
- **Deciders:** elenabakun (owner), Claude (survey foundation session)

## Context

The game is a driver's-view, pseudo-3D (Outrun-style) road game with hand-painted sprites. It must run in desktop and phone browsers, be built in one weekend, and stay portable to Google Play / App Store later (`docs/idea-brief.md` §5, §7). The previous attempt hand-rolled every subsystem (loading, DOM UI, scenes) and became unmaintainable (brief §6 ledger).

## Decision drivers

- One-weekend budget (brief §5): don't hand-build loading, input, scaling, audio or scene switching.
- Phone-ready from day one: touch input and screen fitting (brief §7).
- Later store port via Capacitor (brief §6 ledger: Phaser's official Capacitor tutorial).
- Owner has web experience and no game experience (brief §3).

## Considered options

1. **Phaser 4**: a full game framework (scenes, loader, input, scale manager, audio, WebGL renderer).
2. **Plain TypeScript + Canvas 2D**: direct port of the tutorial, with all subsystems hand-written.
3. **PixiJS 8**: a fast WebGL renderer, with scenes and input hand-written.

## Decision outcome

**Chosen:** Phaser 4. It supplies exactly the subsystems the weekend can't afford to build. The road's segment projection (from `jakesgordon/javascript-racer`, MIT) stays our own code, isolated from the framework.

## Consequences

**Positive**
- Scenes, asset loading, keyboard + touch input, screen scaling and audio come for free.
- A documented route to the stores via Capacitor.

**Negative**
- The owner must learn the Phaser API.
- Phaser 4 is recent (4.0.0 on 2026-04-10; npm `phaser@4.3.0` on 2026-12-10, checked 2026-12-18). There are fewer tutorials than for v3, and the known road port (`jamessimo/Phaser3-Road`) targets v3.
- Bundle is larger than a no-engine build.

**Neutral**
- The road math is kept framework-free (pure TypeScript), so it survives a later engine change. Only the rendering adapter is Phaser-specific.

## Links

- Brief: [[../idea-brief.md]] §5, §7
- Architecture map: [[../architecture-map.md]] §Stack
- Sources: https://www.npmjs.com/package/phaser (4.3.0, checked 2026-12-18); https://phaser.io/tutorials/bring-your-phaser-game-to-ios-and-android-with-capacitor; https://github.com/jamessimo/Phaser3-Road; https://github.com/jakesgordon/javascript-racer (MIT)
