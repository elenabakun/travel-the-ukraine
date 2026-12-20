// Driving model (ADR-0001): pure, fixed-step; turns the controls into speed, smoothed wheel and curvature.
import { BRAKE_HOLD_SECONDS, BRAKE_NORMAL_MIN_SPEED } from './brake-rules';
import { clamp } from './math';

/** What the player asks for; the input layer resolves devices into this (steering −1…1, gas 0…1, brake 0…1). */
export interface Controls {
  steering: number;
  gas: number;
  brake: number;
}

export interface DriveState {
  /** km/h, 0…TOP_SPEED */
  speed: number;
  /** smoothed steering, −1…1 */
  wheel: number;
  /** turn indicator value, −1…1 */
  curvature: number;
  /** seconds since the run began */
  runSeconds: number;
  /** seconds the brake has been held without a break; 0 while it is not held */
  brakeHeld: number;
  /** the speed at which the full brake began (0 = no full brake going on); see FULL_BRAKE_SECONDS */
  fullBrakeFrom: number;
}

/** Fixed simulation step, seconds: 25 km/h per second × 0.004 s = 0.1 km/h (ADR-0001, R2). */
export const SIM_STEP = 0.004;
export const TOP_SPEED = 160;
/** km/h per second: about 5 s to 100 km/h, about 8 s to the top speed (set by the owner after the first play; spec §8). */
export const GAS_RATE = 100 / 5;
/** km/h per second: about 4 s from 100 to 0 (proposal, spec §8). */
export const BRAKE_RATE = 25;
/** km/h per second: the fall with neither gas nor brake. */
export const COASTING_RATE = 5;
/**
 * Holding the brake for BRAKE_HOLD_SECONDS at BRAKE_NORMAL_MIN_SPEED or more starts the full brake: the braking grows from
 * BRAKE_RATE and the car is at a full stop exactly FULL_BRAKE_SECONDS later, when the `brake-scrub` sound (1 s) ends
 * (the owner, 2026-12-20; sound-design §7). A shorter hold, or a lower speed, only takes speed off at BRAKE_RATE.
 */
export const FULL_BRAKE_SECONDS = 1;
/** Seconds the wheel takes to go from the centre to the key. */
export const WHEEL_SMOOTHING_SECONDS = 0.15;
/** curvature = wheel × speed ÷ CURVATURE_DIVISOR */
export const CURVATURE_DIVISOR = 160;

export function initialDriveState(): DriveState {
  return { speed: 0, wheel: 0, curvature: 0, runSeconds: 0, brakeHeld: 0, fullBrakeFrom: 0 };
}

/** One step of `dt` seconds. The brake wins over the gas; the wheel is a linear slew toward the steering. */
export function update(state: DriveState, controls: Controls, dt: number): DriveState {
  const brake = controls.brake > 0;
  const gas = clamp(controls.gas, 0, 1);
  const brakeHeld = brake ? state.brakeHeld + dt : 0;
  let fullBrakeFrom = brake ? state.fullBrakeFrom : 0;
  if (brake && fullBrakeFrom === 0 && brakeHeld >= BRAKE_HOLD_SECONDS - 1e-9 && state.speed >= BRAKE_NORMAL_MIN_SPEED) fullBrakeFrom = state.speed;

  let speed: number;
  if (fullBrakeFrom > 0) {
    // The braking grows linearly from BRAKE_RATE so that the speed reaches 0 exactly FULL_BRAKE_SECONDS after the full brake began.
    const t = brakeHeld - BRAKE_HOLD_SECONDS;
    const last = (2 * fullBrakeFrom) / FULL_BRAKE_SECONDS - BRAKE_RATE;
    const rate = BRAKE_RATE + ((last - BRAKE_RATE) * Math.max(t, 0)) / FULL_BRAKE_SECONDS;
    speed = t >= FULL_BRAKE_SECONDS - 1e-9 ? 0 : clamp(state.speed - rate * dt, 0, TOP_SPEED);
  } else {
    const rate = brake ? -BRAKE_RATE * clamp(controls.brake, 0, 1) : gas > 0 ? GAS_RATE * gas : -COASTING_RATE;
    speed = clamp(state.speed + rate * dt, 0, TOP_SPEED);
  }

  const target = clamp(controls.steering, -1, 1);
  const maxMove = dt / WHEEL_SMOOTHING_SECONDS;
  const wheel = state.wheel + clamp(target - state.wheel, -maxMove, maxMove);

  const curvature = clamp((wheel * speed) / CURVATURE_DIVISOR, -1, 1);
  return { speed, wheel, curvature, runSeconds: state.runSeconds + dt, brakeHeld, fullBrakeFrom };
}
