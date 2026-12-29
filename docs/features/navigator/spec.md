---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-20"
feature_size: "XS"
---

# Spec — navigator

> **Glossary:** [CONTEXT](../../../CONTEXT.md)
> **Reference module / docs / channels used:** `docs/onboard-computer.md` (§1 B8, §2, §5, §6, §10), `docs/interior-ui.md` §5.3, `docs/scene-rules.md` Part 1 and Part 2 (damage levels), `docs/features/route-schema-draft/spec.md` (the route skeleton), `docs/features/welcome-screen/spec.md`, `docs/visual-acceptance.md` (V28, V29).

## 1. Context

While driving, the player needs to know where on the route they are, which villages and bends lie ahead and where the road gets bad; before driving, the player wants to see the route they are about to take. The player is a person on a desktop browser or on a phone in landscape. The navigator is the part of the on-board computer that answers this with a map, in two sizes: small inside the compact screen on the dashboard, and large on the Navigator tab of the window.

The map must show the route of the loaded route description and not a fixed picture, so that a second route has its own map without any change to the game. The route skeleton already holds everything the map needs: the stretches with their length and bend, the villages, the damage-level zones and the landscape zones. The map therefore reads only that first level of the route description, and never the list of individual holes and objects.

The committed approach is a simplified top-down route map. The stretches are chained one after another into a path that shows only left and right bends and no climbs, each bent stretch turning the path to its side by the angle of its length divided by its radius (in radians) and a straight stretch not turning it; the path is turned so that the straight line from the start A to the finish B is horizontal with A on the left (not turned if A and B lie at the same place) and simplified so that small wiggles disappear, both once per route and in the path's own coordinates; each frame (the compact map, the large map, the route card) then only moves the finished path and scales it by one factor in both directions, so proportions are kept, to fit inside the frame. The three maps therefore always have the same shape. A place at distance d along a route of length L is drawn at the point of the simplified path that lies at the fraction d/L of the path's own length; the player's dot, the end of the driven part, every zone boundary and the start and end of every village all use this one rule. The road ahead of the player is coloured by the damage level of its zone: good green, average yellow, terrible red. The same map, without the player, is drawn on the start screen's route card.

Decision override: road quality follows the damage-level zone and replaces the count of holes and humps per 100 metre segment — rationale: the map is built from the first level of the route description only, and with the scene-rule spacings a good zone always scored so-so by the count, so green never appeared. This rule therefore supersedes the segment rule in the start-screen road word of the welcome-screen spec (AC-02) and in `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1, and the navigator line of route-schema-draft AC-22.

## 2. Goals

- The player sees at a glance the shape of the route, where they are, and where the road ahead is good, average or terrible.
- The player is warned in time before a terrible stretch of road.
- Any route gets its own correct map from its route description alone, the same way on every load.

## 3. Non-goals

- **The best-run ring, the music strip and the gear icon** — they are drawn on the same map but are specified with the on-board computer's window; this spec only leaves their places free.
- **Climbs and heights on the map** — the map is a traditional top-down map and shows left and right bends only.
- **Individual holes and humps on the map** — the map shows the damage level of whole zones and never single hazards.
- **Real map data, satellite images or road names** — the map is drawn from the invented route description only.
- **The window, its tab bar and the Navigator tab** — they belong to the on-board computer's window. This step ships the compact map, the route card map and the large-map drawing (map, rows of «Попереду», legend) as a piece the window hosts; AC-08, AC-10 and AC-11 are checked when step 8 ships.
- **Zooming, panning or tapping places on the map** — the map is a display and takes no input.

## 4. User stories

### US-01: See my place on the route

**As a** Player
**I want** a map of the route with my position and the part I have driven
**So that** I know how far I have come and what the road does next

### US-02: See where the road is bad

**As a** Player
**I want** the road ahead coloured by how good it is
**So that** I can choose my speed before a bad stretch

### US-03: Be warned before a broken stretch

**As a** Player
**I want** a warning with the distance before a terrible stretch
**So that** I can slow down in time

### US-04: Study the large map

**As a** Player
**I want** a large map with village names, the start and finish, the next things ahead and a legend
**So that** I can plan the drive while the game is paused

### US-05: Preview the route before driving

**As a** Player
**I want** the same map and an overall road quality word on the start screen
**So that** I know what kind of route I am about to drive

### US-06: Get a map for any route

**As a** Route author
**I want** every route to get its map from its description alone
**So that** a new route needs no change to the game

## 5. Acceptance criteria

### AC-01 (US-01) — happy path

**Given** a run is going on on a route whose stretches bend to the left and to the right
**When** the Player looks at the compact map
**Then** the Player sees the whole route from start to finish as a base line in the marking colour, always drawn complete, that turns left and right where the road turns, the road from the start A to the finish B running from the left of the map to its right, fully inside the frame (the line with its stroke, the player's marker at any place on it, and the names of the start and the finish villages), with no climbs shown

### AC-01b (US-01) — happy path

**Given** a run is going on on a route that has villages
**When** the Player looks at the compact map
**Then** besides the lines of AC-01, AC-02 and AC-04 the Player sees the villages as red dots with their names (the start and the finish are villages and are named like the others), and the player's marker, which is the `map-car` picture; the compact map shows no field patches, no rows of «Попереду» («Ahead») and no legend

### AC-02 (US-01) — happy path

**Given** a run is going on
**When** the car drives along the route
**Then** the part of the line already driven is drawn in accent yellow, the player's marker (the `map-car` picture on the compact map, a dot on the large map) is on the line at the distance driven so far, and both advance as the car advances

### AC-03 (US-01) — domain invariant

**Given** two routes whose road stretches have the same lengths and bends but different climbs and drops, or the same route loaded twice
**When** their maps are drawn
**Then** the maps have exactly the same shape, because the map never shows climbs and the same route always gives the same map

### AC-04 (US-02) — happy path

**Given** a route with a good, an average and a terrible damage-level zone ahead of the player
**When** the Player looks at the map
**Then** the part ahead in the good zone is green, in the average zone yellow and in the terrible zone red, each drawn thinner than and over the marking-colour base line of AC-01, while the part already driven stays accent yellow

### AC-05 (US-02) — cross-context

**Given** the Route author changes the distance range or the damage level of a zone in the route description
**When** the route is loaded again
**Then** the map colours, the warning and the road quality word of the start screen all follow the changed zone, and they never change when only individual holes or objects of the route change

### AC-06 (US-03) — happy path

**Given** the start of the next terrible zone is half a kilometre or less ahead of the car
**When** the Player looks at the warning line above the compact map
**Then** the line shows «⚠ 300 м · дуже погана дорога» («⚠ 300 m · very bad road» in English) with the distance rounded down to a multiple of 50 metres, and 50 metres at the smallest

### AC-07 (US-03) — domain invariant

**Given** the car is inside a terrible zone, or no terrible zone lies ahead, or two terrible zones follow each other without a gap
**When** the Player looks at the warning line
**Then** the line is empty while the car is inside a terrible zone, even when a separate terrible stretch starts within 500 metres ahead (the warning for that stretch appears once the car has left the current one), and empty when none lies ahead, and two zones that follow each other are one broken stretch, so the warning counts the distance to the start of the whole stretch and does not appear again at the seam

### AC-08 (US-04) — happy path

**Given** the Player opens the Navigator tab during a run
**When** the window shows the large map
**Then** the Player sees on the left, 62% of the width, the route with the colours of AC-04, the field patches where the route description has landscape zones of the field kind (each patch beside the line, on the left of the direction of travel for a zone on the left side of the road and on the right for a zone on the right side, along the part of the line between the zone's start and end by the rule of §1, and never covering the line), the villages with their names, the driven part, the player's dot; on the right, headed «Попереду» («Ahead»), up to three rows nearest first, each with an icon, the distance and a caption: the next broken road («дуже погана дорога»), the next village (its name) and the finish («фініш, <to>»), where each distance is measured along the route from the car to the start of the village's distance range, to the start of the next separate terrible stretch (zones that follow each other are one stretch, as in AC-07) and to the end of the route for the finish, in metres rounded down to a multiple of 50 metres and 50 metres at the smallest, and where a village or a terrible stretch the car is inside is skipped, the row showing the next one of its kind or being left out if there is none; and below, headed «Позначки» («Legend»), the legend of the three road colours

### AC-09 (US-04) — domain invariant

**Given** a route that has no villages, or no terrible zone, or no field zone
**When** the compact map and the Navigator tab are shown
**Then** the map is drawn without the missing parts, the rows of «Попереду» for the missing kinds are left out without empty rows, no error is shown, and the warning line stays empty

### AC-10 (US-04) — authorization

**Given** the start screen or the result screen is open and no run is going on
**When** the Player looks for the Navigator tab
**Then** no tab bar is shown, because the tabs exist only during a run, and the large map is not reachable from those screens

### AC-11 (US-04) — cross-context

**Given** the Navigator tab or the compact map is shown in Ukrainian
**When** the Player switches the language to English
**Then** the village names, the labels, the warning text and the headings change to English at once, while the shape and colours of the map do not change

### AC-12 (US-05) — happy path

**Given** the start screen is open
**When** the Player looks at the route card
**Then** the card shows the same map shape as the navigator with the field patches of AC-08, without the player's dot and without a driven part, with the road coloured by the damage-level zones, the names of the villages (on the desktop card the name of the start village may be left out when it finds no clear place), the line «<from> → <to> · <length> км», and the road word «дорога: добра» («road: good») when terrible zones make up less than 15% of the route's length, «дорога: так собі» («road: so-so») when they make up less than 40%, and «дорога: дуже погана» («road: very bad») otherwise; these limits are default values

### AC-13 (US-06) — happy path

**Given** a Route author adds a second route description with different stretches and zones
**When** the game loads that route
**Then** the compact map, the large map and the route card show the second route's own shape, villages and colours, and no part of the game's code has been changed

### AC-14 (US-06) — error

**Given** a route description that is invalid, with a missing or non-positive stretch length or a village beyond the end of the route
**When** the game loads the route
**Then** the route is rejected with the message of the route checks, no map is drawn from it, and the start screen shows that the route cannot be loaded

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Repeatability of the map | 0 differences between 2 computations of the same route | automated test of the path computation |
| Recomputation | the map's shape is computed 1 time per loaded route and 0 times per frame | automated test counting computations during a simulated run |
| Fit | 100% of the route's path (the centre line widened by half the stroke width, the player's marker at any place on it, and the names of the start and the finish villages at their drawn size; on the desktop route card the start village's name may be left out) lies inside the frame of the compact map and of the large map at 1600×900 and 1688×780, and in the route card of the start screen | automated test of the path's bounds |
| Text fit | every text of the navigator fits its place in both languages, desktop and phone | visual check V29 |
| Look | the compact map no worse than the reference images when this step ships, and the Navigator tab no worse than the reference images when the window ships | visual check V28 in the visual test mode |
| Warning range | 500 m, rounded down to 50 m (default values, named constants with unit tests) | automated test of the warning rule |

## 6.1 Security / privacy

- **Data classification:** public — the map shows only the game's own route content.
- **Personal data touched:** none.
- **AuthZ/AuthN impact:** none; the game has no accounts.
- **Abuse cases:**
  - A route description with invalid or missing stretches: the route is rejected on load by the route checks, so no map is drawn from it.
  - A route so long or so folded that the map is unreadable: the map is drawn as it is within its frame (open question in §8).
  - A village name that does not fit: the name is cut with an ellipsis («…») inside the room of its label, the label never covers the line, and when two labels would overlap, the label of the village that comes later along the route is left out while its red dot stays (checked by V29).
- **Security review:** N/A — no network input, accounts or personal data are involved.

## 7. Metrics / KPIs

The game has no analytics, so the measures are verified by tests and playtests.

- **Acceptance criteria covered by an automated test** — baseline: 0 of 15, target: 12 of 12 criteria testable without the on-board computer's window (all except AC-08, AC-10 and AC-11) before the step is shipped, and 3 of 3 for AC-08, AC-10 and AC-11 when the window and its tabs exist.
- **Reference-image check V28 on the compact map, desktop and phone** — baseline: 0 of 2 passing, target: 2 of 2 passing before this step is shipped; on the Navigator tab, desktop and phone — baseline: 0 of 2 passing, target: 2 of 2 passing when the window ships.
- **First-time players who can say, after one run, where the worst stretch of the road was** — baseline: not observed, target: 3 of 3 in the first playtest, observed by the Product owner (owner and date in §8).

## 8. Open questions

- [ ] How much simplification does the path need, that is, the smallest wiggle that stays on the map, and how is a route that folds over itself kept readable? Default now: wiggles shorter than 2% of the longer side of the path's own bounding box (not of any frame) are removed, and a folded route is drawn as it is within the frame. — owner: Tech Lead, due: before `/sdd:design navigator`
- [ ] Are the road-word limits of 15% and 40% right when measured by the length of terrible zones, and the warning distance of 500 metres right on the first route? Default now: the values of AC-06 and AC-12. — owner: Product owner, due: after the first playtest of the first route
- [ ] The average zone and the driven part are both yellow. How are they told apart on the map? Default now: as in the reference images of the navigator. — owner: Product owner, due: before `/sdd:design navigator`
- [ ] When is the first playtest of the KPI in §7 held and who observes it? Default now: at the first playtest on a real phone, observed by the Product owner. — owner: Product owner, due: before the playable phone step starts
- [ ] Which specification owns the best-run ring on the compact and the large map and in the legend (`docs/onboard-computer.md` §6.4, §6.5)? Default now: the specification of the on-board computer's window and tabs. — owner: Product owner, due: before the on-board computer's window is specified
- [ ] When are the documents that this spec supersedes corrected: the welcome-screen spec AC-02, `docs/onboard-computer.md` §5, §6.2, §6.3, §12 and §13 O1, and route-schema-draft AC-22 with its open question on the navigator score? Default now: they stay unchanged until a follow-up edit. — owner: Tech Lead, due: before `/sdd:design navigator`
- [ ] The scripted browser run does not look at what is drawn: `probe().drawn` (zone colours, widths, patch count) is rebuilt from the same constants `bake()` uses, so a map that draws no zone colour, zones twice as wide, all zones red or no patch fill still passes. Default now: the checks stay as they are and the colours and widths stay covered by `map-style.test.ts` and the visual checks V28 and V29. (review round 3 F22; fix: sample real pixels in the middle of each zone, beside the base line and inside a patch, as the speed-arc check does) — owner: Tech Lead, due: before the on-board computer's window ships
- [ ] The Recomputation test (spec §6) counts builds of the map with a module-level spy, which does not see a build made inside `navigator.ts` (`route-map.ts` imports it); its comment says «any code». Default now: the test catches a build in the test loop and in `drive.ts`; the comment is not yet narrowed. (review round 3 F23) — owner: Tech Lead, due: before the on-board computer's window ships
- [ ] Stale descriptions after the village dots got their own texture (T20): `sad.md` §7 «three textures (one per view)», the header of `RouteMapView.ts`, and the comment above `WARNING_ROW` in `CompactScreenView.ts`. Default now: each view bakes two textures, the map and the village dots. (review round 3 F25) — owner: Tech Lead, due: before the on-board computer's window ships

## Test plan

Every acceptance criterion of §5 maps to at least one test below. The levels per group were confirmed by the owner on 2026-12-20. AC-08, AC-10 and AC-11 need the on-board computer's window, which does not exist yet: their rows marked «when the window ships» cannot run before it, and the other rows of those criteria run now (§7: 12 of 12 criteria testable without the window, 3 of 3 when it ships).

### Levels used

| Level | Scope here | Strategy (generic — no tool names) |
|---|---|---|
| unit | the path computation, the zone colours, the warning rule, the road word, the rows of «Попереду», the strings | pure logic on a fixed route, no drawing, no browser |
| component | the compact map, the large map, the route card and the warning line, each drawn alone from a fixed route | one view in a harness, assert what is drawn, no race scene |
| visual-regression | the compact map, the Navigator tab and the route card against the reference images (checks V28 and V29) | the visual test mode, desktop and phone |
| e2e-through-UI | a scripted run in the browser | the game opened and driven through its real entry point |
| integration, contract, load | N/A | no datastore, no network, no numeric load |

### AC coverage

| AC (spec §5) | Test name (intent-based) | Level | Expected outcome |
|---|---|---|---|
| AC-01 happy path | a route with left and right bends gives a base line that bends the same way, runs from left to right and lies fully inside the frame | unit + component + visual-regression + e2e-through-UI | the whole route is drawn as one complete line with the names of the start and the finish villages inside the frame, no climbs shown |
| AC-01b happy path | the compact map shows villages with names, the marker and nothing else | unit + component + visual-regression + e2e-through-UI | red dots with names, the `map-car` marker; no field patches, no rows, no legend |
| AC-02 happy path | the driven part and the marker follow the distance driven | unit + component + visual-regression + e2e-through-UI | the part driven is accent yellow, the marker sits on the line at that distance and advances with the car |
| AC-03 domain invariant | two routes with the same bends and different climbs give the same shape, and one route loaded twice gives the same shape | unit + component + visual-regression + e2e-through-UI | the shapes are identical |
| AC-04 happy path | the part ahead is coloured by damage zone, thinner than and over the base line | unit + component + visual-regression + e2e-through-UI | green, yellow and red for good, average and terrible; the driven part stays accent yellow |
| AC-05 cross-context | changing a zone's range or level changes the map colours, the warning and the road word together, and changing only an object changes none of them | unit + component + e2e-through-UI | all three follow the zone; an object change leaves them as they were |
| AC-06 happy path | a terrible zone within 500 m shows the warning with the distance rounded down to 50 m | unit + component + e2e-through-UI | «⚠ 300 м · дуже погана дорога» (and the English text), 50 m at the smallest |
| AC-07 domain invariant | inside a terrible zone, with none ahead, and across a seam of two zones | unit + component + e2e-through-UI | the line is empty inside a zone and when none lies ahead; two touching zones count as one stretch and the line does not reappear at the seam |
| AC-08 happy path | the large map shows the patches, villages, labels, driven part, dot and up to three rows nearest first | unit + component; visual-regression + e2e-through-UI when the window ships | left side at 62% of the width with the colours of AC-04, patches on the correct side, never covering the line; the rows on the right |
| AC-09 domain invariant | a route with no villages, no terrible zone or no field zone | unit + component + visual-regression + e2e-through-UI | the missing parts and their rows are left out, no empty rows, no error, the warning line stays empty |
| AC-10 authorization | the start and result screens have no tab bar | unit; e2e-through-UI and visual-regression when the window ships | no tab bar and no way to the large map while no run is going on |
| AC-11 cross-context | switching the language changes names, labels, warning and headings at once | unit + component; e2e-through-UI when the window ships | every text is English at once; shape and colours are unchanged |
| AC-12 happy path | the route card shows the map shape with the patches, no dot, no driven part, the line «from → to · length» and the road word by the 15% and 40% limits | unit + component + visual-regression + e2e-through-UI | the card matches the navigator shape; the word is good below 15%, so-so below 40%, very bad otherwise |
| AC-13 happy path | a second route file gives its own compact map, large map and route card with no code change | unit + e2e-through-UI | each view shows the second route's own shape, villages and colours |
| AC-14 error | an invalid route (missing or non-positive stretch length, a village beyond the end) is rejected | unit + e2e-through-UI | the route is rejected with the message of the route checks, no map is drawn, and the start screen says the route cannot be loaded |

### Edge cases / error paths

- AC-14, a stretch length of zero or a negative one → expected: rejected, no map drawn, the start screen shows the cannot-be-loaded message.
- AC-14, a village placed beyond the end of the route → expected: rejected by the route checks, no map drawn.
- AC-07, two terrible zones with no gap between them → expected: one stretch, one distance to its start, no second warning at the seam.
- AC-07, the car inside a terrible zone while another starts within 500 m → expected: the line stays empty until the car has left the current stretch.
- AC-06, a terrible zone exactly 500 m ahead and one 49 m ahead → expected: the warning shows at 500 m, and 50 m is the smallest distance shown.
- AC-09, no villages, no terrible zone, no field zone → expected: nothing missing is drawn, no error.
- §6.1, a village name that does not fit, or two labels that would overlap → expected: the name is cut with an ellipsis, the label never covers the line, and the later label is left out while its red dot stays (visual check V29).
- §6.1, a route so long or so folded that the map is unreadable → expected: the map is drawn as it is within its frame (open question in §8, no assertion until answered).
- AC-10, the result screen opened after a finish or a wreck → expected: no tab bar, no large map.

### Non-functional checks

| NFR (spec §6) | Test name | Level | Expected outcome |
|---|---|---|---|
| Repeatability | the path of the same route is computed twice and compared | unit | 0 differences |
| Recomputation | a simulated run counts the path computations | unit | 1 per loaded route, 0 per frame |
| Fit | the path, widened by half the stroke, the marker at any place and the names of the start and the finish villages, is checked against the frame of the compact map, the large map and the route card at 1600×900 and 1688×780 | unit | 100% inside the frame |
| Text fit | every text in both languages, desktop and phone | visual-regression (V29) | every text fits its place |
| Look | the compact map against the reference images (V28); the Navigator tab when the window ships | visual-regression | no worse than the reference images |
| Warning range | the warning range and its rounding as named constants | unit | 500 m, rounded down to 50 m |

### Test data

- Seed strategy: fixed route descriptions in the shape of the parsed route: one with bends, villages, all three damage zones and field zones on both sides; one with none of the villages, terrible zones or field zones; a second route with a different shape; the same bends with different climbs; two terrible zones with no gap; and invalid routes (zero length, village beyond the end). They live in the test content folder next to the route files, never in the route folder that the game loads.
- Integration dependency: N/A — the feature has no datastore and no network. Nothing is mocked: the route is read from files and parsed by the real route parser.
- Cleanup boundary: per test — each test builds its own state from a fixture; no state is shared or stored (the game has no storage for this feature).

### NFR validation (load)

<!-- N/A: no numeric NFR -->

The numeric NFRs of §6 are not load scenarios; they are checks, covered in «Non-functional checks» above.

### CI placement

- On every PR: unit and component tests.
- On schedule or before a release: the visual-regression checks (V28, V29) and the scripted end-to-end run, because they need a browser and the reference images.
