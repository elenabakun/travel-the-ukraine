---
id: T6
title: "Check both content folders as pairs and write the first route's surface file"
layer: "infra"
deps: ["T5"]
blocks: ["T15", "T16"]
acs: ["AC-10", "AC-12", "AC-15", "AC-17"]
files_hint: ["src/core/surface/check-surfaces-folder.ts", "src/core/surface/surfaces-folder.test.ts", "src/content/surfaces/sosonka-hai.json"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T6 — Check both content folders as pairs and write the first route's surface file

## Place in the sequence

- **Blocked by:** T5 — Check ground block coverage by depth layer and add the block lookups · **Blocks:** T15 — Load the surface file with the route and draw the backdrop in the race scene, T16 — Write the six reference scenes' roads as test route and surface files · **Wave:** 5 (starts when its dependencies are done).
- **Lane:** own lane.

## Why (user story)

> **As a** Route author
> **I want** to write, in one file beside the route, a seed, the density of patches, edge breaks and markings by damage level, single marks by hand and the crop of every field block
> **So that** I can shape the surface and the fields without touching the road or the objects
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

This task lets the author publish a real surface file and stops a bad or unpaired one before a deploy.

## Inlined context

> **Chosen:** Option 1. The route checker stays untouched; the new check `checkSurfacesFolder(routesFolder, surfacesFolder)` in `src/core/surface/` reports a route with no surface file and a surface file with no route. Test scenes live in `src/content/test-routes/` and `src/content/test-surfaces/` and are checked by the same function.
>
> — `adr/0004-write-the-surface-file-as-strict-json-in-its-own-folder.md, Decision outcome, verbatim` · full text: [ADR-0004](../adr/0004-write-the-surface-file-as-strict-json-in-its-own-folder.md)

> ├── check-surfaces-folder.ts   checkSurfacesFolder(routesFolder, surfacesFolder) → list of errors; pairs the names (ADR-0004)
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> | Agreement of committed routes | 100% of committed routes with a surface file pass the checks before every deploy | the project's automated checks |
>
> — `spec.md §6, row «Agreement of committed routes», verbatim` · full text: [spec.md](../spec.md)

> | Size of the first route's surface file | ≤ 20 kilobytes (arithmetic, not measured: about 60 ground blocks and a few marks come to a few kilobytes) | file size of the committed file |
>
> — `spec.md §6, row «Size of the first route's surface file», verbatim` · full text: [spec.md](../spec.md)

> Is the surface file required for every route, even a route with no field zone (AC-12)? Default now: required for every route, so a route is always two files. — owner: Product owner, due: before `/sdd:design scene-backdrop`
>
> — `spec.md §8, open question (default applies), verbatim` · full text: [spec.md](../spec.md)

> `checkRoutesFolder(folder)` reads every `.json` file and returns one error string per rejected file; `routes-folder.test.ts` runs it on `src/content/routes/`. Follow the same pattern.
>
> — `src/core/route/check-routes-folder.ts`, abridged · full text: the source file

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-10 (US-05) — happy path

> **Given** a Route author writes a surface file with the same name as the route (the file name is the only key that pairs it with its route; the file has no id field), a seed (required, as are the ground blocks; every density is optional and falls back to its named default constant of §6), a changed patch density for the average damage level, one edge break written by hand at a given distance on the right side, and ground blocks that cover every field zone, each block with a crop
> **When** the files are checked
> **Then** the check accepts them, the average zone shows the changed patch density, the hand-written break is at its place and is drawn exactly as written, and no other mark of the file is changed; hand-written marks are added on top of the seeded marks and never remove one, a seeded mark depends only on the seed and its own distance so a hand mark never moves it, and a marking written by hand inside a terrible zone is rejected by the check (AC-04)
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

### AC-12 (US-05) — domain invariant

> **Given** a route that has no surface file, or a surface file for which no route has the same name
> **When** the files are checked
> **Then** the check rejects them and names the route or the file, and invents no default surface and no default blocks
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

### AC-15 (US-06) — error

> **Given** a committed surface file that is invalid
> **When** the project's automated checks run before a deploy
> **Then** they fail, so the game is not published with a route that every player would be refused
>
> — `spec.md §5, AC-15, verbatim` · full text: [spec.md](../spec.md)

### AC-17 (US-07) — cross-context

> **Given** a route's skeleton and its route version, and a saved best run
> **When** the Route author changes only the surface file (the seed, a density, a mark or a ground block)
> **Then** the route version does not change and the saved best run stays valid, because the surface file does not change how the road drives
>
> — `spec.md §5, AC-17, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `checkSurfacesFolder(routesFolder, surfacesFolder)`: pair by file name, report a missing partner either way, parse each pair — `check-surfaces-folder.ts`
- [ ] Write `sosonka-hai.json` with a seed and blocks covering every field zone on both sides, a patchwork with forest strips
- [ ] Tests: committed folders pass; unpaired route and unpaired surface are named; a second route's two files pass with no code change; size ≤ 20 KB; a changed surface file leaves the route version unchanged

## Edge cases

| Case | Behaviour |
|---|---|
| Route with no surface file | rejected, route named, nothing invented |
| Surface file with no route | rejected, file named |
| File that is not valid JSON | reported with the file name |

## Definition of Done

- [ ] `npm test` fails when a committed surface file is invalid or unpaired
- [ ] The first surface file passes and is ≤ 20 KB
- [ ] every Hard Rule inlined above still holds
- [ ] `npm run lint` and `npm test` clean
