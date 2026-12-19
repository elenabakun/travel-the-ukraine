import { describe, expect, it, vi } from 'vitest';
import { COLLAPSE_REDUCED_SECONDS, COLLAPSE_SECONDS, createCollapse, easeOutCubic } from './collapse';

describe('collapse model (AC-06, AC-16)', () => {
  it('has named durations', () => {
    expect(COLLAPSE_SECONDS).toBe(0.3);
    expect(COLLAPSE_REDUCED_SECONDS).toBe(0.15);
  });
  it('eases out: 0, 0.875 at the middle, 1', () => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(0.5)).toBeCloseTo(0.875);
    expect(easeOutCubic(1)).toBe(1);
  });
  it('is open at first and refuses car input', () => {
    const c = createCollapse();
    expect(c.phase()).toBe('open');
    expect(c.progress()).toBe(0);
    expect(c.acceptsCarInput()).toBe(false);
  });
  it('collapses over 0.3 s on a fake clock and then runs, once', () => {
    const onEnd = vi.fn();
    const c = createCollapse(onEnd);
    c.start({ reduceMotion: false });
    expect(c.phase()).toBe('collapsing');
    c.update(0.15);
    expect(c.progress()).toBeCloseTo(0.5);
    expect(c.acceptsCarInput()).toBe(false);
    expect(onEnd).not.toHaveBeenCalled();
    c.update(0.15);
    expect(c.phase()).toBe('running');
    expect(c.progress()).toBe(1);
    expect(c.acceptsCarInput()).toBe(true);
    c.update(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
  it('reduce motion fades in place over 0.15 s with scale 1', () => {
    const c = createCollapse();
    c.start({ reduceMotion: true });
    c.update(0.075);
    expect(c.scaleMode()).toBe('fade');
    expect(c.progress()).toBeCloseTo(0.5);
    c.update(0.075);
    expect(c.phase()).toBe('running');
  });
  it('a huge dt clamps at 1 and ends once', () => {
    const onEnd = vi.fn();
    const c = createCollapse(onEnd);
    c.start({ reduceMotion: false });
    c.update(60);
    expect(c.progress()).toBe(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
  it('ignores a second start while collapsing', () => {
    const c = createCollapse();
    c.start({ reduceMotion: false });
    c.update(0.1);
    c.start({ reduceMotion: false });
    c.update(0.1);
    expect(c.progress()).toBeCloseTo(2 / 3);
  });
  it('openWithoutAnimation goes straight to open with progress 0', () => {
    const c = createCollapse();
    c.start({ reduceMotion: false });
    c.update(1);
    c.openWithoutAnimation();
    expect(c.phase()).toBe('open');
    expect(c.progress()).toBe(0);
    expect(c.acceptsCarInput()).toBe(false);
  });
});
