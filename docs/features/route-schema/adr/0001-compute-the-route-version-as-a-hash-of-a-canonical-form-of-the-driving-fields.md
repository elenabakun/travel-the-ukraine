---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "S"
ticket: "docs/features/route-schema/spec.md AC-17, AC-18, US-08"
---

# 0001 — Compute the route version as a hash of a canonical form of the driving fields

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Product owner, Claude (design session)

## Context

A saved best run is stored per route with the route's version, and the start screen and the navigator show the best time and the ring only when the saved version equals the route's (spec AC-18). Spec AC-17 says the version changes when a stretch's length, bend or climb or drop, the lane count or a damage-level zone changes, and does not change for a place name, a settlement's name or range, a landscape kind or the order of written fields. Today the stand-in carries a hand-written string (`stand-in-1`), which the glossary forbids ("NOT a number the author raises by hand").

## Decision drivers

- Spec AC-17 fixes exactly which edits move the version and which do not.
- The saved versions sit in players' browsers (`travel.best.<routeId>`), so the method cannot be changed later without dropping every best time.
- `src/core/` is pure and synchronous (repo ADR-0003); the version is read by `best-time.ts`, a plain function.
- The later object layout "extends the route version with the objects the car can touch" (spec AC-17), so the canonical form must be extendable.

## Considered options

1. **A synchronous 53-bit hash of a canonical text form** of the lane count, the stretches and the damage-level zones, in fixed order.
2. **SHA-256 of the same canonical form** through the browser's `crypto.subtle`.
3. **A hash of the raw file text.**

## Decision outcome

**Chosen:** Option 1. The canonical form is this text, with no spaces or line breaks: `lanes=<n>;`, then per stretch `S<length>,<turn>,<radius or ->,<slope>,<height or ->;` (a `-` stands for the absent radius or height of a `none`), then per damage-level zone `Z<from>,<to>,<level>;`; numbers are written with JavaScript `String(n)`. The version is `r1-` followed by 14 hexadecimal characters, zero-padded, of the 53-bit cyrb53 hash (a small non-cryptographic string hash) with seed 0, written out in `route-version.ts`. `r1` names the canonical form, so a deliberate change of the form shows in the saved text. A unit test pins the first route's version as a golden value, and one test per edit kind in spec AC-17 checks moved and unmoved versions.

Option 2 makes the version asynchronous (`crypto.subtle.digest` returns a promise, https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest), which pushes a promise through `core` and `best-time.ts` for a collision risk that does not exist on a route of a few thousand metres. Option 3 moves the version for a renamed place or a reordered field, which AC-17 forbids.

## Consequences

**Positive**
- The version is a pure synchronous function of the driven road; `best-time.ts` stays unchanged in shape.
- Editing a name, a settlement range or a landscape kind keeps every player's best run.

**Negative**
- A 53-bit hash can in theory collide; for a hand-edited route this is accepted (a collision would show a stale best time once).
- Changing the canonical form later drops every saved best run and needs a new ADR (SAD §11 R2).

**Neutral**
- The stand-in's `stand-in-1` saves are dropped when the first route lands (spec §8 default).
- The object layout adds its objects to the canonical form under a new prefix (`r2`), by its own ADR.

## Links

- Spec: [[../spec.md]] US-08, AC-17, AC-18
- SAD: [[../sad.md]] §4, §8, §11 R2
- Related ADR: [[0002-parse-each-route-file-once-into-one-normalised-route-in-core]] (the parser computes the version)
