// The stretches of a route file: bends, climbs and the flat-straight limit (spec AC-03 to AC-06b).

import { FLAT_STRAIGHT_LIMIT, SLOPES, TURNS, type Slope, type Stretch, type Turn } from './route';
import { POSITIVE_RULE, fail, isWhole, listAt, objectAt, onlyKeys } from './parse-util';

const STRETCH_FIELDS = ['length', 'bend', 'climb'] as const;

/** A positive number of any size: the radius of a bend or the height change of a climb is not a whole-metre distance. */
function positive(file: string, path: string, value: unknown, what: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) fail(file, path, `${what} must be a number above zero`);
  if (value <= 0) fail(file, path, `${what} is ${value}; it must be above zero`);
  return value;
}

function readBend(file: string, path: string, value: unknown): { turn: Turn; radius: number | null } {
  if (value === undefined) fail(file, path, 'is missing');
  const bend = objectAt(file, path, value);
  onlyKeys(file, path, bend, ['turn', 'radius']);
  const turn = bend.turn;
  if (!TURNS.includes(turn as Turn)) fail(file, `${path}.turn`, `must be left, right or none, not ${JSON.stringify(turn) ?? 'missing'}`);
  if (turn === 'none') {
    if (bend.radius !== undefined) fail(file, `${path}.radius`, 'a straight stretch carries no sharpness');
    return { turn: 'none', radius: null };
  }
  if (bend.radius === undefined) fail(file, `${path}.radius`, `is missing; a ${turn as string} bend needs a sharpness (radius)`);
  return { turn: turn as Turn, radius: positive(file, `${path}.radius`, bend.radius, 'the radius') };
}

function readClimb(file: string, path: string, value: unknown): { slope: Slope; height: number | null } {
  if (value === undefined) fail(file, path, 'is missing');
  const climb = objectAt(file, path, value);
  onlyKeys(file, path, climb, ['slope', 'height']);
  const slope = climb.slope;
  if (!SLOPES.includes(slope as Slope)) fail(file, `${path}.slope`, `must be up, down or none, not ${JSON.stringify(slope) ?? 'missing'}`);
  if (slope === 'none') {
    if (climb.height !== undefined) fail(file, `${path}.height`, 'a flat stretch carries no height change');
    return { slope: 'none', height: null };
  }
  if (climb.height === undefined) fail(file, path, `a ${slope as string} stretch needs a height change (height)`);
  return { slope: slope as Slope, height: positive(file, `${path}.height`, climb.height, 'the height change') };
}

export function readStretches(file: string, value: unknown): Stretch[] {
  if (value === undefined) fail(file, 'stretches', 'is missing');
  const list = listAt(file, 'stretches', value);
  if (list.length === 0) fail(file, 'stretches', `is empty; ${POSITIVE_RULE}`);
  let at = 0;
  const stretches = list.map((item, i): Stretch => {
    const path = `stretches[${i}]`;
    const s = objectAt(file, path, item);
    onlyKeys(file, path, s, STRETCH_FIELDS);
    if (s.length === undefined) fail(file, `${path}.length`, 'is missing');
    if (!isWhole(s.length)) fail(file, `${path}.length`, 'must be a whole number of metres');
    if (s.length <= 0) fail(file, `${path}.length`, `is ${s.length}; ${POSITIVE_RULE}`);
    const { turn, radius } = readBend(file, `${path}.bend`, s.bend);
    const { slope, height } = readClimb(file, `${path}.climb`, s.climb);
    const stretch: Stretch = { from: at, to: at + s.length, length: s.length, turn, radius, slope, height };
    at = stretch.to;
    return stretch;
  });
  checkFlatStraightRuns(file, stretches);
  return stretches;
}

/** A run of consecutive straight-and-flat stretches (a single stretch is a run of one) may not be longer than the limit. */
function checkFlatStraightRuns(file: string, stretches: readonly Stretch[]): void {
  let first = -1;
  let total = 0;
  for (const [i, s] of stretches.entries()) {
    const plain = s.turn === 'none' && s.slope === 'none';
    if (plain) {
      if (first < 0) first = i;
      total += s.length;
    }
    if (plain && (i === stretches.length - 1 || !isPlain(stretches[i + 1]!))) {
      if (total > FLAT_STRAIGHT_LIMIT) {
        const names = first === i ? `stretches[${i}]` : `stretches[${first}] to stretches[${i}]`;
        fail(file, names, `a straight, flat run of ${total} m is longer than the limit of ${FLAT_STRAIGHT_LIMIT} m; a long straight, flat road never appears`);
      }
      first = -1;
      total = 0;
    }
  }
}

const isPlain = (s: Stretch): boolean => s.turn === 'none' && s.slope === 'none';
