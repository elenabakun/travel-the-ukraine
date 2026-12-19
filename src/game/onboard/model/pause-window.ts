// The pause window's content (docs/onboard-computer.md §6): one primary button and the keys that resume.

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
