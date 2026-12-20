/** The engine starts at the first gas press of a run, not when the window closes (AC-16). Phaser-free so it can be unit-tested. */
export interface EngineStart {
  /** One frame: true exactly once per run, on the first frame the gas is held while the car accepts input. */
  observe(gas: boolean, accepting: boolean): boolean;
  /** One frame: true once when braking has brought a moving car to a full stop; the engine then falls silent and starts again at the next gas press. */
  brakedToStop(before: number, after: number, braking: boolean): boolean;
  /** Whether the engine has been started in this run. */
  started(): boolean;
  /** A new run (or a restart): the car is silent again. */
  reset(): void;
}

export function createEngineStart(): EngineStart {
  let started = false;
  return {
    observe(gas, accepting) {
      if (started || !accepting || !gas) return false;
      started = true;
      return true;
    },
    brakedToStop(before, after, braking) {
      if (!started || !braking || before <= 0 || after > 0) return false;
      started = false;
      return true;
    },
    started: () => started,
    reset() {
      started = false;
    },
  };
}
