// The pause window's content (docs/onboard-computer.md §6): one primary button and the keys that resume.

import type { LayoutProfile } from '../../input/model/layout-profile';
import { WINDOW, type Rect } from './start-layout';

export interface PauseButton {
  id: 'resume';
  /** Key of the label in the i18n files. */
  labelKey: 'pause.resume';
  icon: 'play';
  primary: true;
  /** Focus lands here when the window opens. */
  focused: true;
  /** The keys that press this button while it is focused. */
  keys: readonly string[];
}

export const PAUSE_BUTTON: PauseButton = {
  id: 'resume',
  labelKey: 'pause.resume',
  icon: 'play',
  primary: true,
  focused: true,
  keys: ['Enter', 'Space'],
};

/** The pause key, desktop: opens the pause window while driving and closes it while paused. */
export const PAUSE_KEYS: readonly string[] = ['Esc', 'P'];

export const isPauseKey = (key: string): boolean => PAUSE_KEYS.includes(key);

export const pauseWindowButtons = (): readonly PauseButton[] => [PAUSE_BUTTON];

/** The button's size in reference px: its shorter side is at least 70 CSS px (MIN_HIT_REF_PX). */
export const PAUSE_BUTTON_SIZE = { w: 560, h: 150 } as const;

/** The button's rectangle, centred in the pause window (screens.md SCR-03). */
export function pauseButtonRect(profile: LayoutProfile): Rect {
  const win = WINDOW[profile];
  const { w, h } = PAUSE_BUTTON_SIZE;
  return { x: win.x + (win.w - w) / 2, y: win.y + (win.h - h) / 2, w, h };
}

/**
 * Remembers whether the press in progress began on «Продовжити». Its release (`pointerup`, which Phaser takes from `touchend` on a phone)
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
