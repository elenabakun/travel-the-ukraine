import { copyFileSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkRoutesFolder } from './check-routes-folder';
import { parseRoute } from './parse-route';
import { validRaw } from './route-fixture';

// The committed routes are read as they are, read-only (test-plan: integration strategy).
const ROUTES = join(import.meta.dirname, '../../content/routes');

describe('the committed routes (AC-15)', () => {
  it('every committed route passes the check', () => {
    expect(checkRoutesFolder(ROUTES)).toEqual([]);
  });
});

describe('a second route needs no code (AC-19)', () => {
  it('a second route copied beside the first is accepted and the first is unchanged', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'routes-'));
    try {
      for (const name of readdirSync(ROUTES).filter((f) => f.endsWith('.json'))) copyFileSync(join(ROUTES, name), join(tmp, name));
      const committedText = readFileSync(join(ROUTES, 'sosonka-hai.json'), 'utf8');
      const before = parseRoute('sosonka-hai.json', JSON.parse(committedText));
      expect(before.ok).toBe(true);
      const second = validRaw();
      writeFileSync(join(tmp, 'second-route.json'), JSON.stringify(second));
      expect(checkRoutesFolder(tmp)).toEqual([]);
      expect(readFileSync(join(tmp, 'sosonka-hai.json'), 'utf8')).toBe(committedText);
      expect(parseRoute('sosonka-hai.json', JSON.parse(readFileSync(join(tmp, 'sosonka-hai.json'), 'utf8')))).toEqual(before);
      const other = parseRoute('second-route.json', second);
      expect(other.ok && before.ok && other.route.version !== before.route.version).toBe(true);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
  it('a bad second route fails the check, naming its file', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'routes-'));
    try {
      copyFileSync(join(ROUTES, 'sosonka-hai.json'), join(tmp, 'sosonka-hai.json'));
      writeFileSync(join(tmp, 'bad-route.json'), JSON.stringify({ lanes: 0 }));
      const errors = checkRoutesFolder(tmp);
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('bad-route.json');
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  });
});
