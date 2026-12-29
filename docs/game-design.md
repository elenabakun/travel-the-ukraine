# Game design notes — Travel the Ukraine

> A living record of game-design decisions made **before** their features are specified, so `specify` can reuse them. Each entry is **decided** (owner-confirmed), **open** (not yet answered) or a **proposal** (suggested, not confirmed). An entry marked **arch** affects architecture: `docs/architecture-map.md` / `docs/adr/` are updated with it. Scope lives in `docs/features.md`; this file holds the *what*, not the *when*.

> Rules for scene views (what is common in Ukraine, densities, distances) are in [`scene-rules.md`](scene-rules.md).

## 1. Objects: behaviour and effect on the player

**Road-surface damage**
- **Decided:** two kinds of road damage exist, **potholes** and **humps**. Humps are road deformation (heaved, wavy, broken asphalt), *not* speed bumps. On the worst Ukrainian roads humps come in large numbers (owner, 2026-12-18).
- **Decided (arch, owner 2026-12-18):** road condition varies along a route; three damage levels, good / average / terrible, values in `scene-rules.md` Part 2. Original proposal: road condition varies along a route. A stretch can be smooth, worn, or "destroyed" (dense humps and potholes), set in the route file rather than placed only one object at a time.
- **Decided — damage model** (owner, 2026-12-18):
  - The car has a **condition in percent** (health), not whole lives. Small hits add up.
  - Damage depends on **the hazard's type, its own size/severity, and the car's speed**.
  - Every hazard has its **own native damage level**. Small potholes and small humps do little, about **1–5%**.
  - **Big** potholes and **big** humps do heavy damage (50–100%); **the worst of them** can **destroy the car** (100%) at high speed. Values per picture: [`features/hazards/spec.md`](features/hazards/spec.md) §5.
  - **Some hazards are impossible to pass without damage**, even slowly.
  - **The main difference between the types:** at **very high speed** the car **flies over small potholes** (little or no damage), while a **hump at high speed hurts a lot**. So pothole damage rises with speed and then drops for small holes at very high speed, and hump damage keeps rising with speed.
- **Arch (fits ADR-0003, no ADR change):** `core` holds a damage function `(hazard type, size, speed) → damage %`. Route data gives each hazard (or each hazard stretch) a type and size. The exact curves are tuning values, tested in `core` unit tests.

**Vehicles**
- **Decided — traffic** (owner, 2026-12-18): vehicles behave **close to real road traffic**:
  - **Scope correction (owner, 2026-12-18): this round implements only vehicles going the same direction as the player.** They may be **faster** (they overtake the player) or **slower** (the player overtakes them). All other traffic rules below stay as they are. **Oncoming vehicles are drawn and implemented later**, in a later step;
  - ~~they drive in both directions (with you and oncoming)~~ — oncoming traffic is postponed, see above;
  - they **swerve around potholes** themselves;
  - they **sometimes stop at the roadside**;
  - they **sometimes stop unexpectedly before a big hump**.
- **Decided — collision:** a collision **damages the car's condition**. Damage depends on two factors: **the combined speed of the two cars** and **how deep the collision is** (glancing vs head-on overlap).
  - **Decided:** "combined speed" means the **closing speed**: the **sum** of the speeds for oncoming traffic, the **difference** for vehicles going the same way, so a rear tap is mild (owner, 2026-12-18). This round has only same-direction traffic, so only the **difference** applies now; the sum applies when oncoming traffic is added.
- **Decided — police:** an ordinary traffic participant for now. Special behaviour may come later.
- **Arch (fits ADR-0003, no ADR change):**
  - `core` gets a small traffic simulation (this round: same-direction lanes only, with vehicles faster and slower than the player): lanes per direction, each vehicle following its lane, looking ahead along the route to swerve around potholes or stop before big humps, and occasional roadside stops.
  - The route data must carry the **lane layout** (lanes per direction). The old prototype had `lanes: 2`.
  - **Proposal:** traffic randomness uses a **seeded** random generator, so `core` tests and replays are deterministic.

**Off-road and roadside objects**
- **Decided** (owner, 2026-12-18): leaving the road (shoulder, grass, field) **slows the car sharply**. Roadside objects (trees, houses, the church…) are **hard obstacles**, and hitting one **damages the car** like a collision. Going onto the shoulder is a risky but legal way around a destroyed stretch.
- **Decided — what each kind of object does on contact** (owner, 2026-12-18):

  | Class | Objects | On contact |
  |---|---|---|
  | passable | grass, stubble, cereal | nothing, drive through (off-road slowdown still applies) |
  | sticky | sunflowers | no damage, but the car **gets stuck** |
  | soft | bushes | **a little damage** |
  | breakable | road signs | the **sign is knocked down/damaged**, the car takes **a little damage and stops** |
  | hard | trees, houses, the church | **a lot of damage, depending on speed and collision area**, the same rule as vehicle collisions |

- **Arch (fits ADR-0003):** the sprite manifest gives each object a **collision class** (above) and a footprint. `core` keeps per-object state for breakable ones (a knocked-down sign stays down). Hard-object and vehicle collisions share one damage function: speed × overlap.

## 2. Background and object art still missing

**Existing art** (old repo, now `travel-the-ukraine-legacy`, `assets/images/`): sky, hills; 6 potholes and 4 humps; 9 vehicles **all seen from behind** (6 cars, bus, police, truck); roadside: 4 trees, 2 bushes, 3 houses, church, sunflowers, 2 grass, stubble, cereal.

**Decided — to-paint list** (owner, 2026-12-18; the owner paints, naive style):
1. **Fronts of vehicles**, for oncoming traffic: at least some of the 9 vehicles need a front view. **Not needed this round**: oncoming traffic is postponed (owner, 2026-12-18).
2. **Player car interior**: dashboard, steering wheel, bonnet edge for the driver's view, with room for the car radio (§6) and for damage effects (§7).
3. **Backgrounds and road**: more horizon layers (forest, steppe, village, town) and a painted road texture (asphalt, patches, cracks, markings).
4. **Signs and roadside life**: village/town name signs, kilometre posts, bus stop, fences, poles. Exact list open. Signs are breakable (§1).

**Open:** which vehicles get front views first; exact sign and roadside list; road texture: **decided 2026-12-18**, generated brush-dab textures in the palette sampled from the owner's paintings (`texture-guide.md`); painted tiles may replace them later.

## 3. User controls

**Decided** (owner, 2026-12-18, after research):
- **Desktop:** WASD **and** arrow keys. W/↑ = gas, S/↓ = brake, A/← and D/→ = steer.
- **Phone:** **landscape**. The **left thumb steers** with left/right touch zones. The **right thumb** has a **big gas pedal** and a **smaller brake**.
- **Painted steering wheel** in the car interior **turns with the steering input**. It's visual feedback, not a control.
- Speed is under **full manual control** (gas and brake, no auto-accelerate), because the damage model makes speed the main decision (§1).
- **Later option, not in the first version:** tilt steering. On iOS Safari ≥ 14.5 it needs `DeviceOrientationEvent.requestPermission()` called inside a user gesture (https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static, https://caniuse.com/mdn-api_deviceorientationevent_requestpermission_static), so it would come with a fallback.
- **Decided (owner, 2026-12-20, after the first play):** acceleration takes 5 s to 100 km/h (the first value, 12 s, was far too slow); a short brake press only drops the speed, holding the brake grows the braking and stops the car completely when the braking sound ends; the engine does not start when the start window closes: the car is silent until the first gas press, and when braking stops the car the engine falls silent and starts again at the next gas press; the wheel turns faster the longer the steering key is held and locks at 0.75 turns (270°) after a 1 s hold at a standstill, and returns to the centre in 0.5 s (the values are a hypothesis to tune in play: engine-and-braking.md W1 to W6); the pause screen is the start screen with «ПОЇХАЛИ ДАЛІ!» and a smaller «Почати знову» (back to the start screen). The rules: [`engine-and-braking.md`](engine-and-braking.md); the pause window: [`onboard-computer.md`](onboard-computer.md) §4.
- **Arch (fits ADR-0003):** every input device maps to the same `Controls` value (steer −1…1, gas 0…1, brake 0…1) in `src/game/input/`. Adding tilt later is one more adapter.

**Evidence** (inspected 2026-12-18):
- Traffic Racer (closest genre) offers tilt or touch steering plus on-screen gas/brake: https://apps.apple.com/app/id547101139
- Real Racing 3 offers seven schemes incl. tilt, virtual wheel and buttons, with assists: https://wikipedia.com/wiki/Real_Racing_3
- A small study: tilt gave fewer collisions and faster laps, but 55% preferred touch for perceived precision (small sample, treat as weak): https://www.researchgate.net/publication/328127724_Tilt_or_Touch_An_Evaluation_of_Steering_Control_of_Racing_Game_on_Tablet_or_Smartphone

## 4. Control design and screen sketches

**Decided — indicators while driving** (owner, 2026-12-18):
- **Speed** (it decides damage, §1)
- **Car condition %**
- **Route progress** (how far to the finish)
- **Time and best result** for the route

**Decided — indicator style: on the dashboard, in the game world.** A painted speedometer and gauges on the player car's dashboard. Damage is shown on the car itself (details in §7). No generic overlay.
- **Consequence for art (§2):** the dashboard needs painted gauges (speedometer, a condition gauge, a progress gauge, a clock/timer). They must stay **readable on a phone**, which is a risk to check early on a real device.
- **Arch:** "best result" must survive between visits. The architecture map said "no datastore", so this adds **browser `localStorage`** holding the best time per route id. `core` stays storage-free; the shell reads and writes it.

**Superseded first draft — screens and sketches** (2026-12-18; the driving screen is replaced by the approved interior below; the menu and result ideas are still useful): https://claude.ai/artifact/ER3v7GLL9q8iAxLUxYULeo (private to the owner)
- **Race** (phone, landscape 844×390): scene in the top ~two thirds; painted dashboard at the bottom with speedometer, condition gauge with time/best, and the steering wheel. Route progress strip A→B at the top; car radio slot top right (§6). Touch: left-thumb steer zones bottom-left, right-thumb gas (tall) and brake bottom-right.
- **Start menu**: title, Start (route A → B), best time, Sound (§5), How to drive.
- **Result — finish**: time, new-best marker, car condition left, Drive again / Menu.
- **Result — wrecked**: distance reached, worst hit (e.g. "big hump at 96 km/h"), Try again / Menu.
- **Decided — two UI languages: Ukrainian and English** (owner, 2026-12-18). **Arch (fits ADR-0003):** all player-facing text lives in per-language string tables in `src/content/` (e.g. `i18n/uk.json`, `i18n/en.json`), never hard-coded in scenes. Route and place names need both spellings in route data. **Open:** default language (browser language?), and a switch in the menu.
- **Owner feedback on the first sketches:** the elements are right, but they "look really bad" and need much more work. The sketches are not a visual direction. Everything is wrong: scene/perspective, the UI isn't naive, the dashboard doesn't read as a car, and the layout/composition (owner, 2026-12-18). **Visual design is paused**, to be resumed later in free dialogue rather than a structured interview.
- **Approved — interior and dashboard sketch v2** (owner, 2026-12-18). **Specification: [`interior-ui.md`](interior-ui.md)**; it holds the exact layout, sprites and behaviour. Summary: artboards "Interior and dashboard — desktop / phone" on the scenes canvas (https://claude.ai/artifact/HmLifQpQZPR71F9eBR8yB4). The approved scenes are not changed; the background is the approved broken-road scene. Code: `prototypes/interior/`.
  - **Rule (owner):** the style is **naive, not retro**: a modern car painted in the naive gouache style and the official palette. No brass gauges, cassette radio, paper map or old digital fonts.
  - **Rule (owner):** only the **windscreen view and the dashboard**: no roof, pillars or rear-view mirror. A mirror would need a correct mirrored view behind the car, which is extra work.
  - **Instrument screen behind the wheel:** speed with a painted arc (green, yellow, red) and the exact number; car condition in % with an arc that turns yellow below 60% and red below 30%.
  - **Centre touch screen:** time and best result on top ("РЕКОРД" = best); below, the route map: А → Б, the villages, the driven part in yellow, a red dot at the current position.
  - **Steering wheel** turned by the steering input (§3); **windscreen crack** as the damage effect (§7).
  - **Desktop key hint** (owner, 2026-12-18): a dark sticker on the dashboard, left of the wheel, three rows: W or ↑ = gas, S or ↓ = brake, A D or ← → = steer, each with the same symbol as the phone pedals (green chevrons, STOP sign, a small wheel). Proposal: show it at the start and fade it after the first stretch; when to hide it is open.
  - **Phone** (landscape): two painted steering pads for the left thumb; a tall gas pedal and a wider brake for the right thumb, placed like in a real car (brake left, gas right). **Symbols, not words, on the pedals** (owner, 2026-12-18): gas = green circle with up chevrons; brake = the **STOP** road sign (red octagon, the word STOP, as on Ukrainian roads), not the "no entry" sign. No standard pedal symbol was found, so shape, position and familiar signs do the work; to check with players. Numbers are larger than on desktop; readability to check on a real phone.
- **Open:** pause screen; whether the progress strip should also live on the dashboard (strict "everything on the dashboard"), not as a top strip.

## 5. Sound design

- **Specification:** [`sound-design.md`](sound-design.md) (approved 2026-12-19). Files: `travel-art-prepared/sounds/final/` with `manifest.json` and `CREDITS.md`; built by `prototypes/sound/finalize.py`.
- **History:** the legacy repo had no sound files, so all sounds were chosen again (2026-12-18). Candidates were found on OpenGameArt and Kenney (CC0 only) or generated (`prototypes/sound/synth*.py`); the owner listened and picked on the private pages https://claude.ai/artifact/XCziKCYRKXAqnPQrsyHvLA and https://claude.ai/artifact/VbXdQQmqT2NTN8hDXQks55.
- **Owner decisions (2026-12-19):** loop0 is the healthy engine; damage adds one random layer at a time, gradually: other engine sound and noises from 95%, rattle around 30–40%, loud clatter at 10–20%; noises very dosed; no ambience except a dog after village collisions (1–2 barks per 5); no crack sound; healthy start faster than damaged starts; big crashes with crumpled metal and glass; long rustles for plants; braking: none for light, scrub for normal, quiet squeal only for extreme; horn not loud. The remaining open sound questions were judged not to affect development, so their defaults stand.
- No CC0 tyre skid was found (https://opengameart.org/content/car-tire-squeal-skid-loop is CC BY 3.0); the brake sounds are generated.

## 6. Car radio (magnitola) and music

_Not discussed yet._

## 7. Feeling the damage

- **Decided (owner, 2026-12-18):** the **condition gauge** on the dashboard is the damage indicator: the exact %.
- **Proposal, accepted as a direction by the owner** ("yeap it can be", 2026-12-18): a **windscreen crack** shows damage on the car itself, as a feeling, not a number:
  - the crack **grows as condition drops**, for example a chip at 80%, a crack at 60% and a spreading web at 30% (thresholds to tune);
  - a hard hit adds a crack at the moment of the hit, so the blow is felt.
- **Ideas, not discussed:** the view or wheel shaking on a hit, the speedometer needle trembling, the radio losing signal, smoke from under the bonnet at low condition.

## 8. Driver's-view scenes: findings to solve later

Scenes canvas (private to the owner): https://claude.ai/artifact/HmLifQpQZPR71F9eBR8yB4. The view is the driver's eyes, 1.25 m high, seat on the left of the right lane, 70° field of view, 16:9, no overlays. The prototype renderer is in `prototypes/scene-renderer/`. Notes written 2026-12-18 for the next session. Items marked **solved** are done in the prototype and approved; the rest is not decided yet.

**All six sketches approved by the owner on 2026-12-18; they are the acceptance bar for the game** ([`visual-acceptance.md`](visual-acceptance.md)). Rules: [`scene-rules.md`](scene-rules.md). Method and exact values: [`texture-guide.md`](texture-guide.md). Prepared sprites and textures: `travel-art-prepared/`, outside the public repo.

### 8.1 Landscape rules
Moved to [`scene-rules.md`](scene-rules.md), with the values from the approved scenes.

### 8.2 Problems collage can't fix (need repainting or engine work)
- **Flying humps — solved** (owner's choice, 2026-12-18): the empty area under the arch is filled with the asphalt texture and the hump is recoloured to the brown road style (`texture-guide.md` §5). Original note: the hump paintings (`hump1`–`hump4`) are thin arched strips seen from the side. Placed upright on the road, the road shows through under the arch, so the hump looks like it hangs in the air. Measured: the paintings have no empty margin, so the shape itself is the cause. Options:
  - (a) repaint humps as a solid mound seen from the driver's seat, low and wide across the lane;
  - (b) draw the hump as a shaded bulge in the road surface and use the painting only as texture.
  Gameplay needs humps readable from far away, because they cost the most damage at speed (§1).
- **Flying house** (and other objects on slopes and bends).
  - Every roadside object stands at the road's height at its point along the road. The land beside the road isn't modelled; it's one flat band per road segment.
  - Hypothesis, not checked: on crests, dips and curves an object can land where the visible ground belongs to another stretch of road, or it isn't hidden by the hill in front. Either way it seems to hang.
  - To investigate: clip objects by the hill line, as the tutorial's renderer does; or model simple side terrain.
- **House facades face the camera.** Billboard paintings always face the driver, but real houses face the road, side-on to the driver. Seen along a street they look like cut-outs, and before spacing was added they looked stacked. Options: paint houses in a three-quarter view, with left-side and right-side variants.
- **Oncoming vehicles** need front views; rear views are stand-ins today (§2). **Postponed:** oncoming traffic comes in a later step (owner, 2026-12-18); the sketches' oncoming cars show the later look only.
- **Road surface — solved:** textured asphalt, repair patches, broken edges and worn markings by damage level (`texture-guide.md` §2–§4).
- **Stubble painting** is a thin, sparse row of stalks. A solid field takes very many copies of it. A painted dense crop tile would be cheaper and look better.

### 8.3 For the real game later (engine and performance)
- **Object positions.** Each object must keep its exact distance along the road. Snapping objects to 2 m road segments turned dense fields into separate bands; fixed in the prototype.
- **Far landscape cost.** The patchwork uses tens of thousands of drawn copies per still image. Hypothesis: too heavy for 60 fps on a phone, which needs measuring (open question D3 in `docs/open-questions.md`).
  - Options: pre-render far landscape into ground or background panoramas, and keep individual paintings only near the road.
  - Make the ground colour follow each field block, not one colour per side.
- **Real-world sizes.** Each painting needs a size in metres (car about 1.8 m, house about 9–10 m, tree about 4.5–5.5 m, …). Today the size depends on the scan's pixel size. This belongs in the content sprite manifest.
- **Distance haze.** Pre-tinted copies at 5 haze levels cost little and look right. Live per-draw filters were far slower: about 180 s per scene, against 2.5 s for the first scene (preparing the copies included) and 0.2–0.5 s for each next one.
- **Background.** The same sky and hills painting appears in every scene. More background variants would help, e.g. per region or time of day.
- **Village details** offered but not asked for yet: fences, gardens, a shop, a bus stop.

### 8.4 Ground textures, road marks, sprite edits — approved 2026-12-18
Moved to [`texture-guide.md`](texture-guide.md) (method and exact values) and [`scene-rules.md`](scene-rules.md) Part 2 (rules).
