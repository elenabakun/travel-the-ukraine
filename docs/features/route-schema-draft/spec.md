---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-19"
feature_size: "M"
---

# Spec — route-schema-draft

> **Glossary:** [CONTEXT](../../../CONTEXT.md)
> **Reference module / docs / channels used:** `docs/scene-rules.md` (Part 1 road shape, Part 2 damage levels and densities, Part 3 objects), `docs/game-design.md` §1, `docs/architecture-map.md` (error handling, ids, datastores), `docs/onboard-computer.md` §6.2 and §6.4, `docs/features/welcome-screen/spec.md`, `docs/features.md`, `docs/idea-brief.md` §5 and §7, the prototype generators `prototypes/scene-renderer/scene.html` (lines 458–600). External: four adjacent track and map formats read on 2026-12-19 (an OutRun-style racer, a racing simulator's track format, a map editor's map format, a scatter tool of a game engine).

## 1. Context

The game draws one route from a data file: the bends and hills of the road, the holes and humps on it, and the trees, fields, houses and other objects on both sides. At present these exist only as code in a prototype that draws a still picture, where holes and humps are drawn from the same random stream as the scenery, so one small edit to a field moves every hole after it. The people who write routes (the route author) have no stated format to write in, and the features that draw the road, place the holes and humps and place the roadside scenery (`scene-backdrop`, `hazards`, `scene-objects`) would each invent their own.

The picture of a route must be the same on every load: the best-run ring of the navigator, the player's memory of a stretch and the owner's check against the approved reference scenes all depend on it. A route is also the unit by which the game grows: a new route must be new data, with no change to the game's code.

The committed approach is a two-level description of every route. The route author writes a short **route skeleton**: identity, names in Ukrainian and English, lanes, road stretches with their bends and climbs, damage-level zones that make holes and humps appear in random types, landscape zones with the densities of the scene rules, single objects at exact places, and one fixed seed. A repeatable tool turns the skeleton into the **route detail**, which lists every hazard, road-surface mark and object with its exact place; the game draws only from the detail. The detail carries two fingerprints, one of its skeleton and one of its own content, and it holds everything the game needs to draw (road shape, names, villages and lanes). The automated checks and the game at load fail when a fingerprint disagrees, so an author who edits the skeleton and forgets to regenerate, or who edits the detail by hand, is told before a player is. The first complete route, invented and about three minutes long, is delivered with the format to prove it.

## 2. Goals

- A route author describes a whole route, including hazards and scenery, in one short skeleton and in no more than one command obtains the detail the game draws from.
- The same skeleton gives the same detail and the same picture on every derivation and every load; a mistake in either file is reported with the file and the field, and the automated checks catch a skeleton and detail that disagree.
- A saved best run of a player stays valid exactly as long as the driven road is unchanged; and a second route is added by new files alone.

## 3. Non-goals

- **Damage to the car, collision classes, hazard sizes and object footprints** — this spec describes only where hazards and objects are (their position) and of which type, because damage is specified separately and reads them later.
- **Vehicles on the road** — traffic is simulated, not placed in the route; the route states only the number of lanes.
- **Drawing the road, textures and sprites** — the route holds data; how it is projected and painted belongs to the road, scenery and driving steps.
- **A visual route editor, real map data and real landmarks** — routes are written as text files, and the first route is invented, because the first route is invented.
- **Choosing among several routes in the game** — the game shows one route this round; the format only allows more.

## 4. User stories

### US-01: Describe the road and the route

**As a** Route author
**I want** to write a route's identity, names in two languages, lane count and road stretches with bends and climbs
**So that** the road has a defined shape and length

### US-02: Set damage-level zones

**As a** Route author
**I want** to mark which parts of the route are good, average or terrible road and have holes and humps of random types appear there
**So that** I do not place every hole by hand and the road still has the right character

### US-03: Describe the scenery

**As a** Route author
**I want** to describe landscape zones on each side of the road and place single objects at exact places
**So that** the route has fields, forest, villages and landmarks where I want them

### US-04: Derive the detail

**As a** Route author
**I want** one repeatable command that turns the skeleton into the detail listing every object
**So that** the route looks the same every time and I never type thousands of objects

### US-05: Be told about mistakes

**As a** Route author
**I want** every invalid or out-of-date file reported with the file name and the field
**So that** I can fix it before the game is published

### US-06: Get the same route every time

**As a** Player
**I want** the route to be exactly the same at every visit
**So that** I can learn the road and compare my times

### US-07: Keep my best run

**As a** Player
**I want** my best run to remain only while the road is unchanged
**So that** the best-run ring always shows a real earlier drive on this road

### US-08: Add a route by data only

**As a** Route author
**I want** to add another route as new files
**So that** a second route needs no change to the game

### US-09: Get a first complete route

**As a** Player
**I want** a first route of about three minutes with every kind of road and landscape
**So that** I can play the game from the first release

## 5. Acceptance criteria

### AC-01 (US-01) — happy path

**Given** a Route author writes a skeleton with a route name in Ukrainian and in English, a place name for the start and for the finish in both languages, a lane count of two, a list of road stretches each with a length, a bend and a climb or drop, and the villages along the road each with a name in both languages and a distance
**When** the skeleton is checked
**Then** the check accepts it and reports the route length as the sum of the stretch lengths

### AC-02 (US-01) — error

**Given** a skeleton whose finish place has a name in Ukrainian but none in English
**When** the skeleton is checked
**Then** the check rejects it and the message names the skeleton file and the missing English name of the finish place, and no default name is invented

### AC-03 (US-01) — domain invariant

**Given** a skeleton that has a stretch with a bend of zero, or a stretch with a climb or drop of zero, or a stretch of length zero, or a route length of zero
**When** the skeleton is checked
**Then** the check rejects it and tells the Route author that every stretch must bend and climb or drop, because a long straight flat road never appears, and that the route must have a positive length

### AC-04 (US-02) — happy path

**Given** a skeleton with a good zone, an average zone and a terrible zone, each given as a distance range, the ranges together covering the whole route without gaps or overlap, and a seed (a gap, an overlap or a range beyond the route's end is rejected by the check, naming the zones, and nothing is extended or filled in on its own)
**When** the detail is derived
**Then** the detail lists holes and humps in each zone of random types and positions, where every gap between two neighbouring holes, and every gap between two neighbouring humps, measured along the road, lies inside the spacing range of the scene rules for that damage level: a hole about every 25 to 50 metres and no humps in a good zone, a hole every 2.5 to 6 metres and a hump every 80 metres to 0.2 kilometres in an average zone, and a hole every 0.8 to 2 metres and a hump every 4 to 10 metres in a terrible zone; and repair patches and edge breaks at the spacings of the scene rules for that level; these values are default values that may be tuned

### AC-05 (US-02) — domain invariant

**Given** a skeleton and its derived detail
**When** the detail is checked
**Then** the position of every hazard lies on the asphalt within the road's width and within the route's length, every hazard is a pothole or a hump of a picture the game knows, and a hazard is never placed beside the road

### AC-06 (US-02) — happy path

**Given** a skeleton that also lists one hole at a chosen distance and offset across the road
**When** the detail is derived
**Then** the detail contains that hole at exactly that place, in addition to the random holes of its zone, and the random holes are drawn as if that hole were absent

### AC-07 (US-03) — happy path

**Given** a skeleton with landscape zones on the left and on the right of the road, each with a kind (field patchwork, forest, village, avenue of trees or roadside rows) and a distance range, and with a church placed as a single object at a chosen distance and offset
**When** the detail is derived
**Then** the detail lists every object of every zone with its kind, exact distance along the road and offset from the road centre, with the densities and distances of the scene rules for the zone's kind, and lists the church at exactly the chosen place; the objects of a zone are drawn as if no single object existed, so a single object never clears or moves zone objects

### AC-08 (US-03) — domain invariant

**Given** a skeleton whose zones on the same side overlap, or whose single object lies beyond the end of the route, or whose single object has its position on the asphalt, or a village with a name that does not lie inside a village zone, or a village zone with no name
**When** the skeleton is checked
**Then** the check rejects it, names the overlapping zones, the village or the object, and does not drop, move or shorten anything on its own

### AC-09 (US-03) — authorization

**Given** a skeleton that names an object kind or a hazard picture the game does not list as available (the game's object list, which is the one list also used in AC-17)
**When** the skeleton is checked
**Then** the check refuses the unknown kind, names it and the zone or single object that uses it, and the route is not accepted until only listed kinds remain

### AC-10 (US-04) — happy path

**Given** a valid skeleton
**When** the Route author derives the detail twice
**Then** both details are identical in every character, and each lists every hazard, every road-surface mark (repair patches, broken edges and markings by damage level) and every object with its exact distance along the road and offset

### AC-11 (US-04) — domain invariant

**Given** a route with several zones and a derived detail
**When** the Route author changes the density or kind of one zone, or moves its range into free space, and derives again
**Then** the hazards, marks and objects of every other zone are identical to those before the change, because zones are fixed by their distance ranges and each zone draws its own random values from the seed and its own range

### AC-12 (US-04) — domain invariant

**Given** two zones of the same kind and the same density, one at the start of the route and one at the fourth kilometre
**When** the detail is derived
**Then** in both zones every gap between neighbouring objects of the same kind lies inside the spacing range of the scene rules for that kind, so that crop fields far along the route are as tight as near the start and never look like scattered single plants

### AC-13 (US-05) — error

**Given** a skeleton with an invalid value, such as a negative stretch length, a seed that is not a whole number, or a lane count of zero
**When** the skeleton is checked, or the game loads the detail it draws from and validates it
**Then** it is rejected with a message that names the file, the field and what is wrong, nothing in the file is repaired; when the game is the checker, the player sees only the route-cannot-be-loaded message of the welcome screen, and the file and field go to the browser console

### AC-14 (US-05) — error

**Given** the skeleton of a route was edited and the detail was not derived again, or the detail was changed by hand
**When** the route is checked
**Then** the check fails, by comparing the stored fingerprint of the skeleton with the skeleton's and the stored fingerprint of the detail's content with the detail's, and the message says that the detail does not belong to its skeleton and names both files; the game makes the same comparison at load and shows the route-cannot-be-loaded message

### AC-15 (US-05) — error

**Given** a committed route whose skeleton is invalid or whose detail is out of date
**When** the project's automated checks run before a deploy
**Then** they fail, so the game is not published with a route that every player would be refused

### AC-16 (US-06) — happy path

**Given** a Player opens the game twice
**When** the route is loaded and drawn from its detail each time
**Then** every hazard, mark and object of the route is at the same place both times

### AC-17 (US-07) — cross-context

**Given** a route with a derived detail and a version
**When** the Route author moves a hole, changes a stretch's bend, or moves a bush, tree, house, church or sign, or any other object kind that the game's object list marks as one the car can touch, and derives again
**Then** the route version changes, and it does not change when only a route name, a village name, a repair patch, a broken edge, a marking, a stubble plant, a grass tuft or any other kind the object list marks as decorative is changed; the route version covers the stretches (length, bend, climb or drop), the lane count, the hazards and the objects the object list marks as touchable, and the object list gives every kind a plain touchable or decorative mark, which is not a collision class

### AC-18 (US-07) — cross-context

**Given** a Player has a saved best run for the route under an earlier version
**When** the route has a different version
**Then** the best-run ring is not shown on the map, and when the version is the same the ring is shown

### AC-19 (US-08) — happy path

**Given** a Route author adds a skeleton and its detail for a second route to the content folder and changes no code
**When** the game's checks and a build run
**Then** the second route is accepted and the first route is unchanged in every character of its files and in its version

### AC-20 (US-08) — domain invariant

**Given** a route whose skeleton and detail files do not carry the same name, or whose name is not in lower case ASCII letters and digits joined by single hyphens and starting with a letter, or a skeleton that states an identifier of its own
**When** the route is checked
**Then** the check rejects it, because the route's identifier is the one name shared by its two files and has no second source that can disagree

### AC-21 (US-09) — happy path

**Given** the first route's files are committed
**When** the checks run
**Then** the route is between 3 and 5 kilometres long, has invented place names in both languages, and contains a good, an average and a terrible damage-level zone, field patchwork, forest, a named village whose village zone holds a church single object, and open country with hills

### AC-22 (US-09) — cross-context

**Given** the first route and the welcome screen and the navigator that read it
**When** they take the names, the length, the villages and the hazards from the route
**Then** the welcome screen shows the start and finish names, the length and a road quality word, and the navigator shows the villages by name, the road coloured by damage-level zone, and the route's hazards by 100 metre segment

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Repeatability of the derivation | 0 differing characters between 2 derivations of the same skeleton, on 2 machines | automated test comparing two runs |
| Error messages | 100% of rejections name the file and the field (or the pair of files) | one automated test per kind of mistake in AC-02, AC-03, AC-08, AC-09, AC-13, AC-14, AC-20 |
| Skeleton and detail agreement | 100% of committed routes pass the agreement check before every deploy | the project's automated checks |
| Hazard and scenery spacing | within the scene-rules ranges for 100% of zones of the first route; every range is a named default value with a unit test | automated test over the first route's detail |
| Route size and load time on a phone | unknown (open question in §8): a target in kilobytes of the detail and in seconds to the welcome screen | measured on a real mid-range phone with the first route |
| Derivation time | unknown (open question in §8) | timed run of the tool on the first route |

## 6.1 Security / privacy

- **Data classification:** public — routes are game content bundled with the game.
- **Personal data touched:** none. Saved best runs hold only times and positions on the player's device.
- **AuthZ/AuthN impact:** none; the game has no accounts. The only gate is the list of object kinds and hazard pictures the game knows (AC-09).
- **Abuse cases:**
  - A route file edited by hand to contain absurd numbers of objects: rejected over a limit that is still to be chosen (open question in §8), never partly loaded.
  - A detail edited by hand to differ from its skeleton: refused by the agreement check (AC-14).
  - One bad value in the only route making the game unusable for everyone: stopped before a deploy by the automated checks (AC-15).
- **Security review:** N/A — no network input, accounts or personal data are involved.

## 7. Metrics / KPIs

The game has no analytics, so the measures are verified by tests and playtests.

- **Acceptance criteria covered by an automated test** — baseline: 0 of 22, target: 22 of 22 before the step is shipped.
- **Differences between repeated derivations of the first route's skeleton** — baseline: not measured, target: 0 characters over 10 consecutive derivations.
- **Playing time of the first route at a typical drive** — baseline: not measured, target: between 2 and 4 minutes in the first playtest, observed by the Product owner (owner and date in §8).
- **Time from request to the welcome screen with the route ready, on a real mid-range phone** — baseline: TBD, measured once on the first route's detail with the performance run planned for the phone step (owner and date in §8); target: set from that measure.

## 8. Open questions

- [ ] What are the smallest accepted bend, climb or drop and stretch length (AC-03 rejects only zero)? Default now: any value above zero is accepted and the scene-rules ranges are authoring guidance, not checked. — owner: Tech Lead, due: before `/sdd:design route-schema-draft`
- [ ] What are the size limit of the detail file (kilobytes) and the load-time target on a phone, given that forest at the scene-rules densities has more than 100,000 objects per kilometre by arithmetic (not measured)? Default now: none set; the detail is measured on the first route before a limit is chosen. — owner: Tech Lead, due: before `/sdd:design route-schema-draft`
- [ ] What is the largest number of objects a route may hold before the check rejects it (§6.1)? Default now: tied to the answer above. — owner: Tech Lead, due: before `/sdd:design route-schema-draft`
- [ ] The navigator scores a pothole 1, a big pothole 2 and a hump 2 (`docs/onboard-computer.md` §6.2), but this spec gives hazards no size. How is "big" stated: by a size class added to the format by the damage specification, or by a picture variant? Default now: every hazard is a pothole or a hump of a picture variant, and the navigator score is derived from the type alone until the damage specification adds a size. — owner: Product owner, due: before the damage specification
- [ ] When the route version differs from a saved best run, is only the ring dropped (`docs/onboard-computer.md` §6.4, AC-18) or also the best time (the welcome-screen spec shows no best time on a mismatch)? Default now: both the ring and the best time are dropped, as the welcome-screen spec states. — owner: Product owner, due: before `/sdd:design route-schema-draft`
- [ ] Which real road replaces the invented first route (open question D1 in `docs/open-questions.md`), and when must the invented place names be replaced? Default now: invented names stay until the owner names the road; the id of the route stays the same, so saved records survive only if the new names change no driven content. — owner: Product owner, due: before the public release
- [ ] With the scene-rules spacings, a good zone has 2 or more holes per 100 metres and an average zone far more, so by the navigator score of `docs/onboard-computer.md` §6.2 a good zone reads as so-so and an average zone as broken, and no zone is ever good. Should the navigator score or the good-zone hole spacing change? Resolved 2026-12-19: road quality now follows the damage-level zone (navigator spec §1), so the navigator score no longer exists and neither the score nor the spacing changes; AC-22 asserts that the navigator shows the hazards by segment. — owner: Product owner, due: before `/sdd:design route-schema-draft`
- [ ] What is the playing speed at which the first route takes about three minutes? Default now: none stated; the playing time is measured in the first playtest (§7). — owner: Product owner, due: before the playable phone step
