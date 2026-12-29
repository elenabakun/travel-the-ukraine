import { describe, expect, it, vi } from 'vitest';
import { loadRoute } from './route-load';
import { buildRouteMap } from './route-map';
import { FIXTURE_FILE, validRaw } from './route/route-fixture';
import { SIM_STEP, initialDriveState, update } from './drive';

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
    const build = vi.fn(buildRouteMap);
    const r = loadRoute(FIXTURE_FILE, validRaw(), build);
    expect(r.ok).toBe(true);
    expect(build).toHaveBeenCalledTimes(1);
    let s = initialDriveState();
    for (let i = 0; i < 2000; i++) s = update(s, { steering: 0, gas: 1, brake: 0 }, SIM_STEP);
    expect(build).toHaveBeenCalledTimes(1);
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
