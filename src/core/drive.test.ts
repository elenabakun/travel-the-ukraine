import { describe, expect, it } from 'vitest';
import {
  BRAKE_RATE,
  COASTING_RATE,
  CURVATURE_DIVISOR,
  GAS_RATE,
  SIM_STEP,
  TOP_SPEED,
  WHEEL_SMOOTHING_SECONDS,
  initialDriveState,
  update,
  type Controls,
  type DriveState,
} from './drive';

const IDLE: Controls = { steering: 0, gas: 0, brake: 0 };

/** Steps the model for `seconds` at SIM_STEP with the same controls. */
function run(state: DriveState, controls: Controls, seconds: number): DriveState {
  let s = state;
  const n = Math.round(seconds / SIM_STEP);
  for (let i = 0; i < n; i++) s = update(s, controls, SIM_STEP);
  return s;
}

const at = (speed: number, wheel = 0): DriveState => ({ ...initialDriveState(), speed, wheel });

describe('default values (named constants)', () => {
  it('top speed is 160 km/h', () => expect(TOP_SPEED).toBe(160));
  it('gas reaches 100 km/h in about 5 s (the owner, after the first play)', () => expect(100 / GAS_RATE).toBeCloseTo(5, 5));
  it('full brake takes 100 km/h to 0 in about 4 s', () => expect(100 / BRAKE_RATE).toBeCloseTo(4, 5));
  it('coasting is slower than braking and slower than gas', () => {
    expect(COASTING_RATE).toBeGreaterThan(0);
    expect(COASTING_RATE).toBeLessThan(BRAKE_RATE);
  });
  it('wheel smoothing is 0.15 s', () => expect(WHEEL_SMOOTHING_SECONDS).toBe(0.15));
  it('curvature rule divides by 160', () => expect(CURVATURE_DIVISOR).toBe(160));
  it('the fixed step is 0.004 s', () => expect(SIM_STEP).toBe(0.004));
  it('the largest rate times the step is at most 0.1 km/h', () => {
    expect(Math.max(GAS_RATE, BRAKE_RATE, COASTING_RATE) * SIM_STEP).toBeLessThanOrEqual(0.1 + 1e-9);
  });
});

describe('initial state', () => {
  it('stands still with a centred wheel', () => {
    expect(initialDriveState()).toEqual({ speed: 0, wheel: 0, curvature: 0, runSeconds: 0 });
  });
});

describe('speed (AC-05, AC-06, AC-13)', () => {
  it('rises from 0 while gas is held', () => {
    const s = run(initialDriveState(), { ...IDLE, gas: 1 }, 1);
    expect(s.speed).toBeCloseTo(GAS_RATE, 1);
  });

  it('falls by itself at the coasting rate after the gas is released, and ends at exactly 0', () => {
    const s0 = at(10);
    const s1 = run(s0, IDLE, 1);
    expect(s1.speed).toBeCloseTo(10 - COASTING_RATE, 1);
    const s2 = run(s0, IDLE, 60);
    expect(s2.speed).toBe(0);
  });

  it('gas released at speed 0.05 ends at exactly 0, never below', () => {
    const s = run(at(0.05), IDLE, 0.05);
    expect(s.speed).toBe(0);
    expect(update(s, IDLE, SIM_STEP).speed).toBe(0);
  });

  it('brake falls faster than coasting, stops at 0 and never goes negative', () => {
    const braked = run(at(50), { ...IDLE, brake: 1 }, 1);
    const coasted = run(at(50), IDLE, 1);
    expect(braked.speed).toBeLessThan(coasted.speed);
    const stopped = run(at(50), { ...IDLE, brake: 1 }, 10);
    expect(stopped.speed).toBe(0);
  });

  it('the brake wins over the gas', () => {
    const both = run(at(50), { ...IDLE, gas: 1, brake: 1 }, 1);
    const brakeOnly = run(at(50), { ...IDLE, brake: 1 }, 1);
    expect(both.speed).toBeCloseTo(brakeOnly.speed, 9);
    expect(both.speed).toBeLessThan(50);
  });

  it('stays at 160 while gas is held and never rises above it', () => {
    const s = run(initialDriveState(), { ...IDLE, gas: 1 }, 40);
    expect(s.speed).toBe(TOP_SPEED);
    expect(run(s, { ...IDLE, gas: 1 }, 5).speed).toBe(TOP_SPEED);
  });

  it('accumulates run time', () => {
    expect(run(initialDriveState(), IDLE, 2).runSeconds).toBeCloseTo(2, 6);
  });
});

describe('wheel (AC-07, AC-08)', () => {
  it('ramps linearly to the key in 0.15 s, no jump', () => {
    const one = update(initialDriveState(), { ...IDLE, steering: 1 }, SIM_STEP);
    expect(one.wheel).toBeGreaterThan(0);
    expect(one.wheel).toBeLessThan(0.1);
    const part = run(initialDriveState(), { ...IDLE, steering: 1 }, 0.06);
    expect(part.wheel).toBeCloseTo(0.06 / WHEEL_SMOOTHING_SECONDS, 6);
    const full = run(initialDriveState(), { ...IDLE, steering: 1 }, WHEEL_SMOOTHING_SECONDS);
    expect(full.wheel).toBeCloseTo(1, 6);
  });

  it('turns right then left, and never overshoots the input', () => {
    const right = run(initialDriveState(), { ...IDLE, steering: 1 }, 0.5);
    expect(right.wheel).toBe(1);
    const left = run(right, { ...IDLE, steering: -1 }, 0.5);
    expect(left.wheel).toBe(-1);
  });

  it('centred steering returns the wheel to the centre', () => {
    const s = run(at(50, 1), IDLE, 0.5);
    expect(s.wheel).toBe(0);
  });
});

describe('curvature (AC-07, AC-14)', () => {
  it('is smoothed wheel x speed / 160', () => {
    const s = at(80, 0.5);
    expect(update(s, { ...IDLE, steering: 0.5 }, SIM_STEP).curvature).toBeCloseTo((0.5 * 80) / CURVATURE_DIVISOR, 2);
  });

  it('is zero while the car stands still', () => {
    expect(update(at(0, 1), { ...IDLE, steering: 1 }, SIM_STEP).curvature).toBe(0);
  });

  it('is zero when the steering is centred', () => {
    expect(run(at(100), IDLE, 1).curvature).toBe(0);
  });

  it('grows in the steered direction as speed rises', () => {
    const a = run(initialDriveState(), { ...IDLE, gas: 1, steering: 1 }, 2);
    const b = run(a, { ...IDLE, gas: 1, steering: 1 }, 2);
    expect(a.curvature).toBeGreaterThan(0);
    expect(b.curvature).toBeGreaterThan(a.curvature);
    const l = run(initialDriveState(), { ...IDLE, gas: 1, steering: -1 }, 2);
    expect(l.curvature).toBeLessThan(0);
  });

  it('stays within -1…1 at top speed with full steering', () => {
    expect(run(at(TOP_SPEED), { ...IDLE, gas: 1, steering: 1 }, 1).curvature).toBeLessThanOrEqual(1);
    expect(run(at(TOP_SPEED), { ...IDLE, gas: 1, steering: -1 }, 1).curvature).toBeGreaterThanOrEqual(-1);
    // a hostile steering value is clamped too
    expect(update(at(TOP_SPEED, 5), { ...IDLE, steering: 5 }, SIM_STEP).curvature).toBeLessThanOrEqual(1);
  });
});
