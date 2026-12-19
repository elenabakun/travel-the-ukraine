// The only place that touches browser storage (CLAUDE.md Rules, Storage). Every call is guarded: a browser that
// refuses storage gives «nothing saved» and never an error (AC-11, spec 6.1). Callers validate what they read.

export const SETTINGS_KEY = 'travel.settings';
export const bestKey = (routeId: string): string => `travel.best.${routeId}`;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function createSafeStorage(backend: StorageLike | undefined) {
  const read = (key: string): unknown => {
    try {
      const raw = backend?.getItem(key);
      return raw == null ? undefined : JSON.parse(raw);
    } catch {
      return undefined;
    }
  };
  const write = (key: string, value: unknown): void => {
    try {
      backend?.setItem(key, JSON.stringify(value));
    } catch {
      // refused or full: the visit goes on, nothing is saved
    }
  };
  return {
    readSettings: (): unknown => read(SETTINGS_KEY),
    saveSettings: (settings: Record<string, unknown>): void => write(SETTINGS_KEY, settings),
    readBest: (routeId: string): unknown => read(bestKey(routeId)),
    saveBest: (routeId: string, record: { time: number; routeVersion: string }): void => write(bestKey(routeId), record),
  };
}
