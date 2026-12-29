import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadRoute } from './route-load';
import { warningAhead } from './navigator';
import { roadQualityWord } from './road-quality';

const read = (dir: string, file: string): unknown => JSON.parse(readFileSync(join(import.meta.dirname, '../content', dir, file), 'utf8'));

// The second route of the visual test mode (`?route=second`): a fixture, not a route the game loads on its own.
describe('the second test route (AC-13)', () => {
  const first = loadRoute('sosonka-hai.json', read('routes', 'sosonka-hai.json'));
  const second = loadRoute('second-route.json', read('test-routes', 'second-route.json'));
  if (!first.ok || !second.ok) throw new Error('route');

  it('is valid and gives its own map, with its own villages and zones', () => {
    expect(second.map.path).not.toEqual(first.map.path);
    expect(second.map.villages.map((v) => v.en)).toEqual(['Yar', 'Luka', 'Dub']);
    expect(second.map.terrible).toHaveLength(2);
  });
  it('gives its own warning and its own road word', () => {
    expect(warningAhead(second.map.terrible, 0)).toBe(300);
    expect(roadQualityWord(second.summary.zones, second.summary.lengthMetres)).toBe('bad');
    expect(roadQualityWord(first.summary.zones, first.summary.lengthMetres)).toBe('soso');
  });
});
