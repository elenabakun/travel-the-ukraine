import { describe, expect, it } from 'vitest';
import { UI } from '../../ui/palette';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BASE_LINE_COLOUR, MAP_STYLES, PATCH_COLOURS, VILLAGE_DOT_COLOUR, ZONE_COLOURS, ZONE_WIDTH_RATIO } from './map-style';

describe('colours and widths', () => {
  it('colours the zones from the palette: good green, average yellow, terrible red', () => {
    expect(ZONE_COLOURS).toEqual({ good: UI.ok, average: UI.accent, terrible: UI.danger });
    expect(ZONE_COLOURS.good).toBe(0x45af56);
    expect(ZONE_COLOURS.average).toBe(0xffd82b);
    expect(ZONE_COLOURS.terrible).toBe(0xed0008);
  });

  it('draws the zones at 0.75 of the base line and the driven part at its full width', () => {
    expect(ZONE_WIDTH_RATIO).toBe(0.75);
    for (const s of Object.values(MAP_STYLES)) {
      expect(s.zoneWidth).toBeCloseTo(s.baseWidth * 0.75, 9);
      expect(s.drivenWidth).toBe(s.baseWidth);
      expect(s.zoneWidth).toBeLessThan(s.baseWidth);
    }
  });
});

describe('the three modes switch only their features', () => {
  const { compact, large, card } = MAP_STYLES;
  it('compact: no field patches, the map-car picture, driven part, names', () => {
    expect(compact).toMatchObject({ fieldPatches: false, marker: 'car', drivenPart: true, villageNames: true, endLabels: true });
  });
  it('large: patches and a dot', () => {
    expect(large).toMatchObject({ fieldPatches: true, marker: 'dot', drivenPart: true, villageNames: true, endLabels: true });
  });
  it('card: patches, no marker, no driven part', () => {
    expect(card).toMatchObject({ fieldPatches: true, marker: 'none', drivenPart: false });
  });
  it('widths follow the reference: 5, 10 and 6', () => {
    expect([compact.baseWidth, large.baseWidth, card.baseWidth]).toEqual([5, 10, 6]);
  });
});

describe('only palette colours', () => {
  const palette = readFileSync(join(import.meta.dirname, '../../../../docs/palette/palette.json'), 'utf8').toLowerCase();
  const inPalette = (c: number): boolean => palette.includes(`#${c.toString(16).padStart(6, '0')}`);
  it('every colour of the map is in the approved palette', () => {
    const all = [BASE_LINE_COLOUR, VILLAGE_DOT_COLOUR, ...PATCH_COLOURS, ...Object.values(ZONE_COLOURS)];
    for (const c of all) expect([c, inPalette(c)]).toEqual([c, true]);
  });
  it('draws the base line in the marking colour and the villages in roof red', () => {
    expect(BASE_LINE_COLOUR).toBe(UI.marking);
    expect(VILLAGE_DOT_COLOUR).toBe(0xbf0000);
  });
});
