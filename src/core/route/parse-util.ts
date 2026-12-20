// Small checks shared by the route parser. Every rejection is one `RouteError` that carries `file · field · what is wrong`;
// `parseRoute` turns the first one into an `{ ok: false }` result (SAD §8: one error per call, nothing repaired).

export class RouteError extends Error {}

export type Raw = Record<string, unknown>;

export const POSITIVE_RULE = 'every stretch and the route itself must have a positive length and the road at least one lane';

export const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
export const isWhole = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
export const isText = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

/** Throws the error of a rejection; `where` is `file`, `field` the path inside the file. */
export function fail(file: string, field: string, problem: string): never {
  throw new RouteError(`${file} · ${field} · ${problem}`);
}

/** Rejects every key of `obj` that is not listed, naming it with the path of the object. */
export function onlyKeys(file: string, path: string, obj: Raw, allowed: readonly string[]): void {
  for (const key of Object.keys(obj)) {
    if (!allowed.includes(key)) fail(file, path ? `${path}.${key}` : key, `unknown field (the format lists ${allowed.join(', ')})`);
  }
}

export function objectAt(file: string, path: string, value: unknown): Raw {
  if (!isObj(value)) fail(file, path, 'must be an object');
  return value;
}

export function listAt(file: string, path: string, value: unknown): unknown[] {
  if (!Array.isArray(value)) fail(file, path, 'must be a list');
  return value;
}

/** A whole number of metres, at least `min`. */
export function metresAt(file: string, path: string, value: unknown, min = 0): number {
  if (!isWhole(value)) fail(file, path, value === undefined ? 'is missing' : 'must be a whole number of metres');
  if (value < min) fail(file, path, `must be at least ${min}`);
  return value;
}
