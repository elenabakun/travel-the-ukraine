import { describe, expect, it } from 'vitest';
import { PAUSE_KEYS, createPressTracker, isPauseKey } from './pause-window';

describe('pause keys (AC-21, AC-22)', () => {
  it('the pause key is Esc or P in either case', () => {
    expect(PAUSE_KEYS).toEqual(['Esc', 'P']);
    for (const k of ['Esc', 'P']) expect(isPauseKey(k)).toBe(true);
    for (const k of ['Enter', 'Space', 'ArrowUp', 'q', 'p']) expect(isPauseKey(k)).toBe(false);
  });
});

describe('press tracker: the release of a press on «ПОЇХАЛИ ДАЛІ!» is the audio unlock (AC-22, R6)', () => {
  it('a release after a press on the button unlocks, once', () => {
    const t = createPressTracker();
    t.press(true);
    expect(t.release()).toBe(true);
    expect(t.release()).toBe(false);
  });

  it('a release with no press on the button unlocks nothing', () => {
    const t = createPressTracker();
    t.press(false);
    expect(t.release()).toBe(false);
    expect(createPressTracker().release()).toBe(false);
  });

  it('a cancelled press (the touch was taken away) unlocks nothing', () => {
    const t = createPressTracker();
    t.press(true);
    t.cancel();
    expect(t.release()).toBe(false);
  });

  it('the latest press decides', () => {
    const t = createPressTracker();
    t.press(true);
    t.press(false);
    expect(t.release()).toBe(false);
  });
});
