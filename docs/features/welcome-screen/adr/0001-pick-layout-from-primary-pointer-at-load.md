---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-19"
feature_size: "S"
ticket: "docs/features/welcome-screen/spec.md §8, open question 2 (phone layout rule)"
---

# 0001 — Pick the layout from the primary pointer once at load

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Tech Lead (owner of the question), Claude (design session)

## Context

The start screen has two layouts: a key table on a desktop (AC-04) and a two-line thumb hint on a phone (AC-05). The approved art has two reference sizes, desktop 1600×900 and phone 1688×780, which is 844×390 CSS px at 2× ([`docs/interior-ui.md`](../../../interior-ui.md) §3). `src/main.ts` today fixes one canvas of 1600×900. The spec says the phone rule is "the one the driving screen uses", but the driving screen has no such rule yet, so this decision settles it for the whole game: the layout, the canvas size, the controls shown and the touch targets.

## Decision drivers

- Spec §6: every control of the start screen is at least 70 CSS px on its shorter side at 844×390 CSS px; both layouts look no worse than the reference images (V25, V27, V29).
- The layout must be known before the Phaser game is created, because the canvas size is part of the game config (the scale manager's FIT mode keeps the aspect ratio; `src/main.ts`).
- The same rule must serve the driving screen, the on-board computer and the touch controls (several modules read it).
- The visual test mode has to photograph both layouts from a desktop Chrome (`npm run shots`).

## Considered options

1. **Primary pointer is touch, read once at load.** `matchMedia('(pointer: coarse)')`: the `pointer` media feature reports the accuracy of the primary pointing device and `coarse` means a finger-like one ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/pointer)). The result is fixed for the visit.
2. **Screen size rule.** The phone layout when the viewport's shorter side is below a threshold (for example 500 CSS px), re-evaluated on resize.
3. **Any touch input present.** `matchMedia('(any-pointer: coarse)')`, true when any input device is touch ([MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/any-pointer)).

## Decision outcome

**Chosen:** option 1. It follows how the player actually steers (thumbs or keys) and not how large the window is, so a small desktop window keeps the key table and a tablet gets touch controls. It is computed once, before `new Game`, so the canvas size never changes during a visit. A URL value `?layout=phone|desktop` overrides it for the visual test mode and for manual checks.

## Consequences

**Positive**
- One small pure function `layoutProfile(primaryPointerIsCoarse, override)` decides the layout for the whole game, with a unit test on its inputs.
- The canvas size, the hint, the controls and the touch-size checks all read one value.
- `npm run shots` photographs both layouts without touch emulation.

**Negative**
- The browser decides what "primary" is. A Firefox bug report describes a Windows touch screen reported as the primary pointer even with a mouse attached ([bug 1635469](https://bugzilla.mozilla.org/show_bug.cgi?id=1635469)); such a touch laptop may get the phone layout until a manual switch exists.
- No live switch: rotating or resizing does not change the layout. A phone held in portrait is not covered by this decision.

**Neutral**
- That real phones report `pointer: coarse` is taken from the MDN definition and is not yet verified on a device; it is checked on the playable phone step (roadmap step 7).
- A manual layout switch in the settings can be added later without changing the rule.

## Links

- Spec: [[../spec.md]] (§8 open question 2, AC-04, AC-05, §6 touch targets)
- SAD: [[../sad.md]] §4
- Related ADR: [[0002-drive-start-screen-from-a-phaser-free-model]] 
