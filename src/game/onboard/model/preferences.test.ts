import { describe, expect, it, vi } from 'vitest';
import { createPreferences, initialLanguage, UI_SOUND_VOLUME, type PreferencesDeps } from './preferences';

function fake(over: Partial<PreferencesDeps> & { saved?: unknown } = {}) {
  const store: { value: unknown } = { value: over.saved };
  const waiting: Array<() => void> = [];
  let unlocked = false;
  const played: string[] = [];
  const deps: PreferencesDeps = {
    readSettings: () => store.value,
    saveSettings: (s) => {
      store.value = s;
    },
    browserLanguage: () => 'en-US',
    audioUnlocked: () => unlocked,
    onceUnlocked: (cb) => waiting.push(cb),
    play: (name) => played.push(name),
    ...over,
  };
  return {
    deps,
    store,
    played,
    unlock() {
      unlocked = true;
      waiting.splice(0).forEach((cb) => cb());
    },
  };
}

describe('initialLanguage (AC-11)', () => {
  it.each([
    ['uk', 'en-US', 'uk'],
    ['en', 'uk-UA', 'en'],
    [undefined, 'uk-UA', 'uk'],
    [undefined, 'uk', 'uk'],
    [undefined, 'de', 'en'],
    [undefined, '', 'en'],
    ['fr', 'uk-UA', 'uk'],
    [42, 'de', 'en'],
  ])('saved %j, browser %j -> %s', (saved, browser, expected) => {
    expect(initialLanguage(saved, browser)).toBe(expected);
  });
});

describe('preferences: language (AC-10, AC-11)', () => {
  it('applies a switch at once, saves it, and notifies', () => {
    const f = fake({ browserLanguage: () => 'uk-UA' });
    const p = createPreferences(f.deps);
    const seen = vi.fn();
    p.subscribe(seen);
    expect(p.language()).toBe('uk');
    p.setLanguage('en');
    expect(p.language()).toBe('en');
    expect(seen).toHaveBeenCalledTimes(1);
    expect(f.store.value).toMatchObject({ lang: 'en' });
  });
  it('restores the saved language on the next open', () => {
    const f = fake({ saved: { lang: 'en', muted: false } });
    expect(createPreferences(f.deps).language()).toBe('en');
  });
  it('survives storage that throws on read and on write, without errors', () => {
    const f = fake({
      browserLanguage: () => 'uk-UA',
      readSettings: () => {
        throw new Error('blocked');
      },
      saveSettings: () => {
        throw new Error('blocked');
      },
    });
    const p = createPreferences(f.deps);
    expect(p.language()).toBe('uk');
    expect(p.muted()).toBe(false);
    p.setLanguage('en');
    expect(p.language()).toBe('en');
    p.toggleMute();
    expect(p.muted()).toBe(true);
  });
  it('ignores hand-edited invalid saved values', () => {
    const f = fake({ saved: { lang: 'xx', muted: 'yes' }, browserLanguage: () => 'uk' });
    const p = createPreferences(f.deps);
    expect(p.language()).toBe('uk');
    expect(p.muted()).toBe(false);
  });
});

describe('preferences: mute (AC-12)', () => {
  it('toggles, saves, and leaves the saved volumes unchanged', () => {
    const f = fake({ saved: { master: 0.7, effects: 0.5, music: 0.3, muted: false, lang: 'uk' } });
    const p = createPreferences(f.deps);
    p.toggleMute();
    expect(p.muted()).toBe(true);
    expect(f.store.value).toMatchObject({ master: 0.7, effects: 0.5, music: 0.3, muted: true });
    p.toggleMute();
    expect(p.muted()).toBe(false);
    expect(f.store.value).toMatchObject({ master: 0.7, muted: false });
  });
  it('shows the muted state on the next open', () => {
    const f = fake({ saved: { muted: true } });
    expect(createPreferences(f.deps).muted()).toBe(true);
  });
  it('does not turn the browser language into a saved choice', () => {
    const f = fake({ browserLanguage: () => 'de' });
    createPreferences(f.deps).toggleMute();
    expect(f.store.value).toEqual({ muted: true });
  });
  it('plays nothing while muted', () => {
    const f = fake({ saved: { muted: true } });
    f.unlock();
    createPreferences(f.deps).requestSound('ui-confirm', 'press');
    expect(f.played).toEqual([]);
  });
});

describe('sound gate (AC-08)', () => {
  it('drops a focus-move sound while audio is locked', () => {
    const f = fake();
    const p = createPreferences(f.deps);
    p.requestSound('ui-switch', 'focus');
    f.unlock();
    expect(f.played).toEqual([]);
  });
  it('holds a press sound until that press unlocks audio, then plays it', () => {
    const f = fake();
    const p = createPreferences(f.deps);
    p.requestSound('ui-confirm', 'press');
    expect(f.played).toEqual([]);
    f.unlock();
    expect(f.played).toEqual(['ui-confirm']);
  });
  it('plays at once once audio is unlocked', () => {
    const f = fake();
    f.unlock();
    const p = createPreferences(f.deps);
    p.requestSound('ui-switch', 'focus');
    p.requestSound('ui-press', 'press');
    expect(f.played).toEqual(['ui-switch', 'ui-press']);
  });
});

describe('menu sound level (default value)', () => {
  it('is 30 % of the file level', () => {
    expect(UI_SOUND_VOLUME).toBe(0.3);
  });
});
