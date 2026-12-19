// Active fingers → raw held controls, polled once per frame (phone layout). A finger that slides off a control no longer
// matches it, and a cancelled touch or a hidden page is released (Phaser clears `isDown` on touchcancel; `clear()` covers the page).

import type { Input, Scene } from 'phaser';
import { hitTest, type Finger } from './model/touch-layout';
import type { RawInput } from './model/resolve-controls';

/** Mouse + this many touches, so a thumb on a pad and a thumb on a pedal both count. */
const EXTRA_POINTERS = 3;

export class TouchInput {
  private cleared = false;

  constructor(private readonly scene: Scene) {
    scene.input.addPointer(EXTRA_POINTERS);
  }

  /** Reference-pixel positions of the fingers that are down now (the canvas is reference-sized, so pointer coordinates are too). */
  private fingers(): Finger[] {
    return this.scene.input.manager.pointers.filter((p: Input.Pointer) => p.isDown).map((p) => ({ x: p.x, y: p.y }));
  }

  raw(): RawInput {
    if (this.cleared) {
      // After a clear, fingers that are still down are ignored until all are lifted: they must press again.
      if (this.fingers().length === 0) this.cleared = false;
      return { left: false, right: false, gas: false, brake: false };
    }
    return hitTest(this.fingers());
  }

  clear(): void {
    this.cleared = true;
  }
}
