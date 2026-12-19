// Keys → raw held controls. It knows nothing about the car or the window; the race scene clears it when the pause opens
// or the page is left, and reads `raw()` once per frame (ADR-0002).

import { applyKey } from './model/key-map';
import type { RawInput } from './model/resolve-controls';

export class KeyboardInput {
  private readonly state: RawInput = { left: false, right: false, gas: false, brake: false };
  private readonly down = new Set<string>();

  constructor(private readonly target: Window = window) {
    target.addEventListener('keydown', this.onDown);
    target.addEventListener('keyup', this.onUp);
  }

  private readonly onDown = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // The arrow keys also scroll the page; a handled key never reaches the browser.
    if (applyKey(this.state, e.code, true, e.repeat, this.down)) e.preventDefault();
  };
  private readonly onUp = (e: KeyboardEvent): void => {
    applyKey(this.state, e.code, false, false, this.down);
  };

  raw(): RawInput {
    return { ...this.state };
  }

  /** Every key counts as released; keys still held must be pressed again. */
  clear(): void {
    this.down.clear();
    this.state.left = this.state.right = this.state.gas = this.state.brake = false;
  }

  destroy(): void {
    this.target.removeEventListener('keydown', this.onDown);
    this.target.removeEventListener('keyup', this.onUp);
  }
}
