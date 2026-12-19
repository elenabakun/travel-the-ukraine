// Which start-screen layout to draw: decided once at load from the primary pointer (welcome-screen ADR-0001).

export type LayoutProfile = 'desktop' | 'phone';

/** Canvas sizes in CSS px (docs/interior-ui.md §3). */
export const CANVAS = {
  desktop: { width: 1600, height: 900 },
  phone: { width: 1688, height: 780 },
} as const;

export function layoutProfile(primaryIsCoarse: boolean, override?: string): LayoutProfile {
  if (override === 'desktop' || override === 'phone') return override;
  return primaryIsCoarse ? 'phone' : 'desktop';
}

export interface LayoutWindow {
  matchMedia?: (query: string) => { matches: boolean };
  location: { search: string };
}

/** Thin reader kept outside the pure function; a missing `matchMedia` means desktop. */
export function readLayoutInputs(win: LayoutWindow): { primaryIsCoarse: boolean; override: string | undefined } {
  const primaryIsCoarse = win.matchMedia?.('(pointer: coarse)').matches ?? false;
  const override = new URLSearchParams(win.location.search).get('layout') ?? undefined;
  return { primaryIsCoarse, override };
}
