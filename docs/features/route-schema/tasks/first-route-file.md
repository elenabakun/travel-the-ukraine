---
id: T9
title: "Write the first complete route file and check every committed route"
layer: "tests"
deps: ["T5", "T6", "T7", "T8"]
blocks: ["T10"]
acs: ["AC-16", "AC-19", "AC-21"]
files_hint: ["src/content/routes/sosonka-hai.json", "src/core/route/routes-folder.test.ts", "src/core/route/first-route.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T9 — Write the first complete route file and check every committed route

## Place in the sequence

- **Blocked by:** T5 — Check settlements and landscape zones, merge village zones, attach the version, T6 — Add the lookups by distance: stretch, damage level, landscape per side, settlement, T7 — Compute the route version from the canonical form (cyrb53), T8 — Check every route file in a folder, with file names in every error · **Blocks:** T10 — Derive the route summary from the parsed route and load it in Boot · **Wave:** 7 (after its deps).
- **Lane:** shares `src/content/routes/sosonka-hai.json` with T10 — serialized.

## Why (user story)

> **As a** Route author
> **I want** to add another route as a new file
> **So that** a second route needs no change to the game
>
> — `spec.md §4, US-09, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** a first route of about three minutes with every kind of road and landscape
> **So that** I can play the game from the first release
>
> — `spec.md §4, US-10, verbatim` · full text: [spec.md](../spec.md)

This task delivers the first complete invented route in the new format and the automated checks that stop a bad committed route (and prove a second route needs no code).

## Inlined context

> The committed approach is one hand-written **route file** (the route skeleton) that holds: the identity and lane count; the **road** as a chain of stretches, each with a bend (left, right or none, and how sharp) and a climb or drop (up, down or none) and a length, so that straights of different lengths and bends of different sharpness are both possible; the **damage-level zones** of the road surface; the **landscape zones** on the left and the right of the road; and the **settlements**, the start, the finish and those between, whose zones are the village zones of the landscape and coincide with them. Every place in the file is a distance in metres along the road from the start. The same file always gives the same road. A route version, a fingerprint computed from what changes how the road drives, tells whether a saved best run still belongs to the route. A second route is a second file and needs no change of code. The first complete route, invented, is delivered with the format to prove it.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> ```json
> {
>   "lanes": 2,
>   "settlements": [
>     { "from": 0, "to": 400, "uk": "Сосонка", "en": "Sosonka", "ukGenitive": "Сосонки" },
>     { "from": 1800, "to": 2200, "uk": "Вербівка", "en": "Verbivka" },
>     { "from": 3600, "to": 4000, "uk": "Гай", "en": "Hai", "ukGenitive": "Гаю" }
>   ],
>   "stretches": [
>     { "length": 150, "bend": { "turn": "left", "radius": 120 }, "climb": { "slope": "up", "height": 12 } },
>     { "length": 180, "bend": { "turn": "none" }, "climb": { "slope": "none" } }
>   ],
>   "damageZones": [ { "from": 0, "to": 1500, "level": "good" } ],
>   "landscape": { "left": [ { "from": 400, "to": 1800, "kind": "field" } ], "right": [ { "from": 400, "to": 1800, "kind": "forest" } ] }
> }
> ```
>
> — `sad.md §5, route file shape fragment, verbatim` · full text: [sad.md](../sad.md)

> Field rules: `lanes` is a whole number of at least 1 and is always written (no default). `ukGenitive` is required on the first and the last settlement and optional on those between (it is not part of the version). `radius` is required with a `left` or `right` turn and rejected with `none`; `height` is required with an `up` or `down` slope and rejected with `none`. Every other field is required, and any field not listed is rejected. The village zones come from `settlements`; a hand-written `village` landscape zone, an `id`, a `version` or a `lengthMetres` is rejected. Field names are fixed here so that every task and test uses them; the names of the Ukrainian and English fields follow the stand-in.
>
> — `sad.md §5, «Field rules», verbatim` · full text: [sad.md](../sad.md)

> | Size of the first route's file | ≤ 20 kilobytes (arithmetic, not measured: about 40 stretches, a few zones and settlements with names in two languages come to a few kilobytes) | file size of the committed first route |
>
> — `spec.md §6, «Size of the first route's file», verbatim` · full text: [spec.md](../spec.md)

> | Repeatability of the road | 0 differences in the stretches, zones and settlements between 2 loads of the same file | automated test comparing two loads |
>
> — `spec.md §6, «Repeatability of the road», verbatim` · full text: [spec.md](../spec.md)

> | R3. The stand-in's saved bests (`stand-in-1`) are dropped when the first route changes length to 3–5 km | Low | spec §8 default accepted; no migration | Product owner |
>
> — `sad.md §11, R3, verbatim` · full text: [sad.md](../sad.md)

> Open question default: the identifier and names of the stand-in stay (`sosonka-hai`, Sosonka → Hai); its length changes to 3–5 km, so saved best runs under the stand-in's version are dropped. The authoring ranges of `docs/scene-rules.md` (radius 90–335 m, height 6–32 m, stretches 80–180 m) are guidance the route follows.
>
> — `spec.md §8, fourth open question, abridged` · full text: [spec.md](../spec.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface.

## Acceptance criteria

### AC-16 — happy path

> **Given** a Player opens the game twice
> **When** the route is loaded each time
> **Then** every stretch, zone and settlement of the route is at the same distance with the same values both times
>
> — `spec.md §5, AC-16, verbatim` · full text: [spec.md](../spec.md)

### AC-19 — happy path

> **Given** a Route author adds a file for a second route to the content folder and changes no code
> **When** the game's checks and a build run
> **Then** the second route is accepted and the first route is unchanged in every character of its file and in its version, and the game still shows the first route, because choosing among routes is not part of this feature
>
> — `spec.md §5, AC-19, verbatim` · full text: [spec.md](../spec.md)

### AC-21 — happy path

> **Given** the first route's file is committed
> **When** the checks run
> **Then** the route is between 3 and 5 kilometres long, has invented place names in both languages, contains a good, an average and a terrible damage-level zone, fields, forest, an avenue of trees and roadside rows on its sides, a start settlement, a finish settlement and at least one named settlement between them, left and right bends of different sharpness, a straight, a run of straight-and-flat stretches within the flat-straight limit, a climb and a drop
>
> — `spec.md §5, AC-21, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Replace `src/content/routes/sosonka-hai.json` with the new format: 3–5 km, invented names in uk/en with genitives for start and finish, ≥1 settlement between, ~40 stretches with left and right bends of different sharpness, a straight, a flat-straight run within 200 m, a climb and a drop, good/average/terrible damage zones, field/forest/avenue/rows on the sides — `src/content/routes/sosonka-hai.json`
- [ ] Test: the committed route is accepted; length 3000–5000; file ≤ 20 KB; contains every kind AC-21 lists; parsed twice gives equal routes; its version equals a pinned golden value — `src/core/route/first-route.test.ts`
- [ ] `routes-folder.test.ts`: `checkRoutesFolder` on `src/content/routes/` returns no errors and the folder is not empty; on a temporary folder holding a copy of the first route plus a second valid route it returns no errors and the first route's file text and version are unchanged — `src/core/route/routes-folder.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| The first route's length leaves 3–5 km | `first-route.test.ts` fails |
| A second route copied in next to the first | Accepted with no code change; the game still shows the first route |
| Saved best run under the old `stand-in-1` version | Dropped by the version comparison (accepted, SAD R3); no migration |
| File size above 20 KB | `first-route.test.ts` fails |

## Definition of Done

- [ ] Tests for AC-16, AC-19, AC-21 pass
- [ ] `npm test` fails if any committed route file is invalid (AC-15 shown by the all-files test)
- [ ] Compile/runtime-coupled with T10: the old `parseRouteSummary` cannot read the new file, so T9 and T10 are committed together or T10 follows at once
- [ ] `npm run lint` and `npm test` clean
