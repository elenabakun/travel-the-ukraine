// Driving model (ADR-0001): pure, fixed-step; turns the controls into speed, wheel and curvature.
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
  /** metres driven along the route since the start; never decreases (the navigator reads it) */
  distance: number;
  /** the wheel as a share of its lock, −1…1 (+1 = WHEEL_LOCK_TURNS turns to the right) */
  wheel: number;
  /** turn indicator value, −1…1 */
  curvature: number;
  /** seconds since the run began */
  runSeconds: number;
  /** seconds the brake has been held without a break; 0 while it is not held */
  brakeHeld: number;
  /** the speed at which the full brake began (0 = no full brake going on); see FULL_BRAKE_SECONDS */
  fullBrakeFrom: number;
  /** seconds the steering has been held in one direction without a break, signed like the steering; 0 while it is not held */
  steerHeld: number;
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
/** Turns of the wheel from the centre to the lock, each side (a car has 2.3-3 turns from lock to lock: docs/engine-and-braking.md §7). */
export const WHEEL_LOCK_TURNS = 0.75;
/** Turns per second at the start of a hold, and after WHEEL_FULL_LOCK_SECONDS of it; the rate grows linearly in between. */
export const WHEEL_TURN_RATE_START = 0.3;
export const WHEEL_TURN_RATE_END = 1.2;
/** The hold after which the wheel is at the lock: start·T + (end − start)·T / 2 = WHEEL_LOCK_TURNS. */
export const WHEEL_FULL_LOCK_SECONDS = 1;
/** Turns per second back to the centre when the steering is released or the opposite way is pressed: 0.5 s from the lock. */
export const WHEEL_RETURN_RATE = 1.5;
/** The share by which the wheel turns slower at TOP_SPEED than at a standstill; linear in between. */
export const WHEEL_SPEED_SLOWDOWN = 0.4;
/** curvature = wheel × speed ÷ CURVATURE_DIVISOR */
export const CURVATURE_DIVISOR = 160;

export function initialDriveState(): DriveState {
  return { speed: 0, distance: 0, wheel: 0, curvature: 0, runSeconds: 0, brakeHeld: 0, fullBrakeFrom: 0, steerHeld: 0 };
}

/** One step of `dt` seconds. The brake wins over the gas; the wheel turns faster the longer the steering is held (docs/engine-and-braking.md §4). */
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

  const steering = clamp(controls.steering, -1, 1);
  const dir = Math.sign(steering);
  let steerHeld = dir === 0 || Math.sign(state.steerHeld) !== dir ? 0 : state.steerHeld;
  let wheel = state.wheel;
  const returnStep = (WHEEL_RETURN_RATE / WHEEL_LOCK_TURNS) * dt;
  if (dir === 0 || wheel * dir < 0) {
    // released, or the opposite way pressed: back to the centre first
    wheel = wheel > 0 ? Math.max(0, wheel - returnStep) : Math.min(0, wheel + returnStep);
  } else {
    steerHeld += dir * dt;
    const hold = Math.min(Math.abs(steerHeld) / WHEEL_FULL_LOCK_SECONDS, 1);
    const rate = (WHEEL_TURN_RATE_START + (WHEEL_TURN_RATE_END - WHEEL_TURN_RATE_START) * hold) * (1 - (WHEEL_SPEED_SLOWDOWN * state.speed) / TOP_SPEED) * Math.abs(steering);
    wheel = clamp(wheel + (dir * rate * dt) / WHEEL_LOCK_TURNS, -1, 1);
  }

  const curvature = clamp((wheel * speed) / CURVATURE_DIVISOR, -1, 1);
  return { speed, distance: state.distance + (speed / 3.6) * dt, wheel, curvature, runSeconds: state.runSeconds + dt, brakeHeld, fullBrakeFrom, steerHeld };
}
