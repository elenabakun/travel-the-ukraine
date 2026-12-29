// Fitting the finished path into a frame: one scale for both directions, so proportions are kept (spec §1).
// The insets keep the stroke, the player's marker and the names of the start and the finish inside the frame (spec §6 Fit).

import { bounds, type Point } from '../../../core/polyline';
import { PATCH_DEPTH_WIDTHS, PATCH_GAP_WIDTHS, type MapStyle } from './map-style';

export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Insets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Fit {
  scale: number;
  offsetX: number;
  offsetY: number;
}

/** Radius of the `map-car` picture (36×36 reference pixels, docs/interior-ui.md §5.3). */
export const CAR_MARKER_RADIUS = 18;
/** The marker dot of the large map is this many times the line width across. */
export const DOT_MARKER_WIDTHS = 1.9;
const NAME_SIZE_SHARE = 0.14;
const NAME_MIN = 12;
const NAME_MAX = 22;
/** A name label stands this many label heights above its point, at the most. */
const NAME_LIFT = 0.5;

/** Size of the village names in a frame: 14% of its height, kept between 12 and 22 reference pixels. */
export function nameLabelSize(frame: Frame): number {
  return Math.min(NAME_MAX, Math.max(NAME_MIN, frame.h * NAME_SIZE_SHARE));
}

export function markerRadius(style: MapStyle): number {
  if (style.marker === 'car') return CAR_MARKER_RADIUS;
  if (style.marker === 'dot') return (style.baseWidth * DOT_MARKER_WIDTHS) / 2;
  return 0;
}

/** How far a field patch reaches from the centre line: its gap, its depth and half the stroke; a patch may lie on any side of the screen path. */
export function patchReach(style: MapStyle): number {
  return style.fieldPatches ? style.baseWidth * (PATCH_GAP_WIDTHS + PATCH_DEPTH_WIDTHS) : 0;
}

/** Room the path needs around it: half the stroke, the marker, the field patches, and the village names above the ends (the start and the finish are villages). */
export function insetsFor(style: MapStyle, frame: Frame): Insets {
  const half = style.baseWidth / 2;
  const marker = markerRadius(style);
  const label = style.villageNames ? nameLabelSize(frame) : 0;
  const reach = patchReach(style);
  const side = Math.max(half, marker, label / 2, reach);
  return {
    left: side,
    right: side,
    top: Math.max(half, marker, label * (1.2 + NAME_LIFT), reach),
    bottom: Math.max(half, marker, reach),
  };
}

/** One scale for both directions, the path centred in what is left of the frame after the insets. */
export function fitPath(path: readonly Point[], frame: Frame, insets: Insets): Fit {
  const b = bounds(path);
  const availW = Math.max(0, frame.w - insets.left - insets.right);
  const availH = Math.max(0, frame.h - insets.top - insets.bottom);
  const scales: number[] = [];
  if (b.width > 0) scales.push(availW / b.width);
  if (b.height > 0) scales.push(availH / b.height);
  const scale = scales.length === 0 ? 1 : Math.min(...scales);
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  return {
    scale,
    offsetX: frame.x + insets.left + availW / 2 - cx * scale,
    offsetY: frame.y + insets.top + availH / 2 - cy * scale,
  };
}

export function toFrame(fit: Fit, p: Point): Point {
  return { x: p.x * fit.scale + fit.offsetX, y: p.y * fit.scale + fit.offsetY };
}
