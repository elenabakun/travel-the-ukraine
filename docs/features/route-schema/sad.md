---
status: Draft
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "S"
target_surfaces: [library-sdk]  # one surface: a framework-free module in src/core/ (route parser, lookups, version) plus the route data files and their check; the game shell and the tests import it. Read (never re-derived) by api/sequences/tasks/plan-tests/review → _shared/surfaces.md
---

# Software Architecture Document — route-schema

<!-- C4 Context (L1) lives inline in §3. C4 Container (L2) lives inline in §5. -->

## 1. Introduction and goals

**Intent.** The Route author writes one short file that holds the whole shape of a route: lane count, the road as a chain of stretches with bends and climbs, damage-level zones, landscape zones on each side and the settlements. This SAD describes how one parser in `core` turns that file into a single normalised route, so that the navigator map, the first scene and the later layout of objects read the same distances, and how a route version computed from the driven road keeps a saved best run valid exactly as long as the road is unchanged.

**Top-3 quality goals (1-liners; full scenarios in §10, where QG-4 adds the named default values from spec §6):**

1. **The same road on every load** — 0 differences in stretches, zones and settlements between 2 loads of the same file; the route version moves only when the driven road moves (spec AC-16, AC-17).
2. **Every mistake is named before a player meets it** — 100% of rejections name the file and the field, and a bad committed route fails the automated checks before a deploy (spec AC-14, AC-15).
3. **A route is data** — a second route is a new file and changes 0 code files (spec AC-19, §7).

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| Route author | writes and checks the route files | No |
| Player | drives the same road each time and keeps the best run while the road is unchanged | No |
| Product owner | owns the invented first route and the scene rules it must follow | No |
| Later consumers: navigator map, first scene, layout of objects | read the same distances | No |
| Tech Lead | SAD approval | Yes |

Decision override: distances and stretch lengths are whole metres — rationale: exact comparison of «this zone starts where the last one ends» (spec AC-07 to AC-13) fails on decimal sums, and the stand-in and the scene rules already use whole metres; the spec does not state the rule, so the spec gets a follow-up line (§11, R1).
Decision override: `parseRoute` returns a result `{ ok, route | error }` instead of throwing, and route files hold no `version` — rationale: the shell must log file and field and show the route-cannot-be-loaded message, and the tests collect errors without exceptions; spec AC-20b forbids a stated version. Both differ from `docs/architecture-map.md` (§Error handling says «throws», the module-inventory row says «with a version»), which is updated by the follow-up in §11 R7.
Decision override: the route's driving fields are fixed in the version in §8 (ADR-0001), not left to the implementation — rationale: saved best runs of players are keyed on the version, so its method cannot change without dropping every best time.

## 2. Constraints

**Technical.**
- Language: TypeScript 6.0.3 (pinned below 6.1 for `typescript-eslint`, repo ADR-0002); Node ≥ 22.12 for tooling.
- Test and build: Vitest 5.1.2, Vite 8.4.4, ESLint 10.17.0; `npm run lint` is `tsc --noEmit` and ESLint.
- Datastore: none. Route files are bundled content; the game stores only `travel.best.<routeId>` in `localStorage`, written by the shell.
- Architecture convention: `game → core`, `game → content`, `core → content` (types only); `src/core/` never imports `phaser` (repo ADR-0003, enforced by ESLint and `src/core/smoke.test.ts`).

**Organisational.**
- Effort budget: the project's one weekend (`docs/idea-brief.md` §5), shared with the road, holes and scenery steps; the roadmap sizes this step S.
- Deadline: none stated; the road step (roadmap step 2) and the navigator (step 12) wait for it.
- Team: one owner-developer plus the Product owner as reviewer.

**Conventions.**
- [`docs/architecture-map.md`](../../architecture-map.md) §Conventions: routes are data in `src/content/routes/`, validated by `core` on load; an invalid route throws an error naming the file and the field; no silent defaults for bad data; a route id is its kebab-case file name; every default value is a named constant with a unit test; `*.test.ts` next to the code.
- The scene rules [`docs/scene-rules.md`](../../scene-rules.md) Parts 1 to 3 give the authoring ranges (stretch 80–180 m, radius 90–335 m); they are guidance, not checked (spec §8).

**Regulatory / external.**
- None: public game content, no accounts, no network input, no personal data (spec §6.1).

## 3. Context and scope

The Route author writes route files in the repository. The game loads the one route it shows, and a test run in CI checks every route file in the folder. Nothing leaves the browser.

<!-- brownfield: map read (docs/architecture-map.md, greenfield-bootstrap, updated 2026-12-19). src/core/route-summary.ts is a stand-in parser for the start screen; src/content/routes/sosonka-hai.json is the only route; Boot.ts imports it directly; best-time.ts compares route.version with the saved version. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| Route author | Person | writes a route file and runs the checks |
| Player | Person | drives the route; sees only the route-cannot-be-loaded message if loading fails |
| Navigator, first scene, layout of objects | Systems inside the game (consumers) | read the parsed route |
| Browser `localStorage` | System (browser) | holds `travel.best.<routeId>` with the route version; touched only by the shell |
| CI (GitHub Actions) | System (external) | runs the tests that check every route file before a deploy |

**C4 Context (L1):**

```mermaid
C4Context
    title route-schema — System Context

    Person(author, "Route author", "Writes and checks route files")
    Person(player, "Player", "Drives the route in a browser")
    System(game, "Travel the Ukraine", "Static browser game with the route schema in its core")
    System_Ext(ci, "CI (GitHub Actions)", "Runs lint, tests and build before a deploy")
    System_Ext(storage, "Browser localStorage", "Holds the best run with its route version")

    Rel(author, game, "Writes route files")
    Rel(author, ci, "Pushes route files")
    Rel(ci, game, "Checks every route file")
    Rel(player, game, "Drives the route")
    Rel(game, storage, "Reads and writes the best run")
```

## 4. Solution strategy

**Target surface (first decision):** `library-sdk` — a framework-free module in `src/core/` with the route data and its check; no screen, no server. Written to the frontmatter. There is no UI surface, so no UI-architecture decision.

**Top strategic choices (the seeds for ADRs):**

1. **One parsed route in `core`, read by everyone** — `parseRoute(fileName, raw)` checks the file once and returns one normalised `Route` with every stretch's start and end distance and one set of lookups (stretch, damage level, landscape kind per side at a distance). The navigator, the scene and the object layout call the same lookups, so they cannot put the same thing at different distances (quality goal 3, spec US-11). The stand-in `route-summary.ts` becomes a thin view of this route. → [ADR-0002](adr/0002-parse-each-route-file-once-into-one-normalised-route-in-core.md).
2. **The route version is a hash of a canonical form of the driving fields** — a synchronous 53-bit hash in `core` over the lane count, the stretches (length, bend, climb or drop) and the damage-level zones in fixed order, so field order, names, settlement ranges and landscape kinds do not move it, and the later object layout can add its objects (quality goal 1, spec AC-17). → [ADR-0001](adr/0001-compute-the-route-version-as-a-hash-of-a-canonical-form-of-the-driving-fields.md).
3. **A route is a strict JSON file, and one test checks every file** — plain JSON in `src/content/routes/`, every field required and explicit (no defaults, unknown fields rejected), the id is the file name; a Vitest test reads the whole folder and runs the parser on each file, so `npm test`, and with it CI, fails on a bad route (quality goals 2 and 3). → [ADR-0003](adr/0003-write-routes-as-strict-json-and-check-every-file-in-one-test.md).
4. **Whole metres, half-open ranges** — stretch lengths and every zone and settlement bound are whole metres; a range runs from its start up to but not including its end, so a range that starts where the one before ends joins it (spec AC-07). Bend radius and height change are any number above zero. This is inline, not an ADR: it lives in one parser (§1 override).

## 5. Building block view

A small layered core: plain data types and pure functions in `src/core/route/`, no registry or class hierarchy (architecture map convention). The shell imports the parsed route; content holds only data.

**Internal decomposition:**

```
src/core/route/
├── route.ts          Route, Stretch, Zone, Settlement types; constants (FLAT_STRAIGHT_LIMIT = 200 m, LANE_WIDTH = 3.5 m); the one list of landscape kinds (field, forest, avenue, rows written by the author, village made only from settlements) and damage levels (good, average, terrible, reused from road-quality.ts)
├── parse-route.ts    parseRoute(fileName, raw) → { ok: true, route } | { ok: false, error: "file · field · what is wrong" }; fileName is the base name with .json (the id is it without the extension, checked against AC-20), raw is already-parsed data
├── check-routes-folder.ts   checkRoutesFolder(folder) reads every .json in a folder with fs, parses the text (invalid JSON is reported with the file name) and runs parseRoute on each; returns the list of errors
├── route-lookup.ts   stretchAt, damageLevelAt, landscapeAt(side), settlementAt: one answer per distance
├── route-version.ts  canonicalForm(route) and the 53-bit hash → version string
├── routes-folder.test.ts   runs checkRoutesFolder on src/content/routes/ (no import of content) and on a temporary folder with a second route copied in
└── *.test.ts         one test per rejection kind, per constant, per lookup
src/core/route-summary.ts   thin view of Route for the start screen (names, length, version, damage zones) — replaces the stand-in parser
src/content/routes/<id>.json   the route files (id = file name)
src/game/scenes/Boot.ts       imports the one route the game shows, calls parseRoute with its base name, passes the summary on; the ?route=broken test seed removes the required lanes field, so the parse fails and the error state is photographed
```

**C4 Container (L2):** one container per declared surface — the library, with the content it reads and the shell that calls it.

```mermaid
C4Container
    title route-schema — Containers

    Person(author, "Route author")

    Container_Boundary(game, "Travel the Ukraine") {
        Container(routelib, "route module", "TypeScript, src/core/route/", "Parses and checks a route file, answers lookups by distance, computes the route version")
        ContainerDb(files, "route files", "JSON, src/content/routes/", "One strict file per route, id is the file name")
        Container(shell, "game shell", "TypeScript, Phaser 4", "Loads the shown route at boot, passes it to the start screen, navigator and scene, compares the version with the saved best run")
        Container(tests, "route checks", "Vitest, run by CI", "Reads every route file and runs the parser on it")
    }

    System_Ext(storage, "Browser localStorage", "Best run with route version")

    Rel(author, files, "Writes")
    Rel(shell, files, "Imports the shown route")
    Rel(shell, routelib, "Calls parseRoute and the lookups")
    Rel(tests, files, "Reads every file")
    Rel(tests, routelib, "Runs parseRoute")
    Rel(shell, storage, "Reads and writes best run by version")
```

**Route file shape (a fragment: the ranges and stretches shown are shortened and do not cover a whole route; a real file covers the route length without gap):**

```json
{
  "lanes": 2,
  "settlements": [
    { "from": 0, "to": 400, "uk": "Сосонка", "en": "Sosonka", "ukGenitive": "Сосонки" },
    { "from": 1800, "to": 2200, "uk": "Вербівка", "en": "Verbivka" },
    { "from": 3600, "to": 4000, "uk": "Гай", "en": "Hai", "ukGenitive": "Гаю" }
  ],
  "stretches": [
    { "length": 150, "bend": { "turn": "left", "radius": 120 }, "climb": { "slope": "up", "height": 12 } },
    { "length": 180, "bend": { "turn": "none" }, "climb": { "slope": "none" } }
  ],
  "damageZones": [ { "from": 0, "to": 1500, "level": "good" } ],
  "landscape": { "left": [ { "from": 400, "to": 1800, "kind": "field" } ], "right": [ { "from": 400, "to": 1800, "kind": "forest" } ] }
}
```

Field rules: `lanes` is a whole number of at least 1 and is always written (no default). `ukGenitive` is required on the first and the last settlement and optional on those between (it is not part of the version). `radius` is required with a `left` or `right` turn and rejected with `none`; `height` is required with an `up` or `down` slope and rejected with `none`. Every other field is required, and any field not listed is rejected. The village zones come from `settlements`; a hand-written `village` landscape zone, an `id`, a `version` or a `lengthMetres` is rejected. Field names are fixed here so that every task and test uses them; the names of the Ukrainian and English fields follow the stand-in.

## 6. Runtime view

**Critical flow 1: the game loads the shown route**

```mermaid
sequenceDiagram
    participant Shell as game shell
    participant Files as route files
    participant Lib as route module
    participant Store as localStorage
    Shell->>Files: import the shown route file
    Shell->>Lib: parse the file with its name
    alt a field is wrong
        Lib-->>Shell: error with file and field
        Shell-->>Shell: log file and field, show the route-cannot-be-loaded message
    else the file is valid
        Lib->>Lib: join stretches into distances, merge village zones, compute the version
        Lib-->>Shell: one route
        Shell->>Store: read best run for this route
        Store-->>Shell: saved version and time
        Shell->>Shell: show ring and time only when versions match
    end
```

**Critical flow 2: CI checks every route**

```mermaid
sequenceDiagram
    participant CI as CI test run
    participant Test as route checks
    participant Files as route files
    participant Lib as route module
    CI->>Test: run the tests
    Test->>Files: read every file in the folder
    loop each file
        Test->>Lib: parse the file with its name
        Lib-->>Test: route or error with file and field
    end
    Test-->>CI: fail when any file is rejected
```

## 7. Deployment view

<!-- N/A: reuses the existing static GitHub Pages deployment; no infra change. The route files are bundled by Vite into the game build. -->

## 8. Crosscutting concepts

| Concept | Convention | Where defined |
|---|---|---|
| Logging | A rejected route is logged once to the browser console with file and field; the player sees only the route-cannot-be-loaded message | architecture map §Error handling; welcome-screen spec |
| Authentication | none | — |
| Error handling | `parseRoute` returns `{ ok: false, error }` with `file · field · what is wrong`; nothing is repaired, shortened or defaulted; one error per call (the first found, in a fixed check order: identity, top-level fields and lanes, stretches, settlement fields, damage zones, settlement ranges, landscape) | here; architecture map §Error handling |
| ID strategy | route id = kebab-case file name; no id inside the file | architecture map §IDs; spec AC-20 |
| Distances | whole metres along the road from the start (the lane count is also a whole number); ranges are half-open `[from, to)`; the last range ends at the route length | here (§4 choice 4) |
| Route version | `r1-` plus 14 hex characters (zero-padded) of the cyrb53 hash with seed 0 of the canonical text: `lanes=<n>;`, then per stretch `S<length>,<turn>,<radius or ->,<slope>,<height or ->;`, then per damage zone `Z<from>,<to>,<level>;`, numbers as plain decimal text (JavaScript `String(n)`); the prefix `r1` names the canonical form | ADR-0001 |
| Defaults as constants | `FLAT_STRAIGHT_LIMIT` 200 m, `LANE_WIDTH` 3.5 m, each with a unit test | architecture map §Tests; spec §6 |
| Internationalisation | route data carries names in Ukrainian and English; no player-facing string lives in the parser (the error text is for the console) | architecture map §Text / i18n |
| Observability | none beyond the console message | — |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| 0001 | Compute the route version as a hash of a canonical form of the driving fields | Accepted | §4 |
| 0002 | Parse each route file once into one normalised route in core | Accepted | §4 |
| 0003 | Write routes as strict JSON and check every file in one test | Accepted | §4 |

ADR files live under `docs/features/route-schema/adr/NNNN-<title>.md`.

## 10. Quality requirements

**QG-1. The same road on every load**
- **When:** the same route file is loaded twice, or the Route author changes only a name, a settlement's range, a landscape kind or the order of fields.
- **Then:** 0 differences in the stretches, zones and settlements between 2 loads of the same file; the route version is unchanged for those edits and changes for a stretch's length, bend or climb or drop, the lane count or a damage-level zone.
- **How verify:** a Vitest test that parses one file twice and compares the whole route; version tests that edit one field at a time (spec AC-16, AC-17).

**QG-2. Every mistake is named before a player meets it**
- **When:** a route file has a missing, wrong or unknown value, or a committed route is invalid.
- **Then:** 100% of rejections name the file and the field; 100% of committed routes pass the check before every deploy.
- **How verify:** one Vitest test per kind of mistake in AC-02, AC-02b, AC-03, AC-05, AC-06, AC-06b, AC-08, AC-10, AC-11, AC-13, AC-14, AC-20 and AC-20b; the all-files test runs in `npm test` on every push (spec AC-15).

**QG-3. A route is data**
- **When:** a Route author adds a second route file.
- **Then:** 0 code files change; the first route's file and version are unchanged; the first route's file is ≤ 20 kilobytes.
- **How verify:** `checkRoutesFolder` accepts a temporary folder holding a copy of the first route plus a second valid route without a code change; a size assertion on the committed first route (spec AC-19, §6, §7).

**QG-4. Default values are named constants**
- **When:** a default value of the format is read or tuned.
- **Then:** every default value is a named constant with a unit test: the flat-straight limit of 200 metres for a run of consecutive straight-and-flat stretches, a lane width of 3.5 metres, fixed and not a field of the file; the lane count has no default and is written in every file.
- **How verify:** automated test of each constant (spec §6).

Time to check a route on a phone is unknown (spec §6, open question in spec §8); the first route is measured on a real mid-range phone before a limit is set.

## 11. Risks and technical debt

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| R1. The whole-metre rule and the half-open ranges are not stated in the spec | Medium | add one line to spec §5 AC-07 and §6 after this design (the spec follow-up in the handoff); until then this SAD governs | Product owner |
| R2. Changing the version's canonical form drops every player's best time | High | the `r1` prefix names the form; a change needs a new ADR that supersedes ADR-0001 and accepts the loss; a golden-value test pins the first route's version | Tech Lead |
| R3. The stand-in's saved bests (`stand-in-1`) are dropped when the first route changes length to 3–5 km | Low | spec §8 default accepted; no migration | Product owner |
| R4. The all-files test reads the folder with `fs`, so it runs in Node only and not in the browser bundle | Low | the game imports its one route directly and parses it at boot, so the browser still checks what it shows | Tech Lead |
| R5. Sharpness, height and stretch length ranges are not checked, so an absurd value is accepted | Medium | spec §8 default: scene-rules ranges are guidance; the first route follows them and the Product owner plays it | Tech Lead |
| R7. `docs/architecture-map.md` still says an invalid route throws and that a route file has a version | Low | update the Error handling convention and the content row of the module inventory when this feature is built | Tech Lead |
| R6. A long route could slow the check on a phone; no limit on stretches or zones is set | Low | measure the first route (about 40 stretches) on a real phone; set limits from the measurement (spec §8) | Tech Lead |

**Accepted debt (acceptable in v1, plan to fix later):**
- One error per call: the Route author fixes mistakes one at a time. A list of all errors can come later without changing the format.
- `docs/scene-rules.md` Part 1 still says every stretch climbs and bends; the spec governs until the Product owner updates it (spec §8).

## 12. Glossary

| Term | Meaning |
|---|---|
| Route skeleton | the hand-written route file: lanes, stretches, damage-level zones, landscape zones and settlements, all as distances along the route |
| Stretch | a piece of road with its own length, bend and climb or drop; a run of consecutive straight-and-flat stretches is limited in total length (200 m by default) |
| Damage-level zone / landscape zone | a distance range with one damage level, or with one landscape kind on one side of the road |
| Settlement | the start, the finish or a village between: a name in both languages and a range, which is also its village zone on both sides |
| Route version | a fingerprint of everything that changes how the road drives: lanes, stretches, damage-level zones |
| Distance along the route | whole metres along the road from the start; ranges are half-open |
