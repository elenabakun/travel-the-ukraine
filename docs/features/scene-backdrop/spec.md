---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-20"
feature_size: "M"
---

# Spec — scene-backdrop

> **Glossary:** [CONTEXT](../../../CONTEXT.md)
> **Reference module / docs / channels used:** `docs/scene-rules.md` (Part 1 road shape, Part 2 textures and damage levels, the ground by zone), `docs/texture-guide.md` (tile size and scale, far colour), `docs/visual-acceptance.md` (the six reference scenes, checks V1–V16), `docs/game-design.md` §8.2–8.3 (flying objects, far landscape), `docs/features/route-schema/spec.md` (the route skeleton this feature reads), `docs/features/object/spec.md`, `docs/roadmap.md` (steps 2 and 4), `docs/architecture-map.md`, `prototypes/scene-renderer/scene.html` (how the prototype builds the road, the ground and the marks), `src/core/route/route.ts` (the landscape kinds), `public/assets/` (the prepared textures and the one sky-and-hills picture).

## 1. Context

The game draws the world seen through the windscreen. Everything in it that is not a single picture-object is one thing: the road with its bends and hills, the worn asphalt with patches, markings and ragged edges, the sand and stones beside it, the ground that lies under fields, forest and villages, the sky and the hills on the horizon. Today it exists only as a prototype that draws six still pictures from random plans in its own units, and as rules in `docs/scene-rules.md`. The route file now says where the road bends, climbs and drops, where the surface is good or terrible and what lies on each side (`route-schema`), but nothing yet draws it, and nothing says how the ground, the marks and the horizon follow that file. The player cannot drive on a road that does not appear, and the later placing of trees, houses, holes and vehicles has no ground to stand on.

On 2026-12-20 the owner split the drawing of the scene into two features. This is the first, **scene-backdrop**: the scene without any single object, drawn only from the route skeleton and a second hand-written file, with every surface made of textures and one painted background. The second, **scene-objects**, places the single objects on the road and beside it and builds on the distances, the ground blocks and the ground line fixed here.

The committed approach: the backdrop is drawn from two files that share a route's name, the **route skeleton** (the road's shape, the damage-level zones, the landscape zones and the settlements, from `route-schema`) and a new **surface file** that holds only what the skeleton does not: a seed, the density of repair patches, edge breaks and markings by damage level, marks the author writes by hand (for example one particular break of the shoulder), and the **ground blocks** of every field zone, each with its crop. The surface file holds no object and no hazard and never changes how the road drives. The road follows the stretches with smooth joins (easing); the surface of the asphalt and the shoulder follows the damage level; the ground beside the road follows the landscape zone and, in fields, the crop of the ground block; a far field is ground (a texture in the colour of its crop) and not thousands of plants; beyond the texture distance each texture shows its plain far colour; the sky and the hills are one painted picture that moves with the bends and the climbs, and only the far colours change from zone to zone. The land beside the road is simple: it keeps the road's height at the same distance, and the backdrop gives the ground line, so that anything standing farther than a crest is hidden behind it. The same two files always give the same picture.

Sources and limits. Owner decisions of 2026-12-20: the two features and their split; depth of the land beside the road is not modelled; one sky-and-hills picture for the first release; a far field is ground and belongs to the backdrop; a separate JSON for the texture placing, kept apart from the route schema and the layout of objects; one such file per route holding rules and a seed, and the author may write single marks by hand; the surface file also names the crop of each ground block and the objects feature reads it; joins between stretches are required to be smooth (the road's shape) and so is the tint of the horizon between zones, with prototype values as default values; the ground and the road marks change in one step exactly at a zone border (clarified 2026-12-20, AC-04 and AC-07 stand). External check, 2026-12-20: in the pseudo-3D racer by Jake Gordon the land beside the road is a flat band per road segment and a roadside picture is cut at the highest screen line already drawn by nearer segments (source-verified, `https://jakesgordon.com/writing/javascript-racer-v4-final/`, `https://jakesgordon.com/writing/javascript-racer-v1-straight/`); the horizon layers there move with the bend times the speed and shift with the player's height (source-verified, `https://jakesgordon.com/writing/javascript-racer-v2-curves/`; the vertical amount is not quantified in any source read, hypothesis for the design); a second article describes the same clipping and the horizon moving opposite to a bend (source-verified, `https://www.extentofthejam.com/pseudo/`). Unknown, no source found: how a texture-drawn far field is cut by the ground line; the cost of drawing textures on a phone; how much a single painted picture may be moved before its edge shows. A failure review (a clean-context check of this approach, 2026-12-20) raised the points that became §3, AC-06, AC-09, AC-11, AC-18, AC-20 and AC-21 and the open questions in §8; it is evidence of risk, not of defects found in play. Decision override: the six reference scenes cannot all be matched by a backdrop alone — rationale: their crops, trees, houses, holes, humps and vehicles are objects, so this feature is checked against the road, surface, ground and horizon checks only (AC-21), and the object checks are left to scene-objects.

## 2. Goals

- The player sees the road of the route, its bends, hills, worn asphalt, patches, markings, ragged edges and sand shoulder, the ground beside it and the horizon, drawn from the route's files alone, with every surface made of textures.
- The ground follows the zones of the route, including a far field in the colour of its crop, so that the backdrop alone reads as the Ukrainian countryside and the objects that come next stand on ground that is already right.
- A route author describes how a route's surface and ground are drawn in one short file kept apart from the road's shape and from the objects, and a second route needs only new files.

## 3. Non-goals

- **Every single object: holes, humps, trees, bushes, crops as plants, houses, signs, vehicles and their places** — this is scene-objects; here only the ground they stand on, the ground line and the ground blocks they read.
- **Driving: speed, steering, the car's position, hits and damage to the car** — the backdrop is drawn from a position that other features supply, the distance along the route and the sideways offset from the seat (the seat when none is given; no heading); it changes no game state.
- **The route's shape and its checks** — bends, climbs, zones and settlements are `route-schema`; this feature draws them and never edits them.
- **A model of the land's own relief beside the road** — the land beside the road keeps the height of the road at the same distance (owner, 2026-12-20); hills that the road does not make are only painted on the horizon.
- **A second sky or more horizon pictures, a time of day or weather** — one picture in the first release; adding more later is separate work.
- **Painting new textures or sprites** — the prepared textures and the picture in `public/assets/` are used; making them is the art pipeline.
- **The route detail and the route version** — the surface file does not change how the road drives and is not part of the route version.

## 4. User stories

### US-01: See the road of the route

**As a** Player
**I want** the road in front of me to bend, climb and drop exactly as the route says, with smooth joins between stretches
**So that** the road looks like a real road and the one I drive is the one the route describes

### US-02: See the surface follow the damage level

**As a** Player
**I want** the asphalt, its patches, markings and edges to be good, worn or broken as the damage level of the place says
**So that** I can read the state of the road ahead before I reach it

### US-03: See the ground follow the zones

**As a** Player
**I want** the ground beside the road to match the landscape zone and, in a field, its crop, near the road and far away
**So that** the countryside looks right without a single plant being drawn

### US-04: See a living horizon

**As a** Player
**I want** the sky and the hills to move with the bends and the climbs and never show an edge or an empty band
**So that** the horizon makes the road feel real

### US-05: Describe the surface in its own file

**As a** Route author
**I want** to write, in one file beside the route, a seed, the density of patches, edge breaks and markings by damage level, single marks by hand and the crop of every field block
**So that** I can shape the surface and the fields without touching the road or the objects

### US-06: Be told about mistakes in the surface file

**As a** Route author
**I want** every invalid surface file reported with the file name and the field, before a player is affected
**So that** I can fix it before the game is published

### US-07: Get the same picture every time

**As a** Player
**I want** the surface and the ground of a route to be the same at every visit
**So that** I can learn the road and meet the same patches and breaks

### US-08: Give the objects a ground to stand on

**As a** Route author
**I want** the layout of objects to read the same ground blocks and the same ground line
**So that** plants stand on the right ground and nothing floats or shows through a hill

### US-09: See far places as the references show them

**As a** Player
**I want** far ground to be drawn without flicker, seams or empty bands
**So that** the view stays calm and as good as the reference scenes

## 5. Acceptance criteria

### AC-01 (US-01) — happy path

**Given** a route whose skeleton has a left bend and a right bend of different sharpness, a stretch that climbs, a stretch that drops and a straight, with two lanes
**When** the Player looks at the scene at a place in each of these stretches
**Then** the road bends to the left or to the right as sharply as the stretch says, rises or falls as the stretch says, shows two lanes of the route's lane width, and a bend that starts right in front of the car is seen to start there (the easing window of a join begins at the stretch border, never before it)

### AC-02 (US-01) — domain invariant

**Given** two neighbouring stretches whose bends or climbs differ sharply, one of them shorter than the length over which the joins are eased
**When** the road is drawn across their border
**Then** the drawn road has no kink at the border, and at the end of every stretch it is at the height and has turned by the amount the route says for the stretches before it, so the road drawn is the road of the route; each stretch's total turn and height are kept exactly, also when the easing windows of two neighbouring borders overlap

### AC-03 (US-02) — happy path

**Given** a route with a good, an average and a terrible damage-level zone and a surface file with the default densities
**When** the Player looks at a place in each zone
**Then** the good zone shows a repair patch every 2.5–7 m, markings mostly visible and fairly straight edges with a break every 8–18 m on each side; the average zone shows a patch every 4–10 m, worn markings and ragged edges with a break every 2.5–6 m; the terrible zone shows a patch every 7–18 m, no markings and edges broken away into the sand with a break every 1.2–3 m (the spacings of `docs/scene-rules.md` Part 2, the default densities); and a sand-and-stones strip lies along both edges of the asphalt

### AC-04 (US-02) — domain invariant

**Given** any zone of any route
**When** the surface of the road is drawn
**Then** a straight, crisp asphalt edge never appears (on a good stretch the edge is only fairly straight, never crisp), no marking is drawn on a terrible stretch, and every patch, edge break and marking takes its look from the damage level of the place where it lies

### AC-05 (US-03) — happy path

**Given** a route with a field zone whose ground blocks are a sunflower field, a wheat field and a stubble field, a forest zone, a village and an avenue of trees
**When** the Player looks at each of them from near the road
**Then** the ground under the sunflowers is grass, under the wheat is soil, under the stubble is bare ground with stalk ends, under the forest is dark grass in shade, and around the village and under the avenue is grass (the avenue's ground is the default value of an open question in §8), each textured, with no flat plain colour within the texture distance; the ground texture comes from the kind of the block or zone, and the crop only tints it (AC-06)

### AC-06 (US-03) — cross-context

**Given** a sunflower field block, a wheat field block and a stubble field block, each seen at any distance from the road
**When** the Player looks at them
**Then** each block is drawn as the ground texture of its kind tinted in the colour of its crop (one rule for the whole block, no switch by sideways distance), so beyond the texture distance its far colour is the tinted colour, and it is drawn in the colour of its crop (yellow for sunflowers, straw for stubble, golden for wheat), not as one green or brown band, and the patchwork of blocks reads as a patchwork and never as one endless field of one crop

### AC-07 (US-03) — domain invariant

**Given** a border between two landscape zones or two ground blocks on one side
**When** the ground is drawn across it
**Then** the ground changes at exactly the distance of the border and nowhere else, and no seam or line shows across the side except the border itself

### AC-08 (US-04) — happy path

**Given** a route with a long bend, a climb and a drop
**When** the car goes through them
**Then** the sky and the hills move across the picture against the bend and shift a little with the climb and the drop, and the far colours at the horizon are those of the zone ahead

### AC-09 (US-04) — domain invariant

**Given** the sharpest bend of the first route, the last stretch of the route before the finish on a drop, and a border between two landscape zones
**When** the horizon is drawn there
**Then** the edge of the painted picture is never seen, no empty band of sky shows between the last ground and the hills, and the far tint changes gradually across the zone border and never in a single frame; past the finish distance the road is not drawn, and the ground and the zone of the last distance continue to the draw distance

### AC-10 (US-05) — happy path

**Given** a Route author writes a surface file with the same name as the route (the file name is the only key that pairs it with its route; the file has no id field), a seed (required, as are the ground blocks; every density is optional and falls back to its named default constant of §6), a changed patch density for the average damage level, one edge break written by hand at a given distance on the right side, and ground blocks that cover every field zone, each block with a crop
**When** the files are checked
**Then** the check accepts them, the average zone shows the changed patch density, the hand-written break is at its place and is drawn exactly as written, and no other mark of the file is changed; hand-written marks are added on top of the seeded marks and never remove one, a seeded mark depends only on the seed and its own distance so a hand mark never moves it, and a marking written by hand inside a terrible zone is rejected by the check (AC-04)

### AC-11 (US-05) — domain invariant

**Given** a surface file whose ground blocks of a field zone leave a gap, overlap, come out of order or reach beyond the zone
**When** the files are checked
**Then** the check rejects them, names the side and the blocks, and does not extend, fill in, move or cut anything on its own, because every field zone has ground without gaps and the blocks are the ground the objects stand on

### AC-12 (US-05) — domain invariant

**Given** a route that has no surface file, or a surface file for which no route has the same name
**When** the files are checked
**Then** the check rejects them and names the route or the file, and invents no default surface and no default blocks

### AC-13 (US-05) — authorization

**Given** a surface file with a crop, a ground kind or a mark kind that the game does not list as available, which is the one list the game knows
**When** the files are checked
**Then** the check refuses the unknown value, names it and the block or the mark that uses it, and the route is not accepted until only listed values remain

### AC-14 (US-06) — error

**Given** a surface file with an invalid value, such as a negative density, a density that is not a number, an unknown field, a seed that is missing, or a hand-written mark outside the route
**When** the files are checked, or the game loads them
**Then** they are rejected with a message that names the file, the field and what is wrong, and nothing is repaired; when the game is the checker, the Player sees only the route-cannot-be-loaded message of the welcome screen and the file and the field go to the browser console

### AC-15 (US-06) — error

**Given** a committed surface file that is invalid
**When** the project's automated checks run before a deploy
**Then** they fail, so the game is not published with a route that every player would be refused

### AC-16 (US-07) — happy path

**Given** a Player opens the game twice
**When** the route is drawn each time
**Then** every patch, edge break, marking and ground block is at the same distance with the same look both times, and a change of the seed moves the marks without changing their densities

### AC-17 (US-07) — cross-context

**Given** a route's skeleton and its route version, and a saved best run
**When** the Route author changes only the surface file (the seed, a density, a mark or a ground block)
**Then** the route version does not change and the saved best run stays valid, because the surface file does not change how the road drives

### AC-18 (US-08) — cross-context

**Given** a place beside the road at a distance behind a crest, and another on the near side of the same crest
**When** the backdrop is asked for the ground there
**Then** it gives for both places the height of the road at their distance, and separately the ground line, a clip line worked out again for each frame from the camera, so that anything the later layout puts behind the crest is cut by the line (cut, not moved), stands on the ground and never floats; scene-objects checks the objects themselves

### AC-19 (US-08) — cross-context

**Given** a field zone and its ground blocks in the surface file
**When** the layout of objects asks the backdrop for the blocks of that zone
**Then** it gets each block's distance range and crop exactly as written, and no second description of the blocks exists, so that plants can stand on ground of their own crop; scene-objects checks the planting

### AC-20 (US-09) — happy path

**Given** a Player drives a stretch with textured ground and road
**When** the car moves
**Then** within the texture distance (260 m by default) every surface is textured with no visible seam, repeat or stair-step near the car, and beyond it each texture shows its plain far colour with no line where the change happens and no flicker

### AC-21 (US-09) — domain invariant

**Given** the first route with its surface file, with the six reference scenes' roads reproduced by test routes
**When** the test mode draws each scene without any object and the checks are made side by side with the reference images
**Then** the road shape, asphalt, repairs, road edges, markings, ground textures, palette and distance haze (checks V1 to V5, V8, V15 and V16 of the visual acceptance) are no worse than in the reference, and the checks that need objects (V6, V7, V9 to V14, V17) are marked as left to scene-objects, not as failed

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Repeatability | 0 differences in the marks and ground blocks between 2 loads of the same files | automated test comparing two loads |
| Error messages | 100% of rejections name the file and the field | one automated test per kind of mistake in AC-11 to AC-14 |
| Agreement of committed routes | 100% of committed routes with a surface file pass the checks before every deploy | the project's automated checks |
| Size of the first route's surface file | ≤ 20 kilobytes (arithmetic, not measured: about 60 ground blocks and a few marks come to a few kilobytes) | file size of the committed file |
| Frame time of the backdrop on a desktop at 1600×900 | median not worse than the reference implementation for the same scene (93 ms for the broken road, 21 ms for the village, from `docs/visual-acceptance.md` §3); the backdrop is expected to be far faster | the screenshot run's timing of the six scenes |
| Default values | each default value is a named constant with a unit test: the texture distance 260 m, the draw distance 3.2 km, the segment length 2 m, the easing length 60 m for a bend and a half-cosine for a height, the tile of 256 px covering about 4.1 m, the sand-and-stones strip 1.3 m, the lane width 3.5 m (from `route-schema`), the density tables of `docs/scene-rules.md` Part 2, the ground texture of each zone | automated test of each constant |
| Distances | whole metres along the road from the start; ranges half-open, as in `route-schema` | covered by the checker tests of AC-10 to AC-14 |

## 6.1 Security / privacy

- **Data classification:** public — the surface file is game content bundled with the game.
- **Personal data touched:** none.
- **AuthZ/AuthN impact:** none; the game has no accounts. The only gate is the list of crops, ground kinds and mark kinds the game knows (AC-13).
- **Abuse cases:**
  - A surface file edited by hand to hold an absurd number of marks or blocks: rejected over a limit that is still to be chosen (open question in §8), never partly loaded.
  - One bad value making the game unusable for everyone: stopped before a deploy by the automated checks (AC-15).
- **Security review:** N/A — no network input, accounts or personal data are involved.

## 7. Metrics / KPIs

The game has no analytics, so the measures are verified by tests and by the side-by-side review.

- **Acceptance criteria covered by an automated test or a recorded side-by-side check** — baseline: 0 of 21, target: 21 of 21 before the step is shipped.
- **Reference scenes passing the backdrop checks V1 to V5, V8, V15 and V16 side by side** — baseline: 0 of 6, target: 6 of 6, marked by the Product owner at the end of the step.
- **Code files changed to add the surface of a second route** — baseline: not measured, target: 0, shown by an automated check that accepts a second route's two files without a code change.

## 8. Open questions

- [ ] What are the least and the largest accepted density, edge-break and block size, and the largest number of marks and blocks a surface file may hold (AC-14, §6.1)? Default now: any value above zero is accepted and the ranges of `docs/scene-rules.md` (blocks 90–230 m along the road, patch and break spacing by damage level) are authoring guidance, not checked. — owner: Tech Lead, due: before `/sdd:design scene-backdrop`
- [ ] Which ground do the zones with no crop use: an avenue of trees, roadside rows and a field block of young green field (`docs/scene-rules.md` Part 2 lists ground only for stubble, wheat, sunflowers, forest, villages and bare land)? Default now: grass for the avenue, the rows and the young green field. — owner: Product owner, due: before `/sdd:design scene-backdrop`
- [ ] What are the six reference scenes' roads expressed as route and surface files, given that the prototype draws them from random plans in its own units (AC-21)? Default now: six test routes are written by hand to reproduce each scene's bends, climbs and damage plan as closely as the route format allows, and any difference is recorded in the side-by-side sheet. — owner: Product owner, due: before the backdrop's side-by-side review
- [ ] Where does the camera sit when a route has one or three lanes (`docs/scene-rules.md` Part 1 gives only the seat 1.35 m right of the centre for two lanes, and `route-schema` accepts any lane count from one)? Default now: the seat is in the right lane at the same distance from the lane's left edge as for two lanes. — owner: Product owner, due: before `/sdd:design scene-backdrop`
- [ ] How long is the distance over which the far tint of the horizon changes across a zone border (AC-09), and how far may the painted picture be moved before its edge shows? Default now: none set; both are measured in the first playtest; the far colour of each half of the horizon is that of its own side's landscape zone at the draw distance (3.2 km), clamped to the finish (clarify 2026-12-20). — owner: Tech Lead, due: before `/sdd:design scene-backdrop`
- [ ] How is a far field cut by the ground line on a crest, since no source was found for a texture-drawn far field? Default now: cut by the same line as the objects (hypothesis, to be tried in a prototype). — owner: Tech Lead, due: before `/sdd:design scene-backdrop`
- [ ] Which prepared texture and tint gives each crop its colour (AC-06), since `public/assets/images/textures/` holds only asphalt, forestGrass, grass, patch, sand, soil and strawSoil and the prototype's sunflower ground is green? Default now: a tint of the prepared ground texture, chosen in design and checked against `sunflowers.png` and `steppe.png`. — owner: Product owner, due: before `/sdd:design scene-backdrop`
- [ ] How far from the road does a ground block reach, and do blocks lie behind one another (`docs/scene-rules.md` §3.3: blocks 15–40 m deep, a forest strip behind about 70% of them, a patchwork out to 300 m), since a ground block has only a distance range along the road? Default now: a block reaches the depth of the scene-rules patchwork and a forest strip is a block of its own kind; the gap and overlap rules of AC-11 apply separately within each depth layer, so a forest strip lying behind field blocks is not an overlap (clarify 2026-12-20). — owner: Tech Lead, due: before `/sdd:design scene-backdrop`
- [ ] Does the requirement «textures must not measurably affect frame time» (`docs/scene-rules.md` Part 2) stand, given that the texture guide measured 21 ms with textures against 13 ms with plain colours, and what is the frame-time target on a phone (open question D3 in `docs/open-questions.md`)? Default now: the desktop target in §6 stands, there is no phone target (open question D3 in `docs/open-questions.md`) and it is decided from the first phone measurement. — owner: Product owner, due: before the playable phone step
- [ ] Is the surface file required for every route, even a route with no field zone (AC-12)? Default now: required for every route, so a route is always two files. — owner: Product owner, due: before `/sdd:design scene-backdrop`
- [ ] Update `docs/scene-rules.md` Part 1 and Part 2 to match this spec: the rules for joins between stretches and zones (easing), the ground of an avenue and of rows, and the far field as ground. Default now: this spec governs and the scene rules stay as written. — owner: Product owner, due: before `/sdd:design scene-backdrop`
- [ ] If a ground block's crop or kind decides which solid objects scene-objects places (for example the trees of a forest strip), editing the surface file changes what the car can hit, yet AC-17 says the route version and saved best runs stay valid. Which holds? Default now: the surface file stays outside the route version, and a block may only decide objects that the route version does not cover. — owner: Product owner, due: before `/sdd:design scene-backdrop`
