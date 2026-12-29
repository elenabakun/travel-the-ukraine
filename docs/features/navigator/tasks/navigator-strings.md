---
id: T7
title: "Add the navigator strings in Ukrainian and English"
layer: "ui"
deps: []
blocks: ["T10", "T11", "T13"]
acs: ["AC-11"]
files_hint: ["src/content/i18n/uk.json", "src/content/i18n/en.json", "src/content/i18n/i18n.test.ts"]
owner: "Tech Lead"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- Inline the slice the task needs, name where it came from, keep the link as the fallback. Every chunk ends with a provenance signature `<file> §<section>, <identifier>, verbatim|abridged`. The source always wins: if a slice is insufficient, ambiguous or contradicts the code, open the named file for the full text and follow that. Do not invent the missing part. -->

# T7 — Add the navigator strings in Ukrainian and English

## Place in the sequence

- **Blocked by:** none · **Blocks:** T10 — Draw the moving part of RouteMapView: the driven part, the marker and the labels, T11 — Host the compact map and the warning line on the dashboard and feed them the distance from the race scene, T13 — Add LargeNavigatorView: the large map, the «Попереду» rows and the «Позначки» legend · **Wave:** 1 (no dependencies, can start at once).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** a large map with village names, the start and finish, the next things ahead and a legend
> **So that** I can plan the drive while the game is paused
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

This task delivers every player-facing text of the navigator in both languages, so the views contain no literals and a language switch changes them at once.

## Inlined context

> | Internationalisation | every player-facing string from `uk.json` and `en.json`; village names come from the route skeleton in both languages; the shape and colours never depend on the language | architecture map §Text / i18n; spec AC-11 |
>
> — `sad.md §8, Crosscutting, Internationalisation, verbatim` · full text: [sad.md](../sad.md)

> ├── content/i18n/               changed  uk.json, en.json: map.*, ahead.*, legend.*, warning.*
>
> — `sad.md §5, Internal decomposition, i18n, verbatim` · full text: [sad.md](../sad.md)

> | `nav.warnBad` | {m} м · дуже погана дорога | {m} m · very bad road |
> | `nav.ahead` | Попереду | Ahead |
> | `nav.finish` | фініш, {to} | finish, {to} |
> | `nav.legend` | Позначки | Legend |
> | `nav.good` / `.soso` / `.bad` | добра дорога / так собі / розбита | good road / so-so / broken |
> | `nav.ghost` | де ти був у рекордному заїзді | your best run at this time |
>
> — `docs/onboard-computer.md §10, nav.* rows, verbatim` (wording only; this feature uses the SAD's key families, see the checklist) · full text: [spec.md](../spec.md)

> **Then** the line shows «⚠ 300 м · дуже погана дорога» («⚠ 300 m · very bad road» in English) with the distance rounded down to a multiple of 50 metres, and 50 metres at the smallest
>
> — `spec.md §5, AC-06, the warning text, verbatim` · full text: [spec.md](../spec.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-11 (US-04) — cross-context

> **Given** the Navigator tab or the compact map is shown in Ukrainian
> **When** the Player switches the language to English
> **Then** the village names, the labels, the warning text and the headings change to English at once, while the shape and colours of the map do not change
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Keys in the SAD's families `map.*`, `ahead.*`, `legend.*`, `warning.*` (SAD §5): warning «⚠ {m} м · дуже погана дорога» / «⚠ {m} m · very bad road»; headings «Попереду» / «Ahead» and «Позначки» / «Legend»; row captions «дуже погана дорога» / «very bad road» and «фініш, {to}» / «finish, {to}»; legend of the three road colours (wording from `docs/onboard-computer.md` §6: «добра дорога», «так собі», «розбита» / «good road», «so-so», «broken»); the labels А and Б already exist as `hud.routeFrom` / `hud.routeTo` (en «A» / «B») — reuse them, add no duplicate — `src/content/i18n/uk.json`, `src/content/i18n/en.json`
- [ ] Extend the table test: the new keys exist in both files with the same placeholders, and the AC-06 texts are exactly as quoted — `src/content/i18n/i18n.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| a key in one language only | the existing «same keys» test fails |
| placeholders differ between languages | the existing «same placeholders» test fails |

## Definition of Done

- [ ] `i18n.test.ts` passes with the new keys and the exact AC-06 texts
- [ ] no literal player-facing string is added anywhere else
- [ ] `npm run lint` and `npm test` clean
