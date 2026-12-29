# Tracker — object

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Make an outline from the opacity of a picture | domain | Tech Lead | S | — | todo | — |
| T2 | Check the object list and report every mistake | domain | Tech Lead | M | T1 | todo | — |
| T3 | Work out the hard and light solid parts for a car height | domain | Tech Lead | M | T1 | todo | — |
| T4 | Answer what an object kind is, with its parts in metres | app | Tech Lead | S | T2, T3 | todo | — |
| T5 | Write the object list for all 34 kinds | infra | Tech Lead | M | T2 | todo | — |
| T6 | Make the art step read sizes from the list and write outlines | infra | Tech Lead | M | T1, T5 | todo | — |
| T7 | Test the shipped list, outlines and solid parts over all 34 objects | tests | Tech Lead | S | T4, T6 | todo | — |
| T8 | Load and check the object list when the game starts | wiring | Tech Lead | S | T4, T6 | todo | — |
| T9 | Record the object list conventions in the repo documents | docs | Tech Lead | S | T6 | todo | — |

**Total:** 9 tasks, each at most 1 day.
