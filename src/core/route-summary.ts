// What the start screen needs to know about a route: a thin view of the parsed route (route-schema ADR-0002).
// The route file is checked by `parseRoute`; there is no second validator.

import type { DamageZone } from './road-quality';
import { parseRoute } from './route/parse-route';
import type { Route } from './route/route';

export interface PlaceNames {
  uk: string;
  en: string;
  ukGenitive: string;
}

export interface RouteSummary {
  id: string;
  version: string;
  lengthMetres: number;
  /** `ukGenitive` is the Ukrainian genitive, for «з … до …» in the greeting. */
  names: { from: PlaceNames; to: PlaceNames };
  zones: readonly DamageZone[];
}
export type ParseResult = { ok: true; route: RouteSummary } | { ok: false; error: string };

const placeNames = (s: Route['settlements'][number]): PlaceNames => {
  // parseRoute requires the genitive of the start and the finish; a missing one is never replaced by the plain name.
  if (s.ukGenitive === null) throw new Error(`the settlement ${s.en} has no Ukrainian genitive`);
  return { uk: s.uk, en: s.en, ukGenitive: s.ukGenitive };
};

/** The view of a parsed route: the first settlement is the start, the last is the finish. */
export function summarise(route: Route): RouteSummary {
  return {
    id: route.id,
    version: route.version,
    lengthMetres: route.lengthMetres,
    names: { from: placeNames(route.settlements[0]!), to: placeNames(route.settlements[route.settlements.length - 1]!) },
    zones: route.damageZones,
  };
}

/** Checks a route file and derives the summary; on failure the error names the file and the field, for the console (never for the screen). */
export function summariseRoute(fileName: string, raw: unknown): ParseResult {
  const parsed = parseRoute(fileName, raw);
  return parsed.ok ? { ok: true, route: summarise(parsed.route) } : parsed;
}
