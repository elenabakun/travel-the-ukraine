---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-29"
feature_size: "S"
---

# Spec — hazards

> **Glossary:** [CONTEXT](../../../CONTEXT.md)
> **Reference module / docs / channels used:** [`object` spec](../object/spec.md), `docs/idea-brief.md` §2, `docs/game-design.md` §1, `docs/scene-rules.md` Parts 2–3, `docs/sound-design.md` §4, the 10 hole and hump pictures of `public/assets/`.

## 1. Context

The game's main goal for the Player is not to get wrecked on a damaged road. The holes and humps that do the damage are objects: the `object` feature gives each a picture, a size, an outline, a solidity and a damage rating, and leaves what is special to holes and humps to this feature.

Three later features need those facts. `collision` needs the worst harm, the harm at a crawl and whether the car can fly over; `vehicle` needs to know which humps are big; the sound rules already tell small holes from big ones. Without one definition each would guess from the width of a picture in its own way.

Each of the 10 hazard kinds (6 holes, 4 humps) carries its own damage rating, a least damage, a size class and, for small holes, a flyable mark. A route may place a hazard at a scale from 0.5 to 1.5, which changes its size and, in proportion, its two damage numbers. This feature defines the facts and their values, not what happens on a hit.

A pothole track study found that a hole of a given size can harm tyres and rims more at a lower speed, because the wheel has more time to drop into it, so a hole has to be longer to threaten a car at a higher speed ([Texas Transportation Institute, report 328-2F](https://library.ctr.utexas.edu/hostedpdfs/tti/328-2f.pdf)). It tested old vehicles; applying it to the game is a design choice. No source was found that compares a hole and a hump across speeds, and the damage values here are game design choices, not measurements.

## 2. Goals

- At their painted size the Player can tell from what they see that hazards differ: small ones are a nuisance and big ones are a danger.
- Every later feature reads the same facts about a hazard and adds no guess of its own.
- A Route author gets more variety from the 10 paintings without painting new ones.

## 3. Non-goals

- **What happens on a hit** — overlap, damage at a given speed, the speed at which flying over starts, sounds and camera shake belong to `collision`.
- **Where hazards stand and how often** — placing them, densities by damage level, drawing them and the route file format belong to `scene-objects`. This feature owns only the scale of a placed hazard and the rule that a route cannot override its facts.
- **Other things that harm the car on the road**, such as branches and roots — they belong to `off-road`.
- **New or repainted pictures and their look** — the brown road style and the filled humps are already set by the texture guide.

## 4. User stories

### US-01: State the facts of a hazard

**As a** Art author
**I want** to state for each hazard its damage rating, least damage, size class and flyable mark
**So that** every feature reads the same facts

### US-02: Be told about wrong hazard values

**As a** Art author
**I want** every wrong hazard value reported with its object kind and field
**So that** bad values never reach the game

### US-03: Place a hazard larger or smaller

**As a** Route author
**I want** to place a hazard at a scale from 0.5 to 1.5
**So that** the road varies without new paintings

### US-04: Crawl past small hazards unharmed

**As a** Player
**I want** a small hole or hump passed at a crawl to do no harm
**So that** careful driving pays off

### US-05: Fear the big hazards

**As a** Player
**I want** a big hazard always to cost something and the worst ones to be able to destroy the car
**So that** seeing one ahead matters

## 5. Acceptance criteria

### AC-01 (US-01) — happy path

**Given** an Art author gives a hole or hump entry a damage rating, a least damage and a size class, and marks a small hole as flyable
**When** the object list is checked
**Then** the entry is accepted: a hole is stated as lying flat, a hump as standing, both as not solid and covered by the route version, and a small hole with no flyable mark is not flyable

### AC-02 (US-02) — error

**Given** a hole or hump entry with a missing size class or least damage, or a least damage above its damage rating or below 0, a hazard stated as solid or not covered by the route version, a hole not lying flat or a hump lying flat, or an entry that is not a hole or hump but states a least damage, size class or flyable mark
**When** the object list is checked
**Then** the check rejects the list, names the object kind and the field, says what is wrong and fills in no default

### AC-03 (US-02) — domain invariant

**Given** an Art author marks a hump or a big hole as flyable
**When** the object list is checked
**Then** the check rejects the entry and says that only a small hole can be a flyable hazard

### AC-04 (US-03) — authorization

**Given** a Route author writes a damage rating, least damage, size class or flyable mark for a placed hazard
**When** the placed hazard is checked
**Then** it is refused, and the Route author is told that these facts come only from the object list and that a placed hazard may change only its scale

### AC-05 (US-03) — happy path

**Given** a hazard rated 60 with a least damage of 4
**When** a Route author places it at scale 1.25
**Then** it is 1.25 times wider and taller, its damage rating is 75 and its least damage 5; neither number ever exceeds 100, fractions are kept, its size class and flyable mark do not change, and a hazard placed without a scale has scale 1

### AC-06 (US-03) — error

**Given** a Route author gives a scale below 0.5 or above 1.5
**When** the placed hazard is checked
**Then** it is refused with the hazard kind and the allowed range, and the scale is not clipped to the range

### AC-07 (US-01) — cross-context

**Given** a placed hazard with a scale
**When** another part of the game asks for it
**Then** it gets the damage rating, least damage, size class, flyable mark, size, outline and solid part already worked out for that scale, the same for every asker

### AC-08 (US-04) — domain invariant

**Given** the shipped object list
**When** its small holes and humps are checked
**Then** each has a least damage of 0 and a damage rating of 10 or less, at every allowed scale

### AC-09 (US-05) — happy path

**Given** the shipped object list
**When** its big holes and humps are checked at scale 1
**Then** each has a least damage of 1 or more, and at least one big hole and one big hump have a damage rating of 100

### Default values of the 10 kinds

At scale 1. The values may be tuned after play as long as AC-08 and AC-09 hold.

| Object kind | Type | Size class | Damage rating | Least damage | Flyable |
|---|---|---|---:|---:|:---:|
| `bump2` | hole | small | 1 | 0 | yes |
| `bump3` | hole | small | 2 | 0 | yes |
| `bump5` | hole | small | 3 | 0 | yes |
| `bump6` | hole | big | 50 | 1 | no |
| `bump4` | hole | big | 70 | 2 | no |
| `bump1` | hole | big | 100 | 5 | no |
| `hump4` | hump | small | 1 | 0 | no |
| `hump3` | hump | small | 5 | 0 | no |
| `hump1` | hump | big | 80 | 3 | no |
| `hump2` | hump | big | 100 | 10 | no |

The object kinds `bump1` to `bump6` are holes.

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Completeness of hazard facts | 10 of 10 hazard kinds have every fact and pass the check | automated test over the shipped object list |
| Repeatability of scaled values | 0 differences between 2 askers for every hazard kind at scales 0.5, 1 and 1.5 | automated test |
| Scale limits | 0.5 and 1.5 are named values, each with a unit test | unit test |

## 6.1 Security / privacy

- **Data classification:** public — hazard facts are game content bundled with the game.
- **Personal data touched:** none.
- **AuthZ/AuthN impact:** none; the game has no accounts. A route cannot override the facts of a hazard (AC-04).
- **Abuse cases:**
  - A route that makes a hazard harmless or deadly by writing its own values: refused (AC-04).
  - An absurd scale: refused, not clipped (AC-06).
  - A wrong value in the object list: the whole list is rejected (AC-02).
- **Security review:** N/A — no network input, accounts or personal data.

## 7. Metrics / KPIs

The game has no analytics, so the measures are verified by tests and review.

- **Hazard kinds with all facts** — baseline: 0 of 10, target: 10 of 10 before the feature is shipped.
- **Acceptance criteria covered by an automated test** — baseline: 0 of 9, target: 9 of 9 before the feature is shipped.
- **Later features that work out their own hazard facts** — baseline: 0, target: 0 at each review of `collision`, `vehicle` and `scene-objects`.

## 8. Open questions

- [ ] Does a change of a damage value in the object list retire old best times, as a change of a scale in a route does? Default now: undecided. — owner: Product owner, due: the specification of `scene-objects`
- [ ] Does the least damage of the big hazards add up too fast on a long terrible stretch, where a careful driver may not be able to avoid them all? Default now: the values of §5. — owner: Product owner, due: the first playtest of `collision`
- [ ] Should the speed at which the car flies over a small hole depend on its placed size? The track study of §1 found that a hole has to be longer to threaten a car at a higher speed. Default now: undecided. — owner: Product owner, due: the specification of `collision`
- [ ] Can the Player still tell small from big at the ends of the scale range, where a big hole at 0.5 is narrower than a small one at 1? Default now: the range of §5. — owner: Product owner, due: the specification of `scene-objects`
- [ ] Do hazards scaled to 0.5 or 1.5 look right, sharp enough and leave a way past on the road? Default now: the range of §5. — owner: Product owner, due: the specification of `scene-objects`
