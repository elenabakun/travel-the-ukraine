import { describe, expect, it } from 'vitest';
import { CANVAS } from '../../input/model/layout-profile';
import { interiorLayout } from './interior-layout';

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
