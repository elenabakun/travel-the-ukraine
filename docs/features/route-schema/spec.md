---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-20"
feature_size: "S"
---

# Spec — route-schema

> **Glossary:** [CONTEXT](../../../CONTEXT.md)
> **Reference module / docs / channels used:** `docs/features/route-schema-draft/spec.md` (the draft this spec reworks: its first level without objects), `docs/scene-rules.md` (Part 1 road shape, Part 2 damage levels, Part 3 landscape kinds), `docs/features/navigator/spec.md`, `docs/features/welcome-screen/spec.md`, `docs/onboard-computer.md` §6, `docs/architecture-map.md`, `docs/features.md`, `src/content/routes/sosonka-hai.json` and `src/core/route-summary.ts` (the stand-in the start screen reads today).

## 1. Context

The game draws one route from a data file, and the road is the first thing in it: where it bends left and right and how sharply, where it is straight, where it climbs and drops, where the surface is good or terrible, what stands beside it (village, field, forest) and where the settlements are. Today only a stand-in exists: a file with the two place names, the length and the damage-level zones, which is enough for the start screen. The bends and hills exist only as code in a prototype that draws a still picture. The people who write routes (the route author) have no stated format for the road, and the three consumers that come next would each invent their own distances: the navigator map, the first scene (built from the road before any object is placed) and the later layout of holes, humps and other objects.

On 2026-12-19 the owner decided that the old draft `route-schema-draft`, which put the road, the hazards, the scenery objects and the derivation of them into one specification, is split into two features. This is the first: the **route schema**, the shape of the route with no mention of any single object. The second, the layout of objects along this road, follows in its own specification and builds on the distances defined here.

The committed approach is one hand-written **route file** (the route skeleton) that holds: the identity and lane count; the **road** as a chain of stretches, each with a bend (left, right or none, and how sharp) and a climb or drop (up, down or none) and a length, so that straights of different lengths and bends of different sharpness are both possible; the **damage-level zones** of the road surface; the **landscape zones** on the left and the right of the road; and the **settlements**, the start, the finish and those between, whose zones are the village zones of the landscape and coincide with them. Every place in the file is a distance in metres along the road from the start. The same file always gives the same road. A route version, a fingerprint computed from what changes how the road drives, tells whether a saved best run still belongs to the route. A second route is a second file and needs no change of code. The first complete route, invented, is delivered with the format to prove it.

Sources and limits. Owner decisions of 2026-12-19: the scope of this schema is the road as such, relief, bends and straights of different sharpness and length, road-condition zones, landscape zones, and the start, finish and intermediate settlements whose zones coincide with them; no objects; its consumers are the navigator map, the first scene and the later layout of holes and other objects. No outside research was done for this step; the four track and map formats read for the draft on 2026-12-19 are not read again. Decision override: a straight stretch and a flat stretch are allowed, but a run of consecutive stretches that are both straight and flat is limited in total length — rationale: the owner asks for straights of different lengths (2026-12-19), while `docs/scene-rules.md` Part 1 says that a long straight, flat road never appears; this supersedes route-schema-draft AC-03, which rejected every stretch with a bend or a climb of zero, and it makes the scene-rules sentence «the road always climbs and drops and has many curves» hold for the road as a whole and no longer for every stretch (the scene-rules sentence is for the owner to update, §8). Decision override: the feature is sized S although it has more stories and criteria than the M-sized draft — rationale: the owner accepted size S on 2026-12-19; every criterion checks one small file, there is no derivation, no second file and no objects, and the draft's M covered all of that.

## 2. Goals

- A route author describes the whole shape of a route, from its road to its settlements, in one short file, and every place in it means the same distance along the road to the map, the scene and the later layout of objects.
- The same file gives the same road on every load; a mistake in the file is reported with the file and the field, before a player is affected, and a saved best run stays valid exactly as long as the driven road is unchanged.
- A second route is added by a new file alone, and the first complete route shows every kind of road and landscape the format can express.

## 3. Non-goals

- **Holes, humps, road-surface marks, trees, houses and every other single object, and the place where they stand** — this is the next feature; this spec states only the road and the zones they will be placed on.
- **A seed, random derivation and a second, derived file** — nothing in this file is random, so there is nothing to derive; the later object layout decides how it is stored.
- **Damage to the car, the damage rating and collision classes** — specified elsewhere; the damage level here is only the state of the road surface.
- **Drawing the road, easing between stretches, textures and sprites** — how bends and hills are joined and painted belongs to the scene rules and the drawing steps; this file holds only the values of each stretch.
- **Vehicles on the road** — traffic is simulated and not placed in the route; the route states only the number of lanes.
- **A visual route editor, real map data and real landmarks, and choosing among several routes in the game** — routes are written as text files, the first route is invented, and the game shows one route this round.

## 4. User stories

### US-01: Describe the road and the route

**As a** Route author
**I want** to write a route's identity, lane count, the names of its start and finish in both languages, and the road as a chain of stretches with a length each
**So that** the route has a defined length and a road to drive

### US-02: Shape the road with bends and hills

**As a** Route author
**I want** every stretch to bend left or right with its own sharpness, or to be straight, and to climb, drop or stay flat, with stretches and straights of different lengths
**So that** the road has the variety of a real one, and a long straight flat road never appears

### US-03: Set damage-level zones

**As a** Route author
**I want** to mark which parts of the route are good, average or terrible road
**So that** the road has the right character and the navigator can warn about a bad part

### US-04: Set landscape zones on each side

**As a** Route author
**I want** to describe what lies beside the road on the left and on the right, as fields, forest and so on, each over a distance range
**So that** the first scene has its surroundings and the map can show field patches

### US-05: Place the settlements

**As a** Route author
**I want** to name the start settlement, the finish settlement and the settlements between, each over a distance range that is also its village zone
**So that** villages sit where the map and the scene show them, with no second description to keep in step

### US-06: Be told about mistakes

**As a** Route author
**I want** every invalid file reported with the file name and the field
**So that** I can fix it before the game is published

### US-07: Get the same road every time

**As a** Player
**I want** the road to be exactly the same at every visit
**So that** I can learn it and compare my times

### US-08: Keep my best run

**As a** Player
**I want** my best run to remain only while the road is unchanged
**So that** the best-run ring always shows a real earlier drive on this road

### US-09: Add a route by data only

**As a** Route author
**I want** to add another route as a new file
**So that** a second route needs no change to the game

### US-10: Get a first complete route

**As a** Player
**I want** a first route of about three minutes with every kind of road and landscape
**So that** I can play the game from the first release

### US-11: Share one measure of distance

**As a** Route author
**I want** every place in the route to be a distance in metres along the road from the start
**So that** the map, the first scene and the later layout of objects put the same thing at the same place

## 5. Acceptance criteria

### AC-01 (US-01) — happy path

**Given** a Route author writes a route file with a lane count of two, a start settlement and a finish settlement (the first and the last settlement of the route, which are the only start and finish names the route has) each with a distance range, a name in Ukrainian and in English and the Ukrainian genitive form of the name, and a list of stretches each with a length, a bend and a climb or drop
**When** the file is checked
**Then** the check accepts it and reports the route length as the sum of the stretch lengths

### AC-02 (US-01) — error

**Given** a route file whose finish settlement has a name in Ukrainian but none in English
**When** the file is checked
**Then** the check rejects it, the message names the file and the missing English name of the finish settlement, and no default name is invented

### AC-02b (US-01) — error

**Given** a route file with no lane count, or whose start or finish settlement has no Ukrainian genitive form of its name
**When** the file is checked
**Then** the check rejects it, the message names the file and the missing field, and no lane count or genitive form is invented; a settlement between the start and the finish needs no genitive form

### AC-03 (US-01) — domain invariant

**Given** a route file with a stretch of length zero, a stretch of negative length, a lane count of zero, or no stretch at all
**When** the file is checked
**Then** the check rejects it and tells the Route author that every stretch and the route itself must have a positive length and the road at least one lane

### AC-04 (US-02) — happy path

**Given** a route file with a left bend and a right bend of different sharpness, a straight stretch that climbs, a flat stretch that bends, a drop, and a run of consecutive stretches that are both straight and flat whose lengths together do not exceed the flat-straight limit
**When** the file is checked
**Then** the check accepts it, and every stretch keeps its own bend, sharpness and climb or drop exactly as written

### AC-05 (US-02) — domain invariant

**Given** a route file with a run of consecutive stretches that are both straight and flat (a single stretch is a run of one) whose lengths together are longer than the flat-straight limit
**When** the file is checked
**Then** the check rejects it, names the stretches of the run and the limit, and tells the Route author that a long straight, flat road never appears, and does not shorten a stretch or add a bend on its own

### AC-06 (US-02) — error

**Given** a route file with a stretch whose bend has a direction but no sharpness or a sharpness of zero, or a direction that is neither left nor right
**When** the file is checked
**Then** the check rejects it and names the file, the stretch and what is wrong with its bend

### AC-06b (US-02) — error

**Given** a route file with a stretch whose climb or drop has a direction (up or down) but no height change or a height change of zero, a straight or flat stretch that also carries a sharpness or a height change, or a negative sharpness or height change
**When** the file is checked
**Then** the check rejects it and names the file, the stretch and what is wrong, and ignores nothing and repairs nothing

### AC-07 (US-03) — happy path

**Given** a route file with a good, an average and a terrible damage-level zone, each a distance range, listed in distance order, each range running from its start up to but not including its end, so that a range that starts where the one before ends joins it, together covering the whole route without gap or overlap, the last range ending at the route length (distances and stretch lengths are whole metres, as in the route-schema design, SAD §4)
**When** the file is checked
**Then** the check accepts it and the damage level at any distance of the route is the level of the one zone that holds it

### AC-08 (US-03) — domain invariant

**Given** a route file whose damage-level zones leave a gap, overlap, are not listed in distance order, or reach beyond the end of the route
**When** the file is checked
**Then** the check rejects it and names the zones, and does not extend, fill in, move or cut anything on its own

### AC-09 (US-04) — happy path

**Given** a route file with landscape zones on the left of the road and on the right of it, each with a kind and a distance range, the zones of each side, together with the village zones that the settlements give (AC-12), covering the whole route without gap or overlap
**When** the file is checked
**Then** the check accepts it (ranges mean the same as in AC-07) and the landscape kind on each side at any distance of the route is the kind of the one zone that holds it, a village zone of a settlement or a written zone

### AC-10 (US-04) — domain invariant

**Given** a route file whose landscape zones on one side, counted together with the village zones of the settlements, overlap, leave a gap, or reach beyond the end of the route
**When** the file is checked
**Then** the check rejects it, names the side and the zones, and does not extend, fill in, move or cut anything on its own

### AC-11 (US-04) — authorization

**Given** a route file with a landscape kind or a damage level that the game does not list as available, which is the one list of kinds and levels the game knows
**When** the file is checked
**Then** the check refuses the unknown value, names it and the zone that uses it, and the route is not accepted until only listed values remain

### AC-12 (US-05) — happy path

**Given** a route file whose start settlement begins at the start of the route, whose finish settlement ends at the end of the route, and with one settlement between them, each with a name in both languages and a distance range, in order and without overlap
**When** the file is checked
**Then** the check accepts it and on both sides of the road each settlement's range is a village zone of exactly that range, so no second description of the village exists

### AC-13 (US-05) — domain invariant

**Given** a route file whose settlements overlap or come out of order, or whose first settlement does not begin at the start of the route, or whose last settlement does not end at the end of the route, or which writes a village landscape zone by hand anywhere
**When** the file is checked
**Then** the check rejects it, names the settlement or the zone, and does not move, extend or drop anything on its own, because the village zones are the settlements

### AC-14 (US-06) — error

**Given** a route file with an invalid value, such as a negative stretch length, a length that is not a number or a lane count of zero
**When** the file is checked, or the game loads the file it draws from and validates it
**Then** it is rejected with a message that names the file, the field and what is wrong, and nothing in the file is repaired; when the game is the checker, the player sees only the route-cannot-be-loaded message of the welcome screen, and the file and the field go to the browser console

### AC-15 (US-06) — error

**Given** a committed route file that is invalid
**When** the project's automated checks run before a deploy
**Then** they fail, so the game is not published with a route that every player would be refused

### AC-16 (US-07) — happy path

**Given** a Player opens the game twice
**When** the route is loaded each time
**Then** every stretch, zone and settlement of the route is at the same distance with the same values both times

### AC-17 (US-08) — cross-context

**Given** a route file and its route version
**When** the Route author changes a stretch's length, bend or climb or drop, the lane count, or a damage-level zone
**Then** the route version changes, and it does not change when only a place name, a settlement name, a settlement's range, a landscape kind or the order of the written fields is changed, because in this feature the route version covers what changes how the road drives and the road's quality and nothing else; the later layout of objects extends the route version with the objects the car can touch

### AC-18 (US-08) — cross-context

**Given** a Player has a saved best run for the route under an earlier version
**When** the route has a different version
**Then** the best-run ring is not shown on the map and the best time is not shown on the start screen, and when the version is the same the ring and the time are shown

### AC-19 (US-09) — happy path

**Given** a Route author adds a file for a second route to the content folder and changes no code
**When** the game's checks and a build run
**Then** the second route is accepted and the first route is unchanged in every character of its file and in its version, and the game still shows the first route, because choosing among routes is not part of this feature

### AC-20 (US-09) — domain invariant

**Given** a route file whose name is not in lower case ASCII letters and digits joined by single hyphens and starting with a letter, or a file that states an identifier of its own
**When** the file is checked
**Then** the check rejects it, because the route's identifier is the name of its file and has no second source that can disagree

### AC-20b (US-09) — error

**Given** a route file with a field the format does not list, such as a stated route version, a stated length or a misspelt field name
**When** the file is checked
**Then** the check rejects it and names the file and the field, because the length is the sum of the stretches and the version is computed, and ignores nothing

### AC-21 (US-10) — happy path

**Given** the first route's file is committed
**When** the checks run
**Then** the route is between 3 and 5 kilometres long, has invented place names in both languages, contains a good, an average and a terrible damage-level zone, fields, forest, an avenue of trees and roadside rows on its sides, a start settlement, a finish settlement and at least one named settlement between them, left and right bends of different sharpness, a straight, a run of straight-and-flat stretches within the flat-straight limit, a climb and a drop

### AC-22 (US-10) — cross-context

**Given** the first route and the welcome screen and the navigator that read it
**When** they take the place names, the length, the settlements, the damage-level zones, the field zones and the bends from the route
**Then** the welcome screen shows the start and finish names in the case it needs, the length and a road quality word, and the navigator draws the route with its left and right bends, the villages by name, the road coloured by damage-level zone and the field patches, and neither needs any object of the route

### AC-23 (US-11) — cross-context

**Given** a route file with a settlement, a damage-level zone and a landscape zone that start at the same distance
**When** the map and the first scene are drawn from the file
**Then** both put the start of the settlement, of the damage-level zone and of the landscape zone at the same distance along the road, and the layout of objects that follows uses the same distances without any conversion

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Repeatability of the road | 0 differences in the stretches, zones and settlements between 2 loads of the same file | automated test comparing two loads |
| Error messages | 100% of rejections name the file and the field | one automated test per kind of mistake in AC-02, AC-02b, AC-03, AC-05, AC-06, AC-06b, AC-08, AC-10, AC-11, AC-13, AC-14, AC-20, AC-20b |
| Agreement of committed routes | 100% of committed routes pass the check before every deploy | the project's automated checks |
| Size of the first route's file | ≤ 20 kilobytes (arithmetic, not measured: about 40 stretches, a few zones and settlements with names in two languages come to a few kilobytes) | file size of the committed first route |
| Distances | whole metres along the road from the start; every range is half-open, from its start up to but not including its end | covered by the parser tests of AC-07 to AC-13 |
| Default values | every default value is a named constant with a unit test: the flat-straight limit of 200 metres for a run of consecutive straight-and-flat stretches; a lane width of 3.5 metres, fixed and not a field of the file; the lane count has no default and is written in every file | automated test of each constant |
| Time to check a route on a phone | unknown (open question in §8) | measured on a real mid-range phone with the first route |

## 6.1 Security / privacy

- **Data classification:** public — routes are game content bundled with the game.
- **Personal data touched:** none. Saved best runs hold only times and positions on the player's device.
- **AuthZ/AuthN impact:** none; the game has no accounts. The only gate is the list of landscape kinds and damage levels the game knows (AC-11).
- **Abuse cases:**
  - A route file edited by hand to contain absurd numbers of stretches or zones: rejected over a limit that is still to be chosen (open question in §8), never partly loaded.
  - One bad value in the only route making the game unusable for everyone: stopped before a deploy by the automated checks (AC-15).
- **Security review:** N/A — no network input, accounts or personal data are involved.

## 7. Metrics / KPIs

The game has no analytics, so the measures are verified by tests and playtests.

- **Acceptance criteria covered by an automated test** — baseline: 0 of 26, target: 26 of 26 before the step is shipped.
- **Code files changed to add a second route** — baseline: not measured, target: 0, shown by an automated check that accepts a second route file added without a code change.
- **Playing time of the first route at a typical drive** — baseline: not measured, target: between 2 and 4 minutes in the first playtest, observed by the Product owner (owner and date in §8).

## 8. Open questions

- [ ] What are the smallest and largest accepted sharpness of a bend, climb or drop, and stretch length (AC-03 rejects only zero and AC-05 only a long straight flat stretch)? Default now: any value above zero is accepted and the scene-rules ranges (curve radius 90–335 m, height change 6–32 m per stretch, stretches 80–180 m) are authoring guidance, not checked. — owner: Tech Lead, due: before `/sdd:design route-schema`
- [ ] What are the largest number of stretches and zones a route may hold, and the target time to check a route on a phone (§6, §6.1)? Default now: none set; the first route is measured before a limit is chosen. — owner: Tech Lead, due: before `/sdd:design route-schema`
- [ ] When the route version differs from a saved best run, are both the ring and the best time dropped (AC-18) or only the ring (`docs/onboard-computer.md` §6.4)? Default now: both are dropped, as the welcome-screen spec states. — owner: Product owner, due: before `/sdd:design route-schema`
- [ ] Which real road replaces the invented first route (open question D1 in `docs/open-questions.md`), does the first route keep the identifier and the names of the stand-in (Sosonka to Hai), and when must the invented names be replaced? Default now: the identifier and names of the stand-in stay, its length changes to 3–5 km, so saved best runs under the stand-in's version are dropped. — owner: Product owner, due: before the public release
- [ ] What is the playing speed at which the first route takes about three minutes? Default now: none stated; the playing time is measured in the first playtest (§7). — owner: Product owner, due: before the playable phone step
- [ ] Update `docs/scene-rules.md` Part 1 («the road always climbs and drops and has many curves»; stretches 80–180 m) to match this spec: straights and flat stretches are allowed, and only a long straight, flat stretch is not. Default now: this spec governs and the scene rules stay as written. — owner: Product owner, due: before `/sdd:design route-schema`
- [ ] Navigator and best-run-ring halves of AC-18 («the best-run ring is not shown on the map») and AC-22 (the navigator draws bends, villages by name, road by damage zone, field patches) have no code or test yet; only the start-screen halves are built (review 2026-12-20, finding 2). Default now: the start-screen halves count as done, the navigator halves belong to the navigator feature (`navigator`), and the start-screen e2e rows for AC-18 and AC-22 are checked by hand until a browser assertion is added. — owner: Product owner, due: before `/sdd:ship navigator`

## Test plan

Levels: unit = pure parser, lookup and version logic in `src/core/route/`; integration = the folder check against a real temporary folder on disk; e2e = the game started in a real browser with the first route. Task ids refer to `tasks/`.

| AC | Test (named from the criterion) | Level | Task |
|---|---|---|---|
| AC-01 | valid file is accepted and length is the sum of stretch lengths | unit | T2 |
| AC-02 | finish settlement without an English name is rejected naming file and field, no default invented | unit | T2 |
| AC-02b | missing lane count or missing start/finish genitive is rejected; a middle settlement needs no genitive | unit | T2 |
| AC-03 | zero or negative stretch length, zero lanes, no stretches are each rejected with the positive-length message | unit | T2 |
| AC-04 | left and right bends, climb, drop and a flat-straight run within the limit are accepted and keep their values | unit | T3 |
| AC-05 | flat-straight run over 200 m (also a single stretch) is rejected naming the stretches and the limit, nothing shortened; a run of exactly 200 m is accepted | unit | T3 |
| AC-06 | bend with no or zero sharpness, or a direction other than left/right, is rejected naming the stretch | unit | T3 |
| AC-06b | climb without height, sharpness or height on a straight/flat stretch, negative values are each rejected | unit | T3 |
| AC-07 | good, average and terrible zones that join are accepted and each distance has one level | unit | T4 |
| AC-08 | gap, overlap, wrong order and a zone past the route end are each rejected, nothing filled in | unit | T4 |
| AC-09 | landscape zones plus village zones covering each side are accepted and each distance has one kind per side | unit | T5 |
| AC-10 | overlap, gap and a zone past the end on one side are each rejected naming the side | unit | T5 |
| AC-11 | unknown landscape kind and unknown damage level are each refused naming the value and the zone | unit | T1, T4, T5 |
| AC-12 | start, middle and finish settlements become village zones of exactly their range on both sides | unit | T5 |
| AC-13 | overlapping or unordered settlements, first not at start, last not at end, hand-written village zone are each rejected | unit | T5 |
| AC-14 | invalid values (negative length, non-numeric length, zero lanes) are rejected naming file, field and problem, nothing repaired | unit | T2 |
| AC-14 | a file that is not valid JSON is reported with its file name and the other files are still checked | integration | T8 |
| AC-14 | failed load shows only the route-cannot-be-loaded message and logs file and field to the console | e2e | T10 |
| AC-15 | the all-files check returns errors for a bad file in a temporary folder and none for the committed routes | integration | T8, T9 |
| AC-16 | the first route parsed twice is equal in every stretch, zone and settlement | unit | T9 |
| AC-17 | version moves for stretch length, bend, climb or drop, lanes, damage zone; stays for names, settlement ranges, landscape kinds, field order | unit | T7 |
| AC-18 | same version shows the ring and best time, a different version drops both | unit | T10 |
| AC-18 | start screen of the running game shows or hides the best time by saved version | e2e | T10 |
| AC-19 | a second route copied beside the first is accepted, the first file text and version are unchanged | integration | T9 |
| AC-20 | file names with capitals, underscores, leading digit or double hyphen, and a stated id, are each rejected | unit | T2 |
| AC-20b | stated version, stated length and a misspelt field are each rejected naming file and field | unit | T2 |
| AC-21 | the first route is 3–5 km, ≤ 20 KB, holds every listed kind, settlement, bend, straight, climb and drop, and its version equals a pinned value | unit | T9 |
| AC-22 | the route summary gives names, length, settlements and damage zones from the parsed route with no object | unit | T10 |
| AC-22 | the running game's start screen shows start and finish names, the length and the road quality word | e2e | T10 |
| AC-23 | a settlement, a damage zone and a landscape zone starting at one distance start at that distance in every lookup | unit | T6 |

**Edge cases and error paths:** every error criterion above has its own row. Boundary rows also covered in T3–T6: a run at exactly 200 m, a distance exactly at a zone boundary, a distance equal to the route length or negative, a zone ending where a village begins.

**Integration strategy.** The folder check runs against a real temporary folder on disk, created per test and removed after it; the committed routes folder is read as it is, read-only. Seed: a small valid route fixture in the test code, copied and edited per case. No mocked file system.

**Load.** <!-- N/A: no numeric NFR -->

**CI placement.** unit and integration on every push (they run in the project's `npm test`, which CI already runs); e2e runs in the project's screenshot run before a release.
