---
id: T2
title: "Add roadQualityWord to core from the terrible-zone length share"
layer: "domain"
deps: []
blocks: ["T9"]
acs: ["AC-02"]
files_hint: ["src/core/road-quality.ts", "src/core/road-quality.test.ts"]
owner: "<TBD lead>"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T2 — Add roadQualityWord to core from the terrible-zone length share

## Place in the sequence

- **Blocked by:** nothing · **Blocks:** T9 — Add the start-screen model: buttons, route state, intents and hit areas · **Wave:** 1 (no dependencies).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to see a greeting, the game title and the route I am about to drive, with its length, my best time and the road quality
> **So that** I know what I am playing and how my earlier result compares
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task delivers the road quality word of the route card as one pure function shared with the navigator.

## Inlined context

> **Chosen:** option 1. It is the rule the navigator spec already commits to, it needs only the skeleton, and it keeps the card and the map consistent. This design therefore treats welcome-screen AC-02 as superseded (recorded as a Decision override in `sad.md` §1) and designs the function against the zone rule.
>
> — `adr/0003-compute-road-word-from-terrible-zone-length-share.md, decision outcome, abridged` · full text: [adr/0003-compute-road-word-from-terrible-zone-length-share.md](../adr/0003-compute-road-word-from-terrible-zone-length-share.md)

> - **D5.** Two small pure functions are added to `core`: `roadQualityWord` (ADR-0003) and `bestTimeFor`. The shell never decides what a word or a best time is.
>
> — `sad.md §5, D5, verbatim` · full text: [sad.md](../sad.md)

> │   ├── road-quality.ts           NEW roadQualityWord(routeSkeleton) -> good | soso | bad; 15% / 40% as named constants (ADR-0003)
>
> — `sad.md §5, internal decomposition, abridged` · full text: [sad.md](../sad.md)

The route skeleton and its damage-level zones come from the route-schema feature ([route-schema/spec.md](../../route-schema/spec.md)); if that code is not in `src/core/route/` yet, type the function against a minimal local zone type (`{ from, to, level }` in metres) and swap it for the real type when it lands.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-02 (US-01) — cross-context

> **Given** the route description holds the damage-level zones of the route
> **When** the start screen is shown
> **Then** the road quality word of the route card is «дорога: добра» («road: good») in green when terrible zones make up less than 15% of the route's length, «дорога: так собі» («road: so-so») in yellow when they make up less than 40%, and «дорога: дуже погана» («road: very bad») in red otherwise (the 15% and 40% values are default values that may be tuned); the word depends only on the zones, never on individual holes or humps
>
> — `spec.md §5, AC-02, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Add named constants `TERRIBLE_SHARE_GOOD = 0.15` and `TERRIBLE_SHARE_SOSO = 0.40` — `src/core/road-quality.ts`
- [ ] Implement `roadQualityWord(skeleton)` → `good | soso | bad`: share = total length of terrible zones / route length; below 15% good, below 40% so-so, else bad
- [ ] Unit tests: both constants; shares 0%, 14.9%, 15%, 39.9%, 40%, 100%; moving a hole or hump does not change the word (only zones are inputs)

## Edge cases

| Case | Behaviour |
|---|---|
| Share exactly 15% | `soso` (the limit is exclusive) |
| Share exactly 40% | `bad` |
| No terrible zones | `good` |
| Route length 0 | Not a valid route; the route validator rejects it before this function |

## Definition of Done

- [ ] Unit test passes for the three words and both limits
- [ ] The 15% and 40% values are named constants with a test
- [ ] `src/core/` imports no `phaser`; lint clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
