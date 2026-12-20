// Fixed-step accumulator (ADR-0001): turns a frame's time into whole simulation steps.
import { SIM_STEP } from './drive';

/** One frame counts for at most this many seconds. */
export const FRAME_CAP = 0.1;
export const MAX_STEPS_PER_FRAME = 25;

/** Guards `floor` against a product like 2.9999999 for an exact multiple of the step. */
const EPSILON = 1e-9;

/**
 * `remainder` is the time carried from the last frame, `frameDt` the new frame time.
 * Returns the whole steps to run now and the time carried on; a frame of 0 or less runs nothing.
 */
export function advance(remainder: number, frameDt: number): { steps: number; remainder: number } {
  if (!(frameDt > 0)) return { steps: 0, remainder };
  const total = remainder + Math.min(frameDt, FRAME_CAP);
  const steps = Math.min(Math.floor(total / SIM_STEP + EPSILON), MAX_STEPS_PER_FRAME);
  return { steps, remainder: Math.max(0, total - steps * SIM_STEP) };
}
