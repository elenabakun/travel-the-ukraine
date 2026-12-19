import { describe, expect, it } from 'vitest';
import { CANVAS } from './layout-profile';
import { CSS_PX_PER_REFERENCE_PX, MIN_TARGET_CSS_PX, TOUCH_ZONE_MARGIN, hitTest, touchZones, zoneShorterSide } from './touch-layout';

describe('default values', () => {
  it('70 CSS px floor, 10 reference px margin, phone scale 0.5 (844 CSS px for 1688)', () => {
    expect(MIN_TARGET_CSS_PX).toBe(70);
    expect(TOUCH_ZONE_MARGIN).toBe(10);
    expect(CSS_PX_PER_REFERENCE_PX).toBe(844 / CANVAS.phone.width);
  });
});

describe('zones (AC-10)', () => {
  it('has four zones: steer left, steer right, brake, gas', () => {
    expect(touchZones().map((z) => z.control)).toEqual(['left', 'right', 'brake', 'gas']);
  });
  it('every zone is at least 70 CSS px on its shorter side', () => {
    for (const z of touchZones()) expect(zoneShorterSide(z) * CSS_PX_PER_REFERENCE_PX).toBeGreaterThanOrEqual(MIN_TARGET_CSS_PX);
  });
  it('the touch zone is larger than the painted shape', () => {
    const zones = touchZones();
    expect(zones[0].shape).toMatchObject({ kind: 'circle', r: 78 + TOUCH_ZONE_MARGIN });
    expect(zones[2].shape).toMatchObject({ kind: 'rect', x: 1355 - TOUCH_ZONE_MARGIN, y: 610 - TOUCH_ZONE_MARGIN, w: 150 + 2 * TOUCH_ZONE_MARGIN });
  });
  it('no two zones overlap', () => {
    const [l, r, b, g] = touchZones().map((z) => z.shape);
    if (l.kind !== 'circle' || r.kind !== 'circle' || b.kind !== 'rect' || g.kind !== 'rect') throw new Error('shapes');
    expect(r.cx - l.cx).toBeGreaterThan(l.r + r.r);
    expect(b.x + b.w).toBeLessThanOrEqual(g.x);
  });
});

describe('hitTest (AC-10, AC-11)', () => {
  it('a finger on a pad steers, on a pedal brakes or accelerates', () => {
    expect(hitTest([{ x: 120, y: 690 }])).toEqual({ left: true, right: false, gas: false, brake: false });
    expect(hitTest([{ x: 330, y: 690 }])).toEqual({ left: false, right: true, gas: false, brake: false });
    expect(hitTest([{ x: 1430, y: 680 }])).toEqual({ left: false, right: false, gas: false, brake: true });
    expect(hitTest([{ x: 1600, y: 600 }])).toEqual({ left: false, right: false, gas: true, brake: false });
  });
  it('the zone reaches past the painted pad', () => {
    expect(hitTest([{ x: 120 + 78 + 5, y: 690 }]).left).toBe(true);
    expect(hitTest([{ x: 120 + 78 + TOUCH_ZONE_MARGIN + 1, y: 690 }]).left).toBe(false);
  });
  it('two fingers, a pad and a pedal, count at once', () => {
    expect(hitTest([{ x: 330, y: 690 }, { x: 1600, y: 600 }])).toEqual({ left: false, right: true, gas: true, brake: false });
  });
  it('a finger that slid off the pad matches nothing', () => {
    expect(hitTest([{ x: 120, y: 690 }]).left).toBe(true);
    expect(hitTest([{ x: 120, y: 400 }])).toEqual({ left: false, right: false, gas: false, brake: false });
  });
  it('a finger between brake and gas matches nothing', () => {
    expect(hitTest([{ x: 1517.5, y: 680 }])).toEqual({ left: false, right: false, gas: false, brake: false });
  });
  it('no fingers: nothing', () => {
    expect(hitTest([])).toEqual({ left: false, right: false, gas: false, brake: false });
  });
});
