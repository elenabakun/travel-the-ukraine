import { describe, expect, it } from 'vitest';
import { createFocus } from './focus';

const items = [
  { id: 'start', enabled: true },
  { id: 'lang', enabled: true },
  { id: 'sound', enabled: true },
  { id: 'settings', enabled: false },
];

describe('focus model (AC-09)', () => {
  it('starts on the given id', () => {
    expect(createFocus(items, 'start').current()).toBe('start');
  });
  it('next and prev wrap around and request the item-switch sound', () => {
    const f = createFocus(items, 'start');
    expect(f.prev()).toEqual({ playSound: 'itemSwitch' });
    expect(f.current()).toBe('settings');
    expect(f.next()).toEqual({ playSound: 'itemSwitch' });
    expect(f.current()).toBe('start');
    f.next();
    expect(f.current()).toBe('lang');
  });
  it('reaches every item, inactive ones included, in a stable order', () => {
    const f = createFocus(items, 'start');
    expect(f.reachable()).toEqual(['start', 'lang', 'sound', 'settings']);
    const seen = [f.current()];
    for (let i = 0; i < 3; i++) {
      f.next();
      seen.push(f.current());
    }
    expect(seen).toEqual(f.reachable());
  });
  it('activates an enabled item with the press sound and only that id', () => {
    const f = createFocus(items, 'lang');
    expect(f.activate()).toEqual({ playSound: 'press', activate: 'lang' });
  });
  it('on an inactive item plays unavailable and activates nothing', () => {
    const f = createFocus(items, 'settings');
    expect(f.activate()).toEqual({ playSound: 'unavailable' });
  });
  it('stays on a single item but still requests the sound', () => {
    const f = createFocus([{ id: 'a', enabled: true }], 'a');
    expect(f.next()).toEqual({ playSound: 'itemSwitch' });
    expect(f.current()).toBe('a');
  });
  it('can focus an id directly and reflects enabled changes', () => {
    const f = createFocus(items, 'start');
    f.focus('sound');
    expect(f.current()).toBe('sound');
    f.setEnabled('settings', true);
    f.focus('settings');
    expect(f.activate()).toEqual({ playSound: 'press', activate: 'settings' });
  });
  it('falls back to the first item for an unknown initial id', () => {
    expect(createFocus(items, 'nope').current()).toBe('start');
  });
});
