import { describe, expect, it } from 'vitest';
import uk from './uk.json';
import en from './en.json';
import { t } from './index';

const placeholders = (s: string): string[] => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('string tables (spec §6: Languages)', () => {
  it('have the same keys', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(uk).sort());
  });
  it('have no empty values', () => {
    for (const table of [uk, en]) for (const [k, v] of Object.entries(table)) expect([k, v.trim().length > 0]).toEqual([k, true]);
  });
  it('use the same placeholders in both languages', () => {
    for (const k of Object.keys(uk) as (keyof typeof uk)[]) expect([k, placeholders(en[k])]).toEqual([k, placeholders(uk[k])]);
  });
  it('carry the start-screen texts of the acceptance criteria', () => {
    expect(uk['start.go']).toBe('ПОЇХАЛИ!');
    expect(en['start.go']).toBe("LET'S GO!");
    expect(uk['start.routeError']).toBe('Не вдалося завантажити маршрут');
    expect(en['start.routeError']).toBe('Could not load the route');
    expect(uk['start.bestEmpty']).toBe('РЕКОРД —:—');
    expect(en['start.bestEmpty']).toBe('BEST —:—');
  });
});

describe('control panel strings (AC-04, interior-ui.md §6)', () => {
  const expected = {
    'hud.speedUnit': ['км/год', 'km/h'],
    'hud.condition': ['СТАН', 'CONDITION'],
    'hud.routeFrom': ['А', 'A'],
    'hud.routeTo': ['Б', 'B'],
    'pause.resume': ['Продовжити', 'Resume'],
    'pause.go': ['ПОЇХАЛИ ДАЛІ!', 'KEEP GOING!'],
    'pause.restart': ['Почати знову', 'Start over'],
    'music.slot': ['місце під магнітолу', 'room for the radio'],
  } as const;
  it.each(Object.entries(expected))('%s in both languages', (key, [ukText, enText]) => {
    expect((uk as Record<string, string>)[key]).toBe(ukText);
    expect((en as Record<string, string>)[key]).toBe(enText);
  });
  it('keep the key hint words in both languages', () => {
    for (const k of ['keys.or', 'keys.gas', 'keys.brake', 'keys.steer'] as const) {
      expect(uk[k]).not.toBe(en[k]);
    }
  });
});

describe('t()', () => {
  it('substitutes placeholders', () => {
    expect(t('uk', 'start.greeting', { from: 'Київ', to: 'Львів' })).toBe('Привіт! Сьогодні їдемо з Київ до Львів.');
    expect(t('en', 'start.routeLine', { from: 'A', to: 'B', length: '3.2' })).toBe('A → B · 3.2 km');
  });
  it('returns a plain string without params', () => {
    expect(t('en', 'game.title')).toBe('Travel the Ukraine');
  });
});
