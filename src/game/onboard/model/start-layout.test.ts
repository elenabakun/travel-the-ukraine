import { describe, expect, it } from 'vitest';
import { interiorLayout } from '../../interior/model/interior-layout';
import { collapseTarget } from './start-layout';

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
