---
id: T7
title: "Compute the route version from the canonical form (cyrb53)"
layer: "domain"
deps: ["T1"]
blocks: ["T5", "T9"]
acs: ["AC-17"]
files_hint: ["src/core/route/route-version.ts", "src/core/route/route-version.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T7 — Compute the route version from the canonical form (cyrb53)

## Place in the sequence

- **Blocked by:** T1 — Define the route types, the value lists and the named constants · **Blocks:** T5 — Check settlements and landscape zones, merge village zones, attach the version, T9 — Write the first complete route file and check every committed route · **Wave:** 2 (after its deps).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** my best run to remain only while the road is unchanged
> **So that** the best-run ring always shows a real earlier drive on this road
>
> — `spec.md §4, US-08, verbatim` · full text: [spec.md](../spec.md)

This task makes the saved best run stay valid exactly as long as the driven road is unchanged.

## Inlined context

> **Chosen:** Option 1. The canonical form is this text, with no spaces or line breaks: `lanes=<n>;`, then per stretch `S<length>,<turn>,<radius or ->,<slope>,<height or ->;` (a `-` stands for the absent radius or height of a `none`), then per damage-level zone `Z<from>,<to>,<level>;`; numbers are written with JavaScript `String(n)`. The version is `r1-` followed by 14 hexadecimal characters, zero-padded, of the 53-bit cyrb53 hash (a small non-cryptographic string hash) with seed 0, written out in `route-version.ts`. `r1` names the canonical form, so a deliberate change of the form shows in the saved text. A unit test pins the first route's version as a golden value, and one test per edit kind in spec AC-17 checks moved and unmoved versions.
>
> — `adr/0001, Decision outcome «Chosen», verbatim` · full text: [0001-compute-the-route-version-as-a-hash-of-a-canonical-form-of-the-driving-fields.md](../adr/0001-compute-the-route-version-as-a-hash-of-a-canonical-form-of-the-driving-fields.md)

> | Route version | `r1-` plus 14 hex characters (zero-padded) of the cyrb53 hash with seed 0 of the canonical text: `lanes=<n>;`, then per stretch `S<length>,<turn>,<radius or ->,<slope>,<height or ->;`, then per damage zone `Z<from>,<to>,<level>;`, numbers as plain decimal text (JavaScript `String(n)`); the prefix `r1` names the canonical form | ADR-0001 |
>
> — `sad.md §8, «Route version», verbatim` · full text: [sad.md](../sad.md)

> | R2. Changing the version's canonical form drops every player's best time | High | the `r1` prefix names the form; a change needs a new ADR that supersedes ADR-0001 and accepts the loss; a golden-value test pins the first route's version | Tech Lead |
>
> — `sad.md §11, R2, verbatim` · full text: [sad.md](../sad.md)

> **Hard rule:** the canonical form and the `r1` prefix are fixed — saved best runs in players' browsers are keyed on the version; a change needs a new ADR that supersedes ADR-0001 and accepts the loss.
>
> — `sad.md §1 and §11 R2, abridged` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface. Functions this task adds: `canonicalForm(route)` and `routeVersion(route)` → `r1-` + 14 zero-padded hex characters of cyrb53 (seed 0); takes the route without its `version`.

## Acceptance criteria

### AC-17 — cross-context

> **Given** a route file and its route version
> **When** the Route author changes a stretch's length, bend or climb or drop, the lane count, or a damage-level zone
> **Then** the route version changes, and it does not change when only a place name, a settlement name, a settlement's range, a landscape kind or the order of the written fields is changed, because in this feature the route version covers what changes how the road drives and the road's quality and nothing else; the later layout of objects extends the route version with the objects the car can touch
>
> — `spec.md §5, AC-17, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Write `canonicalForm`: `lanes=<n>;`, then `S<length>,<turn>,<radius or ->,<slope>,<height or ->;` per stretch, then `Z<from>,<to>,<level>;` per damage zone; numbers via `String(n)` — `src/core/route/route-version.ts`
- [ ] Write cyrb53 (seed 0), 53-bit result as 14 zero-padded hex characters, prefixed `r1-` — `src/core/route/route-version.ts`
- [ ] One test per AC-17 edit kind: stretch length, bend, climb/drop, lane count, damage zone move the version; place name, settlement name and range, landscape kind, field order do not — `src/core/route/route-version.test.ts`
- [ ] Pin a golden value for a small fixed route in the test (the first route's golden value is pinned in T9) — `src/core/route/route-version.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Version of a hash below 14 hex digits | Zero-padded to 14 |
| Radius or height absent on a `none` bend or slope | Written as `-` in the canonical text |
| Settlement range changed, landscape kind changed | Version unchanged, because the canonical form does not contain them (AC-17) |

## Definition of Done

- [ ] Test for AC-17 passes in both directions (moved and unmoved)
- [ ] Golden-value test pins the canonical text and the version of a fixed route
- [ ] `npm run lint` and `npm test` clean
- [ ] every Hard Rule inlined above still holds
