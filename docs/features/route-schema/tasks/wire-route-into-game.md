---
id: T10
title: "Derive the route summary from the parsed route and load it in Boot"
layer: "wiring"
deps: ["T9"]
blocks: []
acs: ["AC-14", "AC-18", "AC-22"]
files_hint: ["src/core/route-summary.ts", "src/core/route-summary.test.ts", "src/game/scenes/Boot.ts", "src/content/routes/sosonka-hai.json"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T10 — Derive the route summary from the parsed route and load it in Boot

## Place in the sequence

- **Blocked by:** T9 — Write the first complete route file and check every committed route · **Blocks:** — · **Wave:** 8 (after its deps).
- **Lane:** shares `src/content/routes/sosonka-hai.json` with T9 — serialized.

## Why (user story)

> **As a** Route author
> **I want** every invalid file reported with the file name and the field
> **So that** I can fix it before the game is published
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** my best run to remain only while the road is unchanged
> **So that** the best-run ring always shows a real earlier drive on this road
>
> — `spec.md §4, US-08, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** a first route of about three minutes with every kind of road and landscape
> **So that** I can play the game from the first release
>
> — `spec.md §4, US-10, verbatim` · full text: [spec.md](../spec.md)

This task makes the game read the new route: the welcome screen gets names, length, settlements and zones from the parsed route, a failed parse shows only the route-cannot-be-loaded message, and the best-run ring follows the computed version.

## Inlined context

> **Critical flow 1: the game loads the shown route**
>
> ```mermaid
> sequenceDiagram
>     participant Shell as game shell
>     participant Files as route files
>     participant Lib as route module
>     participant Store as localStorage
>     Shell->>Files: import the shown route file
>     Shell->>Lib: parse the file with its name
>     alt a field is wrong
>         Lib-->>Shell: error with file and field
>         Shell-->>Shell: log file and field, show the route-cannot-be-loaded message
>     else the file is valid
>         Lib->>Lib: join stretches into distances, merge village zones, compute the version
>         Lib-->>Shell: one route
>         Shell->>Store: read best run for this route
>         Store-->>Shell: saved version and time
>         Shell->>Shell: show ring and time only when versions match
>     end
> ```
>
> — `sad.md §6, Critical flow 1, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. It is the only option where every consumer gets the same distances by construction. The parse step does all the arithmetic once: it adds the stretch lengths into start and end distances, merges the settlements into both sides' landscape zones in order, and checks coverage and order. The lookups (`stretchAt`, `damageLevelAt`, `landscapeAt(side)`, `settlementAt`) use the half-open ranges of SAD §8. `route-summary.ts` keeps its exported shape and derives it from the route, so `Boot.ts`, `start-screen.ts` and `best-time.ts` change only at the import.
>
> — `adr/0002, Decision outcome «Chosen», verbatim` · full text: [0002-parse-each-route-file-once-into-one-normalised-route-in-core.md](../adr/0002-parse-each-route-file-once-into-one-normalised-route-in-core.md)

> | Logging | A rejected route is logged once to the browser console with file and field; the player sees only the route-cannot-be-loaded message | architecture map §Error handling; welcome-screen spec |
>
> — `sad.md §8, «Logging», verbatim` · full text: [sad.md](../sad.md)

> src/core/route-summary.ts   thin view of Route for the start screen (names, length, version, damage zones) — replaces the stand-in parser
> src/game/scenes/Boot.ts       imports the one route the game shows, calls parseRoute with its base name, passes the summary on; the ?route=broken test seed removes the required lanes field, so the parse fails and the error state is photographed
>
> — `sad.md §5, route-summary.ts and Boot.ts lines, verbatim` · full text: [sad.md](../sad.md)

> Decision override: `parseRoute` returns a result `{ ok, route | error }` instead of throwing, and route files hold no `version` — rationale: the shell must log file and field and show the route-cannot-be-loaded message, and the tests collect errors without exceptions; spec AC-20b forbids a stated version. Both differ from `docs/architecture-map.md` (§Error handling says «throws», the module-inventory row says «with a version»), which is updated by the follow-up in §11 R7.
>
> — `sad.md §1, decision override on the result shape, verbatim` · full text: [sad.md](../sad.md)

> **Existing code:** `src/core/route-summary.ts` exports `RouteSummary` (id, version, lengthMetres, names `{from,to}` with `uk`/`en`/`ukGenitive`, zones) and a stand-in `parseRouteSummary`; `src/game/onboard/model/start-screen.ts` and `src/core/best-time.ts` read `RouteSummary` and `route.version`; `Boot.ts` imports `sosonka-hai.json` and logs a failure.
>
> — `src/core/route-summary.ts, Boot.ts, best-time.ts (current), abridged` · full text: [route-summary.ts](../../../../src/core/route-summary.ts)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface. `route-summary.ts` keeps its exported `RouteSummary` shape and derives it from `Route`, so `start-screen.ts` and `best-time.ts` change only at the import.

## Acceptance criteria

### AC-14 — error

> **Given** a route file with an invalid value, such as a negative stretch length, a length that is not a number or a lane count of zero
> **When** the file is checked, or the game loads the file it draws from and validates it
> **Then** it is rejected with a message that names the file, the field and what is wrong, and nothing in the file is repaired; when the game is the checker, the player sees only the route-cannot-be-loaded message of the welcome screen, and the file and the field go to the browser console
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

### AC-18 — cross-context

> **Given** a Player has a saved best run for the route under an earlier version
> **When** the route has a different version
> **Then** the best-run ring is not shown on the map and the best time is not shown on the start screen, and when the version is the same the ring and the time are shown
>
> — `spec.md §5, AC-18, verbatim` · full text: [spec.md](../spec.md)

### AC-22 — cross-context

> **Given** the first route and the welcome screen and the navigator that read it
> **When** they take the place names, the length, the settlements, the damage-level zones, the field zones and the bends from the route
> **Then** the welcome screen shows the start and finish names in the case it needs, the length and a road quality word, and the navigator draws the route with its left and right bends, the villages by name, the road coloured by damage-level zone and the field patches, and neither needs any object of the route
>
> — `spec.md §5, AC-22, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Replace the stand-in parser with `summarise(route: Route): RouteSummary` (names from the first and last settlement) — `src/core/route-summary.ts`
- [ ] Boot parses with `parseRoute('sosonka-hai.json', routeJson)`, logs `error` (file and field) once to the console on failure, passes `{ status: 'failed' }` — `src/game/scenes/Boot.ts`
- [ ] Keep the `?route=broken` seed working: remove the required `lanes` field so the parse fails and the error state is photographed — `src/game/scenes/Boot.ts`
- [ ] Update `route-summary.test.ts` to the derived summary; check the version comparison: same version shows ring and time, a different version drops both — `src/core/route-summary.test.ts`
- [ ] Run `npm run shots` once and confirm the start screen shows names, length and road quality word — no new files

## Edge cases

| Case | Behaviour |
|---|---|
| Parse fails (`?route=broken`) | Player sees only the route-cannot-be-loaded message; file and field go to the browser console |
| Saved best run with an earlier version | No ring on the map, no best time on the start screen (both dropped, spec §8 default) |
| Same version | Ring and time shown |
| Navigator | Not built here: it reads the same `Route` through the lookups of T6; AC-22's navigator half is checked there, and here only that the welcome screen needs no object |

## Definition of Done

- [ ] Tests for AC-14 (game side), AC-18, AC-22 (welcome screen) pass
- [ ] `npm run shots` passes with no console or page error
- [ ] `start-screen.ts` and `best-time.ts` change only at the import (if at all)
- [ ] `npm run lint` and `npm test` clean
- [ ] every Hard Rule inlined above still holds
