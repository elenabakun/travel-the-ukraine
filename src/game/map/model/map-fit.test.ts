import { describe, expect, it } from 'vitest';
import { contentBox, WINDOW } from '../../onboard/model/start-layout';
import { interiorLayout } from '../../interior/model/interior-layout';
import type { LayoutProfile } from '../../input/model/layout-profile';
import { bounds, pointAtFraction, type Point } from '../../../core/polyline';
import { fitPath, insetsFor, patchReach, toFrame, type Frame } from './map-fit';
import { cardMapFrame, compactMapFrame, largeMapFrame } from './map-frames';
import { MAP_STYLES, type MapMode } from './map-style';

const snake: Point[] = [
  { x: 0, y: 0 },
  { x: 300, y: -90 },
  { x: 700, y: 120 },
  { x: 1100, y: -60 },
  { x: 1500, y: 0 },
];
const straight: Point[] = [
  { x: 0, y: 0 },
  { x: 900, y: 0 },
];

const frames = (profile: LayoutProfile): Record<MapMode, Frame> => ({
  compact: compactMapFrame(interiorLayout(profile).centreScreen),
  large: largeMapFrame(WINDOW[profile]),
  card: cardMapFrame(contentBox(profile), profile === 'phone'),
});

describe('insetsFor', () => {
  it('leaves room for the field patches where the map draws them and for nothing more where it does not', () => {
    const frame = frames('desktop').card;
    const reach = patchReach(MAP_STYLES.card);
    expect(reach).toBeCloseTo(MAP_STYLES.card.baseWidth * 4.5, 9);
    expect(insetsFor(MAP_STYLES.card, frame).bottom).toBeGreaterThanOrEqual(reach);
    expect(patchReach(MAP_STYLES.compact)).toBe(0);
    expect(insetsFor(MAP_STYLES.compact, frames('desktop').compact).bottom).toBeLessThan(reach);
  });
});

describe('fitPath', () => {
  for (const profile of ['desktop', 'phone'] as const) {
    for (const mode of ['compact', 'large', 'card'] as const) {
      it(`keeps the path, its stroke and the marker inside the shipped ${mode} frame on ${profile}`, () => {
        const frame = frames(profile)[mode];
        const insets = insetsFor(MAP_STYLES[mode], frame);
        for (const path of [snake, straight]) {
          const fit = fitPath(path, frame, insets);
          for (const f of [0, 0.25, 0.5, 0.75, 1]) {
            const p = toFrame(fit, pointAtFraction(path, f));
            expect(p.x - insets.left).toBeGreaterThanOrEqual(frame.x - 1e-6);
            expect(p.x + insets.right).toBeLessThanOrEqual(frame.x + frame.w + 1e-6);
            expect(p.y - insets.top).toBeGreaterThanOrEqual(frame.y - 1e-6);
            expect(p.y + insets.bottom).toBeLessThanOrEqual(frame.y + frame.h + 1e-6);
          }
          for (const p of path) {
            const q = toFrame(fit, p);
            expect(q.x - insets.left).toBeGreaterThanOrEqual(frame.x - 1e-6);
            expect(q.x + insets.right).toBeLessThanOrEqual(frame.x + frame.w + 1e-6);
          }
        }
      });
    }
  }

  it('uses one scale for both directions', () => {
    const frame = { x: 0, y: 0, w: 400, h: 100 };
    const fit = fitPath(snake, frame, { left: 0, right: 0, top: 0, bottom: 0 });
    const b = bounds(snake);
    const q0 = toFrame(fit, { x: b.minX, y: b.minY });
    const q1 = toFrame(fit, { x: b.maxX, y: b.maxY });
    expect((q1.x - q0.x) / b.width).toBeCloseTo((q1.y - q0.y) / b.height, 9);
  });

  it('is limited by the tighter side and centres the path in the other', () => {
    const frame = { x: 10, y: 20, w: 400, h: 400 };
    const fit = fitPath(snake, frame, { left: 0, right: 0, top: 0, bottom: 0 });
    const q0 = toFrame(fit, { x: 0, y: 0 });
    const q1 = toFrame(fit, { x: 1500, y: 0 });
    expect(q0.x).toBeCloseTo(10, 6);
    expect(q1.x).toBeCloseTo(410, 6);
  });

  it('takes the scale from the non-zero side for a straight line, with no NaN', () => {
    const fit = fitPath(straight, { x: 0, y: 0, w: 300, h: 100 }, { left: 0, right: 0, top: 0, bottom: 0 });
    expect(Number.isFinite(fit.scale)).toBe(true);
    expect(fit.scale).toBeCloseTo(300 / 900, 9);
    expect(toFrame(fit, straight[0]!).y).toBeCloseTo(50, 6);
  });

  it('does not divide by zero for a single point', () => {
    const fit = fitPath([{ x: 5, y: 5 }], { x: 0, y: 0, w: 100, h: 100 }, { left: 0, right: 0, top: 0, bottom: 0 });
    expect(Number.isFinite(fit.scale)).toBe(true);
  });
});
