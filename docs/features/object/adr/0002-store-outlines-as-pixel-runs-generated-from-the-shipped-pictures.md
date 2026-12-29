---
status: Accepted
owner: "Tech Lead"
reviewers: []
updated_at: "2026-12-29"
feature_size: "M"
ticket: ""
---

# 0002 — Store outlines as pixel runs generated from the shipped pictures

- **Status:** Accepted
- **Date:** 2026-12-29
- **Deciders:** Product owner and Tech Lead (one person), with Claude

## Context

Each object needs an outline made from the pixels with opacity above 127, the same on every preparation, and the game must use the outline that was tested (spec AC-03, AC-05). `collision` will be built on the stored form.

## Decision drivers

- 0 differing pixels between 2 preparations (spec §6).
- 0 solid pixels with opacity of 127 or less (spec §6).
- The outline is made when the art is prepared (spec AC-03).

## Considered options

1. **Pixel runs** — for each pixel row, the start and end of every opaque stretch.
2. **Bitmask** — one bit per pixel, packed and text-encoded.
3. **Simplified polygons** — corner points kept inside the opaque area.

## Decision outcome

**Chosen:** Option 1. The art step computes the runs from the committed WebP and writes `src/content/objects/outlines.json`; a test recomputes them in CI. It is exact to the pixel. A bitmask is equally exact but is about 1 MB before encoding and unreadable in a review; polygons cut off branches and blades.

## Consequences

**Positive**
- Exact, and verifiable without the private repository.
- A hit test compares intervals row by row.
- The alpha channel of the shipped WebP is lossless (`alpha_q 100`, https://developers.google.com/speed/webp/docs/cwebp).

**Negative**
- About 320 KB of generated JSON, 78 KB gzipped (measured 2026-12-29 over the 34 pictures).
- A change of art rewrites large parts of the file.

**Neutral**
- A change of the stored form later means regenerating the file and changing its readers.

## Links

- Spec: [[../spec.md]]
- SAD: [[../sad.md]] §4
- Related ADR: [[0003-derive-hard-and-light-solid-parts-at-load-from-the-outline-and-the-car-height]]
