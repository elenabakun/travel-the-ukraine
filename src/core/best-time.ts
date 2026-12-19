// Best time of a route for the route card (AC-03, spec 6.1): pure, takes the already-read saved value.

/** The record kept under `travel.best.<routeId>` (docs/onboard-computer.md §7.4); `time` is in seconds. The per-second `positions` are not read here. */
export interface SavedBest {
  time: number;
  routeVersion: string;
}

/** Saved seconds, or null when nothing valid is saved for this version of the route. */
export function bestTimeFor(saved: unknown, route: { version: string }): number | null {
  if (typeof saved !== 'object' || saved === null) return null;
  const { time, routeVersion } = saved as Partial<Record<keyof SavedBest, unknown>>;
  if (typeof time !== 'number' || !Number.isFinite(time) || time <= 0) return null;
  if (routeVersion !== route.version) return null;
  return time;
}

/** `mm:ss`, minutes not capped; `—:—` when there is no best time. */
export function formatBestTime(seconds: number | null): string {
  if (seconds === null) return '—:—';
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
