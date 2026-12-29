# Road scene — specification

**Status:** approved. **Scope:** what the world seen through the windscreen looks like: the road's shape, the surfaces, and the objects on and beside the road. The game is set on rural roads in Ukraine, and every rule below describes what is typical there.

**Reference images** (the acceptance bar): six scenes in `travel-art-prepared/reference-scenes/`, listed in [`visual-acceptance.md`](visual-acceptance.md) §1. **How textures and sprite edits are made, with exact values:** [`texture-guide.md`](texture-guide.md). **Colours:** [`palette/README.md`](palette/README.md). **Reference implementation:** `prototypes/scene-renderer/scene.html`.

**Two kinds of statement:**
- **Requirement** — must hold in the game.
- **Default value** — the number used in the reference images. The route generator starts from it; it may be tuned as long as the requirements and the visual acceptance checks still pass. Values are game-design choices, not measurements of real roads.

## The three parts of a scene

A scene is built from three kinds of thing. They follow different rules, are made differently and cost differently. **They are never mixed:** a texture is never used as an object, and an object is never used to paint a surface.

| | **Road shape** | **Textures** | **Objects** |
|---|---|---|---|
| **What it is** | the road's path and profile: bends, climbs and drops, width | the look of a flat surface: what the road and the ground are covered with | separate things standing or lying in the world, each at its own place |
| **Examples** | curves, hills, crests, number and width of lanes | asphalt, repair patches, road markings, sand and stones, soil, bare ground, grass | vehicles, potholes, humps, trees, bushes, crop plants, grass tufts, houses, church, road signs |
| **Own position?** | it *is* the frame everything else is placed on | no: it fills an area | yes: a distance along the road and an offset from the centre |
| **Height?** | the road rises and falls | none, completely flat | yes (except potholes, which lie in the road) |
| **Does the car hit it?** | the car follows it; curves push the car outwards | never; it only changes the look | yes: it can slow, stop, damage or trap the car (`game-design.md` §1) |
| **Made from** | route data: numbers, no pictures | small seamless tiles | paintings from the game art, each with a size in metres |
| **Cost** | negligible | must be negligible (measured within noise) | the expensive part: thousands of copies in dense fields and forests |

A **landscape zone** (field, forest, village) is a recipe: one ground texture plus a set of objects with their densities. A sunflower field, for example, is the grass texture plus sunflower plants planted tight.

---

## Part 1 — Road shape

- **Requirement:** the road always climbs and drops and has many curves. A long straight, flat road never appears.
- **Default values:** the road is a chain of stretches 80–180 m long. Each stretch bends (75% of the time in the direction opposite to the previous one) and climbs or drops:

  | Kind of road | Curve radius | Height change per stretch |
  |---|---|---|
  | ordinary | 125–250 m | 12–26 m |
  | forest / broken road | 90–170 m | 10–22 m |
  | village | 155–285 m | 6–15 m |
  | open steppe | 165–335 m | 18–32 m |

- **Requirement:** a bend can start right in front of the car, not only far ahead; otherwise the road reads as straight.
- **Default value:** two lanes, 3.5 m each.

**Camera:**
- **Requirement:** the view is from inside the car, through the driver's eyes. The car's interior and dashboard are specified in [`interior-ui.md`](interior-ui.md).
- **Default values:** eye height 1.25 m; seat 1.35 m right of the road centre (left side of the right lane); horizontal field of view 70°; horizon at mid-screen; 16:9 frame.

---

## Part 2 — Textures

**General:**
- **Requirement:** textures replace plain colours on every surface within 260 m. They have no position of their own, no height, and the car never hits them.
- **Requirement:** textures must not measurably affect frame time.
  - **Default values:** tiles of 256×256 px, each covering 4.1 × 4.1 m of ground (1.6 cm per pixel), the same for every texture. Beyond 260 m each texture's plain average colour is used.
- **Requirement:** textures tile without visible seams or visible repeats. A repeating crack pattern is a defect.
- **Requirement:** textures belong to the naive painted style of the game art. The prepared textures in `travel-art-prepared/textures/` meet this. A hand-painted tile may replace a prepared one if it has the same size and scale.

**Road surface:**
- **Requirement:** the road is worn asphalt, **light grey** (palette `asphalt` `#858584`), not dark.
- **Requirement:** **repair patches** (rectangles of newer asphalt) are frequent:
  - laid in different directions: along the road, across it, skewed;
  - in different tints: fresh dark tar, mid grey, faded grey, brownish;
  - with a shadow along one edge, so the patch reads as slightly raised or sunken;
  - patches may overlap.
- **Requirement:** **the edges of the asphalt are ragged** and crumble into the sand. A straight, crisp edge never appears.
- **Requirement:** **road markings are worn:** partly erased, partly bent sideways as if the asphalt had flowed, and absent on badly damaged stretches.
  - **Default values:** a dashed centre line (4 m dash, 8 m gap) where markings exist; edge lines only on good stretches.
- **Requirement:** a strip of **sand and stones** runs along both edges of the asphalt.
  - **Default value:** 1.3 m wide.

**Damage level** of a stretch decides the surface marks and the hazards on the road together:
- **Requirement:** the damage level changes along a route: a good stretch may be followed by a terrible one, then an average one.

  | Damage level | Look |
  |---|---|
  | **good** | many repair patches; few holes; no humps; markings mostly visible; edges fairly straight |
  | **average** | some repair patches, some holes, rare humps; markings worn; ragged edges |
  | **terrible** | holes and humps as frequent as trees in a forest; no markings; edges broken away |

- **Default values:**

  | | good | average | terrible |
  |---|---|---|---|
  | repair patch, every | 2.5–7 m | 4–10 m | 7–18 m |
  | hole, every | 25–50 m | 2.5–6 m | 0.8–2 m |
  | hump, every | none | 80–200 m | 4–10 m |
  | edge break, every (each side) | 8–18 m | 2.5–6 m | 1.2–3 m |
  | markings | mostly visible | worn, bent | none |

  Holes are spread across both lanes and start right at the beginning of each stretch.
- **Requirement:** holes are clearly visible, including close to the car.

**Colours:**
- **Requirement:** textures and objects share **one palette** ([`palette/README.md`](palette/README.md)). The colours and shadows of both textures and object paintings may be adjusted to fit it.

**Ground texture by zone:**

| Where | Ground texture |
|---|---|
| under straw (stubble) | bare ground with stalk ends (`strawSoil`) |
| under wheat | soil |
| under sunflowers | grass |
| land with no objects | bare ground or grass |
| around buildings | grass |
| forest floor | dark grass in shade (`forestGrass`) |

---

## Part 3 — Objects

**General:**
- **Requirement:** every object stands on the ground or lies in the road. An object never floats in the air.
- **Requirement:** trees have ordinary real-world size. Giant trees never appear.
- **Requirement:** where a texture gives the same look as many small objects, the texture is used and the objects are dropped, to keep the frame cost low; the visual density must not drop. The far fields are the first place to apply this (`game-design.md` §8.3).
- **Requirement:** every object keeps its exact position along the road. Objects are not snapped to road segments (snapping turns dense fields into stripes with ground between them).
- **Default values:** world width of each painting; height follows the painting's proportions.

  | Object | Width |
  |---|---|
  | car | 1.7–1.9 m |
  | minibus | 2.3 m |
  | truck | 2.5 m |
  | house | 8.5–9.5 m |
  | church | 7.5 m |
  | poplar | 2.3 m |
  | other trees | 4.6–5.6 m |
  | bushes | 2.6–4.8 m |
  | grass tuft | 1.5–2.2 m |
  | pothole | 0.9–1.7 m |
  | hump | 2.2–3.3 m |

  A route may place a pothole or a hump at a scale from 0.5 to 1.5 of its painted size ([`features/hazards/spec.md`](features/hazards/spec.md)); the widths above and the shared pixel density below are for scale 1.

- **Requirement:** objects close to the car do not look flat or blurred: their painted brushwork is visible. The prepared sprites in `travel-art-prepared/sprites/` meet this ([`texture-guide.md`](texture-guide.md) §5).
- **Requirement:** all road and object sprites are used at one shared density in pixels per metre, so their sizes are balanced with each other, and every sprite in the game is smaller than the original painting.
  - **Default value:** 126 px/m, set so that the largest object (the church, 16.25 m) fits 2048 px (`npm run art`).

### 3.1 On the road

- **Requirement:** potholes and humps look like part of the road:
  - they are drawn in the brown road style (earth browns, not pink);
  - a hump is a solid mound: the space under its painted arch is filled with the asphalt texture.
- **Requirement:** potholes and humps appear as often as the damage level says (Part 2).
- **Requirement:** there are always other vehicles on the road, close enough to read.
  - **Scope of the first release:** only vehicles going the same direction as the player. Some are faster and overtake the player; some are slower and the player overtakes them. Oncoming traffic is not part of the first release.
  - **Default values:** the nearest vehicle at 18–25 m, more at 35–130 m.
- **Requirement:** on broken roads vehicles weave to avoid holes.
  - **Default value:** a vehicle's position in its lane shifts by up to 1.3 m.

### 3.2 Beside the road

- **Requirement:** next to the road stand one or two rows of bushes and trees, and the field starts behind them.
  - **Default values:** bushes 4.8–6 m from the road centre, one every 2–5 m; trees 6.5–10 m from the centre, beside about half of the bushes; a row runs for 30–150 m.
- **Requirement:** in places the field reaches the road with no row in between.
  - **Default values:** such gaps are 20–100 m long and take 30–60% of the length.
- **Requirement:** bushes may grow right at the edge of the asphalt.
- **Requirement:** some stretches have an avenue of trees on both sides of the road, with gaps.
  - **Default values:** a tree about every 14 m, 6–7 m from the road centre.

### 3.3 Fields

- **Requirement:** open country is a patchwork of different crops, cut by strips of forest. An endless field of one crop never appears, neither near the road nor in the distance.
  - **Default values:** field blocks 90–230 m along the road and 15–40 m deep, each a different crop (stubble, wheat, sunflowers, young green field); behind about 70% of blocks a forest strip about 5 m wide runs along the road; between blocks a strip runs away from the road; the patchwork reaches 300 m from the road.
- **Requirement:** crops are planted tight and read as a solid field. Scattered single plants never appear.
  - **Default values (near the road):**

    | Crop | Painting width | One row every | Plants along a row |
    |---|---|---|---|
    | straw (stubble) | 3 m | 0.15 m | every 0.24 m (heavily overlapping) |
    | wheat | 2.3 m | 0.6 m | every 0.7 m |
    | sunflowers | 2.3 m | 1.1 m | every 1.0 m |
    | young green field | 2.2 m | 0.5 m | every 0.8 m |

    Beyond 150 m rows may be spaced further apart; they merge on screen.
- **Requirement:** now and then a lone tree stands in the middle of a field.
  - **Default values:** 25–75 m from the road, one every 160–260 m.
- **Requirement:** no rows of trees stand inside or behind a field, apart from the forest strips of the patchwork.

### 3.4 Forest

- **Requirement:** a forest is dense, with trees at every depth.
  - **Default values:** a tree every 0.35 m along the road, at a random distance of 7–50 m from the centre, on both sides.
- **Requirement:** grass covers the whole forest floor; there are no bare patches with lone tufts. The floor is the `forestGrass` texture, with only as many grass-tuft objects as the look needs (§3.6).
  - **Default values (reference images):** tufts every 0.7 m along and every 0.7–1.2 m across.
- **Requirement:** undergrowth (bushes) grows at the road edge.
  - **Default values:** a bush every 1.2 m, 4.4–6.2 m from the centre.

### 3.5 Village

- **Requirement:** many houses stand close to the road, including houses the car is just passing, cut off by the edge of the view. Houses never look stacked on top of each other.
  - **Default values:** a house every 22–32 m on each side, 10.5–13 m from the road centre; one house on each side 15 m ahead of the car, 9–11 m from the centre, half outside the view.
- **Default values** between houses: a tree about 14 m after each house, 9–12 m from the centre; a bush or grass tuft by the road at 4.8–6.7 m.
- **Default value:** one church per village, about 23 m from the road.

### 3.6 Grass tufts

- **Requirement:** grass-tuft objects are used on top of the grass texture only where they add something:
  - along the road edge and along the foot of house walls (as in the "Village street" and "Forest curve" reference images);
  - where they matter for driving: a tuft off the road slows the car (`game-design.md` §1).
- **Requirement:** open grass areas use the texture alone.
