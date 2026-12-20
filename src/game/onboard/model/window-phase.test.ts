import { describe, expect, it, vi } from 'vitest';
import { WINDOW_MOVE_SECONDS, WINDOW_REDUCED_SECONDS, createWindowPhase, easeOutCubic } from './window-phase';

const full = { reduceMotion: false };
const reduced = { reduceMotion: true };

describe('named durations', () => {
  it('0.3 s move, 0.15 s fade', () => {
    expect(WINDOW_MOVE_SECONDS).toBe(0.3);
    expect(WINDOW_REDUCED_SECONDS).toBe(0.15);
  });
});

describe('easing', () => {
  it('eases out: 0, 0.875 at the middle, 1', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875);
    expect(easeOutCubic(1)).toBe(1);
  });
});

describe('start (AC-01, AC-01b, AC-02, AC-19)', () => {
  it('begins on the start screen and gates the car', () => {
    const w = createWindowPhase();
    expect(w.phase()).toBe('start-open');
    expect(w.acceptsCarInput()).toBe(false);
    expect(w.progress()).toBe(0);
  });

  it('shrinks over 0.3 s on a fake clock, begins the run once, and only then accepts the car', () => {
    const onRunBegin = vi.fn();
    const w = createWindowPhase({ onRunBegin });
    w.start(full);
    expect(w.phase()).toBe('collapsing');
    expect(w.scaleMode()).toBe('shrink');
    w.update(0.15);
    expect(w.progress()).toBeCloseTo(0.5);
    expect(w.acceptsCarInput()).toBe(false);
    expect(onRunBegin).not.toHaveBeenCalled();
    w.update(0.15);
    expect(w.phase()).toBe('driving');
    expect(w.acceptsCarInput()).toBe(true);
    expect(onRunBegin).toHaveBeenCalledTimes(1);
    w.update(1);
    expect(onRunBegin).toHaveBeenCalledTimes(1);
  });

  it('reduce motion fades in place over 0.15 s', () => {
    const w = createWindowPhase();
    w.start(reduced);
    expect(w.scaleMode()).toBe('fade');
    w.update(0.14);
    expect(w.phase()).toBe('collapsing');
    w.update(0.02);
    expect(w.phase()).toBe('driving');
  });

  it('a second start press during the shrink does nothing: no restart, no double run', () => {
    const onRunBegin = vi.fn();
    const w = createWindowPhase({ onRunBegin });
    w.start(full);
    w.update(0.2);
    w.start(full);
    expect(w.progress()).toBeCloseTo(0.2 / 0.3);
    w.update(0.1);
    expect(w.phase()).toBe('driving');
    expect(onRunBegin).toHaveBeenCalledTimes(1);
    w.start(full);
    expect(w.phase()).toBe('driving');
  });
});

describe('pause (AC-21, AC-23, R5)', () => {
  const driving = () => {
    const w = createWindowPhase();
    w.start(full);
    w.update(0.3);
    return w;
  };

  it('a pause request on the start screen changes nothing (AC-23)', () => {
    const w = createWindowPhase();
    expect(w.requestPause(full)).toBe(false);
    expect(w.phase()).toBe('start-open');
  });

  it('a pause request during the shrink is kept and applied when the shrink ends: the run never gets control (AC-09, review 2026-12-19)', () => {
    const onRunBegin = vi.fn();
    const w = createWindowPhase({ onRunBegin });
    w.start(full);
    w.update(0.1);
    expect(w.requestPause(full)).toBe(true);
    expect(w.pausePending()).toBe(true);
    expect(w.phase()).toBe('collapsing');
    expect(w.acceptsCarInput()).toBe(false);
    w.update(0.2);
    expect(w.pausePending()).toBe(false);
    expect(w.phase()).toBe('expanding');
    expect(w.acceptsCarInput()).toBe(false);
    w.update(0.3);
    expect(w.phase()).toBe('paused');
    expect(onRunBegin).toHaveBeenCalledTimes(1);
  });

  it('the hooks see the pause as pending while the move ends, so the shell can keep the engine off', () => {
    const seen: boolean[] = [];
    const w: ReturnType<typeof createWindowPhase> = createWindowPhase({ onRunBegin: () => seen.push(w.pausePending()) });
    w.start(full);
    w.requestPause(full);
    w.update(0.3);
    expect(seen).toEqual([true]);
  });

  it('a second pause request during the same move changes nothing', () => {
    const w = createWindowPhase();
    w.start(full);
    expect(w.requestPause(full)).toBe(true);
    expect(w.requestPause(full)).toBe(false);
  });

  it('a pending pause reads reduce motion when it was requested', () => {
    const w = createWindowPhase();
    w.start(full);
    w.requestPause(reduced);
    w.update(0.3);
    expect(w.scaleMode()).toBe('fade');
    w.update(0.16);
    expect(w.phase()).toBe('paused');
  });

  it('a hidden page opens the pause window with no animation, even from driving', () => {
    const onPaused = vi.fn();
    const w = createWindowPhase({ onPaused });
    w.start(full);
    w.update(0.3);
    expect(w.requestPause({ ...full, immediate: true })).toBe(true);
    expect(w.phase()).toBe('paused');
    expect(w.progress()).toBe(0);
    expect(onPaused).toHaveBeenCalledTimes(1);
  });

  it('a hidden page during the shrink finishes the shrink and ends in the open pause window', () => {
    const onRunBegin = vi.fn();
    const w = createWindowPhase({ onRunBegin });
    w.start(full);
    w.update(0.1);
    expect(w.requestPause({ ...full, immediate: true })).toBe(true);
    expect(w.phase()).toBe('paused');
    expect(onRunBegin).toHaveBeenCalledTimes(1);
  });

  it('a blur and then a hidden page during the shrink: the window is already open on return (AC-09)', () => {
    const onRunBegin = vi.fn();
    const w = createWindowPhase({ onRunBegin });
    w.start(full);
    w.update(0.1);
    expect(w.requestPause(full)).toBe(true);
    expect(w.phase()).toBe('collapsing');
    expect(w.requestPause({ ...full, immediate: true })).toBe(true);
    expect(w.phase()).toBe('paused');
    expect(w.pausePending()).toBe(false);
    expect(onRunBegin).toHaveBeenCalledTimes(1);
  });

  it('a blur and then a hidden page during the roll-back: the window is already open on return (AC-09)', () => {
    const seen: boolean[] = [];
    const w: ReturnType<typeof createWindowPhase> = createWindowPhase({ onResumed: () => seen.push(w.pausePending()) });
    w.start(full);
    w.update(0.3);
    w.requestPause({ ...full, immediate: true });
    w.requestResume(full);
    w.update(0.1);
    expect(w.requestPause(full)).toBe(true);
    expect(w.requestPause({ ...full, immediate: true })).toBe(true);
    expect(w.phase()).toBe('paused');
    expect(w.acceptsCarInput()).toBe(false);
    expect(seen).toEqual([true]); // the shell sees the pause as pending, so the engine stays off
  });

  it('two blurs during one move still change nothing the second time', () => {
    const w = createWindowPhase();
    w.start(full);
    w.update(0.1);
    expect(w.requestPause(full)).toBe(true);
    expect(w.requestPause(full)).toBe(false);
    expect(w.phase()).toBe('collapsing');
  });

  it('a hidden page while the window is already expanding opens it at once', () => {
    const w = createWindowPhase();
    w.start(full);
    w.update(0.3);
    w.requestPause(full);
    w.update(0.1);
    expect(w.requestPause({ ...full, immediate: true })).toBe(true);
    expect(w.phase()).toBe('paused');
  });

  it('a hidden page on the start screen or while paused changes nothing', () => {
    const w = createWindowPhase();
    expect(w.requestPause({ ...full, immediate: true })).toBe(false);
    expect(w.phase()).toBe('start-open');
  });

  it('driving → expanding (no car input) → paused', () => {
    const w = driving();
    expect(w.requestPause(full)).toBe(true);
    expect(w.phase()).toBe('expanding');
    expect(w.acceptsCarInput()).toBe(false);
    w.update(0.29);
    expect(w.phase()).toBe('expanding');
    w.update(0.02);
    expect(w.phase()).toBe('paused');
    expect(w.acceptsCarInput()).toBe(false);
  });

  it('blur and hidden together: the second request changes nothing', () => {
    const w = driving();
    expect(w.requestPause(full)).toBe(true);
    w.update(0.1);
    const p = w.progress();
    expect(w.requestPause(full)).toBe(false);
    expect(w.progress()).toBe(p);
    expect(w.phase()).toBe('expanding');
  });

  it('reduce motion read at the start of the expand: fade 0.15 s', () => {
    const w = driving();
    w.requestPause(reduced);
    expect(w.scaleMode()).toBe('fade');
    w.update(0.16);
    expect(w.phase()).toBe('paused');
  });
});

describe('resume (AC-22)', () => {
  const paused = () => {
    const w = createWindowPhase();
    w.start(full);
    w.update(0.3);
    w.requestPause(full);
    w.update(0.3);
    return w;
  };

  it('resume only works from paused', () => {
    const w = createWindowPhase();
    expect(w.requestResume(full)).toBe(false);
    w.start(full);
    w.update(0.3);
    expect(w.requestResume(full)).toBe(false);
    w.requestPause(full);
    expect(w.requestResume(full)).toBe(false);
    expect(w.phase()).toBe('expanding');
  });

  it('rolls back, and the car runs only when the window has finished moving', () => {
    const onResumed = vi.fn();
    const w = createWindowPhase({ onResumed });
    w.start(full);
    w.update(0.3);
    w.requestPause(full);
    w.update(0.3);
    expect(w.requestResume(full)).toBe(true);
    expect(w.phase()).toBe('resuming');
    expect(w.acceptsCarInput()).toBe(false);
    w.update(0.29);
    expect(w.acceptsCarInput()).toBe(false);
    expect(onResumed).not.toHaveBeenCalled();
    w.update(0.02);
    expect(w.phase()).toBe('driving');
    expect(w.acceptsCarInput()).toBe(true);
    expect(onResumed).toHaveBeenCalledTimes(1);
  });

  it('a second resume press during the roll-back does nothing', () => {
    const w = paused();
    w.requestResume(full);
    w.update(0.1);
    expect(w.requestResume(full)).toBe(false);
    expect(w.progress()).toBeCloseTo(0.1 / 0.3);
  });

  it('a pause request while resuming is kept: the window rolls back and opens again, the car never runs (AC-09)', () => {
    const onResumed = vi.fn();
    const w = createWindowPhase({ onResumed });
    w.start(full);
    w.update(0.3);
    w.requestPause(full);
    w.update(0.3);
    w.requestResume(full);
    w.update(0.1);
    expect(w.requestPause(full)).toBe(true);
    expect(w.phase()).toBe('resuming');
    expect(w.acceptsCarInput()).toBe(false);
    w.update(0.2);
    expect(w.phase()).toBe('expanding');
    expect(w.acceptsCarInput()).toBe(false);
    expect(onResumed).toHaveBeenCalledTimes(1);
  });

  it('calls onPaused once when the pause window is open', () => {
    const onPaused = vi.fn();
    const w = createWindowPhase({ onPaused });
    w.start(full);
    w.update(0.3);
    w.requestPause(full);
    expect(onPaused).not.toHaveBeenCalled();
    w.update(0.3);
    expect(onPaused).toHaveBeenCalledTimes(1);
  });
});

describe('openWithoutAnimation forgets a pending pause', () => {
  it('goes back to the start screen with nothing pending', () => {
    const w = createWindowPhase();
    w.start(full);
    w.requestPause(full);
    w.openWithoutAnimation();
    expect(w.pausePending()).toBe(false);
  });
});

describe('only driving accepts the car (AC-19)', () => {
  it('every other phase refuses', () => {
    const w = createWindowPhase();
    const seen: Record<string, boolean> = {};
    seen[w.phase()] = w.acceptsCarInput();
    w.start(full);
    seen[w.phase()] = w.acceptsCarInput();
    w.update(0.3);
    seen[w.phase()] = w.acceptsCarInput();
    w.requestPause(full);
    seen[w.phase()] = w.acceptsCarInput();
    w.update(0.3);
    seen[w.phase()] = w.acceptsCarInput();
    w.requestResume(full);
    seen[w.phase()] = w.acceptsCarInput();
    expect(seen).toEqual({
      'start-open': false,
      collapsing: false,
      driving: true,
      expanding: false,
      paused: false,
      resuming: false,
    });
  });

  it('openWithoutAnimation returns to the start screen', () => {
    const w = createWindowPhase();
    w.start(full);
    w.update(0.3);
    w.openWithoutAnimation();
    expect(w.phase()).toBe('start-open');
    expect(w.progress()).toBe(0);
  });
});
