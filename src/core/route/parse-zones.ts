// Zones of a route file: damage levels and their coverage of the route (spec AC-07, AC-08, AC-11).
// A zone is a half-open range [from, to); neighbours join where one ends and the next starts. Nothing is filled in or moved.

import {
  DAMAGE_LEVELS,
  SIDES,
  WRITTEN_LANDSCAPE_KINDS,
  type DamageLevel,
  type DamageZone,
  type LandscapeZone,
  type Route,
  type Settlement,
  type Side,
  type WrittenLandscapeKind,
} from './route';
import { fail, listAt, metresAt, objectAt, onlyKeys } from './parse-util';

export interface Ranged {
  from: number;
  to: number;
  /** How the error names the item, e.g. `damageZones[1]`. */
  label: string;
}

/** `items` are in the order they are to cover the route; they must join without gap or overlap from 0 to `length`. */
export function checkCoverage(file: string, items: readonly Ranged[], length: number, whole: string): void {
  for (const [i, item] of items.entries()) {
    const before = items[i - 1];
    if (before && item.from < before.from) fail(file, item.label, `is not in distance order: it starts at ${item.from}, before ${before.label} (${before.from})`);
  }
  let end = 0;
  let prev: Ranged | undefined;
  for (const item of items) {
    if (item.to > length) fail(file, item.label, `reaches ${item.to}, beyond the end of the route (${length})`);
    if (item.from < end) fail(file, item.label, `starts at ${item.from} and overlaps ${prev?.label ?? 'the zone before'}, which ends at ${end}`);
    if (item.from > end) fail(file, item.label, `starts at ${item.from}, leaving a gap after ${prev ? prev.label : 'the route start'} (${end}); ${whole} must cover the whole route`);
    end = item.to;
    prev = item;
  }
  if (end < length) fail(file, prev ? prev.label : whole, `ends at ${end}, before the end of the route (${length}); ${whole} must cover the whole route`);
}

export function readRange(file: string, path: string, zone: Record<string, unknown>): { from: number; to: number } {
  const from = metresAt(file, `${path}.from`, zone.from);
  const to = metresAt(file, `${path}.to`, zone.to);
  if (to <= from) fail(file, path, `ends at ${to}, not after its start (${from})`);
  return { from, to };
}

export function readDamageZones(file: string, value: unknown, length: number): DamageZone[] {
  if (value === undefined) fail(file, 'damageZones', 'is missing');
  const list = listAt(file, 'damageZones', value);
  if (list.length === 0) fail(file, 'damageZones', 'is empty; the damage-level zones must cover the whole route');
  const zones = list.map((item, i): DamageZone => {
    const path = `damageZones[${i}]`;
    const z = objectAt(file, path, item);
    onlyKeys(file, path, z, ['from', 'to', 'level']);
    const { from, to } = readRange(file, path, z);
    if (z.level === undefined) fail(file, `${path}.level`, 'is missing');
    if (!DAMAGE_LEVELS.includes(z.level as DamageLevel)) {
      fail(file, `${path}.level`, `unknown damage level ${JSON.stringify(z.level)}; the game knows ${DAMAGE_LEVELS.join(', ')}`);
    }
    return { from, to, level: z.level as DamageLevel };
  });
  checkCoverage(file, zones.map((z, i) => ({ from: z.from, to: z.to, label: `damageZones[${i}]` })), length, 'the damage-level zones');
  return zones;
}

/** The settlements are the village zones, so they must start the route, end it, keep their order and not overlap (spec AC-13). */
export function checkSettlements(file: string, settlements: readonly Settlement[], length: number): void {
  const first = settlements[0]!;
  if (first.from !== 0) fail(file, 'settlements[0]', `begins at ${first.from}; the first settlement must begin at the start of the route (0)`);
  for (const [i, s] of settlements.entries()) {
    const path = `settlements[${i}]`;
    const before = settlements[i - 1];
    if (s.to > length) fail(file, path, `ends at ${s.to}, beyond the end of the route (${length})`);
    if (before && s.from < before.from) fail(file, path, `is out of order: it starts at ${s.from}, before settlements[${i - 1}] (${before.from})`);
    if (before && s.from < before.to) fail(file, path, `starts at ${s.from} and overlaps settlements[${i - 1}], which ends at ${before.to}`);
  }
  const last = settlements[settlements.length - 1]!;
  if (last.to !== length) fail(file, `settlements[${settlements.length - 1}]`, `ends at ${last.to}; the last settlement must end at the end of the route (${length})`);
}

/** Each side: the written zones plus the village zones of the settlements, which together cover the route (spec AC-09, AC-10). */
export function readLandscape(file: string, value: unknown, settlements: readonly Settlement[], length: number): Route['landscape'] {
  if (value === undefined) fail(file, 'landscape', 'is missing');
  const root = objectAt(file, 'landscape', value);
  onlyKeys(file, 'landscape', root, SIDES);
  const read = (side: Side): LandscapeZone[] => {
    const path = `landscape.${side}`;
    if (root[side] === undefined) fail(file, path, 'is missing');
    const written = listAt(file, path, root[side]).map((item, i): LandscapeZone => {
      const zonePath = `${path}[${i}]`;
      const z = objectAt(file, zonePath, item);
      onlyKeys(file, zonePath, z, ['from', 'to', 'kind']);
      const { from, to } = readRange(file, zonePath, z);
      if (z.kind === undefined) fail(file, `${zonePath}.kind`, 'is missing');
      if (z.kind === 'village') fail(file, `${zonePath}.kind`, 'a village zone is written by no one: the village zones are the settlements');
      if (!WRITTEN_LANDSCAPE_KINDS.includes(z.kind as WrittenLandscapeKind)) {
        fail(file, `${zonePath}.kind`, `unknown landscape kind ${JSON.stringify(z.kind)}; the game knows ${WRITTEN_LANDSCAPE_KINDS.join(', ')}`);
      }
      return { from, to, kind: z.kind as WrittenLandscapeKind };
    });
    written.forEach((z, i) => {
      const before = written[i - 1];
      if (before && z.from < before.from) fail(file, `${path}[${i}]`, `is not in distance order on the ${side} side: it starts at ${z.from}, before ${path}[${i - 1}] (${before.from})`);
    });
    const items = [
      ...written.map((z, i) => ({ ...z, label: `${path}[${i}]` })),
      ...settlements.map((s, i) => ({ from: s.from, to: s.to, kind: 'village' as const, label: `settlements[${i}] (village zone, ${side} side)` })),
    ].sort((a, b) => a.from - b.from || a.to - b.to);
    checkCoverage(file, items, length, `the landscape zones on the ${side} side, with the village zones`);
    return items.map(({ from, to, kind }) => ({ from, to, kind }));
  };
  return { left: read('left'), right: read('right') };
}
