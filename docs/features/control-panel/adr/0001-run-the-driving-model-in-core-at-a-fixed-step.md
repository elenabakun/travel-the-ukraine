---
status: Accepted
owner: "Tech Lead"
reviewers: ["Product owner"]
updated_at: "2026-12-19"
feature_size: "M"
ticket: "docs/features/control-panel/spec.md §6 (speed and curvature independent of frame rate) and AC-15"
---

# 0001 — Run the driving model in core at a fixed step

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Product owner, Claude (design session)

## Context

The control panel needs a speed and a curvature that come from the player's controls, and `scene-backdrop`, `hazards`, `collision` and `vehicle` will read the very same values. The spec asks that the same controls held for the same time give the same speed and curvature on a 30 and on a 144 frames-per-second device (AC-15), within 0.1 km/h and 0.001 curvature after 10 s. It also says the simulation runs at a fixed step. Nothing in `src/core/` drives a car yet; the start screen's model lives in the shell.

## Decision drivers

- Spec §6: «difference ≤ 0.1 kilometres per hour and ≤ 0.001 curvature after 10 s of the same controls drawn at 30 and at 144 frames per second (the simulation runs at a fixed step)»; default values are named constants with a unit test.
- Spec AC-07: the wheel turns faster the longer the key is held (`docs/engine-and-braking.md` §4) and the curvature is computed from that same wheel value.
- `docs/architecture-map.md` §Conventions: the race scene calls the pure `core` `update(state, controls, dt)` at a fixed step and renders from the state; a new game rule goes in `src/core/` with a Vitest test beside it (repo ADR-0003).
- The speed and curvature are the inputs of `scene-backdrop`, `hazards` and `vehicle`, so the shape of the state is hard to change once they read it.

## Considered options

1. **Pure `update` in `src/core/drive.ts`, stepped by a pure stepper at 0.004 s.** One step changes the speed by at most 0.1 km/h at the proposed brake rate (25 km/h per second × 0.004 s), which is the spec's bound; the frame is capped at 0.1 s, so at most 25 steps run in a frame.
2. **The same model with a step of 1/120 s.** The usual choice and cheaper per frame. At the proposed brake rate one step is 0.21 km/h, so a one-step difference between two frame rates at the end of 10 s breaks the 0.1 km/h bound.
3. **A step of 1/60 s plus an exact partial step for the remainder of the frame.** Fewer steps, exact for linear ramps, but the remainder step makes the model's state depend on the frame boundaries, which later hit detection cannot accept.

## Decision outcome

**Chosen:** Option 1. It is the only option that meets the spec's bound without relying on the frame rate dividing evenly into the step, and it keeps `core` pure and fixed-step as the architecture map says. `SIM_STEP`, the frame cap, the top speed, the gas, brake and coasting rates, the wheel turning and return rates, the lock and the curvature rule are named exported constants, each with a unit test; a further test asserts that the largest rate × `SIM_STEP` is at most 0.1 km/h, so tuning the brake harder is caught.

The state is `{ speed, wheel, curvature, runSeconds, brakeHeld, fullBrakeFrom, steerHeld }` with `Controls` `{ steering −1…1, gas 0…1, brake 0…1 }`. The wheel turns by a rate that grows with the hold and returns to the centre at a fixed rate; the curvature is the wheel share × speed ÷ 160, clamped to −1…1. Brake wins over gas: `update` ignores gas while brake is above 0 (AC-08 is a driving-model test; the input resolver keeps only the steering cancel and the latch). Speed is clamped to 0…160, falls by itself at the coasting rate and stops at exactly 0.

## Consequences

**Positive**
- Every logic acceptance criterion of the driving model (AC-05 to AC-08, AC-12 to AC-15) is a Vitest test with no Phaser.
- The wheel picture and the curvature read the same wheel value, so they cannot disagree.
- The road steps read `speed` and `curvature` from the same state without any change here.

**Negative**
- Up to 25 model steps in one frame; each step is cheap now but the road, hit and traffic rules will make it heavier (SAD §11 R2).
- The step is tied to the brake rate; harder braking fails a unit test until the step is revisited.

**Neutral**
- The state shown on a frame can lag the frame's time by less than one step (4 ms), which is invisible.
- Changing the step later needs a superseding ADR that revisits the 0.1 km/h bound; the step stays fixed. The 0.004 s, the frame cap and the 25-step maximum are derived here from spec §8's «about 4 s» brake, not taken from the spec.

## Links

- Spec: [[../spec.md]] §6, AC-05 to AC-08, AC-12 to AC-15
- SAD: [[../sad.md]] §4, §5, §10 QG-1
- Related ADR: [[0002-gate-the-car-with-one-window-phase-machine-in-the-shell]] (decides when the step loop runs)
