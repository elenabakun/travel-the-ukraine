import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARC_SAMPLE_ANGLE, SIMPLIFY_SHARE, buildRouteMap } from './route-map';
import { parseRoute } from './route/parse-route';
import { FIXTURE_FILE, validRaw, type Loose } from './route/route-fixture';
import { bounds, totalLength } from './polyline';
import type { Route } from './route/route';

const build = (raw: Loose): Route => {
  const r = parseRoute(FIXTURE_FILE, raw);
  if (!r.ok) throw new Error(r.error);
  return r.route;
};

describe('constants', () => {
  it('pins the default values', () => {
    expect(SIMPLIFY_SHARE).toBe(0.02);
    expect(ARC_SAMPLE_ANGLE).toBeCloseTo(Math.PI / 36, 12);
  });
});

describe('buildRouteMap', () => {
  it('builds the identical map twice for the same route', () => {
    expect(buildRouteMap(build(validRaw()))).toEqual(buildRouteMap(build(validRaw())));
  });

  it('runs A to B horizontally with A on the left', () => {
    const map = buildRouteMap(build(validRaw()));
    const a = map.path[0]!;
    const b = map.path[map.path.length - 1]!;
    expect(b.y).toBeCloseTo(a.y, 6);
    expect(b.x).toBeGreaterThan(a.x);
  });

  it('keeps the first and the last point and a path longer than the straight line', () => {
    const map = buildRouteMap(build(validRaw()));
    expect(map.path.length).toBeGreaterThanOrEqual(2);
    expect(totalLength(map.path)).toBeGreaterThan(bounds(map.path).width * 0.99);
  });

  it('ignores climbs: other slopes and heights give the same path', () => {
    const flat = validRaw();
    for (const s of flat.stretches) s.climb = { slope: 'none' };
    expect(buildRouteMap(build(flat)).path).toEqual(buildRouteMap(build(validRaw())).path);
  });

  it('gives a second route with other stretches its own shape', () => {
    const other = validRaw();
    other.stretches[0].bend = { turn: 'right', radius: 120 };
    expect(buildRouteMap(build(other)).path).not.toEqual(buildRouteMap(build(validRaw())).path);
  });

  it('bends a left stretch and a right stretch to opposite sides', () => {
    const left = validRaw();
    left.stretches = [
      { length: 200, bend: { turn: 'none' }, climb: { slope: 'none' } },
      { length: 300, bend: { turn: 'left', radius: 100 }, climb: { slope: 'none' } },
      { length: 200, bend: { turn: 'none' }, climb: { slope: 'none' } },
    ];
    left.damageZones = [{ from: 0, to: 700, level: 'good' }];
    left.settlements = [
      { from: 0, to: 100, uk: 'Сосонка', en: 'Sosonka', ukGenitive: 'Сосонки' },
      { from: 600, to: 700, uk: 'Гай', en: 'Hai', ukGenitive: 'Гаю' },
    ];
    left.landscape = { left: [{ from: 100, to: 600, kind: 'field' }], right: [{ from: 100, to: 600, kind: 'forest' }] };
    const right = structuredClone(left);
    right.stretches[1].bend.turn = 'right';
    const lm = buildRouteMap(build(left)).path;
    const rm = buildRouteMap(build(right)).path;
    const mid = (p: typeof lm) => p[Math.floor(p.length / 2)]!.y;
    expect(Math.sign(mid(lm))).toBe(-Math.sign(mid(rm)));
  });

  it('maps zones to fractions d / length and follows a changed zone', () => {
    const base = buildRouteMap(build(validRaw()));
    expect(base.zones).toEqual([
      { level: 'good', f0: 0, f1: 300 / 800 },
      { level: 'average', f0: 300 / 800, f1: 500 / 800 },
      { level: 'terrible', f0: 500 / 800, f1: 1 },
    ]);
    expect(base.terrible).toEqual([{ from: 500, to: 800, f0: 500 / 800, f1: 1 }]);
    const changed = validRaw();
    changed.damageZones = [
      { from: 0, to: 400, level: 'good' },
      { from: 400, to: 500, level: 'average' },
      { from: 500, to: 800, level: 'terrible' },
    ];
    expect(buildRouteMap(build(changed)).zones).not.toEqual(base.zones);
    expect(buildRouteMap(build(changed)).path).toEqual(base.path);
  });

  it('gives the village fractions with both names and the field zones with their side', () => {
    const map = buildRouteMap(build(validRaw()));
    expect(map.villages).toHaveLength(3);
    expect(map.villages[1]).toEqual({
      f0: 350 / 800,
      fMid: 400 / 800,
      f1: 450 / 800,
      uk: 'Вербівка',
      en: 'Verbivka',
    });
    expect(map.fields).toEqual([{ side: 'left', f0: 100 / 800, f1: 350 / 800 }]);
  });

  it('reads only the first level of the route: a route carrying anything else gives the same map', () => {
    const route = build(validRaw());
    const withObjects = { ...route, objects: [{ at: 120, kind: 'hole' }, { at: 480, kind: 'hump' }] };
    expect(buildRouteMap(withObjects)).toEqual(buildRouteMap(route));
  });

  it('builds a route with only the start and the finish villages, no terrible zone and no field zone, with no error', () => {
    const raw = validRaw();
    raw.settlements.splice(1, 1);
    raw.damageZones = [{ from: 0, to: 800, level: 'good' }];
    raw.landscape = {
      left: [{ from: 100, to: 700, kind: 'forest' }],
      right: [{ from: 100, to: 700, kind: 'rows' }],
    };
    const map = buildRouteMap(build(raw));
    expect(map.villages.map((v) => v.en)).toEqual(['Sosonka', 'Hai']);
    expect(map.terrible).toEqual([]);
    expect(map.fields).toEqual([]);
  });

  it('draws a straight route as a horizontal line', () => {
    const raw = validRaw();
    for (const s of raw.stretches) s.bend = { turn: 'none' };
    const map = buildRouteMap(build(raw));
    for (const p of map.path) expect(p.y).toBeCloseTo(0, 6);
  });

  it('does not rotate or produce NaN when start and finish coincide', () => {
    const raw = validRaw();
    raw.stretches = [
      { length: 400, bend: { turn: 'left', radius: 400 / (2 * Math.PI) }, climb: { slope: 'none' } },
      { length: 400, bend: { turn: 'left', radius: 400 / (2 * Math.PI) }, climb: { slope: 'none' } },
    ];
    const map = buildRouteMap(build(raw));
    for (const p of map.path) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
    }
  });

  it('builds the real first route', () => {
    const r = parseRoute('sosonka-hai.json', JSON.parse(readFileSync(join(import.meta.dirname, '../content/routes/sosonka-hai.json'), 'utf8')));
    if (!r.ok) throw new Error(r.error);
    const map = buildRouteMap(r.route);
    expect(map.path.length).toBeGreaterThan(2);
    expect(map.lengthMetres).toBe(r.route.lengthMetres);
  });
});
