---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-19"
feature_size: "S"
ticket: "implement review of welcome-screen: greeting read «з Сосонка до Гай»"
---

# 0004 — Store the Ukrainian genitive of place names in the route data

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Product owner (asked for correct declension), Claude (implementation session)

## Context

The greeting «Привіт! Сьогодні їдемо з {from} до {to}.» needs both place names in the genitive case in Ukrainian («з Сосонки до Гаю»). The route data held only the base form of each name, so the first build printed «з Сосонка до Гай», which is wrong Ukrainian. The route card line «{from} → {to} · {length} км» uses the base form, as in the approved reference image. English needs no change.

## Decision drivers

- Correct Ukrainian for any route, not only the first one (the route author adds routes as data, with no code change).
- No guessing at runtime: Ukrainian declension depends on gender, stem and exceptions, and a wrong guess is worse than a stored form.
- The change must stay small and testable in `core` and the model.

## Considered options

1. **A genitive field per place name in the route data** (`names.from.ukGenitive`, `names.to.ukGenitive`), required by the route validator.
2. **A declension algorithm** in code that derives the genitive from the base form.
3. **Reword the greeting** so that no declension is needed (for example «Маршрут: Сосонка → Гай»).

## Decision outcome

**Chosen:** option 1. The route author, who knows the name, writes the form once; the game never guesses. The validator rejects a route without the field and the console error names it, so a missing form is found before a player sees it. Option 2 fails on exceptions and on names the algorithm has not seen. Option 3 changes the approved greeting text.

## Consequences

**Positive**
- The greeting is correct for every route whose author supplied the form; a unit test checks «з Сосонки до Гаю».
- English and the route card line are unchanged.

**Negative / costs**
- Every route must carry two extra strings, and the route-schema-draft feature (roadmap step 11) has to include `ukGenitive` in its place-name shape.

## Implementation

`src/core/route-summary.ts` (`PlaceNames`, validation), `src/game/onboard/model/start-screen.ts` (`greetingName`), `src/content/routes/sosonka-hai.json`.
