---
id: T2
title: "Add roadQualityWord and bestTimeFor to core"
layer: "domain"
deps: []
blocks: ["T7"]
acs: ["AC-02", "AC-03"]
files_hint: ["src/core/road-quality.ts", "src/core/road-quality.test.ts", "src/core/best-time.ts", "src/core/best-time.test.ts"]
owner: "<TBD lead>"
estimate: "M"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T2 — Add roadQualityWord and bestTimeFor to core

## Place in the sequence

- **Blocked by:** nothing · **Blocks:** T7 — Add the start-screen model: buttons, route state, intents and hit areas · **Wave:** 1 (no dependencies).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to see a greeting, the game title and the route I am about to drive, with its length, my best time and the road quality
> **So that** I know what I am playing and how my earlier result compares
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task delivers the road quality word of the route card as one pure function shared with the navigator. This task delivers the best-time value of the route card, and the «РЕКОРД —:—» case when nothing valid is saved.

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

> - **D5.** Two small pure functions are added to `core`: `roadQualityWord` (ADR-0003) and `bestTimeFor`. The shell never decides what a word or a best time is.
> │   ├── best-time.ts              NEW bestTimeFor(saved, route) -> seconds | null; null when the saved route version differs
>
> — `sad.md §5, D5 and internal decomposition, abridged` · full text: [sad.md](../sad.md)

>   - Saved best-time data that does not match the route's current version: the best-time line shows «РЕКОРД —:—».
>   - Saved preferences edited by hand to invalid values: the game ignores invalid values and uses the defaults, with no error shown.
>
> — `spec.md §6.1, abuse cases, abridged` · full text: [spec.md](../spec.md)

The route skeleton and its damage-level zones come from the route-schema-draft feature ([route-schema-draft/spec.md](../../route-schema-draft/spec.md)); if that code is not in `src/core/route/` yet, type the function against a minimal local zone type (`{ from, to, level }` in metres) and swap it for the real type when it lands.

Storage access is `src/game/storage/` (roadmap step 8); this function is pure and takes the already-read saved value. The saved record is `travel.best.<routeId>`; it carries the time in seconds and the route version it was set on.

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

### AC-03 (US-01) — cross-context

> **Given** the Player has finished the route before and a best time is saved for it
> **When** the start screen is shown
> **Then** the route card shows «РЕКОРД» followed by that time as minutes and seconds («BEST» in English), and when no best time is saved it shows «РЕКОРД —:—» («BEST —:—»)
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Add named constants `TERRIBLE_SHARE_GOOD = 0.15` and `TERRIBLE_SHARE_SOSO = 0.40` — `src/core/road-quality.ts`
- [ ] Implement `roadQualityWord(skeleton)` → `good | soso | bad`: share = total length of terrible zones / route length; below 15% good, below 40% so-so, else bad
- [ ] Unit tests: both constants; shares 0%, 14.9%, 15%, 39.9%, 40%, 100%; moving a hole or hump does not change the word (only zones are inputs)
- [ ] Implement `bestTimeFor(saved, route)` → seconds or `null`; `null` when `saved` is missing, malformed, not a finite positive number, or its route version differs from the route’s — `src/core/best-time.ts`
- [ ] Unit tests: matching version → seconds; differing version → null; missing → null; `NaN`, negative, string → null
- [ ] Export a small pure formatter `formatBestTime(seconds | null)` → `mm:ss` or `—:—`, tested (the view uses it)

## Edge cases

| Case | Behaviour |
|---|---|
| Share exactly 15% | `soso` (the limit is exclusive) |
| Share exactly 40% | `bad` |
| No terrible zones | `good` |
| Route length 0 | Not a valid route; the route validator rejects it before this function |
| No best time saved | `null`, the card shows «РЕКОРД —:—» («BEST —:—») |
| Saved record edited by hand to an invalid value | `null`, no error shown |
| Route version changed after the best time was set | `null` |
| Time of 0 or over 59:59 | Not a real result; 0 and negatives → `null`; minutes are not capped at 59 (e.g. `75:03`) |

## Definition of Done

- [ ] Unit test passes for the three words and both limits
- [ ] The 15% and 40% values are named constants with a test
- [ ] `src/core/` imports no `phaser`; lint clean
- [ ] Unit tests pass for matching, differing, missing and invalid values
- [ ] `formatBestTime(null)` gives `—:—`
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
