---
id: T1
title: "Make an outline from the opacity of a picture"
layer: "domain"
deps: []
blocks: ["T2", "T3", "T6"]
acs: ["AC-03", "AC-05"]
files_hint: ["src/core/object/outline.ts", "src/core/object/outline.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T1 — Make an outline from the opacity of a picture

## Place in the sequence

- **Blocked by:** — · **Blocks:** T2 — Check the object list and report every mistake, T3 — Work out the hard and light solid parts for a car height, T6 — Make the art step read sizes from the list and write outlines · **Wave:** 1.
- **Lane:** own lane.

## Why (user story)

> **As an** Art author
> **I want** the outline and the solid part of each object made from the opaque pixels of its picture
> **So that** I never draw a hitbox by hand and the solid part follows what I painted
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

The function that turns the opacity values of a picture into pixel runs, used by both the art step and the tests.

## Inlined context

> The stored outline of a kind holds the picture's width and height in pixels and, for each row from the top, pairs of start and end columns. Metres follow from the entry's size: a pixel is `width_m / width` wide and `height_m / height` high, and the ground point is the bottom centre. A row lies within a height only when its whole height does.
>
> — `sad.md §5, «stored outline», verbatim` · full text: [sad.md](../sad.md)

> `src/core/object/outline.ts` — `outlineFromAlpha()`: alpha bytes to pixel runs; imports nothing, so Node can run it. `scripts/art.mjs` imports it directly (Node 22.18 or newer).
>
> — `sad.md §5, decomposition, abridged` · full text: [sad.md](../sad.md)

> Store outlines as pixel runs generated from the shipped pictures: 0 differing pixels between 2 preparations; 0 solid pixels with opacity of 127 or less.
>
> — `ADR-0002, decision drivers, abridged` · full text: [0002-store-outlines-as-pixel-runs-generated-from-the-shipped-pictures.md](../adr/0002-store-outlines-as-pixel-runs-generated-from-the-shipped-pictures.md)

> **Hard rule:** the picture decoder may not install in CI, which skips install scripts: prove it in the first task; this is not verified yet.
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

### AC-05 (US-02) — domain invariant

> **Given** the picture the game ships
> **When** the art is prepared twice
> **Then** both preparations give the same outline pixel for pixel, the outline and the solid part are measured in metres and do not change with the distance at which the object is drawn, and the outline the game uses is the one that was tested
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `outline.ts`: `OPACITY_LIMIT = 127`; `type Outline = { width: number; height: number; rows: number[][] }`, each row `[start, end, start, end, …]`, end exclusive, rows from the top
- [ ] `outline.ts`: `outlineFromAlpha(alpha, width, height)` takes one byte per pixel; erasable TypeScript only, no imports, so Node runs it as is
- [ ] `outline.test.ts`: transparent corners, 127 versus 128, several runs in a row, empty picture, the same input twice
- [ ] `outline.test.ts`: decode one committed tree WebP from `public/assets/images/objects/` with `sharp` and check its outline is smaller than the image rectangle (proves the decoder in CI)

## Edge cases

| Case | Behaviour |
|---|---|
| Opacity exactly 127 | Not part of the outline |
| No opaque pixel | Every row is empty; the check in T2 refuses it |
| Run reaches the right edge | Ends at `width` |

## Definition of Done

- [ ] Unit tests of `outline.test.ts` pass
- [ ] `OPACITY_LIMIT` is a named constant with its own test
- [ ] `node -e "import('./src/core/object/outline.ts')"` loads the file
- [ ] every Hard rule inlined above still holds
- [ ] `npm run lint` and `npm test` pass
