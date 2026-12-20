import { describe, expect, it } from 'vitest';
import { parseRoute } from './parse-route';
import { FIXTURE_FILE, validRaw, type Loose } from './route-fixture';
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
const edit = (fn: (raw: Loose) => void): Loose => {
  const raw = validRaw();
  fn(raw);
  return raw;
};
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
  it('does not move for fields outside the driven road, checked through the parser', () => {
    const versionOf = (raw: unknown): string => {
      const r = parseRoute(FIXTURE_FILE, raw);
      if (!r.ok) throw new Error(r.error);
      return r.route.version;
    };
    const reversedKeys = (v: unknown): unknown =>
      Array.isArray(v) ? v.map(reversedKeys) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).reverse().map(([k, x]) => [k, reversedKeys(x)])) : v;
    const same = versionOf(validRaw());
    expect(versionOf(edit((r) => (r.settlements[1].uk = 'Інша')))).toBe(same);
    expect(versionOf(edit((r) => (r.settlements[1].from = 360, r.landscape.left[0].to = 360, r.landscape.right[0].to = 360)))).toBe(same);
    expect(versionOf(edit((r) => (r.landscape.left[0].kind = 'avenue')))).toBe(same);
    expect(versionOf(reversedKeys(validRaw()))).toBe(same);
  });
});

const GOLDEN = 'r1-02a991c9ee1a09';
