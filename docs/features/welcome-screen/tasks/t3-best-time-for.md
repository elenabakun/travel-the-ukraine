---
id: T3
title: "Add bestTimeFor to core: saved best time checked against route version"
layer: "domain"
deps: []
blocks: ["T9"]
acs: ["AC-03"]
files_hint: ["src/core/best-time.ts", "src/core/best-time.test.ts"]
owner: "<TBD lead>"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T3 — Add bestTimeFor to core: saved best time checked against route version

## Place in the sequence

- **Blocked by:** nothing · **Blocks:** T9 — Add the start-screen model: buttons, route state, intents and hit areas · **Wave:** 1 (no dependencies).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to see a greeting, the game title and the route I am about to drive, with its length, my best time and the road quality
> **So that** I know what I am playing and how my earlier result compares
>
> — `spec.md §4, US-01, verbatim` · full text: [spec.md](../spec.md)

This task delivers the best-time value of the route card, and the «РЕКОРД —:—» case when nothing valid is saved.

## Inlined context

> - **D5.** Two small pure functions are added to `core`: `roadQualityWord` (ADR-0003) and `bestTimeFor`. The shell never decides what a word or a best time is.
> │   ├── best-time.ts              NEW bestTimeFor(saved, route) -> seconds | null; null when the saved route version differs
>
> — `sad.md §5, D5 and internal decomposition, abridged` · full text: [sad.md](../sad.md)

>   - Saved best-time data that does not match the route's current version: the best-time line shows «РЕКОРД —:—».
>   - Saved preferences edited by hand to invalid values: the game ignores invalid values and uses the defaults, with no error shown.
>
> — `spec.md §6.1, abuse cases, abridged` · full text: [spec.md](../spec.md)

Storage access is `src/game/storage/` (roadmap step 8); this function is pure and takes the already-read saved value. The saved record is `travel.best.<routeId>`; it carries the time in seconds and the route version it was set on.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 (US-01) — cross-context

> **Given** the Player has finished the route before and a best time is saved for it
> **When** the start screen is shown
> **Then** the route card shows «РЕКОРД» followed by that time as minutes and seconds («BEST» in English), and when no best time is saved it shows «РЕКОРД —:—» («BEST —:—»)
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Implement `bestTimeFor(saved, route)` → seconds or `null`; `null` when `saved` is missing, malformed, not a finite positive number, or its route version differs from the route’s — `src/core/best-time.ts`
- [ ] Unit tests: matching version → seconds; differing version → null; missing → null; `NaN`, negative, string → null
- [ ] Export a small pure formatter `formatBestTime(seconds | null)` → `mm:ss` or `—:—`, tested (the view uses it)

## Edge cases

| Case | Behaviour |
|---|---|
| No best time saved | `null`, the card shows «РЕКОРД —:—» («BEST —:—») |
| Saved record edited by hand to an invalid value | `null`, no error shown |
| Route version changed after the best time was set | `null` |
| Time of 0 or over 59:59 | Not a real result; 0 and negatives → `null`; minutes are not capped at 59 (e.g. `75:03`) |

## Definition of Done

- [ ] Unit tests pass for matching, differing, missing and invalid values
- [ ] `formatBestTime(null)` gives `—:—`
- [ ] `src/core/` imports no `phaser`; lint clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
