---
id: T3
title: "Work out the hard and light solid parts for a car height"
layer: "domain"
deps: ["T1"]
blocks: ["T4"]
acs: ["AC-04"]
files_hint: ["src/core/object/solid-part.ts", "src/core/object/solid-part.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "todo"
step: ""
---

# T3 — Work out the hard and light solid parts for a car height

## Place in the sequence

- **Blocked by:** T1 — Make an outline from the opacity of a picture · **Blocks:** T4 — Answer what an object kind is, with its parts in metres · **Wave:** 2.
- **Lane:** own lane.

## Why (user story)

> **As an** Art author
> **I want** the outline and the solid part of each object made from the opaque pixels of its picture
> **So that** I never draw a hitbox by hand and the solid part follows what I painted
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

The rules that cut an outline into what hits hard and what hits lightly.

## Inlined context

> The stored outline of a kind holds the picture's width and height in pixels and, for each row from the top, pairs of start and end columns. Metres follow from the entry's size: a pixel is `width_m / width` wide and `height_m / height` high, and the ground point is the bottom centre. A row lies within a height only when its whole height does.
>
> — `sad.md §5, «stored outline», verbatim` · full text: [sad.md](../sad.md)

> Option 3. An object lying flat in the road keeps its whole outline as its hard part. For a standing object the height is an input: the car's height (1.5 m by default), at least 2.5 m for a building. A tree's trunk is followed upward from the lowest row above 0.8 m: it starts at the widest run there, each side moves outward by at most 1 pixel per row, it is never wider than at its start, and below the start it keeps the same columns. The trunk is hard; the other solid pixels of the tree are light. Every other object is wholly hard.
>
> — `ADR-0003, decision outcome, verbatim` · full text: [0003-derive-hard-and-light-solid-parts-at-load-from-the-outline-and-the-car-height.md](../adr/0003-derive-hard-and-light-solid-parts-at-load-from-the-outline-and-the-car-height.md)

**The trunk walk in full (as tried on the four trees on 2026-12-29).** Let `r = height_m / height`; row `y` is within height `h` when `(height - y) * r <= h`. Start row: the lowest row that is **not** within 0.8 m. `base` = its widest run; `max` = its width. Going up from the start row, with `prev` = the last hard run: take the row's run with the largest overlap with `prev`; stop if none overlaps. `lo = max(run.start, prev.start - 1)`, `hi = min(run.end, prev.end + 1)`; if `hi - lo > max`, set `lo = max(run.start, round(mid(prev) - max / 2))`, `hi = min(run.end, lo + max)`. Below the start row the hard pixels are the opaque pixels within the columns of `base`. Light = solid pixels that are not hard.

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-04 (US-02) — domain invariant

> **Given** an object with an outline
> **When** its solid part is worked out for a car height (1.5 metres for the player's car, a default value that may be tuned)
> **Then** a standing object's solid part is the outline within that height above the ground, where a building uses at least 2.5 metres (a default value that may be tuned); an object that lies flat has its whole outline as its solid part; the hard part is the whole solid part, except for a tree, whose hard part is only its trunk and whose light part is its branches and its roots (the roots lie below 0.8 metres, a default value that may be tuned); and no solid part holds a transparent pixel or, for a standing object, anything above its height
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `solid-part.ts`: `CAR_SOLID_HEIGHT_M = 1.5`, `BUILDING_MIN_SOLID_HEIGHT_M = 2.5`, `TREE_ROOT_HEIGHT_M = 0.8`
- [ ] `solid-part.ts`: `solidParts(outline, { heightM, group, liesFlat }, carHeightM)` returns `{ hard: number[][], light: number[][] }` in the run format of the outline
- [ ] `solid-part.test.ts`: small hand-made outlines for flat, building, other standing and tree (leaning trunk, hanging branch, roots), and a test per constant

## Edge cases

| Case | Behaviour |
|---|---|
| Flat object | Whole outline hard, light empty, car height ignored |
| Car taller than 2.5 m at a building | The car height is used |
| Object lower than the car | Whole outline solid |
| Tree trunk ends below the car height (gap) | The walk stops; the rows above are light |
| Tree with no run in the start row | Everything solid is light; the shipped trees must not reach this (T7) |

## Definition of Done

- [ ] `solid-part.test.ts` passes
- [ ] Each of the three constants has a test
- [ ] Hard and light never overlap, and together hold only outline pixels within the solid height
- [ ] every Hard rule inlined above still holds
- [ ] `npm run lint` and `npm test` pass
