// One answer per distance for every consumer of the route: the map, the scene and the object layout (ADR-0002).
// Ranges are half-open [from, to); a distance outside [0, route length) has no answer, so the result is null.

import type { DamageLevel, LandscapeZone, Route, Settlement, Side, Stretch } from './route';

const within = <T extends { from: number; to: number }>(items: readonly T[], distance: number): T | null =>
  items.find((i) => distance >= i.from && distance < i.to) ?? null;

export const stretchAt = (route: Route, distance: number): Stretch | null => within(route.stretches, distance);

export const damageLevelAt = (route: Route, distance: number): DamageLevel | null => within(route.damageZones, distance)?.level ?? null;

export const landscapeAt = (route: Route, side: Side, distance: number): LandscapeZone | null => within(route.landscape[side], distance);

/** The settlement whose village zone holds the distance, or null on the open road. */
export const settlementAt = (route: Route, distance: number): Settlement | null => within(route.settlements, distance);
