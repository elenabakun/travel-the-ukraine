---
status: Living
updated_at: "2026-12-29"
---

# Domain Context — travel (Travel the Ukraine)

## Glossary

- Art author — the person who paints the pictures of the objects and prepares them for the game, and who gives each object its size, solidity and damage rating in the object list. NOT the route author, who only places objects in a route.
- Backdrop — the scene without any single object: the road and its shoulder, the ground beside the road by landscape zone, the sky and the hills, drawn from the route skeleton and the surface file. NOT the objects drawn over it, and not the road of the route skeleton alone.
- Bend — how a stretch turns: left, right or none (a straight), with a sharpness (the radius of the curve in metres) when it turns. NOT curvature, which is the car's own turning at one moment.
- Climb or drop — how a stretch changes in height: up, down or none (flat), by a height change in metres over the stretch. NOT a bump or hump in the road surface.
- Control panel — the whole driving screen seen from the driver's seat: the dark space outside the windscreen, the dashboard with its indicators, the on-board computer in its place on the dashboard, the steering wheel, and the key hint or the touch controls. NOT the on-board computer alone, which is only the centre screen of it.
- Controls — the player's input at one moment as one value: steering from −1 (full left) to +1 (full right), gas from 0 to 1 and brake from 0 to 1, the same for keyboard and touch. NOT a device, a key or a pedal picture; those only produce the value.
- Curvature — how sharply the car turns at one moment, a signed number from −1 (hardest turn left) to +1 (hardest turn right), worked out from the wheel and the speed. NOT the bend of the road, which the route describes.
- Damage level — the state of the road surface of a stretch, good, average or terrible, which decides the repair patches, edge breaks, markings, holes and humps there. NOT car condition, which is the car's health in percent.
- Damage rating — a number from 0 to 100 stored for every object: how much harm the object can do to the car at worst, where 0 is harmless and 100 can destroy the car. NOT the damage of a hit, which also depends on the speed and the overlap share; and NOT a damage level, which is the state of a road stretch.
- Damage-level zone — a distance range of the route with one damage level, good, average or terrible. NOT a landscape zone, which sets what stands beside the road.
- Distance along the route — a place on the route measured in metres along the road from its start. NOT a straight-line distance on the route map, and not the offset sideways from the road centre, which only a place of an object adds.
- Easing — how a stretch's bend and height join the next stretch smoothly, so the drawn road has no kink at a stretch border while it still ends each stretch at the height the route says. NOT a change of the route's values; the route file keeps each stretch's own numbers.
- Engine — the car's engine sound state: silent (a run has begun, or braking has stopped the car) or running (started by the first gas press). NOT the engine's condition; a silent engine is not a broken one. Rules: `docs/engine-and-braking.md` §3.
- Dynamic object — an object whose place changes while the run goes on, for now the vehicles on the road. NOT an object that only moves in the picture; a dynamic object really changes its place along the route.
- Far colour — the plain average colour that a texture or a ground block shows instead of its tile beyond the texture distance (260 m by default). NOT haze, which tints everything by distance.
- Full brake — the brake held for 0.5 s or longer at 30 km/h or more: the braking grows and the car is at a full stop exactly 1 s later, when the `brake-scrub` sound ends. NOT a short press, which only drops the speed. Rules: `docs/engine-and-braking.md` §2.
- Ground block — a piece of the ground beside the road on one side, with a distance range and a crop or ground kind that decides its ground texture and far colour; the blocks of a field zone make its patchwork. NOT a landscape zone, which sets only the kind, and NOT an object; plants and trees stand on a block.
- Ground line — for a distance along the route, the highest line on the screen that the nearer ground already covers; anything farther and lower than it is hidden behind a crest. NOT the horizon.
- Group — a set of object kinds of one sort, such as trees or buildings (the group field of the object list). NOT an object kind, which is a single entry with its own picture.
- Hard part — the part of a solid part that is hit at full strength: the whole solid part, except for a tree, where it is the trunk. NOT a solid object, which is about stopping the car.
- Hazard — a pothole or a hump lying in the road, with a type and a position. NOT a roadside object; hazards sit in the road and roadside objects stand beside it.
- Hit — the moment the solid part of an object and the solid part of the car overlap; it carries the object, the overlap share and the car's speed. NOT a near miss, where only the image rectangles overlap.
- Image rectangle — the full rectangular area of an object's picture in pixels, transparent corners included, used to place and size the picture and for a quick first check. NOT the outline; a hit is never decided by the rectangle alone.
- Landscape zone — a part of the route, on the left or the right side of the road, with one landscape kind (field, forest, village, avenue of trees or roadside rows) over a distance range. The village zones are the settlements. NOT a damage-level zone, which sets the state of the road surface, and NOT a single object; a landscape zone stands for many.
- Light part — the part of a solid part that hits more weakly than the hard part: the branches and roots of a tree. NOT a transparent area, which is never hit; how much weaker it is belongs to `collision`.
- Object — anything in the game world that has its own picture: a hole or hump in the road, a roadside object, a vehicle. NOT a road-surface mark (patch, broken edge, marking) or a ground texture, which have no picture of their own.
- Object kind — one entry of the object list, with one picture, such as `house2`. NOT a group, which gathers several object kinds.
- Object list — the one list of every object kind the game knows, each with its names in both languages, group, picture, size in metres, ground point, lying-flat mark, static or dynamic, solidity, damage rating, for a hazard its least damage, size class and flyable mark, outline and whether the route version covers it. NOT the route detail, which lists the objects of one route.
- On-board computer — the centre screen of the car's dashboard, which shows the navigator while the car drives and grows into the window for every menu. NOT a separate menu scene; the game has none.
- Outline — the real shape of an object, made from the opaque pixels of its picture. NOT the image rectangle.
- Overlap share — how far the solid part of an object and the solid part of the car overlap in a hit, from a graze to a full overlap. NOT the speed difference.
- Pause window — the start screen in its pause mode: the same content with the main button «ПОЇХАЛИ ДАЛІ!» and a smaller «Почати знову». NOT a separate screen with its own content.
- Place — where an object is: its distance along the route and its offset sideways from the road centre; the scene is drawn from it, and the route map shows no single objects. NOT a position on the screen, which the scene works out from the place.
- Player — the person who plays the game on a desktop or a phone in landscape. NOT the car or its driver in the picture; the player controls the car from the driver's seat.
- Route author — the person who writes and checks a route's files. NOT the player; the author never plays through the route's checks.
- Route card — the part of the start screen that shows the route map, its length, the best time and the overall road quality word. NOT the navigator, which is shown during a run.
- Route detail — the complete list of every object of a route with its exact position, produced from the route skeleton and used for drawing, so the route looks the same on every load. NOT the route skeleton, which is the short hand-written description.
- Route map — the top-down drawing of a route made from its road stretches, villages and zones, showing left and right bends only. NOT the pseudo-3D view through the windscreen, and it shows no climbs.
- Route skeleton — the hand-written file that describes a route's shape: identity, lane count, names, road stretches, damage-level zones, landscape zones and settlements, all as distances along the route. It holds no single object. NOT the route detail, which lists every object of a route.
- Route version — a fingerprint of everything in a route that changes how the road drives, used to tell whether a saved best run still belongs to the route. NOT a number the author raises by hand.
- Route — one drive from place A to place B, described by the route skeleton (its shape, the route schema) and, from a later step, by the route detail of its objects, with names in both languages, length and road. NOT a real road's map data; the route is painted and invented.
- Run — one drive from the start (A) to the finish (B) or to a wrecked car. NOT a session; one session may hold many runs.
- Scene — the view through the windscreen at one moment, seen with the car's eyes. NOT the route map, which is the top-down drawing.
- Settlement — the start, the finish or a village between them: a name in both languages and a distance range, which is also its village landscape zone on both sides of the road. NOT a single house or an object; a settlement is a part of the route.
- Solid object — an object that stops the car on contact, such as a building, a tree or a bush. NOT an object that only has an effect (a sound, damage or a slowdown) and lets the car pass.
- Solid part — the part of an object's outline that can be hit: the part within the car's height above the ground (at least 2.5 m for a building), or the whole outline for an object lying flat in the road; it is split into a hard part and a light part. NOT the whole picture; a tree's crown above the car's height is not solid.
- Start screen — the content of the window shown at game load, after «Почати знову», and (in its pause mode) as the pause window. NOT a window that can be opened by the pause key: the pause key does nothing while it is open in its start mode.
- Surface file — the hand-written file beside a route skeleton, with the same name, that tells how the road surface and the ground of that route are drawn: a seed, the density of patches, edge breaks and markings by damage level, marks written by hand, and the ground blocks. It holds no object and does not change how the road drives. NOT the route skeleton, which describes the road's shape.
- Static object — an object whose place is fixed in the route and never changes during a run. NOT an object that cannot be hit or knocked down; a static object can still change its state.
- Speed — how fast the car goes at one moment, in kilometres per hour from 0 to 160, worked out from gas and brake over time. NOT the closing speed of a collision, which compares two vehicles.
- Stretch — a piece of road with its own length, bend and climb or drop. Curved or hilly stretches are 80 to 180 m long by default; a straight may be longer, but a run of consecutive straight-and-flat stretches is limited in total length (200 m by default). NOT a zone, which is a distance range with one damage level or one landscape kind.
- Texture — the look of a flat surface, such as asphalt, sand or grass, made from a seamless tile with no place of its own and no height. NOT an object; the car never hits a texture.
- Window — the on-board computer in the expanded state; while it is open the game is paused. NOT the browser window.
- Least damage — a number from 0 to the damage rating, stored for a hazard: the harm it does to the car even when passed at a crawl, where 0 means a slow driver passes unharmed. NOT the damage rating, which is the worst the hazard can do.
- Flyable hazard — a small pothole that the car can fly over at very high speed with little or no damage; a hump is never flyable. NOT a passable object such as grass, which does no harm at any speed.
- Size class — whether a hazard kind is small or big, a fact of the kind that a scale does not change. NOT the width in metres of the picture or of a placed hazard.
- Scale — how many times larger or smaller than its painted size a hazard is placed in a route, from 0.5 to 1.5, where 1 is the painted size; its damage rating and least damage grow in proportion and never exceed 100. NOT the drawing size, which shrinks with distance.
