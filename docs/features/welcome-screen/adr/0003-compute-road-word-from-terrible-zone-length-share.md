---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-19"
feature_size: "S"
ticket: "docs/features/navigator/spec.md §1 Decision override; docs/features/welcome-screen/spec.md AC-02"
---

# 0003 — Compute the road word from the length share of terrible zones

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Tech Lead, Claude (design session)

## Context

The route card shows one road quality word, «дорога: добра / так собі / дуже погана». Two written rules disagree. This feature's spec (AC-02) and `docs/onboard-computer.md` §5 and §6.2 count holes and humps per 100 m segment (a segment is broken at hazard score 4 or more) and set the word by the share of broken segments. The newer navigator spec records a "Decision override": the word follows the damage-level zones, with the limits 15% and 40% applied to the share of the route's length that lies in terrible zones ([`navigator/spec.md`](../../navigator/spec.md) §1 and AC-12). Its reason is that with the scene-rule spacings a good zone always scored so-so by the count, so green never appeared; the route-schema-draft spec records the same finding as an open question ([`route-schema-draft/spec.md`](../../route-schema-draft/spec.md) §8). I have not checked the finding against route data, which does not exist yet.

## Decision drivers

- The route card and the navigator map must give the same verdict for the same road: one pure function in `core`, seen by both.
- The card is built from the route skeleton, the first level of the route description; the derived detail (every hole and hump) should not be needed to draw the start screen.
- The word must not change when only a single hole or object of the route changes (navigator AC-05).
- Defaults are named constants with a unit test (`CLAUDE.md`).

## Considered options

1. **Length share of terrible damage-level zones.** `roadQualityWord(routeSkeleton)` in `core`: below 15% good, below 40% so-so, otherwise very bad (default values).
2. **Hazard score per 100 m segment** as written in welcome-screen AC-02: score 1 per pothole, 2 per big pothole and per hump, broken at 4 or more, word by the share of broken segments.

## Decision outcome

**Chosen:** option 1. It is the rule the navigator spec already commits to, it needs only the skeleton, and it keeps the card and the map consistent. This design therefore treats welcome-screen AC-02 as superseded (recorded as a Decision override in `sad.md` §1) and designs the function against the zone rule.

## Consequences

**Positive**
- One function and one set of limits for the card and the navigator; the card does not depend on the derived route detail.
- Editing a zone's range or level in the skeleton moves the word, and moving a hole does not.

**Negative**
- The text of spec AC-02 and of `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1 is now wrong until someone amends it; design does not edit the spec. A developer who implements AC-02 literally builds the superseded rule.
- The 15% and 40% limits were chosen for the segment count; whether they feel right measured by zone length is untested (the navigator spec defers it to the first playtest).

**Neutral**
- Both rules return the same three words in the same three colours (green, yellow, red); only the measure differs, so the view does not change.

## Links

- Spec: [[../spec.md]] (AC-02 superseded)
- SAD: [[../sad.md]] §1, §4, §5
- Related: [[../../navigator/spec.md]] (AC-12), [[../../route-schema-draft/spec.md]]
