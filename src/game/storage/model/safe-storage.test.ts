import { describe, expect, it } from 'vitest';
import { bestKey, createSafeStorage, SETTINGS_KEY, type StorageLike } from './safe-storage';

const memory = (): StorageLike & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
};
const broken: StorageLike = {
  getItem: () => {
    throw new Error('blocked');
  },
  setItem: () => {
    throw new Error('blocked');
  },
  removeItem: () => {
    throw new Error('blocked');
  },
};

describe('safe storage (spec 6.1, AC-11)', () => {
  it('uses the documented keys', () => {
    expect(SETTINGS_KEY).toBe('travel.settings');
    expect(bestKey('r1')).toBe('travel.best.r1');
  });
  it('round-trips settings and best time', () => {
    const m = memory();
    const s = createSafeStorage(m);
    s.saveSettings({ lang: 'en', muted: true });
    expect(s.readSettings()).toEqual({ lang: 'en', muted: true });
    s.saveBest('r1', { time: 120, routeVersion: 'v1' });
    expect(JSON.parse(m.data.get('travel.best.r1')!)).toEqual({ time: 120, routeVersion: 'v1' });
    expect(s.readBest('r1')).toEqual({ time: 120, routeVersion: 'v1' });
  });
  it('returns undefined for missing or hand-broken JSON', () => {
    const m = memory();
    m.setItem(SETTINGS_KEY, '{not json');
    const s = createSafeStorage(m);
    expect(s.readSettings()).toBeUndefined();
    expect(s.readBest('none')).toBeUndefined();
  });
  it('never throws when the browser refuses storage, and the missing storage case', () => {
    for (const backend of [broken, undefined]) {
      const s = createSafeStorage(backend);
      expect(s.readSettings()).toBeUndefined();
      expect(() => s.saveSettings({ lang: 'en' })).not.toThrow();
      expect(() => s.saveBest('r1', { time: 1, routeVersion: 'v' })).not.toThrow();
      expect(s.readBest('r1')).toBeUndefined();
    }
  });
});
