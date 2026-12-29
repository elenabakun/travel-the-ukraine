---
id: T2
title: "Check the object list and report every mistake"
layer: "domain"
deps: ["T1"]
blocks: ["T4", "T5"]
acs: ["AC-01", "AC-06", "AC-07", "AC-08", "AC-09"]
files_hint: ["src/core/object/object-list.ts", "src/core/object/parse-object-list.ts", "src/core/object/parse-object-list.test.ts"]
owner: "Tech Lead"
estimate: "M"
context_budget: "M"
status: "todo"
step: ""
---

# T2 — Check the object list and report every mistake

## Place in the sequence

- **Blocked by:** T1 — Make an outline from the opacity of a picture · **Blocks:** T4 — Answer what an object kind is, with its parts in metres, T5 — Write the object list for all 34 kinds · **Wave:** 2.
- **Lane:** own lane.

## Why (user story)

> **As an** Art author
> **I want** every invalid entry reported with its object kind and the field
> **So that** I fix it before the game is published
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

The types of an entry and the check that accepts a valid list or names every mistake.

## Inlined context

> `src/core/` is Phaser-free; `content` holds data; the Phaser shell is in `game`. `core → content` for types only.
>
> — `sad.md §2 and §5, abridged` · full text: [sad.md](../sad.md)

> Error handling: every invalid entry is reported, each error as `file · kind.field · problem`; no defaults, nothing repaired; unknown fields refused. This differs from route files, which stop at the first error, because spec US-04 asks for every invalid entry.
>
> — `sad.md §8, abridged` · full text: [sad.md](../sad.md)

> A hand-written outline or solid part is refused with a message that both are made only from the picture.
>
> — `sad.md §8, abridged` · full text: [sad.md](../sad.md)

> A hand-edited object list with absurd sizes or ratings: refused by the range checks, never partly loaded.
>
> — `spec.md §6.1, abuse cases, abridged` · full text: [spec.md](../spec.md)

**File format (fixed by this breakdown).** `objects.json` is `{ "kinds": [entry, …] }`, strict JSON. An entry:
`id` (the kind, former sprite name) · `name: { uk, en }` · `group` (`road-hole` `road-hump` `vehicle` `bush` `tree` `building` `crop` `grass-tuft`) · `picture` (path under `public/assets/`) · `width_m` · `height_m` · `ground_point` (`"bottom-centre"`) · `moving` (`"static"` | `"dynamic"`) · `solid` (boolean) · `damage_rating` (number 0–100) · `route_version` (boolean) · `lies_flat` (optional, `true`).
Outlines come in as `Record<id, Outline>`. `src/core/route/parse-util.ts` has `isObj` and `isText` to reuse; its `fail` throws on the first error, so do not use it here.

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** an Art author adds an entry with a name in Ukrainian and in English, a group, a picture, a width and a height in metres, a ground point at the bottom centre of the picture, static or dynamic, solid or not, a damage rating, whether the route version covers it and, for an object that lies in the road, a lying-flat mark
> **When** the object list is checked
> **Then** it is accepted, and an entry without a lying-flat mark is a standing object
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-06 (US-02) — authorization

> **Given** an Art author writes an outline or a solid part by hand into an entry
> **When** the object list is checked
> **Then** the check refuses the entry, names the object kind and the field, and says that both are made only from the picture
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

### AC-07 (US-03) — happy path

> **Given** an Art author states for one object that it is solid, with a damage rating of 70, and for another that it is not solid, with a damage rating of 5
> **When** the object list is checked
> **Then** both are accepted, and each keeps its solidity and rating
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

### AC-08 (US-04) — error

> **Given** an entry with a width or height of zero or less, a damage rating outside 0 to 100, or a picture with no opaque pixel
> **When** the object list is checked
> **Then** the check rejects it, names the object kind, the field and what is wrong, and repairs nothing by itself
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-09 (US-04) — error

> **Given** an entry with no group, no picture, no name in one of the two languages, no width or height, no static or dynamic mark, no solidity, no damage rating or no route-version mark, or two entries with the same object kind
> **When** the object list is checked
> **Then** the check rejects the list, names the object kind and the field, and fills in no default
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `object-list.ts`: `ObjectKind`, `ObjectList` types
- [ ] `parse-object-list.ts`: `parseObjectList(fileName, raw, outlines)` returns `{ ok: true, list }` or `{ ok: false, errors }` with every error
- [ ] `parse-object-list.ts`: special message for `outline`, `solidPart`, `hardPart`, `lightPart` written in an entry
- [ ] `parse-object-list.test.ts`: one test per rejection kind, one with two bad entries, one accepted list without `lies_flat`, solid 70 and not solid 5

## Edge cases

| Case | Behaviour |
|---|---|
| Two entries with the same `id` | Rejected, naming the kind |
| Missing required field | Named; no default filled in |
| `width_m` 0 or less, rating outside 0–100 | Rejected with kind, field and problem |
| No outline for a kind, or an outline with no opaque pixel | Rejected on `picture` |
| An outline with no entry | Rejected as stale |
| Unknown field or unknown group | Rejected |

## Definition of Done

- [ ] `parse-object-list.test.ts` passes
- [ ] Two bad entries give two errors, and no list is returned
- [ ] No field is ever filled in or changed
- [ ] every Hard rule inlined above still holds
- [ ] `npm run lint` and `npm test` pass
