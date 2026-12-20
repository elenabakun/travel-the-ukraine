import { describe, expect, it } from 'vitest';
import { ROAD_WORD_COLOR, ROUTE_CARD, UI } from './palette';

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

describe('road word colours on the route card', () => {
  it('the card colour is the screen colour lightened by 1.25', () => {
    const lighter = [16, 8, 0].map((s) => Math.min(255, Math.round(((UI.screen >> s) & 255) * 1.25)));
    expect((lighter[0]! << 16) | (lighter[1]! << 8) | lighter[2]!).toBe(ROUTE_CARD);
  });

  it.each(Object.entries(ROAD_WORD_COLOR))('%s reads with a contrast of at least 4.5', (_tone, colour) => {
    expect(contrast(colour, ROUTE_CARD)).toBeGreaterThanOrEqual(4.5);
  });
});
