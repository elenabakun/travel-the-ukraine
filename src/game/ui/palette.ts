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
