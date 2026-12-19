// Small pure rules of the interior drawing: wheel angle, pressed pedal, run time, curvature readout.
import { clamp } from '../../../core/math';

/** Steering −1…+1 turns the wheel −0.5…+0.5 rad (docs/interior-ui.md §5.4). */
export const WHEEL_MAX_RADIANS = 0.5;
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

/** Signed value with two decimals; a turn that rounds to nothing reads 0.00. */
export function formatCurvature(curvature: number): string {
  const v = clamp(curvature, -1, 1);
  const text = Math.abs(v).toFixed(2);
  if (text === '0.00') return text;
  return `${v < 0 ? '-' : '+'}${text}`;
}

/** The filled part of a bar of `width` with a centre tick: x from the centre (negative to the left), and its width. */
export function readoutBar(curvature: number, width: number): { x: number; w: number } {
  const v = clamp(curvature, -1, 1);
  const w = (Math.abs(v) * width) / 2;
  return { x: v < 0 ? -w : 0, w };
}
