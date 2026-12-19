# Tracker — welcome-screen

> Status of every task in the epic. `implement` updates **Status** and **Step** after every subagent it runs.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Allow Phaser-free model tests under src/game/**/model/ | docs | <TBD lead> | S | — | todo | — |
| T2 | Add roadQualityWord to core from the terrible-zone length share | domain | <TBD lead> | S | — | todo | — |
| T3 | Add bestTimeFor to core: saved best time checked against route version | domain | <TBD lead> | S | — | todo | — |
| T4 | Add layoutProfile: desktop or phone from the primary pointer | domain | <TBD lead> | S | T1 | todo | — |
| T5 | Add the generic focus and press model for on-board computer windows | domain | <TBD lead> | M | T1 | todo | — |
| T6 | Add the collapse model: phase and progress advanced by update(dt) | domain | <TBD lead> | S | T1 | todo | — |
| T7 | Add start.* strings to uk.json and en.json with a parity test | domain | <TBD lead> | S | — | todo | — |
| T8 | Add the preferences model: language, mute and the audio-unlock sound gate | app | <TBD lead> | M | T1, T7 | todo | — |
| T9 | Add the start-screen model: buttons, route state, intents and hit areas | app | <TBD lead> | L | T2, T3, T4, T5, T6, T8 | todo | — |
| T10 | Draw the start screen: window, title, route card, goal and controls (desktop and phone) | ui | <TBD lead> | L | T4, T7, T9 | todo | — |
| T11 | Wire pointer, touch and key input, focus outline and collapse drawing in the start screen view | ui | <TBD lead> | M | T10 | todo | — |
| T12 | Create the game with the chosen layout and pass RouteLoad from Boot | wiring | <TBD lead> | S | T4, T9 | todo | — |
| T13 | Open the start screen at load and after a drive, and begin the run when the collapse ends | wiring | <TBD lead> | M | T11, T12 | todo | — |
| T14 | Extend npm run shots to photograph the start screen for checks V25, V27 and V29 | tests | <TBD lead> | S | T13 | todo | — |

**Total:** 14 tasks. S/M/L are relative sizes, not hours; the whole game has a one-weekend budget (sad.md §2), so no person-day total is given.
