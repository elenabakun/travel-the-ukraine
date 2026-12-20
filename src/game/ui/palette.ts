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

/**
 * The road word («дорога: жахлива») is bold `paper` text with a small dot before it in the colour of the road quality: ok green,
 * accent yellow or danger red. Only palette colours are used (docs/palette/README.md).
 */
export const ROAD_WORD_TEXT = UI.paper;
export const ROAD_WORD_DOT = { good: UI.ok, warn: UI.accent, bad: UI.danger } as const;

/** The route card behind the road word: `UI.screen` lightened by 1.25 (StartScreenView). */
export const ROUTE_CARD_FILL = 0x2d3f49;
