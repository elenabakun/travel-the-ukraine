// Places of the village names (navigator spec AC-01b, §6.1 abuse cases).
// A name that does not fit its room is cut with «…»; a label never covers the line; of two overlapping labels
// the later one is left out, while the red dot of its village stays. Text widths come in as a function, so the
// model needs no Phaser.

import type { Point } from '../../../core/polyline';
import type { Frame } from './map-fit';

export interface LabelRequest {
  id: string;
  text: string;
  at: Point;
  kind: 'village';
  size: number;
}

export interface PlacedLabel {
  id: string;
  kind: LabelRequest['kind'];
  /** The text after the cut; empty when the label is left out. */
  text: string;
  /** Centre of the label box. */
  x: number;
  y: number;
  w: number;
  h: number;
  visible: boolean;
}

export interface PlaceOptions {
  frame: Frame;
  measure: (text: string, size: number) => number;
  /** The widest a label may be, in pixels. */
  roomWidth: number;
  /** Distance from the point to the nearest edge of its label. */
  lift: number;
  /** Space kept between a label and the line (half the stroke). */
  clearance: number;
}

const ELLIPSIS = '…';
/** The farther places lift the label this many times as far. */
const FAR_LIFT = 2.5;
/** Height of a label box as a multiple of its text size. */
const LINE_HEIGHT = 1.2;

interface Box {
  l: number;
  r: number;
  t: number;
  b: number;
}

/** The text cut to fit `room`, ending in «…»; empty when not even the ellipsis fits. */
export function cutToWidth(text: string, room: number, size: number, measure: PlaceOptions['measure']): string {
  if (measure(text, size) <= room) return text;
  for (let n = text.length - 1; n > 0; n--) {
    const cut = text.slice(0, n).trimEnd() + ELLIPSIS;
    if (measure(cut, size) <= room) return cut;
  }
  return measure(ELLIPSIS, size) <= room ? ELLIPSIS : '';
}

function boxesOverlap(a: Box, b: Box): boolean {
  return a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
}

/** Whether the segment a→b crosses the box (Liang–Barsky clipping). */
function segmentHitsBox(a: Point, b: Point, box: Box): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const edges: Array<[number, number]> = [
    [-dx, a.x - box.l],
    [dx, box.r - a.x],
    [-dy, a.y - box.t],
    [dy, box.b - a.y],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        t0 = Math.max(t0, r);
      } else {
        if (r < t0) return false;
        t1 = Math.min(t1, r);
      }
    }
  }
  return true;
}

function coversLine(box: Box, path: readonly Point[], clearance: number): boolean {
  const grown = { l: box.l - clearance, r: box.r + clearance, t: box.t - clearance, b: box.b + clearance };
  if (path.length === 1) {
    const p = path[0]!;
    return p.x >= grown.l && p.x <= grown.r && p.y >= grown.t && p.y <= grown.b;
  }
  for (let i = 1; i < path.length; i++) if (segmentHitsBox(path[i - 1]!, path[i]!, grown)) return true;
  return false;
}

function insideFrame(box: Box, f: Frame): boolean {
  return box.l >= f.x && box.r <= f.x + f.w && box.t >= f.y && box.b <= f.y + f.h;
}

/** Places the labels in the given order: an earlier label wins a place over a later one. */
export function placeLabels(requests: readonly LabelRequest[], path: readonly Point[], options: PlaceOptions): PlacedLabel[] {
  const taken: Box[] = [];
  return requests.map((r) => {
    const text = cutToWidth(r.text, options.roomWidth, r.size, options.measure);
    const w = text === '' ? 0 : options.measure(text, r.size);
    const h = r.size * LINE_HEIGHT;
    const hidden: PlacedLabel = { id: r.id, kind: r.kind, text: '', x: r.at.x, y: r.at.y, w: 0, h, visible: false };
    if (text === '') return hidden;
    // Centred above, centred below, then above and below shifted sideways by half the label width and the clearance.
    // Then the same, farther from the point, for a start or finish where the line leaves at an awkward angle.
    const near: Array<[number, number, number]> = [[-1, 0, 1], [1, 0, 1], [-1, -1, 1], [-1, 1, 1], [1, -1, 1], [1, 1, 1]];
    const tries = [...near, ...near.map(([d, sh]): [number, number, number] => [d, sh, FAR_LIFT])];
    for (const [dir, shift, far] of tries) {
      const cx = r.at.x + shift * (w / 2 + options.clearance + 1);
      const cy = r.at.y + dir * (options.lift * far + h / 2);
      const box = { l: cx - w / 2, r: cx + w / 2, t: cy - h / 2, b: cy + h / 2 };
      if (!insideFrame(box, options.frame) || coversLine(box, path, options.clearance)) continue;
      // A clear place that an earlier label already holds means this later label is left out.
      if (taken.some((t) => boxesOverlap(t, box))) return hidden;
      taken.push(box);
      return { id: r.id, kind: r.kind, text, x: cx, y: cy, w, h, visible: true };
    }
    return hidden;
  });
}
