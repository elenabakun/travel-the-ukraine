import { describe, expect, it } from 'vitest';
import { CANVAS, layoutProfile, readLayoutInputs } from './layout-profile';

describe('layout profile (AC-04, AC-05)', () => {
  it('has named canvas sizes', () => {
    expect(CANVAS.desktop).toEqual({ width: 1600, height: 900 });
    expect(CANVAS.phone).toEqual({ width: 1688, height: 780 });
  });
  it('picks by the primary pointer', () => {
    expect(layoutProfile(false)).toBe('desktop');
    expect(layoutProfile(true)).toBe('phone');
  });
  it('lets a valid override win', () => {
    expect(layoutProfile(true, 'desktop')).toBe('desktop');
    expect(layoutProfile(false, 'phone')).toBe('phone');
  });
  it.each(['tablet', '', 'PHONE'])('ignores the bad override %j', (o) => {
    expect(layoutProfile(true, o)).toBe('phone');
    expect(layoutProfile(false, o)).toBe('desktop');
  });
  it('reads coarse pointer and ?layout= from a window', () => {
    const win = { matchMedia: (q: string) => ({ matches: q === '(pointer: coarse)' }), location: { search: '?layout=desktop' } };
    expect(readLayoutInputs(win)).toEqual({ primaryIsCoarse: true, override: 'desktop' });
  });
  it('falls back to desktop when matchMedia is missing', () => {
    expect(readLayoutInputs({ location: { search: '' } })).toEqual({ primaryIsCoarse: false, override: undefined });
  });
});
