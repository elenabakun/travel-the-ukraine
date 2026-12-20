# Epic — route-schema

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Data model:** none (no database) · **API:** none (library module) · **ADRs:** [adr/](../adr/)

## Goal

Ship the route schema: one hand-written route file holds the lane count, the road as stretches with bends and climbs, damage-level zones, landscape zones and settlements, all as whole-metre distances along the road. One parser in `core` checks it, the lookups and the route version make the road repeatable, and the first complete invented route proves a second route needs no code (spec §2).

## Scope

- **In:** `src/core/route/` (types, parser, lookups, version, folder check), the first route file in `src/content/routes/`, the thin summary and Boot wiring, two documentation follow-ups.
- **Out:** holes, humps, trees and every single object; seed and derived files; damage to the car; drawing the road; traffic; a route editor and choosing among routes (spec §3).

## Task map

```mermaid
flowchart LR
    T1["T1 domain"]
    T2["T2 domain"]
    T3["T3 domain"]
    T4["T4 domain"]
    T5["T5 domain"]
    T6["T6 domain"]
    T7["T7 domain"]
    T8["T8 infra"]
    T9["T9 tests"]
    T10["T10 wiring"]
    T11["T11 docs"]
    T1 --> T2
    T2 --> T3
    T3 --> T4
    T4 --> T5
    T7 --> T5
    T1 --> T6
    T1 --> T7
    T5 --> T8
    T5 --> T9
    T6 --> T9
    T7 --> T9
    T8 --> T9
    T9 --> T10
    T5 --> T11
```

Waves: wave 1: T1; wave 2: T2, T6, T7; wave 3: T3; wave 4: T4; wave 5: T5; wave 6: T8, T11; wave 7: T9; wave 8: T10. T2/T6/T7 run in parallel after T1; T3→T4→T5 share `parse-route.ts` and run in one lane; T9 and T10 are coupled (the stand-in file is replaced in T9, the game reads the new format in T10).

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| T1 | [Define the route types, the value lists and the named constants](./route-types-and-constants.md) | domain | — | `route.test.ts` pins `FLAT_STRAIGHT_LIMIT` = 200 and `LANE_WIDTH` = 3.5 and the two value lists |
| T2 | [Parse a route file: identity, lanes, names, whole-file field check](./parse-route-core.md) | domain | T1 | Every AC listed here has a test that asserts its Then, including that the error text contains the file name and the field |
| T3 | [Check stretches: bends, climbs and the flat-straight limit](./parse-stretches.md) | domain | T2 | Tests for AC-04, AC-05, AC-06, AC-06b pass, each rejection naming file and stretch |
| T4 | [Check damage-level zones and their coverage of the route](./parse-damage-zones.md) | domain | T3 | Tests for AC-07, AC-08, AC-11 pass |
| T5 | [Check settlements and landscape zones, merge village zones, attach the version](./parse-settlements-and-landscape.md) | domain | T4, T7 | Tests for AC-09, AC-10, AC-11, AC-12, AC-13 pass |
| T6 | [Add the lookups by distance: stretch, damage level, landscape per side, settlement](./route-lookups.md) | domain | T1 | Test for AC-23 passes with no unit conversion between zone kinds |
| T7 | [Compute the route version from the canonical form (cyrb53)](./route-version.md) | domain | T1 | Test for AC-17 passes in both directions (moved and unmoved) |
| T8 | [Check every route file in a folder, with file names in every error](./check-routes-folder.md) | infra | T5 | Test for AC-15 mechanism passes: a rejected file makes the returned list non-empty |
| T9 | [Write the first complete route file and check every committed route](./first-route-file.md) | tests | T5, T6, T7, T8 | Tests for AC-16, AC-19, AC-21 pass |
| T10 | [Derive the route summary from the parsed route and load it in Boot](./wire-route-into-game.md) | wiring | T9 | Tests for AC-14 (game side), AC-18, AC-22 (welcome screen) pass |
| T11 | [Update the architecture map and the spec follow-up lines](./update-docs.md) | docs | T5 | The two architecture-map passages no longer contradict `parse-route.ts` |

## Risks / Hard rules

- `src/core/` never imports `phaser` (repo ADR-0003); the parser returns a result, never throws, and repairs nothing (SAD §8).
- The route version's canonical form and `r1` prefix are fixed by ADR-0001; changing them drops every saved best time (SAD §11 R2).
- No limit on stretch or zone counts and no range check on sharpness, height or length (spec §8 defaults; SAD R5, R6).
