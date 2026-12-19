import { describe, expect, it } from 'vitest';
import { CANVAS } from '../../input/model/layout-profile';
import { touchZones } from '../../input/model/touch-layout';
import { CENTRE_FRAME_SPRITE, CLUSTER_FRAME_SPRITE, FRAME_BEZEL, PEDAL_SPRITES, dashboardFloor, frameOpening, frameSize, interiorLayout, padSize, pedalFit } from './interior-layout';

// Every expectation below is a row of docs/interior-ui.md §3.
describe('desktop places (1600×900)', () => {
  const d = interiorLayout('desktop');
  it('uses the desktop canvas', () => expect(d.canvas).toEqual(CANVAS.desktop));
  it('dashboard sprite top is at y 570, its edge reaches y 600 in the middle', () => {
    expect(d.dashboard.y).toBe(570);
    expect(d.dashboardEdgeMiddleY).toBe(600);
  });
  it('instrument screen: centre (800, 800), 420×170', () => {
    expect(d.cluster).toEqual({ x: 590, y: 715, w: 420, h: 170 });
  });
  it('wheel hub (800, 1000), radius 360', () => {
    expect(d.wheel).toEqual({ cx: 800, cy: 1000, r: 360 });
  });
  it('centre screen: left 1150, top 650, 380×210', () => {
    expect(d.centreScreen).toEqual({ x: 1150, y: 650, w: 380, h: 210 });
  });
  it('key hint: left 60, top 680, 420×190', () => {
    expect(d.keyHint).toEqual({ x: 60, y: 680, w: 420, h: 190 });
  });
  it('curvature plate: centre x 800, y 535 to 585, 260×50', () => {
    expect(d.curvaturePlate).toEqual({ x: 670, y: 535, w: 260, h: 50 });
  });
  it('has no touch controls', () => expect(d.touch).toBeNull());
});

describe('phone places (1688×780)', () => {
  const p = interiorLayout('phone');
  it('uses the phone canvas', () => expect(p.canvas).toEqual(CANVAS.phone));
  it('dashboard edge is y 510 in the middle, and the dashboard spans the canvas width', () => {
    expect(p.dashboardEdgeMiddleY).toBe(510);
    expect(p.dashboard.x).toBe(0);
    expect(p.dashboard.w).toBe(p.canvas.width);
    // the sprite's edge lies 30 px below its top at the sprite's own scale
    expect(p.dashboard.y + (30 * p.dashboard.h) / 320).toBeCloseTo(510, 0);
  });
  it('instrument screen: centre (844, 690), 380×160', () => {
    expect(p.cluster).toEqual({ x: 654, y: 610, w: 380, h: 160 });
  });
  it('wheel hub (844, 860), radius 300', () => {
    expect(p.wheel).toEqual({ cx: 844, cy: 860, r: 300 });
  });
  it('centre screen: left 1025, top 560, 320×190', () => {
    expect(p.centreScreen).toEqual({ x: 1025, y: 560, w: 320, h: 190 });
  });
  it('curvature plate: centre x 844, y 450 to 500, 260×50', () => {
    expect(p.curvaturePlate).toEqual({ x: 714, y: 450, w: 260, h: 50 });
  });
  it('steer pads: centres x 120 and 330, y 690, radius 78', () => {
    expect(p.touch?.steerLeft).toEqual({ cx: 120, cy: 690, r: 78 });
    expect(p.touch?.steerRight).toEqual({ cx: 330, cy: 690, r: 78 });
  });
  it('brake pedal: left 1355, top 610, 150×140; gas pedal: left 1530, top 470, 135×280', () => {
    expect(p.touch?.brake).toEqual({ x: 1355, y: 610, w: 150, h: 140 });
    expect(p.touch?.gas).toEqual({ x: 1530, y: 470, w: 135, h: 280 });
  });
  it('has no key hint', () => expect(p.keyHint).toBeNull());
});

// Review 2026-12-19, finding 1: every sprite is drawn at the size of its place, not at its own size.
describe('display sizes of the sprites', () => {
  const d = interiorLayout('desktop');
  const p = interiorLayout('phone');

  it('a frame sprite is its screen place plus the bezel on every side: native on the desktop', () => {
    expect(frameSize(d.cluster, CLUSTER_FRAME_SPRITE)).toEqual({ w: 440, h: 190 });
    expect(frameSize(d.centreScreen, CENTRE_FRAME_SPRITE)).toEqual({ w: 400, h: 230 });
  });

  it('the bezel is 20 px in total on each axis', () => expect(FRAME_BEZEL).toBe(20));

  it('the painted opening of a frame is exactly its place on both axes, on the desktop and the phone (AC-01, AC-10)', () => {
    for (const l of [d, p]) {
      for (const [place, sprite] of [[l.cluster, CLUSTER_FRAME_SPRITE], [l.centreScreen, CENTRE_FRAME_SPRITE]] as const) {
        const o = frameOpening(place, sprite);
        expect(o.w).toBeCloseTo(place.w, 6);
        expect(o.h).toBeCloseTo(place.h, 6);
      }
    }
  });

  it('a frame sprite on the phone is scaled per axis to its smaller place', () => {
    const centre = frameSize(p.centreScreen, CENTRE_FRAME_SPRITE);
    expect(centre.w).toBeCloseTo(400 * (320 / 380), 6);
    expect(centre.h).toBeCloseTo(230 * (190 / 210), 6);
    const cluster = frameSize(p.cluster, CLUSTER_FRAME_SPRITE);
    expect(cluster.w).toBeCloseTo(440 * (380 / 420), 6);
    expect(cluster.h).toBeCloseTo(190 * (160 / 170), 6);
  });

  it('the phone centre-screen frame stays clear of the brake pedal', () => {
    const centre = frameSize(p.centreScreen, CENTRE_FRAME_SPRITE);
    const centreRight = p.centreScreen.x + p.centreScreen.w / 2 + centre.w / 2;
    expect(centreRight).toBeLessThanOrEqual(p.touch!.brake.x);
  });

  it('a pad is drawn across its radius', () => {
    expect(padSize(p.touch!.steerLeft)).toBe(156);
  });

  it('a pedal keeps its painted proportions: fitted in its place, centred on it (AC-10)', () => {
    for (const [key, place] of [['pedal-gas', p.touch!.gas], ['pedal-brake', p.touch!.brake]] as const) {
      const sprite = PEDAL_SPRITES[key];
      const f = pedalFit(place, sprite);
      expect(f.w / f.h).toBeCloseTo(sprite.w / sprite.h, 6);
      expect(f.w).toBeLessThanOrEqual(place.w + 1e-9);
      expect(f.h).toBeLessThanOrEqual(place.h + 1e-9);
      expect(Math.max(f.w / place.w, f.h / place.h)).toBeCloseTo(1, 6); // as large as the place allows
      expect(f.cx).toBe(place.x + place.w / 2);
      expect(f.cy).toBe(place.y + place.h / 2);
    }
    expect(pedalFit(p.touch!.gas, PEDAL_SPRITES['pedal-gas'])).toMatchObject({ w: 135, h: 253.125 });
    expect(pedalFit(p.touch!.brake, PEDAL_SPRITES['pedal-brake'])).toMatchObject({ w: 140, h: 140 });
  });

  it('the touch zone is larger than the painted pad', () => {
    const zone = touchZones().find((z) => z.control === 'left')!;
    expect(zone.shape.kind === 'circle' && 2 * zone.shape.r).toBeGreaterThan(padSize(p.touch!.steerLeft));
  });

  it('the dashboard reaches the bottom of the canvas: a floor fills what the sprite leaves', () => {
    expect(dashboardFloor(d)).toEqual({ x: 0, y: 890, w: 1600, h: 10 });
    expect(dashboardFloor(p)).toBeNull();
  });
});
