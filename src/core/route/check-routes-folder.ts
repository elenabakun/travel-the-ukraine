// Reads every .json file in a folder and runs the route parser on each (ADR-0003). Node only: the browser bundle checks
// just the route it imports. Content is read by path, so core does not import content.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseRoute } from './parse-route';

/** One error per rejected file, each naming the file; an empty list means every route is valid. */
export function checkRoutesFolder(folder: string): string[] {
  const errors: string[] = [];
  for (const name of readdirSync(folder).filter((f) => f.endsWith('.json')).sort()) {
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(join(folder, name), 'utf8'));
    } catch (e) {
      errors.push(`${name} · file · not valid JSON: ${e instanceof Error ? e.message : String(e)}`);
      continue;
    }
    const result = parseRoute(name, raw);
    if (!result.ok) errors.push(result.error);
  }
  return errors;
}
