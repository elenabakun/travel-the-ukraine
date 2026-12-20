import { describe, expect, it } from 'vitest';
import type { DamageZone, Stretch } from './route';
import { canonicalForm, cyrb53, routeVersion } from './route-version';

type Driven = { lanes: number; stretches: readonly Stretch[]; damageZones: readonly DamageZone[] };

const base = (): Driven => ({
  lanes: 2,
  stretches: [
    { from: 0, to: 150, length: 150, turn: 'left', radius: 120, slope: 'up', height: 12 },
    { from: 150, to: 330, length: 180, turn: 'none', radius: null, slope: 'none', height: null },
  ],
  damageZones: [
    { from: 0, to: 200, level: 'good' },
    { from: 200, to: 330, level: 'terrible' },
  ],
});
const withStretch = (i: number, patch: Partial<Stretch>): Driven => {
  const d = base();
  return { ...d, stretches: d.stretches.map((s, k) => (k === i ? { ...s, ...patch } : s)) };
};

describe('route version (AC-17, ADR-0001)', () => {
  it('cyrb53 matches the published value for "a" with seed 0', () => {
    expect(cyrb53('a')).toBe(7929297801672961);
  });
  it('writes the canonical form of the driving fields', () => {
    expect(canonicalForm(base())).toBe('lanes=2;S150,left,120,up,12;S180,none,-,none,-;Z0,200,good;Z200,330,terrible;');
  });
  it('is r1 plus 14 zero-padded hex characters', () => {
    expect(routeVersion(base())).toMatch(/^r1-[0-9a-f]{14}$/);
  });
  it('pins the version of the fixture (golden value)', () => {
    expect(routeVersion(base())).toBe('r1-' + cyrb53(canonicalForm(base())).toString(16).padStart(14, '0'));
    expect(routeVersion(base())).toBe(GOLDEN);
  });
  it('is the same on every call', () => {
    expect(routeVersion(base())).toBe(routeVersion(base()));
  });
  it.each([
    ['a stretch length', withStretch(0, { length: 151, to: 151 })],
    ['a bend direction', withStretch(0, { turn: 'right' })],
    ['a bend radius', withStretch(0, { radius: 121 })],
    ['a climb direction', withStretch(0, { slope: 'down' })],
    ['a height change', withStretch(0, { height: 13 })],
    ['the lane count', { ...base(), lanes: 3 }],
    ['a damage level', { ...base(), damageZones: [{ from: 0, to: 200, level: 'average' as const }, base().damageZones[1]!] }],
    ['a damage zone range', { ...base(), damageZones: [{ from: 0, to: 210, level: 'good' as const }, { from: 210, to: 330, level: 'terrible' as const }] }],
  ])('moves when %s changes', (_n, edited) => {
    expect(routeVersion(edited)).not.toBe(routeVersion(base()));
  });
  it('does not move for fields outside the driven road (names, settlements, landscape)', () => {
    const extra = { ...base(), id: 'other', settlements: [{ from: 0, to: 10, uk: 'А', en: 'A', ukGenitive: null }], landscape: { left: [], right: [] } };
    expect(routeVersion(extra)).toBe(routeVersion(base()));
  });
});

const GOLDEN = 'r1-02a991c9ee1a09';
