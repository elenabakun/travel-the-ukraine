import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkRoutesFolder } from './check-routes-folder';
import { validRaw } from './route-fixture';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'routes-'));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));
const write = (name: string, data: unknown): void => writeFileSync(join(dir, name), typeof data === 'string' ? data : JSON.stringify(data));

describe('checkRoutesFolder (AC-14, AC-15)', () => {
  it('returns no errors for a folder of valid routes', () => {
    write('first-route.json', validRaw());
    write('second-route.json', validRaw());
    expect(checkRoutesFolder(dir)).toEqual([]);
  });
  it('ignores files that are not .json', () => {
    write('notes.txt', 'anything');
    expect(checkRoutesFolder(dir)).toEqual([]);
  });
  it('returns one error with the file name for a rejected file', () => {
    write('good-route.json', validRaw());
    write('bad-route.json', { ...validRaw(), lanes: 0 });
    const errors = checkRoutesFolder(dir);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('bad-route.json');
    expect(errors[0]).toContain('lanes');
  });
  it('reports a file that is not valid JSON with its name, and still checks the other files', () => {
    write('broken.json', '{ "lanes": 2,');
    write('also-bad.json', { ...validRaw(), version: 'x' });
    const errors = checkRoutesFolder(dir);
    expect(errors).toHaveLength(2);
    expect(errors.some((e) => e.includes('broken.json') && e.includes('JSON'))).toBe(true);
    expect(errors.some((e) => e.includes('also-bad.json') && e.includes('version'))).toBe(true);
  });
  it('does not skip a file with an upper-case extension: it is rejected by name', () => {
    write('upper-case.JSON', validRaw());
    const errors = checkRoutesFolder(dir);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('upper-case.JSON');
  });
  it('rejects a file whose name is not a valid route id', () => {
    write('Bad_Name.json', validRaw());
    expect(checkRoutesFolder(dir)[0]).toContain('Bad_Name.json');
  });
});
