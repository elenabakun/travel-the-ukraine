---
id: T15
title: "Correct the documents the spec supersedes: the road word follows the damage-level zone"
layer: "docs"
deps: []
blocks: []
acs: ["AC-05"]
files_hint: ["docs/features/welcome-screen/spec.md", "docs/onboard-computer.md", "docs/features/route-schema-draft/spec.md"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T15 — Correct the documents the spec supersedes: the road word follows the damage-level zone

## Place in the sequence

- **Blocked by:** none · **Blocks:** none (a leaf of the graph) · **Wave:** 1 (no dependencies, can start at once).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** the road ahead coloured by how good it is
> **So that** I can choose my speed before a bad stretch
>
> — `spec.md §4, US-02, verbatim` · full text: [spec.md](../spec.md)

This task makes the older documents agree with the decision that road quality follows the damage-level zone, so no document still says the count of holes and humps decides it.

## Inlined context

> Decision override: road quality follows the damage-level zone and replaces the count of holes and humps per 100 metre segment — rationale: the map is built from the first level of the route description only, and with the scene-rule spacings a good zone always scored so-so by the count, so green never appeared. This rule therefore supersedes the segment rule in the start-screen road word of the welcome-screen spec (AC-02) and in `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1, and the navigator line of route-schema-draft AC-22.
>
> — `spec.md §1, decision override, verbatim` · full text: [spec.md](../spec.md)

> | R4. The documents superseded by the spec still say the road word follows the count of holes and humps: welcome-screen AC-02, `docs/onboard-computer.md` §5, §6.2, §6.3, §12, §13 O1, and route-schema-draft AC-22 | Medium | one task of this feature corrects them in a commit of its own, apart from the code (spec §8 question 6, accepted) | Tech Lead |
>
> — `sad.md §11, R4, verbatim` · full text: [sad.md](../sad.md)

> - [ ] When are the documents that this spec supersedes corrected: the welcome-screen spec AC-02, `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1, and route-schema-draft AC-22 with its open question on the navigator score? Default now: they stay unchanged until a follow-up edit. — owner: Tech Lead, due: before `/sdd:design navigator`
>
> — `spec.md §8, open question 6, verbatim` · full text: [spec.md](../spec.md)

> | Internationalisation | every player-facing string from `uk.json` and `en.json`; village names come from the route skeleton in both languages; the shape and colours never depend on the language | architecture map §Text / i18n; spec AC-11 |
>
> — `sad.md §8, Crosscutting, Internationalisation, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-05 (US-02) — cross-context

> **Given** the Route author changes the distance range or the damage level of a zone in the route description
> **When** the route is loaded again
> **Then** the map colours, the warning and the road quality word of the start screen all follow the changed zone, and they never change when only individual holes or objects of the route change
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Welcome-screen spec AC-02: the road word follows the damage-level zones (15% and 40% of the length), not the count per 100 m segment — `docs/features/welcome-screen/spec.md`
- [ ] `docs/onboard-computer.md` §5, §6.2, §6.3, §12, §13 O1: same correction; also map the `nav.*` string keys of §10 to the new key families `map.*`, `ahead.*`, `legend.*`, `warning.*` (T7) — `docs/onboard-computer.md`
- [ ] Route-schema-draft AC-22 and its open question on the navigator score: the navigator reads the zones — `docs/features/route-schema-draft/spec.md`
- [ ] One commit of its own, apart from the code (risk R4)

## Edge cases

| Case | Behaviour |
|---|---|
| a document says the segment count in a sentence not listed here | search for «100» and «segment» in the three files and correct or flag it |
| spec writing style | specs stay self-contained, testable requirements with no decision history |

## Definition of Done

- [ ] a search for the per-segment rule in the three files finds no remaining statement of it
- [ ] the text agrees with `spec.md` §1 decision override
- [ ] committed apart from code
