---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-29"
feature_size: "M"
---

# Test plan — scene-backdrop

The backdrop draws the road, its surface, the ground and the horizon from a route skeleton and a surface file, the same way on every load, and names every mistake in those files before a player meets it. Rules with a number live in Phaser-free `core` and `model/` code and are tested there. The picture is checked in the built game (repo rule: no Phaser in unit tests).

## Levels

| Level | Scope | Strategy |
|---|---|---|
| Unit | road profile, projected frame and ground line, haze, slice plan, marks, ground look and blocks, surface parser, horizon, mesh layout, named constants | in memory, no Phaser, tests next to the code in `src/core/` and `src/game/**/model/` |
| Integration | the folder check against the real route and surface files | the committed folders are read as they are. Broken and second-route cases use copies in a throwaway directory, removed after each test. No mocked file system. The feature has no datastore |
| Contract | what `scene-objects` reads (road height, ground line, ground blocks), and `core` constants against `public/assets/sprites.json` | the real functions and the real asset file, no stubs |
| E2E | the game opened with the first route, and each of the six test scenes | the project's scripted-browser run against the built game, failing on a console or page error |
| Load | the frame-time target of spec §6 | a timed scripted run in the built game |
| Component | the drawn backdrop and horizon from a fixed position | the view is drawn in the built game at a scripted position, and the drawn values are read back and asserted |
| Visual-regression | the six scenes and the horizon positions | screenshots from the scripted run, judged by an AI agent against the reference images, each check marked pass or fail with its reason. There is no saved automatic baseline in this step |
| E2E-through-UI | driving a stretch with the game drawn | the same scripted-browser run with a moving position, on desktop and phone layout |

`screens.md` and `ux-flows.md` do not exist for this feature: it adds no screen or control. The one player-facing state, the route-cannot-be-loaded message, already exists (welcome-screen).

## AC coverage

| AC (spec.md §5) | Test name (intent-based) | Level | Expected outcome |
|---|---|---|---|
| AC-01 | each stretch bends and climbs as sharply as the route says, and a join eases from the border on | unit | heading and height follow the radius and climb of each stretch; nothing changes before the border |
| AC-01 | two lanes of the route's lane width are laid out from the seat | unit | the asphalt is two lane widths wide and the camera sits at the seat |
| AC-01 | road is seen to bend, climb and drop at each scripted place | visual-regression | the screenshots show the bend, climb, drop and straight of the route |
| AC-02 | every stretch ends at the turn and height the route says, short stretches included | unit | the totals at each stretch end equal the route's sums |
| AC-02 | no kink at a border, also beside a stretch shorter than the easing length | unit | curvature and slope change by no more than one bounded step between neighbouring samples |
| AC-03 | patches and edge breaks keep the spacing of their damage level | unit | every spacing lies in the range of the zone's level with the default densities, and markings are mostly visible, worn or absent by level |
| AC-03 | sand-and-stones strip lies along both edges | unit | the mesh layout holds a strip of the named width on each side |
| AC-03 | good, average and terrible zones look as described | visual-regression | the three looks are told apart and match the references (V3, V4, V5) |
| AC-04 | no marking on a terrible stretch and no straight crisp edge anywhere | unit | terrible segments hold no marking; every level has a ragged edge |
| AC-04 | every mark takes its level from the place where it lies | unit | a mark beside a zone border has the look of its own side of the border |
| AC-05 | each block and zone kind gets its ground texture | unit | grass under sunflowers, soil under wheat, bare stalk ground under stubble, shaded grass under forest, grass at village and avenue |
| AC-05 | no flat plain colour within the texture distance | unit + visual-regression | every ground quad nearer than the texture distance carries a texture (V8) |
| AC-06 | each field block is one tinted ground texture whose far colour is the tinted colour | unit | one rule for the whole block at any sideways distance; yellow, straw and golden differ |
| AC-06 | fields read as a patchwork | visual-regression | neighbouring blocks are told apart, no one endless green or brown band |
| AC-07 | ground changes at exactly the border distance and nowhere else | unit | the quads split at the border; no other change of texture or tint along the side |
| AC-08 | picture shifts against the bend and a little with climb and drop, and takes the far tint of the zone ahead | unit | the shift has the opposite sign to the bend; each half takes the tint of its own side |
| AC-08 | sky and hills are drawn with that shift | component | the drawn picture offset equals the computed shift |
| AC-09 | shift never passes the picture's margin, also at the sharpest bend | unit | the shift stays inside the margin |
| AC-09 | far tint changes gradually across a zone border | unit | two samples 1 m apart differ by no more than a bounded amount |
| AC-09 | past the finish the ground of the last distance continues to the draw distance | unit | no road past the finish; ground quads reach the draw distance |
| AC-09 | no picture edge and no empty band at the sharpest bend, the last drop and a zone border | visual-regression | none is seen |
| AC-10 | valid file with a changed density and a hand-written break is accepted | unit | the changed density applies, the break is drawn as written |
| AC-10 | hand-written mark adds to the seeded marks and moves none | unit | every seeded mark is equal with and without it |
| AC-10 | hand-written marking inside a terrible zone is rejected | unit | rejected, naming file and mark |
| AC-10 | first route's surface file is accepted and small | integration | passes the folder check and is at most 20 kilobytes |
| AC-11 | block gap is rejected | unit | rejected, naming side and blocks; nothing filled in |
| AC-11 | block overlap within one depth layer is rejected | unit | rejected, naming side and blocks; a forest strip behind field blocks is accepted |
| AC-11 | blocks out of order are rejected | unit | rejected, naming side and blocks; nothing moved |
| AC-11 | block reaching beyond its zone is rejected | unit | rejected, naming side and blocks; nothing cut |
| AC-12 | route without a surface file is rejected | integration | rejected, naming the route; nothing invented |
| AC-12 | surface file without a route is rejected | integration | rejected, naming the file |
| AC-13 | unlisted crop, ground kind or mark kind is refused | unit | refused, naming the value and the block or mark that uses it |
| AC-14 | each invalid value is rejected by file and field | unit | one case each for negative density, non-number density, unknown field, missing seed, hand mark outside the route and text that is not valid data; nothing repaired |
| AC-14 | bad surface file at load shows only the route-cannot-be-loaded message | unit + e2e | the Player sees only that message; the file and field go to the console |
| AC-15 | invalid committed surface file fails the automated checks | integration | the folder check reports it, so the checks before a deploy fail |
| AC-16 | two loads of the same files give the same marks and blocks | unit | 0 differences |
| AC-16 | changed seed moves the marks and keeps their densities | unit | positions differ; spacings stay in the same ranges |
| AC-17 | changed surface file leaves the route version and best run valid | integration | the version is the same and the saved best run is still read |
| AC-18 | road height and ground line are given for places behind and before one crest | contract | both get the height of the road at their distance; the line cuts only the one behind |
| AC-18 | ground line is worked out again for each camera position | unit | a new position gives a new line |
| AC-19 | ground blocks are read back exactly as written | contract | each block's distance range and crop equal the file's; there is one description |
| AC-20 | tiles line up between slices and the far colour takes over at the texture distance | unit | texture coordinates join across slices; quads beyond the distance use the far colour of the same texture |
| AC-20 | texture distance and far colours agree with the prepared assets | contract | the constants equal the values in `sprites.json` |
| AC-20 | no seam, repeat, stair-step or flicker while driving | e2e-through-UI + visual-regression | the run has no console or page error; the AI check finds none of the four in consecutive frames of the moving run |
| AC-21 | six test route and surface pairs pass the checks | integration | all six are accepted |
| AC-21 | six scenes are drawn without objects and judged beside the references | e2e + visual-regression | six screenshots; V1 to V5, V8, V15, V16 marked; V6, V7, V9 to V14, V17 marked left to scene-objects |

## Edge cases / error paths

Rejections of AC-11 to AC-14 each have their own row above.

- A stretch shorter than the easing length → expected: its totals are exact; the overshoot on the first route is listed for the owner (SAD R3).
- A mark or block exactly on a zone border → expected: ranges are half-open, so it belongs to the farther zone.
- A route with one or three lanes → expected: the seat is in the right lane at the default offset (spec §8 default).
- A route with no field zone → expected: a surface file is still required (spec §8 default).
- A sideways offset off the asphalt → expected: the frame is still given.
- A position at the start or at the finish → expected: no empty ground and no error.
- A browser without WebGL → expected: the behaviour chosen in T1 (SAD R8). The row is added to the table when T1 records it.
- An unknown test scene name → expected: the normal game and one console warning.
- A surface file with a very large number of marks or blocks → no test until the limit is chosen (spec §8, open).

## Test data

- Seed strategy: a valid route and surface built by fixtures in the test (`route-fixture`, `surface-fixture`), each rejection case changing one value. Seeds are fixed numbers.
- Real files: the committed routes, surfaces and the six test pairs are read read-only. Changed copies go to a throwaway directory.
- Integration dependency: the real file system. The feature has no datastore.
- Cleanup boundary: per-test for unit and integration tests (the throwaway directory is removed), per-run for the browser run (fresh profile, so clean `localStorage`).

## NFR validation (load)

The one numeric speed target of spec §6. The other numbers there (0 differences, 100% of rejections, 100% of routes, 20 kilobytes, default values) are checked by the unit and integration rows above and by one unit test per named constant.

- Broken-road scene → scenario: desktop, 1600×900, the backdrop redrawn every frame for 10 seconds, assert median frame time ≤ 93 ms.
- Village scene → scenario: same setup, assert median frame time ≤ 21 ms.
- The other four scenes: the median is recorded; spec §6 gives no number for them.
- The run records whether a graphics processor was used; a figure from software drawing is not compared with the target.
- Phone: recorded when a phone is at hand. There is no phone target (open question D3).

The load tool is the scripted-browser run already in the repo. The 10-second duration is a choice of this plan, not of the spec.

## Picture checks by AI

- The AI agent that judges is not the one that wrote the drawing code. It gets the screenshots, the reference images and the wording of the check.
- For each scene it writes pass or fail and what it saw, for V1 to V5, V8, V15 and V16, into `_review/`. V6, V7, V9 to V14 and V17 are marked left to scene-objects.
- Seams, repeats, stair-steps and flicker are judged on consecutive frames of the moving run, not on one still.
- A missing reference image or frame means «not checked», never a pass.
- Unverified: that an AI reliably sees fine seams or flicker in such frames. No source was looked up and nothing was measured.
- Spec §7 and `visual-acceptance.md` §3 give the marking and the approval of look changes to the Product owner. This plan moves the checking to AI and does not edit those documents.

## CI placement

- On every PR: unit, integration and contract (the project's existing test command).
- On every PR, added by this plan: the scripted browser run for e2e, e2e-through-UI and component, against the built game. It fails on a console or page error or a failed assertion, so it also stops a deploy.
- Where the reference images are (they are in the private art repo, which CI does not check out), before the step is shipped: visual-regression by AI and load.
- CI does not judge frame time or reaction time. `scripts/e2e-start.mjs` fails its reaction checks under 30 frames per second, so those checks are not run in CI unless the runner reaches that rate.
- Unverified: that the CI runner can draw WebGL, which the backdrop needs. T1 or the CI task confirms it first.
- Not in `tasks.json` yet: the CI browser step, and the AI picture check in place of the Product owner's marking in T17.
