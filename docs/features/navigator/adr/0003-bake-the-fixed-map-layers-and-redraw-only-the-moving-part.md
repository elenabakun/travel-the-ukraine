---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "XS"
ticket: "docs/features/navigator/spec.md AC-02, §6 Look; docs/features/control-panel/spec.md §6"
---

# 0003 — Bake the fixed map layers and redraw only the moving part

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Product owner, Claude (design session)

## Context

A map has fixed parts and moving parts. The base line, the zone colours, the field patches and the village dots never change during a run; the driven part (yellow) and the player's marker change as the car advances (spec AC-02). The map is drawn on the one Phaser canvas, and the project requires at least 30 frames per second on a mid-range phone (control-panel spec §6). Phaser's own source says that a Graphics object builds its paths again every time it renders (`GraphicsWebGLRenderer.js`), that under WebGL the graphics data is decomposed into polygons, which is expensive for complex shapes, and recommends `generateTexture` to bake a Graphics object that does not change (`Graphics.js`, Phaser 4.3.0 in `node_modules/phaser/`).

## Decision drivers

- Quality goal 3: the map must not slow the drive; the driving screen has a frame-rate requirement of its own.
- Spec AC-02 and AC-04: the driven part and the marker advance with the car; the zone colours ahead are fixed.
- The layout (desktop or phone) is chosen once at load and the route does not change during a run, so the frame of each view is fixed.
- Spec AC-11: a language change changes names and labels and never the shape or colours.

## Considered options

1. **Bake the fixed layers, redraw only the moving part** — each view draws the base line, the zone colours, the field patches and the village dots into one Graphics object when the route and the frame are set, bakes it with `generateTexture`, and shows it as an image; per frame only an overlay Graphics (the driven part and the marker) is cleared and redrawn, and only when the driven end moved by 1 px or more. Labels stay Phaser text objects.
2. **Redraw every layer every frame** — one Graphics object per map, cleared and redrawn from the map value each frame.

## Decision outcome

**Chosen:** Option 1. The fixed layers hold nearly all the path points (the base line, three zone colours, patches), and these are the ones Phaser would decompose again on every render; baking pays that cost once. The overlay holds one sub-path and a marker, so its cost is small, and the 1 px rule means it is usually not redrawn at all while the car is slow. Option 2 is the simplest code, with nothing to bake or invalidate, but it pays the full decomposition for three maps' worth of paths on a phone during driving; the frame-rate requirement is measured on a real phone only after the build, so the cost would be found late.

## Consequences

**Positive**
- The per-frame cost does not depend on the number of stretches or zones of the route.
- The redraw rule (`driven-overlay.ts`) is a pure function with a unit test.

**Negative**
- Each view owns a texture that must be destroyed and replaced when its frame or route changes, and the texture key must be unique per view.
- A baked texture has the pixel size of its frame; a different frame size after load needs a new bake (§11 R6).

**Neutral**
- Whether baking is needed at all will be seen on a real phone (open question D3 in `docs/open-questions.md`); if option 2 turns out fast enough, the bake step can be removed inside `RouteMapView.ts` without touching the model files.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §4, §5, §10 QG-3
- Related ADR: [[0001-build-the-route-map-once-at-load-and-pass-it-down]]
