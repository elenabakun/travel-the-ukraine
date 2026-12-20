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

describe('landscape zones and village zones (AC-09, AC-10, AC-12)', () => {
  it('gives each side the written zones plus the village zones, covering the route', () => {
    const r = parseRoute(FIXTURE_FILE, validRaw());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.route.landscape.left).toEqual([
      { from: 0, to: 100, kind: 'village' },
      { from: 100, to: 350, kind: 'field' },
      { from: 350, to: 450, kind: 'village' },
      { from: 450, to: 700, kind: 'forest' },
      { from: 700, to: 800, kind: 'village' },
    ]);
    expect(r.route.landscape.right.map((z) => z.kind)).toEqual(['village', 'forest', 'village', 'rows', 'village']);
  });
  it('makes each settlement a village zone of exactly its range on both sides', () => {
    const r = parseRoute(FIXTURE_FILE, validRaw());
    if (!r.ok) throw new Error(r.error);
    for (const side of ['left', 'right'] as const) {
      const villages = r.route.landscape[side].filter((z) => z.kind === 'village');
      expect(villages.map((z) => [z.from, z.to])).toEqual(r.route.settlements.map((s) => [s.from, s.to]));
    }
  });
  it('accepts a side with an avenue and a side with no written zone where villages cover it', () => {
    const raw = edit((r) => {
      r.landscape.left[0].kind = 'avenue';
      r.settlements = [
        { from: 0, to: 400, uk: 'А', en: 'A', ukGenitive: 'А' },
        { from: 400, to: 800, uk: 'Б', en: 'B', ukGenitive: 'Б' },
      ];
      r.landscape = { left: [], right: [] };
    });
    expect(parseRoute(FIXTURE_FILE, raw).ok).toBe(true);
  });
  it.each([
    ['an overlap with a village zone', (r: Raw) => (r.landscape.left[0].from = 90), 'landscape.left[0]', 'left'],
    ['an overlap of two written zones', (r: Raw) => (r.landscape.right[1].from = 340), 'landscape.right[1]', 'right'],
    ['a gap on one side', (r: Raw) => (r.landscape.right[1].to = 690), 'settlements[2]', 'right'],
    ['a zone beyond the end of the route', (r: Raw) => r.landscape.left.push({ from: 800, to: 900, kind: 'field' }), 'landscape.left[2]', 'left'],
    ['written zones out of order', (r: Raw) => r.landscape.left.reverse(), 'landscape.left[1]', 'left'],
  ])('rejects %s naming the side and the zone, changing nothing (AC-10)', (_n, fn, field, side) => {
    const raw = edit(fn);
    const before = JSON.stringify(raw);
    const error = rejected(raw);
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain(field);
    expect(error).toContain(side);
    expect(JSON.stringify(raw)).toBe(before);
  });
  it('rejects a missing landscape, a missing side and a stray field', () => {
    expect(rejected(edit((r) => delete r.landscape))).toContain('landscape');
    expect(rejected(edit((r) => delete r.landscape.right))).toContain('landscape.right');
    expect(rejected(edit((r) => (r.landscape.top = [])))).toContain('landscape.top');
    expect(rejected(edit((r) => (r.landscape.left[0].note = 1)))).toContain('landscape.left[0].note');
  });
});

describe('landscape kinds the game lists (AC-11)', () => {
  it('refuses an unknown landscape kind naming the value and the zone', () => {
    const error = rejected(edit((r) => (r.landscape.right[0].kind = 'swamp')));
    expect(error).toContain('landscape.right[0].kind');
    expect(error).toContain('swamp');
  });
});

describe('settlements (AC-13)', () => {
  it.each([
    ['settlements out of order', (r: Raw) => Object.assign(r.settlements[1], { from: 700, to: 800 }) && Object.assign(r.settlements[2], { from: 350, to: 450 }), 'settlements[2]'],
    ['overlapping settlements', (r: Raw) => (r.settlements[1].from = 90), 'settlements[1]'],
    ['a first settlement that does not begin at the route start', (r: Raw) => (r.settlements[0].from = 5), 'settlements[0]'],
    ['a last settlement that does not end at the route end', (r: Raw) => (r.settlements[2].to = 790), 'settlements[2]'],
    ['a last settlement beyond the route end', (r: Raw) => (r.settlements[2].to = 810), 'settlements[2]'],
    ['a village landscape zone written by hand', (r: Raw) => (r.landscape.left[0].kind = 'village'), 'landscape.left[0]'],
  ])('rejects %s naming the settlement or the zone', (_n, fn, field) => {
    const raw = edit(fn);
    const before = JSON.stringify(raw);
    const error = rejected(raw);
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain(field);
    expect(JSON.stringify(raw)).toBe(before);
  });
});

describe('the version of the parsed route', () => {
  it('is attached to the route and is the version of its driving fields', () => {
    const a = parseRoute(FIXTURE_FILE, validRaw());
    const b = parseRoute(FIXTURE_FILE, edit((r) => (r.settlements[1].en = 'Renamed')));
    const c = parseRoute(FIXTURE_FILE, edit((r) => (r.damageZones[1].level = 'good')));
    if (!a.ok || !b.ok || !c.ok) throw new Error('expected acceptance');
    expect(a.route.version).toMatch(/^r1-[0-9a-f]{14}$/);
    expect(b.route.version).toBe(a.route.version);
    expect(c.route.version).not.toBe(a.route.version);
  });
});
