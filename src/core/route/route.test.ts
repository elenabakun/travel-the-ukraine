import { describe, expect, it } from 'vitest';
import { DAMAGE_LEVELS, FLAT_STRAIGHT_LIMIT, LANDSCAPE_KINDS, LANE_WIDTH, SIDES, SLOPES, TURNS, WRITTEN_LANDSCAPE_KINDS } from './route';

describe('route constants and value lists (spec §6, AC-11)', () => {
  it('pins the flat-straight limit at 200 metres', () => {
    expect(FLAT_STRAIGHT_LIMIT).toBe(200);
  });
  it('pins the lane width at 3.5 metres', () => {
    expect(LANE_WIDTH).toBe(3.5);
  });
  it('lists the damage levels the game knows', () => {
    expect(DAMAGE_LEVELS).toEqual(['good', 'average', 'terrible']);
  });
  it('lists the landscape kinds an author writes, and the village kind only settlements give', () => {
    expect(WRITTEN_LANDSCAPE_KINDS).toEqual(['field', 'forest', 'avenue', 'rows']);
    expect(LANDSCAPE_KINDS).toEqual(['field', 'forest', 'avenue', 'rows', 'village']);
  });
  it('lists the turns, slopes and sides', () => {
    expect(TURNS).toEqual(['left', 'right', 'none']);
    expect(SLOPES).toEqual(['up', 'down', 'none']);
    expect(SIDES).toEqual(['left', 'right']);
  });
});
