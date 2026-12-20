---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "M"
ticket: "roadmap step 15"
---

# 0003 — Give objects the road height and a per-frame ground line

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Tech Lead and the Product owner, in the design walk (spec clarify of 2026-12-20, AC-18)

## Context

The land beside the road is not modelled; it keeps the road's height at the same distance (owner, 2026-12-20). Anything farther than a crest must be hidden behind it, or objects hang in the air (`docs/game-design.md` §8.2). The next feature, scene-objects, stands objects on this ground. It must be settled what the backdrop hands over: a height, a screen line, or both.

## Decision drivers

- Spec AC-18: for every place the road height at its distance, and separately a ground line recomputed each frame; objects behind a crest are cut, not moved.
- Source-verified in the pseudo-3D racer by Jake Gordon: the roadside picture is cut at the highest screen line already drawn by nearer segments (`https://jakesgordon.com/writing/javascript-racer-v4-final/`).
- Unknown, no source found: how a texture-drawn far field is cut (spec §8); the default is the same line.
- The visibility walk also lets ADR-0001 skip hidden segments.

## Considered options

1. **Two answers: a world height and a per-frame clip line** — `roadHeightAt(profile, distance)` is fixed per route; the clip line comes from one near-to-far walk of the projected segments per frame (the running highest screen line), `groundLineAt(frame, distance)`.
2. **Objects work out their own visibility** — scene-objects would read the road profile and project each object itself, with no shared line; every consumer repeats the walk, and the renderer cannot skip hidden segments.

(A screen line given instead of a height was ruled out by spec AC-18: a tall tree behind a crest would seem to sit on the crest.)

## Decision outcome

**Chosen:** Option 1. An object keeps its own projected ground and is cut where the line crosses it. The same walk marks the segments that are hidden, so the renderer does not draw them (ADR-0001).

## Consequences

**Positive**
- scene-objects reads two small functions and needs no knowledge of Mesh2D.
- A far field is cut by the same line as the objects (hypothesis, to be tried in the first prototype).

**Negative**
- The frame must be computed before objects are placed on a frame; the ground line depends on the camera, so it cannot be cached per route.

**Neutral**
- Offsets sideways do not change the height (no side relief); a hill beside the road is painted on the horizon only.

## Links

- Spec: [[../spec.md]] (AC-18, §3, §8)
- SAD: [[../sad.md]] §4, §5, §6
- Related ADR: [[0001-draw-the-road-and-ground-as-textured-mesh2d-slices]], [[0002-build-one-eased-road-profile-in-core-from-the-route-stretches]]
