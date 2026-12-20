---
id: T2
title: "Parse a route file: identity, lanes, names, whole-file field check"
layer: "domain"
deps: ["T1"]
blocks: ["T3"]
acs: ["AC-01", "AC-02", "AC-02b", "AC-03", "AC-14", "AC-20", "AC-20b"]
files_hint: ["src/core/route/parse-route.ts", "src/core/route/parse-route.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T2 — Parse a route file: identity, lanes, names, whole-file field check

## Place in the sequence

- **Blocked by:** T1 — Define the route types, the value lists and the named constants · **Blocks:** T3 — Check stretches: bends, climbs and the flat-straight limit · **Wave:** 2 (after its deps).
- **Lane:** shares `src/core/route/parse-route.ts` with T3; `src/core/route/parse-route.ts` with T4; `src/core/route/parse-route.ts` with T5 — serialized.

## Why (user story)

> **As a** Route author
> **I want** to write a route's identity, lane count, the names of its start and finish in both languages, and the road as a chain of stretches with a length each
> **So that** the route has a defined length and a road to drive
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

> **As a** Route author
> **I want** every invalid file reported with the file name and the field
> **So that** I can fix it before the game is published
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task builds the parser entry point and the checks that belong to the file as a whole — its name, lane count, settlement names and unknown fields — and the one error shape every later check reuses.

## Inlined context

> ├── parse-route.ts    parseRoute(fileName, raw) → { ok: true, route } | { ok: false, error: "file · field · what is wrong" }; fileName is the base name with .json (the id is it without the extension, checked against AC-20), raw is already-parsed data
>
> — `sad.md §5, parse-route.ts line, verbatim` · full text: [sad.md](../sad.md)

> Field rules: `lanes` is a whole number of at least 1 and is always written (no default). `ukGenitive` is required on the first and the last settlement and optional on those between (it is not part of the version). `radius` is required with a `left` or `right` turn and rejected with `none`; `height` is required with an `up` or `down` slope and rejected with `none`. Every other field is required, and any field not listed is rejected. The village zones come from `settlements`; a hand-written `village` landscape zone, an `id`, a `version` or a `lengthMetres` is rejected. Field names are fixed here so that every task and test uses them; the names of the Ukrainian and English fields follow the stand-in.
>
> — `sad.md §5, «Field rules», verbatim` · full text: [sad.md](../sad.md)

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

> | Error handling | `parseRoute` returns `{ ok: false, error }` with `file · field · what is wrong`; nothing is repaired, shortened or defaulted; one error per call (the first found, in file order) | here; architecture map §Error handling |
>
> — `sad.md §8, «Error handling», verbatim` · full text: [sad.md](../sad.md)

> | ID strategy | route id = kebab-case file name; no id inside the file | architecture map §IDs; spec AC-20 |
>
> — `sad.md §8, «ID strategy», verbatim` · full text: [sad.md](../sad.md)

> | Error messages | 100% of rejections name the file and the field | one automated test per kind of mistake in AC-02, AC-02b, AC-03, AC-05, AC-06, AC-06b, AC-08, AC-10, AC-11, AC-13, AC-14, AC-20, AC-20b |
>
> — `spec.md §6, «Error messages», verbatim` · full text: [spec.md](../spec.md)

> **Chosen:** Option 1. JSON needs no build step, imports natively in Vite and matches the stand-in. The function `checkRoutesFolder(folder)` reads every `.json` in a folder with Node's `fs` (so `core` does not import content), parses the text (invalid JSON is reported with the file name) and passes the base name and the data to `parseRoute`; the test `routes-folder.test.ts` runs it on `src/content/routes/` and on a temporary folder with a second route copied in; a file the parser rejects fails `npm test`, which CI already runs, and a new file is checked with no change of code. The parser rejects unknown fields, so a stated `version`, `lengthMetres` or `id` fails with file and field. The cost is no comments in the file and long files; the Route author keeps notes in the commit or beside the route in the docs.
>
> — `adr/0003, Decision outcome «Chosen», verbatim` · full text: [0003-write-routes-as-strict-json-and-check-every-file-in-one-test.md](../adr/0003-write-routes-as-strict-json-and-check-every-file-in-one-test.md)

> **Hard rule:** nothing is repaired, shortened or defaulted; one error per call — the first found, in file order — as `file · field · what is wrong`.
>
> — `sad.md §8, «Error handling», abridged` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface. Function this task adds: `parseRoute(fileName, raw) → { ok: true, route } | { ok: false, error: "file · field · what is wrong" }`; `fileName` is the base name with `.json`, the route id is it without the extension, `raw` is already-parsed data (sad.md §5, verbatim from the decomposition line).

## Acceptance criteria

### AC-01 — happy path

> **Given** a Route author writes a route file with a lane count of two, a start settlement and a finish settlement (the first and the last settlement of the route, which are the only start and finish names the route has) each with a distance range, a name in Ukrainian and in English and the Ukrainian genitive form of the name, and a list of stretches each with a length, a bend and a climb or drop
> **When** the file is checked
> **Then** the check accepts it and reports the route length as the sum of the stretch lengths
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-02 — error

> **Given** a route file whose finish settlement has a name in Ukrainian but none in English
> **When** the file is checked
> **Then** the check rejects it, the message names the file and the missing English name of the finish settlement, and no default name is invented
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

### AC-02b — error

> **Given** a route file with no lane count, or whose start or finish settlement has no Ukrainian genitive form of its name
> **When** the file is checked
> **Then** the check rejects it, the message names the file and the missing field, and no lane count or genitive form is invented; a settlement between the start and the finish needs no genitive form
>
> — `spec.md §5, AC-02b, verbatim` · full text: [spec.md](../spec.md)

### AC-03 — domain invariant

> **Given** a route file with a stretch of length zero, a stretch of negative length, a lane count of zero, or no stretch at all
> **When** the file is checked
> **Then** the check rejects it and tells the Route author that every stretch and the route itself must have a positive length and the road at least one lane
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-14 — error

> **Given** a route file with an invalid value, such as a negative stretch length, a length that is not a number or a lane count of zero
> **When** the file is checked, or the game loads the file it draws from and validates it
> **Then** it is rejected with a message that names the file, the field and what is wrong, and nothing in the file is repaired; when the game is the checker, the player sees only the route-cannot-be-loaded message of the welcome screen, and the file and the field go to the browser console
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

### AC-20 — domain invariant

> **Given** a route file whose name is not in lower case ASCII letters and digits joined by single hyphens and starting with a letter, or a file that states an identifier of its own
> **When** the file is checked
> **Then** the check rejects it, because the route's identifier is the name of its file and has no second source that can disagree
>
> — `spec.md §5, AC-20, verbatim` · full text: [spec.md](../spec.md)

### AC-20b — error

> **Given** a route file with a field the format does not list, such as a stated route version, a stated length or a misspelt field name
> **When** the file is checked
> **Then** the check rejects it and names the file and the field, because the length is the sum of the stretches and the version is computed, and ignores nothing
>
> — `spec.md §5, AC-20b, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `parseRoute(fileName, raw)` returns `{ ok, route | error }`; id from the file name checked against the pattern of AC-20 — `src/core/route/parse-route.ts`
- [ ] Reject any field not in the format (an `id`, `version`, `lengthMetres`, a misspelt name) naming file and field — `src/core/route/parse-route.ts`
- [ ] `lanes`: required whole number ≥ 1, no default — `src/core/route/parse-route.ts`
- [ ] Settlement shape: `from`, `to`, `uk`, `en` required; `ukGenitive` required on the first and last settlement only (order and coverage are T5) — `src/core/route/parse-route.ts`
- [ ] Route length = sum of stretch lengths; each stretch length a whole positive number; at least one stretch (bend/climb content is T3) — `src/core/route/parse-route.ts`
- [ ] One test per rejection kind: error contains file name and field — `src/core/route/parse-route.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Finish settlement has `uk` but no `en` (AC-02) | Rejected; message names the file and the missing English name of the finish; no default name |
| No `lanes`, or first/last settlement without `ukGenitive` (AC-02b) | Rejected naming file and field; a settlement between needs no genitive |
| Stretch length 0 or negative, lanes 0, no stretches (AC-03) | Rejected with the «positive length / at least one lane» message |
| Length not a number (`"12"`) (AC-14) | Rejected naming file, field, what is wrong; nothing repaired |
| File name `Route_1.json`, `1a.json`, `a--b.json` (AC-20) | Rejected: id must be lower-case ASCII letters and digits joined by single hyphens, starting with a letter |
| Stated `version` or `lengthMetres`, or a misspelt field (AC-20b) | Rejected naming file and field; ignored by nothing |

## Definition of Done

- [ ] Every AC listed here has a test that asserts its Then, including that the error text contains the file name and the field
- [ ] `parseRoute` of the same input twice returns equal results
- [ ] `npm run lint` and `npm test` clean
- [ ] every Hard Rule inlined above still holds
