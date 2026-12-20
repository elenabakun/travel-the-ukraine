import { describe, expect, it } from 'vitest';
import {
  PEDAL_PRESS_OFFSET,
  PEDAL_PRESSED_TINT,
  WHEEL_MAX_RADIANS,
  formatRunTime,
  pedalPose,
  wheelRotation,
} from './readouts';

describe('wheel (AC-07, interior-ui.md §5.4)', () => {
  it('the wheel share −1…+1 maps to ±1.25 turns (±450°)', () => {
    expect(WHEEL_MAX_RADIANS).toBeCloseTo(1.25 * 2 * Math.PI, 9);
    expect(wheelRotation(1)).toBeCloseTo((450 * Math.PI) / 180, 9);
    expect(wheelRotation(-1)).toBeCloseTo((-450 * Math.PI) / 180, 9);
    expect(wheelRotation(0)).toBe(0);
    expect(wheelRotation(0.5)).toBeCloseTo(WHEEL_MAX_RADIANS / 2, 9);
  });
  it('never turns past the lock', () => {
    expect(wheelRotation(3)).toBeCloseTo(WHEEL_MAX_RADIANS, 9);
    expect(wheelRotation(-3)).toBeCloseTo(-WHEEL_MAX_RADIANS, 9);
  });
});

describe('pressed pedal (AC-10)', () => {
  it('is drawn 4 px lower and slightly darker', () => {
    expect(PEDAL_PRESS_OFFSET).toBe(4);
    expect(pedalPose(true)).toEqual({ dy: 4, tint: PEDAL_PRESSED_TINT });
    expect(pedalPose(false)).toEqual({ dy: 0, tint: 0xffffff });
    expect(PEDAL_PRESSED_TINT).toBeLessThan(0xffffff);
  });
});

describe('run time (AC-03)', () => {
  it('is mm:ss, 00:00 at the start, whole seconds floored', () => {
    expect(formatRunTime(0)).toBe('00:00');
    expect(formatRunTime(0.99)).toBe('00:00');
    expect(formatRunTime(65.7)).toBe('01:05');
    expect(formatRunTime(3600)).toBe('60:00');
  });
  it('treats a negative or invalid time as 00:00', () => {
    expect(formatRunTime(-3)).toBe('00:00');
    expect(formatRunTime(Number.NaN)).toBe('00:00');
  });
});
