import { describe, expect, it } from 'vitest';
import {
  BRAKE_RATE,
  COASTING_RATE,
  CURVATURE_DIVISOR,
  FULL_BRAKE_SECONDS,
  GAS_RATE,
  SIM_STEP,
  TOP_SPEED,
  WHEEL_FULL_LOCK_SECONDS,
  WHEEL_LOCK_TURNS,
  WHEEL_RETURN_RATE,
  WHEEL_SPEED_SLOWDOWN,
  WHEEL_TURN_RATE_END,
  WHEEL_TURN_RATE_START,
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
  it('the full brake lasts 1 s, the length of the brake-scrub sound', () => expect(FULL_BRAKE_SECONDS).toBe(1));
  it('the wheel locks at 0.75 turns each way, so 1.5 turns from lock to lock', () => expect(WHEEL_LOCK_TURNS).toBe(0.75));
  it('the wheel turns at 0.3 turns per second at first and 1.2 turns per second after a 1 s hold', () => {
    expect(WHEEL_TURN_RATE_START).toBe(0.3);
    expect(WHEEL_TURN_RATE_END).toBe(1.2);
    expect(WHEEL_FULL_LOCK_SECONDS).toBe(1);
  });
  it('the hold that grows the rate to the full lock is the one the constants give', () => {
    // angle(t) = start·t + (end − start)·t² / (2·T) reaches the lock exactly at T
    const T = WHEEL_FULL_LOCK_SECONDS;
    expect(WHEEL_TURN_RATE_START * T + ((WHEEL_TURN_RATE_END - WHEEL_TURN_RATE_START) * T * T) / (2 * T)).toBeCloseTo(WHEEL_LOCK_TURNS, 9);
  });
  it('the wheel returns to the centre at 1.5 turns per second and is 40 % slower at the top speed', () => {
    expect(WHEEL_RETURN_RATE).toBe(1.5);
    expect(WHEEL_SPEED_SLOWDOWN).toBe(0.4);
  });
  it('curvature rule divides by 160', () => expect(CURVATURE_DIVISOR).toBe(160));
  it('the fixed step is 0.004 s', () => expect(SIM_STEP).toBe(0.004));
  it('the largest rate times the step is at most 0.1 km/h', () => {
    expect(Math.max(GAS_RATE, BRAKE_RATE, COASTING_RATE) * SIM_STEP).toBeLessThanOrEqual(0.1 + 1e-9);
  });
});

describe('initial state', () => {
  it('stands still with a centred wheel', () => {
    expect(initialDriveState()).toEqual({ speed: 0, distance: 0, wheel: 0, curvature: 0, runSeconds: 0, brakeHeld: 0, fullBrakeFrom: 0, steerHeld: 0 });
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

describe('wheel (AC-07, AC-08, AC-07b)', () => {
  const RIGHT: Controls = { ...IDLE, steering: 1 };
  const LEFT: Controls = { ...IDLE, steering: -1 };

  it('a short tap turns the wheel only a little, and there is no jump', () => {
    const one = update(initialDriveState(), RIGHT, SIM_STEP);
    expect(one.wheel).toBeGreaterThan(0);
    expect(one.wheel).toBeLessThan(0.01);
    expect(run(initialDriveState(), RIGHT, 0.15).wheel).toBeCloseTo(0.0735, 2); // 20° of 270°
  });

  it('the turn grows with the hold: the longer the key, the faster the wheel goes', () => {
    expect(run(initialDriveState(), RIGHT, 0.3).wheel).toBeCloseTo(0.174, 2);
    expect(run(initialDriveState(), RIGHT, 0.5).wheel).toBeCloseTo(0.35, 2);
    expect(run(initialDriveState(), RIGHT, 0.75).wheel).toBeCloseTo(0.6375, 2);
    const early = run(initialDriveState(), RIGHT, 0.1).wheel;
    const late = run(run(initialDriveState(), RIGHT, 0.8), RIGHT, 0.1).wheel - run(initialDriveState(), RIGHT, 0.8).wheel;
    expect(late).toBeGreaterThan(early * 3);
  });

  it('reaches the lock after a 1 s hold and stays there', () => {
    expect(run(initialDriveState(), RIGHT, 0.99).wheel).toBeLessThan(1);
    expect(run(initialDriveState(), RIGHT, 1).wheel).toBe(1);
    expect(run(initialDriveState(), RIGHT, 3).wheel).toBe(1);
    expect(run(initialDriveState(), LEFT, 3).wheel).toBe(-1);
  });

  it('turns slower with the speed: 40 % slower at the top speed', () => {
    const slow = run(at(TOP_SPEED), RIGHT, 1).wheel;
    expect(slow).toBeCloseTo(0.6, 1);
    expect(run(at(80), RIGHT, 0.5).wheel).toBeLessThan(run(at(0), RIGHT, 0.5).wheel);
  });

  it('centred steering brings the wheel back to the centre at 1.5 turns per second: 0.5 s from the lock', () => {
    expect(run(at(50, 1), IDLE, 0.45).wheel).toBeGreaterThan(0);
    expect(run(at(50, 1), IDLE, 0.5).wheel).toBe(0);
    expect(run(at(50, -1), IDLE, 0.5).wheel).toBe(0);
  });

  it('the opposite key first brings the wheel to the centre, then turns it the other way from a fresh hold', () => {
    const toCentre = run(at(0, 1), LEFT, 0.5);
    expect(toCentre.wheel).toBeCloseTo(0, 2);
    const beyond = run(at(0, 1), LEFT, 0.65);
    expect(beyond.wheel).toBeCloseTo(-0.0735, 1);
    expect(beyond.wheel).toBeLessThan(0);
  });

  it('a new press counts its hold from zero, after a release or a change of direction', () => {
    const turned = run(initialDriveState(), RIGHT, 0.8);
    const released = run(turned, IDLE, 0.05);
    expect(released.steerHeld).toBe(0);
    const again = run(released, RIGHT, 0.1);
    expect(again.wheel - released.wheel).toBeCloseTo((0.3 * 0.1 + 0.45 * 0.01) / WHEEL_LOCK_TURNS, 2);
    expect(run(turned, LEFT, 0.01).steerHeld).toBe(0);
  });
});

describe('curvature (AC-07, AC-14)', () => {
  it('is wheel x speed / 160', () => {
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

describe('braking that grows while the key is held (owner, 2026-12-20; sound-design §7)', () => {
  const BRAKE: Controls = { steering: 0, gas: 0, brake: 1 };
  const speeds = (from: number, seconds: number): number[] => {
    const out: number[] = [];
    let s = at(from);
    for (let i = 0; i < Math.round(seconds / SIM_STEP); i++) {
      s = update(s, BRAKE, SIM_STEP);
      out.push(s.speed);
    }
    return out;
  };

  it('a short press only takes speed off at the brake rate', () => {
    const s = run(at(100), BRAKE, 0.4);
    expect(s.speed).toBeCloseTo(100 - 0.4 * BRAKE_RATE, 0);
    const released = run(s, IDLE, 1);
    expect(released.speed).toBeCloseTo(s.speed - COASTING_RATE, 0);
  });

  it('after 0.5 s the braking grows and the car is at 0 exactly when the 1 s sound ends', () => {
    const at05 = run(at(100), BRAKE, 0.5);
    expect(at05.speed).toBeCloseTo(100 - 0.5 * BRAKE_RATE, 0);
    expect(at05.speed).toBeGreaterThan(0);
    const end = run(at(100), BRAKE, 0.5 + FULL_BRAKE_SECONDS + 0.02);
    expect(end.speed).toBe(0);
    expect(run(at(100), BRAKE, 0.5 + FULL_BRAKE_SECONDS - 0.1).speed).toBeGreaterThan(0);
  });

  it('the speed only falls, and falls faster and faster, until it is 0 (from 160 and from 40)', () => {
    for (const from of [160, 40]) {
      const v = speeds(from, 2.2);
      for (let i = 1; i < v.length; i++) expect(v[i]).toBeLessThanOrEqual(v[i - 1] + 1e-9);
      const drop = (a: number, b: number): number => v[a] - v[b];
      // the fall per 0.1 s never shrinks once the full brake has begun (steps of 25 = 0.1 s)
      const begin = Math.round(0.5 / SIM_STEP);
      const win = Math.round(0.1 / SIM_STEP);
      let last = 0;
      for (let i = begin; i + win < Math.round((0.5 + FULL_BRAKE_SECONDS - 0.15) / SIM_STEP); i += win) {
        const d = drop(i, i + win);
        expect(d).toBeGreaterThanOrEqual(last - 1e-6);
        last = d;
      }
      expect(v[v.length - 1]).toBe(0);
    }
  });

  it('below 30 km/h at 0.5 s there is no full brake: the car keeps the brake rate', () => {
    const s = run(at(40), BRAKE, 1.0);
    expect(s.speed).toBeCloseTo(40 - 1.0 * BRAKE_RATE, 0);
    expect(s.speed).toBeGreaterThan(0);
  });

  it('releasing the key during the full brake stops it; a new press starts the count again', () => {
    const mid = run(at(100), BRAKE, 0.9);
    expect(mid.speed).toBeGreaterThan(0);
    const freed = run(mid, IDLE, 0.5);
    expect(freed.brakeHeld).toBe(0);
    expect(freed.speed).toBeCloseTo(mid.speed - 0.5 * COASTING_RATE, 0);
    const again = run(freed, BRAKE, 0.3);
    expect(again.speed).toBeCloseTo(freed.speed - 0.3 * BRAKE_RATE, 0);
  });

  it('brake still wins over gas, and the car never goes below 0', () => {
    const s = run(at(100), { steering: 0, gas: 1, brake: 1 }, 3);
    expect(s.speed).toBe(0);
  });
});

describe('distance driven (navigator AC-02)', () => {
  it('starts at 0', () => {
    expect(initialDriveState().distance).toBe(0);
  });

  it('advances by speed / 3.6 × dt in a fixed step', () => {
    const before = { ...initialDriveState(), speed: 72 };
    const after = update(before, IDLE, SIM_STEP);
    expect(after.distance - before.distance).toBeCloseTo((after.speed / 3.6) * SIM_STEP, 12);
    expect(after.distance).toBeGreaterThan(0);
  });

  it('does not advance at speed 0 or with dt = 0', () => {
    expect(update(initialDriveState(), IDLE, SIM_STEP).distance).toBe(0);
    expect(update({ ...initialDriveState(), speed: 100 }, IDLE, 0).distance).toBe(0);
  });

  it('never decreases, whatever the controls', () => {
    let s = initialDriveState();
    let last = 0;
    const plan: Controls[] = [
      { steering: 0, gas: 1, brake: 0 },
      { steering: 1, gas: 0, brake: 0 },
      { steering: 0, gas: 0, brake: 1 },
      IDLE,
    ];
    for (const c of plan) {
      for (let i = 0; i < 1500; i++) {
        s = update(s, c, SIM_STEP);
        expect(s.distance).toBeGreaterThanOrEqual(last);
        last = s.distance;
      }
    }
    expect(last).toBeGreaterThan(0);
  });
});
