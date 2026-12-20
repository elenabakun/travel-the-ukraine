// Language, mute and the audio-unlock sound gate of the on-board computer (AC-08, AC-10, AC-11, AC-12).
// Phaser-free; storage and sound arrive as plain functions so tests pass fakes (welcome-screen ADR-0002).

import type { Lang } from '../../../content/i18n';

export type SoundKind = 'focus' | 'press';

export interface PreferencesDeps {
  /** The saved `travel.settings` record, as read; may throw or return anything. */
  readSettings(): unknown;
  saveSettings(settings: Record<string, unknown>): void;
  browserLanguage(): string;
  audioUnlocked(): boolean;
  /** Calls back once, when the browser has allowed audio. */
  onceUnlocked(cb: () => void): void;
  play(sound: string): void;
}

export function initialLanguage(saved: unknown, browserLanguage: string): Lang {
  if (saved === 'uk' || saved === 'en') return saved;
  return browserLanguage.toLowerCase().startsWith('uk') ? 'uk' : 'en';
}

export interface Preferences {
  language(): Lang;
  setLanguage(lang: Lang): void;
  muted(): boolean;
  toggleMute(): void;
  reduceMotion(): boolean;
  requestSound(sound: string, kind: SoundKind): void;
  subscribe(listener: () => void): void;
}

/** The level of the menu sounds, a share of the file's own level (owner, 2026-12-20: 30 % of what it was). */
export const UI_SOUND_VOLUME = 0.3;

export function createPreferences(deps: PreferencesDeps): Preferences {
  let record: Record<string, unknown> = {};
  try {
    const raw = deps.readSettings();
    if (typeof raw === 'object' && raw !== null && !Array.isArray(raw)) record = { ...(raw as Record<string, unknown>) };
  } catch {
    record = {};
  }
  let lang = initialLanguage(record.lang, deps.browserLanguage());
  let langChosen = record.lang === 'uk' || record.lang === 'en';
  let muted = record.muted === true;
  const listeners: Array<() => void> = [];

  const persist = (): void => {
    record = { ...record, ...(langChosen ? { lang } : {}), muted };
    try {
      deps.saveSettings(record);
    } catch {
      // storage refused: the visit keeps its state, nothing is saved, no message (AC-11)
    }
    listeners.forEach((l) => l());
  };
  const play = (sound: string): void => {
    if (!muted) deps.play(sound);
  };

  return {
    language: () => lang,
    setLanguage(next) {
      lang = next;
      langChosen = true;
      persist();
    },
    muted: () => muted,
    toggleMute() {
      muted = !muted;
      persist();
    },
    reduceMotion: () => record.reduceMotion === true,
    requestSound(sound, kind) {
      if (deps.audioUnlocked()) return play(sound);
      if (kind === 'press') deps.onceUnlocked(() => play(sound));
    },
    subscribe: (listener) => void listeners.push(listener),
  };
}
