import { describe, expect, it } from 'vitest';
import type { Route } from './route';
import { damageLevelAt, landscapeAt, settlementAt, stretchAt } from './route-lookup';

const route: Route = {
  id: 'lookup-fixture',
  lanes: 2,
  lengthMetres: 600,
  version: 'r1-test',
  stretches: [
    { from: 0, to: 200, length: 200, turn: 'left', radius: 100, slope: 'up', height: 10 },
    { from: 200, to: 400, length: 200, turn: 'none', radius: null, slope: 'down', height: 8 },
    { from: 400, to: 600, length: 200, turn: 'right', radius: 150, slope: 'none', height: null },
  ],
  damageZones: [
    { from: 0, to: 200, level: 'good' },
    { from: 200, to: 600, level: 'terrible' },
  ],
  landscape: {
    left: [
      { from: 0, to: 200, kind: 'village' },
      { from: 200, to: 600, kind: 'field' },
    ],
    right: [
      { from: 0, to: 200, kind: 'village' },
      { from: 200, to: 400, kind: 'forest' },
      { from: 400, to: 600, kind: 'village' },
    ],
  },
  settlements: [
    { from: 0, to: 200, uk: 'А', en: 'A', ukGenitive: 'А' },
    { from: 400, to: 600, uk: 'Б', en: 'B', ukGenitive: 'Б' },
  ],
};

describe('route lookups by distance (AC-23)', () => {
  it('a range starts at its from and ends before its to', () => {
    expect(stretchAt(route, 199)?.turn).toBe('left');
    expect(stretchAt(route, 200)?.turn).toBe('none');
    expect(damageLevelAt(route, 199)).toBe('good');
    expect(damageLevelAt(route, 200)).toBe('terrible');
  });
  it('a settlement, a damage zone and a landscape zone that start at one distance start at that distance', () => {
    for (const d of [399, 400]) {
      const inSettlement = settlementAt(route, d) !== null;
      expect(inSettlement).toBe(d >= 400);
      expect(landscapeAt(route, 'right', d)?.kind === 'village').toBe(d >= 400);
      expect(stretchAt(route, d)?.from === 400).toBe(d >= 400);
    }
    expect(damageLevelAt(route, 200)).toBe('terrible');
    expect(landscapeAt(route, 'left', 200)?.kind).toBe('field');
  });
  it('answers the landscape per side', () => {
    expect(landscapeAt(route, 'left', 450)?.kind).toBe('field');
    expect(landscapeAt(route, 'right', 450)?.kind).toBe('village');
  });
  it('has no settlement between villages', () => {
    expect(settlementAt(route, 300)).toBeNull();
    expect(settlementAt(route, 0)?.en).toBe('A');
  });
  it('has no answer at the route length or at a negative distance', () => {
    for (const d of [-1, 600, 601]) {
      expect(stretchAt(route, d)).toBeNull();
      expect(damageLevelAt(route, d)).toBeNull();
      expect(landscapeAt(route, 'left', d)).toBeNull();
      expect(settlementAt(route, d)).toBeNull();
    }
  });
});
