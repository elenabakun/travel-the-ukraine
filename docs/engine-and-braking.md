# Engine, braking and steering — rules

The rules for how the car's speed changes with the gas and the brake, when the engine is silent, starting and running, and how the steering wheel turns and the curvature follows it. They bring together what the driving model (`src/core/drive.ts`, `src/core/brake-rules.ts`), the sound rules (`src/core/car-sound.ts`, [`sound-design.md`](sound-design.md) §3, §7) and the race scene (`src/game/scenes/Race.ts`, `src/game/audio/`) must do. Control-panel acceptance criteria: AC-05, AC-06, AC-06b, AC-07, AC-07b, AC-08, AC-14, AC-15, AC-16, AC-16b, AC-18b, AC-22 ([`features/control-panel/spec.md`](features/control-panel/spec.md) §5). The decisions behind the values are in [`game-design.md`](game-design.md) §3.

Speeds are in km/h, times in seconds. "Gas" is W or ↑ on a desktop and the gas pedal on a phone; "brake" is S or ↓ and the brake pedal ([`game-design.md`](game-design.md) §3). "The car accepts input" means the start screen and the pause window are closed and no window is moving ([`onboard-computer.md`](onboard-computer.md) §2).

## 1. Speed

| # | Requirement |
|---|---|
| D1 | A run begins with the speed 0. The speed never goes below 0 and never above `TOP_SPEED` (160). |
| D2 | While the gas is held and the brake is not, the speed rises by `GAS_RATE` per second: 20 km/h per second, so 100 km/h after 5 s and `TOP_SPEED` after 8 s. |
| D3 | While neither the gas nor the brake is held, the speed falls by `COASTING_RATE` per second: 5 km/h per second. |
| D4 | While the brake is held, the speed falls by `BRAKE_RATE` per second: 25 km/h per second (100 to 0 in 4 s). A partly pressed brake (0 < brake < 1) brakes in proportion to its value. |
| D5 | The brake wins over the gas: with both held the car brakes. |
| D6 | The speed is computed in fixed steps of `SIM_STEP` (0.004 s). The same controls over the same time give a speed that differs by at most 0.1 km/h at 30 and at 144 frames per second. |
| D7 | The speed is exactly 0 when the car stands, never a small positive remainder. |

## 2. Full brake

| # | Requirement |
|---|---|
| B1 | A short press only takes speed off at the rate of D4 and plays no braking sound: the brake held for less than `BRAKE_HOLD_SECONDS` (0.5 s), or a speed below `BRAKE_NORMAL_MIN_SPEED` (30) when the hold reaches 0.5 s. |
| B2 | When the brake has been held for `BRAKE_HOLD_SECONDS` without a break at a speed of at least `BRAKE_NORMAL_MIN_SPEED`, the full brake begins at that moment and the speed at that moment is `v0`. |
| B3 | During the full brake the braking grows linearly with time, from `BRAKE_RATE` at its beginning to `2·v0 ÷ FULL_BRAKE_SECONDS − BRAKE_RATE` at its end, so the speed is exactly 0 `FULL_BRAKE_SECONDS` (1 s) after the full brake began. |
| B4 | The `brake-scrub` sound (1 s) starts at the moment the full brake begins, so it ends when the car has stopped ([`sound-design.md`](sound-design.md) §7). The sound and the model use the same constants from `src/core/brake-rules.ts`. |
| B5 | Releasing the brake ends the full brake at once. The next press counts the 0.5 s from zero, whatever the speed was. |
| B6 | While the full brake lasts the gas does nothing (D5). |
| B7 | A hold above `BRAKE_EXTREME_MIN_SPEED` (100) also plays the quiet tyre squeal `brake-skid-loop` ([`sound-design.md`](sound-design.md) §7). |

The braking in the last second of a full brake from a high speed exceeds the rate bound of D6; the bound of D6 holds for the normal brake and the gas, and in the full brake the speed is the same at every frame rate to within the stepper's step.

## 3. Engine states

The engine is in one of two states.

| State | Sound | Entered | Left |
|---|---|---|---|
| silent | none | a new run begins (first start and every start after «Почати знову»); the car has been braked to a full stop (E5) | the first gas press while the car accepts input (E2) |
| running | the start sound, then the idle loop; later pitch and level follow the speed and the gas (E6, E7) | E2 | E5, the pause window opening (E8), the start screen showing (E9) |

| # | Requirement |
|---|---|
| E1 | When the run begins (the window has finished shrinking onto the dashboard) the car stands in silence: the engine is silent. No engine sound plays until the Player presses the gas. |
| E2 | The first press of the gas while the car accepts input starts the engine: the start sound plays at that moment (once), then the idle loop follows. A gas that was already held while a window was open or moving does not count: the control must be released and pressed again ([`features/control-panel/spec.md`](features/control-panel/spec.md) AC-19). |
| E3 | The start sound is chosen by the car's condition as in [`sound-design.md`](sound-design.md) §3 (S2); the idle loop begins no later than `IDLE_AFTER_START_SECONDS` (1 s) after the start sound begins for a healthy car (S3). |
| E4 | While the engine runs, a second or later gas press does not play the start sound again. |
| E5 | When the brake brings a moving car to a full stop (speed from above 0 to exactly 0 while the brake is held), the engine falls silent: every car sound stops. The next gas press starts the engine as in E2. This is true of a short press and of the full brake alike. |
| E5b | A stop by coasting (neither gas nor brake) does not silence the engine: it idles at speed 0. |
| E6 | While running, the idle loop plays at the rate `ENGINE_RATE_MIN + ENGINE_RATE_SPAN × speed ÷ TOP_SPEED` (0.75 at 0 to 2.0 at the top speed). |
| E7 | While running, the engine level is `ENGINE_BUS_GAS` (1) while the gas is held and the brake is not, and `ENGINE_BUS_NO_GAS` (0.45) otherwise, changing over `BUS_TRANSITION_SECONDS` (0.15 s). |
| E8 | When the pause window opens, every car sound stops and the speed, the run clock and the curvature stand. When the window has rolled back, a running engine plays the idle loop again at the current speed with no start sound; a silent engine stays silent until E2. |
| E9 | When «Почати знову» is pressed, the run is gone, the engine is silent and the state of the next run is as in E1. |
| E10 | With the sound muted ([`onboard-computer.md`](onboard-computer.md) §4) no engine or braking sound plays; muting changes no state of the engine, the speed or the brake. |
| E11 | The press of the start button (or of «ПОЇХАЛИ ДАЛІ!») is the Player's gesture that lets the browser play sound, so the start sound of E2 is audible even when the browser allows sound only after a gesture. |

## 4. Steering

The wheel value is a share of the lock, −1 (full left) to +1 (full right); `steerHeld` counts the seconds the steering has been held in one direction.

| # | Requirement |
|---|---|
| W1 | A run begins with the wheel at 0 (centred). The lock is `WHEEL_LOCK_TURNS` (0.75) turns each side (270°), 1.5 turns from lock to lock. |
| W2 | While a steering key (or touch pad) is held in one direction, the wheel turns that way at a rate in turns per second that grows linearly with the hold time `h`: `WHEEL_TURN_RATE_START` (0.3) at `h = 0` to `WHEEL_TURN_RATE_END` (1.2) at `h = WHEEL_FULL_LOCK_SECONDS` (1 s), and stays at 1.2 after that. The angle after a hold of `h` seconds (`h ≤ 1`, at a standstill) is `0.3·h + 0.45·h²` turns, so the lock is reached after exactly 1 s. |
| W3 | Examples at a standstill: a 0.15 s tap turns the wheel 0.055 turns (20°, 7 % of the lock); 0.3 s gives 47° (17 %); 0.5 s gives 95° (35 %); 0.75 s gives 172° (64 %); 1 s gives the lock, 270°. |
| W4 | The rate of W2 is multiplied by `1 − WHEEL_SPEED_SLOWDOWN × speed ÷ TOP_SPEED` (0.4): at 160 km/h the wheel turns 40 % slower, so the lock takes about 1.4 s. |
| W5 | When the steering is released (or both opposite keys are held, which counts as released), the wheel returns to the centre at `WHEEL_RETURN_RATE` (1.5 turns per second): 0.5 s from the lock. The hold time is reset to 0. |
| W6 | When the opposite key is pressed while the wheel is turned, the wheel first returns to the centre at the rate of W5; from the centre it turns the other way with the hold counted from 0. A change of direction or a release always resets the hold time. |
| W7 | A steering value below 1 in absolute value (a later analogue input) scales the turning rate of W2 by that value. |
| W8 | The curvature is `wheel × speed ÷ CURVATURE_DIVISOR` (160), clamped to −1…+1. It is 0 while the car stands, and never beyond the hardest turn in either direction, however long the key is held: the turns of the wheel beyond the first give finer control through time, not a sharper turn. |
| W9 | The painted steering wheel is rotated by `wheel × 0.75 turns` (±270°, ±4.71 rad). The painted wheel has a rim and two spokes 120° apart, both below the hub (`steering-wheel`, [`interior-ui.md`](interior-ui.md) §4). |
| W10 | The same rules apply to the keys and to the touch pads. The saved steering-sensitivity setting is not applied in this step. |
| W11 | The wheel and the curvature are the same at 30 and at 144 frames per second to within the stepper's step (`SIM_STEP`). |

## 5. Values (named constants, each with a unit test)

| Constant | Value | File |
|---|---|---|
| `SIM_STEP` | 0.004 s | `src/core/drive.ts` |
| `TOP_SPEED` | 160 km/h | `src/core/drive.ts` |
| `GAS_RATE` | 100 ÷ 5 = 20 km/h per s | `src/core/drive.ts` |
| `BRAKE_RATE` | 25 km/h per s | `src/core/drive.ts` |
| `COASTING_RATE` | 5 km/h per s | `src/core/drive.ts` |
| `FULL_BRAKE_SECONDS` | 1 s | `src/core/drive.ts` |
| `BRAKE_HOLD_SECONDS` | 0.5 s | `src/core/brake-rules.ts` |
| `BRAKE_NORMAL_MIN_SPEED` | 30 km/h | `src/core/brake-rules.ts` |
| `BRAKE_EXTREME_MIN_SPEED` | 100 km/h | `src/core/brake-rules.ts` |
| `WHEEL_LOCK_TURNS` | 0.75 turns | `src/core/drive.ts` |
| `WHEEL_TURN_RATE_START`, `WHEEL_TURN_RATE_END`, `WHEEL_FULL_LOCK_SECONDS` | 0.3 and 1.2 turns per s, 1 s | `src/core/drive.ts` |
| `WHEEL_RETURN_RATE` | 1.5 turns per s | `src/core/drive.ts` |
| `WHEEL_SPEED_SLOWDOWN` | 0.4 | `src/core/drive.ts` |
| `CURVATURE_DIVISOR` | 160 | `src/core/drive.ts` |
| `IDLE_AFTER_START_SECONDS` | 1 s | `src/core/car-sound.ts` |
| `ENGINE_RATE_MIN`, `ENGINE_RATE_SPAN` | 0.75, 1.25 | `src/core/car-sound.ts` |
| `ENGINE_BUS_GAS`, `ENGINE_BUS_NO_GAS`, `BUS_TRANSITION_SECONDS` | 1, 0.45, 0.15 s | `src/core/car-sound.ts` |

## 6. Tests

| Requirements | Test |
|---|---|
| D1–D5, D7, B1–B3, B5, B6, W1–W8 | `src/core/drive.test.ts` |
| W9 | `src/game/interior/model/readouts.test.ts` |
| D6, W11 | `src/core/stepper.test.ts`, `src/core/drive.test.ts` |
| B4, B7, E3, E4 (sequencer), E6, E7, E8 (sequencer) | `src/core/car-sound.test.ts` |
| E1, E2, E4, E5, E5b, E9 (the start/stop gate) | `src/game/audio/model/engine-start.test.ts` |
| E1, E2, E5, E8, E9, E11 in the built game | `scripts/e2e-start.mjs` (the scripted browser run) |

## 7. Open questions and sources

- [ ] Should a stop by coasting (E5b) silence the engine too? Current rule: no, the engine idles at 0.
- [ ] Can the engine stall by itself (for example at low condition), and does it then need the same silence and restart as E5? Current rule: no.
- [ ] Does a stop by a collision or a hole silence the engine? Not specified until those steps exist.
- [ ] What does the curvature do on the scene (a later step)? The sideways movement of the car relative to the road must come from the difference between the steering curvature and the road's own bend, so that holding the wheel at the road's bend keeps the car in its lane, a smaller turn drifts it outward and a larger one inward, and small taps dodge a hole; the width of the road and the hardest bend of a route set the limits. Not specified until the scene step.

Sources for W1: real cars have about 2.3 to 3 turns from lock to lock (the game uses fewer, 1.5, so that a key press reaches the lock quickly): the Tesla Model S service manual (2.33 turns, <https://service.tesla.com/docs/ModelS/ServiceManual/en-us/GUID-934C25E1-90C7-481E-A0DB-FB55530945F0.html>), a filing with the US road-safety agency (2.8 turns at 15.75:1, <https://static.nhtsa.gov/odi/inv/2012/INME-PE12017-72278P.pdf>) and the general range of 12:1 to 20:1 for passenger cars (<https://en.wikipedia.org/wiki/Steering_ratio>). Most such figures come from manuals and enthusiast forums, so they are indicative. A turning rate that falls with the speed exists as the option «steering speed coupling» in the Rigs of Rods simulator (<https://www.github.com/RigsOfRods/rigs-of-rods/issues/3117>); the growth of the rate with the hold time is a hypothesis to tune in play.
