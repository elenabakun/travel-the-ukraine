# Engine and braking — rules

The rules for how the car's speed changes with the gas and the brake, and when the engine is silent, starting and running. They bring together what the driving model (`src/core/drive.ts`, `src/core/brake-rules.ts`), the sound rules (`src/core/car-sound.ts`, [`sound-design.md`](sound-design.md) §3, §7) and the race scene (`src/game/scenes/Race.ts`, `src/game/audio/`) must do. Control-panel acceptance criteria: AC-05, AC-06, AC-06b, AC-15, AC-16, AC-16b, AC-18b, AC-22 ([`features/control-panel/spec.md`](features/control-panel/spec.md) §5). The decisions behind the values are in [`game-design.md`](game-design.md) §3.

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

## 4. Values (named constants, each with a unit test)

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
| `IDLE_AFTER_START_SECONDS` | 1 s | `src/core/car-sound.ts` |
| `ENGINE_RATE_MIN`, `ENGINE_RATE_SPAN` | 0.75, 1.25 | `src/core/car-sound.ts` |
| `ENGINE_BUS_GAS`, `ENGINE_BUS_NO_GAS`, `BUS_TRANSITION_SECONDS` | 1, 0.45, 0.15 s | `src/core/car-sound.ts` |

## 5. Tests

| Requirements | Test |
|---|---|
| D1–D5, D7, B1–B3, B5, B6 | `src/core/drive.test.ts` |
| D6 | `src/core/stepper.test.ts`, `src/core/drive.test.ts` |
| B4, B7, E3, E4 (sequencer), E6, E7, E8 (sequencer) | `src/core/car-sound.test.ts` |
| E1, E2, E4, E5, E5b, E9 (the start/stop gate) | `src/game/audio/model/engine-start.test.ts` |
| E1, E2, E5, E8, E9, E11 in the built game | `scripts/e2e-start.mjs` (the scripted browser run) |

## 6. Open questions

- [ ] Should a stop by coasting (E5b) silence the engine too? Current rule: no, the engine idles at 0.
- [ ] Can the engine stall by itself (for example at low condition), and does it then need the same silence and restart as E5? Current rule: no.
- [ ] Does a stop by a collision or a hole silence the engine? Not specified until those steps exist.
