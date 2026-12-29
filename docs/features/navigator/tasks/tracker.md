# Tracker — navigator

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Add the polyline geometry: rotate, bounds, Ramer–Douglas–Peucker, cumulative lengths, point at a fraction | domain | Tech Lead | M | — | done | COMMIT |
| T2 | Add the navigator rules: merged terrible stretches, the warning and the «Попереду» rows | domain | Tech Lead | M | — | done | COMMIT |
| T3 | Add buildRouteMap: chain the stretches into the simplified path with zone, village and field fractions | domain | Tech Lead | M | T1, T2 | done | COMMIT |
| T4 | Add DriveState.distance, integrated from the speed in the fixed step | domain | Tech Lead | S | — | done | COMMIT |
| T5 | Add the map models: frame fit with insets, the three view modes and the overlay redraw rule | domain | Tech Lead | M | T1 | done | COMMIT |
| T6 | Add the label places and the field-patch shapes as Phaser-free models | domain | Tech Lead | M | T3, T5 | done | COMMIT |
| T7 | Add the navigator strings in Ukrainian and English | ui | Tech Lead | S | — | done | COMMIT |
| T8 | Build the route map once in Boot and carry it with the loaded route | wiring | Tech Lead | M | T3 | done | COMMIT |
| T9 | Draw the fixed layers of RouteMapView: base line, zone colours, village dots and field patches, baked once | ui | Tech Lead | M | T5, T6, T8 | done | COMMIT |
| T10 | Draw the moving part of RouteMapView: the driven part, the marker and the labels | ui | Tech Lead | M | T7, T9 | done | COMMIT |
| T11 | Host the compact map and the warning line on the dashboard and feed them the distance from the race scene | ui | Tech Lead | M | T2, T4, T7, T10 | done | COMMIT |
| T12 | Draw the map in the start screen's route card | ui | Tech Lead | S | T10 | done | COMMIT |
| T13 | Add LargeNavigatorView: the large map, the «Попереду» rows and the «Позначки» legend | ui | Tech Lead | M | T2, T7, T10 | done | COMMIT |
| T14 | Add the scripted run and the visual checks V28 and V29 for the navigator | tests | Tech Lead | M | T11, T12, T13 | done | COMMIT |
| T15 | Correct the documents the spec supersedes: the road word follows the damage-level zone | docs | Tech Lead | S | — | done | COMMIT |
| T16 | Order the «Попереду» rows by raw distance, then round (F6) | domain | Tech Lead | S | T2 | done | COMMIT |
| T17 | Make the Recomputation test real, use RouteMap.lengths, remove summariseRoute (F5, F12) | domain | Tech Lead | M | T3, T8 | done | COMMIT |
| T18 | Fix the two misnamed route-map tests (F8) | tests | Tech Lead | S | T3 | done | COMMIT |
| T19 | Share the real frames with the Fit test and give field patches room on the card (F2, F10) | domain | Tech Lead | M | T5, T6, T12 | done | COMMIT |
| T20 | Draw village dots above the driven line; the large view reads map.terrible (F3, F11) | ui | Tech Lead | M | T10, T13 | done | COMMIT |
| T21 | Make the scripted run and the component-level checks real (F4, F7, F9) | tests | Tech Lead | M | T19, T20 | done | COMMIT |
| T22 | Correct the documents that still describe the replaced rules; record the F1 exception (F13, F1) | docs | Tech Lead | S | — | done | COMMIT |
| T23 | Count the map builds with a module-level spy (F14) | domain | Tech Lead | S | T17 | done | COMMIT |
| T24 | Drop the label kind and the frame alias; correct the wording (F18–F21) | docs | Tech Lead | S | — | done | COMMIT |
| T25 | Probe the drawn colours, widths and patches; live language switch; second route's large map (F17) | tests | Tech Lead | M | T21 | done | COMMIT |

**Total:** 25 tasks (T1–T15 the feature, T16–T22 the fixes of review-2026-12-29, T23–T25 the fixes of round 2).
