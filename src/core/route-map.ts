// The route map: the stretches chained into one simplified top-down path, with the zones,
// villages and field zones as fractions of the path's own length (navigator SAD §5, ADR-0001, ADR-0002).
// Built once per loaded route from the route skeleton only; climbs and individual objects are never read.

import { bounds, rotateAtoB, simplify, cumulativeLengths, type Point, type Polyline } from './polyline';
import { terribleStretches } from './navigator';
import type { DamageLevel, Route, Side } from './route/route';

/** An arc is sampled every this many radians (5°). */
export const ARC_SAMPLE_ANGLE = Math.PI / 36;
/** Wiggles shorter than this share of the path's longer side disappear (default value). */
export const SIMPLIFY_SHARE = 0.02;

export interface ZoneFractions {
  level: DamageLevel;
  f0: number;
  f1: number;
}

/** A merged terrible stretch, in metres and as fractions of the route. */
export interface TerribleFractions {
  from: number;
  to: number;
  f0: number;
  f1: number;
}

export interface VillageFractions {
  f0: number;
  fMid: number;
  f1: number;
  uk: string;
  en: string;
}

export interface FieldFractions {
  side: Side;
  f0: number;
  f1: number;
}

export interface RouteMap {
  lengthMetres: number;
  /** The simplified path in its own coordinates (y down), A on the left, B on the right. */
  path: Polyline;
  /** Cumulative lengths of `path`. */
  lengths: number[];
  zones: ZoneFractions[];
  terrible: TerribleFractions[];
  villages: VillageFractions[];
  fields: FieldFractions[];
}

type RouteForMap = Pick<Route, 'lengthMetres' | 'stretches' | 'damageZones' | 'landscape' | 'settlements'>;

function chain(stretches: RouteForMap['stretches']): Polyline {
  const points: Polyline = [{ x: 0, y: 0 }];
  let heading = 0;
  let x = 0;
  let y = 0;
  for (const s of stretches) {
    const bent = s.turn !== 'none' && s.radius !== null && s.radius > 0;
    const total = bent ? s.length / s.radius! : 0;
    const steps = bent ? Math.max(1, Math.ceil(total / ARC_SAMPLE_ANGLE)) : 1;
    const sign = s.turn === 'left' ? -1 : 1; // y is down: a left turn lowers the heading angle
    const turnStep = bent ? (sign * total) / steps : 0;
    const stepLength = s.length / steps;
    for (let i = 0; i < steps; i++) {
      const mid = heading + turnStep / 2;
      x += Math.cos(mid) * stepLength;
      y += Math.sin(mid) * stepLength;
      heading += turnStep;
      points.push({ x, y });
    }
  }
  return points;
}

export function buildRouteMap(route: RouteForMap): RouteMap {
  const turned = rotateAtoB(chain(route.stretches));
  const tolerance = SIMPLIFY_SHARE * bounds(turned).longerSide;
  const path: Point[] = simplify(turned, tolerance);
  const length = route.lengthMetres;
  const f = (d: number): number => (length > 0 ? d / length : 0);
  return {
    lengthMetres: length,
    path,
    lengths: cumulativeLengths(path),
    zones: route.damageZones.map((z) => ({ level: z.level, f0: f(z.from), f1: f(z.to) })),
    terrible: terribleStretches(route.damageZones).map((s) => ({ ...s, f0: f(s.from), f1: f(s.to) })),
    villages: route.settlements.map((s) => ({
      f0: f(s.from),
      fMid: f((s.from + s.to) / 2),
      f1: f(s.to),
      uk: s.uk,
      en: s.en,
    })),
    fields: (['left', 'right'] as const).flatMap((side) =>
      route.landscape[side].filter((z) => z.kind === 'field').map((z) => ({ side, f0: f(z.from), f1: f(z.to) })),
    ),
  };
}
