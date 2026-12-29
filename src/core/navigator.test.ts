import { describe, expect, it } from 'vitest';
import {
  DISTANCE_STEP,
  WARNING_RANGE,
  aheadRows,
  roundDown,
  terribleStretches,
  warningAhead,
} from './navigator';
import type { DamageZone } from './road-quality';

const z = (from: number, to: number, level: DamageZone['level']): DamageZone => ({ from, to, level });

describe('constants', () => {
  it('pins the default values', () => {
    expect(WARNING_RANGE).toBe(500);
    expect(DISTANCE_STEP).toBe(50);
  });
});

describe('roundDown', () => {
  it('floors to a multiple of 50 and never goes below 50', () => {
    expect(roundDown(349)).toBe(300);
    expect(roundDown(300)).toBe(300);
    expect(roundDown(500)).toBe(500);
    expect(roundDown(49)).toBe(50);
    expect(roundDown(0)).toBe(50);
  });
});

describe('terribleStretches', () => {
  it('merges terrible zones that touch and keeps gaps apart', () => {
    const zones = [z(0, 100, 'good'), z(100, 200, 'terrible'), z(200, 300, 'terrible'), z(300, 400, 'average'), z(400, 500, 'terrible')];
    expect(terribleStretches(zones)).toEqual([
      { from: 100, to: 300 },
      { from: 400, to: 500 },
    ]);
  });

  it('is empty for a route with no terrible zone', () => {
    expect(terribleStretches([z(0, 100, 'good')])).toEqual([]);
  });

  it('orders by distance whatever the input order', () => {
    expect(terribleStretches([z(400, 500, 'terrible'), z(100, 200, 'terrible')])).toEqual([
      { from: 100, to: 200 },
      { from: 400, to: 500 },
    ]);
  });
});

describe('warningAhead', () => {
  const st = [{ from: 1000, to: 1200 }, { from: 1500, to: 1600 }];
  it('shows 500 for a stretch exactly 500 m ahead', () => expect(warningAhead(st, 500)).toBe(500));
  it('shows 50 for a stretch 49 m ahead', () => expect(warningAhead(st, 951)).toBe(50));
  it('shows nothing for a stretch 501 m ahead', () => expect(warningAhead(st, 499)).toBeNull());
  it('rounds down to 50', () => expect(warningAhead(st, 700)).toBe(300));
  it('is empty inside a stretch even when another starts within 500 m', () => {
    expect(warningAhead(st, 1000)).toBeNull();
    expect(warningAhead(st, 1199)).toBeNull();
  });
  it('warns for the next stretch once the first is left', () => expect(warningAhead(st, 1200)).toBe(300));
  it('is empty when none lies ahead or there are none', () => {
    expect(warningAhead(st, 1600)).toBeNull();
    expect(warningAhead([], 0)).toBeNull();
  });
  it('counts to the start of a merged stretch, with no second warning at the seam', () => {
    const merged = terribleStretches([z(1000, 1100, 'terrible'), z(1100, 1200, 'terrible')]);
    expect(warningAhead(merged, 800)).toBe(200);
    expect(warningAhead(merged, 1100)).toBeNull();
  });
});

describe('aheadRows', () => {
  const route = {
    lengthMetres: 3000,
    settlements: [
      { from: 0, to: 100, uk: 'Сосонка', en: 'Sosonka' },
      { from: 800, to: 900, uk: 'Вербівка', en: 'Verbivka' },
      { from: 2000, to: 2100, uk: 'Гай', en: 'Hai' },
    ],
  };
  const st = [{ from: 500, to: 700 }, { from: 2500, to: 2600 }];

  it('lists up to three rows nearest first', () => {
    const rows = aheadRows(route, st, 120);
    expect(rows.map((r) => r.kind)).toEqual(['broken', 'village', 'finish']);
    expect(rows.map((r) => r.distance)).toEqual([350, 650, 2850]);
    expect(rows[1]!.name).toEqual({ uk: 'Вербівка', en: 'Verbivka' });
  });

  it('keeps the true order when two distances round to the same value', () => {
    const tied = aheadRows(route, [{ from: 830, to: 860 }], 690);
    expect(tied.map((r) => [r.kind, r.distance])).toEqual([
      ['village', 100],
      ['broken', 100],
      ['finish', 2300],
    ]);
  });

  it('sorts by distance, not by kind', () => {
    const rows = aheadRows(route, st, 750);
    expect(rows.map((r) => r.kind)).toEqual(['village', 'broken', 'finish']);
  });

  it('skips the village and the stretch the car is inside, taking the next of the kind', () => {
    const rows = aheadRows(route, st, 850);
    expect(rows.map((r) => [r.kind, r.distance])).toEqual([
      ['village', 1150],
      ['broken', 1650],
      ['finish', 2150],
    ]);
    const inside = aheadRows(route, st, 600);
    expect(inside.find((r) => r.kind === 'broken')!.distance).toBe(1900);
  });

  it('treats the range start as inside (half-open ranges)', () => {
    const rows = aheadRows(route, st, 800);
    expect(rows.find((r) => r.kind === 'village')!.name!.uk).toBe('Гай');
  });

  it('leaves out kinds that are missing, with no empty row', () => {
    const rows = aheadRows({ lengthMetres: 1000, settlements: [] }, [], 0);
    expect(rows).toEqual([{ kind: 'finish', distance: 1000 }]);
  });

  it('leaves the kind out when the last one is already passed', () => {
    const rows = aheadRows(route, st, 2700);
    expect(rows.map((r) => r.kind)).toEqual(['finish']);
    expect(rows[0]!.distance).toBe(300);
  });
});
