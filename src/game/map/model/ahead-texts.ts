// The words of the «Попереду» rows and the legend of the large map (navigator spec AC-08, AC-11).
// The rows themselves come from `core` (`aheadRows`); this only turns them into text for one language.

import { t, type Lang, type StringKey } from '../../../content/i18n';
import type { AheadKind, AheadRow } from '../../../core/navigator';
import type { DamageLevel } from '../../../core/road-quality';

export interface AheadRowText {
  kind: AheadKind;
  distance: string;
  caption: string;
}

/** The legend: the three road colours with their words. */
export const LEGEND_ROWS: ReadonlyArray<{ level: DamageLevel; key: StringKey }> = [
  { level: 'good', key: 'nav.good' },
  { level: 'average', key: 'nav.soso' },
  { level: 'terrible', key: 'nav.bad' },
];

/** `finish` is the name of the last settlement in both languages. */
export function aheadRowTexts(rows: readonly AheadRow[], lang: Lang, finish: { uk: string; en: string }): AheadRowText[] {
  return rows.map((row) => {
    const distance = t(lang, 'nav.metres', { m: row.distance });
    if (row.kind === 'broken') return { kind: row.kind, distance, caption: t(lang, 'nav.brokenRoad') };
    if (row.kind === 'village') return { kind: row.kind, distance, caption: row.name?.[lang] ?? '' };
    return { kind: row.kind, distance, caption: t(lang, 'nav.finish', { to: finish[lang] }) };
  });
}
