import { describe, expect, it } from 'vitest';
import { KEY_HINT_FADE_SECONDS, createKeyHint } from './key-hint';

const gas = { steering: 0, gas: 1, brake: 0 };
const steer = { steering: -1, gas: 0, brake: 0 };
const idle = { steering: 0, gas: 0, brake: 0 };

describe('key hint (AC-05)', () => {
  it('fades over a named duration', () => expect(KEY_HINT_FADE_SECONDS).toBe(0.5));

  it('is visible at the start of a run on desktop', () => {
    const h = createKeyHint('desktop');
    expect(h.shown()).toBe(true);
    expect(h.alpha()).toBe(1);
  });

  it('stays when only gas was used', () => {
    const h = createKeyHint('desktop');
    h.observe(gas);
    h.update(5);
    expect(h.shown()).toBe(true);
    expect(h.alpha()).toBe(1);
  });

  it('stays when only steering was used', () => {
    const h = createKeyHint('desktop');
    h.observe(steer);
    h.update(5);
    expect(h.alpha()).toBe(1);
  });

  it.each([
    ['gas then steering', [gas, idle, steer]],
    ['steering then gas', [steer, idle, gas]],
    ['both at once', [{ steering: 1, gas: 1, brake: 0 }]],
  ])('fades out once both were used: %s', (_name, seq) => {
    const h = createKeyHint('desktop');
    for (const c of seq) h.observe(c);
    expect(h.shown()).toBe(false);
    h.update(KEY_HINT_FADE_SECONDS / 2);
    expect(h.alpha()).toBeCloseTo(0.5);
    h.update(KEY_HINT_FADE_SECONDS);
    expect(h.alpha()).toBe(0);
  });

  it('does not return in this step', () => {
    const h = createKeyHint('desktop');
    h.observe(gas);
    h.observe(steer);
    h.update(1);
    h.observe(idle);
    h.update(10);
    expect(h.shown()).toBe(false);
    expect(h.alpha()).toBe(0);
  });

  it('brake alone does not count as gas', () => {
    const h = createKeyHint('desktop');
    h.observe({ steering: 1, gas: 0, brake: 1 });
    expect(h.shown()).toBe(true);
  });

  it('is never shown on the phone layout', () => {
    const h = createKeyHint('phone');
    expect(h.shown()).toBe(false);
    expect(h.alpha()).toBe(0);
  });
});
