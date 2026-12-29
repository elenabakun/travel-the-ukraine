---
id: T7
title: "Test the shipped list, outlines and solid parts over all 34 objects"
layer: "tests"
deps: ["T4", "T6"]
blocks: []
acs: ["AC-03", "AC-04", "AC-05", "AC-08"]
files_hint: ["src/core/object/shipped-objects.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "M"
status: "todo"
step: ""
---

# T7 — Test the shipped list, outlines and solid parts over all 34 objects

## Place in the sequence

- **Blocked by:** T4 — Answer what an object kind is, with its parts in metres, T6 — Make the art step read sizes from the list and write outlines · **Blocks:** — · **Wave:** 5.
- **Lane:** own lane.

## Why (user story)

> **As an** Art author
> **I want** the outline and the solid part of each object made from the opaque pixels of its picture
> **So that** I never draw a hitbox by hand and the solid part follows what I painted
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Proof that what ships matches what was painted.

## Inlined context

> **QG-1.** a test recomputes every outline from the committed pictures and compares it with `outlines.json`; it runs on the developer's machine and in CI, which are the 2 machines.
> **QG-2.** 0 solid pixels with opacity of 127 or less, and 0 above the solid height for standing objects (the car height, 1.5 m by default; at least 2.5 m for buildings).
>
> — `sad.md §10, abridged` · full text: [sad.md](../sad.md)

> The trunk rule can follow a hanging branch on a new tree picture: a test on the four trees; look at the split of every new tree before it ships.
>
> — `sad.md §11, abridged` · full text: [sad.md](../sad.md)



**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 (US-02) — happy path

> **Given** a picture of a tree with a wide crown and transparent corners
> **When** the art is prepared
> **Then** the object gets an outline made only from the pixels whose opacity is above 127 of 255 (a default value that may be tuned), the image rectangle stays the whole area of the picture, and the outline is a different, smaller shape than the rectangle
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-04 (US-02) — domain invariant

> **Given** an object with an outline
> **When** its solid part is worked out for a car height (1.5 metres for the player's car, a default value that may be tuned)
> **Then** a standing object's solid part is the outline within that height above the ground, where a building uses at least 2.5 metres (a default value that may be tuned); an object that lies flat has its whole outline as its solid part; the hard part is the whole solid part, except for a tree, whose hard part is only its trunk and whose light part is its branches and its roots (the roots lie below 0.8 metres, a default value that may be tuned); and no solid part holds a transparent pixel or, for a standing object, anything above its height
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05 (US-02) — domain invariant

> **Given** the picture the game ships
> **When** the art is prepared twice
> **Then** both preparations give the same outline pixel for pixel, the outline and the solid part are measured in metres and do not change with the distance at which the object is drawn, and the outline the game uses is the one that was tested
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-08 (US-04) — error

> **Given** an entry with a width or height of zero or less, a damage rating outside 0 to 100, or a picture with no opaque pixel
> **When** the object list is checked
> **Then** the check rejects it, names the object kind, the field and what is wrong, and repairs nothing by itself
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `shipped-objects.test.ts`: parse the real `objects.json` and `outlines.json`
- [ ] Recompute each outline from its WebP with `sharp` and compare run for run
- [ ] Purity: for car heights 1.5 and 3.2, every hard and light pixel is opaque and within the solid height
- [ ] Each picture's pixel size matches its list size times `sprite_px_per_metre` (±1 px)
- [ ] For `tree1`–`tree4`: hard is not empty, light is not empty, no hard row is wider than the trunk at its start

## Edge cases

| Case | Behaviour |
|---|---|
| Outline edited by hand or stale | The comparison fails, naming the kind |
| Size changed without an art run | The pixel-size check fails |

## Definition of Done

- [ ] `shipped-objects.test.ts` passes for all 34 kinds
- [ ] Changing one number in `outlines.json` makes it fail
- [ ] CI installs `sharp` and passes (seen after a push)
- [ ] every Hard rule inlined above still holds
- [ ] `npm run lint` and `npm test` pass
