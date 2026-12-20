---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "M"
ticket: "scene-backdrop"
---

# 0001 — Draw the road and ground as textured Mesh2D slices

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Tech Lead and the Product owner, in the design walk

## Context

The backdrop is drawn from textures (asphalt, sand, grass, soil), patches, edge bites and marking dashes laid on a road that bends and climbs. The prototype (`prototypes/scene-renderer/scene.html`) does it with a 2D canvas, about 1,600 slices of road per frame, and takes 93 ms (broken road) and 21 ms (village) per frame at 1600×900 (`docs/visual-acceptance.md` §3). The game runs on Phaser 4.3.0, which offers `Mesh2D` (lists of textured triangles on the graphics card, vertices that may change every frame) and a `Shader` game object (your own pixel program). The choice shapes the marks, the ground blocks, the haze and the clip line, and the drawing code is rewritten if it changes.

## Decision drivers

- Spec §6: frame time of the backdrop at 1600×900, median not worse than 93 ms for the broken road and 21 ms for the village, expected far faster.
- Spec AC-20: no visible seam, repeat or stair-step within 260 m, no flicker beyond it.
- `docs/texture-guide.md` §3: one transform per 2 m segment shows seams near the car, so segments are cut into 8 slices under 16 m and 3 under 40 m. This method is already accepted by the owner's six scenes.
- Architecture map: Phaser-free models are unit-tested; the renderer must be a thin layer over models.
- Phone cost is not measured (open question D3 in `docs/open-questions.md`).

## Considered options

1. **Textured slices in Mesh2D** — the prototype's algorithm: ground, sand shoulder and asphalt of each slice are textured quads; patches, bites and dashes are extra quads; haze is a tint.
2. **One full-screen shader** — per pixel exact perspective from a per-row data texture; marks baked into a road-space texture; ground blocks looked up from a distance table.

## Decision outcome

**Chosen:** Option 1. It reuses the method the owner has already accepted, keeps the slice plan, the haze and the mark placement in Phaser-free models that Vitest can test, and the ground line that cuts far ground and far objects (ADR-0003) comes from the same near-to-far walk. The shader is kept as the fallback if the first task measures a Mesh2D cost the phone cannot carry.

Rules that follow from the choice:

- One Mesh2D per texture inside four fixed layers: ground, sand shoulder, asphalt, marks. Hypothesis, checked by the first task (SAD §11 R1): because hidden segments are skipped (ADR-0003), no two drawn quads overlap on the screen except sand under asphalt, so draw order between textures inside a layer does not matter. A segment partly behind a crest is not skipped, and how a far field is cut there is open (spec §8); if quads of different textures overlap, the layers are split by distance.
- Beyond 260 m a segment is drawn in the plain far colour of its texture (`far_colour` in `public/assets/sprites.json`).

## Consequences

**Positive**
- The look is reproduced by a known algorithm; the six reference scenes can be compared slice by slice.
- The slice plan, haze value and visibility walk are plain functions with unit tests.

**Negative**
- Thousands of quads per frame, with an unknown phone cost.
- Not verified yet (hypotheses, checked in the first task before anything is built on them): that Mesh2D repeats a 256 px tile past the tile edge, and that it takes a different tint for each slice, which the haze needs.
- Mesh2D is WebGL only (its Canvas renderer does nothing) and the game config is `AUTO`, which falls back to Canvas without WebGL; the backdrop would then be missing (SAD §11 R8).

**Neutral**
- Switching to the shader later changes only `src/game/scene/`; `src/core/scene/` and `src/core/surface/` stay.

## Links

- Spec: [[../spec.md]] (AC-20, AC-21, §6)
- SAD: [[../sad.md]] §4, §5
- Related ADR: [[0003-give-objects-the-road-height-and-a-per-frame-ground-line]]
