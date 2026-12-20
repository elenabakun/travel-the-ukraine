// parseRoute: checks one route file once and returns one normalised route (ADR-0002).
// Nothing is repaired, defaulted or ignored: the first mistake, in file order, is the error (SAD §8).

import type { Route, Settlement, Stretch, Turn, Slope } from './route';
import {
  RouteError,
  POSITIVE_RULE,
  fail,
  isText,
  isWhole,
  listAt,
  metresAt,
  objectAt,
  onlyKeys,
  type Raw,
} from './parse-util';

const FILE_NAME = /^([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\.json$/;
const TOP_FIELDS = ['lanes', 'settlements', 'stretches', 'damageZones', 'landscape'] as const;
const SETTLEMENT_FIELDS = ['from', 'to', 'uk', 'en', 'ukGenitive'] as const;
const STRETCH_FIELDS = ['length', 'bend', 'climb'] as const;

export type { ParseRouteResult } from './route';

/** `fileName` is the base name with `.json`; the route id is the name without the extension. */
export function parseRoute(fileName: string, raw: unknown): { ok: true; route: Route } | { ok: false; error: string } {
  try {
    return { ok: true, route: build(fileName, raw) };
  } catch (e) {
    if (e instanceof RouteError) return { ok: false, error: e.message };
    throw e;
  }
}

function build(file: string, raw: unknown): Route {
  const id = FILE_NAME.exec(file)?.[1];
  if (id === undefined) fail(file, 'file name', 'must be lower case letters and digits joined by single hyphens, start with a letter and end with .json');
  const root = objectAt(file, 'route', raw);
  if ('id' in root) fail(file, 'id', 'the route id is the file name; a file states no id of its own');
  onlyKeys(file, '', root, TOP_FIELDS);

  if (root.lanes === undefined) fail(file, 'lanes', 'is missing; the lane count has no default');
  if (!isWhole(root.lanes)) fail(file, 'lanes', 'must be a whole number');
  if (root.lanes < 1) fail(file, 'lanes', `is ${root.lanes}; ${POSITIVE_RULE}`);

  const stretches = readStretches(file, root.stretches);
  const settlements = readSettlements(file, root.settlements);
  const lengthMetres = stretches.length === 0 ? 0 : stretches[stretches.length - 1]!.to;
  return {
    id,
    lanes: root.lanes,
    lengthMetres,
    version: '',
    stretches,
    damageZones: [],
    landscape: { left: [], right: [] },
    settlements,
  };
}

function readStretches(file: string, value: unknown): Stretch[] {
  if (value === undefined) fail(file, 'stretches', 'is missing');
  const list = listAt(file, 'stretches', value);
  if (list.length === 0) fail(file, 'stretches', `is empty; ${POSITIVE_RULE}`);
  let at = 0;
  return list.map((item, i) => {
    const path = `stretches[${i}]`;
    const s = objectAt(file, path, item);
    onlyKeys(file, path, s, STRETCH_FIELDS);
    if (s.length === undefined) fail(file, `${path}.length`, 'is missing');
    if (!isWhole(s.length)) fail(file, `${path}.length`, 'must be a whole number of metres');
    if (s.length <= 0) fail(file, `${path}.length`, `is ${s.length}; ${POSITIVE_RULE}`);
    // The bend and the climb are checked by the stretch rules (parse-stretches).
    const bend = (s.bend ?? {}) as Raw;
    const climb = (s.climb ?? {}) as Raw;
    const stretch: Stretch = {
      from: at,
      to: at + s.length,
      length: s.length,
      turn: bend.turn as Turn,
      radius: typeof bend.radius === 'number' ? bend.radius : null,
      slope: climb.slope as Slope,
      height: typeof climb.height === 'number' ? climb.height : null,
    };
    at = stretch.to;
    return stretch;
  });
}

function readSettlements(file: string, value: unknown): Settlement[] {
  if (value === undefined) fail(file, 'settlements', 'is missing');
  const list = listAt(file, 'settlements', value);
  if (list.length < 2) fail(file, 'settlements', 'needs at least the start and the finish settlement');
  return list.map((item, i) => {
    const path = `settlements[${i}]`;
    const s = objectAt(file, path, item);
    onlyKeys(file, path, s, SETTLEMENT_FIELDS);
    const from = metresAt(file, `${path}.from`, s.from);
    const to = metresAt(file, `${path}.to`, s.to);
    if (to <= from) fail(file, `${path}.to`, `is ${to}, not after from (${from})`);
    for (const name of ['uk', 'en'] as const) {
      if (!isText(s[name])) fail(file, `${path}.${name}`, s[name] === undefined ? 'is missing; no name is invented' : 'must be a non-empty text');
    }
    const edge = i === 0 || i === list.length - 1;
    if (edge && s.ukGenitive === undefined) fail(file, `${path}.ukGenitive`, 'is missing; the start and the finish need the Ukrainian genitive of the name');
    if (s.ukGenitive !== undefined && !isText(s.ukGenitive)) fail(file, `${path}.ukGenitive`, 'must be a non-empty text');
    return { from, to, uk: s.uk as string, en: s.en as string, ukGenitive: (s.ukGenitive as string | undefined) ?? null };
  });
}
