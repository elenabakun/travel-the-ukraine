import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { bestTimeFor } from './best-time';
import { roadQualityWord } from './road-quality';
import { parseRoute } from './route/parse-route';
import { loadRoute } from './route-load';
import { summarise } from './route-summary';

const FILE = 'sosonka-hai.json';
/** The summary of a route file, as the game gets it from loadRoute. */
function summariseRoute(fileName: string, raw: unknown) {
  const loaded = loadRoute(fileName, raw);
  return loaded.ok ? { ok: true as const, route: loaded.summary } : loaded;
}
const first = JSON.parse(readFileSync(join(import.meta.dirname, '../content/routes', FILE), 'utf8')) as Record<string, unknown>;

describe('route summary without an invented genitive (AC-02b)', () => {
  it('refuses a start or finish with no genitive instead of using the plain name', () => {
    const parsed = parseRoute(FILE, first);
    if (!parsed.ok) throw new Error(parsed.error);
    const settlements = parsed.route.settlements.map((s, i) => (i === 0 ? { ...s, ukGenitive: null } : s));
    expect(() => summarise({ ...parsed.route, settlements })).toThrow(/genitive/);
  });
});

describe('route summary derived from the parsed route (AC-22)', () => {
  const result = summariseRoute(FILE, first);

  it('gives the names, length and damage zones of the first route, with no object', () => {
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const { route } = result;
    expect(route.id).toBe('sosonka-hai');
    expect(route.names.from).toEqual({ uk: 'Сосонка', en: 'Sosonka', ukGenitive: 'Сосонки' });
    expect(route.names.to).toEqual({ uk: 'Гай', en: 'Hai', ukGenitive: 'Гаю' });
    expect(route.lengthMetres).toBe(4590);
    expect(route.zones.map((z) => z.level)).toEqual(['good', 'average', 'terrible', 'average', 'good']);
    expect(route.zones.at(-1)?.to).toBe(route.lengthMetres);
  });
  it('gives the road quality word from the damage zones', () => {
    if (!result.ok) throw new Error(result.error);
    expect(roadQualityWord(result.route.zones, result.route.lengthMetres)).toBe('soso');
  });
  it('carries the version the parser computed', () => {
    const parsed = parseRoute(FILE, first);
    if (!result.ok || !parsed.ok) throw new Error('expected acceptance');
    expect(result.route.version).toBe(parsed.route.version);
  });
});

describe('a failed load (AC-14, game side)', () => {
  it('returns an error naming the file and the field, for the console', () => {
    const result = summariseRoute(FILE, { ...first, lanes: undefined });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain(FILE);
      expect(result.error).toContain('lanes');
    }
  });
});

describe('the best run follows the computed version (AC-18)', () => {
  const result = summariseRoute(FILE, first);
  if (!result.ok) throw new Error(result.error);
  const { route } = result;

  it('shows the saved time when the saved version equals the route version', () => {
    expect(bestTimeFor({ time: 123, routeVersion: route.version }, route)).toBe(123);
  });
  it('drops the saved time when the road changed', () => {
    const changed = summariseRoute(FILE, { ...first, lanes: 3 });
    if (!changed.ok) throw new Error(changed.error);
    expect(changed.route.version).not.toBe(route.version);
    expect(bestTimeFor({ time: 123, routeVersion: route.version }, changed.route)).toBeNull();
  });
});
