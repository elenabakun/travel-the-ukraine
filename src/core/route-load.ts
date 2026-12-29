// Loads a route file once: checks it, then builds the summary and the route map from it (navigator ADR-0001).
// This is the one place the map is built; an invalid route builds no map.

import { buildRouteMap, type RouteMap } from './route-map';
import { summarise, type RouteSummary } from './route-summary';
import { parseRoute } from './route/parse-route';
import type { Route } from './route/route';

export type LoadedRoute =
  | { ok: true; summary: RouteSummary; route: Route; map: RouteMap }
  | { ok: false; error: string };

/** `build` is injected so that a test can count how often the map is built. */
export function loadRoute(fileName: string, raw: unknown, build: (route: Route) => RouteMap = buildRouteMap): LoadedRoute {
  const parsed = parseRoute(fileName, raw);
  if (!parsed.ok) return parsed;
  return { ok: true, summary: summarise(parsed.route), route: parsed.route, map: build(parsed.route) };
}
