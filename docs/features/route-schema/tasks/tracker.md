# Tracker — route-schema

> Status of every task in the epic. `implement` updates **Status** and **Step** after every subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Define the route types, the value lists and the named constants | domain | Tech Lead | S | — | done | COMMIT |
| T2 | Parse a route file: identity, lanes, names, whole-file field check | domain | Tech Lead | M | T1 | done | COMMIT |
| T3 | Check stretches: bends, climbs and the flat-straight limit | domain | Tech Lead | M | T2 | done | COMMIT |
| T4 | Check damage-level zones and their coverage of the route | domain | Tech Lead | S | T3 | done | COMMIT |
| T5 | Check settlements and landscape zones, merge village zones, attach the version | domain | Tech Lead | M | T4, T7 | done | COMMIT |
| T6 | Add the lookups by distance: stretch, damage level, landscape per side, settlement | domain | Tech Lead | S | T1 | done | COMMIT |
| T7 | Compute the route version from the canonical form (cyrb53) | domain | Tech Lead | S | T1 | done | COMMIT |
| T8 | Check every route file in a folder, with file names in every error | infra | Tech Lead | S | T5 | done | COMMIT |
| T9 | Write the first complete route file and check every committed route | tests | Tech Lead | M | T5, T6, T7, T8 | done | COMMIT |
| T10 | Derive the route summary from the parsed route and load it in Boot | wiring | Tech Lead | M | T9 | done | COMMIT |
| T11 | Update the architecture map and the spec follow-up lines | docs | Tech Lead | S | T5 | done | COMMIT |
| T12 | Fix the failed-route shot check to match the lanes error | tests | Tech Lead | S | T11 | done | COMMIT |
| T13 | Build the AC-23 lookup test from a parsed file | tests | Tech Lead | S | T12 | done | COMMIT |
| T14 | Strengthen the AC-10, AC-17, AC-19 and AC-21 tests | tests | Tech Lead | S | T13 | done | COMMIT |
| T15 | Reject upper-case .JSON route files, drop the genitive fallback, reword SAD §8 | domain | Tech Lead | S | T14 | done | COMMIT |
| T16 | Move three village stretches of the first route into the village ranges | tests | Tech Lead | S | T15 | done | COMMIT |
| T17 | Test blank and null genitives, align the check-order comment and SAD list | tests | Tech Lead | S | T16 | done | COMMIT |

**Total:** 17 tasks (T12–T17: review fixes), ~8 person-days.
