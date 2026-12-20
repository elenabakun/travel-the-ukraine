// UI colours of the approved palette (docs/palette/README.md, ui group; docs/interior-ui.md §2).
export const UI = {
  ink: 0x2b2a28,
  paper: 0xfbe8b6,
  accent: 0xffd82b,
  ok: 0x45af56,
  danger: 0xed0008,
  screen: 0x24323a,
  marking: 0xe3dfcf,
  dim: 0x10161c,
  map: 0x2a7b42,
} as const;

export const hex = (c: number): string => `#${c.toString(16).padStart(6, '0')}`;

/** The card behind the road word on the start screen: `UI.screen` lightened by 1.25 (StartScreenView). */
export const ROUTE_CARD = 0x2d3f49;

/**
 * Colours of the road word («дорога: жахлива») as text on the route card. `UI.ok` and `UI.danger` are fill colours and are too dark as
 * text there (contrast 4.0 and 2.4); these are their lighter tints, each with a contrast of at least 4.5 against `ROUTE_CARD`.
 */
export const ROAD_WORD_COLOR = { good: 0x8fe39c, warn: UI.accent, bad: 0xff9a8c } as const;
