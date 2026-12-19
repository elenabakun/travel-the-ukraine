---
id: T5
title: "Add start.* strings to uk.json and en.json with a parity test"
layer: "domain"
deps: []
blocks: ["T6", "T8"]
acs: ["AC-01", "AC-04", "AC-05", "AC-07"]
files_hint: ["src/content/i18n/uk.json", "src/content/i18n/en.json", "src/content/i18n/i18n.test.ts"]
owner: "<TBD lead>"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T5 — Add start.* strings to uk.json and en.json with a parity test

## Place in the sequence

- **Blocked by:** nothing · **Blocks:** T6 — Add the preferences model: language, mute and the audio-unlock sound gate, T8 — Draw the start screen: window, title, route card, goal and controls (desktop and phone) · **Wave:** 1 (no dependencies).
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to switch the whole screen between Ukrainian and English
> **So that** I read it in the language I prefer, and the game remembers my choice
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

This task puts every player-facing text of the screen in both string tables, so the language switch changes all of it.

## Inlined context

> | Internationalisation | Two string tables, `uk.json` and `en.json`; new keys `start.*`, `common.back` and `start.routeError` («Не вдалося завантажити маршрут» / «Could not load the route»). A unit test checks that every key exists in both tables; ESLint rejects literals in scenes. Route place names come from the route data in the current language. Default language: `uk` when the browser language starts with `uk`, otherwise `en`; a language switch applies at once and is saved. | `docs/architecture-map.md` §Conventions (Text / i18n), `docs/onboard-computer.md` §7.3, §10 |
>
> — `sad.md §8, Internationalisation, verbatim` · full text: [sad.md](../sad.md)

Texts to add, taken from the acceptance criteria below: title (`game.title` exists), greeting with `{from}` and `{to}`, route line with `{length}`, best-time label and empty value, the three road words, goal heading and sentence, controls heading and the three key rows, the two thumb lines, button «ПОЇХАЛИ!» / «LET'S GO!», language switch, sound and settings labels, `common.back`, `start.routeError` («Не вдалося завантажити маршрут» / «Could not load the route»). Key names `start.*`. Place names are route data, not strings.

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-01 (US-01) — happy path

> **Given** a Player opens the game and the route data is available
> **When** the page has loaded
> **Then** the window is already open over the dimmed scene, with no opening animation, and shows the game title in accent yellow («Подорож Україною» in Ukrainian, «Travel the Ukraine» in English) and, below it, the greeting «Привіт! Сьогодні їдемо з <from> до <to>.» («Hi! Today we drive from <from> to <to>.») with the route's two place names in the current language; on the left, the route card with the route map with field patches, without the player and without progress, the line «<from> → <to> · <length> км» («<from> → <to> · <length> km»), the best-time line and the road quality word
>
> — `spec.md §5, AC-01, verbatim` · full text: [spec.md](../spec.md)

### AC-04 (US-02) — happy path

> **Given** the start screen is open on a desktop
> **When** the Player looks at the right side of the window
> **Then** the Player sees the heading «Мета» («Goal») with the sentence «Доїхати якнайшвидше і не розбити машину.» («Get there fast without wrecking the car.») and the heading «Керування» («Controls») with three rows: `W` or `↑` for gas, `S` or `↓` for brake, `A D` or `← →` for steering, with the same icons as the driving screen's key hint at 82% of its size
>
> — `spec.md §5, AC-04, verbatim` · full text: [spec.md](../spec.md)

### AC-05 (US-02) — happy path

> **Given** the start screen is open on a phone in landscape
> **When** the Player looks at the right side of the window
> **Then** the Player sees the same goal and, instead of the key table, two lines: «ліворуч — кермо, праворуч — педалі» («left thumb: steer, right thumb: pedals»)
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-07 (US-03) — error

> **Given** the route data cannot be loaded or is invalid
> **When** the start screen is shown
> **Then** the Player sees a plain message that the route cannot be loaded, «ПОЇХАЛИ!» is drawn inactive, and pressing it or `Enter` plays the unavailable-action menu sound and does not start a run; the greeting and the route card show no place names, length or road quality word
>
> — `spec.md §5, AC-07, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Add the `start.*` and `common.back` keys to both tables — `src/content/i18n/uk.json`, `en.json`
- [ ] Add a unit test that the set of keys of `uk.json` equals that of `en.json` and that no value is empty — `src/content/i18n/i18n.test.ts`
- [ ] Check `t()` in `src/content/i18n/index.ts` substitutes `{from}`, `{to}`, `{length}`; add the substitution if missing, with a test

## Edge cases

| Case | Behaviour |
|---|---|
| A key exists in one table only | The parity test fails |
| Placeholder missing in one language | The placeholder test fails |

## Definition of Done

- [ ] Parity test passes: every key in both tables
- [ ] Texts match the quoted acceptance criteria exactly
- [ ] Lint clean (no literals added to scenes)
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
