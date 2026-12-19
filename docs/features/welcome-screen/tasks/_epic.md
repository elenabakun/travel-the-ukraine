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
    T6["T6 domain"]
    T7["T7 domain"]
    T8["T8 app"]
    T9["T9 app"]
    T10["T10 ui"]
    T11["T11 ui"]
    T12["T12 wiring"]
    T13["T13 wiring"]
    T14["T14 tests"]
    T1
    T2
    T3
    T1 --> T4
    T1 --> T5
    T1 --> T6
    T7
    T1 --> T8
    T7 --> T8
    T2 --> T9
    T3 --> T9
    T4 --> T9
    T5 --> T9
    T6 --> T9
    T8 --> T9
    T4 --> T10
    T7 --> T10
    T9 --> T10
    T10 --> T11
    T4 --> T12
    T9 --> T12
    T11 --> T13
    T12 --> T13
    T13 --> T14
```

## Tasks

See [tracker.md](./tracker.md) for status. Machine contract: [tasks.json](../tasks.json).

| # | Task | Layer | Blocked by | DoD (short) |
|---|---|---|---|---|
| [T1](./t1-allow-model-tests.md) | Allow Phaser-free model tests under src/game/**/model/ | docs | — | `npm run lint` fails on a `phaser` import in a `src/game/**/model/` file and passes on the current tree |
| [T2](./t2-road-quality-word.md) | Add roadQualityWord to core from the terrible-zone length share | domain | — | Unit test passes for the three words and both limits |
| [T3](./t3-best-time-for.md) | Add bestTimeFor to core: saved best time checked against route version | domain | — | Unit tests pass for matching, differing, missing and invalid values |
| [T4](./t4-layout-profile.md) | Add layoutProfile: desktop or phone from the primary pointer | domain | T1 | Unit tests pass for override and pointer combinations |
| [T5](./t5-focus-model.md) | Add the generic focus and press model for on-board computer windows | domain | T1 | Unit tests pass for focus order, wrap, press and unavailable intents |
| [T6](./t6-collapse-model.md) | Add the collapse model: phase and progress advanced by update(dt) | domain | T1 | Fake-clock tests pass for 0.3 s, 0.15 s and the input gate |
| [T7](./t7-i18n-start-keys.md) | Add start.* strings to uk.json and en.json with a parity test | domain | — | Parity test passes: every key in both tables |
| [T8](./t8-preferences-and-sound-gate.md) | Add the preferences model: language, mute and the audio-unlock sound gate | app | T1, T7 | Unit tests pass for AC-08, AC-10, AC-11 and AC-12 on fakes |
| [T9](./t9-start-screen-model.md) | Add the start-screen model: buttons, route state, intents and hit areas | app | T2, T3, T4, T5, T6, T8 | Unit tests cover AC-03, 06, 07, 09, 13, 14, 15, 16 on fakes (AC-01 content state included) |
| [T10](./t10-start-screen-view-static.md) | Draw the start screen: window, title, route card, goal and controls (desktop and phone) | ui | T4, T7, T9 | `npm run build` and `npm run lint` pass; no literal player-facing strings in the view |
| [T11](./t11-start-screen-view-interaction.md) | Wire pointer, touch and key input, focus outline and collapse drawing in the start screen view | ui | T10 | `npm run lint`, `npm test`, `npm run build` pass |
| [T12](./t12-boot-layout-and-route-load.md) | Create the game with the chosen layout and pass RouteLoad from Boot | wiring | T4, T9 | Build runs at both `?layout=` values with no console error on a valid route |
| [T13](./t13-onboard-computer-start-wiring.md) | Open the start screen at load and after a drive, and begin the run when the collapse ends | wiring | T11, T12 | Manual run: open → press «ПОЇХАЛИ!» → 0.3 s collapse → run begins with sound |
| [T14](./t14-visual-checks-shots.md) | Extend npm run shots to photograph the start screen for checks V25, V27 and V29 | tests | T13 | `npm run shots` writes the six shots for desktop and phone and exits 0 on a clean page |

## Risks / Hard rules

- Dependency rule (repo ADR-0003): `game → core`, `game → content`, `core → content`; `core` and `src/game/**/model/` never import `phaser` (ESLint, T1).
- The renderer never changes game state; every player-facing string comes from `uk.json` / `en.json`; `localStorage` only in `src/game/storage/`.
- Neighbours not built yet (route data, navigator map, on-board sprites, web font, audio mixer, race scene, `storage/`, `ui/`): tasks build against stand-ins and fakes (sad §11).
- Superseded text: AC-02 follows the terrible-zone length share (ADR-0003).
