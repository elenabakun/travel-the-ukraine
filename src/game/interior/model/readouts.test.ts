import { describe, expect, it } from 'vitest';
import {
  PEDAL_PRESS_OFFSET,
  PEDAL_PRESSED_TINT,
  WHEEL_MAX_RADIANS,
  formatCurvature,
  formatRunTime,
  pedalPose,
  readoutBar,
  wheelRotation,
} from './readouts';

describe('wheel (AC-07, interior-ui.md §5.4)', () => {
  it('steer −1…+1 maps to −0.5…+0.5 rad', () => {
    expect(WHEEL_MAX_RADIANS).toBe(0.5);
    expect(wheelRotation(1)).toBe(0.5);
    expect(wheelRotation(-1)).toBe(-0.5);
    expect(wheelRotation(0)).toBe(0);
    expect(wheelRotation(0.5)).toBe(0.25);
  });
  it('never turns past ±0.5 rad', () => {
    expect(wheelRotation(3)).toBe(0.5);
    expect(wheelRotation(-3)).toBe(-0.5);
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

describe('curvature readout (AC-14)', () => {
  it('shows a signed value with two decimals, 0.00 for no turn', () => {
    expect(formatCurvature(0)).toBe('0.00');
    expect(formatCurvature(0.424)).toBe('+0.42');
    expect(formatCurvature(-0.424)).toBe('-0.42');
    expect(formatCurvature(-0.001)).toBe('0.00');
  });
  it('the bar is empty at curvature 0 and full to the steered side at ±1', () => {
    expect(readoutBar(0, 200)).toEqual({ x: 0, w: 0 });
    expect(readoutBar(1, 200)).toEqual({ x: 0, w: 100 });
    expect(readoutBar(-1, 200)).toEqual({ x: -100, w: 100 });
    expect(readoutBar(0.5, 200)).toEqual({ x: 0, w: 50 });
  });
  it('never goes beyond the hardest turn', () => {
    expect(readoutBar(5, 200)).toEqual({ x: 0, w: 100 });
    expect(readoutBar(-5, 200)).toEqual({ x: -100, w: 100 });
  });
});
