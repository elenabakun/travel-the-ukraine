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
- **Arch (fits ADR-0003):** roadside objects carry a collision footprint in route/sprite data. Purely decorative ones (grass, stubble, sunflower fields?) can be marked non-solid. **Open:** which art pieces are solid.

## 2. Background and object art still missing

_Not discussed yet._

## 3. User controls

_Not discussed yet._

## 4. Control design and screen sketches

_Not discussed yet._

## 5. Sound design

_Not discussed yet. Currently out of scope in `docs/roadmap.md`. The owner put it on the agenda on 2026-12-18._

## 6. Car radio (magnitola) and music

_Not discussed yet._

## 7. Feeling the damage

_Not discussed yet._
