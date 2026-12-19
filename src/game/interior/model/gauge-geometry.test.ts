import { describe, expect, it } from 'vitest';
import {
  ARC_END_DEGREES,
  CONDITION_PERCENT,
  ARC_START_DEGREES,
  GAUGE_MAX_SPEED,
  GREEN_LIMIT,
  YELLOW_LIMIT,
  WEDGE_STEP_DEGREES,
  arcAngle,
  ARC_SPRITES,
  arcBands,
  arcSpriteKey,
  displaySpeed,
  litWedge,
} from './gauge-geometry';

describe('default values', () => {
  it('sweep 144° to 396° for 0…160', () => {
    expect(ARC_START_DEGREES).toBe(144);
    expect(ARC_END_DEGREES).toBe(396);
    expect(GAUGE_MAX_SPEED).toBe(160);
    expect(CONDITION_PERCENT).toBe(100);
  });
  it('colour limits: green up to and including 96, yellow up to and including 128, red above (AC-12)', () => {
    expect(GREEN_LIMIT).toBe(96);
    expect(YELLOW_LIMIT).toBe(128);
  });
});

describe('arcAngle (AC-12)', () => {
  it('maps 0 to 144° and 160 to 396°', () => {
    expect(arcAngle(0)).toBe(144);
    expect(arcAngle(160)).toBe(396);
  });
  it('is linear in between', () => expect(arcAngle(80)).toBe(270));
  it('clamps below 0 and above 160', () => {
    expect(arcAngle(-10)).toBe(144);
    expect(arcAngle(200)).toBe(396);
  });
});

describe('displaySpeed (AC-12)', () => {
  it('rounds to a whole number', () => {
    expect(displaySpeed(96.4)).toBe(96);
    expect(displaySpeed(128.5)).toBe(129);
  });
  it('is clamped to 0…160', () => {
    expect(displaySpeed(-3)).toBe(0);
    expect(displaySpeed(160.4)).toBe(160);
    expect(displaySpeed(999)).toBe(160);
  });
});

describe('litWedge (AC-12): the angular mask that reveals the painted arc up to the speed', () => {
  const at = (p: { x: number; y: number }, cx: number, cy: number) => Math.round(((Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI + 360) % 360);

  it('is empty at speed 0', () => expect(litWedge(0, 0, 100, 0)).toEqual([]));

  it('starts at the centre, then follows the sweep from 144° to the speed angle at the given radius', () => {
    const w = litWedge(10, 20, 100, 80);
    expect(w[0]).toEqual({ x: 10, y: 20 });
    expect(at(w[1], 10, 20)).toBe(144);
    expect(at(w[w.length - 1], 10, 20)).toBe(270);
    for (const p of w.slice(1)) expect(Math.hypot(p.x - 10, p.y - 20)).toBeCloseTo(100, 6);
  });

  it('covers the whole sweep at 160 and no more at 200', () => {
    const w = litWedge(0, 0, 100, 200);
    expect(at(w[w.length - 1], 0, 0)).toBe(36);
  });

  it('steps are at most the step angle apart', () => {
    const w = litWedge(0, 0, 100, 160).slice(1);
    for (let i = 1; i < w.length; i++) {
      const a = Math.atan2(w[i - 1].y, w[i - 1].x);
      const b = Math.atan2(w[i].y, w[i].x);
      const d = Math.abs(((b - a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      expect((d * 180) / Math.PI).toBeLessThanOrEqual(WEDGE_STEP_DEGREES + 1e-6);
    }
  });
});

describe('arcBands (AC-12): the lit colour bands at a speed', () => {
  it('is empty at speed 0', () => expect(arcBands(0)).toEqual([]));

  it('is only green up to and including 96', () => {
    expect(arcBands(50)).toEqual([{ colour: 'green', from: 144, to: arcAngle(50) }]);
    expect(arcBands(96)).toEqual([{ colour: 'green', from: 144, to: arcAngle(96) }]);
  });

  it('adds yellow above 96 and keeps it up to and including 128', () => {
    expect(arcBands(97)).toEqual([
      { colour: 'green', from: 144, to: arcAngle(96) },
      { colour: 'yellow', from: arcAngle(96), to: arcAngle(97) },
    ]);
    expect(arcBands(128).map((b) => b.colour)).toEqual(['green', 'yellow']);
  });

  it('adds red above 128, up to the angle of the speed', () => {
    expect(arcBands(129).map((b) => b.colour)).toEqual(['green', 'yellow', 'red']);
    expect(arcBands(160)).toEqual([
      { colour: 'green', from: 144, to: arcAngle(96) },
      { colour: 'yellow', from: arcAngle(96), to: arcAngle(128) },
      { colour: 'red', from: arcAngle(128), to: 396 },
    ]);
  });

  it('is clamped like the number: nothing past 160', () => expect(arcBands(300)).toEqual(arcBands(160)));
});

describe('arc sprites (AC-12): every sprite the arc draws is in the list Boot loads', () => {
  it('names the sprite of each colour', () => {
    expect(arcSpriteKey('green')).toBe('gauge-arc-green');
    expect(arcSpriteKey('yellow')).toBe('gauge-arc-yellow');
    expect(arcSpriteKey('red')).toBe('gauge-arc-red');
  });
  it('lists the track and the three bands', () => {
    expect([...ARC_SPRITES].sort()).toEqual(['gauge-arc-green', 'gauge-arc-red', 'gauge-arc-track', 'gauge-arc-yellow']);
  });
});
