import { describe, expect, it, vi } from 'vitest';
import { loadRoute } from './route-load';
import { aheadRows, terribleStretches, warningAhead } from './navigator';
import { pointAtFraction, slice } from './polyline';
import { roadQualityWord } from './road-quality';
import { buildRouteMap } from './route-map';
import { FIXTURE_FILE, validRaw } from './route/route-fixture';
import { SIM_STEP, initialDriveState, update } from './drive';

// the real buildRouteMap, wrapped at module level: a call from any code, in the test or not, is counted
vi.mock('./route-map', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./route-map')>();
  return { ...actual, buildRouteMap: vi.fn(actual.buildRouteMap) };
});

describe('loadRoute', () => {
  it('rejects a stretch of zero length with the route checks message and builds no map', () => {
    const build = vi.fn(buildRouteMap);
    const raw = validRaw();
    raw.stretches[0].length = 0;
    const r = loadRoute(FIXTURE_FILE, raw, build);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain(FIXTURE_FILE);
    expect(build).toHaveBeenCalledTimes(0);
  });

  it('rejects a negative stretch length and a village beyond the end, with no map', () => {
    const build = vi.fn(buildRouteMap);
    const neg = validRaw();
    neg.stretches[1].length = -5;
    const far = validRaw();
    far.settlements[2].to = 900;
    expect(loadRoute(FIXTURE_FILE, neg, build).ok).toBe(false);
    expect(loadRoute(FIXTURE_FILE, far, build).ok).toBe(false);
    expect(build).toHaveBeenCalledTimes(0);
  });

  it('builds the map once for a valid route and 0 more times across a simulated run', () => {
    vi.mocked(buildRouteMap).mockClear();
    const r = loadRoute(FIXTURE_FILE, validRaw());
    expect(r.ok).toBe(true);
    expect(buildRouteMap).toHaveBeenCalledTimes(1);
    let s = initialDriveState();
    const loaded = r.ok ? r : null;
    if (loaded === null) return;
    const { map, route } = loaded;
    for (let i = 0; i < 2000; i++) {
      s = update(s, { steering: 0, gas: 1, brake: 0 }, SIM_STEP);
      // the navigator work of one frame, on the loaded map
      warningAhead(map.terrible, s.distance);
      aheadRows(route, terribleStretches(route.damageZones), s.distance);
      pointAtFraction(map.path, s.distance / map.lengthMetres, map.lengths);
      slice(map.path, 0, s.distance / map.lengthMetres, map.lengths);
    }
    expect(s.distance).toBeGreaterThan(0);
    expect(buildRouteMap).toHaveBeenCalledTimes(1);
  });

  it('carries the summary, the parsed route and the map', () => {
    const r = loadRoute(FIXTURE_FILE, validRaw());
    if (!r.ok) throw new Error(r.error);
    expect(r.summary.lengthMetres).toBe(800);
    expect(r.route.stretches).toHaveLength(4);
    expect(r.map.lengthMetres).toBe(800);
  });

  it('gives a second route its own map with no code change', () => {
    const other = validRaw();
    other.stretches[0].bend = { turn: 'right', radius: 90 };
    other.damageZones = [{ from: 0, to: 800, level: 'terrible' }];
    const a = loadRoute(FIXTURE_FILE, validRaw());
    const b = loadRoute(FIXTURE_FILE, other);
    if (!a.ok || !b.ok) throw new Error('route');
    expect(b.map.path).not.toEqual(a.map.path);
    expect(b.map.zones).toEqual([{ level: 'terrible', f0: 0, f1: 1 }]);
  });
});

describe('a changed zone moves the colours, the warning and the road word together (AC-05)', () => {
  const load = (raw: ReturnType<typeof validRaw>) => {
    const r = loadRoute(FIXTURE_FILE, raw);
    if (!r.ok) throw new Error(r.error);
    return r;
  };
  const view = (r: ReturnType<typeof load>) => ({
    colours: r.map.zones.map((z) => z.level),
    warning: warningAhead(r.map.terrible, 200),
    word: roadQualityWord(r.summary.zones, r.summary.lengthMetres),
  });

  it('follows the damage level of a zone', () => {
    const base = view(load(validRaw()));
    const better = validRaw();
    better.damageZones[2].level = 'good';
    const after = view(load(better));
    expect(base.colours).toEqual(['good', 'average', 'terrible']);
    expect(base.warning).toBe(300);
    expect(base.word).toBe('soso');
    expect(after.colours).toEqual(['good', 'average', 'good']);
    expect(after.warning).toBeNull();
    expect(after.word).toBe('good');
  });

  it('follows the distance range of a zone', () => {
    const moved = validRaw();
    moved.damageZones[1].to = 600;
    moved.damageZones[2].from = 600;
    expect(load(moved).map.terrible[0]!.from).toBe(600);
    expect(warningAhead(load(moved).map.terrible, 200)).toBe(400);
  });
});
