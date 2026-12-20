// The route version: a fingerprint of everything that changes how the road drives (ADR-0001).
// Saved best runs are keyed on it, so the canonical form and the hash must never change without a new ADR (SAD §11 R2).

import type { DamageZone, Stretch } from './route';

/** Prefix that names the canonical form; a deliberate change of the form changes the prefix. */
export const VERSION_PREFIX = 'r1-';

/** cyrb53: a small, synchronous, non-cryptographic 53-bit string hash (public domain, by bryc). */
export function cyrb53(text: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

interface DrivenRoad {
  lanes: number;
  stretches: readonly Stretch[];
  damageZones: readonly DamageZone[];
}

/** `lanes=<n>;` then `S<length>,<turn>,<radius or ->,<slope>,<height or ->;` per stretch, then `Z<from>,<to>,<level>;` per zone. */
export function canonicalForm(road: DrivenRoad): string {
  const stretches = road.stretches.map((s) => `S${s.length},${s.turn},${s.radius ?? '-'},${s.slope},${s.height ?? '-'};`);
  const zones = road.damageZones.map((z) => `Z${z.from},${z.to},${z.level};`);
  return `lanes=${road.lanes};${stretches.join('')}${zones.join('')}`;
}

export function routeVersion(road: DrivenRoad): string {
  return VERSION_PREFIX + cyrb53(canonicalForm(road)).toString(16).padStart(14, '0');
}
