// What the start screen needs to know about a route, and its validation (AC-07). Stand-in for the route-schema-draft
// validator (roadmap step 11): when that lands, the summary is derived from the validated route instead.

import type { DamageLevel, DamageZone } from './road-quality';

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

const LEVELS: readonly DamageLevel[] = ['good', 'average', 'terrible'];
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Validates unknown data; on failure the error names the field, for the console (never for the screen). */
export function parseRouteSummary(raw: unknown): ParseResult {
  const fail = (field: string): ParseResult => ({ ok: false, error: `invalid route: field "${field}"` });
  if (!isObj(raw)) return fail('route');
  if (!isStr(raw.id)) return fail('id');
  if (!isStr(raw.version)) return fail('version');
  if (!isNum(raw.lengthMetres) || raw.lengthMetres <= 0) return fail('lengthMetres');
  const names = raw.names;
  if (!isObj(names)) return fail('names');
  for (const end of ['from', 'to'] as const) {
    const n = names[end];
    if (!isObj(n)) return fail(`names.${end}`);
    for (const lang of ['uk', 'en', 'ukGenitive'] as const) if (!isStr(n[lang])) return fail(`names.${end}.${lang}`);
  }
  if (!Array.isArray(raw.zones)) return fail('zones');
  for (const [i, z] of raw.zones.entries()) {
    if (!isObj(z) || !isNum(z.from) || !isNum(z.to) || z.from < 0 || z.to <= z.from || z.to > raw.lengthMetres) return fail(`zones[${i}]`);
    if (!LEVELS.includes(z.level as DamageLevel)) return fail(`zones[${i}].level`);
  }
  return { ok: true, route: raw as unknown as RouteSummary };
}
