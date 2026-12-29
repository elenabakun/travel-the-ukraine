import { describe, expect, it } from 'vitest';
import { needsRedraw, REDRAW_MIN_MOVE } from './driven-overlay';

describe('needsRedraw', () => {
  it('pins the 1 px rule', () => expect(REDRAW_MIN_MOVE).toBe(1));
  it('is false for a move below 1 px', () => {
    expect(needsRedraw({ x: 10, y: 10 }, { x: 10.5, y: 10.5 })).toBe(false);
    expect(needsRedraw({ x: 10, y: 10 }, { x: 10, y: 10 })).toBe(false);
  });
  it('is true from 1 px on', () => {
    expect(needsRedraw({ x: 10, y: 10 }, { x: 11, y: 10 })).toBe(true);
    expect(needsRedraw({ x: 10, y: 10 }, { x: 7, y: 14 })).toBe(true);
  });
  it('is true when there is no previous end', () => {
    expect(needsRedraw(null, { x: 0, y: 0 })).toBe(true);
  });
});
