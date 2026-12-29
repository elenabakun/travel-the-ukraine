import { describe, expect, it } from 'vitest';
import type { Point } from '../../../core/polyline';
import { fieldPatches, distanceToPath } from './field-patches';

const line: Point[] = [
  { x: 0, y: 100 },
  { x: 200, y: 100 },
  { x: 400, y: 100 },
];
const OPTS = { gap: 6, depth: 24 };

describe('fieldPatches', () => {
  it('puts a left zone on the left of the direction of travel (above on screen) and a right zone below', () => {
    const [left] = fieldPatches(line, [{ side: 'left', f0: 0.25, f1: 0.75 }], OPTS);
    const [right] = fieldPatches(line, [{ side: 'right', f0: 0.25, f1: 0.75 }], OPTS);
    expect(left!.polygon.every((p) => p.y < 100)).toBe(true);
    expect(right!.polygon.every((p) => p.y > 100)).toBe(true);
    expect(left!.side).toBe('left');
  });

  it('runs along the part of the line between the fractions only', () => {
    const [p] = fieldPatches(line, [{ side: 'left', f0: 0.25, f1: 0.75 }], OPTS);
    const xs = p!.polygon.map((q) => q.x);
    expect(Math.min(...xs)).toBeCloseTo(100, 6);
    expect(Math.max(...xs)).toBeCloseTo(300, 6);
  });

  it('never gets closer to the line than the gap, even along a sharp bend', () => {
    const bend: Point[] = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 110, y: 8 },
      { x: 100, y: 16 },
      { x: 0, y: 16 },
      { x: 0, y: 40 },
      { x: 150, y: 40 },
    ];
    for (const side of ['left', 'right'] as const) {
      for (const patch of fieldPatches(bend, [{ side, f0: 0, f1: 1 }], OPTS)) {
        const pts: Point[] = [];
        patch.polygon.forEach((q, i) => {
          pts.push(q);
          const n = patch.polygon[(i + 1) % patch.polygon.length]!;
          pts.push({ x: (q.x + n.x) / 2, y: (q.y + n.y) / 2 });
        });
        for (const q of pts) expect(distanceToPath(q, bend)).toBeGreaterThanOrEqual(OPTS.gap * 0.99);
      }
    }
  });

  it('gives one patch per zone, in order', () => {
    const patches = fieldPatches(
      line,
      [
        { side: 'left', f0: 0, f1: 0.3 },
        { side: 'right', f0: 0.5, f1: 0.9 },
      ],
      OPTS,
    );
    expect(patches.map((p) => p.side)).toEqual(['left', 'right']);
  });

  it('is empty when there are no field zones', () => {
    expect(fieldPatches(line, [], OPTS)).toEqual([]);
  });

  it('is repeatable', () => {
    const z = [{ side: 'right' as const, f0: 0.1, f1: 0.8 }];
    expect(fieldPatches(line, z, OPTS)).toEqual(fieldPatches(line, z, OPTS));
  });
});
