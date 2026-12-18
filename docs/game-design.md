# Game design notes — Travel the Ukraine

> A living record of game-design decisions made **before** their features are specified, so `specify` can reuse them. Each entry is **decided** (owner-confirmed), **open** (not yet answered) or a **proposal** (suggested, not confirmed). An entry marked **arch** affects architecture: `docs/architecture-map.md` / `docs/adr/` are updated with it. Scope and order live in `docs/roadmap.md`; this file holds the *what*, not the *when*.

## 1. Objects: behaviour and effect on the player

**Road-surface damage**
- **Decided:** two kinds of road damage exist, **potholes** and **humps**. Humps are road deformation (heaved, wavy, broken asphalt), *not* speed bumps. On the worst Ukrainian roads humps come in large numbers (owner, 2026-12-18).
- **Proposal (arch):** road condition varies along a route. A stretch can be smooth, worn, or "destroyed" (dense humps and potholes), set in the route file rather than placed only one object at a time.
- **Decided — damage model** (owner, 2026-12-18):
  - The car has a **condition in percent** (health), not whole lives. Small hits add up.
  - Damage depends on **the hazard's type, its own size/severity, and the car's speed**.
  - Every hazard has its **own native damage level**. Small potholes and small humps do about **1%**.
  - **Big** potholes and **big** humps can **destroy the car** (100%) at high speed.
  - **Some hazards are impossible to pass without damage**, even slowly.
  - **The main difference between the types:** at **very high speed** the car **flies over small potholes** (little or no damage), while a **hump at high speed hurts a lot**. So pothole damage rises with speed and then drops for small holes at very high speed, and hump damage keeps rising with speed.
- **Arch (fits ADR-0003, no ADR change):** `core` holds a damage function `(hazard type, size, speed) → damage %`. Route data gives each hazard (or each hazard stretch) a type and size. The exact curves are tuning values, tested in `core` unit tests.

**Vehicles**
- **Decided — traffic** (owner, 2026-12-18): vehicles behave **close to real road traffic**:
  - they drive in **both directions** (with you and oncoming);
  - they **swerve around potholes** themselves;
  - they **sometimes stop at the roadside**;
  - they **sometimes stop unexpectedly before a big hump**.
- **Decided — collision:** a collision **damages the car's condition**. Damage depends on two factors: **the combined speed of the two cars** and **how deep the collision is** (glancing vs head-on overlap).
  - **Decided:** "combined speed" means the **closing speed**: the **sum** of the speeds for oncoming traffic, the **difference** for vehicles going the same way, so a rear tap is mild (owner, 2026-12-18).
- **Decided — police:** an ordinary traffic participant for now. Special behaviour may come later.
- **Arch (fits ADR-0003, no ADR change):**
  - `core` gets a small traffic simulation: lanes per direction, each vehicle following its lane, looking ahead along the route to swerve around potholes or stop before big humps, and occasional roadside stops.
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
1. **Fronts of vehicles**, for oncoming traffic: at least some of the 9 vehicles need a front view.
2. **Player car interior**: dashboard, steering wheel, bonnet edge for the driver's view, with room for the car radio (§6) and for damage effects (§7).
3. **Backgrounds and road**: more horizon layers (forest, steppe, village, town) and a painted road texture (asphalt, patches, cracks, markings).
4. **Signs and roadside life**: village/town name signs, kilometre posts, bus stop, fences, poles. Exact list open. Signs are breakable (§1).

**Open:** which vehicles get front views first; exact sign and roadside list; whether the road texture is painted or procedurally drawn in a naive palette (a technical question for the art step).

## 3. User controls

**Decided** (owner, 2026-12-18, after research):
- **Desktop:** WASD **and** arrow keys. W/↑ = gas, S/↓ = brake, A/← and D/→ = steer.
- **Phone:** **landscape**. The **left thumb steers** with left/right touch zones. The **right thumb** has a **big gas pedal** and a **smaller brake**.
- **Painted steering wheel** in the car interior **turns with the steering input**. It's visual feedback, not a control.
- Speed is under **full manual control** (gas and brake, no auto-accelerate), because the damage model makes speed the main decision (§1).
- **Later option, not in the first version:** tilt steering. On iOS Safari ≥ 14.5 it needs `DeviceOrientationEvent.requestPermission()` called inside a user gesture (https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent/requestPermission_static, https://caniuse.com/mdn-api_deviceorientationevent_requestpermission_static), so it would come with a fallback.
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

**Proposal — screens and sketches** (first draft, 2026-12-18, not yet reviewed by the owner): https://claude.ai/artifact/ER3v7GLL9q8iAxLUxYULeo (private to the owner)
- **Race** (phone, landscape 844×390): scene in the top ~two thirds; painted dashboard at the bottom with speedometer, condition gauge with time/best, and the steering wheel. Route progress strip A→B at the top; car radio slot top right (§6). Touch: left-thumb steer zones bottom-left, right-thumb gas (tall) and brake bottom-right.
- **Start menu**: title, Start (route A → B), best time, Sound (§5), How to drive.
- **Result — finish**: time, new-best marker, car condition left, Drive again / Menu.
- **Result — wrecked**: distance reached, worst hit (e.g. "big hump at 96 km/h"), Try again / Menu.
- **Decided — two UI languages: Ukrainian and English** (owner, 2026-12-18). **Arch (fits ADR-0003):** all player-facing text lives in per-language string tables in `src/content/` (e.g. `i18n/uk.json`, `i18n/en.json`), never hard-coded in scenes. Route and place names need both spellings in route data. **Open:** default language (browser language?), and a switch in the menu.
- **Owner feedback on the first sketches:** the elements are right, but they "look really bad" and need much more work. The sketches are not a visual direction. Everything is wrong: scene/perspective, the UI isn't naive, the dashboard doesn't read as a car, and the layout/composition (owner, 2026-12-18). **Visual design is paused**, to be resumed later in free dialogue rather than a structured interview.
- **Open:** pause screen; whether the progress strip should also live on the dashboard (strict "everything on the dashboard"), not as a top strip.

## 5. Sound design

_Not discussed yet. Currently out of scope in `docs/roadmap.md`. The owner put it on the agenda on 2026-12-18._

## 6. Car radio (magnitola) and music

_Not discussed yet._

## 7. Feeling the damage

_Not discussed yet._
