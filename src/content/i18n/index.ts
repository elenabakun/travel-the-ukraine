import uk from './uk.json';
import en from './en.json';

// Player-facing strings, one table per language (docs/architecture-map.md §Conventions, Text / i18n).
export type Lang = 'uk' | 'en';
export type StringKey = keyof typeof uk;

const tables: Record<Lang, Record<StringKey, string>> = { uk, en };

/** Looks a string up and fills its `{name}` placeholders from `params`. */
export function t(lang: Lang, key: StringKey, params?: Record<string, string | number>): string {
  const text = tables[lang][key];
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
