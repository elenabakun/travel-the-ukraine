// Speed gauge geometry (docs/interior-ui.md §5.1): the arc sweep, the colour limits and the number shown.
import { clamp } from '../../../core/math';

/** The arc starts and ends at these angles (0° = right, clockwise). */
export const ARC_START_DEGREES = 144;
export const ARC_END_DEGREES = 396;
export const GAUGE_MAX_SPEED = 160;
/** The car's condition shown in this step: it cannot be hurt yet (default value). */
export const CONDITION_PERCENT = 100;
/** The colour limits of the arc (default values, interior-ui.md §5.1): green up to and including 96, yellow up to and including 128, red above. */
export const GREEN_LIMIT = 96;
export const YELLOW_LIMIT = 128;

/** The whole number the screen shows: rounded, never below 0 or above 160. */
export const displaySpeed = (speed: number): number => Math.round(clamp(speed, 0, GAUGE_MAX_SPEED));

/** The angle the lit arc ends at. */
export function arcAngle(speed: number): number {
  const fraction = clamp(speed, 0, GAUGE_MAX_SPEED) / GAUGE_MAX_SPEED;
  return ARC_START_DEGREES + (ARC_END_DEGREES - ARC_START_DEGREES) * fraction;
}

/** The wedge mask is built from points at most this many degrees apart. */
export const WEDGE_STEP_DEGREES = 4;

/** The polygon of a sector: the centre, then points of radius `radius` along the sweep from `fromDegrees` to `toDegrees`. */
export function wedgePoints(cx: number, cy: number, radius: number, fromDegrees: number, toDegrees: number): Array<{ x: number; y: number }> {
  const steps = Math.max(1, Math.ceil((toDegrees - fromDegrees) / WEDGE_STEP_DEGREES));
  const points = [{ x: cx, y: cy }];
  for (let i = 0; i <= steps; i++) {
    const a = ((fromDegrees + ((toDegrees - fromDegrees) * i) / steps) * Math.PI) / 180;
    points.push({ x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) });
  }
  return points;
}

/** The polygon of the angular mask: the sector from the start of the sweep to the angle of `speed`; empty at speed 0. */
export function litWedge(cx: number, cy: number, radius: number, speed: number): Array<{ x: number; y: number }> {
  const end = arcAngle(speed);
  return end <= ARC_START_DEGREES ? [] : wedgePoints(cx, cy, radius, ARC_START_DEGREES, end);
}

export type ArcColour = 'green' | 'yellow' | 'red';

/** The painted sprite of one colour band of the arc (150×150, the whole sweep in one colour). */
export const arcSpriteKey = (colour: ArcColour): string => `gauge-arc-${colour}`;
/** Every sprite the speed arc draws, loaded by `Boot` with the other interior sprites. */
export const ARC_SPRITES = ['gauge-arc-track', arcSpriteKey('green'), arcSpriteKey('yellow'), arcSpriteKey('red')] as const;

/** The coloured parts of the lit arc at `speed`, each as a sweep from one angle to another; empty at speed 0. */
export function arcBands(speed: number): Array<{ colour: ArcColour; from: number; to: number }> {
  const s = clamp(speed, 0, GAUGE_MAX_SPEED);
  const bands: Array<{ colour: ArcColour; from: number; to: number }> = [];
  const edges: Array<[ArcColour, number, number]> = [
    ['green', 0, GREEN_LIMIT],
    ['yellow', GREEN_LIMIT, YELLOW_LIMIT],
    ['red', YELLOW_LIMIT, GAUGE_MAX_SPEED],
  ];
  for (const [colour, lo, hi] of edges) {
    if (s <= lo) break;
    bands.push({ colour, from: arcAngle(lo), to: arcAngle(Math.min(s, hi)) });
  }
  return bands;
}
