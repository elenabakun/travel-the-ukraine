---
status: draft
feature_size: "S"
tool: "code"
updated_at: "2026-12-19"
---

# Screens — welcome-screen

> The canonical **screen manifest** for the welcome screen, produced by `screens` and read by `tasks` (each `ui` task cites SCR ids and states), `implement` and `review`. Downstream stages reference only this manifest.

## Source

- **Tool:** code. `docs/design-system.md` does not exist, so no design tool is configured; wireframes are inline below. This is a noted degradation, not a failure.
- **Noted gaps:** (1) `ux-flows.md` does not exist; the inventory is derived from spec §4 and `sad.md` §6. (2) There is no design-system inventory; component names come from the shared primitives of `docs/architecture-map.md` §Frontend / UI foundation (painted button, icon, lettered text, segmented control) and the sprite list of `docs/onboard-computer.md` §11 (window frame, buttons, icons, `map-fields`) and `docs/interior-ui.md` §4 (`key-hint-uk` / `key-hint-en`). Run `/sdd:design-system` later to settle names.
- **Visual authority:** the reference images and `prototypes/onboard/` (`docs/visual-acceptance.md` V25, V27, V29); the wireframes show structure, not paint.

## Screens

### SCR-01 — Start screen (window of the on-board computer)

Layout variant is fixed at load by ADR-0001 (`desktop` 1600×900, `phone` 1688×780). Touch targets are measured on the hit area (§10 D10).

| State | Trigger / condition | Components | Source-ref |
|---|---|---|---|
| default (desktop) | AC-01, AC-04, AC-06, AC-09: route loaded, primary pointer not touch; focus on the start button | Window frame, Lettered text, Route card panel (NEW), Route map, Key hint, Primary button + play icon, Segmented control УКР / ENG, Secondary button + speaker icon, Secondary button + gear icon, Focus outline | wireframe A |
| default (phone) | AC-05: primary pointer is touch; two thumb lines instead of the key table | same, without Key hint; Lettered text for the two thumb lines | wireframe B |
| best time none | AC-03: no saved best time, or saved route version differs (spec §6.1) | Lettered text «РЕКОРД —:—» | as A, one line differs |
| road word good / so-so / bad | AC-02: terrible zones under 15% / under 40% / otherwise | Lettered text in green / yellow / red | as A, one word and colour differ |
| route failed | AC-07: route data invalid or missing | Lettered text (plain message `start.routeError`), Primary button drawn inactive, no Route map, no place names, no length | wireframe C |
| language English | AC-10: Player presses ENG | Segmented control (ENG active), all Lettered text from `en.json`, `key-hint-en` | as A, texts differ |
| muted | AC-12: Player presses the sound button | Secondary button + muted speaker icon | as A, icon differs |
| settings unavailable | AC-14: settings content missing | Secondary button + gear icon drawn inactive | as A, one button differs |
| collapsing | AC-06: start pressed; 0.3 s ease-out cubic (0.15 s fade with Reduce motion) | Window frame (scaling toward the compact screen), dimming | wireframe D |
| loading | N/A: the window opens only after `Boot` has loaded the route and sprites, with no opening animation (AC-01) | — | — |
| validation | N/A: the screen has no input fields | — | — |
| success | N/A: success is the collapse into the run (state `collapsing`) | — | — |

Wireframe A — default, desktop (structure only):

```text
+---------------------------------------------------------------+
|                    Подорож Україною (accent)                   |
|        Привіт! Сьогодні їдемо з <from> до <to>.               |
|  +-------------------------+   Мета                           |
|  |   [route map + fields]  |   Доїхати якнайшвидше і не       |
|  |                         |   розбити машину.                |
|  +-------------------------+   Керування                      |
|  <from> → <to> · <km> км       [key hint: W/↑ gas, S/↓ brake,  |
|  РЕКОРД mm:ss   дорога: ...     A D/← → steer]                 |
|  [ > ПОЇХАЛИ! ]*   [УКР|ENG]  [speaker] [gear]                |
+---------------------------------------------------------------+
  * focused: accent-yellow outline
```

Wireframe B — default, phone (right column differs):

```text
|  Мета          Доїхати якнайшвидше і не розбити машину.       |
|  Керування     ліворуч — кермо,                               |
|                праворуч — педалі                              |
```

Wireframe C — route failed:

```text
+---------------------------------------------------------------+
|                    Подорож Україною (accent)                   |
|            Не вдалося завантажити маршрут                      |
|  [ > ПОЇХАЛИ! ] (inactive)  [УКР|ENG]  [speaker]  [gear]      |
+---------------------------------------------------------------+
```

Wireframe D — collapsing: the window rectangle (left 130, top 80, 1340×740 on desktop) shrinks and moves to the compact screen (left 1150, top 650, 380×210) while the dimming fades from 50% to 0.

## New components

| Component | Why no existing primitive fits | Registered in design-system |
|---|---|---|
| Route card panel | A framed, painted panel that holds the route map and three text lines; the primitive list and `onboard-computer.md` §11 have no card or panel sprite (the prototype draws a rounded rectangle) | pending (no design-system file yet) |
