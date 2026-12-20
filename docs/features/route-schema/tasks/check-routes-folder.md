---
id: T8
title: "Check every route file in a folder, with file names in every error"
layer: "infra"
deps: ["T5"]
blocks: ["T9"]
acs: ["AC-14", "AC-15"]
files_hint: ["src/core/route/check-routes-folder.ts", "src/core/route/check-routes-folder.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T8 — Check every route file in a folder, with file names in every error

## Place in the sequence

- **Blocked by:** T5 — Check settlements and landscape zones, merge village zones, attach the version · **Blocks:** T9 — Write the first complete route file and check every committed route · **Wave:** 6 (after its deps).
- **Lane:** own lane.

## Why (user story)

> **As a** Route author
> **I want** every invalid file reported with the file name and the field
> **So that** I can fix it before the game is published
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task gives CI one function that reads a folder of route files, so one bad file is reported with its name before a deploy.

## Inlined context

> **Chosen:** Option 1. JSON needs no build step, imports natively in Vite and matches the stand-in. The function `checkRoutesFolder(folder)` reads every `.json` in a folder with Node's `fs` (so `core` does not import content), parses the text (invalid JSON is reported with the file name) and passes the base name and the data to `parseRoute`; the test `routes-folder.test.ts` runs it on `src/content/routes/` and on a temporary folder with a second route copied in; a file the parser rejects fails `npm test`, which CI already runs, and a new file is checked with no change of code. The parser rejects unknown fields, so a stated `version`, `lengthMetres` or `id` fails with file and field. The cost is no comments in the file and long files; the Route author keeps notes in the commit or beside the route in the docs.
>
> — `adr/0003, Decision outcome «Chosen», verbatim` · full text: [0003-write-routes-as-strict-json-and-check-every-file-in-one-test.md](../adr/0003-write-routes-as-strict-json-and-check-every-file-in-one-test.md)

> ├── check-routes-folder.ts   checkRoutesFolder(folder) reads every .json in a folder with fs, parses the text (invalid JSON is reported with the file name) and runs parseRoute on each; returns the list of errors
> ├── routes-folder.test.ts   runs checkRoutesFolder on src/content/routes/ (no import of content) and on a temporary folder with a second route copied in
>
> — `sad.md §5, check-routes-folder.ts and routes-folder.test.ts lines, verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 2: CI checks every route**
>
> ```mermaid
> sequenceDiagram
>     participant CI as CI test run
>     participant Test as route checks
>     participant Files as route files
>     participant Lib as route module
>     CI->>Test: run the tests
>     Test->>Files: read every file in the folder
>     loop each file
>         Test->>Lib: parse the file with its name
>         Lib-->>Test: route or error with file and field
>     end
>     Test-->>CI: fail when any file is rejected
> ```
>
> — `sad.md §6, Critical flow 2, verbatim` · full text: [sad.md](../sad.md)

> | Agreement of committed routes | 100% of committed routes pass the check before every deploy | the project's automated checks |
>
> — `spec.md §6, «Agreement of committed routes», verbatim` · full text: [spec.md](../spec.md)

> | R4. The all-files test reads the folder with `fs`, so it runs in Node only and not in the browser bundle | Low | the game imports its one route directly and parses it at boot, so the browser still checks what it shows | Tech Lead |
>
> — `sad.md §11, R4, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no external API surface. Function this task adds: `checkRoutesFolder(folder) → list of errors` (empty list = every file accepted); reads every `.json` in `folder` with Node `fs`.

## Acceptance criteria

### AC-14 — error

> **Given** a route file with an invalid value, such as a negative stretch length, a length that is not a number or a lane count of zero
> **When** the file is checked, or the game loads the file it draws from and validates it
> **Then** it is rejected with a message that names the file, the field and what is wrong, and nothing in the file is repaired; when the game is the checker, the player sees only the route-cannot-be-loaded message of the welcome screen, and the file and the field go to the browser console
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

### AC-15 — error

> **Given** a committed route file that is invalid
> **When** the project's automated checks run before a deploy
> **Then** they fail, so the game is not published with a route that every player would be refused
>
> — `spec.md §5, AC-15, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Read every `.json` of a folder with `fs`; parse the text; invalid JSON reported with the file name; pass base name and data to `parseRoute` — `src/core/route/check-routes-folder.ts`
- [ ] Return the list of errors (one per rejected file) — `src/core/route/check-routes-folder.ts`
- [ ] Tests on temporary folders holding a small valid route fixture and bad files: invalid JSON, a file rejected by the parser, an empty folder — `src/core/route/check-routes-folder.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| A `.json` that is not valid JSON | Error names the file; the other files are still checked |
| A folder with no route files | Empty error list; the test for the real folder (T9) asserts the folder is not empty |
| A non-`.json` file in the folder | Ignored |

## Definition of Done

- [ ] Test for AC-15 mechanism passes: a rejected file makes the returned list non-empty
- [ ] AC-14 message contains the file name for invalid JSON
- [ ] `npm run lint` and `npm test` clean
