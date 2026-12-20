// The pause window is the start screen in its pause mode (start-screen.ts); what is left here are its keys and the press tracker.

/** The pause key, desktop: opens the pause window while driving and closes it while paused. */
export const PAUSE_KEYS: readonly string[] = ['Esc', 'P'];

export const isPauseKey = (key: string): boolean => PAUSE_KEYS.includes(key);

/**
 * Remembers whether the press in progress began on the main button «ПОЇХАЛИ ДАЛІ!». Its release (`pointerup`, which Phaser takes from `touchend` on a phone)
 * starts a suspended audio context again: the HTML Standard does not count an Esc keydown as a user activation, and a touch gives its
 * activation on the release, not on `touchstart` (https://html.spec.whatwg.org/multipage/interaction.html#activation-triggering-input-event;
 * the touch case is shown by the web-platform test `html/user-activation/activation-trigger-touch.tentative.html`). Whether iOS Safari needs this
 * is not known (hypothesis, to check on a real iPhone: SAD R6).
 */
export interface PressTracker {
  /** A pointer went down; `onButton` says whether it is on the button. */
  press(onButton: boolean): void;
  /** The pointer went up: true once if its press began on the button. */
  release(): boolean;
  /** The touch was taken away: the release will not count. */
  cancel(): void;
}

export function createPressTracker(): PressTracker {
  let onButton = false;
  return {
    press(on) {
      onButton = on;
    },
    release() {
      const was = onButton;
      onButton = false;
      return was;
    },
    cancel() {
      onButton = false;
    },
  };
}
