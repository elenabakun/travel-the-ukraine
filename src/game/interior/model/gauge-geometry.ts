// Speed gauge geometry (docs/interior-ui.md §5.1): the arc sweep, the colour limits and the number shown.
import { clamp } from '../../../core/math';

/** The arc starts and ends at these angles (0° = right, clockwise). */
export const ARC_START_DEGREES = 144;
export const ARC_END_DEGREES = 396;
export const GAUGE_MAX_SPEED = 160;
/** The car's condition shown in this step: it cannot be hurt yet (default value). */
export const CONDITION_PERCENT = 100;
/* The colours (green to 96, yellow to 128, red above) are painted into the `gauge-arc-speed` sprite (interior-ui.md §5.1). */

/** The whole number the screen shows: rounded, never below 0 or above 160. */
export const displaySpeed = (speed: number): number => Math.round(clamp(speed, 0, GAUGE_MAX_SPEED));

/** The angle the lit arc ends at. */
export function arcAngle(speed: number): number {
  const fraction = clamp(speed, 0, GAUGE_MAX_SPEED) / GAUGE_MAX_SPEED;
  return ARC_START_DEGREES + (ARC_END_DEGREES - ARC_START_DEGREES) * fraction;
}

/** The wedge mask is built from points at most this many degrees apart. */
export const WEDGE_STEP_DEGREES = 4;

/** The polygon of the angular mask: the centre, then points of radius `radius` along the sweep up to the angle of `speed`; empty at speed 0. */
export function litWedge(cx: number, cy: number, radius: number, speed: number): Array<{ x: number; y: number }> {
  const end = arcAngle(speed);
  if (end <= ARC_START_DEGREES) return [];
  const steps = Math.ceil((end - ARC_START_DEGREES) / WEDGE_STEP_DEGREES);
  const points = [{ x: cx, y: cy }];
  for (let i = 0; i <= steps; i++) {
    const a = ((ARC_START_DEGREES + ((end - ARC_START_DEGREES) * i) / steps) * Math.PI) / 180;
    points.push({ x: cx + radius * Math.cos(a), y: cy + radius * Math.sin(a) });
  }
  return points;
}
