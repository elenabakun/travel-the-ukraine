import { describe, expect, it } from 'vitest';
import { ROAD_WORD_DOT, ROAD_WORD_TEXT, ROUTE_CARD_FILL, UI } from './palette';

const luminance = (c: number): number => {
  const [r, g, b] = [16, 8, 0].map((s) => {
    const v = ((c >> s) & 255) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: number, b: number): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

describe('road word', () => {
  it('uses only colours of the ui group of the palette', () => {
    const ui = new Set<number>(Object.values(UI));
    expect(ui.has(ROAD_WORD_TEXT)).toBe(true);
    for (const c of Object.values(ROAD_WORD_DOT)) expect(ui.has(c)).toBe(true);
  });

  it('the text reads on the route card with a contrast of at least 4.5', () => {
    expect(contrast(ROAD_WORD_TEXT, ROUTE_CARD_FILL)).toBeGreaterThanOrEqual(4.5);
  });
});
