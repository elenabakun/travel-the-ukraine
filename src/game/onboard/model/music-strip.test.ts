import { describe, expect, it } from 'vitest';
import { interiorLayout } from '../../interior/model/interior-layout';
import { dashedRect, musicStripLayout } from './music-strip';

// docs/onboard-computer.md §6.1 (row 82–98%) and §8: a dashed frame, a note icon and «місце під магнітолу» in muted text.
describe('music strip layout (AC-03)', () => {
  for (const profile of ['desktop', 'phone'] as const) {
    const place = interiorLayout(profile).centreScreen;
    const m = musicStripLayout(place);

    it(`${profile}: the frame lies in the bottom row of the compact screen, left of the gear`, () => {
      expect(m.frame.y).toBeGreaterThanOrEqual(place.y + place.h * 0.82 - 0.5);
      expect(m.frame.y + m.frame.h).toBeLessThanOrEqual(place.y + place.h * 0.98 + 0.5);
      expect(m.frame.x).toBeGreaterThan(place.x);
      expect(m.frame.x + m.frame.w).toBeLessThan(place.x + place.w - place.h * 0.14);
    });

    it(`${profile}: the note icon and the text sit inside the frame, the text after the icon`, () => {
      expect(m.icon.cx).toBeGreaterThan(m.frame.x);
      expect(m.icon.cx + m.icon.size / 2).toBeLessThan(m.textX);
      expect(m.textX).toBeLessThan(m.frame.x + m.frame.w);
      expect(m.textY).toBeGreaterThan(m.frame.y);
      expect(m.textY).toBeLessThan(m.frame.y + m.frame.h);
      expect(m.fontSize).toBeGreaterThan(0);
    });
  }
});

describe('dashedRect', () => {
  const r = { x: 10, y: 20, w: 100, h: 30 };
  const segs = dashedRect(r, 8, 5);

  it('every dash lies on an edge of the rectangle and is at most one dash long', () => {
    for (const [x1, y1, x2, y2] of segs) {
      const onH = (y: number) => y === r.y || y === r.y + r.h;
      const onV = (x: number) => x === r.x || x === r.x + r.w;
      expect((y1 === y2 && onH(y1)) || (x1 === x2 && onV(x1))).toBe(true);
      expect(Math.hypot(x2 - x1, y2 - y1)).toBeLessThanOrEqual(8 + 1e-9);
      for (const [x, y] of [[x1, y1], [x2, y2]]) {
        expect(x).toBeGreaterThanOrEqual(r.x);
        expect(x).toBeLessThanOrEqual(r.x + r.w);
        expect(y).toBeGreaterThanOrEqual(r.y);
        expect(y).toBeLessThanOrEqual(r.y + r.h);
      }
    }
  });

  it('draws dashes with gaps, covering between a third and two thirds of the perimeter', () => {
    const covered = segs.reduce((n, [x1, y1, x2, y2]) => n + Math.hypot(x2 - x1, y2 - y1), 0);
    const perimeter = 2 * (r.w + r.h);
    expect(covered).toBeGreaterThan(perimeter / 3);
    expect(covered).toBeLessThan((2 * perimeter) / 3);
  });
});
