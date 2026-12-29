---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-29"
feature_size: "M"
---

# Test plan — object

Every object kind is defined once in a checked list, gets an outline made from its shipped picture, and gets hard and light solid parts for a car height ([spec](./spec.md), [design](./sad.md), [tasks](./tasks.json)).

## Levels

| Level | Scope | Strategy |
|---|---|---|
| Unit | The outline rule, the list check, the solid-part rules, the lookup of a kind, the load result. | In memory, with small hand-made pictures and lists. |
| Integration | The same code against the real object list, the real outlines and the real shipped pictures. | Committed files read and decoded for real, nothing mocked. |

<!-- N/A: Contract — one process, no boundary between two separately built participants -->
<!-- N/A: Component, Visual-regression — the feature draws nothing -->
<!-- N/A: E2E, E2E-through-UI — no user flow and no screen; AC-02 is tested at unit level -->
<!-- N/A: Load — see NFR validation -->

## AC coverage

| AC (spec.md §5) | Test name (intent-based) | Level | Expected outcome |
|---|---|---|---|
| AC-01 | a complete entry is accepted and one without a lying-flat mark is standing | unit | accepted; standing |
| AC-01 | the shipped list is accepted with 34 kinds, each with both names | integration | accepted; 34 kinds |
| AC-02 | two askers get the same entry and parts, in metres from the ground point | unit | equal answers with every field of the entry and both parts |
| AC-02 | an unlisted kind is reported by its name | unit | named as unknown; nothing returned in its place |
| AC-02 | the load step returns the checked list, or every error and no list | unit | list for valid input; all errors and no list for invalid input |
| AC-03 | only pixels above the opacity limit are in the outline | unit | 127 is out, 128 is in |
| AC-03 | the outline of a shipped tree is smaller than its picture rectangle | integration | fewer pixels than the rectangle; rectangle unchanged |
| AC-04 | flat, standing and building objects are cut at their solid height | unit | flat: whole outline; standing: up to the car height; building: up to at least 2.5 m; all hard |
| AC-04 | a tree splits into a hard trunk and light branches and roots | unit | trunk hard; the rest of the solid part light; no overlap |
| AC-04 | no shipped object has a transparent or too high solid pixel | integration | none, at car heights 1.5 and 3.2 m |
| AC-04 | each of the four shipped trees has a trunk and a light part | integration | both present; no hard row wider than the trunk at its start |
| AC-05 | the same pixels give the same outline, and parts in metres have no drawing distance | unit | equal outlines; metres follow from size and outline only |
| AC-05 | every shipped outline equals the one recomputed from its picture | integration | equal run for run |
| AC-05 | every shipped picture has the pixel size its list size asks for | integration | within 1 pixel |
| AC-06 | a hand-written outline or solid part is refused | unit | refused; kind and field named; says both are made only from the picture |
| AC-07 | solid with rating 70 and not solid with rating 5 are both accepted and kept | unit | both accepted, values unchanged |
| AC-07 | every shipped entry keeps its stated solidity and rating | integration | values as written in the list |
| AC-08 | a size of zero or less, a rating outside 0 to 100 or an empty outline is rejected | unit | rejected; kind, field and problem named; nothing changed |
| AC-08 | every shipped picture has at least one opaque pixel | integration | no empty outline |
| AC-09 | a missing value or a repeated kind rejects the list | unit | rejected; kind and field named; no default filled in |

## Edge cases / error paths

The dedicated rows for the error and authorization criteria are AC-06, AC-08 and AC-09 above. These boundaries are unit tests of the same criteria.

| Criterion | Case | Expected outcome |
|---|---|---|
| AC-08 | rating exactly 0 or exactly 100 | accepted |
| AC-08 | rating just below 0 or just above 100; width or height 0 or negative | rejected, naming kind and field |
| AC-09 | each required value missing in turn, including one of the two names | rejected, naming that field |
| AC-09 | two bad entries in one list | both reported, no list returned |
| AC-08 | unknown field, unknown group, or an outline with no entry | rejected, naming it |
| AC-03 | a run reaching the right edge of the picture | ends at the picture width |
| AC-04 | object lower than the car | whole outline solid |
| AC-04 | car taller than 2.5 m at a building | cut at the car height |
| AC-04 | gap in a tree trunk below the car height | trunk stops at the gap; rows above are light |
| AC-02 | an asker changes a returned value | the next asker still gets the original |

The default values of spec §6 (opacity 127, car height 1.5 m, building height 2.5 m, root height 0.8 m) each have their own unit test.

## Test data

- Unit: pictures of a few pixels and lists of one or two entries, written inside the test. Each invalid case starts from one valid entry and breaks one thing.
- Integration: the committed object list, outlines and shipped pictures. No database, service or container is involved.
- Cleanup boundary: per test. Tests only read files and build their own data, so nothing is left to reset.

## NFR validation (load)

<!-- N/A: no numeric NFR -->

No rate or latency is specified. The numeric targets of spec §6 are checked by tests:

| NFR | Checked by |
|---|---|
| 0 differing pixels between 2 preparations, on 2 machines | the recompute test (AC-05), run on the developer's machine and in CI |
| 0 transparent or too high solid pixels, 34 objects | the purity test (AC-04) |
| named default values with unit tests | the default-value unit tests |
| size of the shipped outlines | not tested: no target yet (spec §8) |

## CI placement

- On every push and pull request: unit and integration tests.

## Not covered by automated tests

- The art step itself (resizing, writing the outlines, a second run changing nothing) needs the private prepared art, which CI does not have. It is checked by hand, as in task T6. The recompute test covers the outlines it leaves behind.
- The game loading the two files at start has no test in this plan. Task T8 still requires the build and the browser start check to pass by hand.
