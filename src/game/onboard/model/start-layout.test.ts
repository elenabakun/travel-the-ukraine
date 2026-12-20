import { describe, expect, it } from 'vitest';
import { interiorLayout } from '../../interior/model/interior-layout';
import { MIN_HIT_REF_PX, WINDOW, collapseTarget, contains, startButtons } from './start-layout';

describe('collapse target (AC-01)', () => {
  it('desktop: the window ends on the centre-screen place, left 1150, top 650, 380×210', () => {
    expect(collapseTarget('desktop')).toEqual({ x: 1150, y: 650, w: 380, h: 210 });
    expect(collapseTarget('desktop')).toEqual(interiorLayout('desktop').centreScreen);
  });
  it('phone: left 1025, top 560, 320×190', () => {
    expect(collapseTarget('phone')).toEqual({ x: 1025, y: 560, w: 320, h: 190 });
    expect(collapseTarget('phone')).toEqual(interiorLayout('phone').centreScreen);
  });
});

describe('button layout in the pause mode (AC-21, AC-24)', () => {
  it.each(['desktop', 'phone'] as const)('%s: the restart button is smaller than the main one, the main one is narrower than at the start, nothing overlaps and all lie in the window', (profile) => {
    const start = startButtons(profile);
    const pause = startButtons(profile, 'pause');
    expect(pause.start.painted.w).toBeLessThan(start.start.painted.w);
    expect(pause.start.painted.x).toBe(start.start.painted.x);
    expect(pause.restart.painted.w).toBeLessThan(pause.start.painted.w);
    expect(pause.restart.painted.h).toBeLessThan(pause.start.painted.h);
    const w = WINDOW[profile];
    const ids = ['start', 'restart', 'lang', 'sound', 'settings'] as const;
    for (const id of ids) {
      const r = pause[id].painted;
      expect(r.x).toBeGreaterThanOrEqual(w.x);
      expect(r.x + r.w).toBeLessThanOrEqual(w.x + w.w);
      expect(r.y + r.h).toBeLessThanOrEqual(w.y + w.h);
    }
    for (const a of ids) for (const b of ids) {
      if (a >= b) continue;
      const ra = pause[a].hit;
      const rb = pause[b].hit;
      const overlap = ra.x < rb.x + rb.w && rb.x < ra.x + ra.w && ra.y < rb.y + rb.h && rb.y < ra.y + ra.h;
      expect(overlap, `${a} and ${b} touch zones`).toBe(false);
    }
  });

  it.each(['desktop', 'phone'] as const)('%s: the restart touch zone is at least 70 CSS px on its shorter side and holds its painted button', (profile) => {
    const r = startButtons(profile, 'pause').restart;
    expect(Math.min(r.hit.w, r.hit.h)).toBeGreaterThanOrEqual(MIN_HIT_REF_PX);
    expect(contains(r.hit, r.painted.x + r.painted.w / 2, r.painted.y + r.painted.h / 2)).toBe(true);
  });

  it.each(['desktop', 'phone'] as const)('%s: the restart button has the same top and height as the language, sound and settings buttons of its row', (profile) => {
    const b = startButtons(profile, 'pause');
    for (const id of ['lang', 'sound', 'settings'] as const) {
      expect(b.restart.painted.y).toBeCloseTo(b[id].painted.y, 6);
      expect(b.restart.painted.h).toBeCloseTo(b[id].painted.h, 6);
    }
    expect(b.restart.painted.h).toBeLessThan(b.start.painted.h);
  });

  it('the start mode is unchanged', () => {
    expect(startButtons('desktop', 'start')).toEqual(startButtons('desktop'));
  });
});
