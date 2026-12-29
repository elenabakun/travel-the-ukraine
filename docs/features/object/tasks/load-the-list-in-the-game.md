---
id: T8
title: "Load and check the object list when the game starts"
layer: "wiring"
deps: ["T4", "T6"]
blocks: []
acs: ["AC-02"]
files_hint: ["src/game/scenes/Boot.ts", "src/core/object/load-object-list.ts", "src/core/object/load-object-list.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T8 — Load and check the object list when the game starts

## Place in the sequence

- **Blocked by:** T4 — Answer what an object kind is, with its parts in metres, T6 — Make the art step read sizes from the list and write outlines · **Blocks:** — · **Wave:** 5.
- **Lane:** own lane; `Boot.ts` is also edited by other features, so check it is clean first.

## Why (user story)

> **As an** Art author
> **I want** to state in one list what each object is: its names, group, picture, size, and whether it moves
> **So that** every part of the game reads the same definition
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

The running game holds one checked list that later features read.

## Inlined context

> The shell imports the two JSON files and passes them to `core`, which checks them once and answers every question about an object kind.
>
> — `sad.md §5, verbatim` · full text: [sad.md](../sad.md)

> alt the list is valid: object list; else: error naming kind and field, logged.
>
> — `sad.md §6, flow 2, abridged` · full text: [sad.md](../sad.md)

**Precedent.** `src/core/route-load.ts` and `src/game/scenes/Boot.ts` import `sosonka-hai.json` and pass it to `core`. No feature draws objects yet, so there is nothing new on screen.

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-02 (US-01) — cross-context

> **Given** an accepted object list
> **When** another part of the game asks for an object kind
> **Then** it gets that entry's names, group, picture, size, ground point, flags, damage rating and, for a given car height, the hard part and the light part, the same for every asker, and a kind that is not listed is reported by its name
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `load-object-list.ts`: parse once and return the list or the errors
- [ ] `Boot.ts`: import both JSON files, call it, `console.error` each error, keep the list in the Phaser registry
- [ ] `load-object-list.test.ts`: valid and invalid input

## Edge cases

| Case | Behaviour |
|---|---|
| Invalid list | Every error is logged; the game still starts, with no object list |
| `npm run shots` | Fails on any console error, so the shipped list must be valid |

## Definition of Done

- [ ] `load-object-list.test.ts` passes
- [ ] `npm run build` and `npm run shots` pass with no console error
- [ ] every Hard rule inlined above still holds
- [ ] `npm run lint` and `npm test` pass
