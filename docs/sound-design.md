# Sound — specification

**Status:** approved. **Scope:** every sound the game plays: when it plays, which file, how loud, and how sounds are mixed.

The game is seen from the driver's seat. The car drives a damaged road with holes and humps; hits lower the car's condition from 100% to 0% (`game-design.md` §1 and §7).

**Files:** `travel-art-prepared/sounds/final/<SET>/<id>.wav`, one folder per sound set; `manifest.json` lists every file with its set, loop flag, duration, source, author and licence; `CREDITS.md` lists the authors. The build step compresses them for the web like the other art.
**Interactive version** with every sound playable and an engine and drive simulator: `prototypes/sound/spec/` (needs the files in `spec/a/`).

**Terms.** A **set** is a named list of files (for example `HOLE_SMALL`). "Play from SET" means: pick a random file from the set, never the same file as the previous pick from that set. A **default** value is the number the game starts with; it may be tuned after play-testing without changing this specification. All volumes are relative gains (1.0 = file as is); every file is normalised to a peak of 0.9.

## 1. General

| # | Requirement |
|---|---|
| G1 | Every sound is CC0 or generated for this game. Authors of recordings are listed in `CREDITS.md`, which ships with the game. |
| G2 | There are no ambient sounds (birds, wind, crickets etc.). The only sound of the surroundings is the dog (§9). |
| G3 | Every one-shot sound plays with a random pitch change of ±5% and volume change of ±10% (default). |
| G4 | Hits, crashes and braking are clearly audible over the engine: while one starts, the engine bus drops to 60% and returns to 100% within 0.3 s (default). These sounds play at 1.4× the engine level (default). A limiter on the master output prevents clipping. |
| G5 | The windscreen crack has no sound of its own. |
| G6 | Sound sets and file lists are data (`content`), so a file can be added to or removed from a set without code changes. |

## 2. Engine

While the engine runs, it plays several loops at once on the engine bus: **base**, **damage layer**, **noise**, **rattle** and **clatter**.

| # | Requirement |
|---|---|
| E1 | Base: `engine-oga-loop0` (set `ENGINE_BASE`), gain 1.0, always on while the engine runs. |
| E2 | Pitch: playback rate = 0.75 + 1.25 × speed / 160 km/h (×0.75 standing, ×2.0 at 160 km/h), applied to base, damage layer, noise and clatter. The rattle keeps its pitch. (default) |
| E3 | Gas: engine bus volume 100% while gas is pressed, 45% when released, 0.15 s transition (default). The difference must be clearly audible. |

**Condition stages:**

| Condition | Stage | Damage layer set | Layer gain | Noise | Rattle | Clatter |
|---|---|---|---|---|---|---|
| 100–96% | healthy | — | — | — | — | — |
| 95–61% | light | `LIGHT` | 0.25–0.45 | yes | — | — |
| 60–36% | medium | `MEDIUM` | 0.35–0.60 | yes | — | — |
| 35–21% | strong | `STRONG` | 0.50–0.80 | yes | yes | — |
| 20–0% | critical | `STRONG` | 0.60–0.85 | yes | yes | yes |

- The 95% boundary is fixed. The rattle starts between 30% and 40% (default 35%); the clatter between 10% and 20% (default 20%). The 60% boundary and the gains are defaults.

| # | Requirement |
|---|---|
| E4 | **Damage layer:** at most one at a time. After every hit that lowers the condition, the layer is replaced by a random file from the set of the current stage, with a random gain within the stage's range. Layers never all play together. |
| E5 | **Noise** (set `NOISE`): starts when condition first drops to 95% or below. It is barely audible and intermittent: plays for 2–5 s at gain 0.05–0.12 (0.4 s fade-in), then pauses for 5–12 s; each time a new random file. (defaults) |
| E6 | **Rattle** (set `RATTLE`): one random file, chosen once when the condition first reaches the rattle boundary; plays to the end of the run at gain 0.45 (default). |
| E7 | **Clatter** (set `CLATTER`): one random file, chosen once at the clatter boundary; plays to the end of the run at gain 0.75 (default). |

**Sets:**

| Set | Files |
|---|---|
| `ENGINE_BASE` | `engine-oga-loop0` |
| `LIGHT` | `engine-oga-loop3` |
| `MEDIUM` | `engine-ziph-10`, `engine-ziph-13`, `engine-old`, `engine-small`, `engine-cartoon` |
| `STRONG` | `engine-oga-motor`, `engine-ziph-04` |
| `NOISE` | `noise-hiss` (exhaust hiss), `noise-tick` (dull valve tick), `noise-whine` (belt whine) |
| `RATTLE` | `rattle-light`, `rattle-heavy` |
| `CLATTER` | `clatter-knock` (engine knock), `clatter-bang` (loose parts banging) |

All are seamless loops.

## 3. Engine start

| # | Requirement |
|---|---|
| S1 | A run begins in silence. The start sound plays at the first gas press of the run, and again at the first gas press after braking has brought the car to a full stop (the engine is silent from that stop). The full rules of the engine states are in [`engine-and-braking.md`](engine-and-braking.md) §3. |
| S2 | By condition: 100–96% → `START_HEALTHY`; 95–36% → `start-01`; 35–0% → `start-02` (the 35% boundary follows the rattle boundary). |
| S3 | A healthy car starts fast and clean: the base engine sound is running no later than 1 s after the start sound begins (the `START_HEALTHY` files already blend into the base). A damaged car starts longer, with misfires; the base starts when the start sound ends. |

Sets: `START_HEALTHY` = `start-healthy-1`, `start-healthy-2`; `START_DAMAGED` = `start-01`, `start-02`.

## 4. Holes and humps

| # | Requirement |
|---|---|
| H1 | Small hole: play from `HOLE_SMALL`. |
| H2 | Big hole: play from `HOLE_BIG` ∪ `HEAVY`. |
| H3 | Hump: play from `HUMP` ∪ `HEAVY`. |
| H4 | Volume grows with speed: 0.6 at 20 km/h or less, 1.0 at 100 km/h or more, linear between (default). |
| H5 | Flying over a small hole at speed without a hit (condition defined by the damage model): play from `FLY`. |

| Set | Files |
|---|---|
| `HOLE_SMALL` | `hole-s-soft`, `hole-s-punch`, `hole-s-generic` |
| `HOLE_BIG` | `hole-b-soft`, `hole-b-punch`, `hole-b-plate` |
| `HUMP` | `hump-scrape`, `hump-metal`, `hump-plate` |
| `HEAVY` | `thump-deep`, `thump-body`, `thump-clunk`, `thump-hit-boost`, `thump-wood-boost` (heavy dull thuds) |
| `FLY` | `hole-fly`, `fly-double`, `fly-whoosh`, `fly-soft` |

## 5. Collisions and objects

| # | Requirement |
|---|---|
| C1 | Collision with a vehicle, house, tree or other solid object: play from `CRASH`. |
| C2 | Strong collision — one that lowers the condition by 30% or more, or destroys the car (default): play from `CRASH_BIG` (thud, crumpling metal and breaking glass). |
| C3 | Hitting a road sign: play from `SIGN`. |
| C4 | Driving into a bush, grass or crops (sunflowers, wheat, stubble): play from `RUSTLE` (long rustle, at least 1.5 s). While the car is in the plants, the roadside loop (§6) also plays (default). |

| Set | Files |
|---|---|
| `CRASH` | `crash-qubodup`, `crash-metal` |
| `CRASH_BIG` | `crash-big-1`, `crash-big-2`, `crash-big-3` |
| `SIGN` | `sign-metal-l`, `sign-tin` |
| `RUSTLE` | `rustle-bush`, `rustle-crop`, `rustle-crop-long`, `rustle-leaves-rec` |

## 6. Roadside

| # | Requirement |
|---|---|
| R1 | While at least one wheel is off the asphalt, the loop `gravel` plays at gain 0.7, fading in and out over 0.2 s (defaults). |

## 7. Braking

| Braking | Condition (defaults) | Sound |
|---|---|---|
| light | brake held less than 0.5 s, or speed below 30 km/h | none |
| normal | brake held 0.5 s or longer at 30 km/h or more | `brake-scrub`, once, gain 0.7. The braking grows from that moment and the car is at a full stop when the sound ends, 1 s later ([`engine-and-braking.md`](engine-and-braking.md) §2, B2–B4) |
| extreme | brake held 0.5 s or longer above 100 km/h | `brake-skid-loop`, gain 0.35 |

- The tyre squeal is used sparingly: only for extreme braking, at low volume. It fades in over 0.2 s, loops while the brake is held, and fades out over 0.2 s when the brake is released or speed drops below 40 km/h.

## 8. Other vehicles

| # | Requirement |
|---|---|
| T1 | When another vehicle passes the player (either one overtaking the other): `passby`. |
| T2 | Another vehicle sounds `horn` when it is faster and cannot overtake the player for more than 1.5 s, or when the player passes it closer than 0.5 m (defaults). |
| T3 | The horn is quieter than the engine and hits: gain 0.5 (default). |

## 9. Dog

| # | Requirement |
|---|---|
| D1 | A bark can follow only a **village collision**: a collision with a house, or with another object while a house stands within 30 m of the collision point (default). |
| D2 | In every run of 5 consecutive village collisions the dog barks exactly 1 or 2 times. Before each run of 5, the game picks at random how many (1 or 2) and after which collisions. |
| D3 | The bark starts 0.3–0.8 s after the hit (default). Play from `DOG`. |

`DOG` = `dog-mono`, `dog-pauliuw-1`, `dog-pauliuw-2`, `dog-pauliuw-3` (single barks, each at most 2.1 s).

## 10. Menu

| Action | Sound (defaults) |
|---|---|
| button press | `ui-click` (all menu sounds play at 30 % of the file level: `UI_SOUND_VOLUME`) |
| switching between items | `ui-select` |
| starting a run | `ui-confirm` |
| unavailable action | `ui-error` |

## 11. Architecture

- Sound is played by the Phaser shell (`src/game/`), never by `core` (ADR-0003). `core` emits events (hit with type and damage, collision, brake state, wheel off asphalt, vehicle passed, condition) and the shell maps them to sounds by these rules.
- The pure rules — stage by condition, set choice without repeats, the 5-collision dog bag, braking class, volume by speed — live in a framework-free module and are unit-tested.
- Two buses: engine (ducked by G4) and effects, both into a master limiter.
- Browsers start audio only after a user gesture, so the audio context is resumed on the first key press or touch.
