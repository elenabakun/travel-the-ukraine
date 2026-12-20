---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "S"
ticket: "docs/features/route-schema/spec.md US-11, AC-23"
---

# 0002 — Parse each route file once into one normalised route in core

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Product owner, Claude (design session)

## Context

Three consumers come next: the navigator map (roadmap step 12), the first scene (step 2) and the layout of objects. All of them need «what is at distance d»: the stretch, the damage level, the landscape kind on each side, the settlement. Spec US-11 and AC-23 require that the map and the scene put the start of a settlement, a damage-level zone and a landscape zone at the same distance, and that the object layout uses the same distances without conversion. Today `src/core/route-summary.ts` parses only the names, the length and the damage zones for the start screen.

## Decision drivers

- Spec US-11 and AC-23: one measure of distance for every consumer.
- Spec AC-12: the village zones are the settlements, with no second description; the landscape of a side is the written zones plus the village zones.
- Architecture map: route parsing and validation live in `core`; `core` has no registry, builders or repositories.
- Boot.ts, `start-screen.ts` and `best-time.ts` already read `RouteSummary` (id, version, length, names, zones).

## Considered options

1. **One parsed `Route` in `core`**: `parseRoute(fileName, raw)` returns a normalised route (each stretch with its start and end, the merged landscape zones per side, the version) and pure lookups by distance; `RouteSummary` becomes a thin view of it.
2. **Each consumer reads the JSON itself.**
3. **Keep the summary parser and add a second parser for the road.**

## Decision outcome

**Chosen:** Option 1. It is the only option where every consumer gets the same distances by construction. The parse step does all the arithmetic once: it adds the stretch lengths into start and end distances, merges the settlements into both sides' landscape zones in order, and checks coverage and order. The lookups (`stretchAt`, `damageLevelAt`, `landscapeAt(side)`, `settlementAt`) use the half-open ranges of SAD §8. `route-summary.ts` keeps its exported shape and derives it from the route, so `Boot.ts`, `start-screen.ts` and `best-time.ts` change only at the import.

Option 2 puts the stretch arithmetic in three places, the divergence US-11 exists to prevent. Option 3 leaves two validators with two sets of error messages for one file.

## Consequences

**Positive**
- One file, one parser, one error format; the navigator, scene and layout share the lookups and their tests.
- The stand-in parser and its field checks are removed.

**Negative**
- The summary's stand-in file shape changes: `names.from/to`, `version` and `lengthMetres` leave the file and come from the settlements, the version hash and the stretch sum, so `sosonka-hai.json` is rewritten and the stand-in tests are replaced.
- The parsed route is larger than the summary; for about 40 stretches this is a few kilobytes in memory.

**Neutral**
- The later object layout adds its objects next to the route in its own feature; the lookups do not change.

## Links

- Spec: [[../spec.md]] US-11, AC-12, AC-23
- SAD: [[../sad.md]] §4, §5
- Related ADR: [[0001-compute-the-route-version-as-a-hash-of-a-canonical-form-of-the-driving-fields]] (the version is part of the parsed route)
