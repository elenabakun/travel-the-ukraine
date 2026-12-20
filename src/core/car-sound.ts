// Pure car-sound rules (docs/sound-design.md, ADR-0003): the shell applies these targets, core plays nothing.
import { BRAKE_EXTREME_MIN_SPEED, BRAKE_HOLD_SECONDS, BRAKE_NORMAL_MIN_SPEED } from './brake-rules';
import { TOP_SPEED } from './drive';

export { BRAKE_EXTREME_MIN_SPEED, BRAKE_HOLD_SECONDS, BRAKE_NORMAL_MIN_SPEED };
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

/** A healthy start: the base engine loop runs no later than this long after the start sound begins (sound-design S3). */
export const IDLE_AFTER_START_SECONDS = 1;
/** Every one-shot varies by up to ±5% in pitch and ±10% in volume (G3). */
export const ONE_SHOT_PITCH_SPREAD = 0.05;
export const ONE_SHOT_VOLUME_SPREAD = 0.1;
/** The engine bus ducks within this long when an effect starts, and starts returning after the hold (G4). */
export const DUCK_ATTACK_SECONDS = 0.02;
export const DUCK_HOLD_SECONDS = 0.1;
/** The master limiter (G4, ADR-0003): no clipping when the effects play over the engine. */
export const LIMITER = { threshold: -3, knee: 0, ratio: 20, attack: 0.003, release: 0.1 } as const;

/** `1 ± spread`, from a random source in 0…1. */
export const oneShotJitter = (spread: number, random: () => number): number => 1 + (random() * 2 - 1) * spread;

/** What the mixer does now; core plays nothing (ADR-0003). */
export type CarSoundCommand = 'play-start' | 'play-idle' | 'stop-all';

export interface CarSoundSequencer {
  /** The shrink ended. `startSeconds`: length of the picked start sound, null when none can be played. */
  runBegin(o: { muted: boolean; startSeconds: number | null }): CarSoundCommand[];
  /** One frame of `dt` seconds while the car runs. */
  tick(dt: number, muted: boolean): CarSoundCommand[];
  /** The pause (or the end of the run): every car sound stops. */
  pause(): CarSoundCommand[];
  /** The window rolled back: the idle loop again, with no start sound unless the engine never started. */
  resume(o: { muted: boolean; startSeconds: number | null }): CarSoundCommand[];
}

/** The order of the engine sounds: start sound, then the idle loop at most {@link IDLE_AFTER_START_SECONDS} later; silent while muted or paused. */
export function createCarSoundSequencer(): CarSoundSequencer {
  let begun = false;
  let running = false;
  let idleIn: number | null = null;
  let idleDue = false;

  const release = (muted: boolean): CarSoundCommand[] => {
    if (!running || muted || !idleDue) return [];
    idleDue = false;
    return ['play-idle'];
  };

  const begin = (o: { muted: boolean; startSeconds: number | null }): CarSoundCommand[] => {
    begun = true;
    running = true;
    idleIn = null;
    idleDue = true;
    if (o.muted) return [];
    if (o.startSeconds === null) return release(false);
    idleDue = false;
    idleIn = Math.min(o.startSeconds, IDLE_AFTER_START_SECONDS);
    return ['play-start'];
  };

  return {
    runBegin: begin,
    tick(dt, muted) {
      if (!running) return [];
      if (idleIn !== null) {
        idleIn -= dt;
        if (idleIn <= 1e-9) {
          idleIn = null;
          idleDue = true;
        }
      }
      return release(muted);
    },
    pause() {
      running = false;
      idleIn = null;
      idleDue = false;
      return ['stop-all'];
    },
    resume(o) {
      if (!begun) return begin(o);
      running = true;
      idleIn = null;
      idleDue = true;
      return release(o.muted);
    },
  };
}
