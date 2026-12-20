// A small valid route file for the route tests: a fresh copy per call, edited per case (test-plan: seed fixture).

export const FIXTURE_FILE = 'fixture-route.json';

// Tests edit nested fields freely, so the fixture is loosely typed on purpose.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Loose = Record<string, any>;

export function validRaw(): Loose {
  return structuredClone({
    lanes: 2,
    settlements: [
      { from: 0, to: 100, uk: 'Сосонка', en: 'Sosonka', ukGenitive: 'Сосонки' },
      { from: 350, to: 450, uk: 'Вербівка', en: 'Verbivka' },
      { from: 700, to: 800, uk: 'Гай', en: 'Hai', ukGenitive: 'Гаю' },
    ],
    stretches: [
      { length: 150, bend: { turn: 'left', radius: 120 }, climb: { slope: 'up', height: 12 } },
      { length: 200, bend: { turn: 'none' }, climb: { slope: 'none' } },
      { length: 250, bend: { turn: 'right', radius: 200 }, climb: { slope: 'down', height: 15 } },
      { length: 200, bend: { turn: 'none' }, climb: { slope: 'up', height: 8 } },
    ],
    damageZones: [
      { from: 0, to: 300, level: 'good' },
      { from: 300, to: 500, level: 'average' },
      { from: 500, to: 800, level: 'terrible' },
    ],
    landscape: {
      left: [
        { from: 100, to: 350, kind: 'field' },
        { from: 450, to: 700, kind: 'forest' },
      ],
      right: [
        { from: 100, to: 350, kind: 'forest' },
        { from: 450, to: 700, kind: 'rows' },
      ],
    },
  });
}
