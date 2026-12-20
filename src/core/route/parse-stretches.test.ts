import { describe, expect, it } from 'vitest';
import { parseRoute } from './parse-route';
import { FIXTURE_FILE, validRaw, type Loose as Raw } from './route-fixture';

const edit = (fn: (raw: Raw) => void): Raw => {
  const raw = validRaw();
  fn(raw);
  return raw;
};
const rejected = (raw: Raw): string => {
  const r = parseRoute(FIXTURE_FILE, raw);
  if (r.ok) throw new Error('expected a rejection');
  return r.error;
};

describe('stretches: bends, climbs and the flat-straight limit (AC-04)', () => {
  it('keeps every stretch with its own bend, sharpness and climb or drop exactly as written', () => {
    const r = parseRoute(FIXTURE_FILE, validRaw());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.route.stretches).toEqual([
      { from: 0, to: 150, length: 150, turn: 'left', radius: 120, slope: 'up', height: 12 },
      { from: 150, to: 350, length: 200, turn: 'none', radius: null, slope: 'none', height: null },
      { from: 350, to: 600, length: 250, turn: 'right', radius: 200, slope: 'down', height: 15 },
      { from: 600, to: 800, length: 200, turn: 'none', radius: null, slope: 'up', height: 8 },
    ]);
  });
  it('accepts a flat stretch that bends and a straight stretch that climbs', () => {
    const raw = edit((r) => {
      r.stretches[0] = { length: 150, bend: { turn: 'left', radius: 90.5 }, climb: { slope: 'none' } };
    });
    expect(parseRoute(FIXTURE_FILE, raw).ok).toBe(true);
  });
  it('accepts a run of straight-and-flat stretches that together are exactly the limit', () => {
    const raw = edit((r) => {
      r.stretches[1] = { length: 100, bend: { turn: 'none' }, climb: { slope: 'none' } };
      r.stretches.splice(2, 0, { length: 100, bend: { turn: 'none' }, climb: { slope: 'none' } });
    });
    expect(parseRoute(FIXTURE_FILE, raw).ok).toBe(true);
  });
});

describe('stretches: the flat-straight limit (AC-05)', () => {
  it('rejects a run longer than the limit, naming the stretches of the run and the limit', () => {
    const raw = edit((r) => {
      r.stretches[1] = { length: 100, bend: { turn: 'none' }, climb: { slope: 'none' } };
      r.stretches.splice(2, 0, { length: 101, bend: { turn: 'none' }, climb: { slope: 'none' } });
    });
    const error = rejected(raw);
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain('stretches[1]');
    expect(error).toContain('stretches[2]');
    expect(error).toContain('200');
    expect(error).toContain('never appears');
  });
  it('rejects a single stretch longer than the limit and shortens nothing', () => {
    const raw = edit((r) => (r.stretches[1].length = 201));
    const error = rejected(raw);
    expect(error).toContain('stretches[1]');
    expect(raw.stretches[1].length).toBe(201);
  });
  it('does not join runs that a bend or a climb separates', () => {
    const raw = edit((r) => {
      r.stretches[0] = { length: 150, bend: { turn: 'none' }, climb: { slope: 'none' } };
      r.stretches[1] = { length: 200, bend: { turn: 'none' }, climb: { slope: 'up', height: 5 } };
      r.stretches[3] = { length: 200, bend: { turn: 'none' }, climb: { slope: 'none' } };
    });
    expect(parseRoute(FIXTURE_FILE, raw).ok).toBe(true);
  });
});

describe('stretches: bend mistakes (AC-06)', () => {
  it.each([
    ['a direction with no sharpness', { turn: 'left' }, 'stretches[0].bend.radius'],
    ['a sharpness of zero', { turn: 'left', radius: 0 }, 'stretches[0].bend.radius'],
    ['a direction that is neither left nor right', { turn: 'up', radius: 100 }, 'stretches[0].bend.turn'],
    ['a missing direction', { radius: 100 }, 'stretches[0].bend.turn'],
    ['a sharpness that is not a number', { turn: 'right', radius: '100' }, 'stretches[0].bend.radius'],
  ])('rejects %s naming file, stretch and field', (_n, bend, field) => {
    const error = rejected(edit((r) => (r.stretches[0].bend = bend)));
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain(field);
  });
  it('rejects a stretch with no bend at all', () => {
    expect(rejected(edit((r) => delete r.stretches[0].bend))).toContain('stretches[0].bend');
  });
});

describe('stretches: climb mistakes and stray values (AC-06b)', () => {
  it.each([
    ['a direction with no height change', { slope: 'up' }, 'stretches[0].climb'],
    ['a height change of zero', { slope: 'down', height: 0 }, 'stretches[0].climb.height'],
    ['a negative height change', { slope: 'up', height: -3 }, 'stretches[0].climb.height'],
    ['a flat stretch with a height change', { slope: 'none', height: 5 }, 'stretches[0].climb.height'],
    ['a slope that is neither up, down nor none', { slope: 'sideways', height: 5 }, 'stretches[0].climb.slope'],
  ])('rejects %s naming file, stretch and field', (_n, climb, field) => {
    const error = rejected(edit((r) => (r.stretches[0].climb = climb)));
    expect(error).toContain(FIXTURE_FILE);
    expect(error).toContain(field);
  });
  it.each([
    ['a straight stretch with a sharpness', { turn: 'none', radius: 100 }, 'stretches[1].bend.radius'],
    ['a negative sharpness', { turn: 'left', radius: -100 }, 'stretches[1].bend.radius'],
  ])('rejects %s', (_n, bend, field) => {
    expect(rejected(edit((r) => (r.stretches[1].bend = bend)))).toContain(field);
  });
  it('rejects a stray field inside a bend or a climb', () => {
    expect(rejected(edit((r) => (r.stretches[0].bend.banking = 3)))).toContain('stretches[0].bend.banking');
    expect(rejected(edit((r) => (r.stretches[0].climb.grade = 3)))).toContain('stretches[0].climb.grade');
  });
});
