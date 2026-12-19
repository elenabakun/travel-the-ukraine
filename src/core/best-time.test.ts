import { describe, expect, it } from 'vitest';
import { bestTimeFor, formatBestTime } from './best-time';

const route = { version: 'v7' };

describe('best time (AC-03, spec 6.1)', () => {
  it('returns the saved seconds when the version matches', () => {
    expect(bestTimeFor({ time: 187, routeVersion: 'v7' }, route)).toBe(187);
  });
  it('ignores positions and reads the contract record of onboard-computer.md 7.4', () => {
    expect(bestTimeFor({ time: 150, routeVersion: 'v7', positions: [0, 1, 2] }, route)).toBe(150);
  });
  it('returns null for the old {seconds, version} shape', () => {
    expect(bestTimeFor({ seconds: 187, version: 'v7' }, route)).toBeNull();
  });
  it('returns null when the route version differs', () => {
    expect(bestTimeFor({ time: 187, routeVersion: 'v6' }, route)).toBeNull();
  });
  it.each([
    [undefined],
    [null],
    ['187'],
    [{}],
    [{ time: NaN, routeVersion: 'v7' }],
    [{ time: -5, routeVersion: 'v7' }],
    [{ time: 0, routeVersion: 'v7' }],
    [{ time: Infinity, routeVersion: 'v7' }],
    [{ time: '12', routeVersion: 'v7' }],
  ])('returns null for invalid saved value %j', (saved) => {
    expect(bestTimeFor(saved, route)).toBeNull();
  });

  it('formats minutes and seconds, uncapped minutes, and the empty line', () => {
    expect(formatBestTime(187)).toBe('03:07');
    expect(formatBestTime(59.6)).toBe('01:00');
    expect(formatBestTime(5)).toBe('00:05');
    expect(formatBestTime(4503)).toBe('75:03');
    expect(formatBestTime(null)).toBe('—:—');
  });
});
