import { describe, expect, it } from 'vitest';
import { bestTimeFor, formatBestTime } from './best-time';

const route = { version: 'v7' };

describe('best time (AC-03, spec 6.1)', () => {
  it('returns the saved seconds when the version matches', () => {
    expect(bestTimeFor({ seconds: 187, version: 'v7' }, route)).toBe(187);
  });
  it('returns null when the route version differs', () => {
    expect(bestTimeFor({ seconds: 187, version: 'v6' }, route)).toBeNull();
  });
  it.each([
    [undefined],
    [null],
    ['187'],
    [{}],
    [{ seconds: NaN, version: 'v7' }],
    [{ seconds: -5, version: 'v7' }],
    [{ seconds: 0, version: 'v7' }],
    [{ seconds: Infinity, version: 'v7' }],
    [{ seconds: '12', version: 'v7' }],
  ])('returns null for invalid saved value %j', (saved) => {
    expect(bestTimeFor(saved, route)).toBeNull();
  });

  it('formats minutes and seconds, uncapped minutes, and the empty line', () => {
    expect(formatBestTime(187)).toBe('3:07');
    expect(formatBestTime(59.6)).toBe('1:00');
    expect(formatBestTime(4503)).toBe('75:03');
    expect(formatBestTime(null)).toBe('—:—');
  });
});
