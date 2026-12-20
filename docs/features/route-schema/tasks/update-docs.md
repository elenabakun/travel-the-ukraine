---
id: T11
title: "Update the architecture map and the spec follow-up lines"
layer: "docs"
deps: ["T5"]
blocks: []
acs: []
files_hint: ["docs/architecture-map.md", "docs/features/route-schema/spec.md"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Self-contained task: work from what is inlined; if a slice is insufficient or contradicts the code, open the named file and follow it. Do not invent the missing part. Every chunk ends with its provenance signature; the source always wins. -->

# T11 — Update the architecture map and the spec follow-up lines

## Place in the sequence

- **Blocked by:** T5 — Check settlements and landscape zones, merge village zones, attach the version · **Blocks:** — · **Wave:** 6 (after its deps).
- **Lane:** own lane.

## Why (user story)

> **As a** Route author
> **I want** every invalid file reported with the file name and the field
> **So that** I can fix it before the game is published
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

This task makes the written rules match the built behaviour: results instead of throws, no version in the file, and the whole-metre rule stated in the spec.

## Inlined context

> | R1. The whole-metre rule and the half-open ranges are not stated in the spec | Medium | add one line to spec §5 AC-07 and §6 after this design (the spec follow-up in the handoff); until then this SAD governs | Product owner |
>
> — `sad.md §11, R1, verbatim` · full text: [sad.md](../sad.md)

> | R7. `docs/architecture-map.md` still says an invalid route throws and that a route file has a version | Low | update the Error handling convention and the content row of the module inventory when this feature is built | Tech Lead |
>
> — `sad.md §11, R7, verbatim` · full text: [sad.md](../sad.md)

> Decision override: `parseRoute` returns a result `{ ok, route | error }` instead of throwing, and route files hold no `version` — rationale: the shell must log file and field and show the route-cannot-be-loaded message, and the tests collect errors without exceptions; spec AC-20b forbids a stated version. Both differ from `docs/architecture-map.md` (§Error handling says «throws», the module-inventory row says «with a version»), which is updated by the follow-up in §11 R7.
>
> — `sad.md §1, decision override on the result shape, verbatim` · full text: [sad.md](../sad.md)

> - **Error handling:** route files are validated by `core` on load. An invalid route throws an error naming the file and the field, and the boot/menu scene shows it. There are no silent defaults for bad data.
>
> — `docs/architecture-map.md §Conventions, Error handling (current text), verbatim` · full text: [architecture-map.md](../../../architecture-map.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

This task has no spec acceptance criterion of its own: it delivers the follow-ups the design recorded (SAD §11 R1 and R7, quoted above). Its check is that the edited passages match the behaviour tested in T2–T5.

## Checklist

- [ ] Error handling convention: `parseRoute` returns `{ ok: false, error }` naming file and field; the shell logs it and shows the message — `docs/architecture-map.md`
- [ ] Content row of the module inventory: a route file has no version (computed) and no id (the file name) — `docs/architecture-map.md`
- [ ] Spec: add the whole-metre and half-open rule to AC-07 and §6 as one line each; do not change any other criterion — `docs/features/route-schema/spec.md`

## Edge cases

| Case | Behaviour |
|---|---|
| A spec edit other than the one line | Out of scope: the spec is the owner's; open questions in spec §8 stay as written |

## Definition of Done

- [ ] The two architecture-map passages no longer contradict `parse-route.ts`
- [ ] Spec AC-07 and §6 state whole metres and half-open ranges
- [ ] `npm run lint` clean
