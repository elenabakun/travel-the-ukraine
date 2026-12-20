---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-19"
feature_size: "M"
---

# Spec — control-panel

> **Glossary:** [CONTEXT](../../../CONTEXT.md)
> **Reference module / docs / channels used:** `docs/interior-ui.md` (R1–R8, §3 layout, §5.1–§5.7, §6 strings), `docs/onboard-computer.md` (§2, §3, §5 — expand and collapse, the start press), `docs/sound-design.md` (§2 engine, §3 engine start, §7 braking, §11), `docs/game-design.md` §3 (controls), `docs/visual-acceptance.md` (V18–V24), `docs/features/welcome-screen/spec.md`, `docs/features/navigator/spec.md`, `docs/features.md`, and the current start-screen code (`src/game/onboard/`). Owner's wording of the idea is in the conversation of 2026-12-19 (§1 ¶1–¶3).

## 1. Context

After the start screen the player must find themselves in the car: sitting in the driver's seat, looking at a full control panel — the dashboard with its indicators, the steering wheel, the on-board computer in its place and the controls — and able to drive it. Today the start button collapses the on-board computer toward a corner of an empty screen, nothing is drawn behind it, the controls do not move a car, and no engine runs. The player is a person on a desktop browser or on a phone held in landscape.

The owner's wording (2026-12-19): the whole car panel view; the player sits in the car and outside it is dark, a plain background; the player arrives from the start screen; the on-board computer minimises to its correct place on the dashboard design, not to a corner; every control works and gives sound (engine, start, stop); the current speed and the curvature are calculated, and the curvature is later reflected on the scene. (2026-12-20, after the first play: the temporary curvature indicator is removed; the curvature is not shown anywhere yet.)

The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the car is silent until the first gas press, which starts the engine; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.

Traceability: this spec turns the `control-panel` feature (driving screen: dashboard indicators and controls, approved in `docs/interior-ui.md`) into testable criteria, and pulls in the collapse target of `welcome-screen`, the pause window's opening and resume of the on-board computer's window, the controls-to-speed part of `scene-backdrop` and the engine and brake sounds only as far as the owner's description needs them. Decision override: the control panel is shown over a plain dark background, not over the approved scenes — rationale: owner decision of 2026-12-19, because the road scene is a later step; the visual bar of `docs/visual-acceptance.md` applies to the dashboard, wheel, indicators and controls, not to the background; the checks that need a scene (V19), a windscreen crack (V24) or the test condition of 62% cannot be run in this step. Decision override: this step is built before the road, holes and traffic steps (`scene-backdrop`, `hazards`, `vehicle`), against the roadmap rule that steps are walked in order — rationale: owner request of 2026-12-19 to have the car panel and its controls first; the speed and curvature it computes are the inputs those steps will read.

## 2. Goals

- A player who presses the start button arrives, without a jump, in a car whose control panel is complete and in its approved place, with the on-board computer on the dashboard.
- Every control the player has — keys on desktop, thumbs on a phone — visibly and audibly does something: the car speeds up, slows down and turns, and the panel and the sound follow.
- The speed and the curvature are worked out from the controls by one rule the same on every device, so the road scene can use them in a later step.

## 3. Non-goals

- **The road, scenery, holes, humps and traffic** — the background is plain dark by the owner's decision; these are other features, and without them nothing can damage the car in this step.
- **Reflecting the curvature on the scene** — the owner said «later»; here the curvature is only calculated, and not shown.
- **Damage on the car (condition below 100%, windscreen crack, damage sounds)** — they need holes and collisions; the condition indicator is drawn but stays at 100%.
- **The content of the settings tab, the navigator tab, the result window and music** — other windows of the on-board computer; of the pause window only its opening, its two buttons («ПОЇХАЛИ ДАЛІ!» and the smaller «Почати знову») and the freeze of the run are part of this spec. The pause window is the start screen itself, not another screen.
- **Finishing the route** — reaching place B, the best time and the result screen need the road; this step has no end of the run.
- **A working route map, warning line, road quality and best-run ring on the centre screen** — they belong to the navigator and on-board computer specs; in this step the map panel is drawn empty, and the music strip and the gear icon's other uses stay placeholders.
- **Tilt steering** — a later input device that would map to the same controls value (`docs/game-design.md` §3).

## 4. User stories

### US-01: Arrive in the car from the start screen

**As a** Player
**I want** the start screen to shrink into the car's dashboard and leave me sitting in the car
**So that** I understand that the game has started and where I am

### US-02: See the whole control panel

**As a** Player
**I want** the full panel of the car — dashboard, instruments, wheel and the on-board computer — in the dark
**So that** I feel I am in the driver's seat and can read my indicators

### US-03: Drive with the keyboard

**As a** Player
**I want** to speed up, brake and steer with the keys shown on the key hint
**So that** I can drive on a desktop

### US-04: Drive with my thumbs

**As a** Player
**I want** steering pads under my left thumb and a brake and a gas pedal under my right thumb
**So that** I can drive on a phone held in landscape

### US-05: Read my speed and my turn

**As a** Player
**I want** to see my speed on the instrument screen and my steering on the wheel
**So that** I can see how my controls change the car

### US-06: Hear the car

**As a** Player
**I want** to hear the engine start, run louder and higher when I speed up, and the brakes when I stop hard
**So that** the car feels alive and I can drive by ear as well as by eye

### US-07: Keep the car still while a window is open

**As a** Player
**I want** the car to ignore my controls while the on-board computer window is open or still shrinking
**So that** I never drive by accident while reading a menu

### US-08: Stop the run when I leave

**As a** Player
**I want** the run to freeze and the on-board computer window to roll out when I press the pause key, touch the computer, or leave the tab, to roll back when I resume, and to be able to start again from the start screen
**So that** I never lose a drive when I look away

## 5. Acceptance criteria

### AC-01 (US-01) — happy path

**Given** the start screen is open on a desktop or a phone and the Player has not started a run
**When** the Player presses the large start button or the confirm key
**Then** the window shrinks in 0.3 seconds and ends exactly on the centre-screen place of the dashboard, at that place's size; the whole control panel is already visible behind it during the motion; and the car starts to react to the controls only after the shrinking ends

### AC-01b (US-01) — happy path

**Given** the Player turned «Reduce motion» on and the start screen is open
**When** the Player presses the start button
**Then** the window fades out in place in 0.15 seconds instead of shrinking, the on-board computer is then in its dashboard place, and the controls and the engine start work only after the fade ends

### AC-02 (US-01) — domain invariant violation

**Given** the window is shrinking after the start press
**When** the Player presses a gas, brake or steering control, or presses the start button again
**Then** the car does not react, the shrinking is not restarted or doubled, and the run still begins once, when the shrinking ends

### AC-03 (US-02) — happy path

**Given** a run has begun on a desktop
**When** the Player looks at the screen
**Then** the Player sees a plain dark space outside the windscreen, the dashboard, the instrument screen with speed and condition 100%, the steering wheel, the on-board computer on the dashboard showing the time since the start of the run, the best time (a dash placeholder before the first finish), an empty map panel, the gear icon and the music strip place, and the desktop key hint, each in its place from the approved interior layout; no road, scenery or hole is drawn; and no touch pad or pedal is drawn

### AC-04 (US-02) — cross-context

**Given** the Player chose the other interface language on the start screen
**When** the run begins
**Then** every word on the control panel — the labels of the instrument screen, the key hint and the time labels — is in that language, and the language chosen on the start screen is kept

### AC-05 (US-03) — happy path

**Given** a run has begun on a desktop and the car stands still
**When** the Player holds the gas key and then releases it
**Then** the speed number rises from 0 while the key is held, the lit arc follows the number, the key hint fades out once both gas and steering have been used, as the interior design says, and after the release the speed falls slowly by itself at a fixed rate until it reaches exactly zero, so «the car stands» means a speed of exactly zero

### AC-06 (US-03) — happy path

**Given** the car is driving at a speed above zero
**When** the Player holds the brake key
**Then** the speed falls faster than by releasing the gas alone, and it stops at zero and never becomes negative

### AC-06b (US-03) — long brake

**Given** the car is driving at 30 kilometres per hour or more
**When** the Player holds the brake key for 0.5 seconds or longer without a break
**Then** the braking grows from the normal brake rate and the car is at a full stop exactly 1 second after the 0.5 s, when the `brake-scrub` sound (1 s) ends; a hold shorter than 0.5 s, or a speed below 30 kilometres per hour at the 0.5 s mark, only takes speed off at the normal brake rate with no such sound; releasing the key ends the growth and the next press counts from zero

### AC-07 (US-03) — happy path

**Given** the car is driving
**When** the Player holds a steering key to the right and then to the left
**Then** the steering wheel turns to the right and then to the left, turning faster the longer the key is held, as set out in [`docs/engine-and-braking.md`](../../engine-and-braking.md) §4 (a short tap turns it a little; at a standstill a hold of 1 second reaches the lock of 0.75 turns, and the wheel turns up to 40 % slower at the top speed, rule W4), and the curvature is a right turn and then a left turn computed from that same wheel value; the saved steering-sensitivity setting is not applied in this step

### AC-07b (US-03) — release and counter-steering

**Given** the wheel is turned
**When** the Player releases the steering key, or presses the opposite one
**Then** the wheel returns to the centre at 1.5 turns per second (0.5 s from the lock); with the opposite key it then turns the other way, the hold counted from zero at the centre

### AC-08 (US-03) — error

**Given** the car is driving
**When** the Player holds gas and brake together, or holds steering left and steering right together
**Then** the brake wins over the gas, and the two opposite steering keys cancel each other, so the wheel returns to the centre and the curvature is zero

### AC-09 (US-03) — error

**Given** the Player holds the gas key while the browser tab loses focus or the page becomes hidden
**When** the Player returns to the game
**Then** the on-board computer window is already open on the pause window, the run did not advance while away, the held keys are treated as released, and after the Player resumes the car does not keep accelerating by itself and the Player must press the gas again

### AC-10 (US-04) — happy path

**Given** a run has begun on a phone held in landscape
**When** the Player looks at the screen and touches the pads
**Then** the Player sees two round steering pads for the left thumb, the brake pedal with the STOP sign on the left and the tall gas pedal with the green chevrons on the right, no key hint, every touch target at least 70 CSS pixels across; a held pedal is drawn pressed; and steering and a pedal work at the same moment

### AC-11 (US-04) — error

**Given** the Player holds a pad or a pedal with a thumb on a phone
**When** the thumb slides off the control, the touch is cancelled by the phone, or the page becomes hidden
**Then** that control is treated as released at once, and the car does not keep steering or accelerating

### AC-12 (US-05) — happy path

**Given** a run has begun and the Player drives
**When** the speed changes
**Then** the instrument screen shows the exact speed as a number in kilometres per hour with its label and an arc lit up to the speed, green up to and including 96, yellow up to and including 128 and red above, the number rounded to a whole number, and the number never shows below 0 or above 160

### AC-13 (US-05) — domain invariant violation

**Given** the Player holds the gas for a long time
**When** the speed reaches the top speed of 160 kilometres per hour
**Then** the speed stays at 160 while the gas is held and never rises above it

### AC-14 (US-05) — happy path

**Given** the car drives and the Player holds a steering control
**When** the speed rises while the steering is held
**Then** the curvature grows in the steered direction, is zero while the car stands still or the steering is centred, and never goes beyond the hardest turn in either direction

### AC-15 (US-05) — domain invariant violation

**Given** a run is running on any frame rate
**When** the same controls are held for the same time on a slow device and on a fast device
**Then** the speed and the curvature reached are the same on both, because the values follow the time and not the number of drawn frames

### AC-16 (US-06) — happy path

**Given** the sound is on and the collapse of the window has just ended (the run has begun and the car stands in silence: the engine is not started yet)
**When** the Player presses the gas for the first time (W or ↑, or the gas pedal on a phone)
**Then** the Player hears the engine start sound of a healthy car and then the engine running at an idle pitch; before that press there is no engine sound; the engine gets higher in pitch with the speed, and it is clearly louder while the gas is held than after the gas is released

### AC-16b (US-06) — braking to a full stop

**Given** the engine is running and the Player holds the brake
**When** the car comes to a full stop
**Then** the engine falls silent, and the first gas press after that starts it again with the start sound, then idle; the rules of the engine states are in [`docs/engine-and-braking.md`](../../engine-and-braking.md) §3

### AC-17 (US-06) — happy path

**Given** the sound is on and the car drives at 30 kilometres per hour or more
**When** the Player holds the brake for 0.5 seconds or longer
**Then** the Player hears the braking sound that matches the strength of the braking from the sound specification — none for a light one, a scrub for a normal one, a quiet squeal for an extreme one

### AC-18 (US-06) — authorization

**Given** the Player muted the sound on the start screen
**When** the run begins and the Player drives
**Then** no sound is played, and the car and the panel work as usual

### AC-18b (US-06) — cross-context

**Given** the sound is on and the browser allows sound only after a Player gesture
**When** the Player presses the start button to begin the run
**Then** that press is the gesture that lets the browser play sound, so the engine start sound is heard at the first gas press

### AC-19 (US-07) — domain invariant violation

**Given** the on-board computer window is open (the start screen or the pause window) or its shrinking is not finished
**When** the Player presses gas, brake or steering keys or touches the pads and pedals
**Then** the car does not speed up, brake or turn, the wheel does not turn, and no engine or braking sound is played; and the controls start to work when the shrinking ends

### AC-20 (US-07) — domain invariant violation

**Given** the Player held a gas, brake or steering key, or a thumb on a pad or pedal, during the shrinking of the window
**When** the shrinking ends
**Then** the run begins with the car standing at zero speed and the wheel centred, and each held control counts only after the Player releases it and presses it again

### AC-21 (US-08) — happy path

**Given** a run is going on and the Player drives
**When** the Player presses the pause key, clicks or touches the on-board computer or its gear icon, leaves the tab, or the page loses focus
**Then** the on-board computer rolls out from its dashboard place into the pause window, which is the start screen (the same title, route card, goal, controls, language switch, sound button and settings button) with the main button reading «ПОЇХАЛИ ДАЛІ!» and, next to it, a smaller button «Почати знову»; the run clock, the speed and the curvature stop at their values, all engine and braking sounds stop, and the driving controls do nothing

### AC-22 (US-08) — happy path

**Given** the pause window is open
**When** the Player presses «ПОЇХАЛИ ДАЛІ!» (with the pointer or touch, or Enter or Space while it is focused, which it is when the window opens) or the pause key
**Then** the window rolls back into its dashboard place, and only when it has finished the run continues from the same values with the controls released, and the engine sound starts again at the current speed if the engine had been started; if the gas was not yet pressed, the car stays silent until the first gas press

### AC-24 (US-08) — restart

**Given** the pause window is open
**When** the Player presses «Почати знову» (with the pointer or touch, or Enter or Space while it is focused)
**Then** the window shows the start screen already open with no animation, the run that was going on is gone (it is not resumed and its clock, speed and sounds are not kept), and pressing «ПОЇХАЛИ!» there begins a new run from zero as at the first start

### AC-23 (US-08) — error

**Given** the start screen is open and no run is going on
**When** the Player presses the pause key or leaves the tab
**Then** nothing changes and no pause window opens

## 6. Non-functional requirements

| Aspect | Target | Measurement |
|---|---|---|
| Time from a press on a control to its visible reaction: on desktop the steering wheel starting to turn after a steering key press; on a phone the pedal drawn pressed after a touch | ≤ 100 ms | timing test with a scripted key press on desktop and scripted touch on the phone layout, on the built game |
| Speed and curvature independent of frame rate | difference ≤ 0.1 kilometres per hour and ≤ 0.001 curvature after 10 s of the same controls drawn at 30 and at 144 frames per second (the simulation runs at a fixed step) | unit test of the speed-and-turn model |
| Window shrinking | 0.3 s ± 0.05 s (0.15 s fade with «Reduce motion») | unit test of the collapse timing (existing) |
| Frame rate while driving on a mid-range phone | ≥ 30 frames per second | measured on a real phone (open question D3 in `docs/open-questions.md`) |
| Touch targets | ≥ 70 CSS px on the shorter side | geometry test of the touch layout (existing rule) |
| Default values (top speed, gas, brake, coasting, curvature rule, wheel turning, colour limits of the speed arc) | each a named constant with a unit test | unit tests next to the model |
| Console | 0 errors and 0 page errors from load to 30 s of driving | the screenshot script of the project |

## 6.1 Security / privacy

- **Data classification:** public — no player data is created.
- **Personal data touched:** none; the only stored values are the existing language and sound settings.
- **AuthZ/AuthN impact:** none; the game has no accounts. The only «permission» is the browser's rule that sound starts after a user gesture (AC-18).
- **Abuse cases:**
  - Held or stuck controls after the page loses focus: treated as released (AC-09, AC-11).
  - Opposite or contradictory controls pressed together: resolved by fixed rules (AC-08).
  - Controls pressed while a menu is open: ignored (AC-19, AC-20).
- **Security review:** N/A — a single-player client-side game with no network input, no accounts and no new stored data.

## 7. Metrics / KPIs

- **A first-time player drives without help** — baseline: 0 observed; target: in an owner play-test with 3 people, each reaches 100 kilometres per hour and makes one left and one right turn within 30 s of pressing start, on desktop and on a phone.
- **Visual bar kept** — baseline: not applicable (no control panel yet); target: the screenshots of the control panel on desktop and phone look no worse than the interior reference images for the dashboard parts, accepted by the owner in the first review round.
- **No broken runs** — baseline: 0; target: the screenshot script runs the start, the collapse and 30 s of scripted driving on desktop and phone with 0 console or page errors.

## 8. Open questions

- [ ] Are the default tuning values right in play — the time to 100 kilometres per hour (5 s), the brake from 100 to 0 (4 s), the full brake (1 s), the coasting fall (5 km/h per s) and the curvature rule (steering × speed ÷ 160)? Default now: these values, each a named constant ([`docs/engine-and-braking.md`](../../engine-and-braking.md) §5). — owner: Product owner, due: after the first playable build (before `/sdd:review`)
- [ ] Does a stop by coasting, by a collision or by a hole also silence the engine, and can the engine stall by itself? Default now: only a stop by the brake silences it (AC-16b); the rest is listed in [`docs/engine-and-braking.md`](../../engine-and-braking.md) §7. — owner: Product owner, due: before the hit and traffic steps are built
- [ ] Does the saved steering-sensitivity setting apply to the keyboard ramp once the settings tab exists? Default now: not applied in this step. — owner: Product owner, due: before the settings tab is specified
- [ ] «Current space» in the idea was read as «current speed»; if distance driven was meant, should it be shown as well? Default now: speed only. — owner: Product owner, due: before `/sdd:clarify control-panel`
