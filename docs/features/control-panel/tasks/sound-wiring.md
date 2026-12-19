---
id: T18
title: "Wire the car sounds into the scene"
layer: "wiring"
deps: ["T15", "T16", "T17"]
blocks: ["T19"]
acs: ["AC-16", "AC-17", "AC-18", "AC-18b", "AC-21", "AC-22"]
files_hint: ["src/game/scenes/Race.ts"]
owner: "Product owner"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T18 — Wire the car sounds into the scene

## Place in the sequence

- **Blocked by:** T15 — Add the car mixer: buses, limiter, engine loop, start and braking sounds, T16 — Wire the Race scene: loop, interior, input and the start-to-driving flow, T17 — Wire the pause window and the page-lifecycle listeners · **Blocks:** T19 — Extend the scripted-browser run: timings, touch and clean console · **Wave:** 6, after its dependencies.
- **Lane:** shares `src/game/scenes/Race.ts` with T16 and T17 — serialized.

## Why (user story)

> **As a** Player
> **I want** to hear the engine start, run louder and higher when I speed up, and the brakes when I stop hard
> **So that** the car feels alive and I can drive by ear as well as by eye
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

> **As a** Player
> **I want** the run to freeze and the on-board computer window to roll out when I press the pause key, touch the computer, or leave the tab, and to roll back when I resume
> **So that** I never lose a drive when I look away
>
> — `spec.md §4, US-08, verbatim` · full text: [spec.md](../spec.md)

Delivers the sounds in the run: unlock on the start press, engine start at the end of the shrink, targets each frame, stop on pause, restart on resume.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>     │   └── Race.ts         new      the one scene: loop, interior, on-board computer, input, mixer
>     │   ├── OnBoardComputer.ts     changed  owns the phase machine; no page-lifecycle listeners (Race.ts registers them once)
>     │   (Race.ts registers blur, focus and visibilitychange once and feeds the phase machine)
>         └── CarMixer.ts      new      buses and limiter, engine loop, start sound, braking sounds
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Audio | the first player action («ПОЇХАЛИ!») unlocks audio; mute follows the saved setting through Phaser's master mute node; car sounds go through the engine bus, the effects bus and the limiter | [ADR-0003](adr/0003-route-car-sounds-through-engine-and-effects-buses-and-a-limiter-inside-phaser.md); `sound-design.md` §11 |
>
> — `sad.md §8, «Audio», verbatim` · full text: [sad.md](../sad.md)

> **Critical flow 9: the car sounds, mute and the browser's audio gesture**
>
> ```mermaid
> sequenceDiagram
>     actor Player
>     participant Shell as game shell
>     participant Storage as browser storage
>     participant Browser as web browser
>     participant Core as core
>     Player->>Shell: presses the start button
>     Shell->>Storage: reads mute
>     Storage-->>Shell: the saved setting
>     Shell->>Browser: resumes audio inside this press
>     alt muted
>         Note over Shell: no sound is played at any point and the car and panel work as usual
>     else sound on
>         Note over Shell: the window has finished shrinking
>         Shell-->>Player: plays the engine start sound, then the idle engine
>         loop each frame while driving
>             Shell->>Core: asks for the sound targets
>             Core-->>Shell: engine rate, engine level, braking class
>             Shell-->>Player: engine pitch rises with speed and is louder while gas is held
>         end
>         opt brake held 0.5 seconds or more at 30 kilometres per hour or more
>             alt light braking
>                 Shell-->>Player: no braking sound
>             else normal braking
>                 Shell-->>Player: plays a scrub
>             else extreme braking
>                 Shell-->>Player: plays a quiet squeal
>             end
>         end
>     end
>     opt a sound file cannot be loaded
>         Shell->>Shell: logs the file name once and goes on without that sound
>     end
> ```
>
> — `sad.md §6, Critical flow 9, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** Option 1. It delivers §11 and G4 exactly, keeps mute (AC-18) and the unlock (AC-18b) on Phaser's existing path, and smooths the gas change (100% with gas, 45% without, over 0.15 s) and the duck with ordinary `setTargetAtTime` ramps on gain nodes that we own. The pure rules — engine rate 0.75 + 1.25 × speed ÷ 160, bus targets, the braking class by 0.5 s held and the 30 and 100 km/h limits, and choosing a file from a set without repeating the last — live in `src/core/car-sound.ts`; the shell's `CarMixer.ts` only applies them. All of the destination handling sits in one function, `createBuses(scene)`. Menu sounds keep Phaser's default destination.
>
> — `adr/0003-route-car-sounds-through-engine-and-effects-buses-and-a-limiter-inside-phaser.md §Decision outcome, ADR-0003, abridged` · full text: [adr/0003-route-car-sounds-through-engine-and-effects-buses-and-a-limiter-inside-phaser.md](../adr/0003-route-car-sounds-through-engine-and-effects-buses-and-a-limiter-inside-phaser.md)

> **Hard rule / risk:** | R6. Audio on iOS Safari starts only after a gesture and may suspend the context again after a page is hidden | Medium | the start press resumes the context (AC-18b); resume also resumes it; check on a real iPhone | Tech Lead |
>
> — `sad.md §11, R6, verbatim` · full text: [sad.md](../sad.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-16 — happy path

> **Given** the sound is on and the collapse of the window has just ended
> **When** the run begins
> **Then** the Player hears the engine start sound of a healthy car and then the engine running at an idle pitch; the engine gets higher in pitch with the speed, and it is clearly louder while the gas is held than after the gas is released
>
> — `spec.md §5, AC-16, verbatim` · full text: [spec.md](../spec.md)

### AC-17 — happy path

> **Given** the sound is on and the car drives at 30 kilometres per hour or more
> **When** the Player holds the brake for 0.5 seconds or longer
> **Then** the Player hears the braking sound that matches the strength of the braking from the sound specification — none for a light one, a scrub for a normal one, a quiet squeal for an extreme one
>
> — `spec.md §5, AC-17, verbatim` · full text: [spec.md](../spec.md)

### AC-18 — authorization

> **Given** the Player muted the sound on the start screen
> **When** the run begins and the Player drives
> **Then** no sound is played, and the car and the panel work as usual
>
> — `spec.md §5, AC-18, verbatim` · full text: [spec.md](../spec.md)

### AC-18b — cross-context

> **Given** the sound is on and the browser allows sound only after a Player gesture
> **When** the Player presses the start button to begin the run
> **Then** that press is the gesture that lets the browser play sound, so the engine start sound is heard when the shrinking ends
>
> — `spec.md §5, AC-18b, verbatim` · full text: [spec.md](../spec.md)

### AC-21 — happy path

> **Given** a run is going on and the Player drives
> **When** the Player presses the pause key, clicks or touches the on-board computer or its gear icon, leaves the tab, or the page loses focus
> **Then** the on-board computer rolls out from its dashboard place into the pause window, the run clock, the speed and the curvature stop at their values, all engine and braking sounds stop, and the driving controls do nothing
>
> — `spec.md §5, AC-21, verbatim` · full text: [spec.md](../spec.md)

### AC-22 — happy path

> **Given** the pause window is open
> **When** the Player presses «Продовжити» or the pause key
> **Then** the window rolls back into its dashboard place, and only when it has finished the run continues from the same values with the controls released, and the engine sound starts again at the current speed
>
> — `spec.md §5, AC-22, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Resume audio inside the start press handler — `Race.ts`
- [ ] Play the engine start sound when the shrink ends, then each frame apply the sound targets from `car-sound.ts` — `Race.ts`
- [ ] Stop all car sounds on pause and restart the engine at the current speed on resume — `Race.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| muted | no sound at any step |
| resume after hidden page on iOS | audio context resumed in the resume press |
| brake held 0.5 s at 30 km/h | the braking class sound plays |

## Definition of Done

- [ ] start sound, idle, pitch rise and braking heard in the built game on desktop
- [ ] all car sounds stop on pause
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
