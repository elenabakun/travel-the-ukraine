// Navigator rules: merged terrible stretches, the warning ahead and the «Попереду» rows.
// Pure functions of the damage-level zones, the route and the distance driven (navigator SAD §4 choice 4).

import type { DamageZone } from './road-quality';

/** The warning appears when a terrible stretch starts this many metres ahead or less (default value). */
export const WARNING_RANGE = 500;
/** Distances on the navigator are rounded down to a multiple of this many metres (default value). */
export const DISTANCE_STEP = 50;

/** One broken stretch: terrible zones that follow each other without a gap, in metres [from, to). */
export interface Stretch {
  from: number;
  to: number;
}

export type AheadKind = 'broken' | 'village' | 'finish';

export interface AheadRow {
  kind: AheadKind;
  /** Metres along the route to the start of the item, rounded down to the step. */
  distance: number;
  /** The village name in both languages; only on a village row. */
  name?: { uk: string; en: string };
}

interface RouteForRows {
  lengthMetres: number;
  settlements: readonly { from: number; to: number; uk: string; en: string }[];
}

/** Floors to a multiple of `DISTANCE_STEP`, `DISTANCE_STEP` at the smallest. */
export function roundDown(metres: number): number {
  return Math.max(DISTANCE_STEP, Math.floor(metres / DISTANCE_STEP) * DISTANCE_STEP);
}

/** Merges terrible zones that touch into one stretch each, in distance order. */
export function terribleStretches(zones: readonly DamageZone[]): Stretch[] {
  const terrible = zones
    .filter((zone) => zone.level === 'terrible')
    .map((zone) => ({ from: zone.from, to: zone.to }))
    .sort((a, b) => a.from - b.from);
  const out: Stretch[] = [];
  for (const zone of terrible) {
    const last = out[out.length - 1];
    if (last !== undefined && zone.from <= last.to) last.to = Math.max(last.to, zone.to);
    else out.push(zone);
  }
  return out;
}

function inside(range: { from: number; to: number }, distance: number): boolean {
  return range.from <= distance && distance < range.to;
}

/** The rounded distance to the next terrible stretch, or null (inside one, none ahead, or too far). */
export function warningAhead(stretches: readonly Stretch[], distance: number): number | null {
  if (stretches.some((s) => inside(s, distance))) return null;
  const next = stretches.find((s) => s.from > distance);
  if (next === undefined) return null;
  const gap = next.from - distance;
  return gap > WARNING_RANGE ? null : roundDown(gap);
}

/** Up to three rows, nearest first: the next broken stretch, the next village and the finish. */
export function aheadRows(route: RouteForRows, stretches: readonly Stretch[], distance: number): AheadRow[] {
  const rows: AheadRow[] = [];
  const broken = stretches.find((s) => s.from > distance);
  if (broken !== undefined) rows.push({ kind: 'broken', distance: roundDown(broken.from - distance) });
  const village = route.settlements.find((s) => s.from > distance);
  if (village !== undefined) {
    rows.push({
      kind: 'village',
      distance: roundDown(village.from - distance),
      name: { uk: village.uk, en: village.en },
    });
  }
  rows.push({ kind: 'finish', distance: roundDown(route.lengthMetres - distance) });
  return rows.sort((a, b) => a.distance - b.distance);
}
