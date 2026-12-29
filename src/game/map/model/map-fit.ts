// Fitting the finished path into a frame: one scale for both directions, so proportions are kept (spec §1).
// The insets keep the stroke, the player's marker and the labels А and Б inside the frame (spec §6 Fit).

import { bounds, type Point } from '../../../core/polyline';
import type { MapStyle } from './map-style';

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
const LABEL_MIN = 12;
const LABEL_MAX = 36;
/** The labels А and Б stand above their point at this many label heights. */
export const LABEL_LIFT = 1.25;

/** Size of the labels А and Б in a frame: 16% of its height, kept between 12 and 36 reference pixels. */
export function endLabelSize(frame: Frame): number {
  return Math.min(LABEL_MAX, Math.max(LABEL_MIN, frame.h * 0.16));
}

export function markerRadius(style: MapStyle): number {
  if (style.marker === 'car') return CAR_MARKER_RADIUS;
  if (style.marker === 'dot') return (style.baseWidth * DOT_MARKER_WIDTHS) / 2;
  return 0;
}

/** Room the path needs around it: half the stroke, the marker, and the labels А and Б above the ends. */
export function insetsFor(style: MapStyle, frame: Frame): Insets {
  const half = style.baseWidth / 2;
  const marker = markerRadius(style);
  const label = style.endLabels ? endLabelSize(frame) : 0;
  const side = Math.max(half, marker, label / 2);
  return {
    left: side,
    right: side,
    top: Math.max(half, marker, style.endLabels ? label * LABEL_LIFT + label / 2 : 0),
    bottom: Math.max(half, marker),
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
