---
id: T15
title: "Add the car mixer: buses, limiter, engine loop, start and braking sounds"
layer: "infra"
deps: ["T3"]
blocks: ["T18"]
acs: ["AC-16", "AC-17", "AC-18", "AC-18b"]
files_hint: ["src/game/audio/CarMixer.ts"]
owner: "Product owner"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous, or contradicts the code in front of you, open the named file for the full text and follow that. Do not invent the missing part. -->

# T15 — Add the car mixer: buses, limiter, engine loop, start and braking sounds

## Place in the sequence

- **Blocked by:** T3 — Add the pure car sound rules: engine rate, bus targets, braking class, pick-without-repeat · **Blocks:** T18 — Wire the car sounds into the scene · **Wave:** 2, after its dependencies.
- **Lane:** own lane.

## Why (user story)

> **As a** Player
> **I want** to hear the engine start, run louder and higher when I speed up, and the brakes when I stop hard
> **So that** the car feels alive and I can drive by ear as well as by eye
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Delivers the sound path that applies the rules of T3 and plays nothing when muted.

## Inlined context

> The committed approach: one control-panel screen built from the approved interior design, drawn over a plain dark background in place of the road scene, driven by a small speed-and-turn model that turns the player's controls into speed and curvature. The start screen's window collapses into the centre-screen place of the dashboard; the engine starts when the collapse ends; the engine, the start and the braking sounds follow the sound specification. The road, the scenery and the holes are not drawn in this step; when the scene is added it reads the same speed and curvature values.
>
> — `spec.md §1, committed approach, verbatim` · full text: [spec.md](../spec.md)

>         └── CarMixer.ts      new      buses and limiter, engine loop, start sound, braking sounds
>
> — `sad.md §5, building blocks of this task, abridged` · full text: [sad.md](../sad.md)

> | Audio | the first player action («ПОЇХАЛИ!») unlocks audio; mute follows the saved setting through Phaser's master mute node; car sounds go through the engine bus, the effects bus and the limiter | [ADR-0003](adr/0003-route-car-sounds-through-engine-and-effects-buses-and-a-limiter-inside-phaser.md); `sound-design.md` §11 |
>
> — `sad.md §8, «Audio», verbatim` · full text: [sad.md](../sad.md)

> | Logging | `console.error` only for a failed asset or sound load, naming the file; no `console.info` in the run (the stand-in line in `Boot.beginRun` goes away); 0 errors in 30 s of driving | spec §6; [`docs/architecture-map.md`](../../architecture-map.md) §Conventions |
>
> — `sad.md §8, «Logging», verbatim` · full text: [sad.md](../sad.md)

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

> **Hard rule / risk:** | R1. The bus routing sets `scene.sound.destination` before each sound is created, a Phaser internal that may change in an upgrade, and falls back to flat sound if the browser has no Web Audio | Medium | one function `createBuses(scene)` in `CarMixer.ts` holds all of it; re-test after any Phaser upgrade; log once if the manager is not the Web Audio one | Tech Lead |
>
> — `sad.md §11, R1, verbatim` · full text: [sad.md](../sad.md)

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

## Checklist

- [ ] `createBuses(scene)`: engine bus, effects bus, limiter, falling back to flat sound with one log line when Web Audio is missing — `CarMixer.ts`
- [ ] Engine start sound, then the idle loop whose rate and level follow T3 with 0.15 s ramps — `CarMixer.ts`
- [ ] Braking sounds by class, the engine bus ducked to 60% and back within 0.3 s — `CarMixer.ts`
- [ ] A sound that cannot be loaded is logged once with its file name and skipped — `CarMixer.ts`
- [ ] Mute follows the saved setting through the master mute node; stop everything on pause — `CarMixer.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| muted | no sound is requested and the car works as usual |
| sound file missing | one `console.error` naming the file, the car goes on |
| no Web Audio | flat sound, one log line, no crash |

## Definition of Done

- [ ] in the built game the start sound plays after the shrink and the idle follows (checked by ear on desktop and phone)
- [ ] muted game plays nothing
- [ ] `npm run lint` is clean
- [ ] every Hard Rule inlined above still holds
- [ ] lint clean
