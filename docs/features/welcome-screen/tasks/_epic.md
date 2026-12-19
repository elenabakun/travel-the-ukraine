# Epic — welcome-screen

> **Spec:** [spec.md](../spec.md) · **Design:** [sad.md](../sad.md) · **Screens:** [screens.md](../screens.md) · **ADRs:** [adr/](../adr/)

## Goal

Ship the start screen of the on-board computer: a window open at game load that names the route, states the goal and the controls in Ukrainian or English, and starts the run with one button or `Enter` (spec §2). It looks no worse than the reference images V25, V27, V29.

## Scope

- **In:** two pure `core` functions (road word, best time), the Phaser-free model of the screen (focus, collapse, preferences, start-screen state), the layout profile, the `start.*` strings, the Phaser view, the boot wiring and the visual shots.
- **Out (spec §3):** pause, settings content, navigator, music and result screens; choosing among routes; tutorial and accounts; music or ambient sound on this screen.

## Task map

```mermaid
flowchart LR
    T1["T1 docs"]
    T2["T2 domain"]
    T3["T3 domain"]
    T4["T4 domain"]
    T5["T5 domain"]
    T6["T6 app"]
    T7["T7 app"]
    T8["T8 ui"]
    T9["T9 ui"]
    T10["T10 wiring"]
    T11["T11 tests"]
    T1
    T2
    T1 --> T3
    T1 --> T4
    T5
    T1 --> T6
    T5 --> T6
    T2 --> T7
    T3 --> T7
    T4 --> T7
    T6 --> T7
    T3 --> T8
    T5 --> T8
    T7 --> T8
    T8 --> T9
    T9 --> T10
    T3 --> T10
    T7 --> T10
    T10 --> T11
```

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| [T1](./t1-allow-model-tests.md) | Allow Phaser-free model tests under src/game/**/model/ | docs | — | `npm run lint` fails on a `phaser` import in a `src/game/**/model/` file and passes on the current tree |
| [T2](./t2-core-road-word-and-best-time.md) | Add roadQualityWord and bestTimeFor to core | domain | — | Unit test passes for the three words and both limits |
| [T3](./t3-layout-profile.md) | Add layoutProfile: desktop or phone from the primary pointer | domain | T1 | Unit tests pass for override and pointer combinations |
| [T4](./t4-focus-and-collapse-models.md) | Add the focus/press model and the collapse model for on-board computer windows | domain | T1 | Unit tests pass for focus order, wrap, press and unavailable intents |
| [T5](./t5-i18n-start-keys.md) | Add start.* strings to uk.json and en.json with a parity test | domain | — | Parity test passes: every key in both tables |
| [T6](./t6-preferences-and-sound-gate.md) | Add the preferences model: language, mute and the audio-unlock sound gate | app | T1, T5 | Unit tests pass for AC-08, AC-10, AC-11 and AC-12 on fakes |
| [T7](./t7-start-screen-model.md) | Add the start-screen model: buttons, route state, intents and hit areas | app | T2, T3, T4, T6 | Unit tests cover AC-03, 06, 07, 09, 13, 14, 15, 16 on fakes (AC-01 content state included) |
| [T8](./t8-start-screen-view-static.md) | Draw the start screen: window, title, route card, goal and controls (desktop and phone) | ui | T3, T5, T7 | `npm run build` and `npm run lint` pass; no literal player-facing strings in the view |
| [T9](./t9-start-screen-view-interaction.md) | Wire pointer, touch and key input, focus outline and collapse drawing in the start screen view | ui | T8 | `npm run lint`, `npm test`, `npm run build` pass |
| [T10](./t10-boot-and-onboard-wiring.md) | Wire layout, RouteLoad and the start screen: open at load and after a drive, begin the run after the collapse | wiring | T9, T3, T7 | Manual run: open → press «ПОЇХАЛИ!» → 0.3 s collapse → run begins with sound |
| [T11](./t11-visual-checks-shots.md) | Extend npm run shots to photograph the start screen for checks V25, V27 and V29 | tests | T10 | `npm run shots` writes the six shots for desktop and phone and exits 0 on a clean page |

## Risks / Hard rules

- Dependency rule (repo ADR-0003): `game → core`, `game → content`, `core → content`; `core` and `src/game/**/model/` never import `phaser` (ESLint, T1).
- The renderer never changes game state; every player-facing string comes from `uk.json` / `en.json`; `localStorage` only in `src/game/storage/`.
- Neighbours not built yet (route data, navigator map, on-board sprites, web font, audio mixer, race scene, `storage/`, `ui/`): tasks build against stand-ins and fakes (sad §11).
- Superseded text: AC-02 follows the terrible-zone length share (ADR-0003).
