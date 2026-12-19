import { describe, expect, it } from 'vitest';
import { applyKey, controlForKey } from './key-map';
import type { RawInput } from './resolve-controls';

const none = (): RawInput => ({ left: false, right: false, gas: false, brake: false });

describe('key map (AC-05, AC-06, AC-07)', () => {
  it.each([
    ['KeyW', 'gas'],
    ['ArrowUp', 'gas'],
    ['KeyS', 'brake'],
    ['ArrowDown', 'brake'],
    ['KeyA', 'left'],
    ['ArrowLeft', 'left'],
    ['KeyD', 'right'],
    ['ArrowRight', 'right'],
  ] as const)('%s is %s', (code, control) => expect(controlForKey(code)).toBe(control));

  it('other keys map to nothing', () => {
    for (const code of ['Space', 'Enter', 'Escape', 'KeyP', 'Tab', 'KeyQ']) expect(controlForKey(code)).toBeNull();
  });
});

describe('applyKey', () => {
  it('a key down sets its control, a key up clears it', () => {
    const raw = none();
    expect(applyKey(raw, 'KeyW', true, false)).toBe(true);
    expect(raw.gas).toBe(true);
    expect(applyKey(raw, 'KeyW', false, false)).toBe(true);
    expect(raw.gas).toBe(false);
  });
  it('two keys of one control: the control stays down until both are up', () => {
    const raw = none();
    const down = new Set<string>();
    applyKey(raw, 'KeyW', true, false, down);
    applyKey(raw, 'ArrowUp', true, false, down);
    applyKey(raw, 'KeyW', false, false, down);
    expect(raw.gas).toBe(true);
    applyKey(raw, 'ArrowUp', false, false, down);
    expect(raw.gas).toBe(false);
  });
  it('an auto-repeat key down does not press a control that was cleared', () => {
    const raw = none();
    expect(applyKey(raw, 'KeyW', true, true)).toBe(true);
    expect(raw.gas).toBe(false);
  });
  it('an unmapped key is not handled and changes nothing', () => {
    const raw = none();
    expect(applyKey(raw, 'Space', true, false)).toBe(false);
    expect(raw).toEqual(none());
  });
});
