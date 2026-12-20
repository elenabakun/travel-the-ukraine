import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FLAT_STRAIGHT_LIMIT, type Route } from './route';
import { parseRoute } from './parse-route';
import { settlementAt, stretchAt } from './route-lookup';

const FILE = join(import.meta.dirname, '../../content/routes/sosonka-hai.json');
const load = (): Route => {
  const r = parseRoute('sosonka-hai.json', JSON.parse(readFileSync(FILE, 'utf8')));
  if (!r.ok) throw new Error(r.error);
  return r.route;
};

describe('the first route, sosonka-hai (AC-16, AC-21)', () => {
  const route = load();

  it('is the same on two loads (AC-16)', () => {
    expect(load()).toEqual(load());
  });
  it('is between 3 and 5 kilometres long and at most 20 kilobytes', () => {
    expect(route.lengthMetres).toBeGreaterThanOrEqual(3000);
    expect(route.lengthMetres).toBeLessThanOrEqual(5000);
    expect(statSync(FILE).size).toBeLessThanOrEqual(20 * 1024);
  });
  it('has the place names in both languages, a start, a finish and a settlement between', () => {
    expect(route.id).toBe('sosonka-hai');
    expect(route.settlements.length).toBeGreaterThanOrEqual(3);
    expect(route.settlements[0]).toMatchObject({ uk: 'Сосонка', en: 'Sosonka', ukGenitive: 'Сосонки' });
    expect(route.settlements.at(-1)).toMatchObject({ uk: 'Гай', en: 'Hai', ukGenitive: 'Гаю' });
    for (const s of route.settlements) expect(s.uk && s.en).toBeTruthy();
  });
  it('holds a good, an average and a terrible damage-level zone', () => {
    expect(new Set(route.damageZones.map((z) => z.level))).toEqual(new Set(['good', 'average', 'terrible']));
  });
  it('holds fields, forest, an avenue and roadside rows on its sides', () => {
    const kinds = new Set([...route.landscape.left, ...route.landscape.right].map((z) => z.kind));
    for (const kind of ['field', 'forest', 'avenue', 'rows', 'village'] as const) expect(kinds.has(kind)).toBe(true);
  });
  it('holds left and right bends of different sharpness, a straight, a climb and a drop', () => {
    const turns = (t: string) => new Set(route.stretches.filter((s) => s.turn === t).map((s) => s.radius));
    expect(turns('left').size).toBeGreaterThan(1);
    expect(turns('right').size).toBeGreaterThan(1);
    expect(route.stretches.some((s) => s.turn === 'none')).toBe(true);
    expect(route.stretches.some((s) => s.slope === 'up')).toBe(true);
    expect(route.stretches.some((s) => s.slope === 'down')).toBe(true);
  });
  it('has a run of straight-and-flat stretches within the limit', () => {
    const plain = route.stretches.filter((s) => s.turn === 'none' && s.slope === 'none');
    expect(plain.length).toBeGreaterThan(0);
    expect(Math.max(...plain.map((s) => s.length))).toBeLessThanOrEqual(FLAT_STRAIGHT_LIMIT);
    // Consecutive straight-and-flat stretches add up: the runs, not only the single stretches, stay within the limit.
    const runs: number[] = [];
    let run = 0;
    for (const s of route.stretches) {
      if (s.turn === 'none' && s.slope === 'none') run += s.length;
      else if (run > 0) {
        runs.push(run);
        run = 0;
      }
    }
    if (run > 0) runs.push(run);
    expect(Math.max(...runs)).toBeLessThanOrEqual(FLAT_STRAIGHT_LIMIT);
    expect(runs.some((r) => r > Math.max(...plain.map((s) => s.length)))).toBe(true); // at least one run of two or more stretches
  });
  it('keeps the bends and slopes inside a village within the village ranges of docs/scene-rules.md', () => {
    const VILLAGE_RADIUS = [155, 285] as const;
    const VILLAGE_HEIGHT = [6, 15] as const;
    for (const st of route.stretches) {
      if (!route.settlements.some((v) => st.from < v.to && st.to > v.from)) continue;
      if (st.radius !== null) {
        expect(st.radius).toBeGreaterThanOrEqual(VILLAGE_RADIUS[0]);
        expect(st.radius).toBeLessThanOrEqual(VILLAGE_RADIUS[1]);
      }
      if (st.height !== null) {
        expect(st.height).toBeGreaterThanOrEqual(VILLAGE_HEIGHT[0]);
        expect(st.height).toBeLessThanOrEqual(VILLAGE_HEIGHT[1]);
      }
    }
  });
  it('answers a lookup at every distance of the route', () => {
    for (let d = 0; d < route.lengthMetres; d += 50) expect(stretchAt(route, d)).not.toBeNull();
    expect(settlementAt(route, 0)?.en).toBe('Sosonka');
  });
  it('pins its version (golden value)', () => {
    expect(route.version).toBe('r1-0188d80ca41a4c');
  });
});
