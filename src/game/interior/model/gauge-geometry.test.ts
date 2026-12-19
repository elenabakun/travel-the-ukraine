import { describe, expect, it } from 'vitest';
import {
  ARC_END_DEGREES,
  ARC_START_DEGREES,
  GAUGE_MAX_SPEED,
  GREEN_LIMIT,
  YELLOW_LIMIT,
  arcAngle,
  displaySpeed,
  speedColour,
} from './gauge-geometry';

describe('default values', () => {
  it('sweep 144° to 396° for 0…160, colour limits 96 and 128', () => {
    expect(ARC_START_DEGREES).toBe(144);
    expect(ARC_END_DEGREES).toBe(396);
    expect(GAUGE_MAX_SPEED).toBe(160);
    expect(GREEN_LIMIT).toBe(96);
    expect(YELLOW_LIMIT).toBe(128);
  });
});

describe('arcAngle (AC-12)', () => {
  it('maps 0 to 144° and 160 to 396°', () => {
    expect(arcAngle(0)).toBe(144);
    expect(arcAngle(160)).toBe(396);
  });
  it('is linear in between', () => expect(arcAngle(80)).toBe(270));
  it('clamps below 0 and above 160', () => {
    expect(arcAngle(-10)).toBe(144);
    expect(arcAngle(200)).toBe(396);
  });
});

describe('displaySpeed (AC-12)', () => {
  it('rounds to a whole number', () => {
    expect(displaySpeed(96.4)).toBe(96);
    expect(displaySpeed(128.5)).toBe(129);
  });
  it('is clamped to 0…160', () => {
    expect(displaySpeed(-3)).toBe(0);
    expect(displaySpeed(160.4)).toBe(160);
    expect(displaySpeed(999)).toBe(160);
  });
});

describe('speedColour (AC-12): by the number shown, green to and including 96, yellow to and including 128', () => {
  it.each([
    [0, 'green'],
    [96, 'green'],
    [96.4, 'green'],
    [97, 'yellow'],
    [128, 'yellow'],
    [128.4, 'yellow'],
    [128.5, 'red'],
    [129, 'red'],
    [160, 'red'],
  ] as const)('speed %s is %s', (speed, colour) => expect(speedColour(speed)).toBe(colour));
});
