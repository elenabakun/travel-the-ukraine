---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-20"
feature_size: "S"
ticket: "docs/features/route-schema/spec.md US-06, US-09, AC-15, AC-19, AC-20, AC-20b"
---

# 0003 — Write routes as strict JSON and check every file in one test

- **Status:** Accepted
- **Date:** 2026-12-20
- **Deciders:** Product owner, Claude (design session)

## Context

A route is a file in `src/content/routes/`. Spec AC-15 requires that the project's automated checks fail when a committed route is invalid, AC-19 that a second route is added by a new file with no change of code, and AC-20 and AC-20b that the id is the file name and that any unlisted field is rejected. The stand-in is already a `.json` file imported by `Boot.ts`.

## Decision drivers

- Architecture map: «routes are data»; adding a route must not need a code change (brief §5, §7).
- Spec AC-15: a bad route is stopped before a deploy; CI runs `npm test`.
- Spec AC-02, AC-06b, AC-20b: no silent defaults and no ignored fields.
- `core` imports content for types only (repo ADR-0003).

## Considered options

1. **Plain `.json` with every field required, plus one Vitest test in `core` that reads the whole folder with `fs` and runs the parser on each file.**
2. **A TypeScript module per route** (comments and helper functions allowed).
3. **Plain JSON, but the folder check is a separate script outside `npm test`.**

## Decision outcome

**Chosen:** Option 1. JSON needs no build step, imports natively in Vite and matches the stand-in. The function `checkRoutesFolder(folder)` reads every `.json` in a folder with Node's `fs` (so `core` does not import content), parses the text (invalid JSON is reported with the file name) and passes the base name and the data to `parseRoute`; the test `routes-folder.test.ts` runs it on `src/content/routes/` and on a temporary folder with a second route copied in; a file the parser rejects fails `npm test`, which CI already runs, and a new file is checked with no change of code. The parser rejects unknown fields, so a stated `version`, `lengthMetres` or `id` fails with file and field. The cost is no comments in the file and long files; the Route author keeps notes in the commit or beside the route in the docs.

Option 2 makes a route code, so a checker would have to run it, against «routes are data». Option 3 adds a second command that can be forgotten, which defeats AC-15.

## Consequences

**Positive**
- A second route is one new file; CI checks it with no change to a test or to code (spec §7).
- One command, `npm test`, covers parser, constants and every committed route.

**Negative**
- The test runs in Node only; the browser bundle checks only the route it imports (SAD §11 R4).
- No comments inside route files.

**Neutral**
- Which route the game shows stays a constant in `Boot.ts`; a second route is checked, bundled only if the shell imports it, and not shown this round (spec §3).

## Links

- Spec: [[../spec.md]] US-06, US-09, AC-15, AC-19, AC-20, AC-20b
- SAD: [[../sad.md]] §4, §5, §6
- Related ADR: [[0002-parse-each-route-file-once-into-one-normalised-route-in-core]] (the parser the test runs)
