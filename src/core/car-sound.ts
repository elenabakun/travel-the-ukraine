// Pure car-sound rules (docs/sound-design.md, ADR-0003): the shell applies these targets, core plays nothing.
import { TOP_SPEED } from './drive';
import { clamp } from './math';

/** Engine bus level while gas is pressed / released (sound-design E3) and the ramp between them. */
export const ENGINE_BUS_GAS = 1;
export const ENGINE_BUS_NO_GAS = 0.45;
export const BUS_TRANSITION_SECONDS = 0.15;
/** Engine bus level while a hit, crash or braking sound starts, and how fast it returns (G4). */
export const DUCK_LEVEL = 0.6;
export const DUCK_RETURN_SECONDS = 0.3;
/** Effects play at this multiple of the engine level (G4). */
export const EFFECTS_LEVEL = 1.4;

/** Engine pitch: rate = 0.75 + 1.25 × speed ÷ 160 (E2). */
export const ENGINE_RATE_MIN = 0.75;
export const ENGINE_RATE_SPAN = 1.25;

/** Braking classes (sound-design §7): held at least this long, at least this fast / faster than this. */
export const BRAKE_HOLD_SECONDS = 0.5;
export const BRAKE_NORMAL_MIN_SPEED = 30;
export const BRAKE_EXTREME_MIN_SPEED = 100;
export const BRAKE_SCRUB_GAIN = 0.7;
export const BRAKE_SKID_GAIN = 0.35;

export type BrakingClass = 'light' | 'normal' | 'extreme';

export function engineRate(speed: number): number {
  return ENGINE_RATE_MIN + (ENGINE_RATE_SPAN * clamp(speed, 0, TOP_SPEED)) / TOP_SPEED;
}

export function engineBusTarget(gasHeld: boolean): number {
  return gasHeld ? ENGINE_BUS_GAS : ENGINE_BUS_NO_GAS;
}

export function duckTarget(effectStarting: boolean): number {
  return effectStarting ? DUCK_LEVEL : 1;
}

/** light: held < 0.5 s or below 30 km/h; normal: from 30 up to and including 100; extreme: above 100. */
export function brakingClass(heldSeconds: number, speed: number): BrakingClass {
  if (heldSeconds < BRAKE_HOLD_SECONDS || speed < BRAKE_NORMAL_MIN_SPEED) return 'light';
  return speed > BRAKE_EXTREME_MIN_SPEED ? 'extreme' : 'normal';
}

/** A random file of the set that is not `last`; the same file when the set has only one; null when empty. */
export function pickWithoutRepeat<T>(set: readonly T[], last: T | null, random: () => number): T | null {
  if (set.length === 0) return null;
  const choices = set.length > 1 ? set.filter((f) => f !== last) : set;
  return choices[Math.min(choices.length - 1, Math.floor(random() * choices.length))];
}

/** The tyre squeal fades in and out over this long, and stops when the speed drops below the limit (sound-design §7). */
export const SQUEAL_FADE_SECONDS = 0.2;
export const SQUEAL_STOP_SPEED = 40;

export type BrakeSoundEvent = 'scrub' | 'skid-start' | 'skid-stop';

export interface BrakeSoundTracker {
  /** One frame of `dt` seconds; returns the sound to start or stop now, if any. */
  step(brakeHeld: boolean, speed: number, dt: number): BrakeSoundEvent | null;
  /** The run was paused or ended: stops a running squeal. */
  reset(): BrakeSoundEvent | null;
}

/** Decides when the braking sounds start and stop: the class is taken once, at the moment the brake has been held 0.5 s. */
export function createBrakeSoundTracker(): BrakeSoundTracker {
  let held = 0;
  let decided = false;
  let skidding = false;
  const stopSkid = (): BrakeSoundEvent | null => {
    if (!skidding) return null;
    skidding = false;
    return 'skid-stop';
  };
  return {
    step(brakeHeld, speed, dt) {
      if (!brakeHeld) {
        held = 0;
        decided = false;
        return stopSkid();
      }
      held += dt;
      if (skidding) return speed < SQUEAL_STOP_SPEED ? stopSkid() : null;
      if (decided || held < BRAKE_HOLD_SECONDS) return null;
      decided = true;
      const cls = brakingClass(held, speed);
      if (cls === 'normal') return 'scrub';
      if (cls === 'extreme') {
        skidding = true;
        return 'skid-start';
      }
      return null;
    },
    reset() {
      held = 0;
      decided = false;
      return stopSkid();
    },
  };
}
