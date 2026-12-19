import uk from './uk.json';
import en from './en.json';

// Player-facing strings, one table per language (docs/architecture-map.md §Conventions, Text / i18n).
export type Lang = 'uk' | 'en';
export type StringKey = keyof typeof uk;

const tables: Record<Lang, Record<StringKey, string>> = { uk, en };

export function t(lang: Lang, key: StringKey): string {
  return tables[lang][key];
}
