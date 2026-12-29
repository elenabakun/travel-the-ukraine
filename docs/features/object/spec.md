---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-29"
feature_size: "M"
---

# Spec — object

> **Glossary:** [CONTEXT](../../../CONTEXT.md)
> **Reference module / docs / channels used:** `docs/game-design.md` §1, `docs/scene-rules.md` Part 3 (objects), `docs/texture-guide.md` §1 and §5 (prepared pictures and their sizes), `public/assets/sprites.json` (34 objects), `docs/features.md`.

## 1. Context

Everything in the game that has its own picture is an object: the holes and humps in the road, the trees, houses, signs and bushes beside it, and the vehicles on it. The picture list (`public/assets/sprites.json`) gives each a picture, a size in metres, a ground point, a group and, for some, a lying-flat mark. It does not say whether an object moves, whether it stops the car, how much harm it can do or which part of a painting is solid. The pictures are hand-painted with large transparent areas: the corners around a car, the space around a pothole, the sky around a tree's crown.

The features `hazards`, `off-road`, `vehicle`, `scene-objects` and `collision` all need the same answer to what an object is. This feature gives that one definition: the **object list** with a check of its entries, and for each entry the **outline** made from the opaque pixels of its picture and the **solid part** of that outline (what of it lies within the car's height above the ground, split into a **hard part** and a **light part**). The **image rectangle** of the picture is told apart from the outline.

The default limit of an opaque pixel, opacity above 127 of 255, is the default of the mask of a common 2D game library (`https://www.pygame.org/docs/ref/mask.html`).

## 2. Goals

- Every object kind of the game is defined once, in the same way, so that the features that use objects add only what is special to them.
- The solid part of an object follows what the player sees as solid: opaque pixels within the car's height, so that a transparent corner of a picture and a crown above the car are never solid, and roots and branches count as lighter than a trunk.
- Every object kind states whether it is solid and carries a damage rating.

## 3. Non-goals

Each of these belongs to the named feature of `docs/features.md`.

- **`collision`** — whether two solid parts overlap, when a contact begins and ends, the overlap share, the speeds of a hit, the damage worked out from the rating and the speed, stopping the car and where it stands afterwards, the player car's own solid part, flying over a small hole, passing through at speed, the time of the hit check and the sounds of a hit. It also decides how the five contact classes of `docs/game-design.md` §1 map to solidity and effects.
- **`hazards`** — which holes and humps exist and what each costs the car.
- **`off-road`** — which roadside objects are solid, what each does on contact (a field that holds the car, a sign that is knocked down) and what leaving the road does to the car. It specifies both plants and buildings. Plants (the groups `tree`, `bush`, `crop` and `grass-tuft`) stand mainly beside the road and may rarely be on it: grass fairly often on a bad road, where it is almost harmless; branches above the road and roots across it. No tree grows in the middle of the road. Buildings stand only beside the road.
- **`vehicle`** — how dynamic objects move.
- **`scene-objects`** — drawing objects, placing them along a route (distance and offset), the check of a route's objects, what a route may not restate (`hazards` owns the scale of a placed hazard and the ban on overriding its facts), how objects enter the route version, and what the route map shows.
- **`failure`** — the wrecked car and the result screen.

Also out of scope:

- **A length of an object along the road** — an object has a width and a height.
- **Several pictures or states of one object** — one object has one picture; a variant is another object.
- **Road-surface marks and ground textures** — they have no picture of their own and are not objects.
- **How the picture is projected, tinted for distance or painted** — the scene rules and the texture guide.

## 4. User stories

### US-01: Define an object

**As an** Art author
**I want** to state in one list what each object is: its names, group, picture, size, and whether it moves
**So that** every part of the game reads the same definition

### US-02: Get a real outline

**As an** Art author
**I want** the outline and the solid part of each object made from the opaque pixels of its picture
**So that** I never draw a hitbox by hand and the solid part follows what I painted

### US-03: Give an object its solidity and damage rating

**As an** Art author
**I want** to say whether an object stops the car and how much harm it can do, from 0 to 100
**So that** every object carries the values the rules of a hit read

### US-04: Be told about mistakes in the object list

**As an** Art author
**I want** every invalid entry reported with its object kind and the field
**So that** I fix it before the game is published

## 5. Acceptance criteria

### AC-01 (US-01) — happy path

**Given** an Art author adds an entry with a name in Ukrainian and in English, a group, a picture, a width and a height in metres, a ground point at the bottom centre of the picture, static or dynamic, solid or not, a damage rating, whether the route version covers it and, for an object that lies in the road, a lying-flat mark
**When** the object list is checked
**Then** it is accepted, and an entry without a lying-flat mark is a standing object

### AC-02 (US-01) — cross-context

**Given** an accepted object list
**When** another part of the game asks for an object kind
**Then** it gets that entry's names, group, picture, size, ground point, flags, damage rating and, for a given car height, the hard part and the light part, the same for every asker, and a kind that is not listed is reported by its name

### AC-03 (US-02) — happy path

**Given** a picture of a tree with a wide crown and transparent corners
**When** the art is prepared
**Then** the object gets an outline made only from the pixels whose opacity is above 127 of 255 (a default value that may be tuned), the image rectangle stays the whole area of the picture, and the outline is a different, smaller shape than the rectangle

### AC-04 (US-02) — domain invariant

**Given** an object with an outline
**When** its solid part is worked out for a car height (1.5 metres for the player's car, a default value that may be tuned)
**Then** a standing object's solid part is the outline within that height above the ground, where a building uses at least 2.5 metres (a default value that may be tuned); an object that lies flat has its whole outline as its solid part; the hard part is the whole solid part, except for a tree, whose hard part is only its trunk and whose light part is its branches and its roots (the roots lie below 0.8 metres, a default value that may be tuned); and no solid part holds a transparent pixel or, for a standing object, anything above its height

### AC-05 (US-02) — domain invariant

**Given** the picture the game ships
**When** the art is prepared twice
**Then** both preparations give the same outline pixel for pixel, the outline and the solid part are measured in metres and do not change with the distance at which the object is drawn, and the outline the game uses is the one that was tested

### AC-06 (US-02) — authorization

**Given** an Art author writes an outline or a solid part by hand into an entry
**When** the object list is checked
**Then** the check refuses the entry, names the object kind and the field, and says that both are made only from the picture

### AC-07 (US-03) — happy path

**Given** an Art author states for one object that it is solid, with a damage rating of 70, and for another that it is not solid, with a damage rating of 5
**When** the object list is checked
**Then** both are accepted, and each keeps its solidity and rating

### AC-08 (US-04) — error

**Given** an entry with a width or height of zero or less, a damage rating outside 0 to 100, or a picture with no opaque pixel
**When** the object list is checked
**Then** the check rejects it, names the object kind, the field and what is wrong, and repairs nothing by itself

### AC-09 (US-04) — error

**Given** an entry with no group, no picture, no name in one of the two languages, no width or height, no static or dynamic mark, no solidity, no damage rating or no route-version mark, or two entries with the same object kind
**When** the object list is checked
**Then** the check rejects the list, names the object kind and the field, and fills in no default

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Repeatability of the outline | 0 differing pixels between 2 preparations of the same picture, on 2 machines | automated test comparing two runs over all objects of the list |
| Purity of the solid part | 0 solid pixels with opacity of 127 or less, and 0 above the solid height for standing objects (the car height, 1.5 m by default; at least 2.5 m for buildings) | automated test over all 34 objects of the list |
| Default values | the opacity limit (127 of 255), the car's solid height (1.5 m), the least solid height of a building (2.5 m) and the root height of a tree (0.8 m) are named values, each with a unit test | unit test |
| Size of the outlines in the shipped game | unknown (open question in §8) | measured over all 34 objects of the list |

## 6.1 Security / privacy

- **Data classification:** public — the object list and the pictures are game content bundled with the game.
- **Personal data touched:** none.
- **AuthZ/AuthN impact:** none; the game has no accounts. The outline and the solid part cannot be written by hand (AC-06).
- **Abuse cases:**
  - A hand-edited object list with absurd sizes or ratings: refused by the range checks (AC-08), never partly loaded.
  - A hand-written outline that makes an object harmless: refused (AC-06).
  - A picture re-prepared by mistake so that its outline becomes empty: refused (AC-08).
- **Security review:** N/A — no network input, accounts or personal data are involved.

## 7. Metrics / KPIs

The game has no analytics, so the measures are verified by tests.

- **Objects of the list with a name in both languages, a size, a solidity, a damage rating and a checked outline** — baseline: 0 of 34, target: 34 of 34 before the step is shipped.
- **Acceptance criteria covered by an automated test** — baseline: 0 of 9, target: 9 of 9 before the step is shipped.

## 8. Open questions

- [ ] Which solidity, damage rating and route-version mark does each of the 34 objects finally have? Default now: provisional values are set in this feature and reworked by the later features. — owner: Product owner, due: the specifications of `hazards` and `off-road`
- [x] Which group do `bush` and `bush2` get? A group of their own, `bush`, static. Bushes, like other plants, may rarely be on the road (§3, `off-road`). — Product owner, 2026-12-29
- [ ] What is the target for the size of the outlines in the shipped game? Measured on 2026-12-29 over the 34 pictures as pixel runs: about 320 KB of JSON, 78 KB gzipped. Default now: no target. — owner: Tech Lead, due: before `/sdd:ship object`
- [ ] Do the light branches and roots and the 2.5 m building zone feel fair? Default now: the values of AC-04. — owner: Product owner, due: the first playtest of `collision`
