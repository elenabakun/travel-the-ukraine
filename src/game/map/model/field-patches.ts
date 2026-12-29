// Field patches: a vector shape beside the line along the part of the path between the zone's fractions.
// A left zone lies on the left of the direction of travel, a right zone on the right; a patch never gets
// closer to the line than `gap` (navigator spec AC-08). The painted `map-fields` sprite is absent (risk R3).

import { slice, type Point } from '../../../core/polyline';
import type { FieldFractions } from '../../../core/route-map';

export interface PatchOptions {
  /** Clear space between the line and the patch, in pixels. */
  gap: number;
  /** Width of the patch away from the line, in pixels. */
  depth: number;
}

export interface FieldPatch {
  side: FieldFractions['side'];
  /** A closed outline (the last point joins the first). */
  polygon: Point[];
}

const MITER_LIMIT = 4;
const DEPTH_STEPS = [1, 0.75, 0.5, 0.25, 0];
/** A point may be this share of the gap closer to the line before it is moved or dropped (rounding). */
const TOLERANCE = 0.99;
const WAY_SAMPLES = 8;

function distToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** Shortest distance from a point to a polyline. */
export function distanceToPath(p: Point, path: readonly Point[]): number {
  if (path.length === 1) return Math.hypot(p.x - path[0]!.x, p.y - path[0]!.y);
  let best = Infinity;
  for (let i = 1; i < path.length; i++) best = Math.min(best, distToSegment(p, path[i - 1]!, path[i]!));
  return best;
}

function unit(dx: number, dy: number): Point {
  const len = Math.hypot(dx, dy);
  return len === 0 ? { x: 0, y: 0 } : { x: dx / len, y: dy / len };
}

/** Normal of a segment on the given side of the direction of travel (screen coordinates, y down). */
function sideNormal(a: Point, b: Point, side: FieldFractions['side']): Point {
  const d = unit(b.x - a.x, b.y - a.y);
  return side === 'left' ? { x: d.y, y: -d.x } : { x: -d.y, y: d.x };
}

/** The vertex offset vector of length 1 away from the line (mitred, so distance to both neighbours is kept). */
function vertexNormals(pts: readonly Point[], side: FieldFractions['side']): Point[] {
  const segs = pts.slice(1).map((p, i) => sideNormal(pts[i]!, p, side));
  return pts.map((_, i) => {
    const before = segs[i - 1];
    const after = segs[i];
    if (before === undefined) return after ?? { x: 0, y: 0 };
    if (after === undefined) return before;
    const avg = unit(before.x + after.x, before.y + after.y);
    const cos = Math.max(avg.x * before.x + avg.y * before.y, 1 / MITER_LIMIT);
    return { x: avg.x / cos, y: avg.y / cos };
  });
}

function dedupe(pts: readonly Point[]): Point[] {
  return pts.filter((p, i) => i === 0 || p.x !== pts[i - 1]!.x || p.y !== pts[i - 1]!.y);
}

function farEnough(p: Point, path: readonly Point[], gap: number): boolean {
  return distanceToPath(p, path) >= gap * TOLERANCE;
}

/** Whether the straight way from `a` to `b` stays at least `gap` from the line (no crossing over it). */
function clearWay(a: Point, b: Point, path: readonly Point[], gap: number): boolean {
  for (let i = 1; i <= WAY_SAMPLES; i++) {
    const t = i / WAY_SAMPLES;
    if (!farEnough({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, path, gap)) return false;
  }
  return true;
}

function mid(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

/** One patch per run of the zone where the shape can stay beside the line; a tight bend splits the run. */
export function fieldPatches(path: readonly Point[], fields: readonly FieldFractions[], options: PatchOptions): FieldPatch[] {
  const out: FieldPatch[] = [];
  for (const zone of fields) {
    const pts = dedupe(slice(path, zone.f0, zone.f1));
    if (pts.length < 2) continue;
    const normals = vertexNormals(pts, zone.side);
    let inner: Point[] = [];
    let outer: Point[] = [];
    const flush = (): void => {
      if (inner.length >= 2) out.push({ side: zone.side, polygon: [...inner, ...outer.reverse()] });
      inner = [];
      outer = [];
    };
    pts.forEach((p, i) => {
      const n = normals[i]!;
      const near = { x: p.x + n.x * options.gap, y: p.y + n.y * options.gap };
      if (!farEnough(near, path, options.gap)) return flush();
      let far = near;
      for (const k of DEPTH_STEPS) {
        const d = options.gap + options.depth * k;
        const cand = { x: p.x + n.x * d, y: p.y + n.y * d };
        if (clearWay(near, cand, path, options.gap)) {
          far = cand;
          break;
        }
      }
      const lastNear = inner[inner.length - 1];
      const lastFar = outer[outer.length - 1];
      if (lastNear !== undefined && lastFar !== undefined) {
        if (!farEnough(mid(lastNear, near), path, options.gap) || !farEnough(mid(lastFar, far), path, options.gap)) flush();
      }
      inner.push(near);
      outer.push(far);
    });
    flush();
  }
  return out;
}
