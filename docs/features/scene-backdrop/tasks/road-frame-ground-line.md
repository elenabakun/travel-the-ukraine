---
id: T8
title: "Project the frame near to far and give the road height and the ground line"
layer: "domain"
deps: ["T7"]
blocks: ["T11"]
acs: ["AC-01", "AC-18"]
files_hint: ["src/core/scene/road-frame.ts", "src/core/scene/road-frame.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T8 — Project the frame near to far and give the road height and the ground line

## Place in the sequence

- **Blocked by:** T7 — Build the eased road profile from the route stretches · **Blocks:** T11 — Lay out the ground, shoulder and asphalt quads per texture and layer as a Phaser-free model · **Wave:** 4 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Route author
> **I want** the layout of objects to read the same ground blocks and the same ground line
> **So that** plants stand on the right ground and nothing floats or shows through a hill
>
> — `spec.md §4, US-08, verbatim` · full text: [spec.md](../spec.md)

This task hands the renderer the segments to draw and hands later objects the height and the clip line that hides them behind a crest.

## Inlined context

> **Chosen:** Option 1. An object keeps its own projected ground and is cut where the line crosses it. The same walk marks the segments that are hidden, so the renderer does not draw them (ADR-0001).
>
> — `adr/0003-give-objects-the-road-height-and-a-per-frame-ground-line.md, Decision outcome, verbatim` · full text: [ADR-0003](../adr/0003-give-objects-the-road-height-and-a-per-frame-ground-line.md)

> ├── road-frame.ts        computeFrame(profile, position) → projected segments near→far with the running ground line (ADR-0003)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> │                        roadHeightAt(profile, distance); groundLineAt(frame, distance)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> | R4. `DriveState` has no distance along the route and no sideways offset yet (until the road is driven); the backdrop is built against the input `{distance, offset}` of spec §3 | Medium | the visual test mode scripts the position; the later driving step supplies it | Tech Lead |
>
> — `sad.md §11, R4, verbatim` · full text: [sad.md](../sad.md)

> Where does the camera sit when a route has one or three lanes (`docs/scene-rules.md` Part 1 gives only the seat 1.35 m right of the centre for two lanes, and `route-schema` accepts any lane count from one)? Default now: the seat is in the right lane at the same distance from the lane's left edge as for two lanes. — owner: Product owner, due: before `/sdd:design scene-backdrop`
>
> — `spec.md §8, open question (default applies), verbatim` · full text: [spec.md](../spec.md)

> **Default values:** eye height 1.25 m; seat 1.35 m right of the road centre (left side of the right lane); horizontal field of view 70°; horizon at mid-screen; 16:9 frame.
>
> — `docs/scene-rules.md` Part 1, camera, verbatim · full text: [scene-rules.md](../../../scene-rules.md)

> The prototype projects with `sc = depth / z`, `x = W/2 + sc·(xw − seat)·W/2`, `y = horizon − sc·(yw − camY)·W/2`, `depth = 1 / tan(FOV/2)`, accumulating the lateral offset segment by segment, drawing 1,600 segments (3.2 km).
>
> — `prototypes/scene-renderer/scene.html`, `render()`, abridged · full text: the prototype

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** a route whose skeleton has a left bend and a right bend of different sharpness, a stretch that climbs, a stretch that drops and a straight, with two lanes
> **When** the Player looks at the scene at a place in each of these stretches
> **Then** the road bends to the left or to the right as sharply as the stretch says, rises or falls as the stretch says, shows two lanes of the route's lane width, and a bend that starts right in front of the car is seen to start there (the easing window of a join begins at the stretch border, never before it)
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-18 (US-08) — cross-context

> **Given** a place beside the road at a distance behind a crest, and another on the near side of the same crest
> **When** the backdrop is asked for the ground there
> **Then** it gives for both places the height of the road at their distance, and separately the ground line, a clip line worked out again for each frame from the camera, so that anything the later layout puts behind the crest is cut by the line (cut, not moved), stands on the ground and never floats; scene-objects checks the objects themselves
>
> — `spec.md §5, AC-18, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `computeFrame(profile, {distance, offset?})` → projected segments near to far with the running highest screen line and a hidden flag; no offset means the seat
- [ ] `roadHeightAt(profile, distance)` and `groundLineAt(frame, distance)`
- [ ] Tests: flat road, a crest hides what is behind it, a near-side point stands on the road height, bend direction, one and three lanes

## Edge cases

| Case | Behaviour |
|---|---|
| Segment partly behind a crest | not marked hidden |
| Position near the finish | nothing is projected past the finish as road; the ground continues to 3.2 km |
| Distance below the first segment | clamped, no division by zero |

## Definition of Done

- [ ] Tests show height and ground line for a place behind and before the same crest
- [ ] The frame is a pure function of the profile and the position
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
