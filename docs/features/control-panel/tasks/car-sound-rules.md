---
id: T3
title: "Add the pure car sound rules: engine rate, bus targets, braking class, pick-without-repeat"
layer: "domain"
deps: []
blocks: ["T15"]
acs: ["AC-16", "AC-17"]
files_hint: ["src/core/car-sound.ts", "src/core/car-sound.test.ts"]
owner: "Product owner"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T3 — Add the pure car sound rules: engine rate, bus targets, braking class, pick-without-repeat

## Place in the sequence

- **Blocked by:** — · **Blocks:** T15 — Add the car mixer: buses, limiter, engine loop, start and braking sounds · **Wave:** 1, first wave: nothing to wait for.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to hear the engine start, run louder and higher when I speed up, and the brakes when I stop hard
> **So that** the car feels alive and I can drive by ear as well as by eye
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Delivers the pure rules the mixer applies, so pitch, level and braking class are unit-tested without audio.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

> │   └── car-sound.ts        new      engine rate, bus targets, braking class, pick-without-repeat
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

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

> **Hard rule / risk:** | R4. The tuning numbers (about 12 s to 100 km/h, about 4 s to brake 100 to 0, coasting, curvature = steering × speed ÷ 160) are proposals not yet played (spec §8) | Medium | each is a named constant with a test; the owner tunes after the first playable build | Product owner |
>
> — `sad.md §11, R4, verbatim` · full text: [sad.md](../sad.md)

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

## Checklist

- [ ] Engine rate 0.75 + 1.25 × speed ÷ 160 — `src/core/car-sound.ts`
- [ ] Engine bus target 100% with gas and 45% without, and the ducking target — `src/core/car-sound.ts`
- [ ] Braking class from a brake held 0.5 s, the 30 and 100 km/h limits: none, scrub, squeal — `src/core/car-sound.ts`
- [ ] Pick a file from a set without repeating the last one — `src/core/car-sound.ts`
- [ ] A unit test for every constant and rule — `src/core/car-sound.test.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| brake held 0.4 s | no braking sound |
| speed under 30 km/h | no braking sound |
| a set with one file | the same file is returned, with no error |
| speed 0 and speed 160 | rates 0.75 and 2.0 |

## Definition of Done

- [ ] unit tests for every constant and rule pass
- [ ] `src/core/` imports nothing from `phaser`
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
