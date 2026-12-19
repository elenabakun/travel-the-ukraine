// Speed gauge geometry (docs/interior-ui.md §5.1): the arc sweep, the colour limits and the number shown.
import { clamp } from '../../../core/math';

/** The arc starts and ends at these angles (0° = right, clockwise). */
export const ARC_START_DEGREES = 144;
export const ARC_END_DEGREES = 396;
export const GAUGE_MAX_SPEED = 160;
/** The lit arc is green up to and including this number, yellow up to and including the next (default values). */
export const GREEN_LIMIT = 96;
export const YELLOW_LIMIT = 128;

export type GaugeColour = 'green' | 'yellow' | 'red';

/** The whole number the screen shows: rounded, never below 0 or above 160. */
export const displaySpeed = (speed: number): number => Math.round(clamp(speed, 0, GAUGE_MAX_SPEED));

/** The angle the lit arc ends at. */
export function arcAngle(speed: number): number {
  const fraction = clamp(speed, 0, GAUGE_MAX_SPEED) / GAUGE_MAX_SPEED;
  return ARC_START_DEGREES + (ARC_END_DEGREES - ARC_START_DEGREES) * fraction;
}

/** Colour by the number shown, so 96.4 (shown 96) is green and 128.5 (shown 129) is red. */
export function speedColour(speed: number): GaugeColour {
  const shown = displaySpeed(speed);
  if (shown <= GREEN_LIMIT) return 'green';
  return shown <= YELLOW_LIMIT ? 'yellow' : 'red';
}
