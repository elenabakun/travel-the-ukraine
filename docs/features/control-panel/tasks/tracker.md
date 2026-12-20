# Tracker — control-panel

> Status of every task in the epic. `implement` updates **Status** and **Step** after every subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Add the driving model: Controls, DriveState and update(state, controls, dt) | domain | Product owner | M | — | done | COMMIT |
| T2 | Add the fixed-step accumulator and prove the frame-rate independence | domain | Product owner | S | T1 | done | COMMIT |
| T3 | Add the pure car sound rules: engine rate, bus targets, braking class, pick-without-repeat | domain | Product owner | S | — | done | COMMIT |
| T4 | Add the window-phase machine and the pause window model | domain | Product owner | M | — | done | COMMIT |
| T5 | Switch the start screen to the phase machine and the centre-screen collapse target | ui | Product owner | M | T4, T9 | done | COMMIT |
| T6 | Add the control resolver and the held-control latch | domain | Product owner | S | T4 | done | COMMIT |
| T7 | Add the touch layout: pad and pedal shapes, hit test, 70 CSS px floor | domain | Product owner | S | T9 | done | COMMIT |
| T8 | Add the key-hint model: shown, then faded once gas and steering were both used | domain | Product owner | S | — | done | COMMIT |
| T9 | Add the interior layout places and the gauge geometry | domain | Product owner | M | — | done | COMMIT |
| T10 | Add the control panel strings in Ukrainian and English | ui | Product owner | S | — | done | COMMIT |
| T11 | Draw the interior: dashboard, wheel, key hint, pads and pedals | ui | Product owner | M | T8, T9, T10 | done | COMMIT |
| T12 | Draw the compact on-board computer content | ui | Product owner | S | T9, T10 | done | COMMIT |
| T13 | Draw the speed gauge and the temporary curvature readout | ui | Product owner | M | T9, T10 | done | COMMIT |
| T14 | Add the keyboard and touch input adapters | infra | Product owner | M | T6, T7 | done | COMMIT |
| T15 | Add the car mixer: buses, limiter, engine loop, start and braking sounds | infra | Product owner | M | T3 | done | COMMIT |
| T16 | Wire the Race scene: loop, interior, input and the start-to-driving flow | wiring | Product owner | M | T1, T2, T5, T6, T11, T12, T13, T14 | done | COMMIT |
| T17 | Wire the pause window and the page-lifecycle listeners | wiring | Product owner | M | T4, T5, T16 | done | COMMIT |
| T18 | Wire the car sounds into the scene | wiring | Product owner | S | T15, T16, T17 | done | COMMIT |
| T19 | Extend the scripted-browser run: timings, touch and clean console | tests | Product owner | M | T17, T18 | done | COMMIT |
| T20 | Scale the interior sprites to the layout places and fill the desktop band | ui | Product owner | S | T19 | done | COMMIT |
| T21 | Show the painted speed arc behind an angular mask | ui | Product owner | S | T20 | done | COMMIT |
| T22 | Keep a pause trigger that arrives during a window move | domain | Product owner | S | T19 | done | COMMIT |
| T23 | Sequence the car sounds in a pure model and fix the start timing | domain | Product owner | S | T19 | done | COMMIT |
| T24 | Resume the audio in the press, cap frames with FRAME_CAP and read the best time once | wiring | Product owner | S | T22, T23 | done | COMMIT |
| T25 | Draw the music strip of the compact screen | ui | Product owner | S | T19 | done | COMMIT |
| T26 | Cover the pause paths and the reaction time in the scripted run | tests | Product owner | S | T22, T24 | done | COMMIT |
| T27 | Remove the leftovers and align the architecture map | domain | Product owner | S | T24 | done | COMMIT |
| T28 | Restore the speed arc: working mask and exact colour bands | ui | Product owner | S | T27 | done | COMMIT |
| T29 | Open the pause window at once when a hidden page follows a blur during a move | domain | Product owner | S | T27 | done | COMMIT |
| T30 | Unlock the audio from a pointerup on the resume button | wiring | Product owner | S | T27 | done | COMMIT |
| T31 | Scale the phone frame per axis and the pedals uniformly | ui | Product owner | S | T27 | done | COMMIT |
| T32 | Align sad.md with the arc limits and the kept pause | domain | Product owner | XS | T28, T29 | done | COMMIT |
| T33 | Speed up the gas: about 5 s to 100 km/h | domain | Product owner | XS | T32 | done | COMMIT |
| T34 | Remove the temporary curvature readout | ui | Product owner | S | T33 | done | COMMIT |
| T35 | Make a long brake grow and stop the car when the brake sound ends | domain | Product owner | S | T34 | done | COMMIT |
| T36 | Add the pause mode to the start-screen model: resume and restart buttons | domain | Product owner | M | T35 | done | COMMIT |
| T37 | Show the pause window with the start screen view and remove the one-button window | ui | Product owner | M | T36 | done | COMMIT |
| T38 | Cover the new pause screen in the scripted run and align the documents | tests | Product owner | M | T37 | done | COMMIT |
| T39 | Start the engine at the first gas press and silence it after a braked stop | shell | Product owner | S | T35, T37 | done | COMMIT |
| T40 | Replace the four menu sounds with generated soft ones | infra | Product owner | S | T37 | done | COMMIT |
| T41 | Make the road word on the route card readable | ui | Product owner | XS | T37 | done | COMMIT |
| T42 | Make the wheel turn faster the longer the steering is held | domain | Product owner | M | T35 | done | COMMIT |
| T43 | Cover the engine start and silence in the scripted browser run | tests | Product owner | S | T42 | done | COMMIT |
| T44 | Align AC-07 and the documents with the engine start and the wheel | domain | Product owner | S | T42 | done | COMMIT |
| T45 | Remove the unused wedge helper and the duplicate cancel test | domain | Product owner | XS | T42 | done | COMMIT |

**Total:** 45 tasks (T20–T27 are follow-ups from the review of 2026-12-19, T28–T32 from the review of 2026-12-20, T33–T42 from the owner's play, T43–T45 from the second review of 2026-12-20).
