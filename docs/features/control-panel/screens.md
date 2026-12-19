---
status: draft
feature_size: "M"
tool: "code"
updated_at: "2026-12-19"
---

# Screens — control-panel

> The canonical **screen manifest** — every screen in every state — read by `tasks` (each `ui` task cites SCR ids and states), `implement` (builds the screen to the declared states) and `review` (the built screen must match this). Downstream stages read only this manifest.

## Source

- **Tool:** code. `docs/design-system.md` does not exist, so there is no declared tool and no component inventory. **Degradation:** the screens are inline wireframes below, and «Components» names the painted sprites of [`interior-ui.md`](../../interior-ui.md) §4 and the views of [`sad.md`](sad.md) §5, which are the only component inventory the project has. Run `/sdd:design-system` to create the canon.
- **File:** inline wireframes below. Wireframes are schematic. Positions and sizes in reference pixels come from `interior-ui.md` §3 and `onboard-computer.md` §2, and the sprites are the acceptance bar.
- **Inventory source:** SCR ids and states derive from [`ux-flows.md`](ux-flows.md), spec §5 acceptance criteria and `sad.md` §6 flows 1 to 10. The feature has no backend contract, so no contract error responses feed the states.
- **Positions in reference pixels:** desktop 1600×900 and phone 1688×780. Phone in portrait is not drawn.

## Screens

### SCR-01 — Start screen (window, expanded)

Already built by the welcome-screen feature. This feature changes only its end: the shrink target (a collapsing state) and the input gate. The start screen's own content is unchanged.

| State | Trigger / condition | Components | Source-ref |
|---|---|---|---|
| default | the game has loaded and no run has started (AC-23: pause key or a hidden tab does nothing here) | `StartScreenView`, `centre-screen-frame` bezel, the control panel drawn behind and dimmed | «wireframe SCR-01 default» |
| default, other language | the Player switched УКР / ENG (AC-04) | `StartScreenView` | same wireframe, strings from `uk.json` or `en.json` |
| default, sound off | the Player turned sound off (AC-18) | the sound button in its muted look | same wireframe |
| collapsing | the start button or the confirm key was pressed (AC-01, AC-02, AC-19) | the window shrinks onto the `centre-screen-frame` place in 0.3 s, and the control panel is fully visible behind it | «wireframe SCR-01 collapsing» |
| collapsing, reduce motion | «Reduce motion» was on at the press (AC-01b) | the window fades out in place in 0.15 s | same wireframe, no growth |
| error | the route could not be loaded (existing welcome-screen state, string `start.routeError`) | `StartScreenView` error line | unchanged by this feature |
| loading | N/A: the route is bundled with the game, there is no wait the Player sees | | |
| empty | N/A: the start screen always shows a route | | |

While the window shrinks the car and the sounds take no input (AC-02, AC-19), and a control held through the shrink counts only after a release and a new press (AC-20). Nothing is drawn for that latch.

```text
SCR-01 default (desktop 1600x900, schematic)
+--------------------------------------------------------------+
|  dark space + control panel behind, dimmed #10161c 50%       |
|   +------------------------------------------------------+   |
|   |            Подорож Україною (title, yellow)          |   |
|   |  Привіт! Сьогодні їдемо з {from} до {to}.            |   |
|   |  [route card]                    Мета: ...           |   |
|   |  {from} -> {to} · km             Керування: key table|   |
|   |  РЕКОРД —:—   дорога: ...                            |   |
|   |            [  ▶  ПОЇХАЛИ!  ]                         |   |
|   |        УКР / ENG     (sound)     (settings)          |   |
|   +------------------------------------------------------+   |
|  window: left 130, top 80, 1340x740                          |
+--------------------------------------------------------------+

SCR-01 collapsing (desktop, mid-motion)
+--------------------------------------------------------------+
|  dark space                                                  |
|        [ window, shrinking, dimming fades 50% -> 0 ]         |
|  [key hint]      ( wheel )                                   |
|  ==== dashboard: cluster 0 km/h 100% ====  +---------+       |
|                                            | target  |       |
|                                            | 1150,650|       |
|                                            +---------+       |
+--------------------------------------------------------------+
```

### SCR-02 — Control panel (driving)

| State | Trigger / condition | Components | Source-ref |
|---|---|---|---|
| default, desktop | the run has begun and the car stands at 0 (AC-03) | `InteriorView`: `dashboard`, `cluster-frame` with `gauge-arc-track`, `Gauges`, `steering-wheel`, `centre-screen-frame` with `CompactScreenView` and `centre-screen-map`, `key-hint-uk` or `key-hint-en`, `CurvatureReadout` | «wireframe SCR-02 desktop» |
| default, phone | the same, on the phone layout (AC-10) | the same without the key hint, plus `touch-steer-left`, `touch-steer-right`, `pedal-brake`, `pedal-gas` | «wireframe SCR-02 phone» |
| empty (best time) | no finish on this route yet (AC-03) | the best-time slot of `CompactScreenView` shows `РЕКОРД —:—` or `BEST —:—`, the map panel is drawn empty | in both wireframes |
| accelerating | gas held (AC-05, AC-12) | `Gauges`: the number and the arc lit up to the speed, each colour band (green to 96, yellow to 128, red above) drawn through the sector of its own band | wireframe annotation |
| colour bands | speed up to 96, up to 128, above 128 (AC-12) | green, yellow, red on the lit arc, the number rounded, 0 to 160 | wireframe annotation |
| top speed | gas held at 160 (AC-13) | the number stays at 160, the arc full | wireframe annotation |
| braking, coasting | brake held, or gas released (AC-05, AC-06) | the number and arc fall to 0 and stop there | wireframe annotation |
| steering left or right | a steering key or pad held (AC-07, AC-14) | `steering-wheel` rotated by −0.5 to +0.5 rad, `CurvatureReadout` filled toward that side | «wireframe SCR-02 readout» |
| steering centred | no steering, or both keys together (AC-08), or the car stands (AC-14) | the wheel at the centre, `CurvatureReadout` at zero | wireframe annotation |
| key hint faded | gas and steering have both been used (AC-05) | `key-hint-*` fades out. It does not return in this step | wireframe annotation |
| pedal pressed | a pedal is held on the phone (AC-10) | `pedal-brake` or `pedal-gas` drawn 4 px lower and slightly darker | wireframe annotation |
| collapsing | the start window is shrinking over it (AC-01, AC-19) | the whole panel is already visible. The car is at 0 and the wheel is centred | see SCR-01 collapsing |
| frozen | the pause window is open over it (AC-21) | the panel stays visible behind the dimming and does not react | see SCR-03 |
| loading | N/A: the sprites are preloaded by `Boot` before the scene starts | | |
| error | N/A: a failed sound or sprite load is only logged and nothing is shown (`sad.md` §8) | | |

The condition number stays at 100% in this step, and the crack is not drawn (spec §3).

**Temporary curvature readout — placement decided here** (spec §8 open question, owner due «before `/sdd:screens`»; the spec's default is applied). A small plain plate on the dark windscreen just above the dashboard's top edge, centred on the instrument screen, so it covers neither the instrument screen nor the centre screen. It is marked as temporary and deleted when the scene shows the curvature. Content: a label, a horizontal bar with a centre tick and a fill growing from the centre toward the steered side, and the signed value.

| | Desktop 1600×900 | Phone 1688×780 |
|---|---|---|
| Plate | centre x 800, y 535 to 585, 260×50 | centre x 844, y 450 to 500, 260×50 |
| Dashboard edge below it | y 600 in the middle | y 510 in the middle |

```text
SCR-02 desktop (1600x900, schematic)
+--------------------------------------------------------------+
|                                                              |
|          dark space outside the windscreen (plain #10161c)   |
|                                                              |
|                  +---------------------------+  <- y 535-585 |
|                  | turn (temporary)   -0.42  |               |
|                  |  [=====|          ]       |  CurvatureReadout
|                  +---------------------------+               |
|   .~~~~~~~~~~~~~~~~~~ dashboard edge y 600-640 ~~~~~~~~~~~~. |
| +-----------+      +----------------+     +--------------+   |
| | W / up gas|      | 54 km/h  100%  |     | 02:41 BEST —:|   |
| | S / dn br.|      |  (arc)   (arc) |     |  [empty map] |   |
| | A D steer |      +----------------+     | music  (gear)|   |
| +-----------+   ( steering wheel, hub y 1000 )  +----------+  |
|  key hint        x 590-1010, y 715-885         x 1150-1530   |
|  x 60-480                                       y 650-860    |
+--------------------------------------------------------------+

SCR-02 phone landscape (1688x780, schematic, no key hint)
+--------------------------------------------------------------+
|                   dark space                                 |
|                +---------------------------+  <- y 450-500   |
|                | turn (temporary)    0.00  |                 |
|                +---------------------------+                 |
|   .~~~~~~~~~~~~~~~ dashboard edge y 510-545 ~~~~~~~~~~~~~~~. |
|  (<)   (>)       +--------------+      +---------+  [GAS]    |
|  left  right     | 0 km/h  100% |      |centre   | [chevrons]|
|  pads  x120,330  +--------------+      |screen   | [STOP]    |
|  y 690  r 78     ( wheel hub y 860 )   +---------+  brake    |
|                                         x 1025-1345 x1355 /1530|
+--------------------------------------------------------------+
```

### SCR-03 — Pause window (window, expanded)

| State | Trigger / condition | Components | Source-ref |
|---|---|---|---|
| default | the pause key, a tap on the computer or its gear, a hidden tab or lost focus during a run (AC-09, AC-21) | `OnBoardComputer` window, the one primary button «Продовжити» with the play icon (`pause-window.ts`), the dimming `#10161c` at 50%, the frozen panel behind | «wireframe SCR-03 default» |
| expanding | the window grows from the compact screen's place in 0.3 s, or fades in place in 0.15 s with reduce motion (AC-21) | the same, mid-motion. The window takes no input until it ends | like SCR-01 collapsing, in reverse |
| resuming | «Продовжити» or the pause key was pressed (AC-22) | the window rolls back into its place, the car takes no input until it ends, then the run continues with controls released | like SCR-01 collapsing |
| loading, empty, error | N/A: the window has one button and no data | | |
| not available | on the start screen the pause key or a hidden tab does nothing (AC-23) | no pause window is drawn | see SCR-01 default |

The window's other tabs, its top bar and the settings content are other roadmap steps (spec §3). Only the one button is part of this step.

```text
SCR-03 default (desktop, schematic)
+--------------------------------------------------------------+
|  frozen control panel behind, dimmed #10161c 50%             |
|   +------------------------------------------------------+   |
|   |                                                      |   |
|   |                                                      |   |
|   |                [  ▶  Продовжити  ]                   |   |
|   |                  (focus on this button)              |   |
|   |                                                      |   |
|   +------------------------------------------------------+   |
|   window: left 130, top 80, 1340x740 (phone: 50, 25, 1588x730)|
+--------------------------------------------------------------+
```

## New components

| Component | Why no existing primitive fits | Registered in design-system |
|---|---|---|
| `CurvatureReadout` (plate with label, centred bar and signed value) | the painted interior has no turn indicator and the owner asked for a temporary one. It is deleted when the scene shows the curvature | N/A, no design system exists yet |
| `pause-window` button «Продовжити» | the start screen has the primary button «ПОЇХАЛИ!», so the pause window reuses its look with another string and play icon. Only the pause content is new | N/A, no design system exists yet |

## Flagged

- **Strings to add** to `uk.json` and `en.json`: the readout label (proposed «поворот (тимчасово)» and `turn (temporary)`) and `pause.resume` «Продовжити» and `Resume`. Wording is a proposal.
- **Key hint on the pause screen.** `interior-ui.md` §5.6 says the hint is «shown again on the pause screen» (default U2), but spec AC-05 and AC-21 do not say so. This manifest does not bring the hint back: it stays faded. Decide in `/sdd:clarify` or before `/sdd:tasks`.
- **Readout form.** The bar and number are my proposal for «a small plain readout»: the spec fixes only that it is temporary and clear of both screens.
