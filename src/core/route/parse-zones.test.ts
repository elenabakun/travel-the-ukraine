import { describe, expect, it } from 'vitest';
import { parseRoute } from './parse-route';
import { FIXTURE_FILE, validRaw, type Loose as Raw } from './route-fixture';

const edit = (fn: (raw: Raw) => void): Raw => {
  const raw = validRaw();
  fn(raw);
  return raw;
};
const rejected = (raw: Raw): string => {
  const r = parseRoute(FIXTURE_FILE, raw);
  if (r.ok) throw new Error('expected a rejection');
  return r.error;
};

describe('damage-level zones (AC-07)', () => {
  it('accepts good, average and terrible zones that join and cover the route', () => {
    const r = parseRoute(FIXTURE_FILE, validRaw());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.route.damageZones).toEqual([
      { from: 0, to: 300, level: 'good' },
      { from: 300, to: 500, level: 'average' },
      { from: 500, to: 800, level: 'terrible' },
    ]);
  });
});

describe('damage-level zones: coverage (AC-08)', () => {
  it.each([
    ['a gap between two zones', (r: Raw) => (r.damageZones[1].from = 310), 'damageZones[0]'],
    ['an overlap of two zones', (r: Raw) => (r.damageZones[1].from = 290), 'damageZones[1]'],
    ['zones out of distance order', (r: Raw) => r.damageZones.reverse(), 'damageZones[1]'],
    ['a first zone that does not start at the route start', (r: Raw) => (r.damageZones[0].from = 10), 'damageZones[0]'],
    ['a last zone that ends before the route end', (r: Raw) => (r.damageZones[2].to = 790), 'damageZones[2]'],
    ['a zone that reaches beyond the route end', (r: Raw) => (r.damageZones[2].to = 810), 'damageZones[2]'],
    ['a zone that ends where it starts', (r: Raw) => (r.damageZones[1].to = 300), 'damageZones[1]'],
    ['no zones at all', (r: Raw) => (r.damageZones = []), 'damageZones'],
  ])('rejects %s naming the zone and changing nothing', (_n, fn, field) => {
    const raw = edit(fn);
    const before = JSON.stringify(raw);
    const error = rejected(raw);
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain(field);
    expect(JSON.stringify(raw)).toBe(before);
  });
  it('rejects a missing list of zones and a zone with a missing or unknown field', () => {
    expect(rejected(edit((r) => delete r.damageZones))).toContain('damageZones');
    expect(rejected(edit((r) => delete r.damageZones[1].to))).toContain('damageZones[1].to');
    expect(rejected(edit((r) => (r.damageZones[1].note = 'x')))).toContain('damageZones[1].note');
  });
});

describe('damage-level zones: the list of levels (AC-11)', () => {
  it('refuses an unknown damage level naming the value and the zone', () => {
    const error = rejected(edit((r) => (r.damageZones[1].level = 'awful')));
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain('damageZones[1].level');
    expect(error).toContain('awful');
  });
});
