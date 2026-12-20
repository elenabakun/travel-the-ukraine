---
status: Draft
owner: "Product owner"
reviewers: ["Tech Lead"]
updated_at: "2026-12-19"
feature_size: "M"
---

# Test plan — control-panel

After «ПОЇХАЛИ!» the Player lands in a dark car with a complete control panel, drives it with keys or thumbs, sees speed and curvature worked out by one rule at a fixed step, and hears the car. Pause is gated by one window-phase machine. Rules live in Phaser-free `core` and `model/` code, and the views are checked in the built game (repo rule: no Phaser in unit tests).

## Levels

| Level | Scope | Strategy |
|---|---|---|
| Unit | the driving model, fixed stepper, sound rules, window-phase machine, control resolver and latch, touch shapes, gauge geometry, key-hint model, layouts, named constants | in memory, no Phaser, tests next to the code in `src/core/` and `src/game/**/model/` |
| Integration | N/A: the feature has no datastore of its own. `travel.settings` is only read, and the storage module has its own tests | |
| Contract | N/A: no backend and no event schema. The one agreed boundary, `Controls`, is covered by the unit tests of the resolver and the model | |
| E2E | one full run in the built game: load, press start, shrink, 30 s of scripted driving, pause, resume | the project's scripted-browser run against the built game, failing on a console or page error |
| Load | the numeric NFRs of spec §6: frame rate and press-to-reaction time | a scripted run in the built game plus one reading on a real phone |
| Component | the views drawn from state: `InteriorView`, `Gauges`, `CompactScreenView`, the pause window | the view is drawn from a fixed state in the built game and its drawn values and positions are asserted. States come from `screens.md` |
| Visual-regression | desktop and phone screenshots of the panel | screenshots from the scripted run, compared by the owner with `visual-acceptance.md` V18–V24 and the interior reference images. There is no automatic baseline in this step |
| E2E-through-UI | the flows of `ux-flows.md` driven with real key presses and scripted touches | the same scripted-browser run, desktop and phone layout |

## AC coverage

| AC (spec.md §5) | Test name (intent-based) | Level | Expected outcome |
|---|---|---|---|
| AC-01 | window ends exactly on the centre-screen place after 0.3 s | unit + e2e-through-UI | the end rectangle equals the place and the size of the compact screen. The panel is visible during the motion and the car reacts only after the end |
| AC-01 | whole panel is drawn behind the shrinking window | visual-regression | a screenshot mid-shrink shows the full panel |
| AC-01b | reduce motion fades in place in 0.15 s | unit + e2e-through-UI | no growth, the computer is in its place, controls work only after the fade |
| AC-02 | controls and a second start press during the shrink are ignored | unit | the car does not react, the shrink is not restarted or doubled and the run begins once |
| AC-03 | desktop panel shows every part in its place | component + visual-regression | the dark space, dashboard, instrument screen (speed, condition 100%), wheel, computer content, key hint, and no road, hole or touch control |
| AC-03 | best time shows a dash before a first finish | unit | `РЕКОРД —:—` or `BEST —:—` |
| AC-04 | every label follows the language chosen on the start screen | unit + e2e-through-UI | the instrument labels, key hint and time labels are in that language, and the language is kept |
| AC-05 | gas raises the speed, release lets it fall to exactly zero | unit | the speed rises while held and then falls at the fixed rate to exactly 0 |
| AC-05 | key hint fades after gas and steering were both used | unit + component | the hint is shown first and faded once both were used |
| AC-06 | brake slows faster than coasting and stops at zero | unit | the speed falls faster than by coasting and never goes below 0 |
| AC-06b | a long brake grows and stops the car when the 1 s sound ends | unit | from 100 and from 160 the speed is 0 exactly 1.5 s after the press and only falls, faster and faster, after 0.5 s; a short press and a start below 30 km/h keep the normal rate; a release ends the growth and the count starts again |
| AC-07 | the wheel turns faster the longer the key is held | unit | a tap of 0.15 s gives 7 % of the lock, 0.5 s gives 35 %, 1 s the lock; the rate is 40 % lower at the top speed; the curvature follows the wheel, and the saved sensitivity is not applied |
| AC-07b | release and counter-steering | unit | the wheel is back at the centre 0.5 s after the lock; the opposite key passes the centre and the hold counts from zero |
| AC-07 | wheel turns right then left on key press | component + e2e-through-UI | the wheel rotation follows the steering |
| AC-08 | brake wins over gas held together | unit | the speed falls |
| AC-08 | opposite steering keys cancel | unit | steering is 0, the wheel returns to the centre and the curvature shows no turn |
| AC-09 | lost focus or hidden page opens the pause with held keys released | unit + e2e-through-UI | the pause window is open, the run did not advance, and after resume the car does not accelerate until gas is pressed again |
| AC-10 | phone layout shows two pads and two pedals and no hint | component + visual-regression | the pad and pedal places match the layout. No key hint is drawn |
| AC-10 | every touch target is at least 70 CSS px | unit | geometry test of the touch layout |
| AC-10 | held pedal is drawn pressed and steering and pedal work together | component + e2e-through-UI | the pedal is 4 px lower and darker, and both controls take effect at once |
| AC-11 | slid-off, cancelled or hidden touch counts as released | unit + e2e-through-UI | the control is released at once and the car stops steering or accelerating |
| AC-12 | gauge shows the rounded speed and the arc colours | unit + component | the arc is green up to and including 96, yellow up to and including 128 and red above. The number is whole and within 0 to 160 |
| AC-13 | speed never rises above 160 | unit | the speed stays at 160 while gas is held |
| AC-14 | curvature follows steering and speed | unit | zero when still or centred, grows in the steered direction with speed and never beyond ±1 |
| AC-15 | same controls give the same result at 30 and 144 frames per second | unit | after 10 s the speed differs by at most 0.1 km/h and the curvature by at most 0.001 |
| AC-15 | harder braking cannot break the bound | unit | the largest rate × step is at most 0.1 km/h |
| AC-16 | engine start sound then idle at the first gas press | unit + e2e | after the run begins there is no engine sound; the first gas press requests the start sound once, then the idle loop; later presses do not repeat it |
| AC-16b | braking to a full stop silences the engine, the next gas press restarts it | unit | `engine-start.test.ts`: a braked stop resets the start; coasting, standing still and a silent car do not |
| AC-16 | engine pitch rises with speed and is louder with gas held | unit | the engine rate increases with speed and the bus level is higher with gas than after release |
| AC-17 | braking sound class follows the braking strength | unit | at 30 km/h or more and a brake held 0.5 s or longer: none for light, scrub for normal, quiet squeal for extreme |
| AC-18 | muted game plays nothing | unit + e2e | no car sound is requested and the panel and car work as usual |
| AC-18b | the start press unlocks audio | e2e-through-UI | the audio context is resumed inside the start press and the start sound is heard when the shrink ends |
| AC-19 | controls do nothing while a window is open or moving | unit | the phase machine blocks the car input in every phase except driving. No speed, wheel or sound changes |
| AC-20 | a control held through the shrink counts only after release and re-press | unit | the run begins at zero speed with the wheel centred, and the held control counts only after the latch has seen it released |
| AC-21 | pause triggers freeze the run and the sounds | unit + e2e-through-UI | the clock, speed and curvature stop, car sounds stop, driving controls do nothing and the window rolls out |
| AC-21 | the pause window is the start screen with a main and a smaller restart button | unit + e2e-through-UI | the pause mode of the start-screen model has the buttons `start`, `restart`, `lang`, `sound`, `settings`; the restart button has the top and height of the small buttons of its row and is narrower than the main one; the built game shows both on desktop and phone |
| AC-22 | resume rolls back and continues from the same values | unit + e2e-through-UI | the run continues only after the window has moved back, from the same values with controls released, and the engine restarts at the current speed |
| AC-24 | «Почати знову» shows the start screen at once and drops the run | unit + e2e-through-UI | the phase becomes `start-open` with no move, the mode is `start`, the restart button is gone; «ПОЇХАЛИ!» then begins a run with speed 0 and a clock near 0, by mouse, touch and keys |
| AC-23 | pause on the start screen does nothing | unit | no phase change and no pause window |

## Edge cases / error paths

- Pause requested twice (`blur` and `hidden` together, R5) → expected: the second request changes nothing.
- A frame longer than 0.1 s → expected: the frame time is capped and at most 25 steps run.
- Zero or negative frame time → expected: no step, with no error.
- Gas and brake and left and right all held → expected: brake wins, steering cancels.
- Steering at ±1 with speed 160 → expected: the curvature is within the hardest turn on both sides.
- A sound file that cannot be loaded → expected: one `console.error` naming the file, and the car goes on without that sound.
- Web Audio missing → expected: flat sound with one log line, with no crash.
- Reduce motion changed between two presses → expected: it is read at each start press and each resume.
- Touch with several fingers where one lifts → expected: only that control is released.
- Portrait orientation → expected: not drawn, with no test.

## Test data

- Seed strategy: fixed `Controls` sequences and frame-time lists built in the test. The layouts and sprites come from the real constants. The built game is driven with a fixed language, mute and reduce-motion setting in `travel.settings`.
- Integration dependency: none, since the feature has no datastore.
- Cleanup boundary: per-test for unit tests (no shared state) and per-run for the scripted-browser run, which uses a fresh browser profile and so a clean `localStorage`.

## NFR validation (load)

- Frame rate, ≥ 30 frames per second while driving → scenario: 30 s of scripted driving on the phone layout, assert the frame rate stays ≥ 30. A second reading on a real mid-range phone (open question D3 in `docs/open-questions.md`) is the acceptance check.
- Press-to-reaction time ≤ 100 ms → scenario: a scripted key press on desktop and a scripted touch on the phone layout, repeated 20 times, assert the wheel starts to turn or the pedal is drawn pressed within 100 ms each time.
- Console cleanliness, 0 errors and 0 page errors → scenario: from load to 30 s of driving on desktop and phone, assert 0 console errors and 0 page errors.
- Window shrink time 0.3 s ± 0.05 s (0.15 s with reduce motion) → covered by the AC-01 and AC-01b unit tests above, so no separate load scenario.

## CI placement

- On every PR: unit tests, lint and the build.
- On schedule or pre-release: the scripted-browser run (e2e, e2e-through-UI, the timing and 30 s clean-console checks), plus the screenshots for the owner's visual review and the frame-rate reading on a real phone before `/sdd:review`.
