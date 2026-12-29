import { describe, expect, it } from 'vitest';
import {
  bounds,
  cumulativeLengths,
  pointAtFraction,
  rotateAtoB,
  simplify,
  slice,
  totalLength,
  type Point,
} from './polyline';

describe('rotateAtoB', () => {
  it('makes the line from the first to the last point horizontal with the first on the left', () => {
    const out = rotateAtoB([
      { x: 0, y: 0 },
      { x: 3, y: 4 },
      { x: 0, y: 10 },
    ]);
    const a = out[0]!;
    const b = out[out.length - 1]!;
    expect(b.y).toBeCloseTo(a.y, 9);
    expect(b.x).toBeGreaterThan(a.x);
    expect(b.x - a.x).toBeCloseTo(10, 9);
  });

  it('keeps the first point in place and the lengths unchanged', () => {
    const src: Point[] = [
      { x: 5, y: 5 },
      { x: -2, y: 7 },
      { x: -9, y: 1 },
    ];
    const out = rotateAtoB(src);
    expect(out[0]).toEqual({ x: 5, y: 5 });
    expect(totalLength(out)).toBeCloseTo(totalLength(src), 9);
  });

  it('does not turn a path whose first and last points coincide', () => {
    const src: Point[] = [
      { x: 1, y: 1 },
      { x: 4, y: 2 },
      { x: 1, y: 1 },
    ];
    expect(rotateAtoB(src)).toEqual(src);
  });
});

describe('bounds', () => {
  it('gives the extremes and the longer side', () => {
    const b = bounds([
      { x: -1, y: 2 },
      { x: 5, y: 3 },
      { x: 2, y: -4 },
    ]);
    expect(b).toMatchObject({ minX: -1, maxX: 5, minY: -4, maxY: 3 });
    expect(b.longerSide).toBe(7);
  });
});

describe('simplify', () => {
  const wiggle = (h: number): Point[] => [
    { x: 0, y: 0 },
    { x: 5, y: h },
    { x: 10, y: 0 },
  ];

  it('drops a wiggle below the tolerance', () => {
    expect(simplify(wiggle(0.5), 1)).toEqual([
      { x: 0, y: 0 },
      { x: 10, y: 0 },
    ]);
  });

  it('keeps a wiggle above the tolerance', () => {
    expect(simplify(wiggle(2), 1)).toHaveLength(3);
  });

  it('drops an inner point exactly at the tolerance distance', () => {
    expect(simplify(wiggle(1), 1)).toHaveLength(2);
  });

  it('always keeps the first and the last point', () => {
    const out = simplify(wiggle(0.1), 5);
    expect(out[0]).toEqual({ x: 0, y: 0 });
    expect(out[out.length - 1]).toEqual({ x: 10, y: 0 });
  });

  it('returns fewer than 3 points unchanged', () => {
    const two = [
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ];
    expect(simplify(two, 10)).toEqual(two);
  });
});

describe('lengths and fractions', () => {
  const path: Point[] = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
  ];

  it('cumulates segment lengths', () => {
    expect(cumulativeLengths(path)).toEqual([0, 10, 20]);
    expect(totalLength(path)).toBe(20);
  });

  it('finds the point at 0, 0.5 and 1', () => {
    expect(pointAtFraction(path, 0)).toEqual({ x: 0, y: 0 });
    expect(pointAtFraction(path, 0.5)).toEqual({ x: 10, y: 0 });
    expect(pointAtFraction(path, 1)).toEqual({ x: 10, y: 10 });
    expect(pointAtFraction(path, 0.25)).toEqual({ x: 5, y: 0 });
  });

  it('clamps the fraction to 0…1', () => {
    expect(pointAtFraction(path, -3)).toEqual({ x: 0, y: 0 });
    expect(pointAtFraction(path, 7)).toEqual({ x: 10, y: 10 });
  });

  it('returns the one point of a path of zero length, with no NaN', () => {
    const p = { x: 3, y: 3 };
    expect(pointAtFraction([p, p], 0.5)).toEqual(p);
  });

  it('slices between two fractions with interpolated ends', () => {
    expect(slice(path, 0.25, 0.75)).toEqual([
      { x: 5, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 5 },
    ]);
  });

  it('slices the whole path for 0…1', () => {
    expect(slice(path, 0, 1)).toEqual(path);
  });
});

describe('repeatability', () => {
  it('gives identical output for the same input twice', () => {
    const src: Point[] = Array.from({ length: 50 }, (_, i) => ({
      x: i * 3,
      y: Math.sin(i / 3) * 20,
    }));
    const run = () => simplify(rotateAtoB(src), 1.5);
    expect(run()).toEqual(run());
  });
});

describe('precomputed lengths', () => {
  const pts = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }];

  it('pointAtFraction and slice give the same result with the lengths passed in', () => {
    const cum = cumulativeLengths(pts);
    expect(pointAtFraction(pts, 0.75, cum)).toEqual(pointAtFraction(pts, 0.75));
    expect(slice(pts, 0.25, 0.75, cum)).toEqual(slice(pts, 0.25, 0.75));
  });

  it('uses the lengths it is given instead of computing its own', () => {
    // Fabricated lengths put the corner at 1/4 of the path instead of 1/2.
    expect(pointAtFraction(pts, 0.25, [0, 5, 20])).toEqual({ x: 10, y: 0 });
  });
});
