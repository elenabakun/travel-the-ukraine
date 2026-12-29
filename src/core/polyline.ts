// Pure polyline geometry for the route map: turn, measure, simplify and read at a fraction.
// Deterministic: the same input always gives the same output.

import { clamp } from './math';

export interface Point {
  x: number;
  y: number;
}

export type Polyline = Point[];

export interface Bounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
  longerSide: number;
}

/** Two points closer than this (path units) count as one place. */
const COINCIDE = 1e-9;

function dist(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/** Turns the path about its first point so the line first→last is horizontal, first on the left. */
export function rotateAtoB(points: readonly Point[]): Polyline {
  const first = points[0];
  const last = points[points.length - 1];
  if (first === undefined || last === undefined) return [];
  const dx = last.x - first.x;
  const dy = last.y - first.y;
  if (Math.hypot(dx, dy) < COINCIDE) return points.map((p) => ({ ...p }));
  const angle = -Math.atan2(dy, dx);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return points.map((p) => {
    const px = p.x - first.x;
    const py = p.y - first.y;
    return { x: first.x + px * cos - py * sin, y: first.y + px * sin + py * cos };
  });
}

export function bounds(points: readonly Point[]): Bounds {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }
  if (points.length === 0) minX = maxX = minY = maxY = 0;
  const width = maxX - minX;
  const height = maxY - minY;
  return { minX, maxX, minY, maxY, width, height, longerSide: Math.max(width, height) };
}

function distanceToLine(p: Point, a: Point, b: Point): number {
  const len = dist(a, b);
  if (len === 0) return dist(p, a);
  return Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / len;
}

/** Ramer–Douglas–Peucker. An inner point is kept only if farther than `tolerance`. Ends always stay. */
export function simplify(points: readonly Point[], tolerance: number): Polyline {
  if (points.length < 3) return points.map((p) => ({ ...p }));
  const keep = new Array<boolean>(points.length).fill(false);
  keep[0] = true;
  keep[points.length - 1] = true;
  const stack: Array<[number, number]> = [[0, points.length - 1]];
  while (stack.length > 0) {
    const [lo, hi] = stack.pop()!;
    let far = -1;
    let farDist = tolerance;
    for (let i = lo + 1; i < hi; i++) {
      const d = distanceToLine(points[i]!, points[lo]!, points[hi]!);
      if (d > farDist) {
        farDist = d;
        far = i;
      }
    }
    if (far !== -1) {
      keep[far] = true;
      stack.push([lo, far], [far, hi]);
    }
  }
  return points.filter((_, i) => keep[i]).map((p) => ({ ...p }));
}

export function cumulativeLengths(points: readonly Point[]): number[] {
  const out: number[] = [];
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    if (i > 0) sum += dist(points[i - 1]!, points[i]!);
    out.push(sum);
  }
  return out;
}

export function totalLength(points: readonly Point[]): number {
  const c = cumulativeLengths(points);
  return c.length === 0 ? 0 : c[c.length - 1]!;
}

/** The point at the fraction f (clamped to 0…1) of the path's own length; `cum` are the path's cumulative lengths when the caller has them. */
export function pointAtFraction(points: readonly Point[], f: number, cum: readonly number[] = cumulativeLengths(points)): Point {
  const first = points[0];
  if (first === undefined) return { x: 0, y: 0 };
  const total = cum[cum.length - 1]!;
  if (total === 0) return { ...first };
  const target = clamp(f, 0, 1) * total;
  for (let i = 1; i < points.length; i++) {
    const end = cum[i]!;
    if (target <= end) {
      const start = cum[i - 1]!;
      const span = end - start;
      const t = span === 0 ? 0 : (target - start) / span;
      const a = points[i - 1]!;
      const b = points[i]!;
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    }
  }
  return { ...points[points.length - 1]! };
}

/** The sub-path between two fractions, its ends interpolated. */
export function slice(points: readonly Point[], f0: number, f1: number, cum: readonly number[] = cumulativeLengths(points)): Polyline {
  const a = clamp(Math.min(f0, f1), 0, 1);
  const b = clamp(Math.max(f0, f1), 0, 1);
  const total = cum.length === 0 ? 0 : cum[cum.length - 1]!;
  const out: Polyline = [pointAtFraction(points, a, cum)];
  if (total > 0) {
    for (let i = 1; i < points.length - 1; i++) {
      const f = cum[i]! / total;
      if (f > a && f < b) out.push({ ...points[i]! });
    }
  }
  out.push(pointAtFraction(points, b, cum));
  return out;
}
