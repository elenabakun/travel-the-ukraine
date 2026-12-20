// Zones of a route file: damage levels and their coverage of the route (spec AC-07, AC-08, AC-11).
// A zone is a half-open range [from, to); neighbours join where one ends and the next starts. Nothing is filled in or moved.

import { DAMAGE_LEVELS, type DamageLevel, type DamageZone } from './route';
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
