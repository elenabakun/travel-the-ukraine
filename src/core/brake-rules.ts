// The thresholds that tell a light brake from a normal and an extreme one (sound-design §7). The sound rules and the driving model share
// them, so the full brake and the `brake-scrub` sound start at the same moment. No imports: both modules depend on this one.

/** Held at least this long, at least this fast / faster than this. */
export const BRAKE_HOLD_SECONDS = 0.5;
export const BRAKE_NORMAL_MIN_SPEED = 30;
export const BRAKE_EXTREME_MIN_SPEED = 100;
