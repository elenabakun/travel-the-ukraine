// The desktop key hint (docs/interior-ui.md §5.6): shown at the start, fades out once gas and steering were both used.
import type { Controls } from '../../../core/drive';
import type { LayoutProfile } from './layout-profile';

/** Seconds the hint takes to fade out (default value, may be tuned). */
export const KEY_HINT_FADE_SECONDS = 0.5;

export interface KeyHint {
  /** True until both gas and steering have been used; always false on the phone. */
  shown(): boolean;
  /** 1 while shown, falling to 0 over KEY_HINT_FADE_SECONDS after it stops being shown. */
  alpha(): number;
  /** Feed the resolved controls of a step that the car accepted. */
  observe(controls: Controls): void;
  update(dt: number): void;
}

export function createKeyHint(layout: LayoutProfile): KeyHint {
  const phone = layout === 'phone';
  let usedGas = false;
  let usedSteering = false;
  let alpha = phone ? 0 : 1;
  const shown = (): boolean => !phone && !(usedGas && usedSteering);
  return {
    shown,
    alpha: () => alpha,
    observe(c) {
      if (c.gas > 0) usedGas = true;
      if (c.steering !== 0) usedSteering = true;
    },
    update(dt) {
      if (!shown()) alpha = Math.max(0, alpha - dt / KEY_HINT_FADE_SECONDS);
    },
  };
}
