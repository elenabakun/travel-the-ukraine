import { describe, expect, it } from 'vitest';
import { initialDriveState, SIM_STEP, update, type Controls } from './drive';
import { FRAME_CAP, MAX_STEPS_PER_FRAME, advance } from './stepper';

/** Drives the model for `seconds` of wall time drawn at `fps`, through the stepper. */
function drive(controls: Controls, seconds: number, fps: number) {
  let state = initialDriveState();
  let rest = 0;
  const frames = Math.round(seconds * fps);
  for (let i = 0; i < frames; i++) {
    const r = advance(rest, 1 / fps);
    rest = r.remainder;
    for (let k = 0; k < r.steps; k++) state = update(state, controls, SIM_STEP);
  }
  return state;
}

describe('default values', () => {
  it('frame cap is 0.1 s', () => expect(FRAME_CAP).toBe(0.1));
  it('at most 25 steps per frame', () => expect(MAX_STEPS_PER_FRAME).toBe(25));
  it('the cap holds exactly the maximum steps', () => expect(FRAME_CAP / SIM_STEP).toBeCloseTo(MAX_STEPS_PER_FRAME, 9));
});

describe('advance', () => {
  it('frame time 0 or negative gives no step and no error', () => {
    expect(advance(0, 0)).toEqual({ steps: 0, remainder: 0 });
    expect(advance(0.001, -1)).toEqual({ steps: 0, remainder: 0.001 });
  });

  it('a frame of 1 s is capped to 0.1 s, so at most 25 steps', () => {
    expect(advance(0, 1).steps).toBe(25);
  });

  it('carries the remainder to the next frame', () => {
    const a = advance(0, 0.006);
    expect(a.steps).toBe(1);
    expect(a.remainder).toBeCloseTo(0.002, 9);
    const b = advance(a.remainder, 0.006);
    expect(b.steps).toBe(2);
    expect(b.remainder).toBeCloseTo(0, 9);
  });

  it('does not lose a step to rounding on exact multiples', () => {
    expect(advance(0, 3 * SIM_STEP).steps).toBe(3);
  });
});

describe('frame-rate independence (AC-15)', () => {
  it('10 s of the same controls at 30 and at 144 fps differ by ≤ 0.1 km/h and ≤ 0.001 curvature', () => {
    const controls: Controls = { steering: 1, gas: 1, brake: 0 };
    const slow = drive(controls, 10, 30);
    const fast = drive(controls, 10, 144);
    expect(Math.abs(slow.speed - fast.speed)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(slow.curvature - fast.curvature)).toBeLessThanOrEqual(0.001);
    expect(slow.speed).toBeGreaterThan(50);
  });
});
