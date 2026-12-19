# Tracker — welcome-screen

> Status of every task in the epic. `implement` updates **Status** and **Step** after every subagent it runs.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Allow Phaser-free model tests under src/game/**/model/ | docs | <TBD lead> | S | — | done | COMMIT |
| T2 | Add roadQualityWord and bestTimeFor to core | domain | <TBD lead> | M | — | done | COMMIT |
| T3 | Add layoutProfile: desktop or phone from the primary pointer | domain | <TBD lead> | S | T1 | done | COMMIT |
| T4 | Add the focus/press model and the collapse model for on-board computer windows | domain | <TBD lead> | M | T1 | done | COMMIT |
| T5 | Add start.* strings to uk.json and en.json with a parity test | domain | <TBD lead> | S | — | done | COMMIT |
| T6 | Add the preferences model: language, mute and the audio-unlock sound gate | app | <TBD lead> | M | T1, T5 | done | COMMIT |
| T7 | Add the start-screen model: buttons, route state, intents and hit areas | app | <TBD lead> | L | T2, T3, T4, T6 | done | COMMIT |
| T8 | Draw the start screen: window, title, route card, goal and controls (desktop and phone) | ui | <TBD lead> | L | T3, T5, T7 | done | COMMIT |
| T9 | Wire pointer, touch and key input, focus outline and collapse drawing in the start screen view | ui | <TBD lead> | M | T8 | done | COMMIT |
| T10 | Wire layout, RouteLoad and the start screen: open at load and after a drive, begin the run after the collapse | wiring | <TBD lead> | M | T9, T3, T7 | done | COMMIT |
| T11 | Extend npm run shots to photograph the start screen for checks V25, V27 and V29 | tests | <TBD lead> | S | T10 | done | COMMIT |

**Total:** 11 tasks. S/M/L are relative sizes, not hours; the whole game has a one-weekend budget (sad.md §2), so no person-day total is given.
