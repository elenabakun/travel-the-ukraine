// Road quality word of the route card, computed from the damage-level zones only (welcome-screen ADR-0003, AC-02).

/** Share of terrible road below which the road is «good» (default value, may be tuned). */
export const TERRIBLE_SHARE_GOOD = 0.15;
/** Share of terrible road below which the road is «so-so»; from it on the road is «very bad» (default value). */
export const TERRIBLE_SHARE_SOSO = 0.4;

export type DamageLevel = 'good' | 'average' | 'terrible';
/** A damage-level zone in metres along the route (minimal local type until route-schema-draft lands in core). */
export interface DamageZone {
  from: number;
  to: number;
  level: DamageLevel;
}
export type RoadQualityWord = 'good' | 'soso' | 'bad';

export function roadQualityWord(zones: readonly DamageZone[], routeLength: number): RoadQualityWord {
  const terrible = zones.filter((z) => z.level === 'terrible').reduce((sum, z) => sum + (z.to - z.from), 0);
  const share = terrible / routeLength;
  if (share < TERRIBLE_SHARE_GOOD) return 'good';
  if (share < TERRIBLE_SHARE_SOSO) return 'soso';
  return 'bad';
}
