---
id: T4
title: "Answer what an object kind is, with its parts in metres"
layer: "app"
deps: ["T2", "T3"]
blocks: ["T7", "T8"]
acs: ["AC-02", "AC-05"]
files_hint: ["src/core/object/object-kind.ts", "src/core/object/object-kind.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T4 — Answer what an object kind is, with its parts in metres

## Place in the sequence

- **Blocked by:** T2 — Check the object list and report every mistake, T3 — Work out the hard and light solid parts for a car height · **Blocks:** T7 — Test the shipped list, outlines and solid parts over all 34 objects, T8 — Load and check the object list when the game starts · **Wave:** 3.
- **Lane:** own lane.

## Why (user story)

> **As an** Art author
> **I want** to state in one list what each object is: its names, group, picture, size, and whether it moves
> **So that** every part of the game reads the same definition
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

The one question every later feature asks, answered the same for everyone.

## Inlined context

> The stored outline of a kind holds the picture's width and height in pixels and, for each row from the top, pairs of start and end columns. Metres follow from the entry's size: a pixel is `width_m / width` wide and `height_m / height` high, and the ground point is the bottom centre. A row lies within a height only when its whole height does.
>
> — `sad.md §5, «stored outline», verbatim` · full text: [sad.md](../sad.md)

> alt the kind is listed: entry, hard part and light part; else the kind is not listed: unknown kind, by name.
>
> — `sad.md §6, flow 2 «a feature asks for an object kind», abridged` · full text: [sad.md](../sad.md)

> The later features `hazards`, `off-road`, `vehicle`, `scene-objects` and `collision` read it and add only what is special to them.
>
> — `sad.md §1, abridged` · full text: [sad.md](../sad.md)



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

### AC-05 (US-02) — domain invariant

> **Given** the picture the game ships
> **When** the art is prepared twice
> **Then** both preparations give the same outline pixel for pixel, the outline and the solid part are measured in metres and do not change with the distance at which the object is drawn, and the outline the game uses is the one that was tested
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `object-kind.ts`: `objectKind(list, id, carHeightM = CAR_SOLID_HEIGHT_M)` returns the entry with `hard` and `light`, or `{ ok: false, error }` naming the kind
- [ ] `object-kind.ts`: express the runs in metres from the ground point: `x` from the bottom centre, `y` upward
- [ ] `object-kind.test.ts`: listed kind, unknown kind, two askers get equal values, metre values of a small outline

## Edge cases

| Case | Behaviour |
|---|---|
| Unknown kind | Reported by its name; nothing returned in its place |
| Caller changes a returned value | The next caller still gets the original |
| Different car heights | Different parts, same entry |

## Definition of Done

- [ ] `object-kind.test.ts` passes
- [ ] Metre values come from the entry size and outline only, with no drawing distance as input
- [ ] every Hard rule inlined above still holds
- [ ] `npm run lint` and `npm test` pass
