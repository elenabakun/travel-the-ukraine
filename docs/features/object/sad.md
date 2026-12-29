---
status: Draft
owner: "Tech Lead"
reviewers: ["Tech Lead"]
updated_at: "2026-12-29"
feature_size: "M"
target_surfaces: [web-frontend]
---

# Software Architecture Document — object

## 1. Introduction and goals

**Intent.** Define every object kind of the game once: its names, picture, size, ground point, flags, solidity and damage rating, with an outline made from the opaque pixels of its picture and a solid part within its solid height (the car's height; at least 2.5 m for a building), split into a hard part and a light part. The Art author writes the definition, and the later features `hazards`, `off-road`, `vehicle`, `scene-objects` and `collision` read it and add only what is special to them.

**Top-3 quality goals (full scenarios in §10):**

1. Repeatability: the same shipped picture always gives the same outline.
2. Purity of the solid part: nothing transparent, and nothing above the solid height of a standing object, is ever solid.
3. Testable default values: the opacity limit and the solid heights are named values with unit tests.

**Stakeholders.**

| Role | Interest | Sign-off owner? |
|---|---|---|
| Art author | writes the object list, prepares the art, is told about mistakes | No |
| Player | hits only what looks solid | No |
| Product owner | provisional solidity and damage ratings, acceptance | Yes (spec) |
| Tech Lead | architecture, size of the shipped data | Yes |

## 2. Constraints

**Technical.**
- TypeScript 6.0.x, Phaser 4.3.0, Vite 8.4.4, Vitest 5.1.2, ESLint 10.17.0; sharp 0.35.6 in the art step (`package.json`).
- A static browser game with no server and no database.
- Dependency rule: `game → core`, `game → content`, `core → content` (types only); `src/core/` never imports `phaser` (`docs/adr/0003-separate-framework-free-core-from-phaser-shell.md`).
- CI (Node 24) builds only from committed files and never runs `npm run art`; the prepared art lives in a private repository (`.github/workflows/ci.yml`).

**Organisational.**
- No deadline or effort budget is stated in the spec.
- One developer, who is also the Product owner, the Art author and the Tech Lead.

**Conventions.**
- `CLAUDE.md` and `docs/architecture-map.md` §Conventions: strict data files checked by `core`, errors as `file · field · what is wrong`, no silent defaults, nothing repaired, default values as named constants with unit tests, player-facing names in Ukrainian and English.
- Full-size and prepared art are not published; only the outputs of `npm run art` are committed, in `public/assets/`.

**Regulatory / external.**
- None. The data is public game content with no personal data (spec §6.1).

## 3. Context and scope

The Art author states what each object is, and the art step turns the painted pictures into the shipped pictures and their outlines. The Player's browser loads both as static content. The boundary of this feature is the definition of an object: hits, hazard costs, movement, placing and drawing belong to other features (spec §3).

<!-- brownfield: sprites.json holds 34 object entries with size, anchor and lies_flat, generated from the private prepared manifest; no code reads them yet; no outline, solidity or rating exists. -->

**External systems (in / out):**

| Actor or system | Type | Interaction |
|---|---|---|
| Art author | Person | writes the object list and runs the art step |
| Player | Person | plays the game that reads the object list |
| Prepared art repository | System (external, private) | supplies the pictures to the art step |
| GitHub Actions and Pages | System (external) | checks and publishes the committed files |

**C4 Context (L1):**

```mermaid
C4Context
    title object — System Context

    Person(author, "Art author", "defines objects and prepares their art")
    Person(player, "Player", "plays in a browser")
    System(game, "Travel the Ukraine", "static browser game and its art step")
    System_Ext(art, "Prepared art repository", "private source pictures")
    System_Ext(github, "GitHub Actions and Pages", "checks and publishes")

    Rel(author, game, "Writes the object list, runs the art step")
    Rel(game, art, "Art step reads pictures", "local clone")
    Rel(game, github, "Committed files are checked and published", "git")
    Rel(player, game, "Plays", "HTTPS")
```

## 4. Solution strategy

**Target surface:** `web-frontend`, the browser game. `npm run art` is build tooling, not a surface. The feature draws nothing, so there is no new UI-architecture decision; Phaser stays as it is.

1. **One hand-written object list in the game content** — `src/content/objects/objects.json` holds names, group, picture, size, ground point, flags, solidity, damage rating and route-version mark. The art step reads sizes from it. → [ADR-0001](adr/0001-keep-the-object-list-hand-written-in-game-content.md)
2. **Outlines as pixel runs, generated from the shipped pictures** — committed beside the list and recomputed by a test. → [ADR-0002](adr/0002-store-outlines-as-pixel-runs-generated-from-the-shipped-pictures.md)
3. **Hard and light parts derived at load** — from the outline, the group, the lying-flat mark and the car height; nothing about them is stored. An object lying flat has its whole outline as its hard part. → [ADR-0003](adr/0003-derive-hard-and-light-solid-parts-at-load-from-the-outline-and-the-car-height.md)

Tactical choices: one outline function in `src/core/` is used by both the art step and the tests; the list is strict JSON checked by `core`, like a route file; `bush` and `bush2` form the group `bush`.

**Groups and the road.** Plants (the groups `tree`, `bush`, `crop` and `grass-tuft`) stand mainly beside the road and may rarely be on it: grass fairly often on a bad road, where it is almost harmless; branches above the road and roots across it. No tree grows in the middle of the road. Buildings stand only beside the road. `off-road` specifies plants and buildings; `hazards` decides about plants on the road.

## 5. Building block view

The layering of the repository stays: Phaser-free rules in `core`, data in `content`, the Phaser shell in `game` (repo ADR-0003). The shell imports the two JSON files and passes them to `core`, which checks them once and answers every question about an object kind.

**Internal decomposition:**

```
src/core/object/
├── outline.ts            outlineFromAlpha(): alpha bytes to pixel runs; imports nothing, so Node can run it
├── parse-object-list.ts  checks list and outlines; returns the object list or every error
├── object-list.ts        types; objectKind(name) returns the entry or names the unknown kind
└── solid-part.ts         hard and light parts for a car height; the named default values
src/content/objects/
├── objects.json          hand-written object list
└── outlines.json         generated by `npm run art`, never edited
scripts/art.mjs           reads sizes from objects.json, resizes pictures, writes outlines.json
```

The stored outline of a kind holds the picture's width and height in pixels and, for each row from the top, pairs of start and end columns. Metres follow from the entry's size: a pixel is `width_m / width` wide and `height_m / height` high, and the ground point is the bottom centre. A row lies within a height only when its whole height does.

`art.mjs` resizes a picture again when its pixel size differs from what the list's size asks for, not only when its source is newer, and computes the outline from the written WebP. It imports `outline.ts` directly, so it needs Node 22.18 or newer (https://nodejs.org/download/release/v22.18.0/docs/api/typescript.html). `sprites.json` drops its `sprites` array and keeps the rest.

**C4 Container (L2):**

```mermaid
C4Container
    title object — Containers

    Person(author, "Art author")
    Person(player, "Player")
    System_Ext(art, "Prepared art repository", "private source pictures")

    Container_Boundary(app, "Travel the Ukraine") {
        Container(shell, "game shell", "TypeScript, Phaser 4", "imports the data, hands it to core")
        Container(core, "core/object", "TypeScript, no framework", "check, lookup, outline, solid parts")
        Container(content, "content/objects", "JSON", "object list and generated outlines")
        Container(assets, "public/assets", "WebP", "shipped pictures")
        Container(step, "art step", "Node, sharp", "resizes pictures, writes outlines")
    }

    Rel(author, content, "Writes the object list")
    Rel(author, step, "Runs npm run art")
    Rel(step, art, "Reads pictures")
    Rel(step, content, "Reads sizes, writes outlines")
    Rel(step, assets, "Writes pictures")
    Rel(step, core, "Uses the outline function")
    Rel(player, shell, "Plays", "HTTPS")
    Rel(shell, content, "Imports")
    Rel(shell, core, "Checks and asks")
    Rel(shell, assets, "Loads")
```

## 6. Runtime view

**Flow 1: prepare the art and check the list** (US-01, US-02, US-04)

```mermaid
sequenceDiagram
    actor Author as Art author
    participant Step as art step
    participant Core as core/object
    participant Content as content/objects
    Author->>Content: adds or changes an entry
    Author->>Step: runs the art step
    Step->>Content: reads the sizes
    Step->>Core: asks for the outline of each shipped picture
    Core-->>Step: pixel runs
    Step->>Content: writes the outlines
    Author->>Core: runs the tests, as CI does on every push
    Core->>Content: reads list and outlines
    alt every entry is valid and the outlines match the pictures
        Core-->>Author: accepted
    else an entry is invalid or an outline is stale or edited
        Core-->>Author: kind, field and problem, nothing repaired
    end
```

**Flow 2: a feature asks for an object kind** (US-01, US-03)

```mermaid
sequenceDiagram
    participant Feature as later object feature
    participant Shell as game shell
    participant Core as core/object
    Shell->>Core: hands over list and outlines once at load
    alt the list is valid
        Core-->>Shell: object list
    else the list is invalid
        Core-->>Shell: error naming kind and field, logged
    end
    Feature->>Core: asks for a kind and a car height
    alt the kind is listed
        Core-->>Feature: entry, hard part and light part
    else the kind is not listed
        Core-->>Feature: unknown kind, by name
    end
```

### Make an outline from a shipped picture (US-02)

```mermaid
sequenceDiagram
    autonumber
    actor Author as Art author
    participant C as client
    participant S as service
    participant D as data store
    Note over Author,C: Precondition: the entry states the picture and its size
    Author->>C: prepares the art
    C->>S: asks to prepare the pictures of the list
    S->>D: reads the entry and the source picture
    D-->>S: size and source picture
    S->>D: writes the shipped picture in the asked size
    S->>D: reads the shipped picture back
    D-->>S: pixels with their opacity
    S->>S: keeps pixels with opacity above 127 as runs for each row
    alt the picture has an opaque pixel
        S->>D: writes the outline
        Note over S,D: persists outline, keyed by object kind
        S-->>C: prepared
    else the picture has no opaque pixel
        S-->>C: names the object kind and the picture
    end
    C-->>Author: result
    Note over S,D: Postcondition: the same picture gives the same outline on every preparation, and the image rectangle stays the whole picture
```

### Check the object list and report every mistake (US-01, US-03, US-04)

```mermaid
sequenceDiagram
    autonumber
    actor Author as Art author
    participant C as client
    participant S as service
    participant D as data store
    Author->>C: runs the check
    C->>S: asks to check the object list
    S->>D: reads the list, the outlines and the shipped pictures
    D-->>S: entries, outlines and pictures
    loop for each entry
        alt a hand-written outline or solid part
            S->>S: notes that both are made only from the picture
        else a required value is missing or the object kind is used twice
            S->>S: notes the kind and field, fills in no default
        else a size or rating out of range or an empty outline
            S->>S: notes the kind, field and problem
        else the entry is valid
            S->>S: keeps solidity and rating as stated, no lying-flat mark means standing
        end
    end
    S->>S: compares the stored outlines with the pictures
    alt no mistake noted and the outlines match
        S-->>C: accepted
    else at least one mistake
        S-->>C: every mistake, nothing repaired
    end
    C-->>Author: result
    Note over C,S: Postcondition: a list with a mistake is rejected as a whole, and the game is not published
```

### Work out the hard and light parts for a car height (US-02)

```mermaid
sequenceDiagram
    autonumber
    participant C as client
    participant S as service
    participant D as data store
    Note over C,S: Precondition: the object list was accepted
    C->>S: asks for the solid part of a kind at a car height
    S->>D: reads the entry and its outline
    D-->>S: group, size, lying-flat mark and outline
    alt the object lies flat
        S-->>C: whole outline as hard part, no light part
    else a standing tree
        S->>S: cuts the outline at the car height, keeping only rows wholly within it
        S->>S: follows the trunk upward from above the root height
        S-->>C: trunk as hard part, branches and roots as light part
    else a standing building
        S->>S: cuts the outline at the car height or 2.5 m, whichever is greater
        S-->>C: the cut as hard part, no light part
    else any other standing object
        S->>S: cuts the outline at the car height
        S-->>C: the cut as hard part, no light part
    end
    Note over C,S: Postcondition: no transparent pixel and nothing above the solid height is solid, measured in metres at any drawing distance
```

**Coverage.** US-01: the flows «prepare the art and check the list», «a feature asks for an object kind» and «check the object list». US-02: «make an outline» and «work out the hard and light parts». US-03: «a feature asks» and «check the object list». US-04: «check the object list».

| AC | Shown in |
|---|---|
| AC-01 | check the object list, valid entry |
| AC-02 | a feature asks for an object kind, both branches |
| AC-03 | make an outline |
| AC-04 | work out the hard and light parts |
| AC-05 | make an outline (same result); work out the parts (metres); prepare the art (recompute test) |
| AC-06 | check the object list, hand-written branch |
| AC-07 | check the object list, valid entry |
| AC-08 | check the object list, out-of-range branch; make an outline, empty picture |
| AC-09 | check the object list, missing or duplicate branch |

The three detailed flows use generic participants. None is asynchronous, and the feature has no screen, so no flow has a user interface participant.

## 7. Deployment view

<!-- N/A: reuses the existing static deployment on GitHub Pages, no infrastructure change -->

## 8. Crosscutting concepts

| Concept | Convention | Where defined |
|---|---|---|
| Error handling | every invalid entry is reported, each error as `file · kind.field · problem`; no defaults, nothing repaired; unknown fields refused. This differs from route files, which stop at the first error, because spec US-04 asks for every invalid entry | `docs/architecture-map.md` §Conventions |
| Hand-written outline or solid part | refused with a message that both are made only from the picture | spec AC-06 |
| IDs | an object kind is its name in the object list, the former sprite name, `track` and `cerial` included | `docs/architecture-map.md` §Conventions |
| Internationalisation | object names carry Ukrainian and English in the list itself, as route names do | here |
| Default values | named constants with unit tests: opacity 127, car height 1.5 m, building height 2.5 m, root height 0.8 m | `CLAUDE.md`, spec §6 |
| Determinism | outlines are computed from the committed picture, with integer pixel rules only | ADR-0002 |

## 9. Architecture decisions

| # | Title | Status | Section |
|---|---|---|---|
| 0001 | Keep the object list hand-written in the game content | Accepted | §4 |
| 0002 | Store outlines as pixel runs generated from the shipped pictures | Accepted | §4 |
| 0003 | Derive hard and light solid parts at load from the outline and the car height | Accepted | §4 |

ADR files live under `docs/features/object/adr/`.

## 10. Quality requirements

**QG-1. Repeatability**
- **When:** the same pictures are prepared twice.
- **Then:** 0 differing pixels between 2 preparations of the same picture, on 2 machines.
- **How verify:** a test recomputes every outline from the committed pictures and compares it with `outlines.json`; it runs on the developer's machine and in CI, which are the 2 machines.

**QG-2. Purity of the solid part**
- **When:** hard and light parts are derived for all 34 objects of the list.
- **Then:** 0 solid pixels with opacity of 127 or less, and 0 above the solid height for standing objects (the car height, 1.5 m by default; at least 2.5 m for buildings).
- **How verify:** a test over all 34 objects against the alpha of the shipped pictures.

**QG-3. Testable default values**
- **When:** a default value is read or tuned.
- **Then:** the opacity limit (127 of 255), the car's solid height (1.5 m), the least solid height of a building (2.5 m) and the root height of a tree (0.8 m) are named values.
- **How verify:** a unit test for each.

## 11. Risks and technical debt

| Risk / debt | Severity | Mitigation | Owner |
|---|---|---|---|
| The trunk rule can follow a hanging branch on a new tree picture | Medium | a test on the four trees; look at the split of every new tree before it ships | Art author |
| Art changed without an art run leaves stale outlines | Low | the recompute test and the pixel-size comparison fail CI | Tech Lead |
| The picture decoder may not install in CI, which skips install scripts | Low | prove it in the first task; this is not verified yet | Tech Lead |
| The art step needs Node 22.18 while `package.json` allows 22.12 | Low | the art step is run only by the developer, on Node 26; state the need in `CLAUDE.md` | Tech Lead |
| `docs/game-design.md` §1 and `docs/scene-rules.md` do not mention light parts, or bushes on the road | Low | update with `collision`, `off-road` and `hazards` | Product owner |
| `off-road` must specify plants and buildings; plants may rarely be on the road, while the glossary calls only potholes and humps hazards | Low | those specifications decide the wording | Product owner |
| `outlines.json` is generated by the art step but sits in `src/content/objects/`, an exception to «art outputs go to `public/assets/`» | Low | it is data read with the list; record the exception in `CLAUDE.md` and `docs/architecture-map.md` during implementation | Tech Lead |
| `docs/architecture-map.md` still keys sprites by the sprite manifest, whose `sprites` array is removed | Low | update the ID rule and the manifest description during implementation | Tech Lead |
| Open architectural decision: do the light branches and roots and the 2.5 m building zone feel fair | Open question | Resolve at the first playtest of `collision`; default is spec AC-04 | Product owner |
| Open architectural decision: final solidity, damage ratings and route-version marks | Open question | Resolve before the specifications of `hazards` and `off-road` are approved; provisional values until then | Product owner |
| Open architectural decision: size target of the shipped outlines | Open question | Resolve before `ship`; 320 KB, 78 KB gzipped measured | Tech Lead |

**Accepted debt (acceptable in v1, plan to fix later):**
- All solidity, rating and route-version values are provisional and are reworked by the later features.
- The car height is one default; a choice of car is a later feature.

## 12. Glossary

Terms are defined in [`CONTEXT.md`](../../../CONTEXT.md): Art author, Player, Object, Object kind, Object list, Group, Image rectangle, Outline, Solid part, Hard part, Light part, Solid object, Damage rating.

| Term | Meaning |
|---|---|
| Pixel runs | for each pixel row of a picture, the start and end of every opaque stretch |
| Ground point | the point of a picture that stands on the ground, its bottom centre |
