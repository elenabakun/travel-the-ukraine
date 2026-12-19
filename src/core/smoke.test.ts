import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { clamp } from './math';

// Skeleton smoke test: the core runs under Vitest and never imports Phaser (ADR-0003).
function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesIn(path) : [path];
  });
}

describe('core skeleton', () => {
  it('runs pure functions', () => {
    expect(clamp(5, 0, 3)).toBe(3);
    expect(clamp(-1, 0, 3)).toBe(0);
    expect(clamp(2, 0, 3)).toBe(2);
  });

  it('never imports phaser', () => {
    const coreDir = join(import.meta.dirname, '.');
    const offenders = filesIn(coreDir)
      .filter((f) => f.endsWith('.ts'))
      .filter((f) => /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]phaser(?:\/[^'"]*)?['"]/.test(readFileSync(f, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
