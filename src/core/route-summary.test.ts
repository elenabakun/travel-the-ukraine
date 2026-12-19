import { describe, expect, it } from 'vitest';
import { parseRouteSummary } from './route-summary';

const valid = {
  id: 'r1',
  version: 'v1',
  lengthMetres: 12000,
  names: { from: { uk: 'А', en: 'A', ukGenitive: 'А' }, to: { uk: 'Б', en: 'B', ukGenitive: 'Б' } },
  zones: [{ from: 0, to: 12000, level: 'good' }],
};

describe('route summary validation (AC-07)', () => {
  it('accepts a valid route', () => {
    expect(parseRouteSummary(valid)).toEqual({ ok: true, route: valid });
  });
  it.each([
    ['null', null, 'route'],
    ['no id', { ...valid, id: '' }, 'id'],
    ['no version', { ...valid, version: undefined }, 'version'],
    ['zero length', { ...valid, lengthMetres: 0 }, 'lengthMetres'],
    ['string length', { ...valid, lengthMetres: '12' }, 'lengthMetres'],
    ['no english name', { ...valid, names: { ...valid.names, to: { uk: 'Б' } } }, 'names.to.en'],
    ['no genitive', { ...valid, names: { ...valid.names, from: { uk: 'А', en: 'A' } } }, 'names.from.ukGenitive'],
    ['bad level', { ...valid, zones: [{ from: 0, to: 5, level: 'awful' }] }, 'zones[0].level'],
    ['inverted zone', { ...valid, zones: [{ from: 9, to: 5, level: 'good' }] }, 'zones[0]'],
    ['zones missing', { ...valid, zones: undefined }, 'zones'],
  ])('rejects %s and names the field', (_n, raw, field) => {
    const r = parseRouteSummary(raw);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toContain(field);
  });
});
