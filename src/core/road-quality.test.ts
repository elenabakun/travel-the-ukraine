import { describe, expect, it } from 'vitest';
import { roadQualityWord, TERRIBLE_SHARE_GOOD, TERRIBLE_SHARE_SOSO, type DamageZone } from './road-quality';

const L = 1000;
const terrible = (metres: number): DamageZone[] => [
  { from: 0, to: L - metres, level: 'good' },
  { from: L - metres, to: L, level: 'terrible' },
];

describe('road quality word (AC-02)', () => {
  it('has the default limits as named constants', () => {
    expect(TERRIBLE_SHARE_GOOD).toBe(0.15);
    expect(TERRIBLE_SHARE_SOSO).toBe(0.4);
  });

  it.each([
    [0, 'good'],
    [149, 'good'],
    [150, 'soso'],
    [399, 'soso'],
    [400, 'bad'],
    [1000, 'bad'],
  ] as const)('%i terrible metres of 1000 gives %s', (metres, word) => {
    expect(roadQualityWord(terrible(metres), L)).toBe(word);
  });

  it('adds the lengths of several terrible zones and ignores other levels', () => {
    const zones: DamageZone[] = [
      { from: 0, to: 100, level: 'terrible' },
      { from: 100, to: 600, level: 'average' },
      { from: 600, to: 750, level: 'terrible' },
      { from: 750, to: 1000, level: 'good' },
    ];
    expect(roadQualityWord(zones, L)).toBe('soso');
  });
});
