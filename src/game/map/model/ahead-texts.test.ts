import { describe, expect, it } from 'vitest';
import type { AheadRow } from '../../../core/navigator';
import { aheadRowTexts, LEGEND_ROWS } from './ahead-texts';

const names = { uk: 'Гай', en: 'Hai' };
const rows: AheadRow[] = [
  { kind: 'broken', distance: 300 },
  { kind: 'village', distance: 1400, name: { uk: 'Вишневе', en: 'Vyshneve' } },
  { kind: 'finish', distance: 5100 },
];

describe('aheadRowTexts', () => {
  it('writes the three rows in Ukrainian', () => {
    expect(aheadRowTexts(rows, 'uk', names)).toEqual([
      { kind: 'broken', distance: '300 м', caption: 'дуже погана дорога' },
      { kind: 'village', distance: '1400 м', caption: 'Вишневе' },
      { kind: 'finish', distance: '5100 м', caption: 'фініш, Гай' },
    ]);
  });

  it('writes them in English at once, with the same kinds and order', () => {
    const en = aheadRowTexts(rows, 'en', names);
    expect(en.map((r) => r.kind)).toEqual(['broken', 'village', 'finish']);
    expect(en.map((r) => [r.distance, r.caption])).toEqual([
      ['300 m', 'very bad road'],
      ['1400 m', 'Vyshneve'],
      ['5100 m', 'finish, Hai'],
    ]);
  });

  it('gives no row for a missing kind', () => {
    expect(aheadRowTexts([{ kind: 'finish', distance: 800 }], 'en', names)).toEqual([
      { kind: 'finish', distance: '800 m', caption: 'finish, Hai' },
    ]);
    expect(aheadRowTexts([], 'uk', names)).toEqual([]);
  });
});

describe('legend', () => {
  it('lists the three road colours in order, good green, so-so yellow, broken red', () => {
    expect(LEGEND_ROWS.map((r) => r.level)).toEqual(['good', 'average', 'terrible']);
    expect(LEGEND_ROWS.map((r) => r.key)).toEqual(['nav.good', 'nav.soso', 'nav.bad']);
  });
});
