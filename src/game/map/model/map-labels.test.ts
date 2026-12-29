import { describe, expect, it } from 'vitest';
import type { Point } from '../../../core/polyline';
import { cutToWidth, placeLabels, type LabelRequest } from './map-labels';

const measure = (t: string, size: number): number => t.length * size * 0.5;
const frame = { x: 0, y: 0, w: 400, h: 200 };
const line: Point[] = [
  { x: 20, y: 120 },
  { x: 380, y: 120 },
];
const base = { frame, measure, roomWidth: 80, lift: 12, clearance: 3 };
const req = (id: string, text: string, x: number, kind: LabelRequest['kind'] = 'village'): LabelRequest => ({
  id,
  text,
  at: { x, y: 120 },
  kind,
  size: 12,
});

describe('cutToWidth', () => {
  it('keeps a text that fits', () => expect(cutToWidth('Гай', 100, 12, measure)).toBe('Гай'));
  it('cuts a long name with an ellipsis inside the room', () => {
    const cut = cutToWidth('Новоолександрівка', 60, 12, measure);
    expect(cut.endsWith('…')).toBe(true);
    expect(measure(cut, 12)).toBeLessThanOrEqual(60);
    expect(cut.length).toBeLessThan('Новоолександрівка'.length);
  });
  it('gives an empty text when not even the ellipsis fits', () => expect(cutToWidth('Гай', 2, 12, measure)).toBe(''));
});

describe('placeLabels', () => {
  it('puts a label above its point and inside the frame, never over the line', () => {
    const [a] = placeLabels([req('A', 'А', 20, 'end')], line, base);
    expect(a!.visible).toBe(true);
    expect(a!.y + a!.h / 2).toBeLessThan(120 - base.clearance);
    expect(a!.x - a!.w / 2).toBeGreaterThanOrEqual(0);
  });

  it('moves a label below when above would cover the line', () => {
    const up: Point[] = [
      { x: 100, y: 190 },
      { x: 200, y: 120 },
      { x: 200, y: 20 },
    ];
    const [l] = placeLabels([{ id: 'v', text: 'Гай', at: { x: 200, y: 120 }, kind: 'village', size: 12 }], up, base);
    expect(l!.visible).toBe(true);
    expect(l!.y).toBeGreaterThan(120);
  });

  it('shifts a label sideways when straight above and below would cover the line', () => {
    const cross: Point[] = [
      { x: 200, y: 20 },
      { x: 200, y: 190 },
      { x: 100, y: 190 },
    ];
    const [l] = placeLabels([{ id: 'v', text: 'Гай', at: { x: 200, y: 120 }, kind: 'village', size: 12 }], cross, base);
    expect(l!.visible).toBe(true);
    expect(l!.x).not.toBe(200);
  });

  it('drops the later of two overlapping labels and keeps the earlier one', () => {
    const out = placeLabels([req('v1', 'Вербівка', 200), req('v2', 'Вишневе', 215)], line, base);
    expect(out.map((l) => [l.id, l.visible])).toEqual([
      ['v1', true],
      ['v2', false],
    ]);
  });

  it('keeps two labels that do not overlap', () => {
    const out = placeLabels([req('v1', 'Гай', 60), req('v2', 'Бор', 300)], line, base);
    expect(out.every((l) => l.visible)).toBe(true);
  });

  it('keeps the place of А and Б, placed first, over a village', () => {
    const out = placeLabels([req('A', 'А', 20, 'end'), req('v1', 'Сосонка', 30)], line, base);
    expect(out.find((l) => l.id === 'A')!.visible).toBe(true);
    expect(out.find((l) => l.id === 'v1')!.visible).toBe(false);
  });

  it('cuts a long name inside the room', () => {
    const [l] = placeLabels([req('v', 'Новоолександрівка', 200)], line, base);
    expect(l!.text.endsWith('…')).toBe(true);
    expect(l!.w).toBeLessThanOrEqual(base.roomWidth);
  });

  it('gives only the end labels for a route with no villages, and nothing for no requests', () => {
    expect(placeLabels([], line, base)).toEqual([]);
    expect(placeLabels([req('A', 'А', 20, 'end'), req('B', 'Б', 380, 'end')], line, base).map((l) => l.id)).toEqual(['A', 'B']);
  });
});
