// Best time of a route for the route card (AC-03, spec 6.1): pure, takes the already-read saved value.

/** The record kept under `travel.best.<routeId>`. */
export interface SavedBest {
  seconds: number;
  version: string;
}

/** Saved seconds, or null when nothing valid is saved for this version of the route. */
export function bestTimeFor(saved: unknown, route: { version: string }): number | null {
  if (typeof saved !== 'object' || saved === null) return null;
  const { seconds, version } = saved as Partial<Record<keyof SavedBest, unknown>>;
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return null;
  if (version !== route.version) return null;
  return seconds;
}

/** `m:ss`, minutes not capped; `—:—` when there is no best time. */
export function formatBestTime(seconds: number | null): string {
  if (seconds === null) return '—:—';
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
