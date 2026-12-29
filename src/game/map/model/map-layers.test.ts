import { describe, expect, it } from 'vitest';
import { LAYER } from './map-layers';

describe('the draw order of a route map (AC-01b, AC-08)', () => {
  it('draws the village dots over the driven part, so a passed village is not cut by the yellow line', () => {
    expect(LAYER.villages).toBeGreaterThan(LAYER.driven);
  });
  it('draws the driven part over the base line and the zone colours', () => {
    expect(LAYER.driven).toBeGreaterThan(LAYER.base);
  });
  it('draws the names and the marker over the dots, the marker last', () => {
    expect(LAYER.labels).toBeGreaterThan(LAYER.villages);
    expect(LAYER.marker).toBeGreaterThan(LAYER.labels);
  });
});
