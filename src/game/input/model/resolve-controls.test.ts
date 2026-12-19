import { describe, expect, it } from 'vitest';
import { NEUTRAL, createControlResolver, pressedFrom, type RawInput } from './resolve-controls';

const raw = (p: Partial<RawInput> = {}): RawInput => ({ left: false, right: false, gas: false, brake: false, ...p });

describe('resolving raw input (AC-08)', () => {
  it('neutral when nothing is held', () => {
    expect(createControlResolver().resolve(raw(), true).controls).toEqual(NEUTRAL);
  });
  it('maps each control to its value', () => {
    const r = createControlResolver();
    expect(r.resolve(raw({ gas: true }), true).controls).toEqual({ steering: 0, gas: 1, brake: 0 });
    expect(r.resolve(raw({ brake: true }), true).controls).toEqual({ steering: 0, gas: 0, brake: 1 });
    expect(r.resolve(raw({ left: true }), true).controls.steering).toBe(-1);
    expect(r.resolve(raw({ right: true }), true).controls.steering).toBe(1);
  });
  it('left and right together give steering 0', () => {
    expect(createControlResolver().resolve(raw({ left: true, right: true }), true).controls.steering).toBe(0);
  });
  it('gas and brake together are both passed on: the brake wins inside core', () => {
    expect(createControlResolver().resolve(raw({ gas: true, brake: true }), true).controls).toEqual({ steering: 0, gas: 1, brake: 1 });
  });
});

describe('the gate (AC-19)', () => {
  it('returns neutral controls while the phase does not accept the car, and notes what is held', () => {
    const res = createControlResolver().resolve(raw({ gas: true, left: true }), false);
    expect(res.controls).toEqual(NEUTRAL);
    expect(res.held).toEqual({ left: true, right: false, gas: true, brake: false });
  });
});

describe('the latch (AC-20, AC-09)', () => {
  it('a gas held through the shrink stays neutral until released once, then a new press counts', () => {
    const r = createControlResolver();
    r.resolve(raw({ gas: true }), false);
    r.resolve(raw({ gas: true }), false);
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(0);
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(0);
    expect(r.resolve(raw(), true).controls.gas).toBe(0);
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(1);
  });
  it('each control has its own latch: a held steering key does not hold the gas', () => {
    const r = createControlResolver();
    r.resolve(raw({ right: true }), false);
    expect(r.resolve(raw({ right: true, gas: true }), true).controls).toEqual({ steering: 0, gas: 1, brake: 0 });
  });
  it('a control pressed and released during the shrink counts at once afterwards', () => {
    const r = createControlResolver();
    r.resolve(raw({ gas: true }), false);
    r.resolve(raw(), false);
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(1);
  });
  it('a control held while the pause window is open must be pressed again after resume', () => {
    const r = createControlResolver();
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(1);
    r.resolve(raw({ gas: true }), false);
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(0);
  });
  it('left and right held through the shrink stay at 0 and release independently', () => {
    const r = createControlResolver();
    r.resolve(raw({ left: true, right: true }), false);
    expect(r.resolve(raw({ left: true, right: true }), true).controls.steering).toBe(0);
    expect(r.resolve(raw({ right: true }), true).controls.steering).toBe(0);
    expect(r.resolve(raw({ right: true, left: false }), true).controls.steering).toBe(0);
    r.resolve(raw(), true);
    expect(r.resolve(raw({ right: true }), true).controls.steering).toBe(1);
  });
});

describe('focus loss (AC-09)', () => {
  it('after a focus loss with a key held, the control must be pressed again', () => {
    const r = createControlResolver();
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(1);
    r.release();
    // the adapter cleared the raw state; the window is paused, then resumed
    r.resolve(raw(), false);
    expect(r.resolve(raw(), true).controls.gas).toBe(0);
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(1);
  });
  it('release() latches whatever is still reported held on the next frames', () => {
    const r = createControlResolver();
    r.resolve(raw({ gas: true }), true);
    r.release();
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(0);
    r.resolve(raw(), true);
    expect(r.resolve(raw({ gas: true }), true).controls.gas).toBe(1);
  });
});

// Review 2026-12-19, finding 11: pedals and pads are drawn from what the car receives, not from what the thumbs touch.
describe('pressedFrom', () => {
  it('shows a control pressed when the car receives it', () => {
    expect(pressedFrom({ steering: -1, gas: 1, brake: 0 })).toEqual({ left: true, right: false, gas: true, brake: false });
    expect(pressedFrom({ steering: 1, gas: 0, brake: 1 })).toEqual({ left: false, right: true, gas: false, brake: true });
  });

  it('shows nothing pressed for neutral controls', () => {
    expect(pressedFrom(NEUTRAL)).toEqual({ left: false, right: false, gas: false, brake: false });
  });

  it('a thumb on a pedal behind a window, or latched after it, is not shown pressed', () => {
    const r = createControlResolver();
    const held = { left: false, right: false, gas: true, brake: false };
    expect(pressedFrom(r.resolve(held, false).controls).gas).toBe(false);
    expect(pressedFrom(r.resolve(held, true).controls).gas).toBe(false); // latched until released once
    r.resolve({ ...held, gas: false }, true);
    expect(pressedFrom(r.resolve(held, true).controls).gas).toBe(true);
  });
});
