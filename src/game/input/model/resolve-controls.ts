// Raw held controls → `Controls` (ADR-0002): opposite steering cancels, the car is gated by the window phase,
// and a control held while the car was gated stays neutral until it has been seen at rest once (the latch).
// Brake over gas is core's rule (ADR-0001), so both are passed on.
import type { Controls } from '../../../core/drive';

/** What the keys or fingers hold right now, one flag per control. */
export interface RawInput {
  left: boolean;
  right: boolean;
  gas: boolean;
  brake: boolean;
}

export const NEUTRAL: Controls = { steering: 0, gas: 0, brake: 0 };

/** Which pads and pedals are drawn pressed: what the car receives, so none while a window is open or while a control is latched. */
export const pressedFrom = (c: Controls): RawInput => ({ left: c.steering < 0, right: c.steering > 0, gas: c.gas > 0, brake: c.brake > 0 });

export interface ResolvedControls {
  controls: Controls;
  /** The raw controls held right now while the car does not accept input (empty when it does). */
  held: RawInput;
}

export interface ControlResolver {
  /** Call once per frame with the phase machine's `acceptsCarInput()`. */
  resolve(raw: RawInput, acceptsCarInput: boolean): ResolvedControls;
  /** Focus lost or page hidden: every control must be seen at rest again before it counts. */
  release(): void;
}

const KEYS = ['left', 'right', 'gas', 'brake'] as const;
const none = (): RawInput => ({ left: false, right: false, gas: false, brake: false });

export function createControlResolver(): ControlResolver {
  const latched = none();
  return {
    resolve(raw, acceptsCarInput) {
      if (!acceptsCarInput) {
        // While gated every held control is latched, a released one is free.
        for (const k of KEYS) latched[k] = raw[k];
        return { controls: NEUTRAL, held: { ...raw } };
      }
      for (const k of KEYS) if (latched[k] && !raw[k]) latched[k] = false;
      const live = { left: raw.left && !latched.left, right: raw.right && !latched.right, gas: raw.gas && !latched.gas, brake: raw.brake && !latched.brake };
      return {
        controls: { steering: (live.right ? 1 : 0) - (live.left ? 1 : 0), gas: live.gas ? 1 : 0, brake: live.brake ? 1 : 0 },
        held: none(),
      };
    },
    release() {
      for (const k of KEYS) latched[k] = true;
    },
  };
}
