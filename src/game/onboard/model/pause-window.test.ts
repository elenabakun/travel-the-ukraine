import { describe, expect, it } from 'vitest';
import { PAUSE_BUTTON, PAUSE_KEYS, isPauseKey, pauseWindowButtons } from './pause-window';

describe('pause window model (AC-22)', () => {
  it('has one primary button, Продовжити, with the play icon, focused', () => {
    const buttons = pauseWindowButtons();
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toEqual(PAUSE_BUTTON);
    expect(PAUSE_BUTTON).toMatchObject({ id: 'resume', icon: 'play', primary: true, focused: true });
  });

  it('the pause key is Esc or P in either case', () => {
    expect(PAUSE_KEYS).toEqual(['Esc', 'P', 'p']);
    for (const k of ['Esc', 'P', 'p']) expect(isPauseKey(k)).toBe(true);
    for (const k of ['Enter', 'Space', 'ArrowUp', 'q']) expect(isPauseKey(k)).toBe(false);
  });

  it('the resume button\'s own keys are Enter and Space', () => {
    expect(PAUSE_BUTTON.keys).toEqual(['Enter', 'Space']);
  });
});
