import { describe, expect, it } from 'vitest';
import { createEngineStart } from './engine-start';

describe('engine start at the first gas press (AC-16)', () => {
  it('the run begins in silence: no start without the gas', () => {
    const e = createEngineStart();
    expect(e.observe(false, true)).toBe(false);
    expect(e.started()).toBe(false);
  });

  it('the first gas press starts the engine, once', () => {
    const e = createEngineStart();
    expect(e.observe(true, true)).toBe(true);
    expect(e.observe(true, true)).toBe(false);
    expect(e.observe(false, true)).toBe(false);
    expect(e.observe(true, true)).toBe(false);
    expect(e.started()).toBe(true);
  });

  it('gas held while the window is open does not start it', () => {
    const e = createEngineStart();
    expect(e.observe(true, false)).toBe(false);
    expect(e.observe(true, true)).toBe(true);
  });

  it('braking to a full stop silences the engine; the next gas press starts it again', () => {
    const e = createEngineStart();
    e.observe(true, true);
    expect(e.brakedToStop(40, 0, true)).toBe(true);
    expect(e.started()).toBe(false);
    expect(e.observe(true, true)).toBe(true);
  });

  it('only a braked stop counts: not coasting, not standing still, not a silent car', () => {
    const e = createEngineStart();
    expect(e.brakedToStop(40, 0, true)).toBe(false); // engine never started
    e.observe(true, true);
    expect(e.brakedToStop(40, 0, false)).toBe(false);
    expect(e.brakedToStop(0, 0, true)).toBe(false);
    expect(e.brakedToStop(40, 12, true)).toBe(false);
    expect(e.started()).toBe(true);
  });

  it('a reset (a new run) makes the car silent again', () => {
    const e = createEngineStart();
    e.observe(true, true);
    e.reset();
    expect(e.started()).toBe(false);
    expect(e.observe(true, true)).toBe(true);
  });
});
