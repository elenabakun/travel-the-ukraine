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
export const PAUSE_KEYS: readonly string[] = ['Esc', 'P', 'p'];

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
