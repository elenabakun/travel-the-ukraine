---
id: T6
title: "Make the art step read sizes from the list and write outlines"
layer: "infra"
deps: ["T1", "T5"]
blocks: ["T7", "T8", "T9"]
acs: ["AC-03", "AC-05"]
files_hint: ["scripts/art.mjs", "src/content/objects/outlines.json", "public/assets/sprites.json", "public/assets/images"]
owner: "Tech Lead"
estimate: "M"
context_budget: "S"
status: "todo"
step: ""
---

# T6 — Make the art step read sizes from the list and write outlines

## Place in the sequence

- **Blocked by:** T1 — Make an outline from the opacity of a picture, T5 — Write the object list for all 34 kinds · **Blocks:** T7 — Test the shipped list, outlines and solid parts over all 34 objects, T8 — Load and check the object list when the game starts, T9 — Record the object list conventions in the repo documents · **Wave:** 4.
- **Lane:** own lane.

## Why (user story)

> **As an** Art author
> **I want** the outline and the solid part of each object made from the opaque pixels of its picture
> **So that** I never draw a hitbox by hand and the solid part follows what I painted
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

Preparing the art now produces the outlines the game ships.

## Inlined context

> `art.mjs` resizes a picture again when its pixel size differs from what the list's size asks for, not only when its source is newer, and computes the outline from the written WebP. It imports `outline.ts` directly. `sprites.json` drops its `sprites` array and keeps the rest.
>
> — `sad.md §5, abridged` · full text: [sad.md](../sad.md)

> The art step reads the sizes, asks for the outline of each shipped picture and writes the outlines. A picture with no opaque pixel is named with its object kind.
>
> — `sad.md §6, flows «prepare the art» and «make an outline», abridged` · full text: [sad.md](../sad.md)

> Art changed without an art run leaves stale outlines: the recompute test and the pixel-size comparison fail CI.
>
> — `sad.md §11, abridged` · full text: [sad.md](../sad.md)

**Today** (`scripts/art.mjs`): sprite entries come from the prepared `manifest.json` (`m.sprites`), pixels per metre is `2048 / largest side`, `fresh()` compares only times, and `sprites.json` is written with the `sprites` array. The prepared source of `images/objects/tree1.webp` is `sprites/objects/tree1.png` in `../travel-art-prepared/`. The private repository is not edited; its `sprites` entries are simply no longer read.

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

### AC-05 (US-02) — domain invariant

> **Given** the picture the game ships
> **When** the art is prepared twice
> **Then** both preparations give the same outline pixel for pixel, the outline and the solid part are measured in metres and do not change with the distance at which the object is drawn, and the outline the game uses is the one that was tested
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `art.mjs`: take sprites from `src/content/objects/objects.json`; keep the density rule and the upscaling guard
- [ ] `art.mjs`: rebuild a picture whose pixel size is not the expected one
- [ ] `art.mjs`: decode each written WebP, call `outlineFromAlpha`, write `outlines.json` as `{ "<id>": outline }` with stable content; fail naming the kind if empty
- [ ] Run `npm run art`; check that no sprite picture changed and commit `outlines.json` and `sprites.json`

## Edge cases

| Case | Behaviour |
|---|---|
| Second run with nothing changed | No file changes |
| Picture with no opaque pixel | The step fails, naming the kind |
| Node older than 22.18 | The step cannot import the `.ts` file |

## Definition of Done

- [ ] Two runs of `npm run art` in a row leave `git status` unchanged after the first
- [ ] `outlines.json` has 34 keys
- [ ] `sprites.json` has no `sprites` array; `sprite_px_per_metre` is unchanged
- [ ] every Hard rule inlined above still holds
- [ ] `npm run lint` and `npm test` pass
