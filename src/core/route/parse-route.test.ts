import { describe, expect, it } from 'vitest';
import { parseRoute } from './parse-route';
import { FIXTURE_FILE, validRaw, type Loose as Raw } from './route-fixture';

const rejected = (file: string, raw: unknown): string => {
  const r = parseRoute(file, raw);
  if (r.ok) throw new Error('expected a rejection');
  return r.error;
};
const edit = (fn: (raw: Raw) => void): Raw => {
  const raw = validRaw();
  fn(raw);
  return raw;
};

describe('parseRoute: identity, lanes, names (AC-01, AC-02, AC-02b, AC-03)', () => {
  it('accepts a valid file and reports the length as the sum of the stretch lengths (AC-01)', () => {
    const r = parseRoute(FIXTURE_FILE, validRaw());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.route.id).toBe('fixture-route');
    expect(r.route.lanes).toBe(2);
    expect(r.route.lengthMetres).toBe(800);
    expect(r.route.settlements.map((s) => s.en)).toEqual(['Sosonka', 'Verbivka', 'Hai']);
    expect(r.route.settlements[1]?.ukGenitive).toBeNull();
  });

  it('rejects a finish settlement with no English name, naming file and field, inventing no default (AC-02)', () => {
    const error = rejected(FIXTURE_FILE, edit((r) => delete r.settlements[2].en));
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain('settlements[2].en');
  });

  it.each([
    ['no lane count', (r: Raw) => delete r.lanes, 'lanes'],
    ['no genitive on the start', (r: Raw) => delete r.settlements[0].ukGenitive, 'settlements[0].ukGenitive'],
    ['no genitive on the finish', (r: Raw) => delete r.settlements[2].ukGenitive, 'settlements[2].ukGenitive'],
    ['a blank genitive on the start', (r: Raw) => (r.settlements[0].ukGenitive = '  '), 'settlements[0].ukGenitive'],
    ['a null genitive on the finish', (r: Raw) => (r.settlements[2].ukGenitive = null), 'settlements[2].ukGenitive'],
  ])('rejects %s naming file and field (AC-02b)', (_n, fn, field) => {
    const error = rejected(FIXTURE_FILE, edit(fn));
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain(field);
  });

  it('needs no genitive on a settlement between the start and the finish (AC-02b)', () => {
    expect(parseRoute(FIXTURE_FILE, validRaw()).ok).toBe(true);
  });

  it.each([
    ['a stretch of length zero', (r: Raw) => (r.stretches[1].length = 0), 'stretches[1].length'],
    ['a stretch of negative length', (r: Raw) => (r.stretches[0].length = -5), 'stretches[0].length'],
    ['a lane count of zero', (r: Raw) => (r.lanes = 0), 'lanes'],
    ['no stretch at all', (r: Raw) => (r.stretches = []), 'stretches'],
  ])('rejects %s with the positive-length message (AC-03)', (_n, fn, field) => {
    const error = rejected(FIXTURE_FILE, edit(fn));
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain(field);
    expect(error).toContain('positive');
  });
});

describe('parseRoute: invalid values (AC-14)', () => {
  it.each([
    ['a length that is not a number', (r: Raw) => (r.stretches[2].length = '250'), 'stretches[2].length'],
    ['a fractional length', (r: Raw) => (r.stretches[2].length = 250.5), 'stretches[2].length'],
    ['a lane count that is not a whole number', (r: Raw) => (r.lanes = 1.5), 'lanes'],
    ['a settlement range that is not a number', (r: Raw) => (r.settlements[1].from = 'x'), 'settlements[1].from'],
    ['a name that is empty', (r: Raw) => (r.settlements[0].uk = '  '), 'settlements[0].uk'],
  ])('rejects %s naming file, field and the problem', (_n, fn, field) => {
    const error = rejected(FIXTURE_FILE, edit(fn));
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain(field);
    expect(error.split(' · ').length).toBe(3);
  });
  it('rejects data that is not an object', () => {
    expect(rejected(FIXTURE_FILE, null)).toContain(FIXTURE_FILE);
    expect(rejected(FIXTURE_FILE, [])).toContain(FIXTURE_FILE);
  });
});

describe('parseRoute: the id is the file name (AC-20)', () => {
  it.each(['Route.json', 'my_route.json', '1route.json', 'a--b.json', 'a-.json', '-a.json', 'route.JSON', 'route', 'ро.json'])(
    'rejects the file name %s',
    (name) => {
      expect(rejected(name, validRaw())).toContain(name);
    },
  );
  it('accepts lower case letters and digits joined by single hyphens', () => {
    for (const name of ['route.json', 'sosonka-hai.json', 'a1-b2-c3.json']) expect(parseRoute(name, validRaw()).ok).toBe(true);
  });
  it('rejects a file that states an identifier of its own', () => {
    const error = rejected(FIXTURE_FILE, edit((r) => (r.id = 'fixture-route')));
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain('id');
  });
});

describe('parseRoute: fields the format does not list (AC-20b)', () => {
  it.each([
    ['a stated version', (r: Raw) => (r.version = 'r1-abc'), 'version'],
    ['a stated length', (r: Raw) => (r.lengthMetres = 800), 'lengthMetres'],
    ['a misspelt field', (r: Raw) => (r.landscpae = r.landscape), 'landscpae'],
    ['an unknown field in a settlement', (r: Raw) => (r.settlements[0].colour = 'red'), 'settlements[0].colour'],
    ['an unknown field in a stretch', (r: Raw) => (r.stretches[0].width = 3), 'stretches[0].width'],
  ])('rejects %s naming file and field', (_n, fn, field) => {
    const error = rejected(FIXTURE_FILE, edit(fn));
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain(field);
  });
});
