import { describe, expect, it } from 'vitest';
import { MIN_HIT_REF_PX, contains, WINDOW } from './start-layout';
import { PAUSE_BUTTON, PAUSE_KEYS, createPressTracker, isPauseKey, pauseButtonRect, pauseWindowButtons } from './pause-window';

describe('pause window model (AC-22)', () => {
  it('has one primary button, Продовжити, with the play icon, focused', () => {
    const buttons = pauseWindowButtons();
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toEqual(PAUSE_BUTTON);
    expect(PAUSE_BUTTON).toMatchObject({ id: 'resume', icon: 'play', primary: true, focused: true });
  });

  it('the pause key is Esc or P in either case', () => {
    expect(PAUSE_KEYS).toEqual(['Esc', 'P']);
    for (const k of ['Esc', 'P']) expect(isPauseKey(k)).toBe(true);
    for (const k of ['Enter', 'Space', 'ArrowUp', 'q', 'p']) expect(isPauseKey(k)).toBe(false);
  });

  it('the resume button\'s own keys are Enter and Space', () => {
    expect(PAUSE_BUTTON.keys).toEqual(['Enter', 'Space']);
  });

  it.each(['desktop', 'phone'] as const)('the button is centred in the %s window and at least 70 CSS px on its shorter side', (profile) => {
    const r = pauseButtonRect(profile);
    const w = WINDOW[profile];
    expect(r.x + r.w / 2).toBeCloseTo(w.x + w.w / 2, 6);
    expect(r.y + r.h / 2).toBeCloseTo(w.y + w.h / 2, 6);
    expect(Math.min(r.w, r.h)).toBeGreaterThanOrEqual(MIN_HIT_REF_PX);
    expect(contains(w, r.x, r.y)).toBe(true);
    expect(contains(w, r.x + r.w - 1, r.y + r.h - 1)).toBe(true);
  });
});

describe('press tracker: the release of a press on «Продовжити» is the audio unlock (AC-22, R6)', () => {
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
