---
id: T5
title: "Write the object list for all 34 kinds"
layer: "infra"
deps: ["T2"]
blocks: ["T6"]
acs: ["AC-01", "AC-07"]
files_hint: ["src/content/objects/objects.json", "src/core/object/object-list-content.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T5 — Write the object list for all 34 kinds

## Place in the sequence

- **Blocked by:** T2 — Check the object list and report every mistake · **Blocks:** T6 — Make the art step read sizes from the list and write outlines · **Wave:** 3.
- **Lane:** own lane.

## Why (user story)

> **As an** Art author
> **I want** to state in one list what each object is: its names, group, picture, size, and whether it moves
> **So that** every part of the game reads the same definition
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

The data itself: one entry for each of the 34 pictures.

## Inlined context

> One hand-written object list in the game content — `src/content/objects/objects.json` holds names, group, picture, size, ground point, flags, solidity, damage rating and route-version mark.
>
> — `sad.md §4, choice 1, verbatim` · full text: [sad.md](../sad.md)

> `bush` and `bush2` form the group `bush`.
>
> — `sad.md §4, tactical choices, abridged` · full text: [sad.md](../sad.md)

> Which solidity, damage rating and route-version mark does each of the 34 objects finally have? Default now: provisional values are set in this feature and reworked by the later features.
>
> — `spec.md §8, verbatim` · full text: [spec.md](../spec.md)

**Sources.** Ids, sizes, `lies_flat` and pictures: copy from the `sprites` array of `public/assets/sprites.json` (34 entries, before T6 removes it). Groups: its `kind`, except `bush`, `bush2` → `bush`. `moving`: `dynamic` for `vehicle`, `static` for all others. Names in Ukrainian and English: propose them; the Product owner corrects.

**Provisional values** (starting points from `docs/game-design.md` §1; the Product owner corrects):

| Kinds | solid | damage_rating | route_version |
|---|---|---|---|
| `grass*`, `stubble` | false | 0 | false |
| `cerial`, `sunflowers` | false | 0 | true |
| `bush*` | true | 10 | true |
| `tree*` | true | 80 | true |
| `house*`, `church` | true | 100 | true |
| vehicles | true | 60 | false |
| small holes and humps (width under 1.4 m for holes, under 2.8 m for humps) | false | 1 | true |
| other holes and humps | false | 100 | true |

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** an Art author adds an entry with a name in Ukrainian and in English, a group, a picture, a width and a height in metres, a ground point at the bottom centre of the picture, static or dynamic, solid or not, a damage rating, whether the route version covers it and, for an object that lies in the road, a lying-flat mark
> **When** the object list is checked
> **Then** it is accepted, and an entry without a lying-flat mark is a standing object
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-07 (US-03) — happy path

> **Given** an Art author states for one object that it is solid, with a damage rating of 70, and for another that it is not solid, with a damage rating of 5
> **When** the object list is checked
> **Then** both are accepted, and each keeps its solidity and rating
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `objects.json`: 34 entries in the format of T2
- [ ] `object-list-content.test.ts`: the list parses with a one-pixel stand-in outline per kind, holds 34 kinds, both names each

## Edge cases

| Case | Behaviour |
|---|---|
| A size differs from the picture list | Keep the picture list value; a change of size is a separate decision |
| Sizes of sprites with no `lies_flat` | Leave the field out: a standing object |

## Definition of Done

- [ ] `object-list-content.test.ts` passes with 34 kinds
- [ ] The Product owner has been shown the provisional values
- [ ] every Hard rule inlined above still holds
- [ ] `npm run lint` and `npm test` pass
