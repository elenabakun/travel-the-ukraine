---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-19"
feature_size: "M"
ticket: "docs/features/control-panel/spec.md AC-16 to AC-18b; docs/sound-design.md §1 G4, §11"
---

# 0003 — Route car sounds through engine and effects buses and a limiter inside Phaser

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Product owner, Claude (design session)

## Context

This feature adds the first car sounds: the engine start, the engine loop whose pitch follows the speed and whose level follows the gas, and the braking sounds. `docs/sound-design.md` §11 asks for two buses, engine and effects, into a master limiter, and G4 says the engine bus drops to 60% while a hit or brake sound plays and returns within 0.3 s. Every later sound step (holes, crashes, traffic, the dog) will play through the path chosen now. Phaser 4.3.0 builds each sound's output from `manager.destination` when the sound is created (`node_modules/phaser/src/sound/webaudio/WebAudioSound.js`, lines 234–248), and ends in a master mute node, a master volume node and the speakers; the saved mute setting already drives that master mute node.

## Decision drivers

- `docs/sound-design.md` G4 and §11: two buses, a limiter, a ducking of the engine bus, effects at 1.4× the engine level.
- Spec AC-18: a muted game plays nothing, and AC-18b: the start press is the gesture that unlocks audio.
- Spec AC-16, AC-17: pitch and level follow the speed and gas; braking sounds follow the braking class.
- The one-weekend budget: prefer framework subsystems to hand-built ones (`docs/architecture-map.md` §Constraints).

## Considered options

1. **Buses and a limiter inside Phaser's graph.** The mixer creates an engine gain node, an effects gain node and a `DynamicsCompressorNode` on Phaser's own audio context, with the limiter feeding Phaser's master mute node. Before each car sound is created `manager.destination` points to the right bus, and is restored afterwards.
2. **Phaser sounds only, buses as arithmetic.** No extra nodes; each sound's volume is its gain × a bus level × the duck, set every frame. Simple, but there is no limiter and one must be retrofitted through every sound call later.
3. **An own Web Audio graph for the car sounds.** The decoded buffers from Phaser's cache are played by a separate graph with its own ramps. Most control, but two audio paths with mute, unlock and pause wired twice.

## Decision outcome

**Chosen:** Option 1. It delivers §11 and G4 exactly, keeps mute (AC-18) and the unlock (AC-18b) on Phaser's existing path, and smooths the gas change (100% with gas, 45% without, over 0.15 s) and the duck with ordinary `setTargetAtTime` ramps on gain nodes that we own. The pure rules — engine rate 0.75 + 1.25 × speed ÷ 160, bus targets, the braking class by 0.5 s held and the 30 and 100 km/h limits, and choosing a file from a set without repeating the last — live in `src/core/car-sound.ts`; the shell's `CarMixer.ts` only applies them. All of the destination handling sits in one function, `createBuses(scene)`. Menu sounds keep Phaser's default destination.

## Consequences

**Positive**
- Later sound steps add sounds to a bus and need no routing work.
- The limiter protects the sum of the engine and 1.4× effects, as G4 requires.
- The rules are unit-tested without Phaser or Web Audio.

**Negative**
- It depends on a Phaser internal (`destination` read at sound creation); a Phaser upgrade must re-test it (SAD §11 R1).
- Without Web Audio (HTML5 audio fallback) there are no buses and the sounds play flat.

**Neutral**
- `core` still never plays a sound; it only returns targets and classes.
- Moving to option 3 later would replace `CarMixer.ts` and `createBuses` but not `car-sound.ts`.

## Links

- Spec: [[../spec.md]] AC-16 to AC-18b
- SAD: [[../sad.md]] §4, §5, §8, §11 R1
- Related ADR: [[0002-gate-the-car-with-one-window-phase-machine-in-the-shell]] (the mixer stops and restarts the engine on phase changes)
