import { describe, expect, it } from 'vitest';
import { parseRoute } from './parse-route';
import type { Route } from './route';
import { FIXTURE_FILE, validRaw } from './route-fixture';
import { damageLevelAt, landscapeAt, settlementAt, stretchAt } from './route-lookup';

// A parsed file, not a hand-built object: at 350 m a stretch, a settlement (with its village zones on both sides)
// and a damage-level zone all start, and the landscape on both sides changes from the open country to the village.
const raw = validRaw();
raw.damageZones = [
  { from: 0, to: 350, level: 'good' },
  { from: 350, to: 500, level: 'average' },
  { from: 500, to: 800, level: 'terrible' },
];
const parsed = parseRoute(FIXTURE_FILE, raw);
if (!parsed.ok) throw new Error(parsed.error);
const route: Route = parsed.route;
const AT = 350;

describe('route lookups by distance (AC-23)', () => {
  it('a range starts at its from and ends before its to', () => {
    expect(stretchAt(route, 349)?.turn).toBe('none');
    expect(stretchAt(route, 350)?.turn).toBe('right');
    expect(damageLevelAt(route, 349)).toBe('good');
    expect(damageLevelAt(route, 350)).toBe('average');
  });
  it('a settlement, a damage zone and a landscape zone that start at one distance start at that distance', () => {
    expect(settlementAt(route, AT - 1)).toBeNull();
    expect(settlementAt(route, AT)?.en).toBe('Verbivka');
    expect(stretchAt(route, AT - 1)?.from).toBe(150);
    expect(stretchAt(route, AT)?.from).toBe(AT);
    expect(damageLevelAt(route, AT - 1)).toBe('good');
    expect(damageLevelAt(route, AT)).toBe('average');
    expect(landscapeAt(route, 'left', AT - 1)?.kind).toBe('field');
    expect(landscapeAt(route, 'left', AT)?.kind).toBe('village');
    expect(landscapeAt(route, 'right', AT - 1)?.kind).toBe('forest');
    expect(landscapeAt(route, 'right', AT)?.kind).toBe('village');
    expect(landscapeAt(route, 'left', AT)?.from).toBe(AT);
    expect(landscapeAt(route, 'right', AT)?.from).toBe(AT);
  });
  it('answers the landscape per side', () => {
    expect(landscapeAt(route, 'left', 500)?.kind).toBe('forest');
    expect(landscapeAt(route, 'right', 500)?.kind).toBe('rows');
  });
  it('has no settlement between villages', () => {
    expect(settlementAt(route, 300)).toBeNull();
    expect(settlementAt(route, 0)?.en).toBe('Sosonka');
  });
  it('has no answer at the route length or at a negative distance', () => {
    for (const d of [-1, 800, 801]) {
      expect(stretchAt(route, d)).toBeNull();
      expect(damageLevelAt(route, d)).toBeNull();
      expect(landscapeAt(route, 'left', d)).toBeNull();
      expect(settlementAt(route, d)).toBeNull();
    }
  });
});
