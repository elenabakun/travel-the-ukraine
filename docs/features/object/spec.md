---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-19"
feature_size: "M"
---

# Spec — object

> **Glossary:** [CONTEXT](../../../CONTEXT.md)
> **Reference module / docs / channels used:** `docs/game-design.md` §1 (damage model, collision classes, vehicles), `docs/scene-rules.md` Part 3 (objects), `docs/texture-guide.md` §1 and §5 (prepared pictures and their sizes), `docs/features/route-schema-draft/spec.md` (object kinds, positions, route version), `docs/features/navigator/spec.md`, `docs/sound-design.md` §5, `docs/onboard-computer.md` §6.2 and the result screen, `public/assets/sprites.json` (34 objects today), the sprite placement of `prototypes/scene-renderer/scene.html`, `docs/idea-brief.md` §5 and §7. External: the mask documentation of one 2D game library and one pseudo-3D racer article (see §1 ¶4).

## 1. Context

Everything in the game that has its own picture is drawn on the scene and can be hit: the holes and humps in the road, the trees, houses, signs and bushes beside it, and the vehicles on it. Today what an object is lives in four places that do not know each other: the object list gives a picture, a size in metres and a ground point; the game design notes give a table of contact classes; the route format gives a place and a kind and expressly leaves out sizes, footprints and collision classes; and no document says which part of a painting is solid. The pictures are hand-painted with large empty (transparent) areas: the corners around a car, the space around a pothole, the whole sky around a tree's crown. If the rectangle of the picture decided a hit, the player would be hurt by empty air and could not tell why.

The three roadmap steps that come next (holes and humps with the outcome, roadside scenery, traffic) and the damage and sound rules each need the same answer to the same questions: what an object is, where it is, whether it moves, what part of it is solid and how much harm it can do. Without one common definition each step would invent its own.

The committed approach is one common definition of an **object**: a picture with a size in metres; a **place** (distance along the route and offset from the road centre) from which both the route map and the scene are drawn; a flag saying whether it is **static** (fixed in the route, most objects) or **dynamic** (changes its place during the run, the vehicles); whether it is **solid** (stops the car); and a **damage rating** from 0 to 100 that says how much harm it can do at worst while the real damage still depends on the car's speed and on how far the two overlap. The **image rectangle** of the picture is told apart from the **outline**, the real shape made from the opaque pixels; a **hit** is decided on the **solid part** of the outline (the part within the car's height above the ground), never on the rectangle. The specific groups (road hazards, roadside scenery, vehicles) and the damage curves follow in their own specifications and add only their differences.

Sources and limits. Owner decisions of 2026-12-19: the damage rating is one number from 0 to 100; only the part of an outline within the car's height counts as solid (the player car's own height, 1.5 m by default, chosen after the review of 2026-12-19); an object has no length along the road, and the depth of a collision means how far the outlines overlap; the route version stays as route-schema-draft defines it; a separate «touchable» mark is not wanted, and the two kinds of object are solid objects that stop the car and objects that do not stop it but have effects (a sound, damage, a slowdown). Outside check on 2026-12-19: the mask documentation of one 2D game library builds a hit mask from the pixels whose opacity is above 127 of 255 by default (source-verified, `https://www.pygame.org/docs/ref/mask.html`); a pseudo-3D racer article decides a hit only for sprites at the car's own road position and by a width interval, with no per-pixel test (source-verified, `https://jakesgordon.com/writing/javascript-racer-v4-final/`); whether to compute an outline when the art is prepared or when the game loads is unknown, no source was found. Decision override: none.

## 2. Goals

- Every picture object of the game is defined once, in the same way, so that the specifications of road hazards, roadside scenery and vehicles add only what is special to their group.
- A hit is decided by what the player sees as solid, the outline of the opaque pixels within the car's height, so that the car never hits a transparent corner of a picture and passes under a crown that overhangs the road.
- Every object carries a damage rating, and the damage of a hit is always larger for a deeper overlap and for a higher rating, so the damage rules have one input to read.

## 3. Non-goals

- **The damage formula, its curves and the meaning of speed** — this spec only gives each object a rating and each hit an overlap share; how they become a percent of the car's condition belongs to the damage specification.
- **What each group does on contact** (a sunflower field that holds the car, a sign that is knocked down, the dog after a village hit) — each group's specification names its effects; here only the fact that an object may have effects is fixed.
- **A length of an object along the road** — an object has a width and a height, not a depth; the depth of a collision is the overlap share of two outlines.
- **Whether and how a solid object stops the car, where the car stands afterwards, and where vehicles stand after a restart** — the collision specification and the traffic specification decide; here a hit is only registered and passed on.
- **Several pictures or states of one object** — one object has one picture; a variant is another object. A state such as a knocked-down sign belongs to the group specification.
- **Road-surface marks and ground textures** — they have no picture of their own and are not objects.
- **How the picture is projected, tinted for distance or painted** — that stays in the scene rules and the texture guide.

## 4. User stories

### US-01: Define an object

**As an** Art author
**I want** to give an object a name in both languages, a picture and a size in metres
**So that** the game can draw it at the right size, standing on the ground or lying in the road

### US-02: Get a real outline

**As an** Art author
**I want** the outline of each object made from the opaque pixels of its picture, and told apart from the picture's rectangle
**So that** I never paint or draw a hitbox by hand and the solid part follows what I painted

### US-03: Give an object its solidity and damage rating

**As an** Art author
**I want** to say whether an object stops the car and how much harm it can do, from 0 to 100
**So that** every object has the one number the damage rules read

### US-04: Place an object on the route

**As a** Route author
**I want** to place an object at a distance along the route and an offset from the road centre, and nowhere else define what it is
**So that** a route only says where things stand and the object list keeps what each thing is

### US-05: See the object where it is

**As a** Player
**I want** an object to be at the same place on the scene and on the route map
**So that** what the map shows ahead is what I meet on the road

### US-06: Meet moving vehicles

**As a** Player
**I want** a vehicle to change its place along the route during a run while the scenery stays where it is
**So that** I can overtake and be overtaken

### US-07: Be hit only by what is solid

**As a** Player
**I want** a hit to happen only where the solid parts of my car and of an object overlap
**So that** I am never hurt by the empty corners of a picture and I can drive under an overhanging crown

### US-08: Feel a deeper hit and a harder object

**As a** Player
**I want** a deeper overlap and an object with a higher damage rating to never hurt less
**So that** I learn which objects to avoid and by how much

### US-09: Be told about mistakes in the object list

**As an** Art author
**I want** every invalid object reported with its name and the field
**So that** I fix it before the game is published

## 5. Acceptance criteria

### AC-01 (US-01) — happy path

**Given** an Art author adds an object to the object list with a name in Ukrainian and in English, a picture, a width and a height in metres and a ground point at the bottom centre of the picture
**When** the object list is checked
**Then** it is accepted, and the game draws the object at that width and height with its ground point on the ground at its place, or lying in the road when the object is marked as lying flat

### AC-02 (US-01) — domain invariant

**Given** an object placed on a route
**When** the scene is drawn at any distance and on any slope or bend
**Then** the object stands on the ground or lies in the road at its place, and never floats in the air

### AC-03 (US-02) — happy path

**Given** a picture of a tree with a wide crown and transparent corners
**When** the art is prepared
**Then** the object gets an outline made only from the pixels whose opacity is above 127 of 255 (a default value that may be tuned), the image rectangle stays the whole area of the picture, and the outline is a different, smaller shape than the rectangle

### AC-04 (US-02) — domain invariant

**Given** an object with an outline
**When** its solid part is worked out
**Then** the solid part is the outline within the height of the player's car above the ground (a default value of 1.5 metres that may be tuned, taken from the car pictures of the list), or the whole outline for an object that lies flat in the road, and no part of the outline above that height is solid

### AC-05 (US-02) — domain invariant

**Given** one object drawn near the car at full size and far from it at a reduced size
**When** the outline and the solid part are worked out for both
**Then** both are the same shape in metres, made once when the art is prepared from the same picture the game ships, two preparations of the same picture give the same outline pixel for pixel, and the outline the game uses is the one that was tested

### AC-06 (US-03) — happy path

**Given** an Art author states for an object that it is solid, with a damage rating of 70, and for another object that it is not solid, with a damage rating of 5
**When** the object list is checked
**Then** both are accepted, and each object keeps its solidity and rating for every route that places it

### AC-07 (US-04) — happy path

**Given** a Route author places a house at a distance of 2.3 kilometres and an offset of 9 metres to the left of the road centre
**When** the route is loaded twice
**Then** the house has that one place both times, and its picture, size, solidity and rating are those of the house in the object list

### AC-08 (US-04) — authorization

**Given** a Route author writes a route that states, for a placed object, its own outline, size, solidity or damage rating
**When** the route is checked
**Then** the check refuses it, names the object and the field, and says that these belong to the object list and cannot be changed in a route

### AC-09 (US-04) — cross-context

**Given** a route with a derived detail and a version
**When** the Route author moves a hole, a hump or an object of a kind that the object list names as covered by the route version, and derives again
**Then** the route version changes; and it does not change when an object of any other kind is moved, when only a name is changed, or when anything else in the object list changes for any object, whether its outline, size, damage rating, solidity or lying flat

### AC-10 (US-05) — cross-context

**Given** a hole whose place is 2.3 kilometres along the route
**When** the car is 100 metres before it
**Then** the scene shows the hole about 100 metres ahead, and the navigator lists it within the 100 metre segment that contains 2.3 kilometres

### AC-11 (US-06) — happy path

**Given** a vehicle going the same way at a lower speed than the player's car
**When** time passes in the run
**Then** the place of the vehicle along the route changes from moment to moment, the player's car catches up with it, and the vehicle is drawn at its current place on every frame

### AC-12 (US-06) — domain invariant

**Given** a static object, such as a tree, a house or a hole
**When** the car hits it, passes it or the run restarts
**Then** its place is the same as in the route, and only dynamic objects ever change their place

### AC-13 (US-07) — happy path

**Given** the car's solid part and the solid part of a tree trunk that overlap
**When** the car reaches the tree
**Then** exactly one hit is registered for this contact, carrying the tree, the overlap share and the closing speed of the car and the tree, and it is passed on to the collision rules; a new hit with the same object is registered only after the two solid parts have stopped overlapping

### AC-14 (US-07) — domain invariant

**Given** the car passes a tree so that it overlaps the tree's image rectangle only where the picture is transparent
**When** the car passes the tree
**Then** no hit is registered, the car's condition does not change and the car is not stopped

### AC-15 (US-07) — domain invariant

**Given** a tree whose crown hangs over the road higher than the car's solid height, and the car drives under it without touching the trunk or low branches
**When** the car passes under the crown
**Then** no hit is registered

### AC-16 (US-07) — domain invariant

**Given** the car drives at the highest speed of the game and an object's solid part lies between the car's position at one moment and at the next
**When** the game advances by its longest accepted step
**Then** the hit is registered all the same, and no solid object can be passed through because of the speed

### AC-17 (US-07) — cross-context

**Given** a Player's car hits a church at 90 kilometres per hour and the run ends in a wreck
**When** the result screen is shown
**Then** it names the church in the Player's language together with the speed, and the sounds for a hit with a solid object are played, because every object has a name in both languages

### AC-18 (US-08) — happy path

**Given** two hits on the same object at the same speed, one a graze and one a nearly full overlap
**When** the damage of each is worked out
**Then** the deeper overlap never causes less damage than the graze

### AC-19 (US-08) — domain invariant

**Given** two objects with damage ratings of 10 and 80, hit at the same speed and with the same overlap share
**When** the damage of each is worked out
**Then** the object with the higher rating never causes less damage, and an object with a rating of 0 causes no damage

### AC-20 (US-09) — error

**Given** an object with no picture, a width or height of zero or less, no name in one of the two languages, a damage rating outside 0 to 100, or a picture with no opaque pixel
**When** the object list is checked
**Then** the check rejects it, names the object and the field and what is wrong, and repairs nothing by itself

### AC-21 (US-09) — error

**Given** a route that places an object kind that is not in the object list
**When** the route is checked
**Then** the check refuses it, names the kind and the place in the route, and the route is not accepted until only listed kinds remain

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Repeatability of the outline | 0 differing pixels between 2 preparations of the same picture, on 2 machines | automated test comparing two runs over all objects of the list |
| Hits at transparent corners | 0 hits for a car placed on every transparent corner pixel of every object | automated test over all 34 objects of the list today |
| Missed hits | 100% of simulated passes with an overlap are registered, at the highest speed and the longest accepted step | automated test of 1,000 simulated passes per object kind |
| Default values | the opacity limit (127 of 255) and the car's solid height (1.5 m) are named values, each with a unit test | unit test |
| Time of the hit check per frame | unknown (open question in §8) | measured on a real mid-range phone with the first route |
| Size of the outlines in the shipped game | unknown (open question in §8) | measured with the first route |

## 6.1 Security / privacy

- **Data classification:** public — the object list and the pictures are game content bundled with the game.
- **Personal data touched:** none.
- **AuthZ/AuthN impact:** none; the game has no accounts. The only gate is that a route cannot redefine an object (AC-08) and can place only listed kinds (AC-21).
- **Abuse cases:**
  - A hand-edited object list with absurd sizes or ratings: refused by the range and size checks (AC-20), never partly loaded.
  - A route that gives an object its own outline to make it harmless: refused (AC-08).
  - A picture re-prepared by mistake so that its outline becomes empty: refused (AC-20).
- **Security review:** N/A — no network input, accounts or personal data are involved.

## 7. Metrics / KPIs

The game has no analytics, so the measures are verified by tests and playtests.

- **Objects of the list with a name in both languages, a size, a solidity, a damage rating and a checked outline** — baseline: 0 of 34 (the 34 objects of the list today, which have a size and a ground point but no rating, solidity or outline), target: 34 of 34 before the step is shipped.
- **Acceptance criteria covered by an automated test** — baseline: 0 of 21, target: 21 of 21 before the step is shipped.
- **Hits the Player calls unfair («I did not touch it») in the first playtest of the scenery step, observed by the Product owner** — baseline: not measured, target: 0 hits called unfair over one 3 minute drive of the first route.

## 8. Open questions

- [ ] How exactly is the overlap share worked out: the area of the overlap of the two solid parts divided by the area of the smaller one, or only the sideways width? Default now: the area of the overlap of the two solid parts divided by the area of the smaller solid part, from 0 to 1, a value to be tuned in the damage specification. — owner: Product owner, due: before the damage specification
- [ ] The player's car is seen from the inside and has no picture from the outside, so what is its solid part? Default now: a rectangle with the width and height of a car (1.8 m and 1.5 m, taken from the car pictures of the list); its height is the same named value as the solid height of AC-04. — owner: Product owner, due: before `/sdd:design object`
- [ ] The five contact classes of `docs/game-design.md` §1 (passable, sticky, soft, breakable, hard) against the two kinds of this spec (solid or not, plus effects): what happens to the table? Default now: the table stays as guidance for the group specifications, and each group names its effects; a bush is solid with a low damage rating, as the Product owner said on 2026-12-19, though the table calls it soft with a little damage and does not say it stops the car. — owner: Product owner, due: before the specification of roadside scenery
- [ ] The route-schema-draft spec marks each kind as touchable or decorative (AC-17), and the Product owner called the touchable mark redundant. Should the kinds covered by the route version be derived from solid and effects once the group specifications name the effects? Default now: no; the object list keeps the covered kinds as route-schema-draft AC-17 defines them (so a grass tuft, which slows the car, stays outside), and AC-17 is only reworded to say «a kind the object list names as covered by the route version». — owner: Product owner, due: before `/sdd:design route-schema-draft`
- [ ] The object list gives `bush` and `bush2` the kind «vehicle» (`public/assets/sprites.json`). Which kind do they get? Default now: bushes of roadside scenery, to be corrected with the art. — owner: Art author, due: before the specification of roadside scenery
- [ ] What does a damage rating of 100 mean in play: destroying the car at what speed? Default now: 0 is harmless and 100 can destroy the car; the curve belongs to the damage specification. — owner: Product owner, due: before the damage specification
- [ ] What are the targets for the time of the hit check per frame on a phone and for the size of the outlines? Default now: none; both are measured on the first route before a number is chosen. — owner: Tech Lead, due: before `/sdd:design object`
- [ ] With the car's solid height of 1.5 m, the low branches of the wide trees (5.2 m and 5.6 m wide) count as solid out to the sides. Does that feel unfair? Default now: as the Product owner decided on 2026-12-19; to be judged in the first playtest. — owner: Product owner, due: the first playtest of the scenery step
- [ ] What are the highest speed of the game and the longest step the game accepts, which AC-16 and the missed-hits target use? Default now: the values of the driving step, named constants with a unit test, to be fixed there. — owner: Tech Lead, due: before `/sdd:design object`
- [ ] How does a flat object, such as a hole lying in the road, overlap the car: only by the sideways overlap at the car's distance, or by an area on the road surface? Default now: only the sideways overlap counts, because an object has no length along the road. — owner: Product owner, due: before the damage specification
- [ ] Does the collision specification keep the five contact classes of `docs/game-design.md` §1 or only solid and effects, and what does «stops the car» mean in play? Default now: the object spec only registers the hit; the collision specification decides. — owner: Product owner, due: before the collision specification
