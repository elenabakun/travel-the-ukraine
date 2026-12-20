// The parsed route: types, the one list of kinds and levels, and the named default values (route-schema SAD §5).
// Distances are whole metres along the road from the start; ranges are half-open [from, to) (SAD §4 choice 4).

import type { DamageLevel, DamageZone } from '../road-quality';

export type { DamageLevel, DamageZone };

/** Longest total length of a run of consecutive straight-and-flat stretches, in metres (default value). */
export const FLAT_STRAIGHT_LIMIT = 200;
/** Width of one lane in metres; fixed, not a field of the route file (default value). */
export const LANE_WIDTH = 3.5;

export const DAMAGE_LEVELS: readonly DamageLevel[] = ['good', 'average', 'terrible'];
/** Landscape kinds the route author writes. */
export const WRITTEN_LANDSCAPE_KINDS = ['field', 'forest', 'avenue', 'rows'] as const;
/** Every landscape kind the game knows; `village` comes only from the settlements. */
export const LANDSCAPE_KINDS = [...WRITTEN_LANDSCAPE_KINDS, 'village'] as const;
export const TURNS = ['left', 'right', 'none'] as const;
export const SLOPES = ['up', 'down', 'none'] as const;
export const SIDES = ['left', 'right'] as const;

export type WrittenLandscapeKind = (typeof WRITTEN_LANDSCAPE_KINDS)[number];
export type LandscapeKind = (typeof LANDSCAPE_KINDS)[number];
export type Turn = (typeof TURNS)[number];
export type Slope = (typeof SLOPES)[number];
export type Side = (typeof SIDES)[number];

/** A piece of road. `radius` is null for a straight, `height` is null for a flat stretch. */
export interface Stretch {
  /** Distance of the stretch start, in metres. */
  from: number;
  /** Distance of the stretch end, in metres. */
  to: number;
  length: number;
  turn: Turn;
  radius: number | null;
  slope: Slope;
  height: number | null;
}

export interface LandscapeZone {
  from: number;
  to: number;
  kind: LandscapeKind;
}

export interface Settlement {
  from: number;
  to: number;
  uk: string;
  en: string;
  /** Required on the first and last settlement, null elsewhere when not written. */
  ukGenitive: string | null;
}

export interface Route {
  /** The file name without `.json`. */
  id: string;
  lanes: number;
  lengthMetres: number;
  version: string;
  stretches: readonly Stretch[];
  damageZones: readonly DamageZone[];
  /** Written zones plus the village zones of the settlements, in distance order, covering the whole route. */
  landscape: { left: readonly LandscapeZone[]; right: readonly LandscapeZone[] };
  settlements: readonly Settlement[];
}

export type ParseRouteResult = { ok: true; route: Route } | { ok: false; error: string };
