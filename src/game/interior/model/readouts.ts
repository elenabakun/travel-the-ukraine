// Small pure rules of the interior drawing: wheel angle, pressed pedal, run time.
import { WHEEL_LOCK_TURNS } from '../../../core/drive';
import { clamp } from '../../../core/math';

/** The wheel share −1…+1 turns the painted wheel by up to ±WHEEL_LOCK_TURNS turns, 1.25 turns = 7.85 rad (docs/interior-ui.md §5.4). */
export const WHEEL_MAX_RADIANS = WHEEL_LOCK_TURNS * 2 * Math.PI;
/** A held pedal is drawn this many reference px lower and slightly darker (docs/interior-ui.md §5.7). */
export const PEDAL_PRESS_OFFSET = 4;
export const PEDAL_PRESSED_TINT = 0xc8c8c8;

export const wheelRotation = (wheel: number): number => clamp(wheel, -1, 1) * WHEEL_MAX_RADIANS;

export const pedalPose = (pressed: boolean): { dy: number; tint: number } =>
  pressed ? { dy: PEDAL_PRESS_OFFSET, tint: PEDAL_PRESSED_TINT } : { dy: 0, tint: 0xffffff };

/** `mm:ss` of the whole seconds since the run began; minutes not capped. */
export function formatRunTime(seconds: number): string {
  const total = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
